"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

const NAVIGATION_TOAST_ID = "dashboard-navigation-loader";

export function useNavigationLoader() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    toast.dismiss(NAVIGATION_TOAST_ID);
  }, [pathname]);

  const navigateWithLoader = (href: string, message = "Opening page...") => {
    if (pathname === href) return;
    toast.loading(message, { id: NAVIGATION_TOAST_ID });
    router.push(href);
  };

  return { navigateWithLoader };
}
