import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { EventType, Group, GroupMember, MemberRole } from "@/types";

export async function createGroup(
  userId: string,
  groupName: string,
  eventType: EventType
): Promise<string> {
  const db = getFirebaseDb();
  const groupRef = await addDoc(collection(db, "groups"), {
    groupName,
    eventType,
    createdBy: userId,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, "groups", groupRef.id, "members", userId), {
    role: "admin" as MemberRole,
    joinedAt: serverTimestamp(),
  });

  return groupRef.id;
}

export async function getGroup(groupId: string): Promise<Group | null> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "groups", groupId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    id: snap.id,
    groupName: data.groupName,
    eventType: data.eventType,
    createdBy: data.createdBy,
    createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
  };
}

export async function getUserGroups(userId: string): Promise<Group[]> {
  const db = getFirebaseDb();
  const groupsSnap = await getDocs(collection(db, "groups"));
  const groups: Group[] = [];

  for (const groupDoc of groupsSnap.docs) {
    const memberSnap = await getDoc(
      doc(db, "groups", groupDoc.id, "members", userId)
    );
    if (memberSnap.exists()) {
      const data = groupDoc.data();
      groups.push({
        id: groupDoc.id,
        groupName: data.groupName,
        eventType: data.eventType,
        createdBy: data.createdBy,
        createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
      });
    }
  }

  return groups.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getGroupMembers(groupId: string): Promise<GroupMember[]> {
  const db = getFirebaseDb();
  const membersSnap = await getDocs(collection(db, "groups", groupId, "members"));
  const members: GroupMember[] = [];

  for (const memberDoc of membersSnap.docs) {
    const data = memberDoc.data();
    const userSnap = await getDoc(doc(db, "users", memberDoc.id));
    const userData = userSnap.exists() ? userSnap.data() : {};
    members.push({
      userId: memberDoc.id,
      role: data.role,
      joinedAt: (data.joinedAt as Timestamp)?.toDate() ?? new Date(),
      name: userData.name as string | undefined,
      email: userData.email as string | undefined,
    });
  }

  return members;
}

export async function addMemberToGroup(
  groupId: string,
  userId: string,
  role: MemberRole = "member"
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(doc(db, "groups", groupId, "members", userId), {
    role,
    joinedAt: serverTimestamp(),
  });
}

export async function isGroupAdmin(groupId: string, userId: string): Promise<boolean> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "groups", groupId, "members", userId));
  return snap.exists() && snap.data().role === "admin";
}
