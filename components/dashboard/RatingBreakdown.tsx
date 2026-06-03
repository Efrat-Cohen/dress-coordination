"use client";

import { StarRating } from "@/components/ui/StarRating";
import type { GroupMember, Rating } from "@/types";

interface RatingBreakdownProps {
  members: GroupMember[];
  ratings: Rating[];
}

export function RatingBreakdown({ members, ratings }: RatingBreakdownProps) {
  const ratingMap = new Map(ratings.map((r) => [r.userId, r.stars]));
  const voted = members.filter((m) => ratingMap.has(m.userId));
  const notVoted = members.filter((m) => !ratingMap.has(m.userId));

  return (
    <div className="space-y-3 rounded-2xl bg-white/70 p-3 shadow-soft">
      <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
        שקיפות הצבעה
      </h4>
      <ul className="space-y-2">
        {voted.map((m) => (
          <li key={m.userId} className="flex items-center justify-between text-sm">
            <span className="font-medium">{m.name || m.email || "משתמש"}</span>
            <StarRating value={ratingMap.get(m.userId)!} readonly size="sm" />
          </li>
        ))}
      </ul>
      {notVoted.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-semibold text-ink/45">עדיין לא הצביעו:</p>
          <ul className="flex flex-wrap gap-1.5">
            {notVoted.map((m) => (
              <li
                key={m.userId}
                className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs text-ink/45"
              >
                {m.name || m.email || "משתמש"}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
