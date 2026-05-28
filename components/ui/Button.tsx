import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  children: ReactNode;
  loading?: boolean;
}

const variants = {
  primary: "bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300",
  secondary: "bg-white border border-rose-200 text-rose-700 hover:bg-rose-50",
  ghost: "bg-transparent text-rose-700 hover:bg-rose-50",
  danger: "bg-red-600 text-white hover:bg-red-700",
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
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "טוען..." : children}
    </button>
  );
}
