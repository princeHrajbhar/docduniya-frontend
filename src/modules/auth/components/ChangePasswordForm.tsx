"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/core/api/errors";
import { useNotify } from "@/core/notifications/useNotify";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useChangePasswordMutation } from "../api";
import { changePasswordSchema, type ChangePasswordValues } from "../schemas";
import { FormAlert } from "./FormAlert";
import { WatchedPasswordChecklist } from "./PasswordChecklist";

export function ChangePasswordForm({ onChanged }: { onChanged?: () => void }) {
  const notify = useNotify();
  const [changePassword] = useChangePasswordMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const res = await changePassword(values).unwrap();
      notify.success("Password changed", res.message);
      reset();
      onChanged?.();
    } catch (error) {
      setFormError(errorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <FormAlert>{formError}</FormAlert>}
      <Field label="Current password" error={errors.currentPassword?.message} required>
        {(a) => <PasswordInput {...a} {...register("currentPassword")} autoComplete="current-password" />}
      </Field>
      <Field label="New password" error={errors.newPassword?.message} required>
        {(a) => (
          <>
            <PasswordInput {...a} {...register("newPassword")} autoComplete="new-password" />
            <WatchedPasswordChecklist control={control} name="newPassword" />
          </>
        )}
      </Field>
      <Field label="Confirm new password" error={errors.confirmPassword?.message} required>
        {(a) => <PasswordInput {...a} {...register("confirmPassword")} autoComplete="new-password" />}
      </Field>
      <Button type="submit" loading={isSubmitting}>Update password</Button>
    </form>
  );
}
