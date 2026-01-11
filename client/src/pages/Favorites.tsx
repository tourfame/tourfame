import { useState } from "react";
import { trpc } from "@/lib/trpc";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const categories = [
  { value: "all", label: "全部" },
  { value: "japan", label: "日本" },
  { value: "asia", label: "亞洲" },
  { value: "long_haul", label: "長線" },
  { value: "guangdong", label: "廣東省" },
  { value: "china_long_haul", label: "中國長線" },
];

export default function Favorites() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: favorites, isLoading, refetch } = trpc.tours.getUserFavorites.useQuery(
    undefined,
    { enabled: !!user }
  );

  // Filter favorites by selected category
  const filteredFavorites = favorites?.filter((fav) => {
    if (selectedCategory === "all") return true;
    // Since tours table doesn't have category field, we'll filter by destination keywords
    const destination = fav.destination?.toLowerCase() || "";
    
    switch (selectedCategory) {
      case "japan":
        return destination.includes("日本") || destination.includes("東京") || destination.includes("大阪") || destination.includes("京都");
      case "asia":
        return destination.includes("韓國") || destination.includes("泰國") || destination.includes("台灣") || destination.includes("新加坡") || destination.includes("越南");
      case "long_haul":
        return destination.includes("歐洲") || destination.includes("美國") || destination.includes("澳洲") || destination.includes("紐西蘭");
      case "guangdong":
        return destination.includes("廣東") || destination.includes("廣州") || destination.includes("深圳") || destination.includes("珠海");
      case "china_long_haul":
        return destination.includes("中國") || destination.includes("北京") || destination.includes("上海") || destination.includes("西安") || destination.includes("成都");
      default:
        return true;
    }
  });

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1 container py-16">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <h1 className="text-3xl font-bold mb-2">我的收藏</h1>
            <p className="text-muted-foreground mb-6">請先登入查看您的收藏</p>
            <Button asChild size="lg">
              <a href={getLoginUrl()}>登入</a>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">我的收藏</h1>
          <p className="text-muted-foreground">
            您收藏的旅行團將顯示在這裡
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && (!filteredFavorites || filteredFavorites.length === 0) && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {selectedCategory === "all" 
                ? "您還沒有收藏任何旅行團"
                : `在「${categories.find(c => c.value === selectedCategory)?.label}」類別中沒有收藏`
              }
            </p>
            <Button asChild variant="outline">
              <a href="/search">瀏覽旅行團</a>
            </Button>
          </div>
        )}

        {/* Favorites Grid */}
        {!isLoading && filteredFavorites && filteredFavorites.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFavorites.map((favorite) => (
              <TourCard
                key={favorite.id}
                tour={{
                  id: favorite.tourId!,
                  title: favorite.title!,
                  destination: favorite.destination!,
                  days: favorite.days!,
                  nights: favorite.nights!,
                  price: favorite.price!,
                  originalPrice: favorite.originalPrice,
                  departureDate: favorite.departureDate!,
                  imageUrl: favorite.imageUrl,
                  rating: favorite.rating,
                  reviewCount: favorite.reviewCount!,
                  isNoShopping: favorite.isNoShopping!,
                  isVerified: favorite.isVerified!,
                  agencyId: favorite.agencyId!,
                  agencyName: favorite.agencyName || undefined,
                } as any}
                onFavoriteChange={() => refetch()}
              />
            ))}
          </div>
        )}

        {/* Stats */}
        {!isLoading && favorites && favorites.length > 0 && (
          <div className="mt-8 text-center text-sm text-muted-foreground">
            {selectedCategory === "all" 
              ? `共 ${favorites.length} 個收藏`
              : `在「${categories.find(c => c.value === selectedCategory)?.label}」類別中有 ${filteredFavorites?.length || 0} 個收藏`
            }
          </div>
        )}
      </main>
    </div>
  );
}
