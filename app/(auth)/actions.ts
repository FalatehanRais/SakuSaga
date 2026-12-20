"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { demoCookieName, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type AuthErrorCode =
  | "generic"
  | "invalid"
  | "email"
  | "password"
  | "not_configured"
  | "exists";

export type AuthState = {
  error?: AuthErrorCode;
  notice?: "check_email";
} | null;

export type PasswordResetState = {
  error?: "email" | "not_configured" | "generic";
  notice?: "sent";
} | null;

export type NewPasswordState = {
  error?: "invalid" | "mismatch" | "unauthorized" | "not_configured" | "generic";
} | null;

const emailSchema = z.string().trim().email();
const passwordSchema = z.string().min(8);
const nameSchema = z.string().trim().min(2);

function readField(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

/** Absolute origin for email redirect links, falling back to the configured site. */
function resolveOrigin(origin: string | null) {
  return (
    origin ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000"
  );
}

export async function signIn(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) {
    return { error: "not_configured" };
  }

  const email = readField(formData, "email");
  const password = readField(formData, "password");

  if (!emailSchema.safeParse(email).success) {
    return { error: "invalid" };
  }
  if (!passwordSchema.safeParse(password).success) {
    return { error: "password" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("email not confirmed")) {
      return { error: "email" };
    }
    if (message.includes("invalid login")) {
      return { error: "invalid" };
    }
    return { error: "generic" };
  }

  // A real sign-in always leaves guest demo mode behind.
  (await cookies()).delete(demoCookieName);
  redirect("/dashboard");
}

export async function signUp(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  if (!isSupabaseConfigured) {
    return { error: "not_configured" };
  }

  const displayName = readField(formData, "displayName");
  const email = readField(formData, "email");
  const password = readField(formData, "password");

  if (!nameSchema.safeParse(displayName).success) {
    return { error: "generic" };
  }
  if (!emailSchema.safeParse(email).success) {
    return { error: "invalid" };
  }
  if (!passwordSchema.safeParse(password).success) {
    return { error: "password" };
  }

  const requestHeaders = await headers();
  const origin = resolveOrigin(requestHeaders.get("origin"));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("already registered")) {
      return { error: "exists" };
    }
    return { error: "generic" };
  }

  if (!data.session) {
    return { notice: "check_email" };
  }

  (await cookies()).delete(demoCookieName);
  redirect("/dashboard");
}

/**
 * Send a recovery link. The answer is always the same notice so the form never
 * reveals whether an email is registered.
 */
export async function requestPasswordReset(
  _prevState: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  if (!isSupabaseConfigured) {
    return { error: "not_configured" };
  }

  const email = readField(formData, "email");

  if (!emailSchema.safeParse(email).success) {
    return { error: "email" };
  }

  const requestHeaders = await headers();
  const origin = resolveOrigin(requestHeaders.get("origin"));

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/recovery`,
  });

  if (error) {
    return { error: "generic" };
  }

  return { notice: "sent" };
}

/** Set a new password for the session created by the recovery link. */
export async function updatePassword(
  _prevState: NewPasswordState,
  formData: FormData,
): Promise<NewPasswordState> {
  if (!isSupabaseConfigured) {
    return { error: "not_configured" };
  }

  const password = readField(formData, "password");
  const confirm = readField(formData, "confirmPassword");

  if (!passwordSchema.safeParse(password).success) {
    return { error: "invalid" };
  }

  if (password !== confirm) {
    return { error: "mismatch" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "unauthorized" };
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: "generic" };
  }

  redirect("/dashboard");
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  redirect("/");
}
