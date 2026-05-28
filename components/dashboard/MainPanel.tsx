"use client";

import { useEffect, useState } from "react";
import { DressCard } from "@/components/dashboard/DressCard";
import { UploadZone } from "@/components/dashboard/UploadZone";
import { subscribeDresses, getTop5 } from "@/lib/dresses";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Dress } from "@/types";

interface MainPanelProps {
  groupId: string | null;
  selectedDressId: string | null;
  onSelectDress: (dress: Dress) => void;
}

export function MainPanel({ groupId, selectedDressId, onSelectDress }: MainPanelProps) {
  const { user, profile } = useAuth();
  const [dresses, setDresses] = useState<Dress[]>([]);

  useEffect(() => {
    if (!groupId) {
      setDresses([]);
      return;
    }
    return subscribeDresses(groupId, (d) =>
      setDresses(d.map((dress) => ({ ...dress, groupId })))
    );
  }, [groupId]);

  if (!groupId) {
    return (
      <main className="flex flex-1 items-center justify-center text-gray-400">
        בחרי קבוצה מהתפריט או צרי קבוצה חדשה
      </main>
    );
  }

  const top5 = getTop5(dresses);
  const rest = dresses.filter((d) => !top5.find((t) => t.id === d.id));

  return (
    <main className="flex-1 overflow-y-auto p-6">
      {user && profile && (
        <UploadZone groupId={groupId} userId={user.uid} userName={profile.name} />
      )}

      <h2 className="mb-4 text-lg font-bold text-rose-700">Top 5 — השמלות המובילות</h2>
      {top5.length === 0 ? (
        <p className="text-gray-500">עדיין אין שמלות — העלי תמונות למעלה</p>
      ) : (
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {top5.map((dress, i) => (
            <DressCard
              key={dress.id}
              dress={dress}
              rank={i + 1}
              selected={selectedDressId === dress.id}
              onClick={() => onSelectDress(dress)}
            />
          ))}
        </div>
      )}

      {rest.length > 0 && (
        <>
          <h3 className="mb-4 text-md font-semibold text-gray-600">שמלות נוספות</h3>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {rest.map((dress) => (
              <DressCard
                key={dress.id}
                dress={dress}
                selected={selectedDressId === dress.id}
                onClick={() => onSelectDress(dress)}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
