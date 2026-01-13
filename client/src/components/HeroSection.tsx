import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 20000]);
  const [daysRange, setDaysRange] = useState([1, 27]);
  const [sortBy, setSortBy] = useState("rating_desc");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set("q", searchQuery);
    }
    params.set("minPrice", priceRange[0].toString());
    params.set("maxPrice", priceRange[1].toString());
    params.set("minDays", daysRange[0].toString());
    params.set("maxDays", daysRange[1].toString());
    params.set("sortBy", sortBy);
    setLocation(`/tours?${params.toString()}`);
  };

  const handleClear = () => {
    setSearchQuery("");
    setPriceRange([0, 20000]);
    setDaysRange([1, 27]);
    setSortBy("rating_desc");
  };

  const getSortByLabel = (value: string) => {
    const labels: Record<string, string> = {
      rating_desc: "最高評分",
      price_asc: "最低價格",
      price_desc: "最高價格",
      newest: "最新發布",
    };
    return labels[value] || "最高評分";
  };

  return (
    <section className="relative min-h-[700px] md:min-h-[800px] flex items-center justify-center overflow-hidden py-8">
      {/* Background Image with Gradient Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2000')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 container text-center text-white px-4">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6 animate-fade-in-up" style={{ fontSize: '0.8em', lineHeight: '1.2' }}>
          探索理想的旅行團
        </h1>
        <p className="text-base md:text-lg lg:text-xl mb-6 md:mb-8 text-white/90 max-w-2xl mx-auto animate-fade-in-up animation-delay-200" style={{ fontSize: '0.8em', lineHeight: '1.4' }}>
          比較價格、查看真實評價，找到最適合您的旅行團
        </p>

        {/* Search Bar with Filters */}
        <form
          onSubmit={handleSearch}
          className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-6 animate-fade-in-up animation-delay-400"
        >
          {/* Search Input */}
          <div className="flex items-center gap-2 px-4 py-3 bg-background rounded-lg mb-4">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="輸入目的地或旅行社名稱"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* Collapsible Filter Section */}
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full flex items-center justify-between px-4 py-3 bg-background rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="text-left">
                <div className="text-sm font-medium text-foreground mb-1">篩選條件</div>
                {!isExpanded && (
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <div>價格範圍：HK${priceRange[0]} - HK${priceRange[1].toLocaleString()}</div>
                    <div>天數：{daysRange[0]} - {daysRange[1]} 天</div>
                    <div>排序：{getSortByLabel(sortBy)}</div>
                  </div>
                )}
              </div>
              {isExpanded ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              )}
            </button>

            {/* Expanded Filter Content */}
            {isExpanded && (
              <div className="mt-4 space-y-6">
                {/* Price Range Slider */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      價格範圍: HK${priceRange[0]} - HK${priceRange[1].toLocaleString()}
                    </label>
                  </div>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    min={0}
                    max={50000}
                    step={1000}
                    className="w-full"
                  />
                </div>

                {/* Days Range Slider */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      天數: {daysRange[0]} - {daysRange[1]} 天
                    </label>
                  </div>
                  <Slider
                    value={daysRange}
                    onValueChange={setDaysRange}
                    min={1}
                    max={30}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* Sort By Selector */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">排序：</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="選擇排序方式" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rating_desc">最高評分</SelectItem>
                      <SelectItem value="price_asc">最低價格</SelectItem>
                      <SelectItem value="price_desc">最高價格</SelectItem>
                      <SelectItem value="newest">最新發布</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="submit"
              size="lg"
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              套用篩選
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={handleClear}
              className="bg-white text-black border-gray-300 hover:bg-gray-50"
            >
              清除篩選
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
