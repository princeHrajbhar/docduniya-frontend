/** Keeps sign-out in sync across tabs of the same browser. */
const CHANNEL = "docduniya-auth";

type Message = { type: "signed-out" };

function channel(): BroadcastChannel | null {
  return typeof window !== "undefined" && "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL) : null;
}

export function broadcastSignOut(): void {
  const ch = channel();
  ch?.postMessage({ type: "signed-out" } satisfies Message);
  ch?.close();
}

export function subscribeToSignOut(onSignOut: () => void): () => void {
  const ch = channel();
  if (!ch) return () => {};
  ch.onmessage = (event: MessageEvent<Message>) => {
    if (event.data?.type === "signed-out") onSignOut();
  };
  return () => ch.close();
}
