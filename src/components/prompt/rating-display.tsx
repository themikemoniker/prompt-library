import { Star, StarHalf } from "lucide-react";

type RatingDisplayProps = {
  ratingHalf: number;
  count: number;
};

export function RatingDisplay({ ratingHalf, count }: RatingDisplayProps) {
  const rating = ratingHalf / 2;
  return (
    <div className="flex items-center gap-1 text-sm text-muted-foreground">
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, index) => {
          const starValue = index + 1;
          const isFull = rating >= starValue;
          const isHalf = !isFull && rating >= starValue - 0.5;
          const Icon = isHalf ? StarHalf : Star;
          return (
            <Icon
              key={index}
              className={`h-4 w-4 ${isFull || isHalf ? "fill-primary text-primary" : "text-muted-foreground"}`}
            />
          );
        })}
      </div>
      <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
      <span className="text-xs">({count})</span>
    </div>
  );
}
