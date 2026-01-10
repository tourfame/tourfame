import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getAllAgencies,
  getAgencyById,
  createAgency,
  updateAgency,
  deleteAgency,
} from "../db";

export const agenciesRouter = router({
  // Public: Get all agencies
  list: publicProcedure.query(async () => {
    return await getAllAgencies();
  }),

  // Public: Get agency by ID
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getAgencyById(input.id);
    }),

  // Admin: Create agency
  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1),
        nameEn: z.string().optional(),
        logo: z.string().optional(),
        website: z.string().url().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        affiliateUrl: z.string().url().optional(),
        autoUpdate: z.number().min(0).max(1).default(0),
      })
    )
    .mutation(async ({ input }) => {
      await createAgency(input);
      return { success: true };
    }),

  // Admin: Update agency
  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        nameEn: z.string().nullable().optional(),
        logo: z.string().nullable().optional(),
        website: z.string().nullable().optional(),
        phone: z.string().nullable().optional(),
        email: z.string().nullable().optional(),
        affiliateUrl: z.string().nullable().optional(),
        autoUpdate: z.number().min(0).max(1).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateAgency(id, data);
      return { success: true };
    }),

  // Admin: Delete agency
  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await deleteAgency(input.id);
      return { success: true };
    }),
});
