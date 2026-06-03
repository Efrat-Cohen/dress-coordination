"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { resetPassword } from "@/lib/auth-helpers";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await resetPassword(email);
      setMessage("נשלח אימייל לאיפוס סיסמה");
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="glass animate-fade-up w-full max-w-md rounded-3xl p-8 shadow-soft">
        <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-rose-600">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-soft">ש</span>
          בחירת שמלה
        </Link>
        <h1 className="text-2xl font-black">שכחת סיסמה? קורה לכולן 💌</h1>
        <p className="mb-6 mt-1 text-sm text-ink/55">
          נשלח לך קישור לאיפוס — וחוזרות מהר לקלפי.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="אימייל"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            dir="ltr"
          />
          {message && (
            <p className="rounded-xl bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
              {message}
            </p>
          )}
          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
              {error}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-full">
            שליחת קישור איפוס
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-ink/55">
          <Link href="/login" className="font-bold text-rose-600 hover:underline">
            חזרה להתחברות
          </Link>
        </p>
      </div>
    </div>
  );
}
