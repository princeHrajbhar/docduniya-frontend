"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { withoutEmpty } from "@/core/forms";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { DOCTOR_SALUTATIONS, GENDERS, SALUTATION_LABEL, options } from "../../constants";
import { useCreateDoctorProfileMutation } from "../api";
import { createProfileSchema, type CreateProfileValues } from "./schema";

/** First-run form: the backend needs a profile before anything else in the doctor portal works. */
export function CreateDoctorProfile() {
  const run = useApiAction();
  const [create, { isLoading }] = useCreateDoctorProfileMutation();
  const { register, handleSubmit, formState: { errors } } = useForm<CreateProfileValues>({
    resolver: zodResolver(createProfileSchema),
    defaultValues: { salutation: "dr", firstName: "", lastName: "", phone: "", primarySpecialization: "" },
  });

  const onSubmit = handleSubmit(async (raw) => {
    const values = createProfileSchema.parse(raw);
    await run(() => create(withoutEmpty(values)).unwrap(), { success: "Profile created", errorTitle: "Couldn't create your profile" });
  });

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader title="Set up your doctor profile" description="Start with the basics. You can add registrations, qualifications and more afterwards." />
      <CardBody>
        <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-6">
          <Field label="Title" className="sm:col-span-2">
            {(a) => <Select {...a} {...register("salutation")} placeholder="—" options={options(DOCTOR_SALUTATIONS, SALUTATION_LABEL)} />}
          </Field>
          <Field label="First name" required error={errors.firstName?.message} className="sm:col-span-2">
            {(a) => <Input {...a} {...register("firstName")} autoComplete="given-name" />}
          </Field>
          <Field label="Last name" error={errors.lastName?.message} className="sm:col-span-2">
            {(a) => <Input {...a} {...register("lastName")} autoComplete="family-name" />}
          </Field>
          <Field label="Gender" required error={errors.gender?.message} className="sm:col-span-3">
            {(a) => <Select {...a} {...register("gender")} placeholder="Select…" options={options(GENDERS)} />}
          </Field>
          <Field label="Phone" required error={errors.phone?.message} className="sm:col-span-3">
            {(a) => <Input {...a} {...register("phone")} type="tel" autoComplete="tel" placeholder="+91 98765 43210" />}
          </Field>
          <Field label="Primary specialisation" required error={errors.primarySpecialization?.message} className="sm:col-span-6">
            {(a) => <Input {...a} {...register("primarySpecialization")} placeholder="e.g. Cardiology" />}
          </Field>
          <div className="flex justify-end sm:col-span-6">
            <Button type="submit" loading={isLoading}>Create profile</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
