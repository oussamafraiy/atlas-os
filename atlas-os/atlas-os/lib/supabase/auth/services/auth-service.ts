import { createClient } from "../../client";
import type { AuthResult, AuthError } from "../types/auth-types";

function mapSupabaseError(error: { message: string; status?: number }): AuthError {
  const message = error.message.toLowerCase();

  if (message.includes("invalid login credentials") || message.includes("invalid email")) {
    return { code: "invalid_credentials", message: "Invalid email or password" };
  }
  if (message.includes("email not confirmed") || message.includes("email not verified")) {
    return { code: "email_not_verified", message: "Email not verified. Please check your inbox." };
  }
  if (message.includes("user not found")) {
    return { code: "user_not_found", message: "No account found with this email" };
  }
  if (message.includes("weak password") || message.includes("password should be")) {
    return { code: "weak_password", message: "Password must be at least 6 characters" };
  }
  if (message.includes("already registered") || message.includes("user already")) {
    return { code: "email_taken", message: "An account with this email already exists" };
  }
  if (message.includes("rate limit") || error.status === 429) {
    return { code: "rate_limited", message: "Too many attempts. Please try again later." };
  }

  return { code: "unknown", message: "An unexpected error occurred. Please try again." };
}

export async function signUp(email: string, password: string, displayName: string): Promise<AuthResult> {
  const supabase = createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return { error: mapSupabaseError(error), success: false };
  }

  return { error: null, success: true };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const supabase = createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: mapSupabaseError(error), success: false };
  }

  return { error: null, success: true };
}

export async function signOut(): Promise<void> {
  const supabase = createClient();
  // Global scope revokes the refresh token on every device the user is signed
  // in on (logout everywhere). This is the Supabase default, made explicit.
  await supabase.auth.signOut({ scope: "global" });
}

export async function signInWithGoogle(): Promise<void> {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/dashboard`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    throw new Error("Failed to initiate Google sign-in");
  }

  window.location.href = data.url;
}

export async function resetPassword(email: string): Promise<AuthResult> {
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/update-password`,
  });

  if (error) {
    return { error: mapSupabaseError(error), success: false };
  }

  return { error: null, success: true };
}

export async function updatePassword(password: string): Promise<AuthResult> {
  const supabase = createClient();

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: mapSupabaseError(error), success: false };
  }

  return { error: null, success: true };
}

export async function getSession() {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getUser() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}
