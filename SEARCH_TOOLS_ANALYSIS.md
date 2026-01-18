# 平台搜尋工具分析報告

**分析日期：** 2026-01-19  
**分析者：** Manus AI

---

## 📊 搜尋工具總覽

平台目前有 **3 個搜尋工具位置**：

### 1. 首頁搜尋器（HeroSection）
- **文件：** `client/src/components/HeroSection.tsx`
- **功能：** 展開式篩選卡片
- **搜尋方式：** 不直接調用搜尋 API，而是將參數傳遞到 `/tours` 頁面
- **參數：**
  - `q`（關鍵字）
  - `minPrice`、`maxPrice`（價格範圍）
  - `minDays`、`maxDays`（天數範圍）
  - `sortBy`（排序方式）

**代碼邏輯：**
```typescript
const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();
  const params = new URLSearchParams();
  if (searchQuery.trim()) {
    params.set("q", searchQuery);
  }
  params.set("minPrice", priceRange[0].toString());
  params.set("maxPrice", priceRange[1].toString());
  params.set("minDays", daysRange[0].toString());
  params.set("maxDays", daysRange[1].toString());
  params.set("sortBy", sortBy);
  setLocation(`/tours?${params.toString()}`);
};
```

---

### 2. Tours 頁面搜尋（/tours）
- **文件：** `client/src/pages/Tours.tsx`
- **功能：** 獨立的篩選頁面，支持實時搜尋
- **搜尋方式：** 直接調用 `trpc.tours.search.useQuery()`
- **參數：**
  - `keyword`（關鍵字）
  - `minPrice`、`maxPrice`（價格範圍）
  - `minDays`、`maxDays`（天數範圍）
  - `sortBy`（排序方式）
  - `limit`（最大結果數：100）

**代碼邏輯：**
```typescript
const { data, isLoading } = trpc.tours.search.useQuery({
  keyword: searchQuery || undefined,
  minPrice: priceRange[0],
  maxPrice: priceRange[1],
  minDays: daysRange[0],
  maxDays: daysRange[1],
  sortBy,
  limit: 100,
});
```

---

### 3. Search 頁面搜尋（/search）
- **文件：** `client/src/pages/Search.tsx`
- **功能：** 另一個獨立的搜尋頁面
- **搜尋方式：** 直接調用 `trpc.tours.search.useQuery()`
- **參數：**
  - `keyword`（關鍵字）
  - `agencyId`（旅行社 ID）
  - `minPrice`、`maxPrice`（價格範圍）
  - `sortBy`（排序方式）
  - `limit`（最大結果數：100）

**代碼邏輯：**
```typescript
const { data: tours, isLoading } = trpc.tours.search.useQuery({
  keyword: keyword || undefined,
  agencyId: (agencyId && agencyId !== "all") ? Number(agencyId) : undefined,
  minPrice: priceRange[0],
  maxPrice: priceRange[1],
  sortBy,
  limit: 100,
});
```

---

## ✅ 共用 API 確認

**結論：是的，所有搜尋工具都共用同一個搜尋 API**

### 後端 API 定義
- **文件：** `server/routers/tours.ts`
- **API 名稱：** `tours.search`
- **類型：** `publicProcedure`（公開訪問）

**API 參數定義：**
```typescript
search: publicProcedure
  .input(
    z.object({
      keyword: z.string().optional(),
      minPrice: z.number().optional(),
      maxPrice: z.number().optional(),
      minDays: z.number().optional(),
      maxDays: z.number().optional(),
      agencyId: z.number().optional(),
      sortBy: z.string().optional().default("rating_desc"),
      limit: z.number().min(1).max(100).optional().default(100),
    })
  )
  .query(async ({ input }) => {
    return await searchTours(input);
  }),
```

### 數據庫查詢函數
- **文件：** `server/db.ts`
- **函數名稱：** `searchTours()`
- **功能：** 統一處理所有搜尋邏輯

---

