import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { registrationSlice } from "@/modules/auth/registration.slice";
import { sessionSlice } from "@/modules/auth/session.slice";
import { uiSlice } from "@/modules/workspace/ui.slice";
import { api } from "@/shared/api/baseApi";
import type { Session } from "@/shared/types/auth";

const rootReducer = combineReducers({
  session: sessionSlice.reducer,
  ui: uiSlice.reducer,
  registration: registrationSlice.reducer,
  [api.reducerPath]: api.reducer,
});

export function makeStore(session: Session | null = null) {
  return configureStore({
    reducer: rootReducer,
    preloadedState: { session: { user: session } },
    middleware: (defaults) => defaults().concat(api.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore["dispatch"];
