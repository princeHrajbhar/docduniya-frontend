"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { compact, nest, toPayload, validate, type FieldDef, type FormValues } from "@/core/fieldDefs";
import { useApiAction } from "@/core/notifications/useApiAction";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { UserPicker } from "@/modules/admin/users/components/UserPicker";
import { POSTAL_CODE, ADDRESS_FIELDS, CONTACT_FIELDS, IDENTITY_FIELDS } from "../fields";
import type { OrganizationScope } from "../constants";
import { useCreateOrganizationMutation } from "../api";

const BASICS: readonly FieldDef[] = [...IDENTITY_FIELDS.filter((f) => ["name", "type", "ownershipType", "tagline"].includes(f.name)), ...CONTACT_FIELDS.filter((f) => ["phone", "email"].includes(f.name))];
const ADDRESS = ADDRESS_FIELDS.filter((f) => f.name !== "directions");

/** Create an organization. Doctors own what they create; admins pick the owning doctor. */
export function CreateOrganizationForm({ scope, hrefBase }: { scope: OrganizationScope; hrefBase: string }) {
  const router = useRouter();
  const run = useApiAction();
  const [create, { isLoading }] = useCreateOrganizationMutation();
  const [values, setValues] = useState<FormValues>({ "address.country": "India" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [owner, setOwner] = useState<{ id: string; email: string } | null>(null);
  const fields = [...BASICS, ...ADDRESS];
  const onChange = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(fields, values);
    const postal = String(values["address.postalCode"] ?? "").trim();
    if (postal && !POSTAL_CODE.test(postal)) found["address.postalCode"] = "Enter a valid postal code";
    if (scope === "admin" && !owner) found.owner = "Choose the doctor who will own it";
    setErrors(found);
    if (Object.keys(found).length) return;
    const body = nest(compact(toPayload(fields, values)));
    const created = await run(() => create({ scope, body: scope === "admin" ? { ownerUserId: owner!.id, ...body } : body }).unwrap(), {
      success: "Organization created",
      errorTitle: "Couldn't create the organization",
    });
    if (created) router.push(`${hrefBase}/${created.id}`);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {scope === "admin" && (
        <Card>
          <CardHeader title="Owner" description="The doctor account that will manage this organization." />
          <CardBody><UserPicker label="Owning doctor" role="doctor" value={owner} onChange={setOwner} error={errors.owner} /></CardBody>
        </Card>
      )}
      <Card>
        <CardHeader title="Basics" />
        <CardBody><FieldGrid fields={BASICS} values={values} errors={errors} onChange={onChange} /></CardBody>
      </Card>
      <Card>
        <CardHeader title="Address" description="Where patients go." />
        <CardBody><FieldGrid fields={ADDRESS} values={values} errors={errors} onChange={onChange} /></CardBody>
      </Card>
      <p className="text-sm text-slate-500">New organizations start unverified and unlisted. Add the registration number and certificate, then submit for verification.</p>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => router.back()} disabled={isLoading}>Cancel</Button>
        <Button type="submit" loading={isLoading}>Create organization</Button>
      </div>
    </form>
  );
}
