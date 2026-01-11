import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Loader2, SlidersHorizontal, X } from "lucide-react";
import { useLocation } from "wouter";

export default function Tours() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  // Filter states
  // Support both 'q' (from hero search) and 'destination' (from filters)
  const [destination, setDestination] = useState(searchParams.get("q") || searchParams.get("destination") || "");
  const [tourType, setTourType] = useState<string>(searchParams.get("tourType") || "all");
  const [priceRange, setPriceRange] = useState([0, 20000]);
  const [daysRange, setDaysRange] = useState([1, 14]);
  const [isNoShopping, setIsNoShopping] = useState(searchParams.get("tourType") === "pure_play");
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "rating_desc" | "popularity">("rating_desc");
  const [showFilters, setShowFilters] = useState(false);

  // Fetch tours with filters
  const { data, isLoading } = trpc.tours.search.useQuery({
    destination: destination || undefined,
    tourType: tourType !== "all" ? (tourType as any) : undefined,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    minDays: daysRange[0],
    maxDays: daysRange[1],
    isNoShopping: isNoShopping || undefined,
    sortBy,
    limit: 100,
    offset: 0,
  });

  const handleSearch = () => {
    // Trigger refetch by updating URL
    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (tourType !== "all") params.set("tourType", tourType);
    setLocation(`/tours?${params.toString()}`);
  };

  const clearFilters = () => {
    setDestination("");
    setTourType("all");
    setPriceRange([0, 20000]);
    setDaysRange([1, 14]);
    setIsNoShopping(false);
    setSortBy("rating_desc");
    setLocation("/tours");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 bg-secondary/30">
        <div className="container py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="mb-2">搜尋旅行團</h1>
            <p className="text-muted-foreground">
              找到最適合您的旅程，比較價格和評價
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <div className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="bg-card rounded-lg p-6 sticky top-20">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">篩選條件</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-sm"
                  >
                    清除
                  </Button>
                </div>

                {/* Destination */}
                <div className="mb-6">
                  <Label htmlFor="destination" className="mb-2 block">目的地</Label>
                  <Input
                    id="destination"
                    placeholder="例如：日本、韓國"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>

                {/* Tour Type */}
                <div className="mb-6">
                  <Label htmlFor="tourType" className="mb-2 block">團型</Label>
                  <Select value={tourType} onValueChange={setTourType}>
                    <SelectTrigger id="tourType">
                      <SelectValue placeholder="選擇團型" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部</SelectItem>
                      <SelectItem value="pure_play">純玩團</SelectItem>
                      <SelectItem value="luxury">豪華團</SelectItem>
                      <SelectItem value="cruise">郵輪團</SelectItem>
                      <SelectItem value="budget">經濟團</SelectItem>
                      <SelectItem value="family">親子團</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <Label className="mb-2 block">
                    價格範圍: HK${priceRange[0].toLocaleString()} - HK${priceRange[1].toLocaleString()}
                  </Label>
                  <Slider
                    min={0}
                    max={20000}
                    step={500}
                    value={priceRange}
                    onValueChange={setPriceRange}
                    className="mt-4"
                  />
                </div>

                {/* Days Range */}
                <div className="mb-6">
                  <Label className="mb-2 block">
                    天數: {daysRange[0]} - {daysRange[1]} 天
                  </Label>
                  <Slider
                    min={1}
                    max={14}
                    step={1}
                    value={daysRange}
                    onValueChange={setDaysRange}
                    className="mt-4"
                  />
                </div>

                {/* No Shopping */}
                <div className="flex items-center justify-between mb-6">
                  <Label htmlFor="noShopping">只顯示無購物團</Label>
                  <Switch
                    id="noShopping"
                    checked={isNoShopping}
                    onCheckedChange={setIsNoShopping}
                  />
                </div>

                <Button onClick={handleSearch} className="w-full">
                  套用篩選
                </Button>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              {/* Mobile Filter Toggle & Sort */}
              <div className="flex items-center justify-between mb-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  篩選
                </Button>

                <div className="flex items-center gap-2 ml-auto">
                  <Label htmlFor="sort" className="text-sm">排序：</Label>
                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger id="sort" className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating_desc">最高評分</SelectItem>
                      <SelectItem value="popularity">最受歡迎</SelectItem>
                      <SelectItem value="price_asc">價格由低至高</SelectItem>
                      <SelectItem value="price_desc">價格由高至低</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Results Count */}
              {data && (
                <p className="text-sm text-muted-foreground mb-4">
                  找到 {data.total} 個旅行團
                </p>
              )}

              {/* Tour Grid */}
              {isLoading ? (
                <div className="flex justify-center items-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : data && data.tours.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {data.tours.map((tour) => (
                    <TourCard key={tour.id} tour={tour as any} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <p className="text-muted-foreground mb-4">
                    沒有找到符合條件的旅行團
                  </p>
                  <Button onClick={clearFilters} variant="outline">
                    清除篩選條件
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
