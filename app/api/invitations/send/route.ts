import { NextRequest, NextResponse } from "next/server";
import { appPath } from "@/lib/app-config";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { parseEmailList } from "@/lib/utils";
import { getEmailProvider, buildInvitationEmail } from "@/lib/email";
import { Timestamp } from "firebase-admin/firestore";

function generateToken(): string {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(req: NextRequest) {
  try {
    const devNoAuth = process.env.NEXT_PUBLIC_DEV_NO_AUTH === "true";
    const authHeader = req.headers.get("Authorization");
    let userId: string;
    if (devNoAuth && (!authHeader || authHeader === "Bearer dev-no-auth-token")) {
      userId = "dev-user";
    } else {
      if (!authHeader?.startsWith("Bearer ")) {
        return NextResponse.json({ error: "לא מורשה" }, { status: 401 });
      }
      const idToken = authHeader.split("Bearer ")[1];
      const adminAuth = getAdminAuth();
      const decoded = await adminAuth.verifyIdToken(idToken);
      userId = decoded.uid;
    }

    const { groupId, emails: emailsRaw } = await req.json();
    if (!groupId || !emailsRaw) {
      return NextResponse.json({ error: "חסרים פרמטרים" }, { status: 400 });
    }

    const db = getAdminDb();
    const memberSnap = await db
      .collection("groups")
      .doc(groupId)
      .collection("members")
      .doc(userId)
      .get();

    if (!memberSnap.exists || memberSnap.data()?.role !== "admin") {
      return NextResponse.json({ error: "רק מנהל יכול לשלוח הזמנות" }, { status: 403 });
    }

    const groupSnap = await db.collection("groups").doc(groupId).get();
    const groupName = groupSnap.data()?.groupName || "קבוצה";

    const emails = parseEmailList(emailsRaw);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const emailProvider = getEmailProvider();
    const links: string[] = [];
    let sent = 0;

    for (const email of emails) {
      const token = generateToken();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await db.collection("invitations").doc(token).set({
        groupId,
        email,
        expiresAt: Timestamp.fromDate(expiresAt),
        used: false,
        createdBy: userId,
        createdAt: Timestamp.now(),
      });

      const inviteUrl = `${appUrl}${appPath(`/invite/${token}`)}`;
      links.push(`${email}: ${inviteUrl}`);

      const result = await emailProvider.send(
        buildInvitationEmail({ to: email, inviteUrl, groupName })
      );
      if (result.delivered) sent++;
      else if (result.error) console.error(`[INVITE] ${email}: ${result.error}`);
    }

    // "Real send" only when an actual delivering provider is active.
    const deliveringProvider = emailProvider.name !== "console";
    const message = deliveringProvider
      ? `נשלחו ${sent} הזמנות מתוך ${emails.length}`
      : `נוצרו ${emails.length} הזמנות (שליחת מייל לא מוגדרת — קישורים למטה)`;

    return NextResponse.json({ message, links });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "שגיאת שרת" },
      { status: 500 }
    );
  }
}
