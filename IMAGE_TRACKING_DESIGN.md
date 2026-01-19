# 圖片使用追蹤系統設計文檔

## 1. 系統概述

圖片使用追蹤系統用於自動檢測並清理未被數據庫引用的上傳圖片，釋放存儲空間並保持文件系統整潔。

## 2. 核心功能

### 2.1 圖片使用檢測
- 掃描 `client/public/tour-images/` 目錄下的所有圖片文件
- 查詢數據庫 `tours` 表的 `imageUrl` 欄位
- 比對找出未被引用的圖片（孤立圖片）

### 2.2 自動清理
- 定期執行清理任務（每週一次）
- 刪除未被引用超過 7 天的圖片（安全期）
- 記錄清理歷史和統計數據

### 2.3 管理介面
- 顯示圖片使用統計（總數、使用中、未使用）
- 列出所有未使用的圖片
- 提供手動清理按鈕
- 顯示清理歷史記錄

## 3. 技術架構

### 3.1 數據庫 Schema

```typescript
// 圖片清理日誌表
export const imageCleanupLogs = mysqlTable('image_cleanup_logs', {
  id: int('id').primaryKey().autoincrement(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  filePath: varchar('file_path', { length: 500 }).notNull(),
  fileSize: int('file_size'), // 文件大小（bytes）
  deletedAt: timestamp('deleted_at').notNull().defaultNow(),
  deletedBy: varchar('deleted_by', { length: 50 }).notNull(), // 'auto' or 'manual'
  reason: text('reason'), // 清理原因
});
```

### 3.2 後端 API

#### 檢測未使用的圖片
```typescript
// server/routers/admin.ts
imageTracking: {
  // 獲取圖片使用統計
  getStats: protectedProcedure.query(async () => {
    // 返回: { total, used, unused, unusedList }
  }),
  
  // 獲取未使用的圖片列表
  getUnusedImages: protectedProcedure.query(async () => {
    // 返回: [{ fileName, filePath, fileSize, uploadedAt }]
  }),
  
  // 手動清理指定圖片
  cleanupImages: protectedProcedure
    .input(z.object({
      fileNames: z.array(z.string()),
    }))
    .mutation(async ({ input }) => {
      // 刪除圖片並記錄日誌
    }),
  
  // 獲取清理歷史
  getCleanupHistory: protectedProcedure
    .input(z.object({
      limit: z.number().optional(),
    }))
    .query(async ({ input }) => {
      // 返回清理歷史記錄
    }),
}
```

### 3.3 定期任務

```typescript
// server/cron/cleanupUnusedImages.ts
import cron from 'node-cron';

// 每週日凌晨 2:00 執行
cron.schedule('0 2 * * 0', async () => {
  // 1. 掃描所有圖片文件
  // 2. 查詢數據庫引用
  // 3. 找出未使用超過 7 天的圖片
  // 4. 刪除圖片並記錄日誌
});
```

### 3.4 前端管理介面

```typescript
// client/src/pages/Admin.tsx - 新增標籤頁
<Tabs.Trigger value="image-tracking">圖片管理</Tabs.Trigger>

<Tabs.Content value="image-tracking">
  {/* 統計卡片 */}
  <div className="grid grid-cols-3 gap-4">
    <Card>
      <CardHeader>總圖片數</CardHeader>
      <CardContent>{stats.total}</CardContent>
    </Card>
    <Card>
      <CardHeader>使用中</CardHeader>
      <CardContent>{stats.used}</CardContent>
    </Card>
    <Card>
      <CardHeader>未使用</CardHeader>
      <CardContent>{stats.unused}</CardContent>
    </Card>
  </div>
  
  {/* 未使用圖片列表 */}
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>文件名</TableHead>
        <TableHead>大小</TableHead>
        <TableHead>上傳時間</TableHead>
        <TableHead>操作</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {unusedImages.map(img => (
        <TableRow key={img.fileName}>
          <TableCell>{img.fileName}</TableCell>
          <TableCell>{formatFileSize(img.fileSize)}</TableCell>
          <TableCell>{formatDate(img.uploadedAt)}</TableCell>
          <TableCell>
            <Button onClick={() => handleDelete(img.fileName)}>
              刪除
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
  
  {/* 批量清理按鈕 */}
  <Button onClick={handleCleanupAll}>
    清理所有未使用圖片
  </Button>
  
  {/* 清理歷史 */}
  <Card>
    <CardHeader>清理歷史</CardHeader>
    <CardContent>
      {/* 顯示最近 20 條清理記錄 */}
    </CardContent>
  </Card>
</Tabs.Content>
```

## 4. 實現步驟

### 階段 1: 數據庫 Schema
1. 更新 `drizzle/schema.ts` 添加 `imageCleanupLogs` 表
2. 運行 `pnpm db:push` 遷移數據庫

### 階段 2: 後端實現
1. 創建 `server/imageTracking.ts` 工具函數
   - `scanImageFiles()` - 掃描圖片文件
   - `getUsedImages()` - 查詢數據庫引用
   - `findUnusedImages()` - 找出未使用圖片
   - `deleteImages()` - 刪除圖片並記錄日誌

2. 在 `server/routers/admin.ts` 添加 API 路由
   - `imageTracking.getStats`
   - `imageTracking.getUnusedImages`
   - `imageTracking.cleanupImages`
   - `imageTracking.getCleanupHistory`

### 階段 3: 定期任務
1. 創建 `server/cron/cleanupUnusedImages.ts`
2. 在 `server/_core/scheduler.ts` 註冊定期任務

### 階段 4: 前端介面
1. 在 `client/src/pages/Admin.tsx` 添加「圖片管理」標籤頁
2. 實現統計卡片、圖片列表、清理按鈕
3. 實現清理歷史顯示

### 階段 5: 測試
1. 上傳測試圖片
2. 測試檢測功能
3. 測試手動清理
4. 測試自動清理（模擬定期任務）

## 5. 安全考慮

### 5.1 安全期機制
- 圖片上傳後 7 天內不會被自動清理
- 防止誤刪剛上傳但尚未關聯的圖片

### 5.2 權限控制
- 只有管理員可以訪問圖片管理功能
- 使用 `protectedProcedure` 確保身份驗證

### 5.3 日誌記錄
- 記錄每次清理的詳細信息
- 包括文件名、大小、刪除時間、刪除方式

### 5.4 確認機制
- 手動清理前顯示確認對話框
- 列出將要刪除的文件列表

## 6. 性能優化

### 6.1 批量操作
- 使用批量刪除減少文件系統操作次數
- 使用事務確保數據一致性

### 6.2 緩存機制
- 緩存圖片使用統計（5 分鐘）
- 減少重複的文件系統掃描

### 6.3 異步處理
- 清理操作在後台異步執行
- 不阻塞用戶界面

## 7. 未來擴展

### 7.1 圖片壓縮
- 自動壓縮大尺寸圖片
- 生成縮略圖

### 7.2 CDN 集成
- 將圖片上傳到 CDN
- 提高加載速度

### 7.3 圖片分析
- 統計圖片使用頻率
- 識別熱門圖片

### 7.4 回收站機制
- 刪除的圖片先移到回收站
- 30 天後永久刪除
