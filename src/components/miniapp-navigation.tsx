"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { sdk } from "@farcaster/miniapp-sdk";

export function MiniAppNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (!(await sdk.isInMiniApp())) return;
        if (pathname === "/") {
          await sdk.back.hide();
          return;
        }

        sdk.back.onback = () => {
          if (!cancelled) router.back();
        };
        await Promise.all([
          sdk.back.show(),
          sdk.back.enableWebNavigation()
        ]);
      } catch {
        // Browser contexts and hosts without back navigation are ignored.
      }
    })();

    return () => { cancelled = true; };
  }, [pathname, router]);

  return null;
}
