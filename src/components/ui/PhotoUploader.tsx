"use client";

import { useRef } from "react";
import { formatBytes } from "@/core/format";
import { useNotify } from "@/core/notifications/useNotify";
import { Avatar } from "./Avatar";
import { Button } from "./Button";

type PhotoUploaderProps = {
  name: string;
  src?: string | null;
  maxBytes: number;
  accept: string;
  busy?: boolean;
  onUpload: (file: File) => Promise<unknown>;
  onRemove?: () => Promise<unknown>;
};

/** Avatar with change / remove buttons and client-side size & type checks. */
export function PhotoUploader({ name, src, maxBytes, accept, busy, onUpload, onRemove }: PhotoUploaderProps) {
  const ref = useRef<HTMLInputElement>(null);
  const notify = useNotify();

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    if (!accept.split(",").includes(file.type)) return notify.warning("Unsupported image", "Use a JPG, PNG or WebP image.");
    if (file.size > maxBytes) return notify.warning("Image too large", `The limit is ${formatBytes(maxBytes)}; this one is ${formatBytes(file.size)}.`);
    await onUpload(file);
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar name={name} src={src} size="xl" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" loading={busy} onClick={() => ref.current?.click()}>{src ? "Change photo" : "Upload photo"}</Button>
        {src && onRemove && <Button size="sm" variant="ghost" disabled={busy} onClick={() => onRemove()}>Remove</Button>}
        <input
          ref={ref}
          type="file"
          accept={accept}
          className="sr-only"
          aria-label="Choose a profile photo"
          onChange={(e) => {
            void onPick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <p className="w-full text-xs text-slate-500">JPG, PNG or WebP, up to {formatBytes(maxBytes)}.</p>
      </div>
    </div>
  );
}
