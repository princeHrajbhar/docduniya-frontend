"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRemovePatientPhotoMutation, useSetPatientPhotoMutation, useUpdatePatientProfileMutation } from "../api";

export type ProfileSaver = {
  save: (changes: Record<string, unknown>) => Promise<unknown>;
  saving: boolean;
  setPhoto: (file: File) => Promise<unknown>;
  removePhoto: () => Promise<unknown>;
  photoBusy: boolean;
};

const SaverContext = createContext<ProfileSaver | null>(null);

/**
 * Lets the profile sections save somewhere other than the patient's own profile
 * (admins editing /patient/profile/admin/:id). Without a provider they save to /me.
 */
export function ProfileSaverProvider({ value, children }: { value: ProfileSaver; children: ReactNode }) {
  return <SaverContext.Provider value={value}>{children}</SaverContext.Provider>;
}

export function useProfileSaver(): ProfileSaver {
  const custom = useContext(SaverContext);
  const [update, updating] = useUpdatePatientProfileMutation();
  const [setPhoto, uploading] = useSetPatientPhotoMutation();
  const [removePhoto, removing] = useRemovePatientPhotoMutation();
  return (
    custom ?? {
      save: (changes) => update(changes).unwrap(),
      saving: updating.isLoading,
      setPhoto: (file) => setPhoto(file).unwrap(),
      removePhoto: () => removePhoto().unwrap(),
      photoBusy: uploading.isLoading || removing.isLoading,
    }
  );
}
