"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Menu, Search, Settings, User, X } from "lucide-react";
import { toast } from "sonner";

import { navLinks } from "@/libs/constants";
import { logoutRequest } from "@/lib/auth";
import { useAdminProfile } from "@/hooks/useAdminProfile";
import { getUnreadNotificationCount } from "@/libs/actions/notification.actions";
import { getErrorMessage } from "@/utils/errorMessage";

const TopBar = () => {
  const [dropdownMenu, setDropdownMenu] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const { profile, loading } = useAdminProfile();
  const navToastId = "dashboard-navigation-loader";

  const showNavigationLoader = (target: string, message = "Opening page...") => {
    if (target === pathname) return;
    toast.loading(message, { id: navToastId });
  };

  useEffect(() => {
    if (!profileMenuOpen) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    toast.dismiss(navToastId);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;

    const loadNotificationCount = async () => {
      const count = await getUnreadNotificationCount();
      if (!cancelled) {
        setNotificationCount(count);
      }
    };

    void loadNotificationCount();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadNotificationCount();
      }
    }, 20000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutRequest();
    } catch (err) {
      console.error("Logout failed", err);
      toast.error(getErrorMessage(err, "We could not sign you out right now. Please try again."));
    } finally {
      setLoggingOut(false);
      setDropdownMenu(false);
      setProfileMenuOpen(false);
      toast.loading("Signing out...", { id: navToastId });
      router.push("/sign-in");
    }
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-40 w-full flex justify-between items-center px-6 py-4 bg-gradient-to-r from-green-900 to-blue-900 shadow-lg lg:hidden border-b border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">B</span>
          </div>
          <span className="text-white font-bold">Blinkit</span>
        </div>

        <div className="flex gap-4 items-center">
          <button
            type="button"
            onClick={() => {
              showNavigationLoader("/notifications", "Opening notifications...");
              router.push("/notifications");
            }}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-300" />
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setDropdownMenu(!dropdownMenu)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            {dropdownMenu ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Menu className="w-5 h-5 text-white" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {dropdownMenu && (
          <div className="absolute top-16 right-4 w-64 bg-gray-800 shadow-xl rounded-lg border border-gray-700 p-2">
            <div className="mb-4 pb-4 border-b border-gray-700">
              {navLinks.slice(0, 4).map((link) => (
                <Link
                  href={link.url}
                  key={link.label}
                  className={`flex gap-3 px-4 py-2 rounded text-sm ${
                    pathname === link.url
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-700"
                  }`}
                  onClick={() => {
                    showNavigationLoader(link.url);
                    setDropdownMenu(false);
                  }}
                >
                  {link.icon} <span>{link.label}</span>
                </Link>
                ))}
            </div>
            <div>
              {navLinks.slice(4).map((link) => (
                <Link
                  href={link.url}
                  key={link.label}
                  className={`flex gap-3 px-4 py-2 rounded text-sm ${
                    pathname === link.url
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-700"
                  }`}
                  onClick={() => {
                    showNavigationLoader(link.url);
                    setDropdownMenu(false);
                  }}
                >
                  {link.icon} <span>{link.label}</span>
                </Link>
                ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700">
              <Link
                href="/account-settings"
                className="flex items-center gap-3 px-4 py-2 rounded text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                onClick={() => {
                  showNavigationLoader("/account-settings", "Opening account settings...");
                  setDropdownMenu(false);
                }}
              >
                <Settings className="w-4 h-4" /> <span>Account settings</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full flex items-center gap-3 px-4 py-2 rounded text-sm text-gray-300 hover:bg-gray-700 hover:text-red-300 disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />{" "}
                <span>{loggingOut ? "Signing out..." : "Logout"}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Header */}
      <div className="sticky top-0 z-30 w-full hidden lg:flex justify-between items-center px-8 py-4 bg-gradient-to-r from-gray-900 to-green-900 shadow-lg border-b border-gray-700">
        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products, orders..."
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex gap-4 items-center ml-8">
          {/* Notifications */}
          <button
            type="button"
            onClick={() => {
              showNavigationLoader("/notifications", "Opening notifications...");
              router.push("/notifications");
            }}
            className="relative p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-300" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </button>

          {/* User Profile */}
          <div
            ref={profileMenuRef}
            className="relative flex items-center gap-3 pl-4 border-l border-gray-700"
          >
            <div className="text-right">
              <p className="text-sm font-medium text-white">
                {profile?.email ?? "Admin User"}
              </p>
              <p className="text-xs text-gray-400">
                {profile?.role ?? "Administrator"}
              </p>
              {profile?.userId && (
                <p className="text-xs text-gray-500">
                  ID {profile.userId.toString()}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              className="relative z-10 w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center hover:shadow-lg hover:shadow-blue-500/50 transition-all"
            >
              <User className="w-5 h-5 text-white" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-full mt-3 w-64 rounded-xl border border-gray-700 bg-gradient-to-b from-gray-800 to-gray-900 p-3 shadow-xl">
                <div className="mb-3 border-b border-gray-700 pb-3">
                  <p className="text-sm font-semibold text-white">
                    {profile?.email ?? "Admin User"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {profile?.role ?? "Administrator"}
                  </p>
                  {profile?.userId && (
                    <p className="text-xs text-gray-500">
                      ID {profile.userId.toString()}
                    </p>
                  )}
                  {loading && (
                    <p className="text-xs text-gray-500 mt-1">Loading profile…</p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Link
                    href="/account-settings"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-100 hover:bg-gray-700 transition-colors"
                    onClick={() => {
                      showNavigationLoader("/account-settings", "Opening account settings...");
                      setProfileMenuOpen(false);
                    }}
                  >
                    <Settings className="w-4 h-4 text-gray-300" />
                    Account settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-60 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {loggingOut ? "Signing out..." : "Logout"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TopBar;
