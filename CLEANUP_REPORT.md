# 網站原碼清理報告

## 掃描日期：2026-01-20

### 1. 未使用的組件

#### 1.1 完全未使用的組件
- **AIChatBox.tsx** - AI 聊天組件，項目中未使用
- **ManusDialog.tsx** - Manus 對話框組件，項目中未使用
- **SearchFilters.tsx** - 搜尋篩選組件，項目中未使用
- **ImageCategoriesTab.tsx** - 圖片分類標籤組件，已導入但未實際使用（之前已刪除圖片管理功能）

#### 1.2 模板預設組件（保留）
- **Map.tsx** - Google Maps 組件，模板預設，保留以備將來使用
- **DashboardLayout.tsx** - 管理後台佈局，正在使用中

### 2. 靜態資源使用情況

#### 2.1 圖片資源（全部使用中）
- **tour-background.jpg** - TourCard.tsx 中使用（預設背景圖）
- **travel-background.png** - TourDetail.tsx 和 Tours.tsx 中使用（頁面背景圖）
- **tour-images/japan.png** - TourCard.tsx 中使用
- **tour-images/europe.png** - TourCard.tsx 中使用
- **tour-images/asia.png** - TourCard.tsx 中使用
- **tour-images/china.png** - TourCard.tsx 中引用但文件不存在（需要添加）

### 3. 測試文件

#### 3.1 單元測試文件（保留）
所有 26 個 .test.ts 文件都是有效的單元測試，應該保留：
- server/admin.test.ts
- server/auth.logout.test.ts
- server/auth.resetPassword.test.ts
- server/auth.test.ts
- server/auth.username.test.ts
- server/deleteScrapeJob.test.ts
- server/email.test.ts
- server/favorites.test.ts
- server/featured-tours.test.ts
- server/importExtractedTours.test.ts
- server/importTours.test.ts
- server/pdfDiscovery.test.ts
- server/pdfOcr.test.ts
- server/pdfParser.test.ts
- server/platform.test.ts
- server/rating.comment.test.ts
- server/ratings-comments.test.ts
- server/recommendations.test.ts
- server/removeDuplicates.test.ts
- server/reviews.test.ts
- server/storage.delete.test.ts
- server/storage.test.ts
- server/textExtraction.test.ts
- server/tours.search.test.ts
- server/tours.test.ts
- server/user-management.test.ts

### 4. 建議刪除的文件

#### 4.1 未使用的組件
- client/src/components/AIChatBox.tsx
- client/src/components/ManusDialog.tsx
- client/src/components/SearchFilters.tsx
- client/src/components/ImageCategoriesTab.tsx

#### 4.2 需要添加的資源
- client/public/tour-images/china.png（TourCard.tsx 中引用但不存在）

### 5. TypeScript 錯誤

#### 5.1 需要修復的錯誤
- client/src/pages/Admin.tsx(1462,34): 'jobs' is possibly 'undefined'
- client/src/pages/Admin.tsx(1462,129): 'jobs' is possibly 'undefined'
- client/src/pages/Admin.tsx(1464,48): 'jobs' is possibly 'undefined'
- client/src/pages/Admin.tsx(1485,20): 'jobs' is possibly 'undefined'

### 6. 清理建議

1. **刪除未使用的組件**（4 個文件）
2. **添加缺失的圖片資源**（china.png）
3. **修復 TypeScript 錯誤**（Admin.tsx 中的 jobs 可能為 undefined）
4. **保留所有測試文件**（用於持續集成和測試）
5. **保留模板預設組件**（Map.tsx 等，以備將來使用）

### 7. 預計清理效果

- 刪除文件數量：4 個
- 減少代碼行數：約 500-800 行
- 清理後項目更加整潔，減少維護負擔
