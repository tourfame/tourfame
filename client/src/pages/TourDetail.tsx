import { useRoute } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import {
  Loader2,
  Calendar,
  Users,
  MapPin,
  Star,
  Clock,
  ExternalLink,
  Heart,
  Share2,
  Phone,
  MessageSquare,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

export default function TourDetail() {
  const [, params] = useRoute("/tours/:id");
  const tourId = params?.id ? parseInt(params.id) : 0;

  const { data: tour, isLoading } = trpc.tours.getById.useQuery(
    { id: tourId },
    { enabled: tourId > 0 }
  );

  const handleBooking = () => {
    if (tour?.affiliateLink) {
      // Track affiliate click here
      window.open(tour.affiliateLink, "_blank");
    } else {
      toast.error("預訂連結暫時無法使用");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: tour?.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("連結已複製到剪貼板");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">找不到旅行團</h2>
            <p className="text-muted-foreground">此旅行團可能已下架或不存在</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const formatPrice = (price: string) => {
    return `HK$${parseFloat(price).toLocaleString()}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-HK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Image */}
        <div className="relative h-[400px] bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=2000')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="container">
              <div className="flex flex-wrap gap-2 mb-4">
                {tour.isNoShopping && (
                  <Badge className="bg-accent text-accent-foreground">無購物</Badge>
                )}
                {tour.isVerified && (
                  <Badge className="bg-primary text-primary-foreground">已驗證</Badge>
                )}
              </div>
              <h1 className="text-white mb-2">{tour.title}</h1>
              <div className="flex items-center gap-4 text-white/90">
                <div className="flex items-center gap-1">
                  <MapPin className="h-5 w-5" />
                  <span>{tour.destination}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-5 w-5" />
                  <span>{tour.days}日{tour.nights}夜</span>
                </div>
                {tour.rating && parseFloat(tour.rating) > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span>{parseFloat(tour.rating).toFixed(1)} ({tour.reviewCount})</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Highlights */}
              {tour.highlights && (
                <Card>
                  <CardHeader>
                    <CardTitle>行程亮點</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose max-w-none">
                      <p className="whitespace-pre-wrap">{tour.highlights}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Itinerary */}
              <Card>
                <CardHeader>
                  <CardTitle>詳細行程</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{tour.itinerary}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Inclusions & Exclusions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tour.inclusions && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">費用包含</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="whitespace-pre-wrap text-sm">{tour.inclusions}</p>
                    </CardContent>
                  </Card>
                )}
                {tour.exclusions && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">費用不包含</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="whitespace-pre-wrap text-sm">{tour.exclusions}</p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Hotels */}
              {tour.hotels && (
                <Card>
                  <CardHeader>
                    <CardTitle>住宿安排</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{tour.hotels}</p>
                  </CardContent>
                </Card>
              )}

              {/* Meals */}
              {tour.meals && (
                <Card>
                  <CardHeader>
                    <CardTitle>餐食安排</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{tour.meals}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-20 space-y-6">
                {/* Booking Card */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="mb-6">
                      {tour.originalPrice && parseFloat(tour.originalPrice) > parseFloat(tour.price) && (
                        <p className="text-sm text-muted-foreground line-through">
                          {formatPrice(tour.originalPrice)}
                        </p>
                      )}
                      <p className="text-3xl font-bold text-primary">
                        {formatPrice(tour.price)}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">每人價格</p>
                    </div>

                    <Separator className="my-4" />

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">出發日期</span>
                        <span className="text-sm font-medium">{formatDate(tour.departureDate)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">剩餘名額</span>
                        <span className="text-sm font-medium">{tour.availableSeats} 位</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">最少成團人數</span>
                        <span className="text-sm font-medium">{tour.minGroupSize} 位</span>
                      </div>
                    </div>

                    {/* Rating and Comments Section (Members Only) */}
                    <Separator className="my-4" />
                    <div className="space-y-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => toast.info('請先登入會員賬號使用此功能')}
                      >
                        <Star className="h-4 w-4 mr-2" />
                        5星好評 (會員專用)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => toast.info('請先登入會員賬號使用此功能')}
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        留言 (會員專用)
                      </Button>
                    </div>

                    <Separator className="my-4" />

                    <Button onClick={handleBooking} className="w-full mb-3" size="lg">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      前往預訂
                    </Button>

                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" className="w-full">
                        <Heart className="h-4 w-4 mr-2" />
                        關注
                      </Button>
                      <Button variant="outline" size="sm" className="w-full" onClick={handleShare}>
                        <Share2 className="h-4 w-4 mr-2" />
                        分享
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Agency Info */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">旅行社資訊</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Tour Price */}
                    <div className="pb-4 border-b">
                      <p className="text-sm text-muted-foreground mb-1">旅行團費用</p>
                      <p className="text-2xl font-bold text-primary">
                        {formatPrice(tour.price)}
                      </p>
                      {tour.originalPrice && parseFloat(tour.originalPrice) > parseFloat(tour.price) && (
                        <p className="text-sm text-muted-foreground line-through">
                          {formatPrice(tour.originalPrice)}
                        </p>
                      )}
                    </div>

                    {/* Agency Name (no logo, no link) */}
                    <div>
                      <p className="text-sm font-medium">{tour.agencyName || '旅行社名稱未提供'}</p>
                      <p className="text-xs text-muted-foreground italic mt-1">
                        所有旅行團行程及收費以旅行社為準
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {/* Phone Button */}
                      {tour.agencyPhone && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          asChild
                        >
                          <a href={`tel:${tour.agencyPhone}`}>
                            <Phone className="h-4 w-4 mr-2" />
                            致電
                          </a>
                        </Button>
                      )}

                      {/* View Itinerary Button */}
                      {tour.sourceUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          asChild
                        >
                          <a href={tour.sourceUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="h-4 w-4 mr-2" />
                            查閱行程
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
