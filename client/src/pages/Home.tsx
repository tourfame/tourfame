import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, Star, Shield, Heart, ShieldCheck, Award } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/_core/hooks/useAuth";



const categories = [
  { value: "all", label: "全部" },
  { value: "japan", label: "日本" },
  { value: "thailand", label: "泰國" },
  { value: "korea", label: "韓國" },
  { value: "taiwan", label: "台灣" },
  { value: "vietnam", label: "越南" },
  { value: "singapore", label: "新加坡" },
  { value: "malaysia", label: "馬來西亞" },
  { value: "indonesia", label: "印尼" },
  { value: "philippines", label: "菲律賓" },
  { value: "australia", label: "澳洲" },
  { value: "france", label: "法國" },
  { value: "uk", label: "英國" },
  { value: "italy", label: "意大利" },
  { value: "asia", label: "亞洲" },
  { value: "long_haul", label: "長線" },
  { value: "guangdong", label: "廣東省" },
  { value: "china_long_haul", label: "中國長線" },
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { user, isAuthenticated } = useAuth();
  
  // Fetch real data from API
  const { data: featuredTours, isLoading } = trpc.tours.getFeatured.useQuery({ limit: 6 });
  const { data: favoriteTours, isLoading: favoritesLoading } = trpc.tours.getUserFavorites.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  
  // Filter tours by selected category
  const filteredTours = featuredTours?.filter((tour: any) => {
    if (selectedCategory === "all") return true;
    const destination = tour.destination?.toLowerCase() || "";
    
    switch (selectedCategory) {
      case "japan":
        return destination.includes("日本") || destination.includes("東京") || destination.includes("大阪") || destination.includes("京都") || destination.includes("北海道") || destination.includes("沖繩");
      case "korea":
        return destination.includes("韓國") || destination.includes("首爾") || destination.includes("釜山");
      case "taiwan":
        return destination.includes("台灣") || destination.includes("台北") || destination.includes("高雄");
      case "thailand":
        return destination.includes("泰國") || destination.includes("曼谷") || destination.includes("布吉") || destination.includes("清邁") || destination.includes("芭提雅");
      case "vietnam":
        return destination.includes("越南") || destination.includes("河內") || destination.includes("胡志明") || destination.includes("峴港");
      case "singapore":
        return destination.includes("新加坡");
      case "malaysia":
        return destination.includes("馬來西亞") || destination.includes("吉隆坡") || destination.includes("檳城") || destination.includes("沙巴");
      case "indonesia":
        return destination.includes("印尼") || destination.includes("島島") || destination.includes("島里島") || destination.includes("雅加達");
      case "philippines":
        return destination.includes("菲律賓") || destination.includes("馬尼拉") || destination.includes("宿霧") || destination.includes("長灘島");
      case "australia":
        return destination.includes("澳洲") || destination.includes("悉尼") || destination.includes("墨爾本") || destination.includes("布里斯班");
      case "france":
        return destination.includes("法國") || destination.includes("巴黎");
      case "uk":
        return destination.includes("英國") || destination.includes("倫敦");
      case "italy":
        return destination.includes("意大利") || destination.includes("羅馬") || destination.includes("米蘭") || destination.includes("威尼斯");
      case "asia":
        return destination.includes("韓國") || destination.includes("泰國") || destination.includes("台灣") || destination.includes("新加坡") || destination.includes("越南") || destination.includes("馬來西亞") || destination.includes("印尼") || destination.includes("菲律賓");
      case "long_haul":
        return destination.includes("歐洲") || destination.includes("美國") || destination.includes("澳洲") || destination.includes("紐西蘭") || destination.includes("法國") || destination.includes("英國") || destination.includes("意大利");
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

        {/* Tabs Section: 為你推薦 & 我的收藏 */}
        <section className="py-16 bg-gradient-to-b from-white to-secondary/20">
          <div className="container">
            <Tabs defaultValue="recommendations" className="w-full">
              <TabsList className="grid w-full max-w-lg mx-auto grid-cols-2 mb-12 h-14 p-1 bg-white shadow-md rounded-2xl">
                <TabsTrigger 
                  value="recommendations" 
                  className="rounded-xl text-base font-semibold data-[state=active]:bg-primary data-[state=active]:text-white transition-all"
                >
                  為你推薦
                </TabsTrigger>
                <TabsTrigger 
                  value="favorites" 
                  className="rounded-xl text-base font-semibold data-[state=active]:bg-primary data-[state=active]:text-white transition-all"
                >
                  我的收藏
                </TabsTrigger>
              </TabsList>
              
              {/* 為你推薦 Tab */}
              <TabsContent value="recommendations" className="mt-0">
                <div className="bg-white rounded-2xl shadow-sm border border-border p-8 mb-6">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-50">
                        <Heart className="h-7 w-7 text-red-500 fill-red-500" />
                      </div>
                      <div>
                        <h2 className="mb-1 text-3xl font-bold">為你推薦</h2>
                        <p className="text-sm text-muted-foreground">根據您的喜好精選旅遊團</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="lg"
                      className="rounded-xl hover:bg-primary hover:text-white transition-all"
                      onClick={() => { 
                        setLocation("/recommendations"); 
                        window.scrollTo(0, 0); 
                      }}
                    >
                      查看全部
                    </Button>
                  </div>
                {isLoading ? (
                  <div className="flex justify-center items-center py-24">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  </div>
                ) : !displayFeaturedTours || displayFeaturedTours.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
                      <Heart className="h-10 w-10 text-primary" strokeWidth={1.5} />
                    </div>
                    <p className="text-foreground text-xl font-semibold mb-2">暫無推薦旅行團</p>
                    <p className="text-muted-foreground text-base mb-6">請從管理後台導入旅行團數據</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayFeaturedTours.map((tour: any) => (
                      <TourCard key={tour.id} tour={tour as any} />
                    ))}
                  </div>
                )}
                </div>
              </TabsContent>
              
              {/* 我的收藏 Tab */}
              <TabsContent value="favorites" className="mt-0">
                <div className="bg-white rounded-2xl shadow-sm border border-border p-8 mb-6">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-50">
                        <Heart className="h-7 w-7 text-red-500 fill-red-500" />
                      </div>
                      <div>
                        <h2 className="mb-1 text-3xl font-bold">我的收藏</h2>
                        {isAuthenticated && (
                          <p className="text-sm text-muted-foreground">
                            您收藏了 {favoriteTours?.length || 0} 個旅遊團
                          </p>
                        )}
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="lg"
                      className="rounded-xl hover:bg-primary hover:text-white transition-all"
                      onClick={() => { 
                        setLocation("/favorites"); 
                        window.scrollTo(0, 0); 
                      }}
                    >
                      查看全部
                    </Button>
                  </div>
                {!isAuthenticated ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
                      <Heart className="h-10 w-10 text-primary" strokeWidth={1.5} />
                    </div>
                    <p className="text-foreground text-xl font-semibold mb-2">請先登入查看收藏</p>
                    <p className="text-muted-foreground text-base mb-6">登入後即可查看您收藏的所有旅遊團</p>
                    <Button 
                      onClick={() => setLocation("/login")} 
                      size="lg" 
                      className="rounded-xl bg-primary hover:bg-primary/90 px-8"
                    >
                      登入
                    </Button>
                  </div>
                ) : favoritesLoading ? (
                  <div className="flex justify-center items-center py-24">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  </div>
                ) : !favoriteTours || favoriteTours.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="flex items-center justify-center w-32 h-32 rounded-full bg-gray-50 mb-6">
                      <Heart className="h-16 w-16 text-gray-300" strokeWidth={1.5} />
                    </div>
                    <p className="text-foreground text-2xl font-bold mb-2">收藏夾是空的</p>
                    <p className="text-muted-foreground text-base mb-8">開始探索並收藏您喜歡的旅遊團吧！</p>
                    <Button 
                      onClick={() => setLocation("/tours")} 
                      size="lg" 
                      className="rounded-xl bg-primary hover:bg-primary/90 px-8"
                    >
                      篩選旅行團
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {favoriteTours.slice(0, 6).map((tour: any) => (
                      <TourCard key={tour.id} tour={tour as any} />
                    ))}
                  </div>
                )}
                </div>
              </TabsContent>
            </Tabs>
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
