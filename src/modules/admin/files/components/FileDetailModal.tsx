"use client";

import { useState } from "react";
import { formatBytes, formatDateTime } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { useNotify } from "@/core/notifications/useNotify";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { fileKind, useUpdateFileSeoMutation, type FileSeoInput, type ManagedFile } from "../api";
import { FileThumb } from "./FileThumb";

const LIMITS: Record<keyof FileSeoInput, number> = { label: 200, title: 200, description: 1000, altText: 300, caption: 500 };

export function FileDetailModal({ file, onClose, onDelete }: { file: ManagedFile | null; onClose: () => void; onDelete: (file: ManagedFile) => void }) {
  return (
    <Modal open={Boolean(file)} onClose={onClose} size="xl" title={file?.label || file?.asset.originalName || "File"}>
      {file && <FileDetail key={file.id} file={file} onClose={onClose} onDelete={onDelete} />}
    </Modal>
  );
}

function FileDetail({ file, onClose, onDelete }: { file: ManagedFile; onClose: () => void; onDelete: (file: ManagedFile) => void }) {
  const run = useApiAction();
  const notify = useNotify();
  const [save, { isLoading }] = useUpdateFileSeoMutation();
  const { asset } = file;
  const initial: Required<FileSeoInput> = {
    label: file.label ?? "",
    title: asset.title ?? "",
    description: asset.description ?? "",
    altText: asset.altText ?? "",
    caption: asset.caption ?? "",
  };
  const [seo, setSeo] = useState(initial);
  const changes = Object.fromEntries(Object.entries(seo).filter(([k, v]) => v.trim() !== initial[k as keyof FileSeoInput])) as FileSeoInput;
  const dirty = Object.keys(changes).length > 0;

  const copyLink = async () => {
    if (!asset.url) return;
    try {
      await navigator.clipboard.writeText(asset.url);
      notify.success("Link copied", asset.visibility === "private" ? "Signed links expire after about 15 minutes." : undefined);
    } catch {
      notify.warning("Couldn't copy", "Your browser blocked clipboard access.");
    }
  };

  const onSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const body = Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, v.trim()]));
    const ok = await run(() => save({ id: file.id, changes: body }).unwrap(), { success: "Details saved" });
    if (ok) onClose();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {fileKind(asset) === "video" && asset.url ? (
            <video src={asset.url} controls preload="metadata" className="aspect-video w-full bg-black" />
          ) : (
            <FileThumb asset={asset} className="aspect-video w-full object-contain" />
          )}
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="col-span-2"><dt className="text-slate-500">Original name</dt><dd className="break-all font-medium text-slate-900">{asset.originalName}</dd></div>
          <div><dt className="text-slate-500">Type</dt><dd className="text-slate-900">{asset.mimeType}</dd></div>
          <div><dt className="text-slate-500">Size</dt><dd className="text-slate-900">{formatBytes(asset.size)}</dd></div>
          {asset.width && asset.height ? <div><dt className="text-slate-500">Dimensions</dt><dd className="text-slate-900">{asset.width} × {asset.height}</dd></div> : null}
          <div><dt className="text-slate-500">Category</dt><dd><Badge tone="teal">{file.category}</Badge></dd></div>
          <div><dt className="text-slate-500">Visibility</dt><dd><Badge tone={asset.visibility === "public" ? "blue" : "neutral"}>{asset.visibility}</Badge></dd></div>
          <div><dt className="text-slate-500">Uploaded</dt><dd className="text-slate-900">{formatDateTime(file.createdAt)}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-2">
          {asset.url && (
            <>
              <a href={asset.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Open</a>
              <Button size="sm" variant="secondary" onClick={copyLink}>Copy link</Button>
            </>
          )}
          <Button size="sm" variant="danger-outline" onClick={() => onDelete(file)}>Delete</Button>
        </div>
      </div>

      <form onSubmit={onSave} noValidate className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Details & SEO</h3>
        {(["label", "title", "altText", "caption"] as const).map((key) => (
          <Field key={key} label={key === "altText" ? "Alt text" : key[0].toUpperCase() + key.slice(1)}>
            {(a) => <Input {...a} value={seo[key]} maxLength={LIMITS[key]} onChange={(e) => setSeo((s) => ({ ...s, [key]: e.target.value }))} />}
          </Field>
        ))}
        <Field label="Description">
          {(a) => <Textarea {...a} rows={3} value={seo.description} maxLength={LIMITS.description} onChange={(e) => setSeo((s) => ({ ...s, description: e.target.value }))} />}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setSeo(initial)} disabled={!dirty || isLoading}>Reset</Button>
          <Button type="submit" loading={isLoading} disabled={!dirty}>Save details</Button>
        </div>
      </form>
    </div>
  );
}
