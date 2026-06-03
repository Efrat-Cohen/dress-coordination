import type { EmailMessage, EmailProvider, EmailResult } from "@/lib/email/types";

export interface SendGridConfig {
  apiKey: string;
  fromEmail: string;
  fromName?: string;
}

/**
 * SendGrid implementation of {@link EmailProvider}, using the v3 Mail Send API.
 * Construct it only with real credentials — the factory decides when that is.
 */
export class SendGridProvider implements EmailProvider {
  readonly name = "sendgrid";

  constructor(private readonly config: SendGridConfig) {}

  get isConfigured(): boolean {
    return Boolean(this.config.apiKey && this.config.fromEmail);
  }

  async send(message: EmailMessage): Promise<EmailResult> {
    if (!this.isConfigured) {
      return { delivered: false, provider: this.name, error: "SendGrid not configured" };
    }

    try {
      const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: message.to }] }],
          from: { email: this.config.fromEmail, name: this.config.fromName || "בחירת שמלה" },
          subject: message.subject,
          content: [
            ...(message.text ? [{ type: "text/plain", value: message.text }] : []),
            { type: "text/html", value: message.html },
          ],
        }),
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        return {
          delivered: false,
          provider: this.name,
          error: `SendGrid responded ${res.status}: ${detail}`,
        };
      }

      return { delivered: true, provider: this.name };
    } catch (err) {
      return {
        delivered: false,
        provider: this.name,
        error: err instanceof Error ? err.message : "Unknown SendGrid error",
      };
    }
  }
}
