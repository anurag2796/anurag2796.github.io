import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { router } from "./routes";
import "./styles/index.css";

async function bootstrap() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw.startsWith("/") ? "" : hashRaw);

  // A "#access_token=..." fragment comes from an implicit-flow link (for example a
  // user invited from the Supabase dashboard). This app uses PKCE, so the token is
  // not accepted; the fragment is still treated as a callback so the token is
  // wiped from the address bar and the sign-in page explains what to do.
  const hasAuthCallback =
    searchParams.has("code") ||
    hashParams.has("access_token") ||
    (searchParams.has("error") &&
      (searchParams.has("error_code") || searchParams.has("error_description"))) ||
    (hashParams.has("error") &&
      (hashParams.has("error_code") || hashParams.has("error_description")));

  if (hasAuthCallback) {
    let shouldRedirect = false;
    try {
      const { completeAuthCallback } = await import("./merlin/supabase");
      const outcome = await completeAuthCallback(
        window.location.search,
        window.location.hash,
      );
      shouldRedirect = outcome.configured;
    } catch {
      shouldRedirect = true;
    }
    if (shouldRedirect) {
      // Drop the callback query/fragment from the address bar, then move the
      // router itself. The hash router was created when ./routes loaded, so it
      // still holds the old location ("/" or "/access_token=..."); a bare
      // replaceState would leave the user on the home page or a not-found page.
      window.history.replaceState(null, "", window.location.pathname);
      await router.navigate("/kalki/desk", { replace: true });
    }
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
