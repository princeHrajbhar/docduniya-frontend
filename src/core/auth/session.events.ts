import { createAction } from "@reduxjs/toolkit";

/** The backend rejected the session and it could not be refreshed. */
export const sessionExpired = createAction("auth/sessionExpired");

/**
 * The user signed out. `origin: "remote"` means another tab did it (received over
 * BroadcastChannel), so it must not be re-broadcast.
 */
export const signedOut = createAction<{ origin: "local" | "remote" } | undefined>("auth/signedOut");
