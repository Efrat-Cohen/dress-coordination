export function parseEmailList(input: string): string[] {
  return input
    .split(/[\n,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0 && e.includes("@"));
}

export function generateToken(): string {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function formatScore(score: number): string {
  if (score === 0) return "—";
  return score.toFixed(1);
}

/**
 * Turns any thrown value into a friendly, user-facing Hebrew message.
 * Messages that are already written in Hebrew (our intentional UX errors) are
 * kept as-is; raw technical errors (Firestore/network/SDK strings in English)
 * are hidden behind a warm, reassuring fallback.
 */
export function friendlyError(err: unknown, fallback = "משהו השתבש. נסי שוב בעוד רגע 🙏"): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  // If it reads like a developer/SDK message (contains Latin letters, code-ish
  // tokens), don't expose it to the user.
  const looksTechnical = /[A-Za-z]/.test(trimmed) || /[(){}_]/.test(trimmed);
  const hasHebrew = /[\u0590-\u05FF]/.test(trimmed);
  if (hasHebrew && !looksTechnical) return trimmed;
  return fallback;
}
