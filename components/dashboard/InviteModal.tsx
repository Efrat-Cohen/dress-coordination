"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";

interface InviteModalProps {
  groupId: string;
  onClose: () => void;
}

export function InviteModal({ groupId, onClose }: InviteModalProps) {
  const { user } = useAuth();
  const [emails, setEmails] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [links, setLinks] = useState<string[]>([]);

  async function handleSend() {
    if (!user) return;
    setLoading(true);
    setMessage("");
    setLinks([]);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/invitations/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ groupId, emails }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "שגיאה בשליחה");
      setMessage(data.message);
      if (data.links) setLinks(data.links);
      setEmails("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "שגיאה");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h3 className="mb-4 text-lg font-bold text-rose-700">הזמנת חברים</h3>
        <p className="mb-2 text-sm text-gray-600">
          הדביקי רשימת אימיילים (מופרדים בפסיק, נקודה-פסיק או שורה חדשה)
        </p>
        <textarea
          className="mb-4 h-32 w-full rounded-lg border border-gray-300 p-3 text-sm"
          placeholder="email1@example.com, email2@example.com"
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          dir="ltr"
        />
        {message && (
          <p className={`mb-2 text-sm ${links.length ? "text-green-600" : "text-gray-700"}`}>
            {message}
          </p>
        )}
        {links.length > 0 && (
          <div className="mb-4 max-h-32 overflow-y-auto rounded bg-gray-50 p-2 text-xs" dir="ltr">
            {links.map((l, i) => (
              <div key={i} className="break-all text-rose-600">
                {l}
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={onClose}>
            סגור
          </Button>
          <Button onClick={handleSend} loading={loading}>
            שלח הזמנות
          </Button>
        </div>
      </div>
    </div>
  );
}
