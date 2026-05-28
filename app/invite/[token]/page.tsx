"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { redeemInvitation, getInvitation } from "@/lib/invitations";
import { Button } from "@/components/ui/Button";

export default function InvitePage() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();
  const { user, loading } = useAuth();
  const [status, setStatus] = useState<"loading" | "need_auth" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function process() {
      const invitation = await getInvitation(token);
      if (!invitation) {
        setStatus("error");
        setMessage("ההזמנה לא נמצאה");
        return;
      }
      if (invitation.used) {
        setStatus("error");
        setMessage("ההזמנה כבר נוצלה");
        return;
      }
      if (new Date() > invitation.expiresAt) {
        setStatus("error");
        setMessage("תוקף ההזמנה פג (7 ימים)");
        return;
      }

      if (loading) return;

      if (!user) {
        setStatus("need_auth");
        sessionStorage.setItem("pendingInviteToken", token);
        return;
      }

      const result = await redeemInvitation(token, user.uid, user.email || "");
      if (result.success) {
        setStatus("success");
        setMessage("הצטרפת לקבוצה בהצלחה!");
        sessionStorage.removeItem("pendingInviteToken");
        setTimeout(() => router.push("/dashboard"), 2000);
      } else {
        setStatus("error");
        setMessage(result.error || "שגיאה");
      }
    }

    process();
  }, [token, user, loading, router]);

  useEffect(() => {
    if (!loading && user) {
      const pending = sessionStorage.getItem("pendingInviteToken");
      if (pending === token) {
        redeemInvitation(token, user.uid, user.email || "").then((result) => {
          if (result.success) {
            setStatus("success");
            setMessage("הצטרפת לקבוצה בהצלחה!");
            sessionStorage.removeItem("pendingInviteToken");
            setTimeout(() => router.push("/dashboard"), 2000);
          }
        });
      }
    }
  }, [user, loading, token, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-rose-50/30 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        <h1 className="mb-4 text-2xl font-bold text-rose-700">הזמנה לקבוצה</h1>
        {status === "loading" && <p className="text-gray-600">מעבד הזמנה...</p>}
        {status === "need_auth" && (
          <>
            <p className="mb-4 text-gray-600">יש להתחבר או להירשם כדי להצטרף לקבוצה</p>
            <div className="flex justify-center gap-4">
              <Link href="/login">
                <Button>התחברות</Button>
              </Link>
              <Link href="/register">
                <Button variant="secondary">הרשמה</Button>
              </Link>
            </div>
          </>
        )}
        {status === "success" && <p className="text-green-600">{message}</p>}
        {status === "error" && <p className="text-red-600">{message}</p>}
      </div>
    </div>
  );
}
