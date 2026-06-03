"use client";

import Image from "next/image";
import { formatScore } from "@/lib/utils";
import type { Dress } from "@/types";

interface DressCardProps {
  dress: Dress;
  rank?: number;
  memberCount?: number;
  selected?: boolean;
  large?: boolean;
  onClick: () => void;
  onDelete?: () => void;
}

export function DressCard({
  dress,
  rank,
  memberCount,
  selected,
  large,
  onClick,
  onDelete,
}: DressCardProps) {
  const imageCount = dress.imageUrls?.length ?? (dress.imageUrl ? 1 : 0);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={`group relative cursor-pointer overflow-hidden rounded-3xl border bg-white text-right shadow-soft transition-all duration-200 hover:-translate-y-1.5 hover:shadow-glow ${
        selected ? "border-rose-400 ring-4 ring-rose-100" : "border-rose-100/70"
      }`}
    >
      {rank !== undefined && (
        <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-rose-700 shadow-soft backdrop-blur">
          {rank === 1 ? "🥇 #1 מובילה" : rank === 2 ? "🥈 #2" : rank === 3 ? "🥉 #3" : `#${rank}`}
        </span>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute right-2.5 top-2.5 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-base text-rose-600 opacity-0 shadow-soft backdrop-blur transition-all hover:bg-rose-600 hover:text-white focus:opacity-100 group-hover:opacity-100"
          aria-label="מחיקת שמלה"
        >
          🗑
        </button>
      )}
      {imageCount > 1 && (
        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
          📷 {imageCount}
        </span>
      )}
      <div className="relative aspect-[3/4] w-full bg-gradient-to-br from-rose-100 to-violet-100">
        {dress.imageUrl && (
          <Image
            src={dress.imageUrl}
            alt={dress.description || "שמלה"}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes={large ? "(max-width: 768px) 100vw, 320px" : "(max-width: 768px) 50vw, 220px"}
            loading="lazy"
          />
        )}
      </div>
      <div className={large ? "p-4" : "p-3"}>
        {dress.description && (
          <p className={`mb-2 truncate font-bold ${large ? "text-base" : "text-sm"}`}>
            {dress.description}
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-lg font-black text-amber-500">
            <span className="text-sm">★</span>
            {dress.averageScore > 0 ? formatScore(dress.averageScore) : "—"}
          </span>
          <span className="text-xs font-semibold text-ink/50">
            {memberCount !== undefined
              ? `🗳️ ${dress.voterCount} מתוך ${memberCount}`
              : dress.voterCount > 0
                ? `🗳️ ${dress.voterCount} הצביעו`
                : "ללא הצבעות"}
          </span>
        </div>
      </div>
    </div>
  );
}
