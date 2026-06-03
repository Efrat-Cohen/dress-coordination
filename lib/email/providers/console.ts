import type { EmailMessage, EmailProvider, EmailResult } from "@/lib/email/types";

/**
 * Fallback provider used when no real email vendor is configured.
 * It does not deliver anything — it just logs the message so links are still
 * discoverable in development. `delivered` is intentionally false so callers
 * can surface the "links shown below" experience instead of "email sent".
 */
export class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";
  readonly isConfigured = true;

  async send(message: EmailMessage): Promise<EmailResult> {
    console.log(`[EMAIL:console] To: ${message.to} | Subject: ${message.subject}`);
    return { delivered: false, provider: this.name };
  }
}