## 🔍 參數使用情況對比

| 參數 | 首頁搜尋器 | Tours 頁面 | Search 頁面 | API 支持 |
|------|-----------|-----------|------------|---------|
| `keyword` | ✅ | ✅ | ✅ | ✅ |
| `minPrice` | ✅ | ✅ | ✅ | ✅ |
| `maxPrice` | ✅ | ✅ | ✅ | ✅ |
| `minDays` | ✅ | ✅ | ❌ | ✅ |
| `maxDays` | ✅ | ✅ | ❌ | ✅ |
| `agencyId` | ❌ | ❌ | ✅ | ✅ |
| `sortBy` | ✅ | ✅ | ✅ | ✅ |
| `limit` | ❌ | ✅ | ✅ | ✅ |

---

## ⚠️ 發現的問題

### 1. **參數使用不一致**
- **問題：** Search 頁面不支持天數篩選（`minDays`、`maxDays`）
- **影響：** 用戶無法在 Search 頁面按天數篩選旅行團
- **建議：** 添加天數篩選功能到 Search 頁面

### 2. **旅行社篩選缺失**
- **問題：** 首頁和 Tours 頁面不支持旅行社篩選（`agencyId`）
- **影響：** 用戶無法在首頁和 Tours 頁面按旅行社篩選
- **建議：** 添加旅行社篩選功能到所有搜尋工具

### 3. **首頁搜尋器的跳轉邏輯**
- **問題：** 首頁搜尋器不直接調用 API，而是跳轉到 `/tours` 頁面
- **影響：** 增加了一次頁面跳轉，用戶體驗稍差
- **建議：** 保持現有邏輯（這是合理的設計）

### 4. **Search 頁面的存在必要性**
- **問題：** Search 頁面（`/search`）和 Tours 頁面（`/tours`）功能高度重疊
- **影響：** 代碼冗餘，維護成本增加
- **建議：** 考慮合併兩個頁面，或明確區分功能

---

## 📈 優化建議

### 建議 1：統一參數支持
**目標：** 確保所有搜尋工具支持相同的參數

**實施步驟：**
1. 在 Search 頁面添加天數篩選（`minDays`、`maxDays`）
2. 在首頁和 Tours 頁面添加旅行社篩選（`agencyId`）
3. 確保所有頁面的篩選條件一致

### 建議 2：合併或區分 Search 和 Tours 頁面
**選項 A：合併頁面**
- 刪除 `/search` 頁面，將所有搜尋功能集中到 `/tours` 頁面
- 優點：減少代碼冗餘，統一用戶體驗
- 缺點：需要重構現有代碼

**選項 B：明確區分功能**
- `/search`：簡單搜尋（關鍵字 + 旅行社）
- `/tours`：高級搜尋（完整篩選條件）
- 優點：功能分層清晰
- 缺點：需要向用戶解釋兩個頁面的區別

### 建議 3：創建共用的篩選組件
**目標：** 減少代碼重複，提高可維護性

**實施步驟：**
1. 創建 `SearchFilters.tsx` 組件
2. 將所有篩選邏輯封裝到該組件中
3. 在首頁、Tours 頁面和 Search 頁面中復用該組件

---

## 📝 總結

### 優點
✅ 所有搜尋工具共用同一個後端 API（`tours.search`）  
✅ API 設計合理，支持多種篩選參數  
✅ 搜尋邏輯統一，易於維護  

### 缺點
❌ 參數使用不一致（Search 頁面缺少天數篩選）  
❌ 功能分佈不均（旅行社篩選只在 Search 頁面可用）  
❌ 存在功能重疊的頁面（Search 和 Tours）  

### 建議優先級
1. **高優先級：** 統一參數支持（添加缺失的篩選功能）
2. **中優先級：** 決定 Search 和 Tours 頁面的定位（合併或區分）
3. **低優先級：** 創建共用的篩選組件（提高代碼質量）

---

**報告結束**
