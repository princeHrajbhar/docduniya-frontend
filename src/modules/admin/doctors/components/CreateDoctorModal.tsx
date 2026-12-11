"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { withoutEmpty } from "@/core/forms";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { UserPicker } from "@/modules/admin/users/components/UserPicker";
import { DOCTOR_SALUTATIONS, GENDERS, SALUTATION_LABEL, options } from "@/modules/doctor/constants";
import { createProfileSchema, type CreateProfileValues } from "@/modules/doctor/profile/components/schema";
import { useAdminCreateDoctorMutation } from "../api";

export function CreateDoctorModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="New doctor profile" description="Create the profile for an existing doctor account. The doctor can complete it after signing in.">
      {open && <CreateForm onClose={onClose} />}
    </Modal>
  );
}

function CreateForm({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const run = useApiAction();
  const [create, { isLoading }] = useAdminCreateDoctorMutation();
  const [account, setAccount] = useState<{ id: string; email: string } | null>(null);
  const [accountError, setAccountError] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<CreateProfileValues>({
    resolver: zodResolver(createProfileSchema),
    defaultValues: { salutation: "dr", firstName: "", lastName: "", phone: "", primarySpecialization: "" },
  });

  const onSubmit = handleSubmit(async (raw) => {
    if (!account) return setAccountError("Pick the doctor's account");
    const values = createProfileSchema.parse(raw);
    const created = await run(() => create({ userId: account.id, ...withoutEmpty(values) }).unwrap(), { success: "Doctor profile created", errorTitle: "Couldn't create the profile" });
    if (created) {
      onClose();
      router.push(`/admin/doctors/${created.id}`);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-6">
      <div className="sm:col-span-6">
        <UserPicker label="Doctor account" role="doctor" value={account} onChange={(u) => { setAccount(u); setAccountError(""); }} error={accountError} hint="Search by email. The account must have the doctor role and no profile yet." />
      </div>
      <Field label="Title" className="sm:col-span-2">{(a) => <Select {...a} {...register("salutation")} placeholder="—" options={options(DOCTOR_SALUTATIONS, SALUTATION_LABEL)} />}</Field>
      <Field label="First name" required error={errors.firstName?.message} className="sm:col-span-2">{(a) => <Input {...a} {...register("firstName")} />}</Field>
      <Field label="Last name" error={errors.lastName?.message} className="sm:col-span-2">{(a) => <Input {...a} {...register("lastName")} />}</Field>
      <Field label="Gender" required error={errors.gender?.message} className="sm:col-span-3">{(a) => <Select {...a} {...register("gender")} placeholder="Select…" options={options(GENDERS)} />}</Field>
      <Field label="Phone" required error={errors.phone?.message} className="sm:col-span-3">{(a) => <Input {...a} {...register("phone")} type="tel" placeholder="+91 98765 43210" />}</Field>
      <Field label="Primary specialisation" required error={errors.primarySpecialization?.message} className="sm:col-span-6">{(a) => <Input {...a} {...register("primarySpecialization")} placeholder="e.g. Cardiology" />}</Field>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-6">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
        <Button type="submit" loading={isLoading}>Create profile</Button>
      </div>
    </form>
  );
}
