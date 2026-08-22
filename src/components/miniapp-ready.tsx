"use client";
import { useEffect } from "react";
import { sdk } from "@farcaster/miniapp-sdk";

export function MiniAppReady() {
  useEffect(() => {
    (async () => {
      try {
        if (await sdk.isInMiniApp()) await sdk.actions.ready();
      } catch {
        // Ignore non-Farcaster contexts.
      }
    })();
  }, []);
  return null;
}
