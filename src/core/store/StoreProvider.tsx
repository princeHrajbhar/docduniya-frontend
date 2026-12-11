"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { baseApi } from "../api/baseApi";
import { subscribeToSignOut } from "../auth/crossTab";
import { signedOut } from "../auth/session.events";
import { Toaster } from "../notifications/Toaster";
import { makeStore } from "./store";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(() => ({ store: makeStore(), api: baseApi }));

  // Hot reload (dev only) can re-evaluate baseApi and give it a new identity while React keeps
  // this component's state. The old store's RTK Query middleware would then not know the new
  // endpoints ("middleware has not been added", "reading 'invalidatesTags'"). Rebuild the store
  // whenever the API instance changes. In production this never runs.
  let { store } = current;
  if (current.api !== baseApi) {
    store = makeStore();
    setCurrent({ store, api: baseApi });
  }

  // Signing out in one tab signs out every tab.
  useEffect(() => subscribeToSignOut(() => store.dispatch(signedOut({ origin: "remote" }))), [store]);

  return (
    <Provider store={store}>
      {children}
      <Toaster />
    </Provider>
  );
}
