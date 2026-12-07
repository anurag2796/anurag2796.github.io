import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchDashboardData, formatMerlinError } from "../api";
import { ROLE_LABELS, type DashboardData, type MerlinMember } from "../types";
import { formatTimeHHMM, memberLabel } from "../utils";
import { AdminTab } from "./tabs/AdminTab";
import { ContributionsTab } from "./tabs/ContributionsTab";
import { DocumentsTab } from "./tabs/DocumentsTab";
import { OverviewTab } from "./tabs/OverviewTab";
import { ProfileTab } from "./tabs/ProfileTab";
import { TeamTab } from "./tabs/TeamTab";

interface DashboardViewProps {
  member: MerlinMember;
}

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function DashboardView({ member }: DashboardViewProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inflightRef = useRef<Promise<void> | null>(null);

  const loadData = useCallback(async (isInitial = false, force = false) => {
    if (inflightRef.current) {
      if (!force) {
        return inflightRef.current;
      }
      await inflightRef.current.catch(() => {});
    }

    const job = (async () => {
      if (isInitial) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError(null);
      try {
        const next = await fetchDashboardData(member.user_id, member.role);
        setData(next);
        setLastRefreshed(new Date());
      } catch (err) {
        setError(formatMerlinError(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
        inflightRef.current = null;
      }
    })();

    inflightRef.current = job;
    return job;
  }, [member.user_id, member.role]);

  useEffect(() => {
    void loadData(true);
  }, [loadData]);

  // Refetch on tab focus / visibility return and every 5 minutes
  useEffect(() => {
    function handleFocus() {
      if (document.visibilityState === "visible") {
        void loadData(false);
      }
    }

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadData(false);
      }
    }, REFRESH_INTERVAL_MS);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
      window.clearInterval(timer);
    };
  }, [loadData]);

  const membersById = useMemo(() => {
    const map = new Map<string, MerlinMember>();
    for (const m of data?.members ?? []) {
      map.set(m.user_id, m);
    }
    return map;
  }, [data?.members]);

  const currentMember = membersById.get(member.user_id) ?? member;

  return (
    <div className="merlin-shell">
      <div className="merlin-dash-wrap">
        <header className="merlin-topbar">
          <div>
            <p className="kicker">MERLIN · WORKSPACE</p>
            <div className="merlin-title-row">
              <h1 className="merlin-h1">
                Welcome back, {memberLabel(currentMember, "Archmage")}
              </h1>
              <span
                className={
                  currentMember.role === "owner" ? "status status--demo" : "status"
                }
              >
                {ROLE_LABELS[currentMember.role]}
              </span>
            </div>
          </div>

          <div className="merlin-refresh-bar">
            <span className="merlin-mono-meta" aria-live="polite">
              Last refreshed {formatTimeHHMM(lastRefreshed)}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={refreshing || loading}
              onClick={() => void loadData(false, true)}
            >
              {refreshing ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </header>

        <div aria-live="polite">
          {error && <p className="merlin-error">{error}</p>}
        </div>

        {loading && !data ? (
          <div className="merlin-card">
            <p className="merlin-muted">Loading workspace…</p>
          </div>
        ) : data ? (
          <Tabs defaultValue="overview" className="merlin-tabs">
            <TabsList className="merlin-tabs-list">
              <TabsTrigger value="overview" className="merlin-tab-trigger">
                Ground truth
              </TabsTrigger>
              <TabsTrigger value="contributions" className="merlin-tab-trigger">
                Contributions
              </TabsTrigger>
              <TabsTrigger value="documents" className="merlin-tab-trigger">
                Documents
              </TabsTrigger>
              <TabsTrigger value="team" className="merlin-tab-trigger">
                Archmages
              </TabsTrigger>
              <TabsTrigger value="profile" className="merlin-tab-trigger">
                Profile
              </TabsTrigger>
              {currentMember.role === "owner" && (
                <TabsTrigger value="admin" className="merlin-tab-trigger">
                  Admin
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview">
              <OverviewTab
                currentUserId={currentMember.user_id}
                currentRole={currentMember.role}
                links={data.links}
                driveFolderUrl={data.settings.drive_folder_url}
                tasks={data.tasks}
                updates={data.updates}
                kb={data.kb}
                membersById={membersById}
                onChanged={() => loadData(false, true)}
              />
            </TabsContent>

            <TabsContent value="contributions">
              <ContributionsTab
                currentUserId={currentMember.user_id}
                contributions={data.contributions}
                equity={data.equity}
                membersById={membersById}
                onChanged={() => loadData(false, true)}
              />
            </TabsContent>

            <TabsContent value="documents">
              <DocumentsTab
                currentUserId={currentMember.user_id}
                currentRole={currentMember.role}
                documents={data.documents}
                driveFolderUrl={data.settings.drive_folder_url}
                membersById={membersById}
                onChanged={() => loadData(false, true)}
              />
            </TabsContent>

            <TabsContent value="team">
              <TeamTab
                members={data.members}
                currentRole={currentMember.role}
                allPrivate={data.allPrivate}
              />
            </TabsContent>

            <TabsContent value="profile">
              <ProfileTab
                member={currentMember}
                ownPrivate={data.ownPrivate}
                onChanged={() => loadData(false, true)}
              />
            </TabsContent>

            {currentMember.role === "owner" && (
              <TabsContent value="admin">
                <AdminTab
                  currentUserId={currentMember.user_id}
                  invites={data.invites}
                  waitlist={data.waitlist}
                  contributions={data.contributions}
                  members={data.members}
                  updates={data.updates}
                  kb={data.kb}
                  settings={data.settings}
                  links={data.links}
                  tasks={data.tasks}
                  allPrivate={data.allPrivate}
                  access={data.access}
                  membersById={membersById}
                  onChanged={() => loadData(false, true)}
                />
              </TabsContent>
            )}
          </Tabs>
        ) : null}
      </div>
    </div>
  );
}
