import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  children: ReactNode;
  loading?: boolean;
}

const variants = {
  primary:
    "bg-brand text-white shadow-glow hover:-translate-y-0.5 hover:shadow-[0_28px_60px_-16px_rgba(190,18,60,0.6)] disabled:opacity-60 disabled:hover:translate-y-0",
  secondary:
    "glass-strong text-rose-700 hover:-translate-y-0.5 hover:bg-white disabled:opacity-60 disabled:hover:translate-y-0",
  ghost: "bg-transparent text-rose-700 hover:bg-rose-50",
  danger:
    "bg-red-600 text-white hover:bg-red-700 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0",
};

export function Button({
  variant = "primary",
  children,
  loading,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          טוען...
        </span>
      ) : (
        children
      )}
    </button>
  );
}
