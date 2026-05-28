import { doc, setDoc, getDoc, updateDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import { generateToken } from "@/lib/utils";
import type { Invitation } from "@/types";

const INVITE_EXPIRY_DAYS = 7;

export async function createInvitation(
  groupId: string,
  email: string,
  createdBy: string
): Promise<string> {
  const token = generateToken();
  const db = getFirebaseDb();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITE_EXPIRY_DAYS);

  await setDoc(doc(db, "invitations", token), {
    groupId,
    email: email.toLowerCase(),
    expiresAt: Timestamp.fromDate(expiresAt),
    used: false,
    createdBy,
    createdAt: serverTimestamp(),
  });

  return token;
}

export async function getInvitation(token: string): Promise<Invitation | null> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "invitations", token));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    token,
    groupId: data.groupId,
    email: data.email,
    expiresAt: (data.expiresAt as Timestamp).toDate(),
    used: data.used,
    createdBy: data.createdBy,
  };
}

export async function redeemInvitation(
  token: string,
  userId: string,
  userEmail: string
): Promise<{ success: boolean; groupId?: string; error?: string }> {
  const invitation = await getInvitation(token);
  if (!invitation) return { success: false, error: "ההזמנה לא נמצאה" };
  if (invitation.used) return { success: false, error: "ההזמנה כבר נוצלה" };
  if (new Date() > invitation.expiresAt) {
    return { success: false, error: "תוקף ההזמנה פג (7 ימים)" };
  }
  if (invitation.email !== userEmail.toLowerCase()) {
    return { success: false, error: "ההזמנה נשלחה לכתובת אימייל אחרת" };
  }

  const { addMemberToGroup } = await import("@/lib/groups");
  await addMemberToGroup(invitation.groupId, userId, "member");

  const db = getFirebaseDb();
  await updateDoc(doc(db, "invitations", token), { used: true });

  return { success: true, groupId: invitation.groupId };
}
