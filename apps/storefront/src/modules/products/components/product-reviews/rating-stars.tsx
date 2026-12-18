import React from "react"

type RatingStarsProps = {
  rating: number
  totalReviews?: number
  size?: "sm" | "md" | "lg"
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  totalReviews,
  size = "sm",
}) => {
  const starSize = size === "lg" ? "w-6 h-6" : size === "md" ? "w-5 h-5" : "w-4 h-4"
  const textSize = size === "lg" ? "text-lg" : size === "md" ? "text-base" : "text-sm"

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(rating)
          return (
            <svg
              key={star}
              className={`${starSize} ${
                filled ? "fill-current text-amber-400" : "fill-none text-ui-fg-muted"
              }`}
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
              />
            </svg>
          )
        })}
      </div>
      <span className={`font-semibold text-kelana-ink ${textSize}`}>
        {rating > 0 ? rating.toFixed(1) : "0.0"}
      </span>
      {totalReviews !== undefined && (
        <span className="text-ui-fg-subtle text-xs">
          ({totalReviews} ulasan)
        </span>
      )}
    </div>
  )
}
