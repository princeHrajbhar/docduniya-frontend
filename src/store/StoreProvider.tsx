"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { readUiPreferences, saveUiPreferences, uiSlice } from "@/modules/workspace/ui.slice";
import type { Session } from "@/shared/types/auth";
import { makeStore } from "./store";

/** One store per mounted layout, so nothing is shared between requests or accounts. */
export function StoreProvider({ session = null, children }: { session?: Session | null; children: ReactNode }) {
  const [store] = useState(() => makeStore(session));

  useEffect(() => {
    store.dispatch(uiSlice.actions.restore(readUiPreferences()));
    return store.subscribe(() => saveUiPreferences(store.getState().ui));
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
