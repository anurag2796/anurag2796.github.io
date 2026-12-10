import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/index.css";

async function bootstrap() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw.startsWith("/") ? "" : hashRaw);

  const hasAuthCallback =
    searchParams.has("code") ||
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
      window.history.replaceState(null, "", `${window.location.pathname}#/kalki/desk`);
    }
  }

  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
