"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Star, StarHalf } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RatingDisplay } from "@/components/prompt/rating-display";

type RatingWidgetProps = {
  promptId: string;
  initialRating: number | null;
  avgRatingHalf: number;
  ratingCount: number;
  disabled: boolean;
};

export function RatingWidget({
  promptId,
  initialRating,
  avgRatingHalf,
  ratingCount,
  disabled,
}: RatingWidgetProps) {
  const [myRating, setMyRating] = useState(initialRating);
  const [avg, setAvg] = useState(avgRatingHalf);
  const [count, setCount] = useState(ratingCount);
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const displayValue = hoverValue ?? myRating ?? avg;
  const displayRating = (displayValue ?? 0) / 2;

  const handleRate = async (value: number) => {
    if (disabled || loading) return;
    setLoading(true);
    setError(null);
    const response = await fetch(`/api/prompts/${promptId}/ratings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ratingHalf: value }),
    });
    if (!response.ok) {
      setError("Unable to save rating.");
      setLoading(false);
      return;
    }
    setMyRating(value);
    const refreshed = await fetch(`/api/prompts/${promptId}`);
    if (refreshed.ok) {
      const data = await refreshed.json();
      setAvg(data.prompt.stats.avgRatingHalf);
      setCount(data.prompt.stats.ratingCount);
    }
    setLoading(false);
  };

  const renderStar = (index: number) => {
    const starIndex = index + 1;
    const leftValue = Math.min(index * 2 + 2, 10);
    const rightValue = Math.min(leftValue + 1, 10);
    const isFull = displayRating >= starIndex;
    const isHalf = !isFull && displayRating >= starIndex - 0.5;
    const Icon = isHalf ? StarHalf : Star;
    return (
      <div key={index} className="relative h-8 w-8">
        <Icon
          className={`h-8 w-8 ${
            isFull || isHalf ? "fill-primary text-primary" : "text-muted-foreground"
          } transition-colors`}
        />
        <button
          type="button"
          className={`absolute left-0 top-0 h-full w-1/2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          onMouseEnter={() => setHoverValue(leftValue)}
          onMouseLeave={() => setHoverValue(null)}
          onFocus={() => setHoverValue(leftValue)}
          onBlur={() => setHoverValue(null)}
          onClick={() => handleRate(leftValue)}
          aria-label={`Rate ${(leftValue / 2).toFixed(1)} stars`}
          disabled={disabled}
        />
        {rightValue <= 10 && (
          <button
            type="button"
            className={`absolute right-0 top-0 h-full w-1/2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
            onMouseEnter={() => setHoverValue(rightValue)}
            onMouseLeave={() => setHoverValue(null)}
            onFocus={() => setHoverValue(rightValue)}
            onBlur={() => setHoverValue(null)}
            onClick={() => handleRate(rightValue)}
            aria-label={`Rate ${(rightValue / 2).toFixed(1)} stars`}
            disabled={disabled}
          />
        )}
      </div>
    );
  };

  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Community rating</p>
          <RatingDisplay ratingHalf={avg} count={count} />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">{Array.from({ length: 5 }).map((_, index) => renderStar(index))}</div>
          {disabled ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void signIn("github");
              }}
            >
              Sign in to rate
            </Button>
          ) : (
            <p className="text-xs text-muted-foreground">
              {loading ? "Saving..." : myRating ? `You rated ${(myRating / 2).toFixed(1)} stars` : "Click to rate"}
            </p>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      </div>
    </div>
  );
}
