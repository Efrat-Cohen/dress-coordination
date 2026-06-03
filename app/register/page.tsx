import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function RegisterPage() {
  const sketchIconClassName = "h-5 w-5";

  return (
    <AuthShell
      title="פתיחת חשבון"
      subtitle="30 שניות וכל המשפחה כבר מצביעה יחד על השמלה המושלמת."
      asideTitle={
        <>
          הכל מסודר,
          <br />
          מתוארך ומדורג
        </>
      }
      asideDescription="הכל מסודר, מתוארך ומדורג — סוף סוף החלטה אחת ברורה."
      asideFeatures={[
        {
          text: "העלאת הצעות בכמה קליקים",
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={sketchIconClassName}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3.5" y="6.5" width="17" height="13" rx="2.5" />
              <path d="M8 6.5l1.3-2h5.4L16 6.5" />
              <circle cx="12" cy="13" r="3.2" />
            </svg>
          ),
        },
        {
          text: "דירוג בכוכבים וביקורות",
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={sketchIconClassName}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3.8l2.2 4.5 5 .7-3.6 3.5.8 4.9-4.4-2.3-4.4 2.3.8-4.9L4.8 9l5-.7z" />
            </svg>
          ),
        },
        {
          text: "הצבעה המונית עד הכרעה",
          icon: (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={sketchIconClassName}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
              <path d="M8 4.5v15" />
              <path d="M11 10l6-3v10l-6-3z" />
            </svg>
          ),
        },
      ]}
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
