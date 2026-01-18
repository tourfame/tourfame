import { systemRouter } from "./_core/systemRouter";
import { router } from "./_core/trpc";
import { toursRouter } from "./routers/tours";
import { adminRouter } from "./routers/admin";
import { authRouter } from "./routers/auth";
import { tourImagesRouter } from "./routers/tourImages";

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  tours: toursRouter,
  admin: adminRouter,
  tourImages: tourImagesRouter,
});

export type AppRouter = typeof appRouter;
