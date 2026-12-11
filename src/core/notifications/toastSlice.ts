import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export type ToastTone = "success" | "error" | "info" | "warning";

export type Toast = {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
  /** Milliseconds; 0 keeps it until dismissed. */
  duration: number;
};

type ToastInput = Omit<Toast, "id" | "duration"> & { duration?: number; id?: string };

const MAX_TOASTS = 4;
const DEFAULT_DURATION: Record<ToastTone, number> = { success: 4000, info: 5000, warning: 6000, error: 7000 };

export const toastSlice = createSlice({
  name: "toasts",
  initialState: [] as Toast[],
  reducers: {
    toastAdded: {
      reducer(state, action: PayloadAction<Toast>) {
        // Same message twice (e.g. many failing requests): keep one.
        const duplicate = state.findIndex((t) => t.title === action.payload.title && t.description === action.payload.description);
        if (duplicate !== -1) state.splice(duplicate, 1);
        state.push(action.payload);
        if (state.length > MAX_TOASTS) state.splice(0, state.length - MAX_TOASTS);
      },
      prepare(input: ToastInput) {
        return { payload: { ...input, id: input.id ?? nanoid(), duration: input.duration ?? DEFAULT_DURATION[input.tone] } };
      },
    },
    toastDismissed(state, action: PayloadAction<string>) {
      return state.filter((t) => t.id !== action.payload);
    },
  },
  selectors: {
    selectToasts: (state) => state,
  },
});

export const { toastAdded, toastDismissed } = toastSlice.actions;
export const { selectToasts } = toastSlice.selectors;
