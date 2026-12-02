"use client";

import type { ReactNode } from "react";
import { cx } from "@/shared/components/ui/primitives";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setTheme } from "../ui.slice";

export function ThemeFrame({ children, className }: { children: ReactNode; className?: string }) {
  const theme = useAppSelector((state) => state.ui.theme);
  return (
    <div className={cx("dd-theme", className)} data-theme={theme}>
      {children}
    </div>
  );
}

export function ThemeToggle() {
  const theme = useAppSelector((state) => state.ui.theme);
  const dispatch = useAppDispatch();
  return (
    <div className="flex shrink-0 items-center gap-1" aria-label="Dashboard theme">
      {(["light", "dark"] as const).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => dispatch(setTheme(option))}
          aria-pressed={theme === option}
          aria-label={`${option === "light" ? "Light" : "Dark"} theme`}
          title={`${option === "light" ? "Light" : "Dark"} theme`}
          className={cx("flex h-9 items-center gap-1.5 rounded px-2 text-xs font-extrabold transition", theme === option ? "dd-accent" : "dd-muted")}
        >
          <span aria-hidden="true">{option === "light" ? "☀" : "☾"}</span>
          <span className="hidden xl:inline">{option === "light" ? "Light" : "Dark"}</span>
        </button>
      ))}
    </div>
  );
}
