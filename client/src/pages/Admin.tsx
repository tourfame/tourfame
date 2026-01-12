import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Plus, ExternalLink, CheckCircle, XCircle, Clock, Edit, Trash2 } from "lucide-react";
import UsersManagement from "@/components/UsersManagement";

// Users Management Component - Now imported from separate file

// Tours Management Component
function ToursManagement() {
  const utils = trpc.useUtils();
  const [editingTour, setEditingTour] = useState<any>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingTourId, setDeletingTourId] = useState<number | null>(null);

  const { data: tours } = trpc.admin.getAllTours.useQuery({ limit: 50 });

  const updateTourMutation = trpc.admin.updateTour.useMutation({
    onSuccess: () => {
      toast.success("旅行團更新成功");
      setShowEditDialog(false);
      setEditingTour(null);
      utils.admin.getAllTours.invalidate();
    },
    onError: (error: any) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  const deleteTourMutation = trpc.admin.deleteTour.useMutation({
    onSuccess: () => {
      toast.success("旅行團刪除成功");
      setShowDeleteDialog(false);
      setDeletingTourId(null);
      utils.admin.getAllTours.invalidate();
    },
    onError: (error: any) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleEdit = (tour: any) => {
    setEditingTour(tour);
    setShowEditDialog(true);
  };

  const handleDelete = (tourId: number) => {
    setDeletingTourId(tourId);
    setShowDeleteDialog(true);
  };

  const handleUpdateSubmit = () => {
    if (!editingTour) return;

    const title = (document.getElementById("edit-tour-title") as HTMLInputElement)?.value;
    const destination = (document.getElementById("edit-tour-destination") as HTMLInputElement)?.value;
    const days = parseInt((document.getElementById("edit-tour-days") as HTMLInputElement)?.value);
    const nights = parseInt((document.getElementById("edit-tour-nights") as HTMLInputElement)?.value);
    const price = parseFloat((document.getElementById("edit-tour-price") as HTMLInputElement)?.value);
    const originalPrice = parseFloat((document.getElementById("edit-tour-original-price") as HTMLInputElement)?.value);
    const departureDate = (document.getElementById("edit-tour-departure-date") as HTMLInputElement)?.value;
    const tourType = (document.getElementById("edit-tour-type") as HTMLSelectElement)?.value as any;

    updateTourMutation.mutate({
      tourId: editingTour.id,
      title,
      destination,
      days,
      nights,
      price,
      originalPrice: originalPrice || undefined,
      departureDate,
      tourType,
    });
  };

  const confirmDelete = () => {
    if (!deletingTourId) return;
    deleteTourMutation.mutate({ tourId: deletingTourId });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>旅行團管理</CardTitle>
          <CardDescription>查看、編輯和刪除旅行團</CardDescription>
        </CardHeader>
        <CardContent>
          {!tours || tours.length === 0 ? (
            <p className="text-sm text-muted-foreground">沒有旅行團資料</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>標題</TableHead>
                  <TableHead>目的地</TableHead>
                  <TableHead>旅行社</TableHead>
                  <TableHead>天數</TableHead>
                  <TableHead>價格</TableHead>
                  <TableHead>出發日期</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tours.map((tour) => (
                  <TableRow key={tour.id}>
                    <TableCell>{tour.id}</TableCell>
                    <TableCell className="max-w-xs truncate">{tour.title}</TableCell>
                    <TableCell>{tour.destination}</TableCell>
                    <TableCell>{tour.agencyName}</TableCell>
                    <TableCell>{tour.days}日{tour.nights}夜</TableCell>
                    <TableCell>HK${tour.price}</TableCell>
                    <TableCell>{tour.departureDate ? new Date(tour.departureDate).toLocaleDateString() : "-"}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(tour)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(tour.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Edit Tour Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>編輯旅行團</DialogTitle>
            <DialogDescription>修改旅行團資訊</DialogDescription>
          </DialogHeader>
          {editingTour && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-tour-title">標題</Label>
                <Input id="edit-tour-title" defaultValue={editingTour.title} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-tour-destination">目的地</Label>
                  <Input id="edit-tour-destination" defaultValue={editingTour.destination} />
                </div>
                <div>
                  <Label htmlFor="edit-tour-departure-date">出發日期</Label>
                  <Input id="edit-tour-departure-date" defaultValue={editingTour.departureDate} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-tour-days">天數</Label>
                  <Input id="edit-tour-days" type="number" defaultValue={editingTour.days} />
                </div>
                <div>
                  <Label htmlFor="edit-tour-nights">夜數</Label>
                  <Input id="edit-tour-nights" type="number" defaultValue={editingTour.nights} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-tour-price">價格 (HK$)</Label>
                  <Input id="edit-tour-price" type="number" defaultValue={editingTour.price} />
                </div>
                <div>
                  <Label htmlFor="edit-tour-original-price">原價 (HK$)</Label>
                  <Input id="edit-tour-original-price" type="number" defaultValue={editingTour.originalPrice || ""} />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-tour-type">團型</Label>
                <Select defaultValue={editingTour.tourType}>
                  <SelectTrigger id="edit-tour-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pure_play">純玩</SelectItem>
                    <SelectItem value="luxury">豪華</SelectItem>
                    <SelectItem value="cruise">郵輪</SelectItem>
                    <SelectItem value="budget">經濟</SelectItem>
                    <SelectItem value="family">家庭</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  取消
                </Button>
                <Button onClick={handleUpdateSubmit} disabled={updateTourMutation.isPending}>
                  {updateTourMutation.isPending ? "更新中..." : "保存"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認刪除</DialogTitle>
            <DialogDescription>您確定要刪除這個旅行團嗎？此操作無法復原。</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleteTourMutation.isPending}>
              {deleteTourMutation.isPending ? "刪除中..." : "確認刪除"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function Admin() {
  const utils = trpc.useUtils();
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [phone, setPhone] = useState("");
  const [agencyId, setAgencyId] = useState<number | null>(null);
  const [category, setCategory] = useState<"japan" | "asia" | "long_haul" | "china_long_haul" | "guangdong">("japan");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [scrapedTours, setScrapedTours] = useState<any[]>([]);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [editingTourIndex, setEditingTourIndex] = useState<number | null>(null);
  const [editedTourData, setEditedTourData] = useState<any>(null);

  // Clear scraped tours on component mount
  useEffect(() => {
    setScrapedTours([]);
    setShowImportDialog(false);
    setEditingTourIndex(null);
    setEditedTourData(null);
  }, []);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"scrape" | "agencies" | "users">("scrape");
  const [selectedJobIds, setSelectedJobIds] = useState<Set<number>>(new Set());
  const [agencyEdits, setAgencyEdits] = useState<Record<number, { whatsapp: string; phone: string }>>({});
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);

  const { data: jobs } = trpc.admin.getScrapeJobs.useQuery();
  const { data: agencies } = trpc.tours.getAgencies.useQuery();

  // Sort agencies by custom order
  const agencyOrder = [
    '捷旅', '東瀛遊', '縱橫遊', '勝景遊', '想旅遊', '永安旅遊', '新怡旅遊', '新華旅遊',
    '美味假期', '美食之旅',
    '關鍵旅遊', '專業旅運', '學聯旅遊', '食玩假期', '周遊假期', '星晨旅遊', '八達旅遊', '如意假期', '翠明假期', '廣東旅遊', '金怡假期',
    '油麻地旅遊', '美麗華旅遊', '貴豪旅行社', '領華旅行社', '四海旅行社', '印跡天下旅行社', '香港中國旅行社',
    '其他'
  ];
  
  const sortedAgencies = agencies ? [...agencies].sort((a, b) => {
    const aIndex = agencyOrder.indexOf(a.name);
    const bIndex = agencyOrder.indexOf(b.name);
    
    // If both are in the order list, sort by their position
    if (aIndex !== -1 && bIndex !== -1) {
      return aIndex - bIndex;
    }
    
    // If only one is in the order list, it comes first
    if (aIndex !== -1) return -1;
    if (bIndex !== -1) return 1;
    
    // If neither is in the order list, sort alphabetically
    return a.name.localeCompare(b.name, 'zh-Hant');
  }) : [];

  const createJobMutation = trpc.admin.createScrapeJob.useMutation({
    onSuccess: (data) => {
      toast.success("爬蟲任務已創建，正在執行爬取...");
      setUrl("");
      setAgencyId(null);
      utils.admin.getScrapeJobs.invalidate();
      // Auto-execute the scrape job
      if (data.jobId) {
        handleExecute(data.jobId);
      }
    },
    onError: (error: any) => {
      toast.error(`創建失敗: ${error.message}`);
    },
  });

  const executeMutation = trpc.admin.executeScrape.useMutation({
    onSuccess: (data) => {
      toast.success(`成功抓取 ${data.toursFound} 個旅行團`);
      setScrapedTours(data.tours);
      setShowImportDialog(true);
      utils.admin.getScrapeJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`爬取失敗: ${error.message}`);
    },
  });

  const importMutation = trpc.admin.importTours.useMutation({
    onSuccess: (data) => {
      toast.success(`成功導入 ${data.imported} 個旅行團`);
      setShowImportDialog(false);
      setScrapedTours([]);
      setSelectedJobId(null);
      utils.admin.getScrapeJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`導入失敗: ${error.message}`);
    },
  });

  const uploadPdfMutation = trpc.admin.uploadPdfForPreview.useMutation({
    onSuccess: () => {
      // Refetch jobs to get updated pdfUrl
      utils.admin.getScrapeJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`PDF 上傳失敗: ${error.message}`);
    },
  });

  const uploadLogoMutation = trpc.admin.uploadAgencyLogo.useMutation({
    onSuccess: (data) => {
      toast.success("旅行團圖片上傳成功");
      setUploadedImageUrl(data.logoUrl); // Save the uploaded image URL
      setLogoFile(null);
      setLogoPreview(null);
    },
    onError: (error: any) => {
      toast.error(`上傳失敗: ${error.message}`);
    },
  });

  const deleteMutation = trpc.admin.deleteScrapeJob.useMutation({
    onSuccess: () => {
      toast.success("任務已刪除");
      utils.admin.getScrapeJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const bulkDeleteMutation = trpc.admin.bulkDeleteScrapeJobs.useMutation({
    onSuccess: (data) => {
      toast.success(`成功刪除 ${data.deleted} 個任務`);
      setSelectedJobIds(new Set());
      utils.admin.getScrapeJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`批量刪除失敗: ${error.message}`);
    },
  });

  const updateAgencyMutation = trpc.tours.updateAgency.useMutation({
    onSuccess: () => {
      toast.success("旅行社資訊已保存");
    },
    onError: (error: any) => {
      toast.error(`保存失敗: ${error.message}`);
    },
  });

  const updateJobMutation = trpc.admin.updateScrapeJobInfo.useMutation({
    onSuccess: () => {
      toast.success("任務已更新");
      setShowEditDialog(false);
      setEditingJob(null);
      utils.admin.getScrapeJobs.invalidate();
    },
    onError: (error: any) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("請選擇圖片檔案");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("圖片大小不能超過5MB");
      return;
    }

    setLogoFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadLogo = async () => {
    if (!logoFile || !agencyId) {
      toast.error("請選擇旅行社和圖片");
      return;
    }

    // Convert file to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      uploadLogoMutation.mutate({
        agencyId,
        imageData: base64,
        mimeType: logoFile.type,
      });
    };
    reader.readAsDataURL(logoFile);
  };

  const handleCreateJob = async () => {
    if (!url) {
      toast.error("請輸入網站URL");
      return;
    }

    if (!agencyId) {
      toast.error("請選擇旅行社");
      return;
    }

    // Get agency name from agencies list
    const agency = agencies?.find(a => a.id === agencyId);
    if (!agency) {
      toast.error("找不到旅行社資訊");
      return;
    }

    // If there's a logo file, upload it first
    if (logoFile) {
      try {
        // Convert file to base64
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = (reader.result as string).split(",")[1];
            resolve(result);
          };
          reader.onerror = reject;
          reader.readAsDataURL(logoFile);
        });

        await uploadLogoMutation.mutateAsync({
          agencyId,
          imageData: base64,
          mimeType: logoFile.type,
        });
        toast.success("圖片上傳成功");
        // Clear logo file after successful upload
        setLogoFile(null);
        setLogoPreview(null);
      } catch (error) {
        toast.error("圖片上傳失敗，但將繼續創建任務");
      }
    }

    createJobMutation.mutate({ 
      name: agency.name,
      url, 
      price: price ? parseFloat(price) : undefined,
      whatsapp: whatsapp || undefined,
      phone: phone || undefined,
      agencyId,
      category: category as any,
    });
  };

  const handleExecute = (jobId: number) => {
    setSelectedJobId(jobId);
    executeMutation.mutate({ jobId });
  };

  const handleImport = () => {
    if (!selectedJobId || scrapedTours.length === 0) {
      toast.error("沒有可導入的數據");
      return;
    }

    // Get agency ID from the job
    const job = jobs?.find(j => j.id === selectedJobId);
    if (!job || !job.agencyId) {
      toast.error("找不到任務的旅行社資訊");
      return;
    }

    // Get agency logo as fallback image
    const agency = agencies?.find(a => a.id === job.agencyId);
    const fallbackImageUrl = agency?.logoUrl || null;

    // Add agency ID, tour type, and image URL (uploaded or agency logo)
    const toursWithDefaults = scrapedTours.map((tour) => ({
      ...tour,
      agencyId: job.agencyId,
      tourType: tour.tourType || "pure_play" as const,
      imageUrl: uploadedImageUrl || fallbackImageUrl, // Use uploaded image or agency logo
    }));

    importMutation.mutate({
      jobId: selectedJobId,
      tours: toursWithDefaults,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            完成
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            失敗
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-500">
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            處理中
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            等待中
          </Badge>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="mb-2">管理員後台</h1>
          <p className="text-muted-foreground">
            管理爬蟲任務和旅行社資訊
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border">
          <button
            onClick={() => setActiveTab("scrape")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "scrape"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            新增爬蟲任務
          </button>
          <button
            onClick={() => setActiveTab("agencies")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "agencies"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            旅行社
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "users"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            管理會員
          </button>

        </div>

        {/* Scrape Jobs Tab */}
        {activeTab === "scrape" && (
          <>
        {/* Create Scrape Job */}
        <Card>
          <CardHeader>
            <CardTitle>新增爬蟲任務</CardTitle>
            <CardDescription>
              輸入旅行社網站URL，系統將自動抓取旅行團資訊
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Logo Upload Section */}
              <div>
                <Label htmlFor="logo-upload">旅行團圖片（可選）</Label>
                <div className="mt-2 space-y-3">
                  <Input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="w-full"
                  />
                  {logoPreview && (
                    <div className="flex items-center gap-3">
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="h-16 w-16 object-contain border rounded"
                      />
                      <p className="text-sm text-muted-foreground">
                        {logoFile?.name}
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    選擇圖片後，點擊「創建任務」將自動上傳圖片並創建任務（支持JPG/PNG，最大5MB）
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="agency">旅行社</Label>
                <Select
                  value={agencyId?.toString() || ""}
                  onValueChange={(value) => setAgencyId(Number(value))}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="選擇旅行社" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortedAgencies.map((agency) => (
                      <SelectItem key={agency.id} value={agency.id.toString()}>
                        {agency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category Selection */}
              <div>
                <Label className="mb-2">分類</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant={category === "japan" ? "default" : "outline"}
                    onClick={() => setCategory("japan")}
                  >
                    日本
                  </Button>
                  <Button
                    type="button"
                    variant={category === "asia" ? "default" : "outline"}
                    onClick={() => setCategory("asia")}
                  >
                    亞洲
                  </Button>
                  <Button
                    type="button"
                    variant={category === "long_haul" ? "default" : "outline"}
                    onClick={() => setCategory("long_haul")}
                  >
                    長線
                  </Button>
                  <Button
                    type="button"
                    variant={category === "guangdong" ? "default" : "outline"}
                    onClick={() => setCategory("guangdong")}
                  >
                    廣東省
                  </Button>
                  <Button
                    type="button"
                    variant={category === "china_long_haul" ? "default" : "outline"}
                    onClick={() => setCategory("china_long_haul")}
                  >
                    中國長線
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="price">團費（可選）</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder=""
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="url">網站URL</Label>
                <Input
                  id="url"
                  placeholder="https://example.com/tours"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="whatsapp">WhatsApp號碼（可選）</Label>
                  <Input
                    id="whatsapp"
                    type="text"
                    placeholder=""
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">電話號碼（可選）</Label>
                  <Input
                    id="phone"
                    type="text"
                    placeholder=""
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2"
                  />
                </div>
              </div>
              <Button
                onClick={handleCreateJob}
                disabled={createJobMutation.isPending}
                className="w-full"
              >
                {createJobMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    創建中...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    創建任務
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Scrape Jobs List */}
        <Card>
          <CardHeader>
            <CardTitle>爬蟲任務列表</CardTitle>
            <CardDescription>查看所有爬蟲任務的狀態</CardDescription>
            {/* Category Filter Tabs */}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant={categoryFilter === null ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter(null)}
              >
                全部
              </Button>
              <Button
                type="button"
                variant={categoryFilter === "japan" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("japan")}
              >
                日本
              </Button>
              <Button
                type="button"
                variant={categoryFilter === "asia" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("asia")}
              >
                亞洲
              </Button>
              <Button
                type="button"
                variant={categoryFilter === "long_haul" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("long_haul")}
              >
                長線
              </Button>
              <Button
                type="button"
                variant={categoryFilter === "guangdong" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("guangdong")}
              >
                廣東省
              </Button>
              <Button
                type="button"
                variant={categoryFilter === "china_long_haul" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("china_long_haul")}
              >
                中國長線
              </Button>
            </div>
            {/* Bulk Delete Button */}
            {selectedJobIds.size > 0 && (
              <div className="mt-4">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm(`確定要刪除選中的 ${selectedJobIds.size} 個任務嗎？`)) {
                      bulkDeleteMutation.mutate({ ids: Array.from(selectedJobIds) });
                    }
                  }}
                  disabled={bulkDeleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  刪除選中 ({selectedJobIds.size})
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {!jobs || jobs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                還沒有任何爬蟲任務
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        checked={jobs.filter((job) => categoryFilter === null || job.category === categoryFilter).length > 0 && jobs.filter((job) => categoryFilter === null || job.category === categoryFilter).every((job) => selectedJobIds.has(job.id))}
                        onChange={(e) => {
                          const filteredJobs = jobs.filter((job) => categoryFilter === null || job.category === categoryFilter);
                          if (e.target.checked) {
                            setSelectedJobIds(new Set(filteredJobs.map((job) => job.id)));
                          } else {
                            setSelectedJobIds(new Set());
                          }
                        }}
                        className="cursor-pointer"
                      />
                    </TableHead>
                    <TableHead>ID</TableHead>
                    <TableHead>URL</TableHead>
                    <TableHead>狀態</TableHead>
                    <TableHead>找到</TableHead>
                    <TableHead>已導入</TableHead>
                    <TableHead>創建時間</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs
                    .filter((job) => categoryFilter === null || job.category === categoryFilter)
                    .map((job) => (
                    <TableRow key={job.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedJobIds.has(job.id)}
                          onChange={(e) => {
                            const newSet = new Set(selectedJobIds);
                            if (e.target.checked) {
                              newSet.add(job.id);
                            } else {
                              newSet.delete(job.id);
                            }
                            setSelectedJobIds(newSet);
                          }}
                          className="cursor-pointer"
                        />
                      </TableCell>
                      <TableCell>{job.id}</TableCell>
                      <TableCell>
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary hover:underline"
                        >
                          <span className="max-w-[300px] truncate">
                            {job.url}
                          </span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </TableCell>
                      <TableCell>{getStatusBadge(job.status)}</TableCell>
                      <TableCell>{job.toursFound}</TableCell>
                      <TableCell>{job.toursImported}</TableCell>
                      <TableCell>
                        {new Date(job.createdAt).toLocaleString("zh-HK")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {job.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => handleExecute(job.id)}
                              disabled={executeMutation.isPending}
                            >
                              {executeMutation.isPending &&
                              selectedJobId === job.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                "執行"
                              )}
                            </Button>
                          )}
                          {job.status === "completed" && job.rawData && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                setSelectedJobId(job.id);
                                setScrapedTours(JSON.parse(job.rawData!));
                                
                                // If sourceUrl exists but no pdfUrl, upload PDF on-demand
                                if (job.sourceUrl && !job.pdfUrl) {
                                  try {
                                    await uploadPdfMutation.mutateAsync({ jobId: job.id });
                                  } catch (error) {
                                    console.error('Failed to upload PDF:', error);
                                    // Still show dialog even if upload fails
                                  }
                                }
                                
                                setShowImportDialog(true);
                              }}
                            >
                              查看結果
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingJob(job);
                              setShowEditDialog(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm('確定要刪除這個任務嗎？')) {
                                deleteMutation.mutate({ id: job.id });
                              }
                            }}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
          </>
        )}

        {/* Agencies Tab */}
        {activeTab === "agencies" && (
          <Card>
            <CardHeader>
              <CardTitle>旅行社管理</CardTitle>
              <CardDescription>編輯旅行社WhatsApp和電話號碼</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {sortedAgencies?.map((agency) => (
                  <div key={agency.id} className="p-4 border border-border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg">{agency.name}</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`whatsapp-${agency.id}`}>WhatsApp號碼</Label>
                        <Input
                          id={`whatsapp-${agency.id}`}
                          placeholder=""
                          defaultValue={agency.whatsapp || ""}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`phone-${agency.id}`}>電話號碼</Label>
                        <Input
                          id={`phone-${agency.id}`}
                          placeholder=""
                          defaultValue={agency.phone || ""}
                        />
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        const whatsapp = (document.getElementById(`whatsapp-${agency.id}`) as HTMLInputElement)?.value;
                        const phone = (document.getElementById(`phone-${agency.id}`) as HTMLInputElement)?.value;
                        updateAgencyMutation.mutate({
                          agencyId: agency.id,
                          whatsapp: whatsapp || undefined,
                          phone: phone || undefined,
                        });
                      }}
                      disabled={updateAgencyMutation.isPending}
                    >
                      {updateAgencyMutation.isPending ? "保存中..." : "保存"}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <Card>
            <CardHeader>
              <CardTitle>會員管理</CardTitle>
              <CardDescription>查看、編輯和管理用戶資訊</CardDescription>
            </CardHeader>
            <CardContent>
              <UsersManagement />
            </CardContent>
          </Card>
        )}

      {/* Edit Job Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>編輯爬蟲任務</DialogTitle>
            <DialogDescription>更新任務的名稱、URL、旅行社和類別</DialogDescription>
          </DialogHeader>
          {editingJob && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="edit-name">任務名稱</Label>
                <Input
                  id="edit-name"
                  defaultValue={editingJob.name || ""}
                />
              </div>
              <div>
                <Label htmlFor="edit-price">團費（可選）</Label>
                <Input
                  id="edit-price"
                  type="number"
                  placeholder=""
                  defaultValue={editingJob.price ? parseFloat(editingJob.price).toString() : ""}
                />
              </div>
              <div>
                <Label htmlFor="edit-url">網站URL</Label>
                <Input
                  id="edit-url"
                  type="url"
                  defaultValue={editingJob.url}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-whatsapp">WhatsApp號碼（可選）</Label>
                  <Input
                    id="edit-whatsapp"
                    type="text"
                    placeholder=""
                    defaultValue={editingJob.whatsapp || ""}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-phone">電話號碼（可選）</Label>
                  <Input
                    id="edit-phone"
                    type="text"
                    placeholder=""
                    defaultValue={editingJob.phone || ""}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-agency">旅行社</Label>
                  <Select defaultValue={editingJob.agencyId?.toString() || ""}>
                    <SelectTrigger>
                      <SelectValue placeholder="選擇旅行社" />
                    </SelectTrigger>
                    <SelectContent>
                      {sortedAgencies.map((agency) => (
                        <SelectItem key={agency.id} value={agency.id.toString()}>
                          {agency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-category">類別</Label>
                  <Select defaultValue={editingJob.category || "asia"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="japan">日本</SelectItem>
                      <SelectItem value="asia">亞洲</SelectItem>
                      <SelectItem value="long_haul">長線</SelectItem>
                      <SelectItem value="guangdong">廣東省</SelectItem>
                      <SelectItem value="china_long_haul">中國長線</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="default"
                  onClick={async () => {
                    // First save any changes to the job
                    const name = (document.getElementById("edit-name") as HTMLInputElement)?.value;
                    const url = (document.getElementById("edit-url") as HTMLInputElement)?.value;
                    const priceValue = (document.getElementById("edit-price") as HTMLInputElement)?.value;
                    const whatsapp = (document.getElementById("edit-whatsapp") as HTMLInputElement)?.value;
                    const phone = (document.getElementById("edit-phone") as HTMLInputElement)?.value;
                    
                    // Update job first if there are changes
                    if (name || url || priceValue || whatsapp || phone) {
                      await updateJobMutation.mutateAsync({
                        id: editingJob.id,
                        name: name || undefined,
                        url: url || undefined,
                        price: priceValue ? parseFloat(priceValue) : undefined,
                        whatsapp: whatsapp || undefined,
                        phone: phone || undefined,
                      });
                    }
                    
                    // Then execute the scrape
                    handleExecute(editingJob.id);
                    setShowEditDialog(false);
                  }}
                  disabled={executeMutation.isPending || updateJobMutation.isPending}
                >
                  {executeMutation.isPending && selectedJobId === editingJob.id ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      執行中...
                    </>
                  ) : (
                    "重新執行"
                  )}
                </Button>
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  取消
                </Button>
                <Button
                  onClick={() => {
                    const name = (document.getElementById("edit-name") as HTMLInputElement)?.value;
                    const url = (document.getElementById("edit-url") as HTMLInputElement)?.value;
                    const priceValue = (document.getElementById("edit-price") as HTMLInputElement)?.value;
                    const whatsapp = (document.getElementById("edit-whatsapp") as HTMLInputElement)?.value;
                    const phone = (document.getElementById("edit-phone") as HTMLInputElement)?.value;
                    updateJobMutation.mutate({
                      id: editingJob.id,
                      name: name || undefined,
                      url: url || undefined,
                      price: priceValue ? parseFloat(priceValue) : undefined,
                      whatsapp: whatsapp || undefined,
                      phone: phone || undefined,
                    });
                  }}
                  disabled={updateJobMutation.isPending}
                >
                  {updateJobMutation.isPending ? "更新中..." : "保存"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>預覽抓取結果</DialogTitle>
            <DialogDescription>
              共找到 {scrapedTours.length} 個旅行團，確認後點擊導入
            </DialogDescription>
          </DialogHeader>

          {/* PDF Preview */}
          {selectedJobId && jobs?.find(j => j.id === selectedJobId)?.pdfUrl && (
            <div className="mb-4">
              <h3 className="text-sm font-medium mb-2">PDF 文件預覽</h3>
              <div className="border rounded-lg overflow-hidden" style={{ height: '400px' }}>
                <iframe
                  src={jobs.find(j => j.id === selectedJobId)?.pdfUrl || undefined}
                  className="w-full h-full"
                  title="PDF Preview"
                />
              </div>
            </div>
          )}

          <div className="space-y-4">
            {scrapedTours.map((tour, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      {editingTourIndex === index ? (
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor={`edit-tour-title-${index}`}>標題</Label>
                            <Input
                              id={`edit-tour-title-${index}`}
                              value={editedTourData?.title || ""}
                              onChange={(e) => setEditedTourData({ ...editedTourData, title: e.target.value })}
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <Label htmlFor={`edit-tour-destination-${index}`}>目的地</Label>
                              <Input
                                id={`edit-tour-destination-${index}`}
                                value={editedTourData?.destination || ""}
                                onChange={(e) => setEditedTourData({ ...editedTourData, destination: e.target.value })}
                              />
                            </div>
                            <div>
                              <Label htmlFor={`edit-tour-days-${index}`}>天數</Label>
                              <Input
                                id={`edit-tour-days-${index}`}
                                type="number"
                                value={editedTourData?.days || 0}
                                onChange={(e) => setEditedTourData({ ...editedTourData, days: parseInt(e.target.value) })}
                              />
                            </div>
                            <div>
                              <Label htmlFor={`edit-tour-nights-${index}`}>夜數</Label>
                              <Input
                                id={`edit-tour-nights-${index}`}
                                type="number"
                                value={editedTourData?.nights || 0}
                                onChange={(e) => setEditedTourData({ ...editedTourData, nights: parseInt(e.target.value) })}
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor={`edit-tour-price-${index}`}>價格</Label>
                            <Input
                              id={`edit-tour-price-${index}`}
                              type="number"
                              value={editedTourData?.price || 0}
                              onChange={(e) => setEditedTourData({ ...editedTourData, price: parseFloat(e.target.value) })}
                            />
                          </div>
                          <div>
                            <Label htmlFor={`edit-tour-highlights-${index}`}>行程亮點</Label>
                            <textarea
                              id={`edit-tour-highlights-${index}`}
                              className="w-full min-h-[80px] px-3 py-2 text-sm border rounded-md"
                              value={editedTourData?.highlights || ""}
                              onChange={(e) => setEditedTourData({ ...editedTourData, highlights: e.target.value })}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                const updatedTours = [...scrapedTours];
                                updatedTours[index] = editedTourData;
                                setScrapedTours(updatedTours);
                                setEditingTourIndex(null);
                                setEditedTourData(null);
                              }}
                            >
                              保存
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingTourIndex(null);
                                setEditedTourData(null);
                              }}
                            >
                              取消
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <CardTitle className="text-lg">{tour.title}</CardTitle>
                          <CardDescription>
                            {tour.destination} · {tour.days}日{tour.nights}夜 · HK$
                            {tour.price}
                          </CardDescription>
                        </>
                      )}
                    </div>
                    {editingTourIndex !== index && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingTourIndex(index);
                          setEditedTourData({ ...tour });
                        }}
                      >
                        編輯
                      </Button>
                    )}
                  </div>
                </CardHeader>
                {tour.highlights && editingTourIndex !== index && (
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {tour.highlights}
                    </p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowImportDialog(false)}
            >
              取消
            </Button>
            <Button
              onClick={handleImport}
              disabled={importMutation.isPending}
            >
              {importMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  導入中...
                </>
              ) : (
                "確認導入"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}
