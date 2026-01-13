import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Calendar, Users, Heart, Phone, ExternalLink, FileText, ThumbsUp } from "lucide-react";
import { MessageCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import type { TourWithExtras } from "@/types/tour";

interface TourCardProps {
  tour: TourWithExtras;
  onFavoriteChange?: () => void;
}

export default function TourCard({ tour, onFavoriteChange }: TourCardProps) {
  const utils = trpc.useUtils();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  // Handle rating click
  const handleRatingClick = (tourId: number) => {
    if (!user) {
      // Save the intended action in localStorage
      localStorage.setItem('redirectAfterLogin', `/tour/${tourId}?openReview=true`);
      // Redirect to login
      setLocation('/login');
      toast.info('請先登入會員賬號使用此功能');
      return;
    }
    // If logged in, navigate to tour detail with review parameter
    setLocation(`/tour/${tourId}?openReview=true`);
  };

  // Check if tour is favorited
  const { data: favoriteData } = trpc.tours.checkIsFavorited.useQuery(
    { tourId: tour.id },
    { enabled: !!tour.id }
  );
  const isFavorited = favoriteData?.isFavorited || false;

  // Add to favorites
  const addFavoriteMutation = trpc.tours.addFavorite.useMutation({
    onSuccess: () => {
      toast.success("已加入收藏");
      utils.tours.checkIsFavorited.invalidate({ tourId: tour.id });
      utils.tours.getUserFavorites.invalidate();
      onFavoriteChange?.();
    },
    onError: (error) => {
      toast.error(error.message || "收藏失敗");
    },
  });

  // Remove from favorites
  const removeFavoriteMutation = trpc.tours.removeFavorite.useMutation({
    onSuccess: () => {
      toast.success("已取消收藏");
      utils.tours.checkIsFavorited.invalidate({ tourId: tour.id });
      utils.tours.getUserFavorites.invalidate();
      onFavoriteChange?.();
    },
    onError: (error) => {
      toast.error(error.message || "取消收藏失敗");
    },
  });

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isFavorited) {
      removeFavoriteMutation.mutate({ tourId: tour.id });
    } else {
      addFavoriteMutation.mutate({ tourId: tour.id });
    }
  };
  const formatPrice = (price: string) => {
    return `HK$${parseFloat(price).toLocaleString()}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-HK", {
      month: "short",
      day: "numeric",
    });
  };

  const getCategoryLabel = (category: string | null) => {
    if (!category) return null;
    const labels: Record<string, string> = {
      japan: "日本",
      long_haul: "長線",
      asia: "亞太",
      china_long_haul: "中國長線",
      guangdong: "廣東省",
      korea: "韓國",
      taiwan: "台灣",
      thailand: "泰國",
    };
    return labels[category] || category;
  };

  return (
    <Card className="overflow-hidden card-hover group">
      <div className="relative h-48 overflow-hidden">
        {/* Tour image or placeholder */}
        <div
          className="w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
          style={{
            backgroundImage: tour.imageUrl 
              ? `url('${tour.imageUrl}')`
              : `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        
        {/* Favorite Button */}
        <button
          onClick={handleFavoriteToggle}
          disabled={addFavoriteMutation.isPending || removeFavoriteMutation.isPending}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors disabled:opacity-50"
          aria-label={isFavorited ? "取消收藏" : "收藏"}
        >
          <Heart
            className={`h-5 w-5 ${
              isFavorited ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
          />
        </button>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-3">
          {tour.category && (
            <Badge variant="secondary">{getCategoryLabel(tour.category)}</Badge>
          )}
        </div>

        {/* Destination */}
        <div className="absolute bottom-3 left-3 text-white">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span className="font-semibold">{tour.destination}</span>
          </div>
        </div>
      </div>

      <CardContent className="p-4">
        <h3 
          className="font-semibold text-lg mb-2 line-clamp-2 hover:text-primary transition-colors cursor-pointer"
          onClick={() => setLocation(`/tour/${tour.id}`)}
        >
          {tour.title}
        </h3>

        {/* Agency */}
        {tour.agencyName && (
          <div className="flex items-center gap-1 mb-2">
            <p className="text-sm text-muted-foreground">
              {tour.agencyName}
            </p>
          </div>
        )}

        {/* Tour Details */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>
              {tour.days}日{tour.nights}夜
            </span>
          </div>
        </div>

        {/* Rating Display */}
        <div className="flex items-center mb-3">
          {tour.rating && parseFloat(tour.rating) > 0 ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{parseFloat(tour.rating).toFixed(1)}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                ({tour.reviewCount} 評價)
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-4 w-4" />
              <span>沒有評分</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {tour.tags && tour.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {tour.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground mb-3 italic">
          所有旅行團行程及收費以旅行社為準
        </p>

        {/* Price and CTA */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            {tour.originalPrice && parseFloat(tour.originalPrice) > parseFloat(tour.price) && (
              <p className="text-sm text-muted-foreground line-through">
                {formatPrice(tour.originalPrice)}
              </p>
            )}
            <p className="text-2xl font-bold text-primary">
              {tour.price && parseFloat(tour.price) > 0 ? formatPrice(tour.price) : "HK$0"}
            </p>
          </div>
          <div className="flex gap-2">
            {tour.agencyWhatsapp && (
              <Button 
                size="sm" 
                variant="outline" 
                className="p-2 rounded-full h-10 w-10" 
                title="WhatsApp"
                asChild
              >
                <a 
                  href={`https://wa.me/${tour.agencyWhatsapp.replace(/[^0-9]/g, '')}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              </Button>
            )}
            {tour.agencyPhone && (
              <Button 
                size="sm" 
                variant="outline" 
                className="p-2 rounded-full h-10 w-10" 
                title="電話"
                asChild
              >
                <a href={`tel:${tour.agencyPhone.replace(/[^0-9+]/g, '')}`}>
                  <Phone className="h-5 w-5" />
                </a>
              </Button>
            )}
            {tour.sourceUrl && (
              <Button 
                size="sm" 
                variant="outline" 
                className="p-2 rounded-full h-10 w-10" 
                title="查看PDF文件"
                asChild
              >
                <a href={tour.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-5 w-5" />
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Rating and Comment Buttons - Below WhatsApp buttons */}
        <div className="flex gap-2 mt-3">
          <Button 
            variant="outline" 
            className="w-full rounded-full h-10 text-sm flex-1"
            onClick={() => handleRatingClick(tour.id)}
          >
            <ThumbsUp className="h-4 w-4 mr-2" />
            好評 {tour.reviewCount && tour.reviewCount > 0 ? `(${tour.reviewCount})` : ''}
          </Button>
          <Button 
            variant="outline" 
            className="w-full rounded-full h-10 text-sm flex-1"
            onClick={() => {
              setLocation(`/tour/${tour.id}#comments`);
              window.scrollTo(0, 0);
            }}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            留言 {tour.commentCount && tour.commentCount > 0 ? `(${tour.commentCount})` : ''}
          </Button>
        </div>
        
        {/* Rating Stars */}
        {tour.rating && parseFloat(tour.rating) > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-3.5 w-3.5 ${
                    star <= Math.round(parseFloat(tour.rating || "0"))
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-gray-200 text-gray-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {parseFloat(tour.rating || "0").toFixed(1)} ({tour.reviewCount} 評價)
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
