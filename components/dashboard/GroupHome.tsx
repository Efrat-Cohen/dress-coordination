"use client";

import { useEffect, useState } from "react";
import { DressCard } from "@/components/dashboard/DressCard";
import { MembersPanel } from "@/components/dashboard/MembersPanel";
import { Button } from "@/components/ui/Button";
import { subscribeDresses, getTopN } from "@/lib/dresses";
import { deleteGroup, getGroupMembers, isGroupAdmin } from "@/lib/groups";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Dress, Group } from "@/types";

interface GroupHomeProps {
  group: Group;
  onBack: () => void;
  onViewAll: () => void;
  onSelectDress: (dress: Dress) => void;
  onGroupDeleted: () => Promise<void>;
}

export function GroupHome({
  group,
  onBack,
  onViewAll,
  onSelectDress,
  onGroupDeleted,
}: GroupHomeProps) {
  const { user } = useAuth();
  const [dresses, setDresses] = useState<Dress[]>([]);
  const [memberCount, setMemberCount] = useState<number | undefined>(undefined);
  const [canDeleteGroup, setCanDeleteGroup] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);

  useEffect(() => {
    const unsub = subscribeDresses(group.id, (d) =>
      setDresses(d.map((dress) => ({ ...dress, groupId: group.id })))
    );
    getGroupMembers(group.id).then((m) => setMemberCount(m.length));
    return unsub;
  }, [group.id]);

  useEffect(() => {
    if (!user) {
      setCanDeleteGroup(false);
      return;
    }
    isGroupAdmin(group.id, user.uid)
      .then((result) => setCanDeleteGroup(result))
      .catch(() => setCanDeleteGroup(false));
  }, [group.id, user]);

  const top3 = getTopN(dresses, 3);
  const totalVotes = dresses.reduce((sum, d) => sum + (d.voterCount || 0), 0);

  async function handleDeleteGroup() {
    if (!user) return;
    const confirmed = window.confirm(
      `למחוק את הקבוצה "${group.groupName}" לצמיתות?\nהפעולה תמחק שמלות, דירוגים, תגובות והזמנות ולא ניתן לשחזר.`
    );
    if (!confirmed) return;

    setDeletingGroup(true);
    try {
      await deleteGroup(group.id, user.uid);
      await onGroupDeleted();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "שגיאה במחיקת הקבוצה");
    } finally {
      setDeletingGroup(false);
    }
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl px-5 py-8 sm:px-8">
      {/* Header */}
      <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="grid h-10 w-10 place-items-center rounded-2xl glass text-ink/60 shadow-soft transition-colors hover:text-rose-600"
            aria-label="חזרה לקבוצות"
          >
            →
          </button>
          <div>
            <h1 className="text-2xl font-black leading-tight">{group.groupName}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {canDeleteGroup && (
            <Button variant="danger" onClick={handleDeleteGroup} loading={deletingGroup}>
              מחיקת קבוצה
            </Button>
          )}
          <div className="glass rounded-2xl px-4 py-2 text-center shadow-soft">
            <div className="text-xl font-black text-gradient">{dresses.length}</div>
            <div className="text-[0.7rem] font-semibold text-ink/55">שמלות</div>
          </div>
          <div className="glass rounded-2xl px-4 py-2 text-center shadow-soft">
            <div className="text-xl font-black text-gradient">{totalVotes}</div>
            <div className="text-[0.7rem] font-semibold text-ink/55">קולות</div>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main: Top 3 */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-black">
              ⭐ שלוש המובילות
            </h2>
            <Button variant="secondary" onClick={onViewAll}>
              כל השמלות ←
            </Button>
          </div>

          {top3.length === 0 ? (
            <div className="glass rounded-3xl p-10 text-center shadow-soft">
              <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-brand-purple text-3xl">
                👗
              </div>
              <p className="text-lg font-bold">עדיין אין שמלות</p>
              <p className="mt-1 text-sm text-ink/55">
                היכנסי ל״כל השמלות״ כדי להעלות את הראשונה ✨
              </p>
              <Button className="mt-4" onClick={onViewAll}>
                למסך כל השמלות
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {top3.map((dress, i) => (
                <DressCard
                  key={dress.id}
                  dress={dress}
                  rank={i + 1}
                  memberCount={memberCount}
                  onClick={() => onSelectDress(dress)}
                />
              ))}
            </div>
          )}

          {dresses.length > 3 && (
            <button
              onClick={onViewAll}
              className="mt-4 w-full rounded-2xl border-2 border-dashed border-rose-200 bg-white/50 py-3 text-sm font-bold text-rose-600 transition-colors hover:border-rose-300 hover:bg-white"
            >
              צפייה בכל {dresses.length} השמלות ←
            </button>
          )}
        </section>

        {/* Aside: members */}
        <aside>
          <MembersPanel groupId={group.id} />
        </aside>
      </div>
    </div>
  );
}
