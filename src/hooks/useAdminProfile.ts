"use client";

import { useEffect, useState } from "react";

export type AdminProfile = {
  email?: string;
  role?: string;
  userId?: string;
};

export function useAdminProfile() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function fetchProfile() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/me", { cache: "no-store" });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload?.message || "Unable to load profile");
        }

        if (isActive) {
          setProfile(payload.data);
        }
      } catch (err: unknown) {
        if (!isActive) return;
        const message =
          err instanceof Error ? err.message : "Unable to load profile";
        setError(message);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      isActive = false;
    };
  }, []);

  return { profile, loading, error };
}
