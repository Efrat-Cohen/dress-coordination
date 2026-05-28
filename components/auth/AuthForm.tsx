"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  loginWithEmail,
  loginWithGoogle,
  registerWithEmail,
} from "@/lib/auth-helpers";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { firebaseReady } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await registerWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === "register"
            ? "שגיאה בהרשמה"
            : "שגיאה בהתחברות"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      await loginWithGoogle();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה בהתחברות עם Google");
    } finally {
      setLoading(false);
    }
  }

  if (!firebaseReady) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-900">
        <p className="mb-2 font-semibold">Firebase לא מוגדר</p>
        <p>
          העתיקי את <code dir="ltr">.env.local.example</code> ל-<code dir="ltr">.env.local</code>,
          מלאי את מפתחות <code dir="ltr">NEXT_PUBLIC_FIREBASE_*</code>, והפעילי מחדש את שרת
          הפיתוח.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <Input
            label="שם מלא"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        <Input
          label="אימייל"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          dir="ltr"
        />
        <Input
          label="סיסמה"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          dir="ltr"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">
          {mode === "register" ? "הרשמה" : "התחברות"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-gray-500">או</span>
        </div>
      </div>

      <Button
        variant="secondary"
        onClick={handleGoogle}
        loading={loading}
        className="w-full"
        type="button"
      >
        התחברות עם Google
      </Button>

      <p className="text-center text-sm text-gray-600">
        {mode === "register" ? (
          <>
            כבר יש לך חשבון?{" "}
            <Link href="/login" className="text-rose-600 hover:underline">
              התחברות
            </Link>
          </>
        ) : (
          <>
            אין לך חשבון?{" "}
            <Link href="/register" className="text-rose-600 hover:underline">
              הרשמה
            </Link>
            {" · "}
            <Link href="/forgot-password" className="text-rose-600 hover:underline">
              שכחתי סיסמה
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
