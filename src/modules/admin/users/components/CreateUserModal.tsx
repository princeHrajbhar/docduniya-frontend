"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { emailField, passwordField } from "@/modules/auth/schemas";
import { useAssignableRolesQuery, useCreateUserMutation } from "../api";
import { generateTemporaryPassword } from "../password";

const schema = z.object({ email: emailField, password: passwordField, role: z.string().min(1, "Choose a role") });
type Values = z.input<typeof schema>;

export function CreateUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const run = useApiAction();
  const roles = useAssignableRolesQuery(undefined, { skip: !open });
  const [createUser, { isLoading }] = useCreateUserMutation();
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", role: "patient" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    const result = await run(() => createUser({ email: values.email.trim().toLowerCase(), password: values.password, role: values.role }).unwrap(), {
      success: (res) => (res.data.onboardingEmailSent ? "User created – a password set-up link was emailed" : "User created"),
    });
    if (result) close();
  });

  return (
    <Modal
      open={open}
      onClose={close}
      locked={isLoading}
      title="Add a user"
      description="The account is verified straight away. Share the temporary password securely; the user should change it after signing in."
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isLoading}>Cancel</Button>
          <Button type="submit" form="create-user-form" loading={isLoading}>Create user</Button>
        </>
      }
    >
      <form id="create-user-form" onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="Email address" error={errors.email?.message} required>
          {(a) => <Input {...a} {...register("email")} type="email" autoComplete="off" placeholder="name@example.com" />}
        </Field>
        <Field label="Role" error={errors.role?.message} required hint={roles.isError ? "Couldn't load roles. Showing default roles." : undefined}>
          {(a) => (
            <Select
              {...a}
              {...register("role")}
              options={(roles.data ?? [{ slug: "patient", name: "Patient" }, { slug: "doctor", name: "Doctor" }]).map((r) => ({ value: r.slug, label: r.name }))}
            />
          )}
        </Field>
        <Field label="Temporary password" error={errors.password?.message} required hint="At least 8 characters with upper and lower case letters, a number and a symbol.">
          {(a) => (
            <div className="flex gap-2">
              <Input {...a} {...register("password")} autoComplete="new-password" spellCheck={false} className="font-mono" />
              <Button variant="secondary" onClick={() => setValue("password", generateTemporaryPassword(), { shouldValidate: true })}>Generate</Button>
            </div>
          )}
        </Field>
      </form>
    </Modal>
  );
}
