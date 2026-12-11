"use client";

import { useRef } from "react";
import { formatBytes } from "@/core/format";
import { useNotify } from "@/core/notifications/useNotify";
import { Button } from "./Button";

type Props = { label: string; accept: string; maxBytes: number; loading?: boolean; onPick: (file: File) => unknown; size?: "sm" | "md" };

/** A button that opens the file chooser and rejects wrong types / oversize files before uploading. */
export function FilePickButton({ label, accept, maxBytes, loading, onPick, size = "sm" }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const notify = useNotify();
  return (
    <>
      <Button size={size} variant="secondary" loading={loading} onClick={() => ref.current?.click()}>{label}</Button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (!accept.split(",").includes(file.type)) return notify.warning("Unsupported file type", "Use an image or PDF.");
          if (file.size > maxBytes) return notify.warning("File too large", `The limit is ${formatBytes(maxBytes)}.`);
          onPick(file);
        }}
      />
    </>
  );
}
