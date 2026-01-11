import { useState } from "react";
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

export default function Admin() {
  const [url, setUrl] = useState("");
  const [agencyId, setAgencyId] = useState<number | null>(null);
  const [category, setCategory] = useState<"japan" | "asia" | "long_haul" | "china_long_haul" | "guangdong">("japan");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [scrapedTours, setScrapedTours] = useState<any[]>([]);
  const [showImportDialog, setShowImportDialog] = useState(false);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"scrape" | "agencies">("scrape");
  const [selectedJobIds, setSelectedJobIds] = useState<Set<number>>(new Set());
  const [agencyEdits, setAgencyEdits] = useState<Record<number, { whatsapp: string; phone: string }>>({});
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);

  const { data: jobs, refetch: refetchJobs } = trpc.admin.getScrapeJobs.useQuery();
  const { data: agencies } = trpc.tours.getAgencies.useQuery();

  // Sort agencies: 3-character names first, then by length, "其他" last
  const sortedAgencies = agencies ? [...agencies].sort((a, b) => {
    if (a.name === '其他') return 1;
    if (b.name === '其他') return -1;
    
    const aLen = a.name.length;
    const bLen = b.name.length;
    
    // 3-character names first
    if (aLen === 3 && bLen !== 3) return -1;
    if (bLen === 3 && aLen !== 3) return 1;
    
    // Then sort by length
    if (aLen !== bLen) return aLen - bLen;
    
    // Same length, sort alphabetically
    return a.name.localeCompare(b.name, 'zh-HK');
  }) : [];

  const createJobMutation = trpc.admin.createScrapeJob.useMutation({
    onSuccess: (data) => {
      toast.success("爬蟲任務已創建，正在執行爬取...");
      setUrl("");
      setAgencyId(null);
      refetchJobs();
      // Auto-execute the scrape job
      if (data.jobId) {
        handleExecute(data.jobId);
      }
    },
    onError: (error) => {
      toast.error(`創建失敗: ${error.message}`);
    },
  });

  const executeMutation = trpc.admin.executeScrape.useMutation({
    onSuccess: (data) => {
      toast.success(`成功抓取 ${data.toursFound} 個旅行團`);
      setScrapedTours(data.tours);
      setShowImportDialog(true);
      refetchJobs();
    },
    onError: (error) => {
      toast.error(`爬取失敗: ${error.message}`);
    },
  });

  const importMutation = trpc.admin.importTours.useMutation({
    onSuccess: (data) => {
      toast.success(`成功導入 ${data.imported} 個旅行團`);
      setShowImportDialog(false);
      setScrapedTours([]);
      setSelectedJobId(null);
      refetchJobs();
    },
    onError: (error) => {
      toast.error(`導入失敗: ${error.message}`);
    },
  });

  const uploadPdfMutation = trpc.admin.uploadPdfForPreview.useMutation({
    onSuccess: () => {
      // Refetch jobs to get updated pdfUrl
      refetchJobs();
    },
    onError: (error) => {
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
    onError: (error) => {
      toast.error(`上傳失敗: ${error.message}`);
    },
  });

  const deleteMutation = trpc.admin.deleteScrapeJob.useMutation({
    onSuccess: () => {
      toast.success("任務已刪除");
      refetchJobs();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const bulkDeleteMutation = trpc.admin.bulkDeleteScrapeJobs.useMutation({
    onSuccess: (data) => {
      toast.success(`成功刪除 ${data.deleted} 個任務`);
      setSelectedJobIds(new Set());
      refetchJobs();
    },
    onError: (error) => {
      toast.error(`批量刪除失敗: ${error.message}`);
    },
  });

  const updateAgencyMutation = trpc.tours.updateAgency.useMutation({
    onSuccess: () => {
      toast.success("旅行社資訊已保存");
    },
    onError: (error) => {
      toast.error(`保存失敗: ${error.message}`);
    },
  });

  const updateJobMutation = trpc.admin.updateScrapeJobInfo.useMutation({
    onSuccess: () => {
      toast.success("任務已更新");
      setShowEditDialog(false);
      setEditingJob(null);
      refetchJobs();
    },
    onError: (error) => {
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

  const handleCreateJob = () => {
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

    createJobMutation.mutate({ 
      name: agency.name,
      url, 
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
                  <div className="flex items-center gap-3">
                    <Input
                      id="logo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="flex-1"
                    />
                    {logoFile && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleUploadLogo}
                        disabled={!agencyId || uploadLogoMutation.isPending}
                      >
                        {uploadLogoMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            上傳中...
                          </>
                        ) : (
                          "上傳"
                        )}
                      </Button>
                    )}
                  </div>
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
                    請先選擇旅行社，再上傳圖片（支持JPG/PNG，最大5MB）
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
                <Label>分類</Label>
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
                <Label htmlFor="url">網站URL</Label>
                <Input
                  id="url"
                  placeholder="https://example.com/tours"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="mt-2"
                />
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
                      {agency.logoUrl && (
                        <img src={agency.logoUrl} alt={agency.name} className="h-8 w-auto object-contain" />
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`whatsapp-${agency.id}`}>WhatsApp號碼</Label>
                        <Input
                          id={`whatsapp-${agency.id}`}
                          placeholder="+852 1234 5678"
                          defaultValue={agency.whatsapp || ""}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`phone-${agency.id}`}>電話號碼</Label>
                        <Input
                          id={`phone-${agency.id}`}
                          placeholder="+852 1234 5678"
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
                <Label htmlFor="edit-url">網站URL</Label>
                <Input
                  id="edit-url"
                  type="url"
                  defaultValue={editingJob.url}
                />
              </div>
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
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  取消
                </Button>
                <Button
                  onClick={() => {
                    const name = (document.getElementById("edit-name") as HTMLInputElement)?.value;
                    const url = (document.getElementById("edit-url") as HTMLInputElement)?.value;
                    updateJobMutation.mutate({
                      id: editingJob.id,
                      name: name || undefined,
                      url: url || undefined,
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
                  <CardTitle className="text-lg">{tour.title}</CardTitle>
                  <CardDescription>
                    {tour.destination} · {tour.days}日{tour.nights}夜 · HK$
                    {tour.price}
                  </CardDescription>
                </CardHeader>
                {tour.highlights && (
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
