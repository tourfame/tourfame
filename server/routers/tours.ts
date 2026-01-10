import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  getFeaturedTours,
  getNoShoppingTours,
  searchTours,
  getTourById,
  getAllAgencies,
} from "../db";

export const toursRouter = router({
  // Get featured tours for homepage
  getFeatured: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).optional().default(6),
      })
    )
    .query(async ({ input }) => {
      return await getFeaturedTours(input.limit);
    }),

  // Get no shopping tours
  getNoShopping: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).optional().default(10),
      })
    )
    .query(async ({ input }) => {
      return await getNoShoppingTours(input.limit);
    }),

  // Search and filter tours
  search: publicProcedure
    .input(
      z.object({
        destination: z.string().optional(),
        tourType: z
          .enum(["pure_play", "luxury", "cruise", "budget", "family"])
          .optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        minDays: z.number().optional(),
        maxDays: z.number().optional(),
        isNoShopping: z.boolean().optional(),
        sortBy: z
          .enum(["price_asc", "price_desc", "rating", "popularity"])
          .optional()
          .default("rating"),
        limit: z.number().min(1).max(100).optional().default(20),
        offset: z.number().min(0).optional().default(0),
      })
    )
    .query(async ({ input }) => {
      return await searchTours(input);
    }),

  // Get tour by ID
  getById: publicProcedure
    .input(
      z.object({
        id: z.number(),
      })
    )
    .query(async ({ input }) => {
      const tour = await getTourById(input.id);
      if (!tour) {
        throw new Error("Tour not found");
      }
      return tour;
    }),

  // Get all agencies
  getAgencies: publicProcedure.query(async () => {
    return await getAllAgencies();
  }),
});
