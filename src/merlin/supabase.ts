import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isMerlinConfigured } from "./config";

export const supabase: SupabaseClient | null = isMerlinConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface AuthCallbackOutcome {
  configured: boolean;
  errorMessage: string | null;
}

let pendingAuthCallbackError: string | null = null;

export function consumeAuthCallbackError(): string | null {
  const msg = pendingAuthCallbackError;
  pendingAuthCallbackError = null;
  return msg;
}

// Never echo text from the URL: a crafted link could otherwise put any message on this page.
function formatCallbackError(raw: string): string {
  const lower = raw.toLowerCase();
  if (
    lower.includes("expired") ||
    lower.includes("otp") ||
    lower.includes("invalid") ||
    lower.includes("access_denied")
  ) {
    return "That sign-in link is invalid or expired. Enter your email to request a new code.";
  }
  return "Sign-in link failed. Enter your email to request a new code.";
}

/**
 * Awaits the Supabase auth client's initial URL/session detection so any
 * PKCE `?code=...` exchange completes before the query string is cleared,
 * and records any callback failure (expired link, wrong device) for SignInView.
 */
export async function completeAuthCallback(
  search: string = window.location.search,
  hash: string = window.location.hash,
): Promise<AuthCallbackOutcome> {
  if (!supabase) {
    return { configured: false, errorMessage: null };
  }

  const searchParams = new URLSearchParams(search);
  const hashRaw = hash.startsWith("#") ? hash.slice(1) : hash;
  const hashParams = new URLSearchParams(hashRaw.startsWith("/") ? "" : hashRaw);

  const urlError =
    searchParams.get("error_description") ??
    hashParams.get("error_description") ??
    searchParams.get("error_code") ??
    hashParams.get("error_code") ??
    searchParams.get("error") ??
    hashParams.get("error");

  if (urlError) {
    const message = formatCallbackError(urlError);
    pendingAuthCallbackError = message;
    return { configured: true, errorMessage: message };
  }

  const { error } = await supabase.auth.initialize();
  if (error) {
    const message = formatCallbackError(error.message);
    pendingAuthCallbackError = message;
    return { configured: true, errorMessage: message };
  }

  if (searchParams.has("code")) {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      const message =
        "This sign-in link must be opened on the same browser where you requested it, or enter your email and 6-digit code below.";
      pendingAuthCallbackError = message;
      return { configured: true, errorMessage: message };
    }
  }

  return { configured: true, errorMessage: null };
}
