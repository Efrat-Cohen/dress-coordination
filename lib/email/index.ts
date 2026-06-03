import type { EmailProvider } from "@/lib/email/types";
import { ResendProvider } from "@/lib/email/providers/resend";
import { SendGridProvider } from "@/lib/email/providers/sendgrid";
import { ConsoleEmailProvider } from "@/lib/email/providers/console";

export type { EmailMessage, EmailProvider, EmailResult } from "@/lib/email/types";
export { buildInvitationEmail } from "@/lib/email/templates";

/**
 * Registry of available providers, keyed by `EmailProvider.name`.
 *
 * To add a new vendor later:
 *   1. Implement `EmailProvider` under `lib/email/providers/<vendor>.ts`.
 *   2. Register a builder for it here.
 *   3. Optionally set `EMAIL_PROVIDER=<vendor>` in the environment.
 * Callers never change.
 */
const PROVIDERS: Record<string, () => EmailProvider> = {
  resend: () =>
    new ResendProvider({
      apiKey: process.env.RESEND_API_KEY || "",
      fromEmail: process.env.RESEND_FROM_EMAIL || "",
      fromName: process.env.EMAIL_FROM_NAME || "בחירת שמלה",
    }),
  sendgrid: () =>
    new SendGridProvider({
      apiKey: process.env.SENDGRID_API_KEY || "",
      fromEmail: process.env.SENDGRID_FROM_EMAIL || "",
      fromName: process.env.EMAIL_FROM_NAME || "בחירת שמלה",
    }),
  console: () => new ConsoleEmailProvider(),
};

/**
 * Resolves the active email provider.
 *
 * - If `EMAIL_PROVIDER` is set, that provider is used explicitly.
 * - Otherwise we auto-detect in priority order (Resend → SendGrid); the first
 *   configured one wins, else the console fallback (which logs instead of
 *   sending). Resend/SendGrid send from their own servers, so a personal
 *   Google/Gmail account is never used and can't be blocked.
 */
const AUTO_DETECT_ORDER = ["resend", "sendgrid"] as const;

export function getEmailProvider(): EmailProvider {
  const explicit = process.env.EMAIL_PROVIDER?.toLowerCase().trim();
  if (explicit && PROVIDERS[explicit]) {
    return PROVIDERS[explicit]();
  }

  for (const name of AUTO_DETECT_ORDER) {
    const provider = PROVIDERS[name]();
    if (provider.isConfigured) return provider;
  }

  return PROVIDERS.console();
}
