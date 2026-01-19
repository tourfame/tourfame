import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Upload, Trash2, ExternalLink } from "lucide-react";

export default function AdsManagement() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [linkUrl, setLinkUrl] = useState<string>("");
  const [placement, setPlacement] = useState<"home_top" | "recommendations_top" | "favorites_top" | "search_top">("home_top");
  const [durationDays, setDurationDays] = useState<number>(7);
  const [isUploading, setIsUploading] = useState(false);
  const [filterPlacement, setFilterPlacement] = useState<string>("all");

  const { data: ads, refetch: refetchAds } = trpc.admin.getActiveAdvertisements.useQuery();

  const uploadImageMutation = trpc.admin.uploadAdImage.useMutation({
    onSuccess: (data) => {
      setImageUrl(data.imageUrl);
      setImagePreview(data.imageUrl);
      toast.success(`圖片上傳成功（${(data.fileSize / 1024).toFixed(0)} KB）`);
      setIsUploading(false);
    },
    onError: (error) => {
      toast.error(`上傳失敗: ${error.message}`);
      setIsUploading(false);
    },
  });

  const createAdMutation = trpc.admin.createAdvertisement.useMutation({
    onSuccess: () => {
      toast.success("廣告創建成功");
      handleReset();
      refetchAds();
    },
    onError: (error) => {
      toast.error(`創建失敗: ${error.message}`);
    },
  });

  const deleteAdMutation = trpc.admin.deleteAdvertisement.useMutation({
    onSuccess: () => {
      toast.success("廣告刪除成功");
      refetchAds();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 檢查文件大小（最大 5MB）
    if (file.size > 5 * 1024 * 1024) {
      toast.error("圖片大小不能超過 5MB");
      return;
    }

    // 檢查文件類型
    if (!file.type.startsWith("image/")) {
      toast.error("只能上傳圖片文件");
      return;
    }

    setImageFile(file);
    setIsUploading(true);

    // 讀取文件為 base64
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      
      // 上傳到服務器
      uploadImageMutation.mutate({ 
        imageData: base64,
        mimeType: file.type 
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAd = () => {
    if (!imageUrl) {
      toast.error("請先上傳廣告圖片");
      return;
    }

    if (!linkUrl) {
      toast.error("請輸入跳轉鏈結");
      return;
    }

    // 計算結束日期
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    createAdMutation.mutate({
      type: "tour", // 默認類型
      imageUrl,
      linkUrl,
      placement,
      durationDays,
    });
  };

  const handleDeleteAd = (adId: number) => {
    if (confirm("確定要刪除這個廣告嗎？")) {
      deleteAdMutation.mutate({ adId });
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview("");
    setImageUrl("");
    setLinkUrl("");
    setPlacement("home_top");
    setDurationDays(7);
  };

  const getPlacementLabel = (placement: string) => {
    const labels: Record<string, string> = {
      home_top: "首頁頂部",
      recommendations_top: "為你推薦頂部",
      favorites_top: "我的收藏頂部",
      search_top: "搜尋結果頂部",
    };
    return labels[placement] || placement;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-HK", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* 創建廣告表單 */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* 上傳圖片 */}
            <div className="space-y-2">
              <Label>上傳廣告圖片 *</Label>
              <div className="flex flex-col gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                  id="ad-image-upload"
                  disabled={isUploading}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("ad-image-upload")?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      上傳中...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      選擇圖片
                    </>
                  )}
                </Button>
                <span className="text-xs text-muted-foreground">
                  最大 5MB，系統會自動壓縮到約 100KB
                </span>
              </div>

              {/* 圖片預覽 */}
              {imagePreview && (
                <div className="relative mt-2">
                  <img
                    src={imagePreview}
                    alt="廣告預覽"
                    className="w-full max-w-md h-auto rounded border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setImagePreview("");
                      setImageUrl("");
                      setImageFile(null);
                    }}
                    className="absolute top-2 right-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* 跳轉鏈結 */}
            <div className="space-y-2">
              <Label htmlFor="linkUrl">跳轉鏈結 *</Label>
              <Input
                id="linkUrl"
                type="url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
            </div>

            {/* 廣告位置 */}
            <div className="space-y-2">
              <Label>廣告位置 *</Label>
              <Select
                value={placement}
                onValueChange={(value: "home_top" | "recommendations_top" | "favorites_top" | "search_top") => {
                  setPlacement(value);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="選擇廣告位置" />
                </SelectTrigger>
                <SelectContent position="popper" sideOffset={4}>
                  <SelectItem value="home_top">首頁頂部</SelectItem>
                  <SelectItem value="recommendations_top">為你推薦頂部</SelectItem>
                  <SelectItem value="favorites_top">我的收藏頂部</SelectItem>
                  <SelectItem value="search_top">搜尋結果頂部</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 持續天數 */}
            <div className="space-y-2">
              <Label htmlFor="durationDays">持續天數 *</Label>
              <Input
                id="durationDays"
                type="number"
                min={1}
                max={365}
                value={durationDays.toString()}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val) && val >= 1 && val <= 365) {
                    setDurationDays(val);
                  } else if (e.target.value === "") {
                    setDurationDays(1);
                  }
                }}
              />
              <span className="text-xs text-muted-foreground">
                廣告將從今天開始顯示 {durationDays} 天
              </span>
            </div>

            {/* 操作按鈕 */}
            <div className="flex gap-2">
              <Button
                onClick={handleCreateAd}
                disabled={createAdMutation.isPending || !imageUrl || !linkUrl}
              >
                {createAdMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    創建中...
                  </>
                ) : (
                  "創建廣告"
                )}
              </Button>
              <Button variant="outline" onClick={handleReset}>
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 廣告列表 */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4">已創建的廣告</h3>
          
          {/* 位置標籤篩選 */}
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              variant={filterPlacement === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterPlacement("all")}
            >
              全部
            </Button>
            <Button
              variant={filterPlacement === "home_top" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterPlacement("home_top")}
            >
              首頁頂部
            </Button>
            <Button
              variant={filterPlacement === "recommendations_top" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterPlacement("recommendations_top")}
            >
              為你推薦頂部
            </Button>
            <Button
              variant={filterPlacement === "favorites_top" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterPlacement("favorites_top")}
            >
              我的收藏頂部
            </Button>
            <Button
              variant={filterPlacement === "search_top" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterPlacement("search_top")}
            >
              搜尋結果頂部
            </Button>
          </div>
          
          {ads && ads.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>預覽</TableHead>
                  <TableHead>位置</TableHead>
                  <TableHead>跳轉鏈結</TableHead>
                  <TableHead>開始日期</TableHead>
                  <TableHead>結束日期</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ads
                  .filter((ad: any) => filterPlacement === "all" || ad.placement === filterPlacement)
                  .map((ad: any) => (
                  <TableRow key={ad.id}>
                    <TableCell>
                      <img
                        src={ad.imageUrl || ""}
                        alt="廣告"
                        className="w-20 h-20 object-cover rounded"
                      />
                    </TableCell>
                    <TableCell>{getPlacementLabel(ad.placement)}</TableCell>
                    <TableCell>
                      <a
                        href={ad.linkUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {ad.linkUrl?.substring(0, 30)}...
                      </a>
                    </TableCell>
                    <TableCell>{formatDate(ad.startDate)}</TableCell>
                    <TableCell>{formatDate(ad.endDate)}</TableCell>
                    <TableCell>
                      {ad.status === "active" ? (
                        <span className="text-green-600">活躍</span>
                      ) : (
                        <span className="text-gray-500">已暫停</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteAd(ad.id)}
                        disabled={deleteAdMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              暫無廣告，請創建第一個廣告
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
