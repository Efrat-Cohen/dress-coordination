/**
 * Provider-agnostic email layer.
 *
 * Nothing in the app should talk to a specific email vendor directly. Code
 * builds an `EmailMessage` and hands it to an `EmailProvider`. Swapping vendors
 * (SendGrid → Resend / Mailgun / SMTP …) is then just a new provider class plus
 * one line in the factory — no caller changes.
 */

export interface EmailMessage {
  to: string;
  subject: string;
  /** Rich HTML body. */
  html: string;
  /** Optional plain-text fallback for clients that don't render HTML. */
  text?: string;
}

export interface EmailResult {
  /** True only when a real provider actually accepted the message for delivery. */
  delivered: boolean;
  /** Which provider handled it (e.g. "sendgrid", "console"). */
  provider: string;
  /** Populated when delivery failed; safe to log, not necessarily user-facing. */
  error?: string;
}

export interface EmailProvider {
  /** Stable identifier, also used by the factory's `EMAIL_PROVIDER` selector. */
  readonly name: string;
  /** Whether this provider has everything it needs to actually deliver mail. */
  readonly isConfigured: boolean;
  send(message: EmailMessage): Promise<EmailResult>;
}
