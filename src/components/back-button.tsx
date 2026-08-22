"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    setCanGoBack(Boolean(window.history.state?.idx > 0));
  }, [pathname]);

  if (pathname === "/") return null;

  function goBack() {
    if (canGoBack) router.back();
    else router.push("/");
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <button onClick={goBack} type="button" className="btn-ghost !px-4 !py-2 text-sm">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
    </div>
  );
}
