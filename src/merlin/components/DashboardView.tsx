import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchDashboardData, formatMerlinError } from "../api";
import { ROLE_LABELS, type DashboardData, type MerlinMember } from "../types";
import { useStandings } from "../useStandings";
import capstonePreview from "../capstone-preview.html?raw";
import { formatStandingsPct, formatTimeHHMM, memberLabel, resolveMemberAccess } from "../utils";
import { AdminTab } from "./tabs/AdminTab";
import { LiveWorkstreamsPanel } from "./LiveWorkstreamsPanel";
import { ContributionsTab } from "./tabs/ContributionsTab";
import { DocumentsTab } from "./tabs/DocumentsTab";
import { OutreachTab } from "./tabs/OutreachTab";
import { OverviewTab } from "./tabs/OverviewTab";
import { PeopleTab } from "./tabs/PeopleTab";
import { ProfileTab } from "./tabs/ProfileTab";
import { StandingsTab } from "./tabs/StandingsTab";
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
  const {
    standings,
    loading: standingsLoading,
    error: standingsError,
    refetch: refetchStandings,
  } = useStandings();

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
        const [next] = await Promise.all([
          fetchDashboardData(member.user_id, member.role),
          force ? refetchStandings() : Promise.resolve(),
        ]);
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
  }, [member.user_id, member.role, refetchStandings]);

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
  const memberAccess = resolveMemberAccess(currentMember, data?.settings);
  const previewRole = memberAccess.isFounder ? "friend" : "archmage";
  const ownerStanding =
    currentMember.role === "owner"
      ? standings.find((r) => r.user_id === currentMember.user_id)
      : undefined;
  const showBelow51Banner =
    Boolean(ownerStanding) && (ownerStanding?.contribution_pct ?? 100) < 51;

  return (
    <div className="merlin-shell" style={{ paddingBottom: 96 }}>
      <div className="merlin-dash-wrap">
        <header className="merlin-topbar">
          <div>
            <p className="kicker">KALKI · WORKSPACE</p>
            <div className="merlin-title-row">
              <h1 className="merlin-h1">
                Welcome back,{" "}
                {memberLabel(currentMember, memberAccess.titleLabel)}
              </h1>
              <span
                className={
                  memberAccess.isArchmage ? "status status--demo" : "status"
                }
              >
                {memberAccess.titleLabel}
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

        {showBelow51Banner && ownerStanding && (
          <div className="merlin-alert-banner" role="alert">
            Your contribution is {formatStandingsPct(ownerStanding.contribution_pct)}%,
            below 51%.
          </div>
        )}

        <div aria-live="polite">
          {error && <p className="merlin-error">{error}</p>}
        </div>

        <LiveWorkstreamsPanel showInline />

        {loading && !data ? (
          <div className="merlin-card">
            <p className="merlin-muted">Loading workspace…</p>
          </div>
        ) : data ? (
          <Tabs defaultValue={memberAccess.isArchmage ? "standings" : "contributions"} className="merlin-tabs">
            {!memberAccess.isArchmage && (
              <div className="merlin-card" style={{ marginBottom: 16 }}>
                <strong>Standard Workspace Access ({memberAccess.titleLabel})</strong>
                <p className="merlin-muted" style={{ marginTop: 4 }}>
                  Archmage / Council tabs (Ground truth, Outreach, People record, Team Standings) are restricted strictly to members explicitly assigned Archmage status by First Friend (the founder).
                </p>
              </div>
            )}
            <TabsList className="merlin-tabs-list">
              {memberAccess.isArchmage && (
                <>
                  <TabsTrigger value="standings" className="merlin-tab-trigger">
                    Standings
                  </TabsTrigger>
                  <TabsTrigger value="overview" className="merlin-tab-trigger">
                    Ground truth
                  </TabsTrigger>
                  <TabsTrigger value="capstone-preview" className="merlin-tab-trigger">
                    Capstone preview
                  </TabsTrigger>
                  <TabsTrigger value="outreach" className="merlin-tab-trigger">
                    Outreach
                  </TabsTrigger>
                  <TabsTrigger value="people" className="merlin-tab-trigger">
                    People record
                  </TabsTrigger>
                </>
              )}
              <TabsTrigger value="contributions" className="merlin-tab-trigger">
                Contributions
              </TabsTrigger>
              <TabsTrigger value="documents" className="merlin-tab-trigger">
                Documents
              </TabsTrigger>
              {memberAccess.isArchmage && (
                <TabsTrigger value="team" className="merlin-tab-trigger">
                  Council &amp; Team
                </TabsTrigger>
              )}
              <TabsTrigger value="profile" className="merlin-tab-trigger">
                Profile
              </TabsTrigger>
              {memberAccess.isFounder && (
                <TabsTrigger value="admin" className="merlin-tab-trigger">
                  First Friend
                </TabsTrigger>
              )}
            </TabsList>

            {memberAccess.isArchmage && (
              <>
                <TabsContent value="standings">
                  <StandingsTab
                    currentUserId={currentMember.user_id}
                    standings={standings}
                    settings={data.settings}
                    loading={standingsLoading}
                    error={standingsError}
                  />
                </TabsContent>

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

                <TabsContent value="capstone-preview">
                  <iframe
                    title="Kalki capstone dashboard preview"
                    sandbox="allow-scripts"
                    srcDoc={capstonePreview.replace(
                      'data-initial-role="archmage"',
                      `data-initial-role="${previewRole}"`,
                    )}
                    className="merlin-capstone-preview"
                  />
                </TabsContent>

                <TabsContent value="outreach">
                  <OutreachTab
                    currentUserId={currentMember.user_id}
                    currentRole={currentMember.role}
                    outreach={data.outreach}
                    standings={standings}
                    membersById={membersById}
                    onChanged={() => loadData(false, true)}
                  />
                </TabsContent>

                <TabsContent value="people">
                  <PeopleTab
                    currentUserId={currentMember.user_id}
                    people={data.people}
                    transcripts={data.transcripts}
                    onChanged={() => loadData(false, true)}
                  />
                </TabsContent>
              </>
            )}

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

            {memberAccess.isArchmage && (
              <TabsContent value="team">
                <TeamTab
                  members={data.members}
                  currentRole={currentMember.role}
                  settings={data.settings}
                  allPrivate={data.allPrivate}
                />
              </TabsContent>
            )}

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
                  notifications={data.notifications}
                  people={data.people}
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
