"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { logoutRequest } from "@/lib/auth";
import { useAdminProfile } from "@/hooks/useAdminProfile";
import { getErrorMessage } from "@/utils/errorMessage";

export default function AccountSettingsPage() {
  const router = useRouter();
  const { profile, loading, error } = useAdminProfile();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logoutRequest();
    } catch (err) {
      console.error("Logout failed", err);
      toast.error(getErrorMessage(err, "We could not sign you out right now. Please try again."));
    } finally {
      setSigningOut(false);
      toast.loading("Signing out...", { id: "dashboard-navigation-loader" });
      router.push("/sign-in");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Link
          href="/"
          onClick={() => toast.loading("Opening dashboard...", { id: "dashboard-navigation-loader" })}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
        <Button variant="outline" size="sm" onClick={handleLogout} disabled={signingOut}>
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing out..." : "Logout"}
        </Button>
      </div>

      <Card className="space-y-6">
        <CardHeader>
          <CardTitle>Account settings</CardTitle>
          <CardDescription>
            Review the active admin session that is currently authenticated.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {profile?.email ?? "Admin User"}
                </p>
                <p className="text-sm text-gray-500">
                  {profile?.role ?? "Administrator"}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-900">
                  {profile?.email ?? "Not available"}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Role</p>
                <p className="text-sm font-medium text-gray-900">
                  {profile?.role ?? "Administrator"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs uppercase tracking-wide text-gray-500">User ID</p>
                <p className="text-sm font-medium text-gray-900">
                  {profile?.userId ? profile.userId.toString() : "Pending"}
                </p>
              </div>
            </div>

            {loading && (
              <p className="mt-3 text-xs text-gray-500">Refreshing profile...</p>
            )}
            {error && (
              <p className="mt-3 text-xs text-red-500">
                Unable to load profile: {error}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gray-400" />
              Tokens rotate every 2 minutes. Keep this tab open to stay signed in and refresh your session as needed.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
