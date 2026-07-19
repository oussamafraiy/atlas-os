"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { checkRateLimit, getRateLimitKey } from "@/lib/supabase/auth/services/rate-limiter";

function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase().replace(/[<>()]/g, "");
}

function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 128) return "Password must be 128 characters or fewer";
  return null;
}

export async function signInWithEmail(formData: FormData) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? headersList.get("x-real-ip") ?? "unknown";
  const rateKey = getRateLimitKey(ip, "login");
  const rateCheck = checkRateLimit(rateKey);
  if (!rateCheck.allowed) {
    return { error: "Too many attempts. Please try again later." };
  }

  const supabase = await createClient();

  const email = sanitizeEmail(formData.get("email") as string);
  const password = (formData.get("password") as string) ?? "";

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Invalid email or password" };
  }

  const redirectTo = (formData.get("redirect_to") as string) || "/dashboard";
  redirect(redirectTo);
}

export async function signUpWithEmail(formData: FormData) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? headersList.get("x-real-ip") ?? "unknown";
  const rateKey = getRateLimitKey(ip, "signup");
  const rateCheck = checkRateLimit(rateKey);
  if (!rateCheck.allowed) {
    return { error: "Too many attempts. Please try again later." };
  }

  const supabase = await createClient();

  const email = sanitizeEmail(formData.get("email") as string);
  const password = (formData.get("password") as string) ?? "";
  const displayName = (formData.get("display_name") as string) ?? "";

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName || email.split("@")[0] },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("already registered")) {
      return { error: "An account with this email already exists" };
    }
    return { error: "An unexpected error occurred. Please try again." };
  }

  redirect("/auth/verify?email=" + encodeURIComponent(email));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

export async function resetPassword(formData: FormData) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? headersList.get("x-real-ip") ?? "unknown";
  const rateKey = getRateLimitKey(ip, "reset-password");
  const rateCheck = checkRateLimit(rateKey);
  if (!rateCheck.allowed) {
    return { error: "Too many attempts. Please try again later." };
  }

  const supabase = await createClient();

  const email = sanitizeEmail(formData.get("email") as string);
  if (!email) {
    return { error: "Email is required" };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/update-password`,
  });

  if (error) {
    return { error: "Unable to send reset email. Please try again." };
  }

  return { success: true };
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();

  const password = (formData.get("password") as string) ?? "";
  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: "Unable to update password. Please try again." };
  }

  redirect("/dashboard");
}
