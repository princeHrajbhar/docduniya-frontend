"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectToasts, toastDismissed, type Toast } from "./toastSlice";

const toneStyles: Record<Toast["tone"], { ring: string; icon: string; iconBg: string }> = {
  success: { ring: "ring-emerald-200", icon: "✓", iconBg: "bg-emerald-100 text-emerald-700" },
  error: { ring: "ring-rose-200", icon: "!", iconBg: "bg-rose-100 text-rose-700" },
  warning: { ring: "ring-amber-200", icon: "!", iconBg: "bg-amber-100 text-amber-700" },
  info: { ring: "ring-sky-200", icon: "i", iconBg: "bg-sky-100 text-sky-700" },
};

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    if (!toast.duration) return;
    const timer = window.setTimeout(() => dispatch(toastDismissed(toast.id)), toast.duration);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.id, toast.duration]);

  const style = toneStyles[toast.tone];
  return (
    <li
      role={toast.tone === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl bg-white p-4 shadow-lg ring-1 ${style.ring}`}
    >
      <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${style.iconBg}`}>
        {style.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
        {toast.description && <p className="mt-0.5 break-words text-sm text-slate-600">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => dispatch(toastDismissed(toast.id))}
        aria-label="Dismiss notification"
        className="-m-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        ✕
      </button>
    </li>
  );
}

export function Toaster() {
  const toasts = useAppSelector(selectToasts);
  return (
    <ol
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] mx-auto flex max-w-sm flex-col gap-2 p-4 sm:left-auto sm:right-0 sm:mx-0"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </ol>
  );
}
