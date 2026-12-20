"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { getMe } from "@/lib/api";
import { clearToken, getToken } from "@/lib/session";

export function AuthGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    let active = true;
    const token = getToken();
    const next = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

    if (!token) {
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return () => {
        active = false;
      };
    }

    (async () => {
      try {
        await getMe();
      } catch {
        clearToken();
        if (active) router.replace(`/login?next=${encodeURIComponent(next)}`);
      }
    })();

    return () => {
      active = false;
    };
  }, [pathname, router, searchParams]);

  return children;
}
