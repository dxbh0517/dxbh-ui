"use client";

import { useState } from "react";
import { RatingDisplay, StarRating } from "@/registry/dxbh-ui/ui/star-rating/star-rating";

export default function StarRatingDemo() {
  const [rating, setRating] = useState<number | null>(3.5);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <StarRating label="Rating" value={rating} onValueChange={setRating} />
      <StarRating label="Difficulty" max={10} step={1} size="sm" defaultValue={6} />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>Average</span>
        <RatingDisplay value={4.3} />
      </div>
    </div>
  );
}
