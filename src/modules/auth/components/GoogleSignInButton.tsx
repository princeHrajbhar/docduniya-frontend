"use client";

import { useEffect, useRef, useState } from "react";
import { env } from "@/core/config/env";

type GoogleCredentialResponse = { credential?: string };
type GoogleId = {
  initialize: (options: { client_id: string; callback: (r: GoogleCredentialResponse) => void; ux_mode?: string; itp_support?: boolean }) => void;
  renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  scriptPromise ??= new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Google sign-in could not be loaded"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * "Continue with Google" (Google Identity Services). Renders nothing unless
 * NEXT_PUBLIC_GOOGLE_CLIENT_ID is configured. The credential is verified by the backend.
 */
export function GoogleSignInButton({ onCredential, text = "continue_with" }: { onCredential: (credential: string) => void; text?: "signin_with" | "signup_with" | "continue_with" }) {
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!env.googleClientId) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !container.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: env.googleClientId,
          callback: (response) => response.credential && callback.current(response.credential),
          itp_support: true,
        });
        window.google.accounts.id.renderButton(container.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "pill",
          width: container.current.offsetWidth || 360,
        });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [text]);

  if (!env.googleClientId) return null;
  return (
    <div>
      <div className="relative my-6 flex items-center">
        <div className="flex-1 border-t border-slate-200" />
        <span className="px-3 text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
        <div className="flex-1 border-t border-slate-200" />
      </div>
      {failed ? (
        <p className="text-center text-sm text-slate-500">Google sign-in is unavailable right now.</p>
      ) : (
        <div ref={container} className="flex min-h-11 w-full justify-center" />
      )}
    </div>
  );
}
