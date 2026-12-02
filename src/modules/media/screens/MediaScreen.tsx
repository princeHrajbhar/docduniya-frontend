"use client";

import { ListScreen } from "@/shared/ui/data";
import { ActionButton, ActionForm, Grid, Input } from "@/shared/ui/forms";
import { ExternalFile, formatDate, Panel } from "@/shared/ui/ui";
import { useDeleteAssetMutation, useListAssetsQuery, useUploadAssetMutation, type Asset } from "../api";

export function MediaScreen() {
  const [upload] = useUploadAssetMutation();
  const [remove] = useDeleteAssetMutation();
  return (
    <div className="space-y-6">
      <ListScreen<Asset>
        eyebrow="File management"
        title="Media library"
        description="Images and documents used across DocDuniya."
        panelTitle="Files"
        useList={useListAssetsQuery}
        head={["File", "Type", "Module", "Added", ""]}
        empty="No files yet"
        row={(a) => {
          const id = a.id ?? a._id ?? "";
          return {
            key: id,
            cells: [
              <span key="n"><span className="dd-text block font-bold">{a.originalName}</span><ExternalFile url={a.url}>Open</ExternalFile></span>,
              a.mimeType,
              a.module ?? "—",
              formatDate(a.createdAt),
              <ActionButton key="d" action={() => remove(id).unwrap()} confirm="Confirm delete">Delete</ActionButton>,
            ],
          };
        }}
      />
      <Panel title="Upload">
        <ActionForm submit="Upload file" success="File uploaded." resetOnSuccess className="max-w-3xl" onSubmit={(form) => upload(form).unwrap()}>
          <Grid>
            <Input name="file" title="File" type="file" required wide />
            <Input name="title" title="Title" maxLength={200} />
            <Input name="alt" title="Alt text" hint="Required for images: describe what the picture shows." maxLength={300} />
            <Input name="module" title="Module" hint="Folder grouping, e.g. general" defaultValue="general" required maxLength={100} />
          </Grid>
        </ActionForm>
      </Panel>
    </div>
  );
}
