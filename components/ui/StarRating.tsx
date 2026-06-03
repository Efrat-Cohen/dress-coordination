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
          className={`transition-transform duration-150 ${
            readonly ? "cursor-default" : "cursor-pointer hover:scale-125"
          } ${star <= value ? "text-amber-400 drop-shadow-[0_2px_4px_rgba(251,191,36,0.4)]" : "text-rose-200"}`}
          aria-label={`${star} כוכבים`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
