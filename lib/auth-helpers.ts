import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase/client";
import type { AuthMethod, UserProfile } from "@/types";

const googleProvider = new GoogleAuthProvider();

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const auth = getFirebaseAuth();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  // Store the name on the Firebase Auth user too, so it is available directly
  // on `user.displayName` even before/independently of the Firestore profile read.
  await updateProfile(cred.user, { displayName: name });
  await saveUserProfile(cred.user.uid, { name, email, authMethod: "email" });
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function loginWithGoogle(): Promise<User> {
  const auth = getFirebaseAuth();
  const cred = await signInWithPopup(auth, googleProvider);
  const name = cred.user.displayName || cred.user.email?.split("@")[0] || "משתמש";
  const email = cred.user.email || "";
  await saveUserProfile(cred.user.uid, { name, email, authMethod: "google" });
  return cred.user;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(getFirebaseAuth(), email);
}

export async function logout(): Promise<void> {
  await signOut(getFirebaseAuth());
}

export async function saveUserProfile(
  uid: string,
  profile: UserProfile
): Promise<void> {
  const db = getFirebaseDb();
  const ref = doc(db, "users", uid);
  const existing = await getDoc(ref);
  if (!existing.exists()) {
    await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
  } else {
    await setDoc(ref, profile, { merge: true });
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}
