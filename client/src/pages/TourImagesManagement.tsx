import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

const CATEGORIES = [
  "日本",
  "泰國",
  "韓國",
  "台灣",
  "越南",
  "新加坡",
  "馬來西亞",
  "印尼",
  "菲律賓",
  "澳洲",
  "法國",
  "英國",
  "意大利",
  "亞洲",
  "長線",
  "廣東省",
  "中國長線",
];

export default function TourImagesManagement() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [selectedAgency, setSelectedAgency] = useState<string>("other");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // const { data: agencies } = trpc.tours.listAgencies.useQuery();
  const uploadMutation = trpc.tourImages.upload.useMutation({
    onSuccess: () => {
      toast.success("圖片上傳成功！");
      setSelectedFile(null);
      setPreviewUrl("");
      setSelectedCategories([]);
    },
    onError: (error) => {
      toast.error(error.message || "圖片上傳失敗");
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("圖片大小不能超過 5MB");
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("請選擇圖片檔案");
      return;
    }

    if (selectedCategories.length === 0) {
      toast.error("請選擇至少一個分類");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = reader.result as string;

      // 為每個選中的分類上傳圖片
      for (const category of selectedCategories) {
        await uploadMutation.mutateAsync({
          imageData: base64Data,
          category,
          agencyId: selectedAgency === "other" ? undefined : parseInt(selectedAgency),
        });
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">旅行團圖片管理</h2>
        <p className="text-muted-foreground">上傳並管理不同分類的旅行團圖片</p>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-6">
          {/* 圖片上傳 */}
          <div className="space-y-2">
            <Label>旅行團圖片（可選）</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              {previewUrl ? (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt="預覽"
                    className="max-h-64 mx-auto rounded-lg"
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl("");
                    }}
                  >
                    移除圖片
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                  <div>
                    <Label
                      htmlFor="image-upload"
                      className="cursor-pointer text-primary hover:underline"
                    >
                      選擇檔案
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      尚未選取檔案
                    </p>
                  </div>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 旅行社選擇 */}
          <div className="space-y-2">
            <Label>旅行社</Label>
            <Select value={selectedAgency} onValueChange={setSelectedAgency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 分類選擇 */}
          <div className="space-y-2">
            <Label>分類</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategories.includes(category) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleCategory(category)}
                  type="button"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {/* 上傳按鈕 */}
          <Button
            onClick={handleUpload}
            disabled={uploadMutation.isPending || !selectedFile}
            className="w-full"
          >
            {uploadMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                上傳中...
              </>
            ) : (
              "上傳圖片"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
