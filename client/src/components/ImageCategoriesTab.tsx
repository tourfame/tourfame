import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Upload, Edit, Trash2 } from "lucide-react";

export default function ImageCategoriesTab() {
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newKeywords, setNewKeywords] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryKeywords, setNewCategoryKeywords] = useState("");
  const [newCategoryImage, setNewCategoryImage] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createFileInputRef = useRef<HTMLInputElement>(null);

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

  const createCategoryMutation = trpc.admin.createImageCategory.useMutation({
    onSuccess: () => {
      toast.success("圖片分類已新增");
      setShowCreateDialog(false);
      setNewCategoryName("");
      setNewCategoryKeywords("");
      setNewCategoryImage(null);
      refetch();
    },
    onError: (error) => {
      toast.error(`新增失敗：${error.message}`);
    },
  });

  const deleteCategoryMutation = trpc.admin.deleteImageCategory.useMutation({
    onSuccess: () => {
      toast.success("圖片分類已刪除");
      refetch();
    },
    onError: (error) => {
      toast.error(`刪除失敗：${error.message}`);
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

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("請輸入分類名稱");
      return;
    }
    if (!newCategoryKeywords.trim()) {
      toast.error("請輸入匹配關鍵字");
      return;
    }
    if (!newCategoryImage) {
      toast.error("請上傳圖片");
      return;
    }

    try {
      // Upload image first
      const formData = new FormData();
      formData.append("file", newCategoryImage);

      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("圖片上傳失敗");
      }

      const { imageUrl } = await response.json();

      // Create category with uploaded image URL
      createCategoryMutation.mutate({
        name: newCategoryName,
        keywords: newCategoryKeywords,
        imageUrl,
      });
    } catch (error: any) {
      toast.error(`新增失敗：${error.message}`);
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
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>旅行團圖片管理</CardTitle>
              <CardDescription>管理旅行團分類圖片，系統會根據目的地自動匹配對應圖片</CardDescription>
            </div>
            <Button onClick={() => setShowCreateDialog(true)}>
              新增分類
            </Button>
          </div>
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
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (confirm(`確定要刪除圖片分類「${category.name}」嗎？此操作無法復原。`)) {
                          deleteCategoryMutation.mutate({ id: category.id });
                        }
                      }}
                      disabled={deleteCategoryMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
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


          </div>
        </CardContent>
      </Card>

      {/* Create Category Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增圖片分類</DialogTitle>
            <DialogDescription>輸入分類名稱、匹配關鍵字並上傳圖片</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="category-name">分類名稱</Label>
              <Input
                id="category-name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="例如：美國、東南亞"
              />
            </div>
            <div>
              <Label htmlFor="category-keywords">匹配關鍵字</Label>
              <Input
                id="category-keywords"
                value={newCategoryKeywords}
                onChange={(e) => setNewCategoryKeywords(e.target.value)}
                placeholder="以逗號分隔，例如：美國,紐約,洛杉磯,旅金山"
              />
            </div>
            <div>
              <Label htmlFor="category-image">分類圖片</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => createFileInputRef.current?.click()}
                  className="flex-1"
                >
                  {newCategoryImage ? newCategoryImage.name : "選擇圖片"}
                </Button>
                <input
                  ref={createFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (!file.type.startsWith("image/")) {
                        toast.error("請選擇圖片文件");
                        return;
                      }
                      if (file.size > 5 * 1024 * 1024) {
                        toast.error("圖片大小不能超過 5MB");
                        return;
                      }
                      setNewCategoryImage(file);
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex justify-start gap-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                取消
              </Button>
              <Button 
                onClick={handleCreateCategory}
                disabled={createCategoryMutation.isPending}
              >
                {createCategoryMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    新增中...
                  </>
                ) : (
                  "確認新增"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
