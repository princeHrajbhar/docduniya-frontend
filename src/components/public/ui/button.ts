const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base";

const variants = {
  primary: "bg-teal-600 text-white hover:bg-teal-700 focus-visible:outline-teal-600",
  secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:outline-slate-400",
  light: "bg-white text-teal-700 hover:bg-teal-50 focus-visible:outline-white",
  ghost: "border border-white/40 text-white hover:bg-white/10 focus-visible:outline-white",
} as const;

export type ButtonVariant = keyof typeof variants;

/** Tailwind classes for links and buttons that look like buttons. */
export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}
