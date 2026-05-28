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
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-gray-700">שקיפות הצבעה</h4>
      <ul className="space-y-2">
        {voted.map((m) => (
          <li key={m.userId} className="flex items-center justify-between text-sm">
            <span>{m.name || m.email || "משתמש"}</span>
            <StarRating value={ratingMap.get(m.userId)!} readonly size="sm" />
          </li>
        ))}
      </ul>
      {notVoted.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-medium text-gray-500">עדיין לא הצביעו:</p>
          <ul className="space-y-1">
            {notVoted.map((m) => (
              <li key={m.userId} className="text-sm text-gray-400 italic">
                {m.name || m.email || "משתמש"}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
