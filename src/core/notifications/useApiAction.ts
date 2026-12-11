"use client";

import { useCallback } from "react";
import { useNotify } from "./useNotify";

type Options<T> = {
  /** Toast title on success; a function receives the result. Omit for no success toast. */
  success?: string | ((result: T) => string);
  /** Toast title on failure. */
  errorTitle?: string;
  onSuccess?: (result: T) => void;
};

/**
 * Runs an API call (`mutation(args).unwrap()`) with consistent toasts. Returns the result,
 * or `undefined` when it failed (the error has already been shown).
 */
export function useApiAction() {
  const notify = useNotify();
  return useCallback(
    async <T>(run: () => Promise<T>, options: Options<T> = {}): Promise<T | undefined> => {
      try {
        const result = await run();
        if (options.success) notify.success(typeof options.success === "function" ? options.success(result) : options.success);
        options.onSuccess?.(result);
        return result;
      } catch (error) {
        notify.error(error, options.errorTitle);
        return undefined;
      }
    },
    [notify],
  );
}
