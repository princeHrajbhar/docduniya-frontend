"use client";

import { useRef, useState } from "react";
import { formatBytes } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/components/ui/cn";
import { FILE_RULES, useUploadFileMutation } from "../api";

const CATEGORY_RE = /^[a-z0-9][a-z0-9-_ ]{0,79}$/i;

/** Mirrors the backend's limits so people get an instant answer instead of a failed upload. */
function checkFile(file: File): string | undefined {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(FILE_RULES.extensions as readonly string[]).includes(ext)) return `.${ext || "?"} files aren't allowed. Allowed: ${FILE_RULES.extensions.join(", ")}.`;
  if (file.size > FILE_RULES.maxBytes) return `This file is ${formatBytes(file.size)}. The limit is ${formatBytes(FILE_RULES.maxBytes)}.`;
  if (file.size === 0) return "This file is empty.";
  return undefined;
}

export function UploadFileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const run = useApiAction();
  const [upload, { isLoading }] = useUploadFileMutation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const [fields, setFields] = useState({ category: "general", label: "", visibility: "private", title: "", altText: "", description: "", optimizeImage: true });
  const [categoryError, setCategoryError] = useState<string>();

  const isImage = file?.type.startsWith("image/");
  const set = <K extends keyof typeof fields>(key: K, value: (typeof fields)[K]) => setFields((f) => ({ ...f, [key]: value }));

  const pick = (picked: File | undefined) => {
    if (!picked) return;
    const problem = checkFile(picked);
    setFileError(problem);
    setFile(problem ? null : picked);
  };

  const reset = () => {
    setFile(null);
    setFileError(undefined);
    setCategoryError(undefined);
    setFields({ category: "general", label: "", visibility: "private", title: "", altText: "", description: "", optimizeImage: true });
  };
  const close = () => {
    if (isLoading) return;
    reset();
    onClose();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) return setFileError("Choose a file to upload.");
    const category = fields.category.trim() || "general";
    if (!CATEGORY_RE.test(category)) return setCategoryError("Use letters, numbers, spaces, - or _ (max 80).");
    setCategoryError(undefined);

    const body = new FormData();
    body.append("file", file);
    body.append("category", category);
    body.append("visibility", fields.visibility);
    for (const key of ["label", "title", "altText", "description"] as const) {
      const value = fields[key].trim();
      if (value) body.append(key, value);
    }
    if (isImage) body.append("optimizeImage", String(fields.optimizeImage));

    const ok = await run(() => upload(body).unwrap(), { success: `${file.name} uploaded`, errorTitle: "Upload failed" });
    if (ok) {
      reset();
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      locked={isLoading}
      size="lg"
      title="Upload a file"
      description={`Up to ${formatBytes(FILE_RULES.maxBytes)}. Images, PDFs, documents, archives and video.`}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={isLoading}>Cancel</Button>
          <Button type="submit" form="upload-form" loading={isLoading} disabled={!file}>Upload</Button>
        </>
      }
    >
      <form id="upload-form" onSubmit={submit} noValidate className="space-y-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files[0]);
          }}
          className={cn(
            "flex flex-col items-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition",
            dragging ? "border-teal-500 bg-teal-50" : fileError ? "border-rose-300 bg-rose-50/50" : "border-slate-300 bg-slate-50",
          )}
        >
          <Icon name="upload" className="h-8 w-8 text-slate-400" />
          {file ? (
            <p className="mt-3 text-sm">
              <span className="font-medium text-slate-900">{file.name}</span>
              <span className="text-slate-500"> · {formatBytes(file.size)}</span>
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-600">Drag a file here, or</p>
          )}
          <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => inputRef.current?.click()}>
            {file ? "Choose another" : "Browse files"}
          </Button>
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            accept={FILE_RULES.extensions.map((e) => `.${e}`).join(",")}
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {fileError && <p role="alert" className="mt-3 text-xs font-medium text-rose-600">{fileError}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" error={categoryError} hint="Groups files for filtering, e.g. banners, reports.">
            {(a) => <Input {...a} value={fields.category} onChange={(e) => set("category", e.target.value)} maxLength={80} />}
          </Field>
          <Field label="Visibility" hint="Private files are only reachable through short-lived signed links.">
            {(a) => (
              <Select {...a} value={fields.visibility} onChange={(e) => set("visibility", e.target.value)} options={[{ value: "private", label: "Private" }, { value: "public", label: "Public" }]} />
            )}
          </Field>
          <Field label="Label">
            {(a) => <Input {...a} value={fields.label} onChange={(e) => set("label", e.target.value)} maxLength={200} placeholder="Internal name" />}
          </Field>
          <Field label="Title">
            {(a) => <Input {...a} value={fields.title} onChange={(e) => set("title", e.target.value)} maxLength={200} />}
          </Field>
        </div>
        {isImage && (
          <Field label="Alt text" hint="Describes the image for screen readers and search engines.">
            {(a) => <Input {...a} value={fields.altText} onChange={(e) => set("altText", e.target.value)} maxLength={300} />}
          </Field>
        )}
        <Field label="Description">
          {(a) => <Textarea {...a} value={fields.description} onChange={(e) => set("description", e.target.value)} rows={2} maxLength={1000} />}
        </Field>
        {isImage && <Checkbox label="Optimise image" description="Compress and resize before storing." checked={fields.optimizeImage} onChange={(e) => set("optimizeImage", e.target.checked)} />}
      </form>
    </Modal>
  );
}
