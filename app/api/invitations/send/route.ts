import { NextRequest, NextResponse } from "next/server";
import { appPath } from "@/lib/app-config";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { parseEmailList } from "@/lib/utils";
import { Timestamp } from "firebase-admin/firestore";

function generateToken(): string {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sendEmail(to: string, inviteUrl: string, groupName: string) {
  const apiKey = process.env.SENDGRID_API_KEY;
  const from = process.env.SENDGRID_FROM_EMAIL;

  if (!apiKey || !from) {
    console.log(`[INVITE] To: ${to} | URL: ${inviteUrl}`);
    return false;
  }

  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from, name: "בחירת שמלה" },
      subject: `הזמנה לקבוצה: ${groupName}`,
      content: [
        {
          type: "text/html",
          value: `
            <div dir="rtl" style="font-family: sans-serif;">
              <h2>הוזמנת להצטרף לקבוצה "${groupName}"</h2>
              <p>לחצי על הקישור להצטרפות:</p>
              <a href="${inviteUrl}">${inviteUrl}</a>
              <p style="color: gray; font-size: 12px;">הקישור תקף ל-7 ימים ולשימוש חד-פעמי.</p>
            </div>
          `,
        },
      ],
    }),
  });

  return res.ok;
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "לא מורשה" }, { status: 401 });
    }

    const idToken = authHeader.split("Bearer ")[1];
    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifyIdToken(idToken);
    const userId = decoded.uid;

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

      const emailed = await sendEmail(email, inviteUrl, groupName);
      if (emailed) sent++;
    }

    const usedSendGrid = Boolean(process.env.SENDGRID_API_KEY);
    const message = usedSendGrid
      ? `נשלחו ${sent} הזמנות מתוך ${emails.length}`
      : `נוצרו ${emails.length} הזמנות (SendGrid לא מוגדר — קישורים למטה)`;

    return NextResponse.json({ message, links });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "שגיאת שרת" },
      { status: 500 }
    );
  }
}
