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
import { Loader2, Plus, ExternalLink, CheckCircle, XCircle, Clock, Trash2 } from "lucide-react";

export default function Admin() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<"asia" | "long_haul" | "china_long_haul" | "guangdong">("asia");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [scrapedTours, setScrapedTours] = useState<any[]>([]);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingJob, setEditingJob] = useState<any>(null);
  const [editName, setEditName] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editCategory, setEditCategory] = useState<"asia" | "long_haul" | "china_long_haul" | "guangdong">("asia");
  const [selectedAgencyId, setSelectedAgencyId] = useState<string>("1");

  const { data: allJobs, refetch: refetchJobs } = trpc.admin.getScrapeJobs.useQuery();
  
  // Filter jobs by category
  const jobs = allJobs?.filter((job: any) => 
    categoryFilter === "all" || job.category === categoryFilter
  );
  const { data: agencies } = trpc.tours.getAgencies.useQuery();

  const createJobMutation = trpc.admin.createScrapeJob.useMutation({
    onSuccess: (data) => {
      toast.success("爬蟲任務已創建，正在執行...");
      setName("");
      setUrl("");
      setCategory("asia");
      refetchJobs();
      // 自動執行爬蟲
      if (data.jobId) {
        executeMutation.mutate({ jobId: data.jobId });
      }
    },
    onError: (error) => {
      toast.error(`創建失敗: ${error.message}`);
    },
  });

  const executeMutation = trpc.admin.executeScrape.useMutation({
    onSuccess: (data) => {
      toast.success(`抓取完畢！共找到 ${data.toursFound} 個旅行團`);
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
      refetchJobs();
    },
    onError: (error) => {
      toast.error(`導入失敗: ${error.message}`);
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

  const handleCreateJob = () => {
    if (!name) {
      toast.error("請輸入名稱");
      return;
    }
    if (!url) {
      toast.error("請輸入網站URL");
      return;
    }

    createJobMutation.mutate({ name, url, category });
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

    // Use selected agency and LLM-extracted tourType
    const toursWithDefaults = scrapedTours.map((tour) => ({
      ...tour,
      agencyId: parseInt(selectedAgencyId),
      tourType: tour.tourType || "budget", // Use LLM-extracted tourType, fallback to budget
    }));

    importMutation.mutate({
      jobId: selectedJobId,
      tours: toursWithDefaults,
    });
  };

  const handleEdit = (job: any) => {
    setEditingJob(job);
    setEditName(job.name);
    setEditUrl(job.url);
    setEditCategory(job.category || "asia");
    setShowEditDialog(true);
  };

  const handleUpdate = () => {
    if (!editingJob) return;
    if (!editName) {
      toast.error("請輸入名稱");
      return;
    }
    if (!editUrl) {
      toast.error("請輸入網站URL");
      return;
    }

    updateJobMutation.mutate({
      id: editingJob.id,
      name: editName,
      url: editUrl,
      category: editCategory,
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
            輸入旅行社網站URL，自動爬取旅行團資訊
          </p>
        </div>

        {/* Create Scrape Job */}
        <Card>
          <CardHeader>
            <CardTitle>新增爬蟲任務</CardTitle>
            <CardDescription>
              輸入旅行社網站URL，系統將自動抓取旅行團資訊
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">名稱</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="category">頁面標籤類別</Label>
                <Select value={category} onValueChange={(value: any) => setCategory(value)}>
                  <SelectTrigger id="category" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asia">亞洲</SelectItem>
                    <SelectItem value="long_haul">長線</SelectItem>
                    <SelectItem value="china_long_haul">中國長線</SelectItem>
                    <SelectItem value="guangdong">廣東省</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="url">網站URL</Label>
                  <Input
                    id="url"
                    placeholder="https://example.com/tours"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div className="flex items-end">
                <Button
                  onClick={handleCreateJob}
                  disabled={createJobMutation.isPending}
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
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scrape Jobs List */}
        <Card>
          <CardHeader>
            <CardTitle>爬蟲任務列表</CardTitle>
            <CardDescription>查看所有爬蟲任務的狀態</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Category Filter Tabs */}
            <div className="flex gap-2 mb-6">
              <Button
                variant={categoryFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("all")}
              >
                全部
              </Button>
              <Button
                variant={categoryFilter === "asia" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("asia")}
              >
                亞洲
              </Button>
              <Button
                variant={categoryFilter === "long_haul" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("long_haul")}
              >
                長線
              </Button>
              <Button
                variant={categoryFilter === "china_long_haul" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("china_long_haul")}
              >
                中國長線
              </Button>
              <Button
                variant={categoryFilter === "guangdong" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategoryFilter("guangdong")}
              >
                廣東省
              </Button>
            </div>

            {!jobs || jobs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                還沒有任何爬蟲任務
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>名稱</TableHead>
                    <TableHead>類別</TableHead>
                    <TableHead>URL</TableHead>
                    <TableHead>狀態</TableHead>
                    <TableHead>找到</TableHead>
                    <TableHead>已導入</TableHead>
                    <TableHead>下次執行</TableHead>
                    <TableHead>排程</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell>{job.id}</TableCell>
                      <TableCell>
                        <span className="font-medium">{job.name}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {job.category === "asia" && "亞洲"}
                          {job.category === "long_haul" && "長線"}
                          {job.category === "china_long_haul" && "中國長線"}
                          {job.category === "guangdong" && "廣東省"}
                        </Badge>
                      </TableCell>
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
                        {job.nextExecutionAt ? (
                          <span className="text-sm">
                            {new Date(job.nextExecutionAt).toLocaleString("zh-HK", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm">未設定</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={job.scheduleEnabled ? "default" : "secondary"}>
                          {job.scheduleEnabled ? "啟用" : "停用"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(job)}
                          >
                            編輯
                          </Button>
                          {job.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => handleExecute(job.id)}
                              disabled={executeMutation.isPending}
                            >
                              {executeMutation.isPending &&
                              selectedJobId === job.id ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  抓取中
                                </>
                              ) : (
                                "執行"
                              )}
                            </Button>
                          )}
                          {job.status === "completed" && job.rawData && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedJobId(job.id);
                                setScrapedTours(JSON.parse(job.rawData!));
                                setShowImportDialog(true);
                              }}
                            >
                              查看結果
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteMutation.mutate({ id: job.id })}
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
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>編輯爬蟲任務</DialogTitle>
            <DialogDescription>
              修改任務的名稱、網址和類別
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">名稱</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="edit-category">頁面標籤類別</Label>
              <Select value={editCategory} onValueChange={(value: any) => setEditCategory(value)}>
                <SelectTrigger id="edit-category" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asia">亞洲</SelectItem>
                  <SelectItem value="long_haul">長線</SelectItem>
                  <SelectItem value="china_long_haul">中國長線</SelectItem>
                  <SelectItem value="guangdong">廣東省</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="edit-url">網站URL</Label>
              <Input
                id="edit-url"
                value={editUrl}
                onChange={(e) => setEditUrl(e.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              取消
            </Button>
            <Button onClick={handleUpdate} disabled={updateJobMutation.isPending}>
              {updateJobMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  更新中...
                </>
              ) : (
                "保存"
              )}
            </Button>
          </div>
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

          <div className="mb-4">
            <Label htmlFor="agency-select">選擇旅行社</Label>
            <Select value={selectedAgencyId} onValueChange={setSelectedAgencyId}>
              <SelectTrigger id="agency-select" className="mt-2">
                <SelectValue placeholder="選擇旅行社" />
              </SelectTrigger>
              <SelectContent>
                {agencies?.map((agency) => (
                  <SelectItem key={agency.id} value={agency.id.toString()}>
                    {agency.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
    </DashboardLayout>
  );
}
