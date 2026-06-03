"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/components/providers/AuthProvider";
import { logout } from "@/lib/auth-helpers";
import { createGroup } from "@/lib/groups";
import type { Group } from "@/types";

interface GroupSelectScreenProps {
  groups: Group[];
  onSelectGroup: (group: Group) => void;
  onGroupsChange: () => Promise<Group[]>;
}

export function GroupSelectScreen({
  groups,
  onSelectGroup,
  onGroupsChange,
}: GroupSelectScreenProps) {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [groupName, setGroupName] = useState("");

  async function handleCreate() {
    if (!user || !groupName.trim()) return;
    setCreating(true);
    try {
      const id = await createGroup(user.uid, groupName.trim());
      const updated = await onGroupsChange();
      const created = updated.find((g) => g.id === id);
      setGroupName("");
      setShowForm(false);
      if (created) onSelectGroup(created);
    } finally {
      setCreating(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-5xl px-5 py-10 sm:px-8">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-lg font-black text-white shadow-soft">
            ש
          </span>
          <div>
            <h1 className="text-lg font-black leading-tight">בחירת שמלה</h1>
            {profile && <p className="text-xs text-ink/55">שלום, {profile.name} 👋</p>}
          </div>
        </div>
        <Button variant="ghost" onClick={handleLogout}>
          התנתקות
        </Button>
      </header>

      <div className="mb-8 text-center">
        <h2 className="text-3xl font-black sm:text-4xl">
          לאיזו <span className="text-gradient">נבחרת</span> נכנסות היום?
        </h2>
        <p className="mt-2 text-ink/60">בחרי קבוצה קיימת או פתחי קבוצה חדשה לאירוע</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <button
            key={g.id}
            onClick={() => onSelectGroup(g)}
            className="glass group flex flex-col items-start rounded-3xl border border-rose-100/70 p-5 text-right shadow-soft transition-all duration-200 hover:-translate-y-1.5 hover:shadow-glow"
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-purple text-2xl shadow-soft">
              💍
            </span>
            <h3 className="mt-4 text-lg font-black">{g.groupName}</h3>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-rose-600 transition-transform group-hover:gap-2">
              כניסה לקבוצה ←
            </span>
          </button>
        ))}

        {/* Add new group card */}
        {showForm ? (
          <div className="glass-strong rounded-3xl border border-rose-100 p-5 shadow-soft sm:col-span-2 lg:col-span-1">
            <h3 className="mb-3 text-lg font-black">קבוצה חדשה ✨</h3>
            <div className="space-y-3">
              <Input
                label="שם הקבוצה"
                placeholder="לדוגמה: החתונה של נועה"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
              <div className="flex gap-2">
                <Button onClick={handleCreate} loading={creating} className="flex-1">
                  צרי קבוצה
                </Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>
                  ביטול
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="flex min-h-[180px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-rose-200 bg-white/50 p-5 text-center transition-all hover:-translate-y-1.5 hover:border-rose-300 hover:bg-white"
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-rose-100 to-violet-100 text-2xl shadow-soft">
              ＋
            </span>
            <span className="mt-3 font-black">פתיחת קבוצה חדשה</span>
            <span className="text-sm text-ink/55">לאירוע הבא שלך</span>
          </button>
        )}
      </div>
    </div>
  );
}
