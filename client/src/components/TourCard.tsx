import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Calendar, Users, Heart, Phone, ExternalLink, FileText } from "lucide-react";
import { MessageCircle } from "lucide-react";
import { Link } from "wouter";
import type { Tour } from "../../../drizzle/schema";

interface TourCardProps {
  tour: Tour & {
    agencyName?: string;
    agencyLogoUrl?: string | null;
    agencyWhatsapp?: string | null;
    agencyPhone?: string | null;
    imageUrl?: string | null;
    sourceUrl?: string | null;
    tags?: string[];
  };
  onWatchToggle?: (tourId: number) => void;
  isWatched?: boolean;
}

export default function TourCard({ tour, onWatchToggle, isWatched }: TourCardProps) {
  const formatPrice = (price: string) => {
    return `HK$${parseFloat(price).toLocaleString()}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-HK", {
      month: "short",
      day: "numeric",
    });
  };

  const getTourTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      pure_play: "純玩團",
      luxury: "豪華團",
      cruise: "郵輪團",
      budget: "經濟團",
      family: "親子團",
    };
    return labels[type] || type;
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
        
        {/* Watch Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onWatchToggle?.(tour.id);
          }}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors"
          aria-label={isWatched ? "取消關注" : "關注"}
        >
          <Heart
            className={`h-5 w-5 ${
              isWatched ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
          />
        </button>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {tour.isNoShopping && (
            <Badge className="bg-accent text-accent-foreground">無強迫購物</Badge>
          )}
          {tour.isVerified && (
            <Badge className="bg-primary text-primary-foreground">已驗證</Badge>
          )}
          <Badge variant="secondary">{getTourTypeLabel(tour.tourType)}</Badge>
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
        <Link href={`/tours/${tour.id}`}>
          <h3 className="font-semibold text-lg mb-2 line-clamp-2 hover:text-primary transition-colors cursor-pointer">
            {tour.title}
          </h3>
        </Link>

        {/* Agency */}
        {tour.agencyName && (
          <div className="flex items-center gap-2 mb-2">
            {tour.agencyLogoUrl && (
              <img
                src={tour.agencyLogoUrl}
                alt={`${tour.agencyName} logo`}
                className="h-5 w-auto object-contain"
              />
            )}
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
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{tour.availableSeats}位</span>
          </div>
        </div>

        {/* Rating */}
        {tour.rating && parseFloat(tour.rating) > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{parseFloat(tour.rating).toFixed(1)}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              ({tour.reviewCount} 評價)
            </span>
          </div>
        )}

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
                className="p-2" 
                title="WhatsApp"
                asChild
              >
                <a 
                  href={`https://wa.me/${tour.agencyWhatsapp.replace(/[^0-9]/g, '')}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </Button>
            )}
            {tour.agencyPhone && (
              <Button 
                size="sm" 
                variant="outline" 
                className="p-2" 
                title="電話"
                asChild
              >
                <a href={`tel:${tour.agencyPhone.replace(/[^0-9+]/g, '')}`}>
                  <Phone className="h-4 w-4" />
                </a>
              </Button>
            )}
            {tour.sourceUrl && (
              <Button 
                size="sm" 
                variant="outline" 
                className="p-2" 
                title="查看PDF文件"
                asChild
              >
                <a href={tour.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-4 w-4" />
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Departure Date */}
        <p className="text-xs text-muted-foreground mt-2">
          出發日期: {formatDate(tour.departureDate)}
        </p>
        
        {/* Rating Stars below Departure Date */}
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
