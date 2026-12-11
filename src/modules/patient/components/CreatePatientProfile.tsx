"use client";

import { useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { compact, toPayload, validate, type FieldDef, type FormValues } from "@/core/fieldDefs";
import { useCreatePatientProfileMutation } from "../api";
import { BLOOD_GROUPS, GENDERS } from "../constants";

export const CREATE_PATIENT_FIELDS: FieldDef[] = [
  { name: "firstName", label: "First name", required: true, maxLength: 100 },
  { name: "lastName", label: "Last name", maxLength: 100 },
  { name: "gender", label: "Gender", kind: "select", options: GENDERS, required: true },
  { name: "dateOfBirth", label: "Date of birth", kind: "date", required: true, past: true },
  { name: "phone", label: "Mobile number", kind: "tel", required: true, placeholder: "+91 98765 43210" },
  { name: "bloodGroup", label: "Blood group", kind: "select", options: BLOOD_GROUPS },
];

/** First visit: the backend needs these four fields before anything else can be saved. */
export function CreatePatientProfile() {
  const run = useApiAction();
  const [create, { isLoading }] = useCreatePatientProfileMutation();
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(CREATE_PATIENT_FIELDS, values);
    setErrors(found);
    if (Object.keys(found).length) return;
    await run(() => create(compact(toPayload(CREATE_PATIENT_FIELDS, values))).unwrap(), { success: "Welcome! Your profile is ready", errorTitle: "Couldn't create your profile" });
  };

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader title="Create your health profile" description="Doctors use this to prepare for your visit. It's private: only you and the doctors you book can see it." />
      <CardBody>
        <form onSubmit={submit} noValidate className="space-y-6">
          <FieldGrid fields={CREATE_PATIENT_FIELDS} values={values} errors={errors} onChange={(n, v) => setValues((s) => ({ ...s, [n]: v }))} />
          <div className="flex justify-end">
            <Button type="submit" loading={isLoading}>Create profile</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
