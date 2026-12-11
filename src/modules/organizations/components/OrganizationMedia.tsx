"use client";

import { useState } from "react";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FilePickButton } from "@/components/ui/FilePickButton";
import { PhotoUploader } from "@/components/ui/PhotoUploader";
import { IMAGE_UPLOAD, LIMITS, type OrganizationScope } from "../constants";
import { useAddOrganizationPhotoMutation, useRemoveOrganizationAssetMutation, useRemoveOrganizationPhotoMutation, useSetOrganizationAssetMutation, type Organization } from "../api";

/** Logo, cover photo and gallery. */
export function OrganizationMedia({ organization: o, scope }: { organization: Organization; scope: OrganizationScope }) {
  const run = useApiAction();
  const [setAsset, setting] = useSetOrganizationAssetMutation();
  const [removeAsset, removing] = useRemoveOrganizationAssetMutation();
  const [addPhoto, adding] = useAddOrganizationPhotoMutation();
  const [removePhoto, removingPhoto] = useRemoveOrganizationPhotoMutation();
  const [removeIndex, setRemoveIndex] = useState<number | null>(null);
  const busy = setting.isLoading || removing.isLoading;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Logo" description="Square images look best." />
        <CardBody>
          <PhotoUploader name={o.name} src={o.logo?.url} maxBytes={IMAGE_UPLOAD.maxBytes} accept={IMAGE_UPLOAD.accept} busy={busy}
            onUpload={(file) => run(() => setAsset({ scope, id: o.id, slot: "logo", file }).unwrap(), { success: "Logo updated", errorTitle: "Upload failed" })}
            onRemove={o.logo?.url ? () => run(() => removeAsset({ scope, id: o.id, slot: "logo" }).unwrap(), { success: "Logo removed" }) : undefined} />
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Cover photo" />
        <CardBody className="space-y-3">
          {o.coverPhoto?.url ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed storage URLs change; next/image would need every host configured
            <img src={o.coverPhoto.url} alt="" className="h-40 w-full rounded-xl object-cover" />
          ) : (
            <div className="flex h-40 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500">No cover photo</div>
          )}
          <div className="flex gap-2">
            <FilePickButton label={o.coverPhoto?.url ? "Replace" : "Upload"} accept={IMAGE_UPLOAD.accept} maxBytes={IMAGE_UPLOAD.maxBytes} loading={setting.isLoading && setting.originalArgs?.slot === "cover-photo"}
              onPick={(file) => run(() => setAsset({ scope, id: o.id, slot: "cover-photo", file }).unwrap(), { success: "Cover photo updated", errorTitle: "Upload failed" })} />
            {o.coverPhoto?.url && <Button size="sm" variant="ghost" loading={removing.isLoading} onClick={() => run(() => removeAsset({ scope, id: o.id, slot: "cover-photo" }).unwrap(), { success: "Cover photo removed" })}>Remove</Button>}
          </div>
        </CardBody>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader
          title="Photos"
          description={`${o.photos.length} of ${LIMITS.photos}`}
          actions={<FilePickButton label="Add photo" accept={IMAGE_UPLOAD.accept} maxBytes={IMAGE_UPLOAD.maxBytes} loading={adding.isLoading} onPick={(file) => (o.photos.length >= LIMITS.photos ? undefined : run(() => addPhoto({ scope, id: o.id, file }).unwrap(), { success: "Photo added", errorTitle: "Upload failed" }))} />}
        />
        <CardBody>
          {o.photos.length === 0 ? (
            <p className="text-sm text-slate-500">No photos yet. Show patients the reception, rooms and equipment.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {o.photos.map((p, i) => (
                <li key={p.storageKey ?? i} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
                  <img src={p.url ?? ""} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                  <button type="button" onClick={() => setRemoveIndex(i)} className="absolute top-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-rose-700 shadow">Remove</button>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
      <ConfirmDialog
        open={removeIndex !== null}
        onClose={() => setRemoveIndex(null)}
        title="Remove this photo?"
        description="It is deleted from storage."
        confirmLabel="Remove photo"
        loading={removingPhoto.isLoading}
        onConfirm={async () => {
          if (removeIndex === null) return;
          const ok = await run(() => removePhoto({ scope, id: o.id, index: removeIndex }).unwrap(), { success: "Photo removed" });
          if (ok !== undefined) setRemoveIndex(null);
        }}
      />
    </div>
  );
}
