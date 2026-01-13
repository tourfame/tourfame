import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";
import { Eye, EyeOff, ArrowLeft, Mail, Lock } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      toast.success("登入成功！歡迎回來");
      
      // Check if there's a redirect URL saved
      const redirectUrl = localStorage.getItem('redirectAfterLogin');
      if (redirectUrl) {
        localStorage.removeItem('redirectAfterLogin');
        setLocation(redirectUrl);
      } else {
        setLocation("/");
      }
      
      window.location.reload(); // Reload to update auth state
    },
    onError: (error) => {
      // 更友好的錯誤提示
      if (error.message.includes("電郵或密碼錯誤")) {
        toast.error("登入失敗：電郵或密碼不正確，請重新輸入");
      } else if (error.message.includes("電郵")) {
        toast.error("請輸入有效的電郵地址");
      } else {
        toast.error(error.message || "登入失敗，請稍後再試");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 前端驗證
    if (!email || !email.includes("@")) {
      toast.error("請輸入有效的電郵地址");
      return;
    }
    
    if (!password || password.length < 6) {
      toast.error("密碼長度至少需要 6 個字符");
      return;
    }
    
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a4d2e] via-[#2d5a3d] to-[#1a4d2e] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[#1a4d2e] to-[#2d5a3d] bg-clip-text text-transparent">
            歡迎回來
          </CardTitle>
          <CardDescription className="text-base">
            登入您的帳號以繼續使用 TourFame.com
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                電郵地址
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="h-11"
                required
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
                密碼
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="請輸入您的密碼"
                  className="h-11 pr-10"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
            <div className="text-right">
              <Link 
                href="/forgot-password" 
                className="text-sm text-[#1a4d2e] hover:text-[#2d5a3d] hover:underline font-medium transition-colors" 
                onClick={() => window.scrollTo(0, 0)}
              >
                忘記密碼？
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-2">
            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-[#1a4d2e] to-[#2d5a3d] hover:from-[#2d5a3d] hover:to-[#1a4d2e] text-white font-medium transition-all"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "登入中..." : "登入"}
            </Button>
            <div className="text-sm text-center text-muted-foreground">
              還沒有帳號？{" "}
              <Link 
                href="/register" 
                className="text-[#1a4d2e] hover:text-[#2d5a3d] hover:underline font-medium transition-colors" 
                onClick={() => window.scrollTo(0, 0)}
              >
                立即註冊
              </Link>
            </div>
            <div className="text-sm text-center pt-2">
              <Link 
                href="/" 
                className="text-muted-foreground hover:text-[#1a4d2e] inline-flex items-center gap-1.5 transition-colors" 
                onClick={() => window.scrollTo(0, 0)}
              >
                <ArrowLeft className="h-4 w-4" />
                返回首頁
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
