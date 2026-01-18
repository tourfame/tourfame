import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, Star, Shield, Heart, ShieldCheck, Award, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/_core/hooks/useAuth";





export default function Home() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  
  // Fetch recommendations (personalized)
  const { data: recommendations, isLoading: recommendationsLoading } = trpc.tours.getRecommendations.useQuery(
    { limit: 6 },
    { enabled: isAuthenticated }
  );
  
  // Fetch user favorites
  const { data: favoriteTours, isLoading: favoritesLoading } = trpc.tours.getUserFavorites.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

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
                {!isAuthenticated ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
                      <Heart className="h-10 w-10 text-primary" strokeWidth={1.5} />
                    </div>
                    <p className="text-foreground text-xl font-semibold mb-2">請先登入查看您的推薦</p>
                    <p className="text-muted-foreground text-base mb-6">登入後，我們會根據您的收藏和瀏覽歷史為您推薦最適合的旅行團</p>
                    <Button 
                      onClick={() => setLocation("/login")} 
                      size="lg" 
                      className="rounded-xl bg-primary hover:bg-primary/90 px-8"
                    >
                      登入
                    </Button>
                  </div>
                ) : recommendationsLoading ? (
                  <div className="flex justify-center items-center py-24">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  </div>
                ) : !recommendations || recommendations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="flex gap-4 mb-6">
                      <Star className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <p className="text-foreground text-xl font-semibold mb-2">還沒有足夠的數據</p>
                    <p className="text-muted-foreground text-base mb-6">開始瀏覽和收藏旅行團，我們就能為您提供個性化推薦</p>
                    <Button 
                      onClick={() => setLocation("/tours")} 
                      size="lg" 
                      className="rounded-xl bg-primary hover:bg-primary/90 px-8"
                    >
                      探索旅行團
                    </Button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground mb-6">
                      為您推薦了 {recommendations.length} 個旅行團
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {recommendations.map((tour: any) => (
                        <TourCard key={tour.id} tour={tour as any} />
                      ))}
                    </div>
                    
                    {/* Info Box */}
                    <div className="mt-8 p-6 bg-secondary/30 rounded-lg">
                      <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        推薦原理
                      </h3>
                      <p className="text-muted-foreground">
                        我們的推薦系統會分析您收藏和瀏覽過的旅行團，了解您偏好的目的地、旅行社和團型，
                        然後為您推薦相似但您尚未瀏覽過的旅行團。您的互動越多，推薦就越精準！
                      </p>
                    </div>
                  </>
                )}
                </div>
              </TabsContent>
              
              {/* 我的收藏 Tab */}
              <TabsContent value="favorites" className="mt-0">
                <div className="bg-white rounded-2xl shadow-sm border border-border p-8 mb-6">
                  {isAuthenticated && (
                    <p className="text-sm text-muted-foreground mb-6">
                      你收藏了 {favoriteTours?.length || 0} 個旅行團
                    </p>
                  )}
                {!isAuthenticated ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
                      <Heart className="h-10 w-10 text-primary" strokeWidth={1.5} />
                    </div>
                    <p className="text-foreground text-xl font-semibold mb-2">請先登入查看收藏</p>
                    <p className="text-muted-foreground text-base mb-6">登入後即可查看您收藏的所有旅行團</p>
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
                    <p className="text-muted-foreground text-base mb-8">開始探索並收藏您喜歡的旅行團吧！</p>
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
