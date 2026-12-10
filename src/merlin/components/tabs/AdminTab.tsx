import { useEffect, useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import {
  addInvite,
  createUpdate,
  deleteKbSection,
  deleteUpdate,
  formatMerlinError,
  getResumeUrl,
  grantContribution,
  removeInvite,
  reviewContribution,
  saveKbSection,
  saveSetting,
  setMemberStatus,
  updatePinnedState,
} from "../../api";
import {
  CONTRIBUTION_CATEGORIES,
  ROLE_LABELS,
  UPDATE_KINDS,
  type ContributionCategory,
  type MemberRole,
  type MerlinAccess,
  type MerlinContribution,
  type MerlinInvite,
  type MerlinKbRow,
  type MerlinLink,
  type MerlinMember,
  type MerlinMemberPrivate,
  type MerlinNotification,
  type MerlinPerson,
  type MerlinTask,
  type MerlinUpdate,
  type MerlinWaitlistEntry,
  type UpdateKind,
} from "../../types";
import {
  formatDate,
  formatDateTime,
  githubHandle,
  githubProfileUrl,
  isValidEmail,
  isValidHttpsUrl,
  memberLabel,
  parseJsonStringArray,
  parseJsonStringMap,
  PERSON_GENDER_LABELS,
  recordOwnerId,
  splitHttpsLinks,
  todayIsoDate,
  trimOrNull,
} from "../../utils";
import { AccessChecklistSection } from "../AccessChecklistSection";
import { ActivitySection } from "../ActivitySection";
import { LinksAdminSection } from "../LinksAdminSection";
import { TasksAdminSection } from "../TasksAdminSection";

interface AdminTabProps {
  currentUserId: string;
  invites: MerlinInvite[];
  waitlist: MerlinWaitlistEntry[];
  contributions: MerlinContribution[];
  members: MerlinMember[];
  updates: MerlinUpdate[];
  kb: MerlinKbRow[];
  settings: Record<string, string>;
  links: MerlinLink[];
  tasks: MerlinTask[];
  notifications: MerlinNotification[];
  people: MerlinPerson[];
  allPrivate: MerlinMemberPrivate[];
  access: MerlinAccess[];
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
}

function ReviewItem({
  contribution,
  member,
  onReviewed,
  onError,
}: {
  contribution: MerlinContribution;
  member: MerlinMember | undefined;
  onReviewed: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [points, setPoints] = useState(
    contribution.points !== null
      ? String(contribution.points)
      : contribution.suggested_points !== null
        ? String(contribution.suggested_points)
        : "",
  );
  const [note, setNote] = useState(contribution.review_note ?? "");
  const [busy, setBusy] = useState(false);

  async function submitReview(status: "approved" | "rejected") {
    onError("");
    let parsedPoints: number | null = null;
    if (status === "approved") {
      if (points.trim() === "") {
        parsedPoints = 0;
      } else {
        parsedPoints = Number(points);
        if (Number.isNaN(parsedPoints) || parsedPoints < 0) {
          onError("Points must be 0 or greater.");
          return;
        }
      }
    }

    setBusy(true);
    try {
      await reviewContribution({
        id: contribution.id,
        status,
        points: parsedPoints,
        note: trimOrNull(note),
      });
      await onReviewed();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="merlin-card merlin-list-card">
      <div className="merlin-row-between">
        <div className="merlin-badge-row">
          <span className="status status--prototype">{contribution.status}</span>
          <span className="status">{contribution.category}</span>
          {contribution.hours !== null && (
            <span className="merlin-mono-meta">{contribution.hours}h</span>
          )}
          {contribution.suggested_points !== null && (
            <span className="merlin-mono-meta">
              Suggested: {contribution.suggested_points} pts
            </span>
          )}
        </div>
        <span className="merlin-mono-meta">
          {formatDate(contribution.occurred_on)}
        </span>
      </div>

      <h4 className="merlin-h3">{contribution.title}</h4>
      <p className="merlin-mono-meta">By {memberLabel(member)}</p>
      {contribution.details && <p className="merlin-p">{contribution.details}</p>}
      {contribution.evidence_url && isValidHttpsUrl(contribution.evidence_url) && (
        <a
          href={contribution.evidence_url}
          target="_blank"
          rel="noopener noreferrer"
          className="merlin-ext-link"
        >
          Evidence ↗
        </a>
      )}

      <div className="merlin-form-grid">
        <div className="merlin-field">
          <Label htmlFor={`rev-pts-${contribution.id}`} className="merlin-label">
            Points
          </Label>
          <input
            id={`rev-pts-${contribution.id}`}
            type="number"
            step="0.5"
            min={0}
            className="merlin-input"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            disabled={busy}
            placeholder="0"
          />
        </div>
        <div className="merlin-field">
          <Label htmlFor={`rev-note-${contribution.id}`} className="merlin-label">
            Review note
          </Label>
          <input
            id={`rev-note-${contribution.id}`}
            type="text"
            className="merlin-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={busy}
            maxLength={1000}
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="merlin-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={busy}
          onClick={() => void submitReview("approved")}
        >
          Approve
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={() => void submitReview("rejected")}
        >
          Reject
        </button>
      </div>
    </article>
  );
}

function KbSectionEditor({
  row,
  onSaved,
  onError,
}: {
  row: MerlinKbRow;
  onSaved: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [title, setTitle] = useState(row.title);
  const [body, setBody] = useState(row.body);
  const [sort, setSort] = useState(String(row.sort));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTitle(row.title);
    setBody(row.body);
    setSort(String(row.sort));
  }, [row.title, row.body, row.sort]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    onError("");
    const parsedSort = Number.parseInt(sort, 10);
    if (Number.isNaN(parsedSort)) {
      onError("Sort must be a whole number.");
      return;
    }
    setBusy(true);
    try {
      await saveKbSection({
        key: row.key,
        title: title.trim() || row.key,
        body,
        sort: parsedSort,
      });
      await onSaved();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    onError("");
    setBusy(true);
    try {
      await deleteKbSection(row.key);
      await onSaved();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="merlin-card merlin-form">
      <div className="merlin-row-between">
        <span className="status">{row.key}</span>
        <span className="merlin-mono-meta">Updated {formatDate(row.updated_at)}</span>
      </div>

      <div className="merlin-form-grid">
        <div className="merlin-field">
          <Label htmlFor={`kb-title-${row.key}`} className="merlin-label">
            Title
          </Label>
          <input
            id={`kb-title-${row.key}`}
            type="text"
            className="merlin-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
          />
        </div>
        <div className="merlin-field">
          <Label htmlFor={`kb-sort-${row.key}`} className="merlin-label">
            Sort order
          </Label>
          <input
            id={`kb-sort-${row.key}`}
            type="number"
            className="merlin-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            disabled={busy}
          />
        </div>
      </div>

      <div className="merlin-field">
        <Label htmlFor={`kb-body-${row.key}`} className="merlin-label">
          Markdown body
        </Label>
        <textarea
          id={`kb-body-${row.key}`}
          rows={6}
          className="merlin-textarea merlin-textarea--mono"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={busy}
        />
      </div>

      <div className="merlin-row-between">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
          {busy ? "Saving…" : "Save section"}
        </button>
        {row.key !== "terms" && (
          <button
            type="button"
            className="merlin-danger-link"
            disabled={busy}
            onClick={() => void handleDelete()}
          >
            Delete section
          </button>
        )}
      </div>
    </form>
  );
}

export function AdminTab({
  currentUserId,
  invites,
  waitlist,
  contributions,
  members,
  updates,
  kb,
  settings,
  links,
  tasks,
  notifications,
  people,
  allPrivate,
  access,
  membersById,
  onChanged,
}: AdminTabProps) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyResumeId, setBusyResumeId] = useState<number | null>(null);
  const [busyWaitlistId, setBusyWaitlistId] = useState<number | null>(null);
  const [busyInviteEmail, setBusyInviteEmail] = useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [busyUpdateId, setBusyUpdateId] = useState<number | null>(null);

  // Grant credit
  const [grantMemberId, setGrantMemberId] = useState("");
  const [grantCategory, setGrantCategory] = useState<ContributionCategory>("code");
  const [grantTitle, setGrantTitle] = useState("");
  const [grantDetails, setGrantDetails] = useState("");
  const [grantHours, setGrantHours] = useState("");
  const [grantPoints, setGrantPoints] = useState("");
  const [grantDate, setGrantDate] = useState(todayIsoDate);
  const [grantBusy, setGrantBusy] = useState(false);

  // Invites
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<MemberRole>("member");
  const [inviteNote, setInviteNote] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);

  // Post update
  const [updateKind, setUpdateKind] = useState<UpdateKind>("note");
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateBody, setUpdateBody] = useState("");
  const [updatePinned, setUpdatePinned] = useState(false);
  const [updateBusy, setUpdateBusy] = useState(false);

  // New KB key
  const [newKbKey, setNewKbKey] = useState("");
  const [newKbTitle, setNewKbTitle] = useState("");
  const [newKbSort, setNewKbSort] = useState("100");
  const [newKbBody, setNewKbBody] = useState("");
  const [newKbBusy, setNewKbBusy] = useState(false);

  // Settings
  const [driveUrl, setDriveUrl] = useState(settings.drive_folder_url ?? "");
  const [termsVersion, setTermsVersion] = useState(settings.terms_version ?? "1.0");
  const [settingsBusy, setSettingsBusy] = useState(false);

  useEffect(() => {
    setDriveUrl(settings.drive_folder_url ?? "");
    setTermsVersion(settings.terms_version ?? "1.0");
  }, [settings.drive_folder_url, settings.terms_version]);

  const invitedEmails = new Set(invites.map((i) => i.email.toLowerCase()));
  const memberEmails = new Set(members.map((m) => m.email.toLowerCase()));
  const pendingContributions = contributions.filter((c) => c.status === "pending");
  const otherPeople = people.filter((p) => {
    const owner = recordOwnerId(p);
    return owner !== "" && owner !== currentUserId;
  });

  function setErr(msg: string) {
    setNotice(null);
    setError(msg || null);
  }

  function setOk(msg: string) {
    setError(null);
    setNotice(msg || null);
  }

  async function handleGrantContribution(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!grantMemberId) {
      setError("Select a Friend of Kalki to grant credit to.");
      return;
    }
    if (!grantTitle.trim()) {
      setError("Title is required to grant credit.");
      return;
    }
    let parsedHours: number | null = null;
    if (grantHours.trim()) {
      parsedHours = Number(grantHours);
      if (Number.isNaN(parsedHours) || parsedHours < 0 || parsedHours > 200) {
        setError("Hours must be between 0 and 200.");
        return;
      }
    }
    const parsedPoints = Number(grantPoints);
    if (!grantPoints.trim() || Number.isNaN(parsedPoints) || parsedPoints < 0) {
      setError("Points must be 0 or greater.");
      return;
    }

    setGrantBusy(true);
    try {
      await grantContribution({
        memberId: grantMemberId,
        category: grantCategory,
        title: grantTitle.trim(),
        details: trimOrNull(grantDetails),
        hours: parsedHours,
        points: parsedPoints,
        occurredOn: grantDate || todayIsoDate(),
      });
      setGrantTitle("");
      setGrantDetails("");
      setGrantHours("");
      setGrantPoints("");
      setNotice("Credit granted.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setGrantBusy(false);
    }
  }

  async function handleOpenResume(entry: MerlinWaitlistEntry) {
    if (!entry.resume_path) return;
    setError(null);
    setNotice(null);
    setBusyResumeId(entry.id);
    try {
      const signedUrl = await getResumeUrl(entry.resume_path);
      if (!isValidHttpsUrl(signedUrl)) {
        setError("Resume link was invalid.");
        return;
      }
      const win = window.open(signedUrl, "_blank", "noopener,noreferrer");
      if (!win) {
        setError("Pop-up blocked. Please allow pop-ups for this site to open the resume.");
      }
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyResumeId(null);
    }
  }

  async function handleAddInvite(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!inviteEmail.trim() || !isValidEmail(inviteEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    setInviteBusy(true);
    try {
      await addInvite({
        email: inviteEmail,
        role: inviteRole,
        note: inviteNote,
      });
      setInviteEmail("");
      setInviteNote("");
      setNotice("Email added to allowlist (no automatic email is sent — ask them to open #/kalki/desk -> Invited Team Sign In -> Send Code).");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setInviteBusy(false);
    }
  }

  async function handleInviteFromWaitlist(entry: MerlinWaitlistEntry) {
    setError(null);
    setNotice(null);
    setBusyWaitlistId(entry.id);
    try {
      await addInvite({
        email: entry.email,
        role: "member",
        note: entry.name ? `From waitlist (${entry.name})` : "From waitlist",
      });
      setNotice(`Allowlisted ${entry.email} (no automatic email is sent — ask them to open #/kalki/desk -> Invited Team Sign In -> Send Code).`);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyWaitlistId(null);
    }
  }

  async function handleRemoveInvite(email: string) {
    setError(null);
    setNotice(null);
    setBusyInviteEmail(email);
    try {
      await removeInvite(email);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyInviteEmail(null);
    }
  }

  async function handlePostUpdate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!updateTitle.trim()) {
      setError("Update title is required.");
      return;
    }
    setUpdateBusy(true);
    try {
      await createUpdate({
        kind: updateKind,
        title: updateTitle.trim(),
        body: trimOrNull(updateBody),
        pinned: updatePinned,
      });
      setUpdateTitle("");
      setUpdateBody("");
      setUpdatePinned(false);
      setNotice("Update posted.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setUpdateBusy(false);
    }
  }

  async function handleAddKb(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!newKbKey.trim() || !newKbTitle.trim()) {
      setError("Section key and title are required.");
      return;
    }
    const parsedSort = Number.parseInt(newKbSort, 10);
    if (Number.isNaN(parsedSort)) {
      setError("Sort order must be a whole number.");
      return;
    }
    setNewKbBusy(true);
    try {
      await saveKbSection({
        key: newKbKey,
        title: newKbTitle,
        body: newKbBody,
        sort: parsedSort,
      });
      setNewKbKey("");
      setNewKbTitle("");
      setNewKbSort("100");
      setNewKbBody("");
      setNotice("Section added.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setNewKbBusy(false);
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const trimmedDrive = driveUrl.trim();
    if (trimmedDrive && !isValidHttpsUrl(trimmedDrive)) {
      setError("Drive folder URL must start with https://");
      return;
    }
    setSettingsBusy(true);
    try {
      await Promise.all([
        saveSetting("drive_folder_url", trimmedDrive),
        saveSetting("terms_version", termsVersion.trim() || "1.0"),
      ]);
      setNotice("Settings saved.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSettingsBusy(false);
    }
  }

  async function handleMemberChange(
    userId: string,
    role: MemberRole,
    active: boolean,
  ) {
    setError(null);
    setNotice(null);
    setBusyMemberId(userId);
    try {
      await setMemberStatus({ user_id: userId, role, active });
      setNotice("Member updated.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyMemberId(null);
    }
  }

  const archmageIds = new Set(parseJsonStringArray(settings.archmage_ids));
  const memberTitles = parseJsonStringMap(settings.member_titles);

  async function handleToggleArchmage(userId: string) {
    setError(null);
    setNotice(null);
    setBusyMemberId(userId);
    try {
      const next = new Set(archmageIds);
      const granted = !next.has(userId);
      if (granted) next.add(userId);
      else next.delete(userId);
      await saveSetting("archmage_ids", JSON.stringify(Array.from(next)));
      setNotice(granted ? "Archmage access granted." : "Archmage access revoked.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyMemberId(null);
    }
  }

  async function handleSetCustomTitle(userId: string, rawTitle: string) {
    setError(null);
    setNotice(null);
    setBusyMemberId(userId);
    try {
      const nextTitles = { ...memberTitles };
      const cleaned = rawTitle.trim();
      if (cleaned) nextTitles[userId] = cleaned;
      else delete nextTitles[userId];
      await saveSetting("member_titles", JSON.stringify(nextTitles));
      setNotice("Custom member title updated.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyMemberId(null);
    }
  }

  async function handleTogglePinUpdate(u: MerlinUpdate) {
    setError(null);
    setNotice(null);
    setBusyUpdateId(u.id);
    try {
      await updatePinnedState(u.id, !u.pinned);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyUpdateId(null);
    }
  }

  async function handleDeleteUpdate(id: number) {
    setError(null);
    setNotice(null);
    setBusyUpdateId(id);
    try {
      await deleteUpdate(id);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setBusyUpdateId(null);
    }
  }

  return (
    <div className="merlin-stack-lg">
      <div aria-live="polite">
        {error && <p className="merlin-error">{error}</p>}
        {notice && (
          <p className="merlin-status-box merlin-status-box--ok">{notice}</p>
        )}
      </div>

      {/* Grant credit */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Grant credit</h2>
        <form onSubmit={handleGrantContribution} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="grant-member" className="merlin-label">
                Friend of Kalki <span className="merlin-req">*</span>
              </Label>
              <select
                id="grant-member"
                className="merlin-select"
                value={grantMemberId}
                onChange={(e) => setGrantMemberId(e.target.value)}
                disabled={grantBusy}
              >
                <option value="">Select member…</option>
                {members.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {memberLabel(m, ROLE_LABELS[m.role])} ({ROLE_LABELS[m.role]})
                    {m.active ? "" : " · inactive"}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="grant-cat" className="merlin-label">
                Category <span className="merlin-req">*</span>
              </Label>
              <select
                id="grant-cat"
                className="merlin-select"
                value={grantCategory}
                onChange={(e) =>
                  setGrantCategory(e.target.value as ContributionCategory)
                }
                disabled={grantBusy}
              >
                {CONTRIBUTION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="grant-points" className="merlin-label">
                Points <span className="merlin-req">*</span>
              </Label>
              <input
                id="grant-points"
                type="number"
                step="0.5"
                min={0}
                required
                className="merlin-input"
                value={grantPoints}
                onChange={(e) => setGrantPoints(e.target.value)}
                disabled={grantBusy}
                placeholder="10"
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="grant-hours" className="merlin-label">
                Hours
              </Label>
              <input
                id="grant-hours"
                type="number"
                step="0.25"
                min={0}
                max={200}
                className="merlin-input"
                value={grantHours}
                onChange={(e) => setGrantHours(e.target.value)}
                disabled={grantBusy}
                placeholder="Optional"
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="grant-date" className="merlin-label">
                Date <span className="merlin-req">*</span>
              </Label>
              <input
                id="grant-date"
                type="date"
                required
                className="merlin-input"
                value={grantDate}
                onChange={(e) => setGrantDate(e.target.value)}
                disabled={grantBusy}
              />
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="grant-title" className="merlin-label">
              Title <span className="merlin-req">*</span>
            </Label>
            <input
              id="grant-title"
              type="text"
              required
              className="merlin-input"
              value={grantTitle}
              onChange={(e) => setGrantTitle(e.target.value)}
              disabled={grantBusy}
              maxLength={200}
              placeholder="Reason for granted credit"
            />
          </div>

          <div className="merlin-field">
            <Label htmlFor="grant-details" className="merlin-label">
              Details
            </Label>
            <textarea
              id="grant-details"
              rows={2}
              className="merlin-textarea"
              value={grantDetails}
              onChange={(e) => setGrantDetails(e.target.value)}
              disabled={grantBusy}
              maxLength={4000}
            />
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={grantBusy}>
              {grantBusy ? "Granting…" : "Grant credit"}
            </button>
          </div>
        </form>
      </section>

      {/* Review pending contributions */}
      <section className="merlin-stack-md">
        <h2 className="merlin-h2">
          Review pending contributions ({pendingContributions.length})
        </h2>
        {pendingContributions.length === 0 ? (
          <p className="merlin-muted">No pending contributions to review.</p>
        ) : (
          <div className="merlin-stack-sm">
            {pendingContributions.map((c) => (
              <ReviewItem
                key={c.id}
                contribution={c}
                member={membersById.get(c.member_id)}
                onReviewed={onChanged}
                onError={setErr}
              />
            ))}
          </div>
        )}
      </section>

      {/* Tasks */}
      <TasksAdminSection
        tasks={tasks}
        members={members}
        membersById={membersById}
        onChanged={onChanged}
        onError={setErr}
        onNotice={setOk}
      />

      {/* Links */}
      <LinksAdminSection
        links={links}
        onChanged={onChanged}
        onError={setErr}
        onNotice={setOk}
      />

      {/* Access checklist */}
      <AccessChecklistSection
        members={members}
        allPrivate={allPrivate}
        access={access}
        onChanged={onChanged}
        onError={setErr}
        onNotice={setOk}
      />

      {/* Invites */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Invites</h2>
        <form onSubmit={handleAddInvite} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="inv-email" className="merlin-label">
                Email <span className="merlin-req">*</span>
              </Label>
              <input
                id="inv-email"
                type="email"
                required
                className="merlin-input"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                disabled={inviteBusy}
                placeholder="person@example.com"
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="inv-role" className="merlin-label">
                Role
              </Label>
              <select
                id="inv-role"
                className="merlin-select"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as MemberRole)}
                disabled={inviteBusy}
              >
                <option value="member">{ROLE_LABELS.member}</option>
                <option value="owner">{ROLE_LABELS.owner}</option>
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="inv-note" className="merlin-label">
                Note
              </Label>
              <input
                id="inv-note"
                type="text"
                className="merlin-input"
                value={inviteNote}
                onChange={(e) => setInviteNote(e.target.value)}
                disabled={inviteBusy}
                maxLength={500}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={inviteBusy}>
              {inviteBusy ? "Inviting…" : "Add invite"}
            </button>
          </div>
        </form>

        {invites.length > 0 && (
          <div className="merlin-table-wrap">
            <table className="merlin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Invited</th>
                  <th>Note</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {invites.map((inv) => (
                  <tr key={inv.email}>
                    <td>{inv.email}</td>
                    <td>{ROLE_LABELS[inv.role]}</td>
                    <td>{formatDate(inv.invited_at)}</td>
                    <td>{inv.note ?? "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="merlin-danger-link"
                        disabled={busyInviteEmail === inv.email}
                        onClick={() => void handleRemoveInvite(inv.email)}
                      >
                        {busyInviteEmail === inv.email ? "Removing…" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Waitlist */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Waitlist ({waitlist.length})</h2>
        {waitlist.length === 0 ? (
          <p className="merlin-muted">Waitlist is empty.</p>
        ) : (
          <div className="merlin-stack-sm">
            {waitlist.map((w) => {
              const lower = w.email.toLowerCase();
              const alreadyInvited =
                invitedEmails.has(lower) || memberEmails.has(lower);
              const ghHandle = githubHandle(w.github);
              const ghUrl = githubProfileUrl(w.github);

              return (
                <article key={w.id} className="merlin-waitlist-item">
                  <div className="merlin-row-between">
                    <div className="merlin-badge-row">
                      <strong>{w.name ?? w.email}</strong>
                      {w.name && (
                        <span className="merlin-mono-meta">{w.email}</span>
                      )}
                      {ghHandle && ghUrl && (
                        <a
                          href={ghUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="merlin-ext-link"
                        >
                          @{ghHandle} ↗
                        </a>
                      )}
                      <span className="merlin-mono-meta">
                        {formatDate(w.created_at)}
                      </span>
                    </div>

                    <div className="merlin-badge-row">
                      {w.resume_path && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={busyResumeId === w.id}
                          onClick={() => void handleOpenResume(w)}
                        >
                          {busyResumeId === w.id ? "Opening…" : "Resume"}
                        </button>
                      )}
                      {alreadyInvited ? (
                        <span className="merlin-mono-meta">Invited</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={busyWaitlistId === w.id}
                          onClick={() => void handleInviteFromWaitlist(w)}
                        >
                          {busyWaitlistId === w.id ? "Inviting…" : "Invite"}
                        </button>
                      )}
                    </div>
                  </div>

                  {w.interests && (
                    <p className="merlin-p">
                      <span className="merlin-mono-meta">Interests: </span>
                      {w.interests}
                    </p>
                  )}

                  {w.links && (
                    <p className="merlin-p">
                      <span className="merlin-mono-meta">Links: </span>
                      {splitHttpsLinks(w.links).map((part, idx) =>
                        part.kind === "link" ? (
                          <a
                            key={idx}
                            href={part.value}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="merlin-ext-link"
                          >
                            {part.value}
                          </a>
                        ) : (
                          <span key={idx}>{part.value}</span>
                        ),
                      )}
                    </p>
                  )}

                  {w.note && (
                    <p className="merlin-muted">
                      <span className="merlin-mono-meta">Note: </span>
                      {w.note}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Members management */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Council &amp; Team Members ({members.length})</h2>
        <p className="merlin-muted">
          Only members explicitly granted <strong>Archmage</strong> see Council/Archmage tools. Assign any custom title below without granting Archmage privileges.
        </p>
        <div className="merlin-table-wrap">
          <table className="merlin-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Archmage Gate &amp; Custom Title</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isSelf = m.user_id === currentUserId;
                const isArchmage = m.role === "owner" || archmageIds.has(m.user_id);
                const curTitle = m.role === "owner" ? "First Friend" : (memberTitles[m.user_id] ?? "");
                return (
                  <tr key={m.user_id}>
                    <td>{memberLabel(m)}</td>
                    <td>{m.email}</td>
                    <td>
                      <select
                        aria-label={`Role for ${memberLabel(m)}`}
                        className="merlin-select merlin-select--compact"
                        value={m.role}
                        disabled={isSelf || busyMemberId === m.user_id}
                        onChange={(e) =>
                          void handleMemberChange(
                            m.user_id,
                            e.target.value as MemberRole,
                            m.active,
                          )
                        }
                      >
                        <option value="member">{ROLE_LABELS.member}</option>
                        <option value="owner">{ROLE_LABELS.owner}</option>
                      </select>
                    </td>
                    <td>
                      {m.role === "owner" ? (
                        <span className="status status--demo">First Friend (Owner)</span>
                      ) : (
                        <div className="merlin-actions" style={{ gap: 6 }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${isArchmage ? "btn-primary" : "btn-secondary"}`}
                            disabled={busyMemberId === m.user_id}
                            onClick={() => void handleToggleArchmage(m.user_id)}
                          >
                            {isArchmage ? "Revoke Archmage" : "Grant Archmage"}
                          </button>
                          <input
                            type="text"
                            defaultValue={curTitle}
                            placeholder="Title (e.g. Designer)"
                            className="merlin-input"
                            style={{ width: 130, padding: "4px 8px", fontSize: 12 }}
                            onBlur={(e) => {
                              if (e.target.value.trim() !== curTitle.trim()) {
                                void handleSetCustomTitle(m.user_id, e.target.value);
                              }
                            }}
                          />
                        </div>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={isSelf || busyMemberId === m.user_id}
                        onClick={() =>
                          void handleMemberChange(m.user_id, m.role, !m.active)
                        }
                      >
                        {m.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Post update */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Post update</h2>
        <form onSubmit={handlePostUpdate} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="upd-kind" className="merlin-label">
                Kind
              </Label>
              <select
                id="upd-kind"
                className="merlin-select"
                value={updateKind}
                onChange={(e) => setUpdateKind(e.target.value as UpdateKind)}
                disabled={updateBusy}
              >
                {UPDATE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="upd-title" className="merlin-label">
                Title <span className="merlin-req">*</span>
              </Label>
              <input
                id="upd-title"
                type="text"
                required
                className="merlin-input"
                value={updateTitle}
                onChange={(e) => setUpdateTitle(e.target.value)}
                disabled={updateBusy}
                maxLength={200}
              />
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="upd-body" className="merlin-label">
              Body (markdown)
            </Label>
            <textarea
              id="upd-body"
              rows={4}
              className="merlin-textarea"
              value={updateBody}
              onChange={(e) => setUpdateBody(e.target.value)}
              disabled={updateBusy}
              maxLength={8000}
            />
          </div>

          <label className="merlin-checkbox-row" htmlFor="upd-pinned">
            <input
              id="upd-pinned"
              type="checkbox"
              checked={updatePinned}
              onChange={(e) => setUpdatePinned(e.target.checked)}
              disabled={updateBusy}
            />
            <span>Pin to top of Overview</span>
          </label>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={updateBusy}>
              {updateBusy ? "Posting…" : "Post update"}
            </button>
          </div>
        </form>

        {updates.length > 0 && (
          <div className="merlin-stack-sm merlin-mt">
            {updates.map((u) => (
              <div key={u.id} className="merlin-inline-row">
                <span>
                  <strong>{u.title}</strong>{" "}
                  <span className="merlin-mono-meta">
                    ({u.kind} · {formatDate(u.created_at)})
                  </span>
                </span>
                <div className="merlin-badge-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={busyUpdateId === u.id}
                    onClick={() => void handleTogglePinUpdate(u)}
                  >
                    {u.pinned ? "Unpin" : "Pin"}
                  </button>
                  <button
                    type="button"
                    className="merlin-danger-link"
                    disabled={busyUpdateId === u.id}
                    onClick={() => void handleDeleteUpdate(u.id)}
                  >
                    {busyUpdateId === u.id ? "Working…" : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit KB sections */}
      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Edit sections</h2>
        {kb.map((row) => (
          <KbSectionEditor
            key={row.key}
            row={row}
            onSaved={onChanged}
            onError={setErr}
          />
        ))}

        <form onSubmit={handleAddKb} className="merlin-card merlin-form" noValidate>
          <h3 className="merlin-h3">Add new section</h3>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="kb-new-key" className="merlin-label">
                Key (lowercase, hyphens)
              </Label>
              <input
                id="kb-new-key"
                type="text"
                className="merlin-input"
                value={newKbKey}
                onChange={(e) => setNewKbKey(e.target.value)}
                disabled={newKbBusy}
                placeholder="status"
                maxLength={40}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="kb-new-title" className="merlin-label">
                Title
              </Label>
              <input
                id="kb-new-title"
                type="text"
                className="merlin-input"
                value={newKbTitle}
                onChange={(e) => setNewKbTitle(e.target.value)}
                disabled={newKbBusy}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="kb-new-sort" className="merlin-label">
                Sort order
              </Label>
              <input
                id="kb-new-sort"
                type="number"
                className="merlin-input"
                value={newKbSort}
                onChange={(e) => setNewKbSort(e.target.value)}
                disabled={newKbBusy}
              />
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="kb-new-body" className="merlin-label">
              Markdown body
            </Label>
            <textarea
              id="kb-new-body"
              rows={4}
              className="merlin-textarea merlin-textarea--mono"
              value={newKbBody}
              onChange={(e) => setNewKbBody(e.target.value)}
              disabled={newKbBusy}
            />
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={newKbBusy}>
              {newKbBusy ? "Adding…" : "Add section"}
            </button>
          </div>
        </form>
      </section>

      {/* Settings */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Settings</h2>
        <form onSubmit={handleSaveSettings} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="set-drive" className="merlin-label">
                drive_folder_url
              </Label>
              <input
                id="set-drive"
                type="url"
                className="merlin-input"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                disabled={settingsBusy}
                placeholder="https://drive.google.com/..."
              />
            </div>
            <div className="merlin-field">
              <Label htmlFor="set-terms" className="merlin-label">
                terms_version
              </Label>
              <input
                id="set-terms"
                type="text"
                className="merlin-input"
                value={termsVersion}
                onChange={(e) => setTermsVersion(e.target.value)}
                disabled={settingsBusy}
              />
            </div>
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={settingsBusy}>
              {settingsBusy ? "Saving…" : "Save settings"}
            </button>
          </div>
        </form>
      </section>

      {/* Notifications */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Notifications ({notifications.length})</h2>
        {notifications.length === 0 ? (
          <p className="merlin-muted">No notifications recorded yet.</p>
        ) : (
          <div className="merlin-stack-sm">
            {notifications.map((n) => (
              <article key={n.id} className="merlin-inline-row">
                <div className="merlin-stack-xs">
                  <div className="merlin-badge-row">
                    <span
                      className={
                        n.kind === "first_friend_below_51"
                          ? "status status--archived"
                          : "status status--active"
                      }
                    >
                      {n.kind === "first_friend_below_51" ? "below 51%" : "recovered"}
                    </span>
                    <span className="merlin-mono-meta">{Number(n.pct)}%</span>
                    <span className="merlin-mono-meta">
                      {formatDateTime(n.created_at)}
                    </span>
                  </div>
                  <p className="merlin-p">{n.message}</p>
                  <p className="merlin-mono-meta">
                    Telegram: {n.telegram_sent ? "sent" : "not sent"} · Email:{" "}
                    {n.email_sent ? "sent" : "not sent"}
                    {n.delivery_note ? ` · ${n.delivery_note}` : ""}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Other Friends' people records (First Friend read-only) */}
      {otherPeople.length > 0 && (
        <details className="merlin-card merlin-collapse-card">
          <summary className="merlin-collapse-summary">
            <span className="merlin-h2">
              People records from Archmages ({otherPeople.length})
            </span>
          </summary>
          <div className="merlin-collapse-body merlin-stack-sm">
            {otherPeople.map((person) => {
              const ownerId = recordOwnerId(person);
              const owner = membersById.get(ownerId);
              return (
                <article key={person.id} className="merlin-card merlin-list-card">
                  <div className="merlin-row-between">
                    <div className="merlin-badge-row">
                      <h3 className="merlin-h3">{person.name}</h3>
                      <span className="status">
                        {PERSON_GENDER_LABELS[person.gender] ?? person.gender}
                      </span>
                      <span className="merlin-muted">{person.profession}</span>
                    </div>
                    <span className="merlin-mono-meta">
                      By {memberLabel(owner, "Archmage")}
                    </span>
                  </div>
                  {(person.first_met || person.last_met) && (
                    <p className="merlin-mono-meta">
                      {person.first_met ? `First met: ${person.first_met}` : ""}
                      {person.first_met && person.last_met ? " · " : ""}
                      {person.last_met ? `Last met: ${person.last_met}` : ""}
                    </p>
                  )}
                  <p className="merlin-p">
                    <strong>Good:</strong> {person.good_1}; {person.good_2}
                  </p>
                  <p className="merlin-p">
                    <strong>Bad:</strong> {person.bad_1}; {person.bad_2}
                  </p>
                  {person.note && <p className="merlin-muted">{person.note}</p>}
                </article>
              );
            })}
          </div>
        </details>
      )}

      {/* Activity log */}
      <ActivitySection members={members} onError={setErr} />
    </div>
  );
}
