"use client";

import { useRouter } from "next/navigation";
import { QueryState } from "@/shared/ui/data";
import { ActionForm, Grid, Input, Select } from "@/shared/ui/forms";
import { PageHeading, Panel } from "@/shared/ui/ui";
import { useCreateUserMutation, useGetAssignableRolesQuery } from "../api";

export function UserAddScreen() {
  const router = useRouter();
  const [createUser] = useCreateUserMutation();
  return (
    <>
      <PageHeading eyebrow="Access management" title="Create user" description="The account is verified at once and receives a password-setup link by email." />
      <Panel>
        <QueryState query={useGetAssignableRolesQuery()}>
          {(roles) => (
            <ActionForm submit="Create account" className="max-w-2xl" onSubmit={async (form) => { await createUser(Object.fromEntries(form)).unwrap(); router.push("/admin/users"); }}>
              <Grid>
                <Input name="email" title="Email" type="email" required />
                <Select name="role" title="Role" required options={roles.map((r): [string, string] => [r.slug, r.name])} defaultValue="patient" />
                <Input name="password" title="Temporary password" type="password" required minLength={8} autoComplete="new-password" hint="Upper and lower case, a number and a symbol." wide />
              </Grid>
            </ActionForm>
          )}
        </QueryState>
      </Panel>
    </>
  );
}
