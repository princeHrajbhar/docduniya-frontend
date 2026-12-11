"use client";

import { useApiAction } from "@/core/notifications/useApiAction";
import type { FieldDef, FormValues } from "@/core/fieldDefs";
import { EditableCard } from "@/components/forms/EditableCard";
import type { PatientProfile } from "../api";
import { useProfileSaver } from "./ProfileSaver";

type Props = {
  title: string;
  description?: string;
  fields: readonly FieldDef[];
  profile: PatientProfile;
  /** Cross-field rules the per-field checks can't express. */
  extraValidate?: (values: FormValues) => Record<string, string>;
};

/** A profile card with a read view and an inline editor; saves only what changed. */
export function EditableSection({ title, description, fields, profile, extraValidate }: Props) {
  const run = useApiAction();
  const { save, saving } = useProfileSaver();
  return (
    <EditableCard
      title={title}
      description={description}
      fields={fields}
      source={profile}
      extraValidate={extraValidate}
      saving={saving}
      onSave={(changes) => run(() => save(changes), { success: `${title} saved` })}
    />
  );
}
