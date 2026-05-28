"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { MainPanel } from "@/components/dashboard/MainPanel";
import { DetailDrawer } from "@/components/dashboard/DetailDrawer";
import { getUserGroups } from "@/lib/groups";
import type { Dress, Group } from "@/types";

export function DashboardContent() {
  const { user, loading, firebaseReady } = useAuth();
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedDress, setSelectedDress] = useState<Dress | null>(null);

  const loadGroups = useCallback(async () => {
    if (!user) return;
    const g = await getUserGroups(user.uid);
    setGroups(g);
    if (g.length > 0 && !selectedGroupId) {
      setSelectedGroupId(g[0].id);
    }
  }, [user, selectedGroupId]);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    setSelectedDress(null);
  }, [selectedGroupId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-rose-600">
        טוען...
      </div>
    );
  }

  if (!firebaseReady) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center">
        <div>
          <h2 className="mb-2 text-xl font-bold text-rose-700">Firebase לא מוגדר</h2>
          <p className="text-gray-600">
            העתיקי את <code dir="ltr">.env.local.example</code> ל-<code dir="ltr">.env.local</code>{" "}
            ומלאי את מפתחות Firebase
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <DetailDrawer
        dress={selectedDress}
        onClose={() => setSelectedDress(null)}
        onDeleted={() => setSelectedDress(null)}
      />
      <MainPanel
        groupId={selectedGroupId}
        selectedDressId={selectedDress?.id || null}
        onSelectDress={setSelectedDress}
      />
      <Sidebar
        groups={groups}
        selectedGroupId={selectedGroupId}
        onSelectGroup={setSelectedGroupId}
        onGroupsChange={loadGroups}
      />
    </div>
  );
}
