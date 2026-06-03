import {
  collection,
  doc,
  addDoc,
  getDocs,
  deleteDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseDb, getFirebaseAuth } from "@/lib/firebase/client";
import { appPath } from "@/lib/app-config";
import type { Dress, Rating, Comment, ReactionType } from "@/types";

async function uploadToCloudinary(file: File, groupId: string): Promise<string> {
  const devNoAuth = process.env.NEXT_PUBLIC_DEV_NO_AUTH === "true";
  const user = getFirebaseAuth().currentUser;

  let token: string;
  if (user) {
    token = await user.getIdToken();
  } else if (devNoAuth) {
    token = "dev-no-auth-token";
  } else {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", `dress-coordination/groups/${groupId}`);

  const response = await fetch(appPath("/api/upload"), {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || "Upload failed");
  }

  const data = await response.json();
  return data.url as string;
}

export async function uploadDress(
  groupId: string,
  userId: string,
  userName: string,
  files: File | File[],
  description?: string
): Promise<string> {
  const fileArray = Array.isArray(files) ? files : [files];
  if (fileArray.length === 0) throw new Error("לא נבחרו תמונות");

  // Firestore rejects `undefined` values, so guarantee a non-empty name even if
  // the caller's profile is missing one (e.g. an older profile doc with no name).
  const safeName = userName?.trim() || "משתמשת";

  const imageUrls = await Promise.all(
    fileArray.map((file) => uploadToCloudinary(file, groupId))
  );

  const db = getFirebaseDb();
  const dressRef = await addDoc(collection(db, "groups", groupId, "dresses"), {
    imageUrls,
    imageUrl: imageUrls[0],
    description: description || "",
    uploadedBy: userId,
    uploadedByName: safeName,
    averageScore: 0,
    voterCount: 0,
    createdAt: serverTimestamp(),
  });

  return dressRef.id;
}

export function subscribeDresses(
  groupId: string,
  callback: (dresses: Dress[]) => void
): Unsubscribe {
  const db = getFirebaseDb();
  return onSnapshot(collection(db, "groups", groupId, "dresses"), (snap) => {
    const dresses: Dress[] = snap.docs.map((d) => {
      const data = d.data();
      const imageUrls: string[] =
        Array.isArray(data.imageUrls) && data.imageUrls.length > 0
          ? data.imageUrls
          : data.imageUrl
            ? [data.imageUrl]
            : [];
      return {
        id: d.id,
        groupId,
        imageUrls,
        imageUrl: imageUrls[0] ?? data.imageUrl ?? "",
        description: data.description,
        uploadedBy: data.uploadedBy,
        uploadedByName: data.uploadedByName,
        averageScore: data.averageScore ?? 0,
        voterCount: data.voterCount ?? 0,
        createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
      };
    });
    dresses.sort((a, b) => {
      if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
    callback(dresses);
  });
}

export function subscribeDress(
  groupId: string,
  dressId: string,
  callback: (dress: Dress | null) => void
): Unsubscribe {
  const db = getFirebaseDb();
  return onSnapshot(doc(db, "groups", groupId, "dresses", dressId), (d) => {
    if (!d.exists()) {
      callback(null);
      return;
    }
    const data = d.data();
    const imageUrls: string[] =
      Array.isArray(data.imageUrls) && data.imageUrls.length > 0
        ? data.imageUrls
        : data.imageUrl
          ? [data.imageUrl]
          : [];
    callback({
      id: d.id,
      groupId,
      imageUrls,
      imageUrl: imageUrls[0] ?? data.imageUrl ?? "",
      description: data.description,
      uploadedBy: data.uploadedBy,
      uploadedByName: data.uploadedByName,
      averageScore: data.averageScore ?? 0,
      voterCount: data.voterCount ?? 0,
      createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
    });
  });
}

export function getTopN(dresses: Dress[], n: number): Dress[] {
  return [...dresses]
    .sort((a, b) => {
      if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .slice(0, n);
}

export async function deleteDress(
  groupId: string,
  dressId: string,
  _imageUrl: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "groups", groupId, "dresses", dressId));
}

export async function setRating(
  groupId: string,
  dressId: string,
  userId: string,
  stars: number
): Promise<void> {
  const db = getFirebaseDb();
  await setDoc(
    doc(db, "groups", groupId, "dresses", dressId, "ratings", userId),
    { stars, updatedAt: serverTimestamp() },
    { merge: true }
  );
  await recalculateDressScore(groupId, dressId);
}

async function recalculateDressScore(groupId: string, dressId: string): Promise<void> {
  const db = getFirebaseDb();
  const ratingsSnap = await getDocs(
    collection(db, "groups", groupId, "dresses", dressId, "ratings")
  );
  const stars = ratingsSnap.docs.map((d) => d.data().stars as number);
  const voterCount = stars.length;
  const averageScore =
    voterCount > 0 ? stars.reduce((a, b) => a + b, 0) / voterCount : 0;

  await updateDoc(doc(db, "groups", groupId, "dresses", dressId), {
    averageScore,
    voterCount,
  });
}

export function subscribeRatings(
  groupId: string,
  dressId: string,
  callback: (ratings: Rating[]) => void
): Unsubscribe {
  const db = getFirebaseDb();
  return onSnapshot(
    collection(db, "groups", groupId, "dresses", dressId, "ratings"),
    (snap) => {
      const ratings = snap.docs.map((d) => ({
        userId: d.id,
        stars: d.data().stars,
        updatedAt: (d.data().updatedAt as Timestamp)?.toDate() ?? new Date(),
      }));
      callback(ratings);
    }
  );
}

export function subscribeComments(
  groupId: string,
  dressId: string,
  callback: (comments: Comment[]) => void
): Unsubscribe {
  const db = getFirebaseDb();
  return onSnapshot(
    collection(db, "groups", groupId, "dresses", dressId, "comments"),
    (snap) => {
      const comments: Comment[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            dressId,
            userId: data.userId,
            userName: data.userName,
            userStars: data.userStars,
            text: data.text,
            createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
          };
        })
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      callback(comments);
    }
  );
}

export async function addComment(
  groupId: string,
  dressId: string,
  userId: string,
  userName: string,
  userStars: number,
  text: string
): Promise<void> {
  const db = getFirebaseDb();
  // One review per user: the comment doc id is the user id (upsert).
  await setDoc(
    doc(db, "groups", groupId, "dresses", dressId, "comments", userId),
    {
      userId,
      userName,
      userStars,
      text,
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteComment(
  groupId: string,
  dressId: string,
  commentId: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "groups", groupId, "dresses", dressId, "comments", commentId));
}

export async function removeRating(
  groupId: string,
  dressId: string,
  userId: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "groups", groupId, "dresses", dressId, "ratings", userId));
  await recalculateDressScore(groupId, dressId);
}

