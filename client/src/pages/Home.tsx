import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, TrendingUp, ShieldCheck, Award } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";



export default function Home() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  // Fetch favorites and recommendations
  const { data: favorites, isLoading: favoritesLoading } = trpc.tours.getUserFavorites.useQuery(
    undefined,
    { enabled: !!user }
  );
  
  const { data: recommendations, isLoading: recommendationsLoading } = trpc.tours.getRecommendations.useQuery(
    { limit: 6 },
    { enabled: !!user }
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Favorites and Recommendations Section */}
        <section className="py-16">
          <div className="container">
            <Tabs defaultValue="favorites" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
                <TabsTrigger value="favorites">我的收藏</TabsTrigger>
                <TabsTrigger value="recommendations">為你推薦</TabsTrigger>
              </TabsList>
              
              <TabsContent value="favorites" className="mt-8">
                {!user ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                      <p className="text-lg mb-4">請先登入以查看您的收藏</p>
                      <Button onClick={() => window.location.href = getLoginUrl()}>
                        立即登入
                      </Button>
                    </CardContent>
                  </Card>
                ) : favoritesLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : favorites && favorites.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                      <p className="text-muted-foreground text-lg mb-2">您還沒有收藏任何旅行團</p>
                      <p className="text-sm text-muted-foreground mb-4">瀏覽旅行團並點擊收藏按鈕來添加收藏</p>
                      <Button variant="outline" onClick={() => setLocation("/tours")}>
                        瀏覽旅行團
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites?.map((tour: any) => (
                      <TourCard key={tour.id} tour={tour as any} />
                    ))}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="recommendations" className="mt-8">
                {!user ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                      <p className="text-lg mb-4">請先登入以查看為您推薦的旅行團</p>
                      <Button onClick={() => window.location.href = getLoginUrl()}>
                        立即登入
                      </Button>
                    </CardContent>
                  </Card>
                ) : recommendationsLoading ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : recommendations && recommendations.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                      <p className="text-muted-foreground text-lg mb-2">暫無推薦旅行團</p>
                      <p className="text-sm text-muted-foreground mb-4">收藏和評價旅行團後，我們會為您推薦類似的行程</p>
                      <Button variant="outline" onClick={() => setLocation("/tours")}>
                        瀏覽旅行團
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendations?.map((tour: any) => (
                      <TourCard key={tour.id} tour={tour as any} />
                    ))}
                  </div>
                )}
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
