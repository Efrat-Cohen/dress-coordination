"use client";

interface StarRatingProps {
  value: number;
  onChange?: (stars: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "text-lg", md: "text-2xl", lg: "text-3xl" };

export function StarRating({
  value,
  onChange,
  readonly = false,
  size = "md",
}: StarRatingProps) {
  return (
    <div className={`flex gap-0.5 ${sizes[size]}`} role="group" aria-label="דירוג כוכבים">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={`transition-colors ${
            readonly ? "cursor-default" : "cursor-pointer hover:scale-110"
          } ${star <= value ? "text-amber-400" : "text-gray-300"}`}
          aria-label={`${star} כוכבים`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
