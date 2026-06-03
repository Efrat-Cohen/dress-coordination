import { Resend } from "resend";
import type { EmailMessage, EmailProvider, EmailResult } from "@/lib/email/types";

export interface ResendConfig {
  apiKey: string;
  fromEmail: string;
  fromName?: string;
}

/**
 * Resend implementation of {@link EmailProvider}.
 *
 * Resend sends from its own infrastructure, so using it never touches — and
 * therefore never risks blocking — a personal Google/Gmail account.
 */
export class ResendProvider implements EmailProvider {
  readonly name = "resend";
  private readonly client: Resend;

  constructor(private readonly config: ResendConfig) {
    this.client = new Resend(config.apiKey || "missing");
  }

  get isConfigured(): boolean {
    return Boolean(this.config.apiKey && this.config.fromEmail);
  }

  /** Resend wants `Name <email>`; pass through a bare address otherwise. */
  private get from(): string {
    return this.config.fromName
      ? `${this.config.fromName} <${this.config.fromEmail}>`
      : this.config.fromEmail;
  }

  async send(message: EmailMessage): Promise<EmailResult> {
    if (!this.isConfigured) {
      return { delivered: false, provider: this.name, error: "Resend not configured" };
    }

    try {
      const { error } = await this.client.emails.send({
        from: this.from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        ...(message.text ? { text: message.text } : {}),
      });

      if (error) {
        return { delivered: false, provider: this.name, error: error.message };
      }
      return { delivered: true, provider: this.name };
    } catch (err) {
      return {
        delivered: false,
        provider: this.name,
        error: err instanceof Error ? err.message : "Unknown Resend error",
      };
    }
  }
}
