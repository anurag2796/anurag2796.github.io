import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  touchSession,
  claimMembership,
  fetchCurrentMember,
  fetchPeopleListStatus,
  formatMerlinError,
  signOut,
} from "./api";
import { DashboardView } from "./components/DashboardView";
import { NotInvitedView } from "./components/NotInvitedView";
import { OnboardingView } from "./components/OnboardingView";
import { PeopleListView } from "./components/PeopleListView";
import { SignInView } from "./components/SignInView";
import { WaitlistView } from "./components/WaitlistView";
import { WelcomeView } from "./components/WelcomeView";
import { isMerlinConfigured } from "./config";
import "./merlin.css";
import { consumeAuthCallbackError, supabase } from "./supabase";
import type { MemberRole, MerlinMember } from "./types";

type GateState =
  | { kind: "loading" }
  | { kind: "signed_out" }
  | { kind: "not_invited"; email: string }
  | { kind: "onboarding"; member: MerlinMember }
  | { kind: "welcome"; member: MerlinMember }
  | { kind: "people_list"; member: MerlinMember; have: number; need: number }
  | { kind: "dashboard"; member: MerlinMember }
  | { kind: "error"; message: string };

export function MerlinPage() {
  const [callbackError, setCallbackError] = useState<string | null>(() =>
    consumeAuthCallbackError(),
  );
  const [authView, setAuthView] = useState<"waitlist" | "signin">(() =>
    callbackError ? "signin" : "waitlist",
  );
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(!isMerlinConfigured);
  const [gate, setGate] = useState<GateState>(
    isMerlinConfigured ? { kind: "loading" } : { kind: "signed_out" },
  );
  const resolvedUserIdRef = useRef<string | null | undefined>(undefined);
  const sessionRef = useRef<Session | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Merlin";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    if (!isMerlinConfigured || !supabase) return;

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const next = data.session ?? null;
        sessionRef.current = next;
        setSession(next);
        setSessionReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        sessionRef.current = null;
        setSession(null);
        setSessionReady(true);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      const next = nextSession ?? null;
      sessionRef.current = next;
      setSession(next);
      setSessionReady(true);
      if (event === "SIGNED_OUT") {
        setAuthView("waitlist");
        setCallbackError(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const resolvePostWelcomeGate = useCallback(async (member: MerlinMember) => {
    const status = await fetchPeopleListStatus();
    if (sessionRef.current?.user.id !== member.user_id) return;
    if (status.have < status.need) {
      setGate({
        kind: "people_list",
        member,
        have: status.have,
        need: status.need,
      });
    } else {
      setGate({ kind: "dashboard", member });
    }
  }, []);

  const resolveMembership = useCallback(
    async (activeSession: Session | null) => {
      if (!isMerlinConfigured) {
        resolvedUserIdRef.current = null;
        setGate({ kind: "signed_out" });
        return;
      }
      if (!activeSession) {
        resolvedUserIdRef.current = null;
        setGate({ kind: "signed_out" });
        return;
      }

      resolvedUserIdRef.current = activeSession.user.id;
      setGate({ kind: "loading" });
      try {
        const role: MemberRole | null = await claimMembership();
        void touchSession();
        if (!role) {
          setGate({
            kind: "not_invited",
            email: activeSession.user.email ?? "your account",
          });
          return;
        }

        const member = await fetchCurrentMember(activeSession.user.id);
        if (!member) {
          setGate({
            kind: "error",
            message: "Could not load your member record. Please try again.",
          });
          return;
        }

        if (!member.onboarded_at) {
          setGate({ kind: "onboarding", member });
        } else if (!member.welcomed_at) {
          setGate({ kind: "welcome", member });
        } else {
          await resolvePostWelcomeGate(member);
        }
      } catch (err) {
        setGate({ kind: "error", message: formatMerlinError(err) });
      }
    },
    [resolvePostWelcomeGate],
  );

  const currentUserId = session?.user.id ?? null;

  useEffect(() => {
    if (!sessionReady) return;
    if (resolvedUserIdRef.current === currentUserId) return;
    void resolveMembership(sessionRef.current);
  }, [currentUserId, sessionReady, resolveMembership]);

  async function handleSignOut() {
    try {
      await signOut();
    } catch (err) {
      setGate({ kind: "error", message: formatMerlinError(err) });
    }
  }

  return (
    <main className="merlin-root" id="main" tabIndex={-1}>
      {!isMerlinConfigured ? (
        <WaitlistView onGoToSignIn={() => setAuthView("signin")} />
      ) : gate.kind === "loading" ? (
        <div className="merlin-shell">
          <div className="merlin-auth-wrap">
            <div className="merlin-card">
              <p className="merlin-muted">Loading…</p>
            </div>
          </div>
        </div>
      ) : gate.kind === "signed_out" ? (
        authView === "signin" ? (
          <SignInView
            initialError={callbackError}
            onBackToWaitlist={() => {
              setCallbackError(null);
              setAuthView("waitlist");
            }}
            onSignedIn={() => {
              setCallbackError(null);
              /* onAuthStateChange updates session */
            }}
          />
        ) : (
          <WaitlistView onGoToSignIn={() => setAuthView("signin")} />
        )
      ) : gate.kind === "not_invited" ? (
        <NotInvitedView email={gate.email} />
      ) : gate.kind === "onboarding" ? (
        <OnboardingView
          member={gate.member}
          onCompleted={() => void resolveMembership(session)}
        />
      ) : gate.kind === "welcome" ? (
        <WelcomeView
          member={gate.member}
          onCompleted={(welcomedAt) => {
            const updatedMember = { ...gate.member, welcomed_at: welcomedAt };
            setGate({ kind: "loading" });
            void resolvePostWelcomeGate(updatedMember).catch((err) => {
              if (sessionRef.current?.user.id === updatedMember.user_id) {
                setGate({ kind: "error", message: formatMerlinError(err) });
              }
            });
          }}
        />
      ) : gate.kind === "people_list" ? (
        <PeopleListView
          member={gate.member}
          have={gate.have}
          need={gate.need}
          onCompleted={() =>
            setGate((prev) =>
              prev.kind === "people_list"
                ? { kind: "dashboard", member: prev.member }
                : prev,
            )
          }
        />
      ) : gate.kind === "dashboard" ? (
        <DashboardView member={gate.member} />
      ) : (
        <div className="merlin-shell">
          <div className="merlin-auth-wrap">
            <div className="merlin-card merlin-stack-md">
              <p className="merlin-error">{gate.message}</p>
              <div className="merlin-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => void resolveMembership(session)}
                >
                  Try again
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void handleSignOut()}
                >
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MerlinPage;
