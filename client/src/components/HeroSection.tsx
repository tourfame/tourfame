import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Calendar } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/tours?q=${encodeURIComponent(searchQuery)}`);
    } else {
      setLocation("/tours");
    }
  };

  return (
    <section className="relative h-[600px] md:h-[700px] flex items-center justify-center overflow-hidden">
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
      <div className="relative z-10 container text-center text-white">
        <h1 className="text-white mb-6 animate-fade-in-up">
          探索您夢想中的旅程
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
          比較價格、查看真實評價，找到最適合您的香港旅行團
        </p>

        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-3 animate-fade-in-up animation-delay-400"
        >
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 flex items-center gap-2 px-4 py-2 bg-background rounded-lg">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="目的地（例如：日本、韓國）"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="md:w-auto w-full bg-primary hover:bg-primary/90"
            >
              <Search className="h-5 w-5 mr-2" />
              搜尋旅行團
            </Button>
          </div>
        </form>

        {/* Quick Links */}
        <div className="mt-8 flex flex-wrap justify-center gap-3 animate-fade-in-up animation-delay-600">
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
            onClick={() => setLocation("/tours?destination=日本")}
          >
            日本
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
            onClick={() => setLocation("/tours?destination=韓國")}
          >
            韓國
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
            onClick={() => setLocation("/tours?destination=台灣")}
          >
            台灣
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
            onClick={() => setLocation("/tours?destination=泰國")}
          >
            泰國
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20"
            onClick={() => setLocation("/tours?tourType=pure_play")}
          >
            無購物團
          </Button>
        </div>
      </div>
    </section>
  );
}
