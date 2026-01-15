import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, ShieldCheck, Award } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";



const categories = [
  { value: "all", label: "全部" },
  { value: "japan", label: "日本" },
  { value: "korea", label: "韓國" },
  { value: "taiwan", label: "台灣" },
  { value: "thailand", label: "泰國" },
  { value: "asia", label: "亞洲" },
  { value: "long_haul", label: "長線" },
  { value: "guangdong", label: "廣東省" },
  { value: "china_long_haul", label: "中國長線" },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  
  // Fetch real data from API
  const { data: featuredTours, isLoading } = trpc.tours.getFeatured.useQuery({ limit: 5 });
  
  // Filter tours by selected category
  const filteredTours = featuredTours?.filter((tour: any) => {
    if (selectedCategory === "all") return true;
    const destination = tour.destination?.toLowerCase() || "";
    
    switch (selectedCategory) {
      case "japan":
        return destination.includes("日本") || destination.includes("東京") || destination.includes("大阪") || destination.includes("京都");
      case "korea":
        return destination.includes("韓國") || destination.includes("首爾") || destination.includes("釜山");
      case "taiwan":
        return destination.includes("台灣") || destination.includes("台北") || destination.includes("高雄");
      case "thailand":
        return destination.includes("泰國") || destination.includes("曼谷") || destination.includes("布吉");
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
  }) || [];
  
  // Only use real data from database
  const displayFeaturedTours = filteredTours.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Featured Tours Section */}
        <section className="py-16">
          <div className="container">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="mb-2">精選旅行團</h2>
              </div>
              <Button 
                variant="outline" 
                onClick={() => { 
                  setLocation("/tours"); 
                  window.scrollTo(0, 0); 
                }}
              >
                查看全部
              </Button>
            </div>

            {/* Category Filter */}
            <div className="mb-8">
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

            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : displayFeaturedTours.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-muted-foreground text-lg mb-2">暂無旅行團資訊</p>
                <p className="text-sm text-muted-foreground">請從管理後台導入旅行團數據</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayFeaturedTours.map((tour: any) => (
                  <TourCard key={tour.id} tour={tour as any} />
                ))}
              </div>
            )}
          </div>
        </section>


        {/* Features Section - Moved before CTA */}
        <section className="py-16 bg-secondary/30">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">即時價格比較</h3>
                <p className="text-muted-foreground">
                  比較多家旅行社價格，找到最優惠的旅行團方案
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <ShieldCheck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">真實用戶評價</h3>
                <p className="text-muted-foreground">
                  查看經過驗證的真實評價，做出明智選擇
                </p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <Award className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">精選優質團</h3>
                <p className="text-muted-foreground">
                  嚴選無購物、高評價旅行團，品質有保證
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container text-center">
            <h2 className="text-white mb-4">準備好開始您的旅程了嗎？</h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
              立即搜尋並比較數百個旅行團，找到最適合您的完美行程
            </p>
            <Button 
              size="lg" 
              variant="secondary" 
              onClick={() => { 
                setLocation("/tours"); 
                window.scrollTo(0, 0); 
              }}
            >
              立即搜尋旅行團
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
