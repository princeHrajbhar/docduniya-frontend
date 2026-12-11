"use client";

import { useEffect, useState } from "react";

/** "Slot held for 9:41" ticking down to the backend's expiry. */
export function HoldCountdown({ expiresAt, onExpire }: { expiresAt: string; onExpire?: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000));

  useEffect(() => {
    if (left <= 0) {
      onExpire?.();
      return;
    }
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [left, onExpire]);

  if (left <= 0) return <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">Your hold on this slot ran out. Please pick a time again.</p>;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
      This slot is held for you for <span className="font-mono font-semibold">{mm}:{ss}</span>. Confirm before the timer runs out.
    </p>
  );
}
