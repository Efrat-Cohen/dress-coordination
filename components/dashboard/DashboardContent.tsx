"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { GroupSelectScreen } from "@/components/dashboard/GroupSelectScreen";
import { GroupHome } from "@/components/dashboard/GroupHome";
import { AllDressesScreen } from "@/components/dashboard/AllDressesScreen";
import { DressModal } from "@/components/dashboard/DressModal";
import { getUserGroups } from "@/lib/groups";
import type { Dress, Group } from "@/types";

type View = "groups" | "home" | "all";

export function DashboardContent() {
  const { user, loading, firebaseReady } = useAuth();
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [view, setView] = useState<View>("groups");
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedDress, setSelectedDress] = useState<Dress | null>(null);

  const loadGroups = useCallback(async () => {
    if (!user) return [] as Group[];
    const g = await getUserGroups(user.uid);
    setGroups(g);
    return g;
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  function handleSelectGroup(group: Group) {
    setSelectedGroup(group);
    setView("home");
  }

  function handleBackToGroups() {
    setSelectedGroup(null);
    setSelectedDress(null);
    setView("groups");
  }

  async function handleGroupDeleted() {
    await loadGroups();
    handleBackToGroups();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-rose-600">
        <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-rose-200 border-t-rose-600" />
        <p className="font-bold">טוען את הקבוצות שלך...</p>
      </div>
    );
  }

  if (!firebaseReady) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center">
        <div className="glass max-w-md rounded-3xl p-8 shadow-soft">
          <h2 className="mb-2 text-xl font-black text-rose-700">Firebase לא מוגדר</h2>
          <p className="text-ink/60">
            העתיקי את <code dir="ltr">.env.local.example</code> ל-<code dir="ltr">.env.local</code>{" "}
            ומלאי את מפתחות Firebase
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen">
      {view === "groups" && (
        <GroupSelectScreen
          groups={groups}
          onSelectGroup={handleSelectGroup}
          onGroupsChange={loadGroups}
        />
      )}

      {view === "home" && selectedGroup && (
        <GroupHome
          group={selectedGroup}
          onBack={handleBackToGroups}
          onViewAll={() => setView("all")}
          onSelectDress={setSelectedDress}
          onGroupDeleted={handleGroupDeleted}
        />
      )}

      {view === "all" && selectedGroup && (
        <AllDressesScreen
          group={selectedGroup}
          onBack={() => setView("home")}
          onSelectDress={setSelectedDress}
        />
      )}

      {selectedDress && (
        <DressModal
          dress={selectedDress}
          onClose={() => setSelectedDress(null)}
        />
      )}
    </div>
  );
}
