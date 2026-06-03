"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { appPath } from "@/lib/app-config";
import { friendlyError } from "@/lib/utils";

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
      if (typeof user.getIdToken !== "function") {
        throw new Error("אי אפשר לאמת משתמש כרגע. נסי להתנתק ולהתחבר מחדש.");
      }
      const token = await user.getIdToken();
      const res = await fetch(appPath("/api/invitations/send"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ groupId, emails }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "שליחת ההזמנות נכשלה");
      setMessage(data.message);
      if (data.links) setLinks(data.links);
      setEmails("");
    } catch (err) {
      console.error("send invitations failed", err);
      setMessage(friendlyError(err, "לא הצלחנו לשלוח את ההזמנות כרגע. נסי שוב בעוד רגע 🙏"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
      <div className="glass-strong animate-fade-up w-full max-w-lg rounded-3xl p-6 shadow-glow">
        <h3 className="mb-1 flex items-center gap-2 text-lg font-black">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-soft">
            💌
          </span>
          הזמיני את הנבחרת
        </h3>
        <p className="mb-3 text-sm text-ink/60">
          הדביקי רשימת אימיילים (מופרדים בפסיק, נקודה-פסיק או שורה חדשה)
        </p>
        <textarea
          className="mb-4 h-32 w-full rounded-2xl border border-rose-100 bg-white p-3 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
          placeholder="email1@example.com, email2@example.com"
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          dir="ltr"
        />
        {message && (
          <p
            className={`mb-2 rounded-xl px-3 py-2 text-sm font-medium ${
              links.length ? "bg-green-50 text-green-700" : "bg-rose-50 text-ink/70"
            }`}
          >
            {message}
          </p>
        )}
        {links.length > 0 && (
          <div
            className="mb-4 max-h-32 overflow-y-auto rounded-2xl bg-white/70 p-3 text-xs shadow-soft"
            dir="ltr"
          >
            {links.map((l, i) => (
              <div key={i} className="break-all text-rose-600">
                {l}
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            סגור
          </Button>
          <Button onClick={handleSend} loading={loading}>
            שלחי הזמנות
          </Button>
        </div>
      </div>
    </div>
  );
}
