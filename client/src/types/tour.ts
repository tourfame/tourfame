import type { Tour } from "../../../drizzle/schema";

/**
 * 擴展的旅行團類型，包含從其他表 JOIN 的欄位
 * 用於前端顯示，包含旅行社名稱、圖片等額外資訊
 * 使用 Partial<Tour> 讓所有 Tour 欄位都變成可選，以支援部分數據查詢
 */
export type TourWithExtras = Partial<Tour> & {
  // 必須欄位（用於顯示）
  id: number;
  title: string;
  destination: string;
  days: number;
  nights: number;
  price: string;
  departureDate: Date;
  reviewCount: number;
  isNoShopping: boolean;
  isVerified: boolean;
  agencyId: number;
  
  // 從 agencies 表 JOIN 的欄位
  agencyName: string | null;
  agencyLogoUrl?: string | null;
  agencyWhatsapp?: string | null;
  agencyPhone?: string | null;
  
  // 可選的額外欄位
  category?: string | null;
  tags?: string[];
  ratingCount?: number;
  commentCount?: number;
};
