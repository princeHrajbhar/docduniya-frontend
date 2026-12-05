"use client";

import Link from "next/link";
import Script from "next/script";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Notice, buttonBase, inputClass } from "@/shared/ui/ui";
import { Spinner, cx } from "@/shared/components/ui/primitives";
import { googleLogin, login, type LoginState } from "@/modules/auth/actions";
import { ROLES, type Role } from "@/shared/types/auth";
import { AuthHeading } from "./AuthHeading";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type GoogleIdentity = {
  accounts: { id: { initialize(o: { client_id: string; callback: (r: { credential: string }) => void }): void; renderButton(el: HTMLElement, o: Record<string, unknown>): void } };
};

export function GoogleButton({ next, portal, onError }: { next?: string; portal: Role; onError: (message: string) => void }) {
  const chosen = useRef(portal);
  useEffect(() => {
    chosen.current = portal;
  }, [portal]);
  const holder = useRef<HTMLDivElement>(null);
  if (!GOOGLE_CLIENT_ID) return null;

  function render() {
    const google = (window as unknown as { google?: GoogleIdentity }).google;
    if (!google || !holder.current) return;
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID!,
      callback: ({ credential }) => startTransition(async () => {
        const result = await googleLogin(next, chosen.current, credential);
        if (result.error) onError(result.error);
      }),
    });
    // Google accepts widths of up to 400px; match the form on narrower screens.
    const width = Math.min(400, holder.current.clientWidth || 360);
    google.accounts.id.renderButton(holder.current, { theme: "outline", size: "large", shape: "pill", logo_alignment: "center", width, text: "continue_with" });
  }

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onReady={render} />
      {/* A light color scheme stops the browser painting a white box behind Google's frame on dark pages. */}
      <div ref={holder} className="flex min-h-11 w-full justify-center [color-scheme:light]" />
      <div className="dd-muted flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] uppercase">
        <span className="dd-border flex-1 border-t" /> or use email <span className="dd-border flex-1 border-t" />
      </div>
    </>
  );
}

const COPY = {
  any: { accent: "DocDuniya account.", description: "Choose your account type, then sign in to your workspace." },
  patient: { accent: "patient account.", description: "Manage your health profile and account security." },
  doctor: { accent: "doctor workspace.", description: "Your profile, verification and organizations in one place." },
  admin: { accent: "admin console.", description: "Restricted to DocDuniya platform staff." },
};

export function LoginForm({ area, next, notice }: { area: keyof typeof COPY; next?: string; notice?: "expired" | "reset" }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login.bind(null, next), {});
  const [visible, setVisible] = useState(false);
  const [portal, setPortal] = useState<Role>(area === "any" ? "patient" : area);
  const [googleError, setGoogleError] = useState("");
  const error = state.error || googleError;
  const signup = `/signup/${portal === "doctor" ? "doctor" : "patient"}`;

  return (
    <div className="w-full max-w-lg">
      <AuthHeading eyebrow="Welcome back" title="Sign in to your" {...COPY[area]} />
      <div className="mt-8 space-y-5">
        {notice === "expired" && <Notice>Your session ended. Please sign in again.</Notice>}
        {notice === "reset" && <Notice tone="success">Password reset successful. Sign in with your new password.</Notice>}
        <GoogleButton next={next} portal={portal} onError={setGoogleError} />
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setGoogleError("");
            startTransition(() => action(form));
          }}
        >
          {error && <Notice tone="danger">{error}</Notice>}
          <fieldset>
            <legend className="dd-text-secondary mb-2 text-xs font-semibold">Sign in as</legend>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((role) => (
                <label key={role} className="dd-surface-muted dd-text flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-bold capitalize has-checked:border-brand-300 has-checked:text-[var(--dd-primary-text)] has-focus-visible:outline-2">
                  <input type="radio" name="portal" value={role} checked={portal === role} onChange={() => setPortal(role)} className="sr-only" />
                  {role}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="email" className="dd-text-secondary mb-2 block text-xs font-semibold">Email address</label>
            <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={cx(inputClass, "h-12")} />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="dd-text-secondary text-xs font-semibold">Password</label>
              <span className="dd-muted text-[10px]">Case sensitive</span>
            </div>
            <div className="relative">
              <input id="password" name="password" type={visible ? "text" : "password"} required maxLength={128} autoComplete="current-password" placeholder="Enter your password" className={cx(inputClass, "h-12 pr-20")} />
              <button type="button" onClick={() => setVisible((v) => !v)} className="dd-muted absolute top-1/2 right-3 -translate-y-1/2 rounded-lg px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase">
                {visible ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div className="flex justify-end">
            <Link href="/forgot-password" className="dd-accent text-xs font-semibold hover:underline">Forgot password?</Link>
          </div>
          <button type="submit" disabled={pending} aria-busy={pending} className={cx(buttonBase, "dd-button h-12 w-full")}>
            {pending && <Spinner />}
            {pending ? "Verifying session" : "Sign in securely"}
          </button>
        </form>
      </div>
      {portal !== "admin" && (
        <p className="dd-muted mt-7 text-center text-sm">
          New to DocDuniya? <Link href={signup} className="dd-accent font-semibold hover:underline">Create an account</Link>
        </p>
      )}
    </div>
  );
}
