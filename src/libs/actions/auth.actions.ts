"use server";

import axiosInstance from "@/libs/axiosInstance";
import { cookies } from "next/headers";

export async function adminLoginAction(email: string, password: string) {
  try {
    const res = await axiosInstance.post("/v1/auth/login", {
      email,
      password,
    });

    const { accessToken, refreshToken } = res.data || {};
    if (!accessToken || !refreshToken) {
      return { success: false, message: "Invalid response from server" };
    }

    const cookieStore = await cookies();

    cookieStore.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 2, // 1 day
    });

    cookieStore.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, 
    });

    return { success: true };

  } catch (err: any) {
    return {
      success: false,
      message: err?.response?.data?.message || "Invalid credentials",
    };
  }
}


