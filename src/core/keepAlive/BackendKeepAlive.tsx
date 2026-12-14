"use client";

import { useEffect } from "react";
import { env } from "../config/env";

/** Render puts the backend to sleep after 15 minutes without traffic; stay under that. */
const PING_INTERVAL_MS = 13 * 60 * 1000;

function ping(): void {
  // Best effort: a failed ping must never affect the page.
  fetch(env.keepAliveUrl, { cache: "no-store", credentials: "omit" }).catch(() => {});
}

/** Wakes the backend when the site opens, then calls it every 13 minutes while a tab is open. */
export function BackendKeepAlive() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    ping();
    const timer = setInterval(ping, PING_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return null;
}
