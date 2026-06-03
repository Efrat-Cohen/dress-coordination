import type { EmailMessage } from "@/lib/email/types";

/**
 * Builds the invitation email. Kept separate from any provider so the same
 * message can be delivered through whatever vendor is active.
 */
export function buildInvitationEmail(params: {
  to: string;
  inviteUrl: string;
  groupName: string;
}): EmailMessage {
  const { to, inviteUrl, groupName } = params;
  return {
    to,
    subject: `הזמנה לקבוצה: ${groupName}`,
    text: `הוזמנת להצטרף לקבוצה "${groupName}". הצטרפי דרך הקישור: ${inviteUrl} (תקף ל-7 ימים, חד-פעמי).`,
    html: `
      <div dir="rtl" style="font-family: sans-serif;">
        <h2>הוזמנת להצטרף לקבוצה "${groupName}"</h2>
        <p>לחצי על הקישור להצטרפות:</p>
        <a href="${inviteUrl}">${inviteUrl}</a>
        <p style="color: gray; font-size: 12px;">הקישור תקף ל-7 ימים ולשימוש חד-פעמי.</p>
      </div>
    `,
  };
}
