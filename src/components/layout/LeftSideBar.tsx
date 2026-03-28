"use client"
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Settings } from "lucide-react";
import { toast } from "sonner";

import { navLinks } from "@/libs/constants";
import { logoutRequest } from "@/lib/auth";
import { getErrorMessage } from "@/utils/errorMessage";

const LeftSideBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const navToastId = "dashboard-navigation-loader";

  useEffect(() => {
    toast.dismiss(navToastId);
  }, [pathname]);

  const showNavigationLoader = (target: string, message = "Opening page...") => {
    if (target === pathname) return;
    toast.loading(message, { id: navToastId });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutRequest();
    } catch (err) {
      console.error("Logout failed", err);
      toast.error(getErrorMessage(err, "We could not sign you out right now. Please try again."));
    } finally {
      setLoggingOut(false);
      toast.loading("Signing out...", { id: navToastId });
      router.push("/sign-in");
    }
  };

  return (
    <div className="h-screen left-0 top-0 sticky p-6 flex flex-col gap-8 bg-gradient-to-b from-gray-900 via-gray-800 to-green-900 shadow-2xl max-lg:hidden border-r border-gray-700 w-64 overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">B</span>
        </div>
        <div>
          <p className="text-white font-bold text-lg">Blinkit</p>
          <p className="text-gray-400 text-xs">Admin</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-col gap-2 flex-1">
        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider px-4 py-2">Main Menu</p>
        {navLinks.slice(0, 4).map((link) => (
          <Link
            href={link.url}
            key={link.label}
            onClick={() => showNavigationLoader(link.url)}
            className={`flex gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm font-medium ${
              pathname === link.url 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/50" 
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            }`}
          >
            {link.icon} 
            <span>{link.label}</span>
          </Link>
        ))}

        <div className="my-4 border-t border-gray-700"></div>

        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider px-4 py-2">Management</p>
        {navLinks.slice(4).map((link) => (
          <Link
            href={link.url}
            key={link.label}
            onClick={() => showNavigationLoader(link.url)}
            className={`flex gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm font-medium ${
              pathname === link.url 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/50" 
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            }`}
          >
            {link.icon}
            <span>{link.label}</span>
          </Link>
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-gray-700 pt-4 space-y-2">
        <Link
          href="/account-settings"
          onClick={() => showNavigationLoader("/account-settings", "Opening account settings...")}
          className="flex gap-3 items-center text-gray-300 hover:text-white hover:bg-gray-700 px-4 py-3 rounded-lg transition-all duration-200"
        >
          <Settings className="w-4 h-4" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex gap-3 items-center text-gray-300 hover:text-red-400 hover:bg-gray-700/50 px-4 py-3 rounded-lg transition-all duration-200 text-left disabled:opacity-60"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm font-medium">
            {loggingOut ? "Signing out..." : "Logout"}
          </span>
        </button>
      </div>
    </div>
  );
};

export default LeftSideBar;
