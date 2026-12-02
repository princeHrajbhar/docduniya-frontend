"use client";

import { ErrorScreen } from "@/shared/components/ui/ErrorScreen";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />;
}
