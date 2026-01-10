import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  createScrapeJob,
  getScrapeJobById,
  getAllScrapeJobs,
  updateScrapeJob,
  bulkInsertTours,
  deleteScrapeJob,
} from "../db";
import { invokeLLM } from "../_core/llm";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Admin access required",
    });
  }
  return next({ ctx });
});

export const adminRouter = router({
  // Create a new scrape job
  createScrapeJob: adminProcedure
    .input(
      z.object({
        name: z.string(),
        url: z.string().url(),
        category: z.enum(["asia", "long_haul", "china_long_haul", "guangdong"]).default("asia"),
        agencyId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await createScrapeJob({
        name: input.name,
        url: input.url,
        category: input.category,
        agencyId: input.agencyId,
        createdBy: ctx.user.id,
      });

      return { success: true, jobId: (result as any).insertId || 0 };
    }),

  // Get all scrape jobs
  getScrapeJobs: adminProcedure.query(async () => {
    return await getAllScrapeJobs(50);
  }),

  // Get scrape job by ID
  getScrapeJobById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const job = await getScrapeJobById(input.id);
      if (!job) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Scrape job not found",
        });
      }
      return job;
    }),

  // Execute scraping (using LLM to parse webpage)
  executeScrape: adminProcedure
    .input(z.object({ jobId: z.number() }))
    .mutation(async ({ input }) => {
      const job = await getScrapeJobById(input.jobId);
      if (!job) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Scrape job not found",
        });
      }

      try {
        // Update status to processing
        await updateScrapeJob(input.jobId, {
          status: "processing",
        });

        // Step 1: Fetch homepage and find tour-related pages
        const homepageResponse = await fetch(job.url);
        const homepageHtml = await homepageResponse.text();

        // Use LLM to find tour listing pages
        const pageDiscoveryResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are a web scraping assistant. Analyze the homepage HTML and identify URLs that likely contain tour package listings.
              
Look for:
- Links to tour listing pages (e.g., /tours, /packages, /travel)
- Category pages for different destinations
- Search or browse pages

Return absolute URLs only. If the URL is relative, prepend the base URL.`,
            },
            {
              role: "user",
              content: `Base URL: ${job.url}\n\nFind tour listing page URLs from this HTML:\n\n${homepageHtml.slice(0, 30000)}`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "page_discovery",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  tourPages: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["tourPages"],
                additionalProperties: false,
              },
            },
          },
        });

        const discoveryContent = pageDiscoveryResponse.choices[0]?.message?.content;
        const discoveryData = JSON.parse(
          typeof discoveryContent === 'string' ? discoveryContent : "{}"
        );
        const tourPages = discoveryData.tourPages || [];

        // Limit to first 10 pages to get more tours
        const pagesToScrape = tourPages.slice(0, 10);
        const allTours: any[] = [];

        // Step 2: Scrape each tour listing page
        for (const pageUrl of pagesToScrape) {
          try {
            const pageResponse = await fetch(pageUrl);
            const pageHtml = await pageResponse.text();

            // Use LLM to extract tour information from this page
            const llmResponse = await invokeLLM({
              messages: [
                {
                  role: "system",
                  content: `You are a web scraping assistant. Extract tour package information from HTML content and return structured JSON data.
              
For each tour found, extract:
- title: Tour title/name (required)
- destination: Destination country/city (required)
- days: Number of days (required, must be integer)
- nights: Number of nights (required, must be integer)
- price: Price in HKD (required, decimal number only, no currency symbol)
- departureDate: Departure date (optional, ISO format YYYY-MM-DD if available, otherwise empty string)
- highlights: Tour highlights (optional, empty string if not available)
- itinerary: Detailed itinerary (optional, empty string if not available)
- tourType: Tour type (required, must be one of: pure_play, luxury, cruise, budget, family. Analyze the tour description and price to determine the type. If unclear, use budget)

IMPORTANT: Only include tours you can actually extract from the HTML. Do not make up or guess information. If you cannot find clear tour information, return an empty array.`,
                },
                {
                  role: "user",
                  content: `Extract tour information from this HTML:\n\n${pageHtml.slice(0, 100000)}`,
                },
              ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "tour_extraction",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  tours: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        destination: { type: "string" },
                        days: { type: "integer" },
                        nights: { type: "integer" },
                        price: { type: "number" },
                        departureDate: { type: "string" },
                        highlights: { type: "string" },
                        itinerary: { type: "string" },
                        tourType: { type: "string", enum: ["pure_play", "luxury", "cruise", "budget", "family"] },
                      },
                      required: [
                        "title",
                        "destination",
                        "days",
                        "nights",
                        "price",
                        "tourType",
                      ],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["tours"],
                additionalProperties: false,
              },
            },
          },
            });

            const content = llmResponse.choices[0]?.message?.content;
            if (content && typeof content === 'string') {
              const parsedData = JSON.parse(content);
              const pageTours = parsedData.tours || [];
              allTours.push(...pageTours);
            }
          } catch (pageError: any) {
            console.error(`Failed to scrape page ${pageUrl}:`, pageError.message);
            // Continue with next page
          }
        }

        // Update job with results
        await updateScrapeJob(input.jobId, {
          status: "completed",
          toursFound: allTours.length,
          rawData: JSON.stringify(allTours),
          completedAt: new Date(),
        });

        return {
          success: true,
          toursFound: allTours.length,
          tours: allTours,
        };
      } catch (error: any) {
        // Update job with error
        await updateScrapeJob(input.jobId, {
          status: "failed",
          errorMessage: error.message,
          completedAt: new Date(),
        });

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Scraping failed: ${error.message}`,
        });
      }
    }),

  // Import scraped tours to database
  importTours: adminProcedure
    .input(
      z.object({
        jobId: z.number(),
        tours: z.array(
          z.object({
            title: z.string(),
            destination: z.string(),
            days: z.number(),
            nights: z.number(),
            price: z.number(),
            departureDate: z.string().optional(),
            highlights: z.string().optional(),
            itinerary: z.string().optional(),
            agencyId: z.number(),
            tourType: z.enum(["pure_play", "luxury", "cruise", "budget", "family"]),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Prepare tour data for insertion
        const toursData = input.tours.map((tour) => ({
          agencyId: tour.agencyId,
          title: tour.title,
          destination: tour.destination,
          days: tour.days,
          nights: tour.nights,
          tourType: tour.tourType,
          price: tour.price.toString(),
          currency: "HKD",
          departureDate: tour.departureDate
            ? new Date(tour.departureDate)
            : new Date(),
          returnDate: tour.departureDate
            ? new Date(
                new Date(tour.departureDate).getTime() +
                  tour.days * 24 * 60 * 60 * 1000
              )
            : new Date(),
          availableSeats: 20,
          minGroupSize: 10,
          itinerary: tour.itinerary || "詳細行程請查看旅行社網站",
          highlights: tour.highlights || "",
          affiliateLink: `https://example.com/tour/${Date.now()}`,
          status: "active",
        }));

        await bulkInsertTours(toursData);

        // Update job
        await updateScrapeJob(input.jobId, {
          toursImported: input.tours.length,
        });

        return {
          success: true,
          imported: input.tours.length,
        };
      } catch (error: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Import failed: ${error.message}`,
        });
      }
    }),

  // Update scrape job info
  updateScrapeJobInfo: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        url: z.string().url().optional(),
        category: z.enum(["asia", "long_haul", "china_long_haul", "guangdong"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const updates: any = {};
      if (input.name) updates.name = input.name;
      if (input.url) updates.url = input.url;
      if (input.category) updates.category = input.category;

      await updateScrapeJob(input.id, updates);
      return { success: true };
    }),

  // Delete scrape job
  deleteScrapeJob: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await deleteScrapeJob(input.id);
      return { success: true };
    }),
});
