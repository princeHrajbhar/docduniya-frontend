"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { changedFields, splitList } from "@/core/forms";
import { toDateInput } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { DOCTOR_SALUTATIONS, GENDERS, SALUTATION_LABEL, options } from "../../constants";
import type { DoctorProfile } from "../api";
import { useDoctorProfileTarget } from "./ProfileTarget";
import { basicInfoSchema, type BasicInfoValues } from "./schema";

function toValues(p: DoctorProfile & { alternatePhone?: string }): BasicInfoValues {
  return {
    salutation: (p.salutation ?? "") as BasicInfoValues["salutation"],
    firstName: p.firstName,
    middleName: p.middleName ?? "",
    lastName: p.lastName ?? "",
    gender: p.gender as BasicInfoValues["gender"],
    dateOfBirth: toDateInput(p.dateOfBirth),
    phone: p.phone,
    alternatePhone: p.alternatePhone ?? "",
    email: p.email ?? "",
    headline: p.headline ?? "",
    bio: p.bio ?? "",
    languagesSpoken: p.languagesSpoken.join(", "),
  };
}

export function BasicInfoForm({ profile }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const { update, updating: isLoading } = useDoctorProfileTarget();
  const initial = toValues(profile);
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<BasicInfoValues>({ resolver: zodResolver(basicInfoSchema), values: initial });

  const onSubmit = handleSubmit(async (raw) => {
    const parsed = basicInfoSchema.parse(raw);
    const next = { ...parsed, languagesSpoken: splitList(parsed.languagesSpoken) };
    // Compare like with like: normalise the stored values the same way (legacy data may not pass the schema).
    const base = { ...(basicInfoSchema.safeParse(initial).data ?? initial), languagesSpoken: profile.languagesSpoken };
    const changes = changedFields(base, next);
    if (Object.keys(changes).length === 0) return reset(raw);
    await run(() => update(changes), { success: "Personal details saved" });
  });

  return (
    <Card>
      <CardHeader title="Personal details" description="Shown on your public profile, except date of birth and alternate phone." />
      <CardBody>
        <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-6">
          <Field label="Title" className="sm:col-span-2">{(a) => <Select {...a} {...register("salutation")} placeholder="—" options={options(DOCTOR_SALUTATIONS, SALUTATION_LABEL)} />}</Field>
          <Field label="First name" required error={errors.firstName?.message} className="sm:col-span-2">{(a) => <Input {...a} {...register("firstName")} />}</Field>
          <Field label="Middle name" error={errors.middleName?.message} className="sm:col-span-2">{(a) => <Input {...a} {...register("middleName")} />}</Field>
          <Field label="Last name" error={errors.lastName?.message} className="sm:col-span-2">{(a) => <Input {...a} {...register("lastName")} />}</Field>
          <Field label="Gender" required error={errors.gender?.message} className="sm:col-span-2">{(a) => <Select {...a} {...register("gender")} options={options(GENDERS)} />}</Field>
          <Field label="Date of birth" error={errors.dateOfBirth?.message} className="sm:col-span-2">{(a) => <Input {...a} type="date" {...register("dateOfBirth")} />}</Field>
          <Field label="Phone" required error={errors.phone?.message} className="sm:col-span-3">{(a) => <Input {...a} type="tel" {...register("phone")} />}</Field>
          <Field label="Alternate phone" error={errors.alternatePhone?.message} className="sm:col-span-3">{(a) => <Input {...a} type="tel" {...register("alternatePhone")} />}</Field>
          <Field label="Public email" error={errors.email?.message} hint="Optional contact email for patients." className="sm:col-span-6">{(a) => <Input {...a} type="email" {...register("email")} />}</Field>
          <Field label="Headline" error={errors.headline?.message} className="sm:col-span-6">{(a) => <Input {...a} {...register("headline")} placeholder="e.g. Interventional cardiologist with 12 years' experience" />}</Field>
          <Field label="About you" error={errors.bio?.message} className="sm:col-span-6">{(a) => <Textarea {...a} rows={4} {...register("bio")} />}</Field>
          <Field label="Languages" hint="Separate with commas." error={errors.languagesSpoken?.message} className="sm:col-span-6">{(a) => <Input {...a} {...register("languagesSpoken")} placeholder="English, Hindi" />}</Field>
          <div className="flex justify-end gap-2 sm:col-span-6">
            <Button variant="secondary" onClick={() => reset(initial)} disabled={!isDirty || isLoading}>Discard</Button>
            <Button type="submit" loading={isLoading} disabled={!isDirty}>Save</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
