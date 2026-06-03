import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { Group, GroupMember, MemberRole } from "@/types";

export async function createGroup(
  userId: string,
  groupName: string
): Promise<string> {
  const db = getFirebaseDb();
  const groupRef = await addDoc(collection(db, "groups"), {
    groupName,
    createdBy: userId,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, "groups", groupRef.id, "members", userId), {
    role: "admin" as MemberRole,
    joinedAt: serverTimestamp(),
  });

  await addGroupToUserIndex(userId, groupRef.id);

  return groupRef.id;
}

/**
 * Maintains a `groupIds` cache on the user document so we can look up a user's
 * groups in one read + parallel fetches, instead of scanning every group in the
 * database. Failures are swallowed because this is an optimization cache, not a
 * source of truth (the membership sub-doc remains authoritative).
 */
async function addGroupToUserIndex(userId: string, groupId: string): Promise<void> {
  try {
    const db = getFirebaseDb();
    await setDoc(
      doc(db, "users", userId),
      { groupIds: arrayUnion(groupId) },
      { merge: true }
    );
  } catch {
    // Ignore: the slow-path fallback in getUserGroups will rebuild the cache.
  }
}

async function removeGroupFromUserIndex(userId: string, groupId: string): Promise<void> {
  try {
    const db = getFirebaseDb();
    await setDoc(
      doc(db, "users", userId),
      { groupIds: arrayRemove(groupId) },
      { merge: true }
    );
  } catch {
    // Ignore: index maintenance is best-effort.
  }
}

export async function getGroup(groupId: string): Promise<Group | null> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "groups", groupId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    id: snap.id,
    groupName: data.groupName,
    createdBy: data.createdBy,
    createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
  };
}

export async function getUserGroups(userId: string): Promise<Group[]> {
  const db = getFirebaseDb();

  // Fast path: read the user's cached group ids and fetch only those groups,
  // in parallel. This is O(groups the user belongs to) instead of O(all groups
  // in the database).
  const userSnap = await getDoc(doc(db, "users", userId));
  let groupIds: string[] | undefined = userSnap.exists()
    ? (userSnap.data().groupIds as string[] | undefined)
    : undefined;

  // Slow path / one-time migration: legacy users have no cached `groupIds`.
  // Scan once, then persist the cache so subsequent loads use the fast path.
  if (!Array.isArray(groupIds)) {
    groupIds = await scanUserGroupIds(userId);
    if (userSnap.exists()) {
      try {
        await setDoc(doc(db, "users", userId), { groupIds }, { merge: true });
      } catch {
        // Ignore: cache write is best-effort; the scan above still returns results.
      }
    }
  }

  const groups = await Promise.all(groupIds.map((id) => getGroup(id)));

  return groups
    .filter((g): g is Group => g !== null)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/** Legacy fallback: find a user's groups by scanning all groups once. */
async function scanUserGroupIds(userId: string): Promise<string[]> {
  const db = getFirebaseDb();
  const groupsSnap = await getDocs(collection(db, "groups"));
  const memberChecks = await Promise.all(
    groupsSnap.docs.map(async (groupDoc) => {
      const memberSnap = await getDoc(
        doc(db, "groups", groupDoc.id, "members", userId)
      );
      return memberSnap.exists() ? groupDoc.id : null;
    })
  );
  return memberChecks.filter((id): id is string => id !== null);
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

  await addGroupToUserIndex(userId, groupId);
}

export async function isGroupAdmin(groupId: string, userId: string): Promise<boolean> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "groups", groupId, "members", userId));
  return snap.exists() && snap.data().role === "admin";
}

export async function deleteGroup(groupId: string, requesterId: string): Promise<void> {
  const db = getFirebaseDb();
  const canDelete = await isGroupAdmin(groupId, requesterId);
  if (!canDelete) {
    throw new Error("רק מנהלת קבוצה יכולה למחוק קבוצה");
  }

  const membersSnap = await getDocs(collection(db, "groups", groupId, "members"));
  const memberIds = membersSnap.docs.map((memberDoc) => memberDoc.id);

  const dressesSnap = await getDocs(collection(db, "groups", groupId, "dresses"));
  for (const dressDoc of dressesSnap.docs) {
    const ratingsSnap = await getDocs(collection(db, "groups", groupId, "dresses", dressDoc.id, "ratings"));
    for (const ratingDoc of ratingsSnap.docs) {
      await deleteDoc(ratingDoc.ref);
    }

    const commentsSnap = await getDocs(
      collection(db, "groups", groupId, "dresses", dressDoc.id, "comments")
    );
    for (const commentDoc of commentsSnap.docs) {
      const reactionsSnap = await getDocs(
        collection(
          db,
          "groups",
          groupId,
          "dresses",
          dressDoc.id,
          "comments",
          commentDoc.id,
          "reactions"
        )
      );
      for (const reactionDoc of reactionsSnap.docs) {
        await deleteDoc(reactionDoc.ref);
      }
      await deleteDoc(commentDoc.ref);
    }

    await deleteDoc(dressDoc.ref);
  }

  for (const memberDoc of membersSnap.docs) {
    await deleteDoc(memberDoc.ref);
  }

  const invitationsSnap = await getDocs(
    query(collection(db, "invitations"), where("groupId", "==", groupId))
  );
  for (const invitationDoc of invitationsSnap.docs) {
    await deleteDoc(invitationDoc.ref);
  }

  await deleteDoc(doc(db, "groups", groupId));
  await Promise.all(memberIds.map((memberId) => removeGroupFromUserIndex(memberId, groupId)));
}
