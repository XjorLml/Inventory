import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/** The browser's user agent, read after hydration (the server has none, so ""). */
export function useUserAgent() {
  return useSyncExternalStore(noSubscribe, () => navigator.userAgent, () => "");
}
