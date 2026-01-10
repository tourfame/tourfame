import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, ShieldCheck, Award } from "lucide-react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";



export default function Home() {
  const [, setLocation] = useLocation();
  
  // Fetch real data from API
  const { data: featuredTours, isLoading: loadingFeatured } = trpc.tours.getFeatured.useQuery({ limit: 6 });
  const { data: noShoppingTours, isLoading: loadingNoShopping } = trpc.tours.getNoShopping.useQuery({ limit: 3 });
  
  const isLoading = loadingFeatured || loadingNoShopping;
  
  // Only use real data from database
  const displayFeaturedTours = featuredTours || [];
  const displayNoShoppingTours = noShoppingTours || [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Featured Tours Section */}
        <section className="py-16">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="mb-2">熱門推薦旅行團</h2>
                <p className="text-muted-foreground">
                  精選高評價、熱門預訂的優質旅行團
                </p>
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

        {/* No Shopping Tours Section */}
        <section className="py-16 bg-secondary/30">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="mb-2">無購物團 Top 10</h2>
                <p className="text-muted-foreground">
                  純玩無購物，享受真正的旅遊樂趣
                </p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => { 
                  setLocation("/tours?tourType=pure_play"); 
                  window.scrollTo(0, 0); 
                }}
              >
                查看更多
              </Button>
            </div>

            {displayNoShoppingTours.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-muted-foreground text-lg mb-2">暂無無購物團資訊</p>
                <p className="text-sm text-muted-foreground">請從管理後台導入旅行團數據</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayNoShoppingTours.map((tour: any) => (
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
