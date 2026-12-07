import { useEffect, useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import {
  addInvite,
  createUpdate,
  deleteKbSection,
  deleteUpdate,
  formatMerlinError,
  removeInvite,
  reviewContribution,
  saveKbSection,
  saveSetting,
  setMemberStatus,
  updatePinnedState,
} from "../../api";
import {
  UPDATE_KINDS,
  type MemberRole,
  type MerlinContribution,
  type MerlinInvite,
  type MerlinKbRow,
  type MerlinMember,
  type MerlinUpdate,
  type MerlinWaitlistEntry,
  type UpdateKind,
} from "../../types";
import { formatDate, isValidEmail, isValidHttpsUrl, memberLabel, trimOrNull } from "../../utils";

interface AdminTabProps {
  currentUserId: string;
  invites: MerlinInvite[];
  waitlist: MerlinWaitlistEntry[];
  contributions: MerlinContribution[];
  members: MerlinMember[];
  updates: MerlinUpdate[];
  kb: MerlinKbRow[];
  settings: Record<string, string>;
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
  membersById,
  onChanged,
}: AdminTabProps) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  function setErr(msg: string) {
    setNotice(null);
    setError(msg || null);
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
      setNotice("Invite added.");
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
    try {
      await addInvite({
        email: entry.email,
        role: "member",
        note: entry.name ? `From waitlist (${entry.name})` : "From waitlist",
      });
      setNotice(`Invited ${entry.email}.`);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    }
  }

  async function handleRemoveInvite(email: string) {
    setError(null);
    setNotice(null);
    try {
      await removeInvite(email);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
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
    setSettingsBusy(true);
    try {
      await Promise.all([
        saveSetting("drive_folder_url", driveUrl.trim()),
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
    try {
      await setMemberStatus({ user_id: userId, role, active });
      setNotice("Member updated.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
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
                <option value="member">member</option>
                <option value="owner">owner</option>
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
                    <td>{inv.role}</td>
                    <td>{formatDate(inv.invited_at)}</td>
                    <td>{inv.note ?? "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="merlin-danger-link"
                        onClick={() => void handleRemoveInvite(inv.email)}
                      >
                        Remove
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
          <div className="merlin-table-wrap">
            <table className="merlin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Note</th>
                  <th>Joined</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {waitlist.map((w) => {
                  const lower = w.email.toLowerCase();
                  const alreadyInvited =
                    invitedEmails.has(lower) || memberEmails.has(lower);
                  return (
                    <tr key={w.id}>
                      <td>{w.email}</td>
                      <td>{w.name ?? "—"}</td>
                      <td>{w.note ?? "—"}</td>
                      <td>{formatDate(w.created_at)}</td>
                      <td>
                        {alreadyInvited ? (
                          <span className="merlin-mono-meta">Invited</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleInviteFromWaitlist(w)}
                          >
                            Invite
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Members management */}
      <section className="merlin-card">
        <h2 className="merlin-h2">Members ({members.length})</h2>
        <div className="merlin-table-wrap">
          <table className="merlin-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isSelf = m.user_id === currentUserId;
                return (
                  <tr key={m.user_id}>
                    <td>{memberLabel(m)}</td>
                    <td>{m.email}</td>
                    <td>
                      <select
                        aria-label={`Role for ${memberLabel(m)}`}
                        className="merlin-select merlin-select--compact"
                        value={m.role}
                        disabled={isSelf}
                        onChange={(e) =>
                          void handleMemberChange(
                            m.user_id,
                            e.target.value as MemberRole,
                            m.active,
                          )
                        }
                      >
                        <option value="member">member</option>
                        <option value="owner">owner</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={isSelf}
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
                    onClick={() => {
                      setError(null);
                      setNotice(null);
                      void updatePinnedState(u.id, !u.pinned)
                        .then(onChanged)
                        .catch((err) => setError(formatMerlinError(err)));
                    }}
                  >
                    {u.pinned ? "Unpin" : "Pin"}
                  </button>
                  <button
                    type="button"
                    className="merlin-danger-link"
                    onClick={() => {
                      setError(null);
                      setNotice(null);
                      void deleteUpdate(u.id)
                        .then(onChanged)
                        .catch((err) => setError(formatMerlinError(err)));
                    }}
                  >
                    Delete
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
    </div>
  );
}
