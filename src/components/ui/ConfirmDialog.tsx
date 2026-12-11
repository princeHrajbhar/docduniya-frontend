"use client";

import { useState, type ReactNode } from "react";
import { Button } from "./Button";
import { Input } from "./Field";
import { Modal } from "./Modal";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<unknown> | void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  tone?: "danger" | "primary";
  /** For destructive actions: the user must type this text to enable the button. */
  confirmText?: string;
  loading?: boolean;
};

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = "Confirm", tone = "danger", confirmText, loading }: ConfirmDialogProps) {
  const [typed, setTyped] = useState("");
  const blocked = Boolean(confirmText) && typed.trim() !== confirmText;

  const close = () => {
    setTyped("");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      size="sm"
      locked={loading}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>Cancel</Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            loading={loading}
            disabled={blocked}
            onClick={async () => {
              await onConfirm();
              setTyped("");
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm text-slate-600">
        <div>{description}</div>
        {confirmText && (
          <label className="block">
            <span className="mb-1.5 block text-slate-700">
              Type <span className="rounded bg-slate-100 px-1 font-mono text-slate-900">{confirmText}</span> to confirm
            </span>
            <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
          </label>
        )}
      </div>
    </Modal>
  );
}
