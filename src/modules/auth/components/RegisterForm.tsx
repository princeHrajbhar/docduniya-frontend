"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/core/api/errors";
import { routes, type SignupPortal } from "@/core/auth/portals";
import { useNotify } from "@/core/notifications/useNotify";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useGoogleLoginMutation, useRegisterMutation } from "../api";
import { useCompleteSignIn } from "../hooks/useCompleteSignIn";
import { registerSchema, type RegisterValues } from "../schemas";
import { FormAlert } from "./FormAlert";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { WatchedPasswordChecklist } from "./PasswordChecklist";

export function RegisterForm({ portal }: { portal: SignupPortal }) {
  const router = useRouter();
  const notify = useNotify();
  const completeSignIn = useCompleteSignIn();
  const [registerAccount] = useRegisterMutation();
  const [googleLogin, { isLoading: googleLoading }] = useGoogleLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const email = values.email.trim().toLowerCase();
      await registerAccount({ portal, email, password: values.password }).unwrap();
      notify.success("Check your inbox", "We've sent a 6-digit verification code to your email.");
      router.push(routes.verifyEmail(email, portal, { sent: true }));
    } catch (error) {
      setFormError(errorMessage(error));
    }
  });

  const onGoogle = async (credential: string) => {
    setFormError(null);
    try {
      await googleLogin({ portal, credential }).unwrap();
      await completeSignIn(portal);
      notify.success("Your account is ready");
    } catch (error) {
      setFormError(errorMessage(error));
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
          {(a) => (
            <>
              <PasswordInput {...a} {...register("password")} autoComplete="new-password" placeholder="Create a strong password" />
              <WatchedPasswordChecklist control={control} name="password" />
            </>
          )}
        </Field>
        <Field label="Confirm password" error={errors.confirmPassword?.message} required>
          {(a) => <PasswordInput {...a} {...register("confirmPassword")} autoComplete="new-password" placeholder="Repeat your password" />}
        </Field>
        <div>
          <Checkbox
            {...register("acceptTerms")}
            label={
              <>
                I agree to the{" "}
                <Link href="/about" className="text-teal-700 underline">terms of service</Link> and{" "}
                <Link href="/about" className="text-teal-700 underline">privacy policy</Link>
              </>
            }
          />
          {errors.acceptTerms && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{errors.acceptTerms.message}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || googleLoading}>
          Create account
        </Button>
      </form>
      <GoogleSignInButton onCredential={onGoogle} text="signup_with" />
    </div>
  );
}
