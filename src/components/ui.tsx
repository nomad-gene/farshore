"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "quiet";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-lamp text-sea-950 font-bold shadow-[0_8px_30px_-10px_rgba(245,197,107,0.6)] hover:brightness-110 hover:shadow-[0_10px_36px_-8px_rgba(245,197,107,0.75)]",
  ghost: "border border-foam/20 font-bold hover:border-foam/45 hover:bg-foam/5",
  quiet: "text-foam/55 underline-offset-4 hover:text-foam hover:underline",
};

export function Button({
  variant = "primary",
  size = "lg",
  loading,
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "lg" | "md" | "sm"; loading?: boolean }) {
  const sizes = { lg: "rounded-2xl px-5 py-4", md: "rounded-2xl px-4 py-3 text-sm", sm: "rounded-full px-3 py-1.5 text-xs" };
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={`relative inline-flex select-none items-center justify-center gap-2 transition duration-200 ease-out active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 ${variant === "quiet" ? "" : sizes[size]} ${VARIANTS[variant]} ${className}`}
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="enter mt-3 rounded-xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
      {children}
    </p>
  );
}

export function CharCount({ n, max }: { n: number; max: number }) {
  const tone = n >= max ? "text-red-600" : n > max * 0.9 ? "text-amber-700" : "opacity-50";
  return <span className={`text-xs tabular-nums transition-colors ${tone}`}>{n} / {max}</span>;
}

// Two-step confirm in place of window.confirm.
export function ConfirmInline({
  label,
  question,
  confirmLabel,
  cancelLabel,
  onConfirm,
  open,
  setOpen,
}: {
  label: string;
  question: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  if (!open) {
    return (
      <Button variant="quiet" className="text-xs" onClick={() => setOpen(true)}>
        {label}
      </Button>
    );
  }
  return (
    <div className="enter flex flex-wrap items-center gap-2 text-xs">
      <span className="opacity-70">{question}</span>
      <Button size="sm" variant="ghost" className="border-red-300/40 text-red-200 hover:bg-red-500/10" onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
        {cancelLabel}
      </Button>
    </div>
  );
}
