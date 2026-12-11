import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { sessionExpired, signedOut } from "./session.events";
import type { CurrentUser } from "./types";

/**
 * What the client knows about the session. Tokens are NOT stored here (they are httpOnly
 * cookies); only the signed-in user's public profile and permissions, as returned by /auth/me.
 */
export type SessionStatus = "unknown" | "authenticated" | "signedOut" | "expired";

type SessionState = {
  status: SessionStatus;
  user: CurrentUser | null;
};

const initialState: SessionState = { status: "unknown", user: null };

export const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    userLoaded(state, action: PayloadAction<CurrentUser>) {
      state.status = "authenticated";
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionExpired, (state) => {
        state.status = "expired";
        state.user = null;
      })
      .addCase(signedOut, (state) => {
        state.status = "signedOut";
        state.user = null;
      });
  },
  selectors: {
    selectSessionStatus: (state) => state.status,
    selectCurrentUser: (state) => state.user,
  },
});

export const { userLoaded } = sessionSlice.actions;
export const { selectSessionStatus, selectCurrentUser } = sessionSlice.selectors;
