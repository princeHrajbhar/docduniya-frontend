"use client";

import { useMemo } from "react";
import { errorMessage } from "../api/errors";
import { useAppDispatch } from "../store/hooks";
import { toastAdded, type ToastTone } from "./toastSlice";

/** Toast helpers: `notify.success("Saved")`, `notify.error(err)` (any thrown value). */
export function useNotify() {
  const dispatch = useAppDispatch();
  return useMemo(() => {
    const show = (tone: ToastTone) => (title: string, description?: string) =>
      dispatch(toastAdded({ tone, title, description }));
    return {
      success: show("success"),
      info: show("info"),
      warning: show("warning"),
      error: (error: unknown, title = "Something went wrong") =>
        dispatch(toastAdded({ tone: "error", title, description: errorMessage(error) })),
    };
  }, [dispatch]);
}

export type Notify = ReturnType<typeof useNotify>;
