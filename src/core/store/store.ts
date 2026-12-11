import { combineSlices, configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { baseApi } from "../api/baseApi";
import { sessionSlice } from "../auth/sessionSlice";
import { toastSlice } from "../notifications/toastSlice";
import { sessionListener } from "../auth/sessionListener";

const rootReducer = combineSlices(baseApi, sessionSlice, toastSlice);

/** A new store per browser session (never shared between server requests). */
export function makeStore() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().prepend(sessionListener.middleware).concat(baseApi.middleware),
    devTools: process.env.NODE_ENV !== "production",
  });
  setupListeners(store.dispatch);
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore["dispatch"];
