import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
  deleteNotification,
} from "../db";

export const notificationsRouter = router({
  // Get user notifications
  getNotifications: publicProcedure
    .input(z.object({ limit: z.number().optional() }).optional())
    .query(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("請先登入");
      }
      return await getUserNotifications(ctx.user.id, input?.limit);
    }),

  // Mark notification as read
  markAsRead: publicProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("請先登入");
      }
      await markNotificationAsRead(input.notificationId, ctx.user.id);
      return { success: true };
    }),

  // Mark all notifications as read
  markAllAsRead: publicProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user) {
      throw new Error("請先登入");
    }
    await markAllNotificationsAsRead(ctx.user.id);
    return { success: true };
  }),

  // Get unread count
  getUnreadCount: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return 0;
    }
    return await getUnreadNotificationCount(ctx.user.id);
  }),

  // Delete notification
  deleteNotification: publicProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new Error("請先登入");
      }
      await deleteNotification(input.notificationId, ctx.user.id);
      return { success: true };
    }),
});
