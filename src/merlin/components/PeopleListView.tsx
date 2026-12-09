import { useState, type ChangeEvent, type FormEvent } from "react";
import { formatMerlinError, signOut, submitPeopleList } from "../api";
import { buildTemplateCsv, parsePeopleCsv } from "../peopleCsv";
import type { MerlinMember, PeopleListRow } from "../types";
import { brandKalki } from "../utils";

interface PeopleListViewProps {
  member: MerlinMember;
  have: number;
  need: number;
  onCompleted: () => void;
}

const MAX_CSV_BYTES = 200 * 1024;
const TEMPLATE_FILENAME = "kalki-people-list.csv";

export function PeopleListView({
  member,
  have,
  need,
  onCompleted,
}: PeopleListViewProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<PeopleListRow[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const targetCount = need > 0 ? need : 10;
  const stillNeeded = Math.max(1, targetCount - have);
  const readyToSubmit =
    rows.length >= stillNeeded &&
    parseErrors.length === 0 &&
    !fileError &&
    !submitting;

  function handleDownloadTemplate() {
    const csv = buildTemplateCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = TEMPLATE_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0] ?? null;
    input.value = "";
    if (!file) return;

    setSubmitError(null);
    setFileError(null);
    setFileName(file.name);

    if (!/\.(csv|txt)$/i.test(file.name.trim())) {
      setRows([]);
      setParseErrors([]);
      setFileError("Please select a .csv or .txt file.");
      return;
    }

    if (file.size <= 0) {
      setRows([]);
      setParseErrors([]);
      setFileError("That file appears to be empty.");
      return;
    }

    if (file.size > MAX_CSV_BYTES) {
      setRows([]);
      setParseErrors([]);
      setFileError("File is too large. Please upload a CSV of 200 KB or smaller.");
      return;
    }

    try {
      const text = await file.text();
      const parsed = parsePeopleCsv(text);
      setRows(parsed.rows);
      setParseErrors(parsed.errors);
    } catch {
      setRows([]);
      setParseErrors([]);
      setFileError("Could not read that file. Please check it is a plain text CSV.");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!readyToSubmit) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await submitPeopleList(rows);
      onCompleted();
    } catch (err) {
      setSubmitError(brandKalki(formatMerlinError(err)));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-onboard-wrap">
        <header className="merlin-topbar">
          <div>
            <p className="kicker">KALKI · PEOPLE RECORD</p>
            <h1 className="merlin-h1">Your first {targetCount} people</h1>
            <p className="merlin-muted">Signed in as {member.email}</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={submitting}
            onClick={() => {
              void signOut().catch((err) => setSubmitError(formatMerlinError(err)));
            }}
          >
            Sign out
          </button>
        </header>

        <section className="merlin-card" aria-labelledby="people-rules-heading">
          <p className="merlin-lead">
            Before you enter the Kalki dashboard, upload a CSV list of at least{" "}
            {targetCount} people you know.
          </p>

          {have > 0 && (
            <p className="merlin-notice">
              You already have {have} of {targetCount} people recorded. Upload a
              list of at least {stillNeeded} more to continue.
            </p>
          )}

          <div className="merlin-stack-sm">
            <h2 id="people-rules-heading" className="merlin-h2">
              What to include for each person
            </h2>
            <ul className="merlin-people-rules">
              <li>Name and occupation</li>
              <li>When you first met and when you last met (approximate dates or notes are fine)</li>
              <li>Two good qualities and two bad qualities</li>
              <li>Anything else worth sharing (optional; leave blank if none)</li>
            </ul>
          </div>

          <div className="merlin-stack-sm">
            <h2 className="merlin-h2">Rules</h2>
            <ul className="merlin-people-rules">
              <li>
                <strong>People outside Kalki only:</strong> Do not list Kalki&apos;s
                First Friend or any current Archmage.
              </li>
              <li>
                <strong>Private:</strong> Only you and the First Friend can see this
                list.
              </li>
              <li>
                <strong>No sensitive details:</strong> Do not include contact details
                (phone numbers, emails, addresses), ID numbers, or health or financial
                details.
              </li>
            </ul>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="merlin-card merlin-form"
          noValidate
        >
          <div className="merlin-row-between">
            <div className="merlin-stack-xs">
              <h2 className="merlin-h2">Upload your CSV</h2>
              <p className="merlin-hint">
                Download the template, fill in at least {targetCount} people, and
                upload the saved .csv file (max 200 KB).
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleDownloadTemplate}
              disabled={submitting}
            >
              Download template (CSV)
            </button>
          </div>

          <div className="merlin-field">
            <label className="merlin-label" htmlFor="people-csv-input">
              CSV file (.csv or .txt, max 200 KB)
            </label>
            <input
              id="people-csv-input"
              type="file"
              accept=".csv,.txt"
              className="merlin-input"
              onChange={(e) => void handleFileChange(e)}
              disabled={submitting}
            />
            {fileName && (
              <p className="merlin-mono-meta">Selected file: {fileName}</p>
            )}
          </div>

          <div className="merlin-row-between" aria-live="polite">
            <span
              className={`merlin-status-box ${
                rows.length >= stillNeeded && parseErrors.length === 0 && !fileError
                  ? "merlin-status-box--ok"
                  : "merlin-status-box--info"
              }`}
            >
              {rows.length} of {stillNeeded}
            </span>
          </div>

          {fileError && (
            <p className="merlin-error" role="alert">
              {fileError}
            </p>
          )}

          {parseErrors.length > 0 && (
            <div className="merlin-error" role="alert">
              <p>
                <strong>
                  Fix {parseErrors.length}{" "}
                  {parseErrors.length === 1 ? "issue" : "issues"} in your CSV before
                  submitting:
                </strong>
              </p>
              <ul className="merlin-people-errors">
                {parseErrors.map((err, idx) => (
                  <li key={`${idx}-${err}`}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {rows.length > 0 && (
            <div className="merlin-stack-xs">
              <h3 className="merlin-h3">Preview ({rows.length})</h3>
              <div className="merlin-table-wrap merlin-people-preview-wrap">
                <table className="merlin-table merlin-people-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Occupation</th>
                      <th>First met</th>
                      <th>Last met</th>
                      <th>Good 1</th>
                      <th>Good 2</th>
                      <th>Bad 1</th>
                      <th>Bad 2</th>
                      <th>Something else</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={`${idx}-${row.name}`}>
                        <td className="merlin-mono-meta">{idx + 1}</td>
                        <td>{row.name}</td>
                        <td>{row.occupation}</td>
                        <td>{row.first_met}</td>
                        <td>{row.last_met}</td>
                        <td>{row.good_1}</td>
                        <td>{row.good_2}</td>
                        <td>{row.bad_1}</td>
                        <td>{row.bad_2}</td>
                        <td>{row.something_else || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div aria-live="polite">
            {submitError && (
              <p className="merlin-error" role="alert">
                {submitError}
              </p>
            )}
          </div>

          <div className="merlin-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!readyToSubmit}
            >
              {submitting ? "Submitting…" : "Submit list and continue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
