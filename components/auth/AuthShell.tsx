import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  asideTitle: ReactNode;
  asideDescription?: string;
  asideFeatures?: Array<{
    icon: ReactNode;
    text: string;
  }>;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, asideTitle, asideDescription, asideFeatures, children }: AuthShellProps) {
  const hasAsideFeatures = Boolean(asideFeatures?.length);

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-8">
      <div className="glass animate-fade-up grid w-full max-w-4xl overflow-hidden rounded-3xl shadow-soft md:grid-cols-2">
        {/* Form side */}
        <div className="flex flex-col justify-center p-8 sm:p-10">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 self-start text-sm font-bold text-rose-600">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-soft">ש</span>
            בחירת שמלה
          </Link>
          <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
          <p className="mb-7 mt-1 text-sm text-ink/55">{subtitle}</p>
          {children}
        </div>

        {/* Brand aside */}
        <div className="relative hidden flex-col justify-center overflow-hidden bg-brand-purple p-10 text-white md:flex">
          <h2 className="text-3xl font-black leading-tight">{asideTitle}</h2>
          <p className="mb-2 mt-3 text-white/85">
            {asideDescription ?? "סוף סוף החלטה אחת ברורה — מתוך כל ההצעות, הדירוגים והביקורות."}
          </p>
          {hasAsideFeatures ? (
            <div className="mt-5 space-y-3">
              {asideFeatures!.map((feature) => (
                <div key={feature.text} className="flex items-center gap-3 text-sm font-semibold">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/20 text-white/95">{feature.icon}</span>
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center" aria-hidden="true">
              <svg
                viewBox="0 0 200 280"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-56 w-auto text-white/70"
              >
                {/* hanger hook */}
                <path d="M100 30c-5-7-15-4-13 5 1 5 7 7 12 4" />
                <path d="M100 34v6" />
                {/* hanger bar + shoulders */}
                <path d="M100 40 56 72c-4 3-2 8 4 8l28 4" />
                <path d="M100 40 144 72c4 3 2 8-4 8l-28 4" />
                {/* dress bodice flowing into an open skirt */}
                <path d="M88 84c-3 22-9 33-22 70-7 21-9 38-3 50" />
                <path d="M112 84c3 22 9 33 22 70 7 21 9 38 3 50" />
                {/* waist + a couple of light, open hem strokes */}
                <path d="M84 130c10 7 22 7 32 0" />
                <path d="M70 224c12 8 36 10 52 1" />
                <path d="M96 150c-2 18-6 34-12 60" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
