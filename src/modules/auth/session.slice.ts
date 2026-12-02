import { createSlice } from "@reduxjs/toolkit";
import type { Session } from "@/shared/types/auth";

/** The signed-in account, seeded by the server layout from the session cookie. */
export const sessionSlice = createSlice({
  name: "session",
  initialState: { user: null as Session | null },
  reducers: {},
  selectors: { selectSession: (state) => state.user },
});

export const { selectSession } = sessionSlice.selectors;
