"use client";

import { useState } from "react";
import { formatDate } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Field";
import type { DoctorProfile } from "../api";
import { useDoctorProfileTarget } from "./ProfileTarget";

const ITEMS = [
  { key: "acceptTerms", stored: "termsAcceptedAt", label: "Terms of service" },
  { key: "acceptPrivacyPolicy", stored: "privacyPolicyAcceptedAt", label: "Privacy policy" },
  { key: "acceptTelemedicineGuidelines", stored: "telemedicineGuidelinesAcceptedAt", label: "Telemedicine Practice Guidelines", hint: "Needed for video, audio or chat consultations." },
] as const;

export function AgreementsCard({ profile }: { profile: DoctorProfile }) {
  const run = useApiAction();
  const { update, updating: isLoading, scope } = useDoctorProfileTarget();
  const readOnly = scope === "admin";
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const pending = ITEMS.filter((i) => !profile.agreements?.[i.stored]);
  const selected = pending.filter((i) => checked[i.key]);

  const accept = async () => {
    const agreements = Object.fromEntries(selected.map((i) => [i.key, true]));
    const ok = await run(() => update({ agreements }), { success: "Thank you, recorded" });
    if (ok !== undefined) setChecked({});
  };

  return (
    <Card>
      <CardHeader title="Agreements" description={readOnly ? "Only the doctor can accept these." : "Terms and privacy acceptance are required for verification."} />
      <CardBody className="space-y-4">
        {ITEMS.map((i) => {
          const at = profile.agreements?.[i.stored];
          if (!at && readOnly) return <p key={i.key} className="flex items-center gap-2 text-sm text-slate-500"><span aria-hidden="true">○</span>{i.label}<span className="text-xs">not accepted</span></p>;
          return at ? (
            <p key={i.key} className="flex items-center gap-2 text-sm text-slate-700"><span className="text-emerald-600" aria-hidden="true">✓</span>{i.label}<span className="text-xs text-slate-500">accepted {formatDate(at)}</span></p>
          ) : (
            <Checkbox key={i.key} label={`I accept the ${i.label}`} description={"hint" in i ? i.hint : undefined} checked={Boolean(checked[i.key])} onChange={(e) => setChecked((c) => ({ ...c, [i.key]: e.target.checked }))} />
          );
        })}
        {!readOnly && pending.length > 0 && (
          <div className="flex justify-end">
            <Button size="sm" onClick={accept} loading={isLoading} disabled={selected.length === 0}>Accept selected</Button>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
