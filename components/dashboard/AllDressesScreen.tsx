"use client";

import { useEffect, useState } from "react";
import { DressCard } from "@/components/dashboard/DressCard";
import { UploadZone } from "@/components/dashboard/UploadZone";
import { subscribeDresses, deleteDress } from "@/lib/dresses";
import { getGroupMembers, isGroupAdmin } from "@/lib/groups";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Dress, Group } from "@/types";

interface AllDressesScreenProps {
  group: Group;
  onBack: () => void;
  onSelectDress: (dress: Dress) => void;
}

export function AllDressesScreen({ group, onBack, onSelectDress }: AllDressesScreenProps) {
  const { user, profile } = useAuth();
  const [dresses, setDresses] = useState<Dress[]>([]);
  const [memberCount, setMemberCount] = useState<number | undefined>(undefined);
  const [showUpload, setShowUpload] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsub = subscribeDresses(group.id, (d) =>
      setDresses(d.map((dress) => ({ ...dress, groupId: group.id })))
    );
    getGroupMembers(group.id).then((m) => setMemberCount(m.length));
    return unsub;
  }, [group.id]);

  useEffect(() => {
    if (user) isGroupAdmin(group.id, user.uid).then(setIsAdmin);
  }, [group.id, user]);

  async function handleDelete(dress: Dress) {
    if (!confirm("למחוק את השמלה?")) return;
    await deleteDress(group.id, dress.id, dress.imageUrl);
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8 sm:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="grid h-10 w-10 place-items-center rounded-2xl glass text-ink/60 shadow-soft transition-colors hover:text-rose-600"
            aria-label="חזרה"
          >
            →
          </button>
          <div>
            <h1 className="text-2xl font-black leading-tight">כל השמלות</h1>
            <p className="text-sm text-ink/55">
              {group.groupName} · {dresses.length} הצעות על השולחן
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowUpload((s) => !s)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-brand px-5 text-sm font-bold text-white shadow-glow transition-transform hover:-translate-y-0.5"
        >
          {showUpload ? "סגירת ההעלאה" : "+ הוספת שמלה"}
        </button>
      </header>

      {showUpload && user && profile && (
        <div className="mb-6 animate-fade-up">
          <UploadZone
            groupId={group.id}
            userId={user.uid}
            userName={profile.name}
            onUploaded={() => setShowUpload(false)}
          />
        </div>
      )}

      {dresses.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center shadow-soft">
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-brand-purple text-3xl">
            👗
          </div>
          <p className="text-lg font-bold">עדיין אין שמלות בקבוצה</p>
          <p className="mt-1 text-sm text-ink/55">זרקי את הראשונה לזירה עם כפתור ״הוספת שמלה״ ✨</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {dresses.map((dress) => (
            <DressCard
              key={dress.id}
              dress={dress}
              memberCount={memberCount}
              large
              onClick={() => onSelectDress(dress)}
              onDelete={
                isAdmin || dress.uploadedBy === user?.uid
                  ? () => handleDelete(dress)
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
