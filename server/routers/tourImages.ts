import { z } from "zod";
import { publicProcedure, protectedProcedure, router, adminProcedure } from "../_core/trpc";
import { tourImages } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { getDb } from "../db";
import { storagePut } from "../storage";
import { TRPCError } from "@trpc/server";

export const tourImagesRouter = router({
  /**
   * 獲取所有旅行團圖片
   */
  list: publicProcedure
    .input(z.object({
      category: z.string().optional(),
      agencyId: z.number().optional(),
    }).optional())
    .query(async ({ input }) => {
      const conditions = [];
      if (input?.category) {
        conditions.push(eq(tourImages.category, input.category));
      }
      if (input?.agencyId) {
        conditions.push(eq(tourImages.agencyId, input.agencyId));
      }

      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const images = await db.select().from(tourImages)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(tourImages.createdAt);

      return images;
    }),

  /**
   * 獲取特定分類的圖片（用於顯示旅行團）
   */
  getByCategory: publicProcedure
    .input(z.object({
      category: z.string(),
      agencyId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      // 優先查找特定旅行社的圖片
      if (input.agencyId) {
        const agencyImage = await db.select().from(tourImages)
          .where(and(
            eq(tourImages.category, input.category),
            eq(tourImages.agencyId, input.agencyId)
          ))
          .limit(1);

        if (agencyImage.length > 0) {
          return agencyImage[0];
        }
      }

      // 否則查找該分類的預設圖片
      const defaultImage = await db.select().from(tourImages)
        .where(and(
          eq(tourImages.category, input.category),
          eq(tourImages.isDefault, true)
        ))
        .limit(1);

      if (defaultImage.length > 0) {
        return defaultImage[0];
      }

      // 如果沒有找到，返回全局預設圖片
      const globalDefault = await db.select().from(tourImages)
        .where(and(
          eq(tourImages.category, "default"),
          eq(tourImages.isDefault, true)
        ))
        .limit(1);

      return globalDefault[0] || null;
    }),

  /**
   * 上傳旅行團圖片
   */
  upload: adminProcedure
    .input(z.object({
      imageData: z.string(), // Base64 encoded image
      category: z.string(),
      agencyId: z.number().optional(),
      isDefault: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      try {
        // 解碼 Base64 圖片
        const base64Data = input.imageData.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        // 生成文件名
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(7);
        const fileName = `tour-images/${input.category}-${timestamp}-${random}.jpg`;

        // 上傳到 S3
        const { url } = await storagePut(fileName, buffer, "image/jpeg");

        // 保存到數據庫
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const [newImage] = await db.insert(tourImages).values({
          imageUrl: url,
          category: input.category,
          agencyId: input.agencyId,
          isDefault: input.isDefault || false,
        });

        return {
          success: true,
          imageId: newImage.insertId,
          imageUrl: url,
        };
      } catch (error) {
        console.error("圖片上傳失敗:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "圖片上傳失敗",
        });
      }
    }),

  /**
   * 刪除旅行團圖片
   */
  delete: adminProcedure
    .input(z.object({
      id: z.number(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.delete(tourImages).where(eq(tourImages.id, input.id));
      return { success: true };
    }),

  /**
   * 設置預設圖片
   */
  setDefault: adminProcedure
    .input(z.object({
      imageUrl: z.string(),
      category: z.string(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      // 先移除該分類的所有預設標記
      await db.update(tourImages)
        .set({ isDefault: false })
        .where(eq(tourImages.category, input.category));

      // 插入新的預設圖片
      const [newImage] = await db.insert(tourImages).values({
        imageUrl: input.imageUrl,
        category: input.category,
        isDefault: true,
      });

      return {
        success: true,
        imageId: newImage.insertId,
      };
    }),
});
