"use client";

import { useRouter } from "next/navigation";
import { ActionForm } from "@/shared/ui/forms";
import { PageHeading, Panel } from "@/shared/ui/ui";
import { useCreateOrganizationMutation } from "../api";
import { OrganizationFields } from "../fields";
import { organizationBody } from "../mappers";

export function OrganizationNewScreen() {
  const router = useRouter();
  const [create] = useCreateOrganizationMutation();
  return (
    <>
      <PageHeading eyebrow="Practice" title="Register an organization" description="It stays private until an admin verifies it. After saving, upload the registration certificate and submit it." />
      <Panel>
        <ActionForm submit="Create organization" className="max-w-4xl" onSubmit={async (form) => router.push(`/doctor/organizations/${(await create(organizationBody(form, false)).unwrap()).id}`)}>
          <OrganizationFields />
        </ActionForm>
      </Panel>
    </>
  );
}
