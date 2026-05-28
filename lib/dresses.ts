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
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/client";
import type { Dress, Rating, Comment, ReactionType } from "@/types";

export async function uploadDress(
  groupId: string,
  userId: string,
  userName: string,
  file: File,
  description?: string
): Promise<string> {
  const storage = getFirebaseStorage();
  const fileName = `${Date.now()}_${file.name}`;
  const storageRef = ref(storage, `groups/${groupId}/dresses/${fileName}`);
  await uploadBytes(storageRef, file);
  const imageUrl = await getDownloadURL(storageRef);

  const db = getFirebaseDb();
  const dressRef = await addDoc(collection(db, "groups", groupId, "dresses"), {
    imageUrl,
    description: description || "",
    uploadedBy: userId,
    uploadedByName: userName,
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
      return {
        id: d.id,
        groupId,
        imageUrl: data.imageUrl,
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

export function getTop5(dresses: Dress[]): Dress[] {
  return [...dresses].sort((a, b) => {
    if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
    return b.createdAt.getTime() - a.createdAt.getTime();
  }).slice(0, 5);
}

export async function deleteDress(
  groupId: string,
  dressId: string,
  imageUrl: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "groups", groupId, "dresses", dressId));

  try {
    const storage = getFirebaseStorage();
    const path = decodeURIComponent(
      imageUrl.split("/o/")[1]?.split("?")[0] || ""
    );
    if (path) {
      await deleteObject(ref(storage, path));
    }
  } catch {
    // Storage cleanup is best-effort
  }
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
  await addDoc(collection(db, "groups", groupId, "dresses", dressId, "comments"), {
    userId,
    userName,
    userStars,
    text,
    createdAt: serverTimestamp(),
  });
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
