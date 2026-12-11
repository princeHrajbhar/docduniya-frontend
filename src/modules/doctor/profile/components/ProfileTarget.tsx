"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRemoveProfileAssetMutation, useSetItemDocumentMutation, useSetProfileAssetMutation, useUpdateDoctorProfileMutation, type DoctorProfileInput, type ProfileAssetSlot } from "../api";

export type CredentialSection = "registrations" | "qualifications";

export type DoctorProfileTarget = {
  /** "me" = the doctor's own profile; "admin" = an admin editing someone's profile. */
  scope: "me" | "admin";
  update: (changes: DoctorProfileInput) => Promise<unknown>;
  updating: boolean;
  setAsset: (slot: ProfileAssetSlot, file: File) => Promise<unknown>;
  removeAsset: (slot: ProfileAssetSlot) => Promise<unknown>;
  assetBusy: boolean;
  setItemDocument: (arg: { section: CredentialSection; itemId: string; file: File }) => Promise<unknown>;
  /** Admin only: verify or reject a single registration / qualification. */
  verifyItem?: (arg: { section: CredentialSection; itemId: string; status: string }) => Promise<unknown>;
  verifyingItem?: boolean;
};

const TargetContext = createContext<DoctorProfileTarget | null>(null);

/** Points the profile cards at another profile (admin). Without it they edit /doctor/profile/me. */
export function DoctorProfileTargetProvider({ value, children }: { value: DoctorProfileTarget; children: ReactNode }) {
  return <TargetContext.Provider value={value}>{children}</TargetContext.Provider>;
}

export function useDoctorProfileTarget(): DoctorProfileTarget {
  const custom = useContext(TargetContext);
  const [update, updating] = useUpdateDoctorProfileMutation();
  const [setAsset, uploading] = useSetProfileAssetMutation();
  const [removeAsset, removing] = useRemoveProfileAssetMutation();
  const [setItemDocument] = useSetItemDocumentMutation();
  return (
    custom ?? {
      scope: "me",
      update: (changes) => update(changes).unwrap(),
      updating: updating.isLoading,
      setAsset: (slot, file) => setAsset({ slot, file }).unwrap(),
      removeAsset: (slot) => removeAsset(slot).unwrap(),
      assetBusy: uploading.isLoading || removing.isLoading,
      setItemDocument: (arg) => setItemDocument(arg).unwrap(),
    }
  );
}
