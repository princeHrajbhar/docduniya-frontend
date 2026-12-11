"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { changedFields, splitList, toNumberOrNull } from "@/core/forms";
import { humanize } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select, Switch } from "@/components/ui/Field";
import { CONSULTATION_MODES, SYSTEMS_OF_MEDICINE, options } from "../../constants";
import type { DoctorProfile } from "../api";
import { useDoctorProfileTarget } from "./ProfileTarget";
import { practiceSchema, type PracticeValues } from "./schema";

function toValues(p: DoctorProfile): PracticeValues {
  return {
    primarySpecialization: p.primarySpecialization,
    additionalSpecializations: p.additionalSpecializations.join(", "),
    systemOfMedicine: (p.systemOfMedicine ?? "") as PracticeValues["systemOfMedicine"],
    practiceStartYear: p.practiceStartYear ? String(p.practiceStartYear) : "",
    consultationModes: p.consultationModes as PracticeValues["consultationModes"],
    averageConsultationMinutes: p.averageConsultationMinutes ? String(p.averageConsultationMinutes) : "",
    isAcceptingNewPatients: p.isAcceptingNewPatients ?? true,
    isProfilePublic: p.isProfilePublic ?? false,
  };
}

const toPayload = (v: PracticeValues) => ({
  ...v,
  additionalSpecializations: splitList(v.additionalSpecializations),
  practiceStartYear: toNumberOrNull(v.practiceStartYear),
  averageConsultationMinutes: toNumberOrNull(v.averageConsultationMinutes),
});

export function PracticeForm({ profile }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const { update, updating: isLoading } = useDoctorProfileTarget();
  const initial = toValues(profile);
  const { register, handleSubmit, reset, control, formState: { errors, isDirty } } = useForm<PracticeValues>({ resolver: zodResolver(practiceSchema), values: initial });

  const onSubmit = handleSubmit(async (raw) => {
    const changes = changedFields(toPayload(initial), toPayload(raw));
    // The backend refuses an empty consultation-mode list; null clears it instead.
    if (Array.isArray(changes.consultationModes) && changes.consultationModes.length === 0) changes.consultationModes = null;
    if (Object.keys(changes).length === 0) return reset(raw);
    await run(() => update(changes), { success: "Practice details saved" });
  });

  return (
    <Card>
      <CardHeader title="Practice" description="Your specialisation and how patients can consult you." />
      <CardBody>
        <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
          <Field label="Primary specialisation" required error={errors.primarySpecialization?.message}>{(a) => <Input {...a} {...register("primarySpecialization")} />}</Field>
          <Field label="System of medicine" error={errors.systemOfMedicine?.message}>{(a) => <Select {...a} {...register("systemOfMedicine")} placeholder="—" options={options(SYSTEMS_OF_MEDICINE)} />}</Field>
          <Field label="Other specialisations" hint="Separate with commas." className="sm:col-span-2" error={errors.additionalSpecializations?.message}>{(a) => <Input {...a} {...register("additionalSpecializations")} />}</Field>
          <Field label="Practising since (year)" error={errors.practiceStartYear?.message}>{(a) => <Input {...a} inputMode="numeric" maxLength={4} {...register("practiceStartYear")} placeholder="2012" />}</Field>
          <Field label="Average consultation (minutes)" error={errors.averageConsultationMinutes?.message}>{(a) => <Input {...a} inputMode="numeric" {...register("averageConsultationMinutes")} placeholder="15" />}</Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-medium text-slate-700">Consultation modes</legend>
            <Controller
              control={control}
              name="consultationModes"
              render={({ field }) => (
                <div className="flex flex-wrap gap-x-6 gap-y-3">
                  {CONSULTATION_MODES.map((m) => (
                    <Checkbox key={m} label={humanize(m)} checked={field.value.includes(m)} onChange={(e) => field.onChange(e.target.checked ? [...field.value, m] : field.value.filter((x) => x !== m))} />
                  ))}
                </div>
              )}
            />
          </fieldset>
          <div className="space-y-4 sm:col-span-2">
            <Controller control={control} name="isAcceptingNewPatients" render={({ field }) => <Switch label="Accepting new patients" checked={field.value} onChange={field.onChange} />} />
            <Controller control={control} name="isProfilePublic" render={({ field }) => <Switch label="Show my profile publicly" description="Patients can find you only once your profile is verified." checked={field.value} onChange={field.onChange} />} />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="secondary" onClick={() => reset(initial)} disabled={!isDirty || isLoading}>Discard</Button>
            <Button type="submit" loading={isLoading} disabled={!isDirty}>Save</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
