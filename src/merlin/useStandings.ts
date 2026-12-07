import { useCallback, useEffect, useRef, useState } from "react";
import { fetchStandings, formatMerlinError } from "./api";
import { supabase } from "./supabase";
import type { MerlinStandingRow } from "./types";

const STANDINGS_INTERVAL_MS = 30_000;
const DEBOUNCE_MS = 500;

export function useStandings() {
  const [standings, setStandings] = useState<MerlinStandingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const debounceRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const refetch = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    try {
      const rows = await fetchStandings();
      if (!mountedRef.current || reqId !== requestIdRef.current) return;
      setStandings(rows);
      setError(null);
    } catch (err) {
      if (!mountedRef.current || reqId !== requestIdRef.current) return;
      setError(formatMerlinError(err));
    } finally {
      if (mountedRef.current && reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const scheduleRefetch = useCallback(() => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null;
      void refetch();
    }, DEBOUNCE_MS);
  }, [refetch]);

  useEffect(() => {
    mountedRef.current = true;
    void refetch();

    const channel = supabase
      ? supabase
          .channel("merlin-standings-live")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "merlin_contributions" },
            () => scheduleRefetch(),
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "merlin_outreach" },
            () => scheduleRefetch(),
          )
          .subscribe()
      : null;

    function handleFocus() {
      if (document.visibilityState === "visible") {
        scheduleRefetch();
      }
    }

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        scheduleRefetch();
      }
    }, STANDINGS_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
      window.clearInterval(interval);
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [refetch, scheduleRefetch]);

  return { standings, loading, error, refetch };
}
