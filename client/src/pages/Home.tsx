import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import TourCard from "@/components/TourCard";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, ShieldCheck, Award } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

// Mock data for demonstration
const mockTours = [
  {
    id: 1,
    title: "東京富士山溫泉美食5日遊",
    destination: "日本東京",
    days: 5,
    nights: 4,
    price: "5,999",
    originalPrice: "7,999",
    rating: "4.8",
    reviewCount: 156,
    availableSeats: 12,
    isNoShopping: true,
    isVerified: true,
    tourType: "pure_play",
    agencyName: "永安旅遊",
    tags: ["導遊好", "酒店優質", "行程豐富"],
    departureDate: new Date("2026-02-15"),
  },
  {
    id: 2,
    title: "首爾明洞購物美食4日遊",
    destination: "韓國首爾",
    days: 4,
    nights: 3,
    price: "3,999",
    originalPrice: "4,999",
    rating: "4.6",
    reviewCount: 203,
    availableSeats: 8,
    isNoShopping: false,
    isVerified: true,
    tourType: "budget",
    agencyName: "康泰旅行社",
    tags: ["性價比高", "購物天堂"],
    departureDate: new Date("2026-02-20"),
  },
  {
    id: 3,
    title: "台北阿里山日月潭5日深度遊",
    destination: "台灣台北",
    days: 5,
    nights: 4,
    price: "4,599",
    originalPrice: null,
    rating: "4.9",
    reviewCount: 89,
    availableSeats: 15,
    isNoShopping: true,
    isVerified: true,
    tourType: "pure_play",
    agencyName: "縱橫遊",
    tags: ["無強迫購物", "風景優美", "文化體驗"],
    departureDate: new Date("2026-03-01"),
  },
  {
    id: 4,
    title: "曼谷芭堤雅沙美島豪華5日遊",
    destination: "泰國曼谷",
    days: 5,
    nights: 4,
    price: "4,299",
    originalPrice: "5,299",
    rating: "4.7",
    reviewCount: 178,
    availableSeats: 20,
    isNoShopping: false,
    isVerified: true,
    tourType: "luxury",
    agencyName: "東瀛遊",
    tags: ["海島度假", "五星酒店"],
    departureDate: new Date("2026-02-25"),
  },
  {
    id: 5,
    title: "沖繩美麗海水族館親子4日遊",
    destination: "日本沖繩",
    days: 4,
    nights: 3,
    price: "6,299",
    originalPrice: null,
    rating: "4.8",
    reviewCount: 124,
    availableSeats: 10,
    isNoShopping: true,
    isVerified: true,
    tourType: "family",
    agencyName: "永安旅遊",
    tags: ["親子友善", "海洋主題", "輕鬆行程"],
    departureDate: new Date("2026-03-10"),
  },
  {
    id: 6,
    title: "北海道雪祭溫泉美食6日遊",
    destination: "日本北海道",
    days: 6,
    nights: 5,
    price: "8,999",
    originalPrice: "10,999",
    rating: "4.9",
    reviewCount: 267,
    availableSeats: 5,
    isNoShopping: true,
    isVerified: true,
    tourType: "luxury",
    agencyName: "康泰旅行社",
    tags: ["冬季限定", "溫泉體驗", "美食之旅"],
    departureDate: new Date("2026-02-18"),
  },
];

const mockNoShoppingTours = mockTours.filter(tour => tour.isNoShopping).slice(0, 3);

export default function Home() {
  // Fetch real data from API
  const { data: featuredTours, isLoading: loadingFeatured } = trpc.tours.getFeatured.useQuery({ limit: 6 });
  const { data: noShoppingTours, isLoading: loadingNoShopping } = trpc.tours.getNoShopping.useQuery({ limit: 3 });
  const { data: latestTours, isLoading: loadingLatest } = trpc.tours.search.useQuery({ limit: 6 });
  
  const isLoading = loadingFeatured || loadingNoShopping || loadingLatest;
  
  // Use real data if available, otherwise fall back to mock data
  const displayFeaturedTours = featuredTours && featuredTours.length > 0 ? featuredTours : mockTours;
  const displayNoShoppingTours = noShoppingTours && noShoppingTours.length > 0 ? noShoppingTours : mockNoShoppingTours;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Features Section */}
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
              <Link href="/tours">
                <Button variant="outline">查看全部</Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayFeaturedTours.map((tour) => (
                  <TourCard key={tour.id} tour={tour as any} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Latest Tours Section */}
        <section className="py-16 bg-secondary/30">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="mb-2">最新旅行團</h2>
                <p className="text-muted-foreground">
                  最新上架的旅行團，把握最新優惠
                </p>
              </div>
              <Link href="/tours">
                <Button variant="outline">查看全部</Button>
              </Link>
            </div>

            {loadingLatest ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : latestTours && latestTours.tours && latestTours.tours.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestTours.tours.map((tour) => (
                  <TourCard key={tour.id} tour={tour as any} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <p>暂無最新旅行團</p>
              </div>
            )}
          </div>
        </section>

        {/* No Shopping Tours Section */}
        <section className="py-16">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="mb-2">無購物團 Top 10</h2>
                <p className="text-muted-foreground">
                  純玩無購物，享受真正的旅遊樂趣
                </p>
              </div>
              <Link href="/tours?tourType=pure_play">
                <Button variant="outline">查看更多</Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayNoShoppingTours.map((tour) => (
                <TourCard key={tour.id} tour={tour as any} />
              ))}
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
            <Link href="/tours">
              <Button size="lg" variant="secondary">
                立即搜尋旅行團
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
