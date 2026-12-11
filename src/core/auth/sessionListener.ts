import { createListenerMiddleware } from "@reduxjs/toolkit";
import { baseApi } from "../api/baseApi";
import { toastAdded } from "../notifications/toastSlice";
import { broadcastSignOut } from "./crossTab";
import { sessionExpired, signedOut } from "./session.events";

/** Side effects of session changes, kept out of components. */
export const sessionListener = createListenerMiddleware();

sessionListener.startListening({
  actionCreator: signedOut,
  effect: (action, api) => {
    // Drop every cached response so no previous user's data can be shown.
    api.dispatch(baseApi.util.resetApiState());
    if (action.payload?.origin !== "remote") broadcastSignOut();
  },
});

sessionListener.startListening({
  actionCreator: sessionExpired,
  effect: (_action, api) => {
    const original = api.getOriginalState() as { session?: { status?: string } };
    api.dispatch(baseApi.util.resetApiState());
    if (original.session?.status === "authenticated") {
      api.dispatch(
        toastAdded({ tone: "warning", title: "Session expired", description: "For your security, please sign in again." }),
      );
    }
  },
});
