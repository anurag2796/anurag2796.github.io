import { useState } from "react";
import { formatMerlinError, setAccess } from "../api";
import type { MerlinAccess, MerlinMember, MerlinMemberPrivate } from "../types";
import {
  copyText,
  githubHandle,
  githubProfileUrl,
  memberLabel,
} from "../utils";

interface AccessChecklistSectionProps {
  members: MerlinMember[];
  allPrivate: MerlinMemberPrivate[];
  access: MerlinAccess[];
  onChanged: () => Promise<void>;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}

export function AccessChecklistSection({
  members,
  allPrivate,
  access,
  onChanged,
  onError,
  onNotice,
}: AccessChecklistSectionProps) {
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const activeMembers = members.filter((m) => m.active);
  const privateByUser = new Map(allPrivate.map((p) => [p.user_id, p]));
  const accessByUser = new Map(access.map((a) => [a.user_id, a]));

  const allGithubHandles = activeMembers
    .map((m) => githubHandle(m.github))
    .filter((v): v is string => Boolean(v));

  const allGoogleEmails = activeMembers
    .map((m) => privateByUser.get(m.user_id)?.google_email?.trim() ?? "")
    .filter(Boolean);

  async function handleCopy(label: string, value: string) {
    onError("");
    const ok = await copyText(value);
    if (ok) {
      onNotice(`Copied ${label}.`);
    } else {
      onError("Could not copy to clipboard.");
    }
  }

  async function handleToggle(
    userId: string,
    field: "github_added" | "drive_shared" | "chat_added",
    nextVal: boolean,
  ) {
    onError("");
    setBusyUserId(userId);
    try {
      await setAccess({ user_id: userId, [field]: nextVal });
      await onChanged();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <section className="merlin-card">
      <div className="merlin-row-between">
        <h2 className="merlin-h2">Access checklist ({activeMembers.length})</h2>
        <div className="merlin-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={allGithubHandles.length === 0}
            onClick={() =>
              void handleCopy(
                `${allGithubHandles.length} GitHub username${allGithubHandles.length === 1 ? "" : "s"}`,
                allGithubHandles.join(", "),
              )
            }
          >
            Copy all GitHub usernames
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={allGoogleEmails.length === 0}
            onClick={() =>
              void handleCopy(
                `${allGoogleEmails.length} Google email${allGoogleEmails.length === 1 ? "" : "s"}`,
                allGoogleEmails.join(", "),
              )
            }
          >
            Copy all Google emails
          </button>
        </div>
      </div>

      {activeMembers.length === 0 ? (
        <p className="merlin-muted">No active Archmages yet.</p>
      ) : (
        <div className="merlin-table-wrap">
          <table className="merlin-table">
            <thead>
              <tr>
                <th>Archmage</th>
                <th>GitHub</th>
                <th>Google email</th>
                <th>GitHub added</th>
                <th>Drive shared</th>
                <th>Chat added</th>
              </tr>
            </thead>
            <tbody>
              {activeMembers.map((m) => {
                const name = memberLabel(m, "Archmage");
                const ghHandle = githubHandle(m.github);
                const ghUrl = githubProfileUrl(m.github);
                const googleEmail =
                  privateByUser.get(m.user_id)?.google_email?.trim() ?? "";
                const rowAccess = accessByUser.get(m.user_id);
                const isBusy = busyUserId === m.user_id;

                return (
                  <tr key={m.user_id}>
                    <td>{name}</td>
                    <td>
                      {ghHandle && ghUrl ? (
                        <span className="merlin-copy-cell">
                          <a
                            href={ghUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="merlin-ext-link"
                          >
                            @{ghHandle} ↗
                          </a>
                          <button
                            type="button"
                            className="merlin-copy-btn"
                            onClick={() =>
                              void handleCopy(`@${ghHandle}`, ghHandle)
                            }
                          >
                            Copy
                          </button>
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      {googleEmail ? (
                        <span className="merlin-copy-cell">
                          <span>{googleEmail}</span>
                          <button
                            type="button"
                            className="merlin-copy-btn"
                            onClick={() =>
                              void handleCopy(googleEmail, googleEmail)
                            }
                          >
                            Copy
                          </button>
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        className="merlin-access-check"
                        aria-label={`GitHub added for ${name}`}
                        checked={Boolean(rowAccess?.github_added)}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleToggle(
                            m.user_id,
                            "github_added",
                            e.target.checked,
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        className="merlin-access-check"
                        aria-label={`Drive shared for ${name}`}
                        checked={Boolean(rowAccess?.drive_shared)}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleToggle(
                            m.user_id,
                            "drive_shared",
                            e.target.checked,
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        className="merlin-access-check"
                        aria-label={`Chat added for ${name}`}
                        checked={Boolean(rowAccess?.chat_added)}
                        disabled={isBusy}
                        onChange={(e) =>
                          void handleToggle(
                            m.user_id,
                            "chat_added",
                            e.target.checked,
                          )
                        }
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
