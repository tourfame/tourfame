import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";
import { Eye, EyeOff, ArrowLeft, Mail, Lock, User } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerMutation = trpc.auth.register.useMutation({
    onSuccess: () => {
      toast.success("註冊成功！歡迎加入 TourFame");
      setLocation("/");
      window.location.reload(); // Reload to update auth state
    },
    onError: (error) => {
      // 更友好的錯誤提示
      if (error.message.includes("已被註冊")) {
        toast.error("此電郵地址已被註冊，請使用其他電郵或直接登入");
      } else if (error.message.includes("電郵")) {
        toast.error("請輸入有效的電郵地址");
      } else {
        toast.error(error.message || "註冊失敗，請稍後再試");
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
    
    if (password !== confirmPassword) {
      toast.error("兩次輸入的密碼不一致，請重新輸入");
      return;
    }
    
    if (!name || name.trim().length === 0) {
      toast.error("請輸入您的姓名");
      return;
    }
    
    registerMutation.mutate({ 
      email, 
      password, 
      name: name.trim() 
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a4d2e] via-[#2d5a3d] to-[#1a4d2e] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[#1a4d2e] to-[#2d5a3d] bg-clip-text text-transparent">
            建立新帳號
          </CardTitle>
          <CardDescription className="text-base">
            註冊 TourFame.com 帳號，開始探索理想的旅行團
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                姓名
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="請輸入您的姓名"
                className="h-11"
                required
                autoComplete="name"
              />
            </div>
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
                  placeholder="至少 6 個字符"
                  className="h-11 pr-10"
                  required
                  autoComplete="new-password"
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
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" />
                確認密碼
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="請再次輸入密碼"
                  className="h-11 pr-10"
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-2">
            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-[#1a4d2e] to-[#2d5a3d] hover:from-[#2d5a3d] hover:to-[#1a4d2e] text-white font-medium transition-all"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "註冊中..." : "註冊"}
            </Button>
            <div className="text-sm text-center text-muted-foreground">
              已經有帳號？{" "}
              <Link 
                href="/login" 
                className="text-[#1a4d2e] hover:text-[#2d5a3d] hover:underline font-medium transition-colors" 
                onClick={() => window.scrollTo(0, 0)}
              >
                立即登入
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
