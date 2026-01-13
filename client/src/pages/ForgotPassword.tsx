import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const forgotPasswordMutation = trpc.auth.forgotPassword.useMutation({
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success("重設密碼連結已發送，請檢查您的電郵");
    },
    onError: (error) => {
      if (error.message.includes("電郵")) {
        toast.error("請輸入有效的電郵地址");
      } else {
        toast.error(error.message || "發送失敗，請稍後再試");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes("@")) {
      toast.error("請輸入有效的電郵地址");
      return;
    }

    forgotPasswordMutation.mutate({ email: email.trim() });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a4d2e] via-[#2d5a3d] to-[#1a4d2e] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[#1a4d2e] to-[#2d5a3d] bg-clip-text text-transparent">
            忘記密碼
          </CardTitle>
          <CardDescription className="text-base">
            輸入您的電郵地址，我們將發送重設密碼連結
          </CardDescription>
        </CardHeader>
        
        {!isSubmitted ? (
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
                  className="h-11"
                  placeholder="example@email.com"
                  required
                  autoComplete="email"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-[#1a4d2e] to-[#2d5a3d] hover:from-[#2d5a3d] hover:to-[#1a4d2e] text-white font-medium transition-all"
                disabled={forgotPasswordMutation.isPending}
              >
                {forgotPasswordMutation.isPending ? "發送中..." : "發送重設連結"}
              </Button>
              <div className="text-sm text-center pt-2">
                <Link 
                  href="/login" 
                  className="text-muted-foreground hover:text-[#1a4d2e] inline-flex items-center gap-1.5 transition-colors" 
                  onClick={() => window.scrollTo(0, 0)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  返回登入
                </Link>
              </div>
            </CardFooter>
          </form>
        ) : (
          <>
            <CardContent className="space-y-4">
              <div className="text-center py-6">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-[#1a4d2e] to-[#2d5a3d] rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2">檢查您的電郵</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  我們已將重設密碼連結發送到
                </p>
                <p className="text-sm font-medium text-[#1a4d2e] mb-4">
                  {email}
                </p>
                <p className="text-xs text-muted-foreground">
                  沒有收到郵件？請檢查垃圾郵件資料夾
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button
                variant="outline"
                className="w-full h-11 border-[#1a4d2e] text-[#1a4d2e] hover:bg-[#1a4d2e] hover:text-white transition-all"
                onClick={() => {
                  setIsSubmitted(false);
                  setEmail("");
                }}
              >
                重新發送
              </Button>
              <div className="text-sm text-center pt-2">
                <Link 
                  href="/login" 
                  className="text-muted-foreground hover:text-[#1a4d2e] inline-flex items-center gap-1.5 transition-colors" 
                  onClick={() => window.scrollTo(0, 0)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  返回登入
                </Link>
              </div>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
