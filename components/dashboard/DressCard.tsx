"use client";

import Image from "next/image";
import { formatScore } from "@/lib/utils";
import type { Dress } from "@/types";

interface DressCardProps {
  dress: Dress;
  rank?: number;
  selected?: boolean;
  onClick: () => void;
}

export function DressCard({ dress, rank, selected, onClick }: DressCardProps) {
  return (
    <button
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl border-2 bg-white text-right shadow-sm transition-all hover:shadow-md ${
        selected ? "border-rose-500 ring-2 ring-rose-200" : "border-transparent hover:border-rose-200"
      }`}
    >
      {rank !== undefined && (
        <span className="absolute right-2 top-2 z-10 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
          #{rank}
        </span>
      )}
      <div className="relative aspect-[3/4] w-full bg-gray-100">
        <Image
          src={dress.imageUrl}
          alt={dress.description || "שמלה"}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 200px"
          loading="lazy"
        />
      </div>
      <div className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-amber-500">
            {dress.averageScore > 0 ? formatScore(dress.averageScore) : "—"}
          </span>
          <span className="text-xs text-gray-500">
            {dress.voterCount > 0 ? `${dress.voterCount} מצביעים` : "ללא הצבעות"}
          </span>
        </div>
        {dress.description && (
          <p className="mt-1 truncate text-xs text-gray-600">{dress.description}</p>
        )}
      </div>
    </button>
  );
}