export async function updateComment(
  groupId: string,
  dressId: string,
  commentId: string,
  text: string,
  userStars?: number
): Promise<void> {
  const db = getFirebaseDb();
  const payload: Record<string, unknown> = { text, updatedAt: serverTimestamp() };
  if (typeof userStars === "number") payload.userStars = userStars;
  await updateDoc(
    doc(db, "groups", groupId, "dresses", dressId, "comments", commentId),
    payload
  );
}

export function subscribeReactions(
  groupId: string,
  dressId: string,
  commentId: string,
  callback: (reactions: { emojiType: ReactionType; userId: string }[]) => void
): Unsubscribe {
  const db = getFirebaseDb();
  return onSnapshot(
    collection(
      db,
      "groups",
      groupId,
      "dresses",
      dressId,
      "comments",
      commentId,
      "reactions"
    ),
    (snap) => {
      callback(
        snap.docs.map((d) => ({
          emojiType: d.data().emojiType as ReactionType,
          userId: d.data().userId,
        }))
      );
    }
  );
}

export async function toggleReaction(
  groupId: string,
  dressId: string,
  commentId: string,
  userId: string,
  emojiType: ReactionType
): Promise<void> {
  const db = getFirebaseDb();
  const reactionId = `${userId}_${emojiType}`;
  const reactionRef = doc(
    db,
    "groups",
    groupId,
    "dresses",
    dressId,
    "comments",
    commentId,
    "reactions",
    reactionId
  );
  const { getDoc: getDocFn } = await import("firebase/firestore");
  const existing = await getDocFn(reactionRef);
  if (existing.exists()) {
    await deleteDoc(reactionRef);
  } else {
    await setDoc(reactionRef, { userId, emojiType });
  }
}

export async function getUserRating(
  groupId: string,
  dressId: string,
  userId: string
): Promise<number | null> {
  const { getDoc: getDocFn } = await import("firebase/firestore");
  const db = getFirebaseDb();
  const snap = await getDocFn(
    doc(db, "groups", groupId, "dresses", dressId, "ratings", userId)
  );
  return snap.exists() ? (snap.data().stars as number) : null;
}
