import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Upload, Edit } from "lucide-react";

export default function ImageCategoriesTab() {
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [newKeywords, setNewKeywords] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: categories, refetch } = trpc.admin.getImageCategories.useQuery();
  const updateKeywordsMutation = trpc.admin.updateImageKeywords.useMutation({
    onSuccess: () => {
      toast.success("關鍵字已更新");
      setShowEditDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`更新失敗：${error.message}`);
    },
  });

  const updateImageMutation = trpc.admin.updateImageFile.useMutation({
    onSuccess: () => {
      toast.success("圖片已更換");
      setUploadingImage(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`上傳失敗：${error.message}`);
      setUploadingImage(false);
    },
  });

  const handleEditKeywords = (category: any) => {
    setEditingCategory(category);
    setNewKeywords(category.keywords);
    setShowEditDialog(true);
  };

  const handleSaveKeywords = () => {
    if (!editingCategory) return;
    updateKeywordsMutation.mutate({
      id: editingCategory.id,
      keywords: newKeywords,
    });
  };

  const handleUploadImage = async (categoryId: number, file: File) => {
    setUploadingImage(true);
    
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("file", file);

      // Upload to server (you'll need to implement this endpoint)
      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("上傳失敗");
      }

      const { imageUrl } = await response.json();

      // Update category with new image URL
      updateImageMutation.mutate({
        id: categoryId,
        imageUrl,
      });
    } catch (error: any) {
      toast.error(`上傳失敗：${error.message}`);
      setUploadingImage(false);
    }
  };

  const handleFileChange = (categoryId: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast.error("請選擇圖片文件");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("圖片大小不能超過 5MB");
        return;
      }

      handleUploadImage(categoryId, file);
    }
  };

  if (!categories) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>旅行團圖片管理</CardTitle>
          <CardDescription>管理旅行團分類圖片，系統會根據目的地自動匹配對應圖片</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map((category) => (
                <div key={category.id} className="border border-border rounded-lg p-4">
                  <div 
                    className="aspect-video bg-cover bg-center rounded-md mb-3" 
                    style={{ backgroundImage: `url('${category.imageUrl}')` }} 
                  />
                  <h3 className="font-semibold mb-2">{category.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    匹配關鍵字：{category.keywords.split(',').join('、')}
                  </p>
                  <div className="flex gap-2 mb-3">
                    <Badge variant="secondary">{category.imageUrl}</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditKeywords(category)}
                      className="flex-1"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      編輯關鍵字
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="flex-1"
                    >
                      {uploadingImage ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4 mr-1" />
                      )}
                      更換圖片
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(category.id, e)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold mb-2">如何使用</h4>
              <p className="text-sm text-muted-foreground">
                系統會根據旅行團的目的地欄位自動匹配對應的圖片。例如，目的地為「日本東京」的旅行團會顯示日本圖片，目的地為「泰國曼谷」的旅行團會顯示亞洲圖片。點擊「編輯關鍵字」可以修改匹配規則，點擊「更換圖片」可以上傳新的圖片。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Keywords Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>編輯匹配關鍵字</DialogTitle>
            <DialogDescription>
              修改 {editingCategory?.name} 的匹配關鍵字（用逗號分隔）
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="keywords">匹配關鍵字</Label>
              <Input
                id="keywords"
                value={newKeywords}
                onChange={(e) => setNewKeywords(e.target.value)}
                placeholder="日本,東京,大阪,京都"
              />
              <p className="text-sm text-muted-foreground mt-2">
                請用逗號分隔多個關鍵字，例如：日本,東京,大阪
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                取消
              </Button>
              <Button 
                onClick={handleSaveKeywords}
                disabled={updateKeywordsMutation.isPending}
              >
                {updateKeywordsMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                保存
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
