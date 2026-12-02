"use client";

import { pick } from "@/shared/lib/forms";
import { ACCOUNT_STATUSES, VERIFICATION_STATUSES } from "@/shared/lib/options";
import { ActionForm, Grid, Input, Select, TextArea } from "@/shared/ui/forms";
import { Panel, StatusBadge } from "@/shared/ui/ui";

type Send = (body: Record<string, string | null>) => Promise<unknown>;

/** The two admin controls shared by doctor and organization reviews. */
export function DecisionPanels({ verification, status, decide, changeStatus }: { verification: string; status: string; decide: Send; changeStatus: Send }) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel eyebrow="Decision" title="Verification" action={<StatusBadge value={verification} />}>
        <ActionForm submit="Record decision" success="Verification decision recorded." onSubmit={(form) => decide(pick(form, ["status", "notes"]))}>
          <Grid>
            <Select name="status" title="Decision" required options={VERIFICATION_STATUSES} wide />
            <TextArea name="notes" title="Notes" hint="Required when rejecting. The applicant sees this." maxLength={2000} />
          </Grid>
        </ActionForm>
      </Panel>
      <Panel eyebrow="Account control" title="Status" action={<StatusBadge value={status} />}>
        <ActionForm submit="Update status" success="Status updated." tone="secondary" onSubmit={(form) => changeStatus(pick(form, ["status", "reason"]))}>
          <Grid>
            <Select name="status" title="Status" required options={ACCOUNT_STATUSES} defaultValue={status} wide />
            <Input name="reason" title="Reason" hint="Required when deactivating or suspending." maxLength={1000} wide />
          </Grid>
        </ActionForm>
      </Panel>
    </div>
  );
}
