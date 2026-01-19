import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";

export default function AdsManagement() {
  const [adType, setAdType] = useState<"tour" | "agency">("tour");
  const [selectedId, setSelectedId] = useState<string>("");
  const [placement, setPlacement] = useState<"home_featured" | "search_top">("search_top");
  const [durationDays, setDurationDays] = useState<string>("30");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [linkUrl, setLinkUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string>("");

  const uploadImageMutation = trpc.admin.uploadAdImage.useMutation();

  const { data: tours } = trpc.admin.getAllTours.useQuery({ limit: 100 });
  const { data: agencies } = trpc.tours.getAgencies.useQuery();
  const { data: activeAds, refetch: refetchAds } = trpc.admin.getActiveAdvertisements.useQuery();

  const createAdMutation = trpc.admin.createAdvertisement.useMutation({
    onSuccess: () => {
      toast.success("廣告已創建");
      setSelectedId("");
      setImageUrl("");
      setLinkUrl("");
      refetchAds();
    },
    onError: (error) => {
      toast.error(`創建失敗: ${error.message}`);
    },
  });

  const deleteAdMutation = trpc.admin.deleteAdvertisement.useMutation({
    onSuccess: () => {
      toast.success("廣告已刪除");
      refetchAds();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDeleteAd = (adId: number) => {
    if (confirm("確定要刪除這個廣告嗎？")) {
      deleteAdMutation.mutate({ adId });
    }
  };

  const handleCreateAd = () => {
    if (!selectedId) {
      toast.error("請選擇旅行團或旅行社");
      return;
    }

    const id = parseInt(selectedId);
    if (isNaN(id)) {
      toast.error("無效的 ID");
      return;
    }

    const duration = parseInt(durationDays);
    if (isNaN(duration) || duration < 1) {
      toast.error("請輸入有效的天數");
      return;
    }

    createAdMutation.mutate({
      type: adType,
      tourId: adType === "tour" ? id : undefined,
      agencyId: adType === "agency" ? id : undefined,
      placement,
      durationDays: duration,
      priority: 0,
      imageUrl: imageUrl || undefined,
      linkUrl: linkUrl || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label>廣告圖片</Label>
          
          {/* 圖片預覽 */}
          {imagePreview && (
            <div className="relative w-full h-48 border rounded-lg overflow-hidden">
              <img
                src={imagePreview}
                alt="廣告圖片預覽"
                className="w-full h-full object-cover"
              />
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => {
                  setImagePreview("");
                  setImageUrl("");
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          
          {/* 上傳按鈕 */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={isUploading}
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = async (e: any) => {
                  const file = e.target?.files?.[0];
                  if (!file) return;
                  
                  // 檢查文件大小（5MB）
                  if (file.size > 5 * 1024 * 1024) {
                    toast.error('圖片大小不能超過 5MB');
                    return;
                  }
                  
                  setIsUploading(true);
                  try {
                    // 讀取文件為 base64
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                      const base64Data = event.target?.result as string;
                      
                      // 上傳到服務器
                      const result = await uploadImageMutation.mutateAsync({
                        imageData: base64Data,
                        mimeType: file.type,
                      });
                      
                      setImageUrl(result.imageUrl);
                      setImagePreview(result.imageUrl);
                      toast.success(`圖片上傳成功（${(result.fileSize / 1024).toFixed(1)}KB）`);
                    };
                    reader.readAsDataURL(file);
                  } catch (error: any) {
                    toast.error(`上傳失敗: ${error.message}`);
                  } finally {
                    setIsUploading(false);
                  }
                };
                input.click();
              }}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  上傳中...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  上傳圖片
                </>
              )}
            </Button>
          </div>
          
          {/* 或手動輸入 URL */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">或</span>
            </div>
          </div>
          
          <Input
            type="text"
            value={imageUrl}
            onChange={(e) => {
              setImageUrl(e.target.value);
              setImagePreview(e.target.value);
            }}
            placeholder="輸入圖片 URL（可選）"
          />
          
          <p className="text-xs text-muted-foreground">
            支援上傳本地圖片（最大 5MB，自動壓縮到 100KB）或手動輸入圖片 URL
          </p>
        </div>

        <div className="grid gap-2">
          <Label>跳轉鏈結 URL</Label>
          <Input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="輸入跳轉鏈結 URL（可選）"
          />
          <p className="text-xs text-muted-foreground">
            如果不填寫，將跳轉到旅行團或旅行社的詳情頁面
          </p>
        </div>

        <div className="grid gap-2">
          <Label>廣告類型</Label>
          <Select value={adType} onValueChange={(v: any) => { setAdType(v); setSelectedId(""); }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tour">旅行團</SelectItem>
              <SelectItem value="agency">旅行社</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label>{adType === "tour" ? "選擇旅行團" : "選擇旅行社"}</Label>
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger>
              <SelectValue placeholder={adType === "tour" ? "選擇旅行團" : "選擇旅行社"} />
            </SelectTrigger>
            <SelectContent>
              {adType === "tour" && tours?.map((tour: any) => (
                <SelectItem key={tour.id} value={tour.id.toString()}>
                  {tour.title} - {tour.destination}
                </SelectItem>
              ))}
              {adType === "agency" && agencies?.map((agency: any) => (
                <SelectItem key={agency.id} value={agency.id.toString()}>
                  {agency.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label>廣告位置</Label>
          <Select value={placement} onValueChange={(v: any) => setPlacement(v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="search_top">搜尋結果頂部</SelectItem>
              <SelectItem value="home_featured">首頁精選</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label>持續天數</Label>
          <Input
            type="number"
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            placeholder="30"
            min="1"
          />
        </div>

        <Button
          onClick={handleCreateAd}
          disabled={createAdMutation.isPending}
          className="w-full"
        >
          {createAdMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          創建廣告
        </Button>
      </div>

      {/* 廣告統計儀表板 */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">當前廣告統計</h3>
        {activeAds && activeAds.length > 0 ? (
          <div className="space-y-4">
            {activeAds.map((ad: any) => (
              <div key={ad.id} className="p-4 border rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">
                      {ad.type === "tour" ? `旅行團: ${ad.tourId}` : `旅行社: ${ad.agencyId}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      位置: {ad.placement === "search_top" ? "搜尋結果頂部" : "首頁精選"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      狀態: {ad.status === "active" ? "活躍" : ad.status === "paused" ? "暫停" : "已結束"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      結束日期: {new Date(ad.endDate).toLocaleDateString("zh-HK")}
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteAd(ad.id)}
                    disabled={deleteAdMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-2 border-t">
                  <div>
                    <p className="text-xs text-muted-foreground">曝光次數</p>
                    <p className="text-2xl font-bold">{ad.impressions || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">點擊次數</p>
                    <p className="text-2xl font-bold">{ad.clicks || 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">點擊率 (CTR)</p>
                    <p className="text-2xl font-bold">
                      {ad.impressions > 0
                        ? ((ad.clicks / ad.impressions) * 100).toFixed(2)
                        : "0.00"}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">目前沒有活躍的廣告</p>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">使用說明</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• <strong>搜尋結果頂部</strong>：廣告會顯示在旅行團搜尋結果頁面的頂部，標記為「推薦」</p>
          <p>• <strong>首頁精選</strong>：廣告會顯示在網站首頁的精選區塊</p>
          <p>• 廣告到期後會自動停止顯示</p>
          <p>• 點擊追蹤會自動記錄用戶點擊廣告的次數</p>
        </div>
      </div>
    </div>
  );
}
