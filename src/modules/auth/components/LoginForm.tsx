"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toAppError } from "@/core/api/errors";
import { routes, type Portal } from "@/core/auth/portals";
import { useNotify } from "@/core/notifications/useNotify";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useGoogleLoginMutation, useLoginMutation } from "../api";
import { useCompleteSignIn } from "../hooks/useCompleteSignIn";
import { loginSchema, type LoginValues } from "../schemas";
import { FormAlert } from "./FormAlert";
import { GoogleSignInButton } from "./GoogleSignInButton";

export function LoginForm({ portal, next, initialEmail }: { portal: Portal; next?: string | null; initialEmail?: string }) {
  const router = useRouter();
  const notify = useNotify();
  const completeSignIn = useCompleteSignIn();
  const [login] = useLoginMutation();
  const [googleLogin, { isLoading: googleLoading }] = useGoogleLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: initialEmail ?? "", password: "" },
  });

  const handleError = (error: unknown) => {
    const err = toAppError(error);
    if (err.code === "ACCOUNT_NOT_VERIFIED") {
      notify.info("Verify your email to continue", "Enter the code we emailed you, or request a new one.");
      router.push(routes.verifyEmail(getValues("email"), portal));
      return;
    }
    setFormError(err.code === "INVALID_CREDENTIALS" && err.status === 401 ? "Incorrect email or password." : err.message);
  };

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login({ portal, ...values }).unwrap();
      const user = await completeSignIn(portal, next);
      notify.success("Welcome back!", user.email);
    } catch (error) {
      handleError(error);
    }
  });

  const onGoogle = async (credential: string) => {
    setFormError(null);
    try {
      await googleLogin({ portal, credential }).unwrap();
      await completeSignIn(portal, next);
      notify.success("Signed in with Google");
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <div>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        <Field label="Email address" error={errors.email?.message} required>
          {(a) => <Input {...a} {...register("email")} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" autoFocus />}
        </Field>
        <Field label="Password" error={errors.password?.message} required>
          {(a) => <PasswordInput {...a} {...register("password")} autoComplete="current-password" placeholder="Your password" />}
        </Field>
        <div className="flex justify-end">
          <Link href={routes.forgotPassword(portal)} className="text-sm font-medium text-teal-700 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || googleLoading}>
          Sign in
        </Button>
      </form>
      <GoogleSignInButton onCredential={onGoogle} text="signin_with" />
    </div>
  );
}
