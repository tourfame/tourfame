import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      toast.success("登入成功！");
      setLocation("/");
      window.location.reload(); // Reload to update auth state
    },
    onError: (error) => {
      // Parse Zod validation errors
      try {
        const errorData = JSON.parse(error.message);
        if (Array.isArray(errorData) && errorData[0]?.message) {
          // Zod validation error format
          const firstError = errorData[0];
          if (firstError.path?.includes('email')) {
            toast.error("請輸入有效的電郵地址");
          } else if (firstError.path?.includes('password')) {
            toast.error("密碼格式不正確");
          } else {
            toast.error(firstError.message || "輸入格式錯誤");
          }
        } else {
          toast.error(error.message || "登入失敗");
        }
      } catch {
        // Not a JSON error, display as-is
        toast.error(error.message || "登入失敗");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 自定義 email 驗證
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("請輸入有效的電郵地址");
      return;
    }
    
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a4d2e] to-[#2d5a3d] p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">登入</CardTitle>
          <CardDescription className="text-center">
            輸入您的電郵和密碼以登入
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">電郵</Label>
              <Input
                id="email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密碼</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="text-right">
              <Link href="/forgot-password" className="text-sm text-primary hover:underline" onClick={() => window.scrollTo(0, 0)}>
                忘記密碼？
              </Link>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 mt-6">
            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "登入中..." : "登入"}
            </Button>
            <div className="text-sm text-center text-muted-foreground">
              還沒有帳號？{" "}
              <Link href="/register" className="text-primary hover:underline" onClick={() => window.scrollTo(0, 0)}>
                立即註冊
              </Link>
            </div>
            <div className="text-sm text-center">
              <Link href="/" className="text-muted-foreground hover:text-primary inline-flex items-center gap-1" onClick={() => window.scrollTo(0, 0)}>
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
