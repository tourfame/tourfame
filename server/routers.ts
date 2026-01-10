import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { agenciesRouter } from "./routers/agencies";
import { toursRouter } from "./routers/tours";
import { adminRouter } from "./routers/admin";
import { authRouter } from "./routers/auth";

export const appRouter = router({
  agencies: agenciesRouter,
  system: systemRouter,
  auth: authRouter,
  tours: toursRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
