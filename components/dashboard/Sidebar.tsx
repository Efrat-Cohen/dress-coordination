"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EVENT_TYPE_LABELS, type EventType, type Group } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { logout } from "@/lib/auth-helpers";
import { useRouter } from "next/navigation";
import { createGroup } from "@/lib/groups";
import { InviteModal } from "@/components/dashboard/InviteModal";

interface SidebarProps {
  groups: Group[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string) => void;
  onGroupsChange: () => void;
}

export function Sidebar({
  groups,
  selectedGroupId,
  onSelectGroup,
  onGroupsChange,
}: SidebarProps) {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [eventType, setEventType] = useState<EventType>("wedding");
  const [creating, setCreating] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  async function handleCreateGroup() {
    if (!user || !groupName.trim()) return;
    setCreating(true);
    try {
      const id = await createGroup(user.uid, groupName.trim(), eventType);
      onGroupsChange();
      onSelectGroup(id);
      setShowNewGroup(false);
      setGroupName("");
    } finally {
      setCreating(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <aside className="flex h-full w-64 flex-col border-l border-rose-100 bg-rose-50/50 p-4">
      <div className="mb-6">
        <h1 className="text-lg font-bold text-rose-700">בחירת שמלה</h1>
        {profile && (
          <p className="mt-1 truncate text-sm text-gray-600">{profile.name}</p>
        )}
      </div>

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">הקבוצות שלי</h2>
        <button
          onClick={() => setShowNewGroup(!showNewGroup)}
          className="text-xs text-rose-600 hover:underline"
        >
          + חדש
        </button>
      </div>

      {showNewGroup && (
        <div className="mb-4 space-y-2 rounded-lg border border-rose-200 bg-white p-3">
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            placeholder="שם הקבוצה"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
          <select
            className="w-full rounded border px-2 py-1 text-sm"
            value={eventType}
            onChange={(e) => setEventType(e.target.value as EventType)}
          >
            {Object.entries(EVENT_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Button onClick={handleCreateGroup} loading={creating} className="w-full text-xs py-1">
            צור קבוצה
          </Button>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {groups.length === 0 ? (
          <p className="text-sm text-gray-500">אין קבוצות עדיין</p>
        ) : (
          groups.map((g) => (
            <button
              key={g.id}
              onClick={() => onSelectGroup(g.id)}
              className={`w-full rounded-lg px-3 py-2 text-right text-sm transition-colors ${
                selectedGroupId === g.id
                  ? "bg-rose-600 text-white"
                  : "hover:bg-rose-100 text-gray-800"
              }`}
            >
              <div className="font-medium">{g.groupName}</div>
              <div className="text-xs opacity-75">
                {EVENT_TYPE_LABELS[g.eventType]}
              </div>
            </button>
          ))
        )}
      </nav>

      {selectedGroupId && (
        <Button
          variant="secondary"
          className="mb-2 w-full text-xs"
          onClick={() => setShowInvite(true)}
        >
          הזמן חברים
        </Button>
      )}

      <Button variant="ghost" onClick={handleLogout} className="w-full text-xs">
        התנתקות
      </Button>

      {showInvite && selectedGroupId && (
        <InviteModal
          groupId={selectedGroupId}
          onClose={() => setShowInvite(false)}
        />
      )}
    </aside>
  );
}
