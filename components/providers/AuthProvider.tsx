"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { getUserProfile } from "@/lib/auth-helpers";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import type { UserProfile } from "@/types";

// Build a profile from the Firebase Auth user alone. Used as a fallback when the
// Firestore profile read is unavailable (e.g. a race right after sign-up, or a
// slow/failed read) so the user's registered name is still used in the UI.
function profileFromUser(user: User): UserProfile {
  return {
    name: user.displayName || user.email?.split("@")[0] || "משתמשת",
    email: user.email || "",
    authMethod: user.providerData[0]?.providerId === "google.com" ? "google" : "email",
  };
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  firebaseReady: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  loading: true,
  firebaseReady: false,
});

// Dev-only: skip login by injecting a mock user.
// Enable by setting NEXT_PUBLIC_DEV_NO_AUTH=true in .env.local.
export const DEV_NO_AUTH = process.env.NEXT_PUBLIC_DEV_NO_AUTH === "true";

const MOCK_USER = {
  uid: "dev-user",
  email: "dev@local.test",
  displayName: "מצב פיתוח",
  emailVerified: true,
  isAnonymous: false,
  photoURL: null,
  phoneNumber: null,
  providerId: "dev",
  getIdToken: async () => "dev-no-auth-token",
} as unknown as User;

const MOCK_PROFILE: UserProfile = {
  name: "מצב פיתוח",
  email: "dev@local.test",
  authMethod: "email",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(DEV_NO_AUTH ? MOCK_USER : null);
  const [profile, setProfile] = useState<UserProfile | null>(
    DEV_NO_AUTH ? MOCK_PROFILE : null
  );
  const [loading, setLoading] = useState(!DEV_NO_AUTH);
  const firebaseReady = DEV_NO_AUTH || isFirebaseConfigured();

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      // A real signed-in user always wins, even when dev no-auth is on, so that
      // logging in with real credentials shows the real name instead of the mock.
      if (firebaseUser) {
        setUser(firebaseUser);
        // Show the registered name immediately from the auth user, then refine
        // with the richer Firestore profile once it loads.
        const fallback = profileFromUser(firebaseUser);
        setProfile(fallback);
        try {
          const p = await getUserProfile(firebaseUser.uid);
          // Merge over the fallback and never let `name` come back empty —
          // a profile doc missing `name` must not blank out the display name.
          if (p) setProfile({ ...fallback, ...p, name: p.name?.trim() || fallback.name });
        } catch {
          // Keep the auth-derived fallback profile.
        }
      } else if (DEV_NO_AUTH) {
        // No real user: fall back to the dev mock so the app stays usable.
        setUser(MOCK_USER);
        setProfile(MOCK_PROFILE);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, firebaseReady }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
