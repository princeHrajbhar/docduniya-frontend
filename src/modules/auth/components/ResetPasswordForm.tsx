"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { toAppError } from "@/core/api/errors";
import { routes } from "@/core/auth/portals";
import { useNotify } from "@/core/notifications/useNotify";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useResetPasswordMutation } from "../api";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";
import { FormAlert } from "./FormAlert";
import { WatchedPasswordChecklist } from "./PasswordChecklist";

const TOKEN_PATTERN = /^[a-f0-9]{64}$/i;

/** Used by "forgot password" emails and by the set-up link new admins receive. */
export function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const notify = useNotify();
  const [reset] = useResetPasswordMutation();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<{ message: string; expired: boolean } | null>(null);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (!TOKEN_PATTERN.test(token) || !email) {
    return (
      <div className="space-y-6">
        <FormAlert>{token || email ? "This reset link is incomplete or invalid." : "Open the reset link from your email to continue."}</FormAlert>
        <PasteResetLink />
        <ButtonLink href={routes.forgotPassword()} variant="secondary" size="lg" className="w-full">Request a new link</ButtonLink>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-5">
        <FormAlert tone="success">Your password has been changed and you&apos;ve been signed out everywhere. Sign in with your new password.</FormAlert>
        <ButtonLink href="/login/patient" size="lg" className="w-full">Go to sign in</ButtonLink>
        <p className="text-center text-sm text-slate-600">
          Doctor? <Link href="/login/doctor" className="font-semibold text-teal-700 hover:underline">Doctor sign in</Link>
        </p>
      </div>
    );
  }

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    setFormError(null);
    try {
      await reset({ token, email, newPassword }).unwrap();
      notify.success("Password updated");
      setDone(true);
    } catch (error) {
      const err = toAppError(error);
      setFormError({ message: err.message, expired: err.code === "TOKEN_EXPIRED" || err.code === "TOKEN_INVALID" });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && (
        <FormAlert>
          {formError.message}
          {formError.expired && (
            <>
              {" "}
              <Link href={routes.forgotPassword()} className="font-semibold underline">Request a new link</Link>
            </>
          )}
        </FormAlert>
      )}
      <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Resetting the password for <strong className="break-all text-slate-900">{email}</strong>
      </p>
      <Field label="New password" error={errors.newPassword?.message} required>
        {(a) => (
          <>
            <PasswordInput {...a} {...register("newPassword")} autoComplete="new-password" autoFocus />
            <WatchedPasswordChecklist control={control} name="newPassword" />
          </>
        )}
      </Field>
      <Field label="Confirm new password" error={errors.confirmPassword?.message} required>
        {(a) => <PasswordInput {...a} {...register("confirmPassword")} autoComplete="new-password" />}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Set new password</Button>
    </form>
  );
}

/**
 * Fallback for when the email link opens somewhere else (e.g. the backend's FRONTEND_URL points
 * at another host) or gets broken by a mail client: read the token and email out of the pasted
 * link and continue here. Only our own /reset-password route is ever navigated to.
 */
function PasteResetLink() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    let url: URL;
    try {
      url = new URL(value.trim());
    } catch {
      return setError("Paste the whole link, starting with https://");
    }
    const linkToken = url.searchParams.get("token")?.trim() ?? "";
    const linkEmail = url.searchParams.get("email")?.trim().toLowerCase() ?? "";
    if (!TOKEN_PATTERN.test(linkToken) || !linkEmail.includes("@")) return setError("That doesn't look like a password reset link.");
    setError(undefined);
    router.replace(`${routes.resetPassword}?${new URLSearchParams({ token: linkToken, email: linkEmail })}`);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field label="Paste the link from your email" error={error} hint="Use this if the link opened a different site.">
        {(a) => <Input {...a} value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://…/reset-password?token=…" autoComplete="off" spellCheck={false} />}
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={!value.trim()}>Continue</Button>
    </form>
  );
}
