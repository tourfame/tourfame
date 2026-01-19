import { useState } from "react";
import { Star, ThumbsUp, Trash2, MessageCircle, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";

interface Review {
  id: number;
  userId: number;
  userName: string | null;
  userEmail: string | null;
  rating: number;
  title: string | null;
  content: string;
  photos: string[] | null;
  isVerified: boolean;
  travelDate: Date | null;
  helpfulCount: number;
  createdAt: Date;
}

interface ReviewListProps {
  tourId: number;
}

export default function ReviewList({ tourId }: ReviewListProps) {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  
  const { data: reviews = [], isLoading } = trpc.tours.getTourReviews.useQuery({ tourId });
  
  const deleteReviewMutation = trpc.tours.deleteReview.useMutation({
    onSuccess: () => {
      toast.success("評價已刪除");
      utils.tours.getTourReviews.invalidate({ tourId });
    },
    onError: (error) => {
      toast.error(`刪除失敗：${error.message}`);
    },
  });

  const markHelpfulMutation = trpc.tours.markReviewHelpful.useMutation({
    onSuccess: () => {
      toast.success("已標記為有幫助");
      utils.tours.getTourReviews.invalidate({ tourId });
    },
    onError: (error) => {
      toast.error(`操作失敗：${error.message}`);
    },
  });

  const handleDelete = (reviewId: number) => {
    if (confirm("確定要刪除這則評價嗎？")) {
      deleteReviewMutation.mutate({ reviewId });
    }
  };

  const handleMarkHelpful = (reviewId: number) => {
    markHelpfulMutation.mutate({ reviewId });
  };

  if (isLoading) {
    return <div className="text-center py-8">載入中...</div>;
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>目前還沒有評價</p>
        <p className="text-sm mt-2">成為第一個分享旅遊體驗的人！</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.map((review: Review) => (
        <Card key={review.id} className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">
                  {review.userName || review.userEmail?.split("@")[0] || "匿名用戶"}
                </span>
                {review.isVerified && (
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                    已驗證
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < review.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                {format(new Date(review.createdAt), "yyyy年MM月dd日", { locale: zhTW })}
                {review.travelDate && (
                  <span className="ml-2">
                    · 旅遊日期：{format(new Date(review.travelDate), "yyyy年MM月", { locale: zhTW })}
                  </span>
                )}
              </p>
            </div>
            {user && user.id === review.userId && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(review.id)}
                disabled={deleteReviewMutation.isPending}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>

          {review.title && (
            <h4 className="font-semibold mb-2">{review.title}</h4>
          )}

          <p className="text-foreground mb-4 whitespace-pre-wrap">{review.content}</p>

          {review.photos && Array.isArray(review.photos) && review.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mb-4">
              {review.photos.map((photo: string, index: number) => (
                <img
                  key={index}
                  src={photo}
                  alt={`評價照片 ${index + 1}`}
                  className="w-full h-32 object-cover rounded"
                />
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 pt-4 border-t flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleMarkHelpful(review.id)}
              disabled={markHelpfulMutation.isPending}
              className="text-muted-foreground hover:text-foreground"
            >
              <ThumbsUp className="w-4 h-4 mr-1" />
              有幫助 ({review.helpfulCount})
            </Button>
            
            {/* 提問按鈕 - 給非作者提問 */}
            {user && user.id !== review.userId && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast.info("提問功能即將推出")}
                className="text-muted-foreground hover:text-foreground"
              >
                <MessageCircle className="w-4 h-4 mr-1" />
                提問
              </Button>
            )}
            
            {/* 回覆按鈕 - 給作者回覆 */}
            {user && user.id === review.userId && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast.info("回覆功能即將推出")}
                className="text-muted-foreground hover:text-foreground"
              >
                <Reply className="w-4 h-4 mr-1" />
                回覆
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
