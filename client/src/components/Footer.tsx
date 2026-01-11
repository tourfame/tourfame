import { Link } from "wouter";
import { Facebook, Instagram, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-20">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
                  <div className="text-2xl font-bold text-primary" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              TourFame.com
            </div>
            <p className="text-muted-foreground text-sm">
              為您精選最優質的旅行團，比較價格、查看真實評價，找到最適合您的旅程。
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="mailto:info@hktours.com"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Email"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">快速連結</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/tours">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    搜尋旅行團
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/community">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    社區問答
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/about">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    關於我們
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    聯絡我們
                  </a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Destinations */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">熱門目的地</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/tours?destination=日本">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    日本旅行團
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/tours?destination=韓國">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    韓國旅行團
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/tours?destination=台灣">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    台灣旅行團
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/tours?destination=泰國">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    泰國旅行團
                  </a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">支援</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/faq">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    常見問題
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/terms">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    使用條款
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/privacy">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    私隱政策
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/affiliate">
                  <a className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    合作夥伴計劃
                  </a>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} TourFame.com. 版權所有.
            </p>
            <p className="text-muted-foreground text-sm">
              本網站提供旅行團資訊比較服務，實際預訂請前往各旅行社官網。
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
