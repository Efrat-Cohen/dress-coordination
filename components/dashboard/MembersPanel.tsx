"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { InviteModal } from "@/components/dashboard/InviteModal";
import { getGroupMembers } from "@/lib/groups";
import type { GroupMember } from "@/types";

interface MembersPanelProps {
  groupId: string;
}

export function MembersPanel({ groupId }: MembersPanelProps) {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    getGroupMembers(groupId).then(setMembers);
  }, [groupId]);

  return (
    <div className="glass rounded-3xl p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-black">
          <span>👯‍♀️</span> חברות הנבחרת
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
            {members.length}
          </span>
        </h3>
      </div>

      <ul className="mb-4 space-y-2.5">
        {members.length === 0 ? (
          <li className="text-sm text-ink/45">טוען חברות...</li>
        ) : (
          members.map((m) => (
            <li key={m.userId} className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-grape-400 text-sm font-bold text-white">
                {(m.name || m.email || "?")[0]?.toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">
                  {m.name || m.email || "משתמשת"}
                </span>
                {m.email && m.name && (
                  <span className="block truncate text-xs text-ink/45" dir="ltr">
                    {m.email}
                  </span>
                )}
              </span>
              {m.role === "admin" && (
                <span className="rounded-full bg-grape-100 px-2 py-0.5 text-[0.7rem] font-bold text-grape-700">
                  מנהלת
                </span>
              )}
            </li>
          ))
        )}
      </ul>

      <Button variant="secondary" className="w-full" onClick={() => setShowInvite(true)}>
        הזמיני חברות נוספות 💌
      </Button>

      {showInvite && (
        <InviteModal groupId={groupId} onClose={() => setShowInvite(false)} />
      )}
    </div>
  );
}
