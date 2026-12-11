import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PERMISSIONS } from "@/core/auth/types";
import { UserDetailPage } from "@/modules/admin/users/components/UserDetailPage";
import { RequirePermission } from "@/modules/auth/guards/RequirePermission";

export const metadata: Metadata = { title: "User" };

export default async function AdminUserPage({ params }: PageProps<"/admin/users/[id]">) {
  const { id } = await params;
  // Backend ids are Mongo ObjectIds; reject anything else before it reaches the API.
  if (!/^[0-9a-f]{24}$/i.test(id)) notFound();
  return (
    <RequirePermission permission={PERMISSIONS.USERS_MANAGE}>
      <UserDetailPage userId={id} />
    </RequirePermission>
  );
}
