"use client";

import { useState } from "react";
import { compact, toPayload, validate, type FormValues } from "@/core/fieldDefs";
import { formatBytes } from "@/core/format";
import { useApiAction } from "@/core/notifications/useApiAction";
import { FieldGrid } from "@/components/forms/FieldGrid";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { DOCUMENT_UPLOAD, type DiagnosisPerspective } from "../constants";
import { DOCUMENT_FIELDS } from "../fields";
import { useAddDiagnosisDocumentMutation, type DocumentMeta } from "../api";

/** Attach a report / prescription / discharge summary to a record. */
export function DocumentUploadModal({ perspective, recordId, open, onClose }: { perspective: DiagnosisPerspective; recordId: string; open: boolean; onClose: () => void }) {
  const run = useApiAction();
  const [upload, { isLoading }] = useAddDiagnosisDocumentMutation();
  const [file, setFile] = useState<File | null>(null);
  const [values, setValues] = useState<FormValues>({ type: "lab_report" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(DOCUMENT_FIELDS, values);
    if (!file) found.file = "Choose a file";
    else if (file.size > DOCUMENT_UPLOAD.maxBytes) found.file = `Max ${formatBytes(DOCUMENT_UPLOAD.maxBytes)}`;
    else if (!DOCUMENT_UPLOAD.accept.split(",").includes(file.type)) found.file = "Use a PDF, JPG, PNG or WebP file";
    setErrors(found);
    if (Object.keys(found).length) return;
    const meta = compact(toPayload(DOCUMENT_FIELDS, values)) as DocumentMeta;
    const ok = await run(() => upload({ perspective, id: recordId, file: file!, meta }).unwrap(), { success: "Document uploaded", errorTitle: "Upload failed" });
    if (ok) {
      setFile(null);
      setValues({ type: "lab_report" });
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Upload document" description="PDF or image, up to 10 MB.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="doc-file" className="text-sm font-medium text-slate-700">File</label>
          <input id="doc-file" type="file" accept={DOCUMENT_UPLOAD.accept} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:font-medium file:text-teal-700" />
          {errors.file && <p className="mt-1 text-xs text-rose-600">{errors.file}</p>}
        </div>
        <FieldGrid fields={DOCUMENT_FIELDS} values={values} errors={errors} onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))} />
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" loading={isLoading}>Upload</Button>
        </div>
      </form>
    </Modal>
  );
}
