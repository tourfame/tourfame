import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";

export default function AdsManagement() {
  const [adType, setAdType] = useState<"tour" | "agency">("tour");
  const [selectedId, setSelectedId] = useState<string>("");
  const [placement, setPlacement] = useState<"home_featured" | "search_top">("search_top");
  const [durationDays, setDurationDays] = useState<string>("30");

  const { data: tours } = trpc.admin.getAllTours.useQuery({ limit: 100 });
  const { data: agencies } = trpc.tours.getAgencies.useQuery();

  const createAdMutation = trpc.admin.createAdvertisement.useMutation({
    onSuccess: () => {
      toast.success("廣告已創建");
      setSelectedId("");
    },
    onError: (error) => {
      toast.error(`創建失敗: ${error.message}`);
    },
  });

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
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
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

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">使用說明</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• <strong>搜尋結果頂部</strong>：廣告會顯示在旅行團搜尋結果頁面的頂部，標記為「推薦」</p>
          <p>• <strong>首頁精選</strong>：廣告會顯示在網站首頁的精選區塊</p>
          <p>• 廣告到期後會自動停止顯示</p>
          <p>• 可以在數據庫中查看廣告的點擊和曝光統計</p>
        </div>
      </div>
    </div>
  );
}
