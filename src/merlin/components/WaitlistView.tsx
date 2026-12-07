import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { formatMerlinError, joinWaitlist, RESUME_MAX_BYTES } from "../api";
import { isMerlinConfigured } from "../config";
import { isValidEmail, trimOrNull } from "../utils";
import "../join.css";

interface WaitlistViewProps {
  onGoToSignIn: () => void;
}

const NAME_MAX = 120;
const EMAIL_MAX = 254;
const GITHUB_MAX = 40;
const GITHUB_PATTERN = /^[A-Za-z0-9-]{1,39}$/;
const LINKS_MAX = 1000;
const INTERESTS_MAX = 2000;
const NOTE_MAX = 1000;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateResumeFile(file: File): string | null {
  const looksPdf =
    file.type === "application/pdf" ||
    (file.type === "" && /\.pdf$/i.test(file.name));
  if (!looksPdf) {
    return "Resume must be a PDF.";
  }
  if (file.size <= 0) {
    return "That PDF file appears to be empty.";
  }
  if (file.size > RESUME_MAX_BYTES) {
    return "Resume must be 5 MB or smaller.";
  }
  return null;
}

export function WaitlistView({ onGoToSignIn }: WaitlistViewProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [github, setGithub] = useState("");
  const [links, setLinks] = useState("");
  const [interests, setInterests] = useState("");
  const [note, setNote] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const disabled = !isMerlinConfigured || submitting;

  function applySelectedFile(file: File | null) {
    if (!file) return;
    const fileError = validateResumeFile(file);
    if (fileError) {
      setResume(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setError(fileError);
      return;
    }
    setError(null);
    setResume(file);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    applySelectedFile(file);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (disabled) return;
    setDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setDragging(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0] ?? null;
    applySelectedFile(file);
  }

  function clearResume() {
    setResume(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isMerlinConfigured) return;

    setError(null);

    const cleanName = name.trim();
    if (!cleanName) {
      setError("Please enter your name.");
      return;
    }
    if (cleanName.length > NAME_MAX) {
      setError(`Name must be ${NAME_MAX} characters or fewer.`);
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    const rawGithub = github.trim();
    const cleanGithub = rawGithub.replace(/^@/, "");
    if (rawGithub && !GITHUB_PATTERN.test(cleanGithub)) {
      setError(
        "GitHub username may only contain letters, numbers, and hyphens (up to 39 characters).",
      );
      return;
    }

    if (links.trim().length > LINKS_MAX) {
      setError("Links must be 1,000 characters or fewer.");
      return;
    }

    if (!resume) {
      setError("Please attach your resume (PDF, max 5 MB).");
      return;
    }
    const resumeError = validateResumeFile(resume);
    if (resumeError) {
      setError(resumeError);
      return;
    }

    const cleanInterests = interests.trim();
    if (!cleanInterests) {
      setError("Please share what you would want to work on.");
      return;
    }
    if (cleanInterests.length > INTERESTS_MAX) {
      setError("Specialty response must be 2,000 characters or fewer.");
      return;
    }

    if (note.trim().length > NOTE_MAX) {
      setError("Note must be 1,000 characters or fewer.");
      return;
    }

    setSubmitting(true);
    try {
      await joinWaitlist({
        email: cleanEmail,
        name: cleanName,
        github: cleanGithub || null,
        links: trimOrNull(links),
        interests: cleanInterests,
        note: trimOrNull(note),
        resume,
      });
      setSubmitted(true);
      setName("");
      setEmail("");
      setGithub("");
      setLinks("");
      setInterests("");
      setNote("");
      clearResume();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-join-wrap">
        <header className="merlin-auth-head">
          <p className="kicker">MERLIN</p>
          <h1 className="merlin-h1">Join Merlin</h1>
          <p className="merlin-lead">Invite-only. Applications are open.</p>
        </header>

        <section className="merlin-card">
          {!isMerlinConfigured && (
            <p className="merlin-notice" role="status">
              The waitlist opens soon.
            </p>
          )}

          {submitted ? (
            <div className="merlin-status-box merlin-status-box--ok" aria-live="polite">
              <p>You&apos;re on the list. We&apos;ll be in touch.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="merlin-form" noValidate>
              <div className="merlin-form-grid">
                <div className="merlin-field">
                  <Label htmlFor="wl-name" className="merlin-label">
                    Name <span className="merlin-req">*</span>
                  </Label>
                  <input
                    id="wl-name"
                    type="text"
                    required
                    autoComplete="name"
                    className="merlin-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={disabled}
                    placeholder="Your name"
                    maxLength={NAME_MAX}
                  />
                </div>

                <div className="merlin-field">
                  <Label htmlFor="wl-email" className="merlin-label">
                    Email <span className="merlin-req">*</span>
                  </Label>
                  <input
                    id="wl-email"
                    type="email"
                    required
                    autoComplete="email"
                    className="merlin-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={disabled}
                    placeholder="you@example.com"
                    maxLength={EMAIL_MAX}
                  />
                </div>
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-github" className="merlin-label">
                  GitHub username
                </Label>
                <input
                  id="wl-github"
                  type="text"
                  autoComplete="username"
                  className="merlin-input"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  disabled={disabled}
                  placeholder="username"
                  maxLength={GITHUB_MAX}
                />
                <span className="merlin-hint">
                  Optional. Letters, numbers, and hyphens only.
                </span>
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-links" className="merlin-label">
                  Links
                </Label>
                <textarea
                  id="wl-links"
                  rows={2}
                  className="merlin-textarea"
                  value={links}
                  onChange={(e) => setLinks(e.target.value)}
                  disabled={disabled}
                  placeholder="LinkedIn, portfolio, or anything useful"
                  maxLength={LINKS_MAX}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-resume-btn" className="merlin-label">
                  Resume (PDF, max 5 MB) <span className="merlin-req">*</span>
                </Label>
                <div
                  className={[
                    "merlin-dropzone",
                    dragging ? "is-dragging" : "",
                    disabled ? "is-disabled" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    id="wl-resume"
                    type="file"
                    accept="application/pdf,.pdf"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="merlin-file-input-hidden"
                    onChange={handleFileChange}
                    disabled={disabled}
                  />
                  <div className="merlin-dropzone-row">
                    <div className="merlin-dropzone-copy">
                      <span className="merlin-dropzone-title">
                        Drop your PDF here, or choose a file
                      </span>
                      <span id="wl-resume-hint" className="merlin-hint">
                        PDF only, up to 5 MB
                      </span>
                    </div>
                    <button
                      id="wl-resume-btn"
                      type="button"
                      className="merlin-dropzone-pick"
                      aria-describedby="wl-resume-hint"
                      disabled={disabled}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {resume ? "Replace PDF" : "Choose PDF"}
                    </button>
                  </div>

                  {resume && (
                    <div className="merlin-file-pill">
                      <div className="merlin-file-meta">
                        <span className="merlin-file-name">{resume.name}</span>
                        <span className="merlin-file-size">{formatBytes(resume.size)}</span>
                      </div>
                      <button
                        type="button"
                        className="merlin-danger-link"
                        disabled={disabled}
                        onClick={clearResume}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-interests" className="merlin-label">
                  What would you want to work on? Your specialty?{" "}
                  <span className="merlin-req">*</span>
                </Label>
                <textarea
                  id="wl-interests"
                  rows={3}
                  required
                  className="merlin-textarea"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  disabled={disabled}
                  placeholder="Your background, specialty, and what you want to work on"
                  maxLength={INTERESTS_MAX}
                />
                <div className="merlin-field-foot">
                  <span className="merlin-hint">Required</span>
                  <span className="merlin-mono-meta">
                    {interests.length}/{INTERESTS_MAX}
                  </span>
                </div>
              </div>

              <div className="merlin-field">
                <Label htmlFor="wl-note" className="merlin-label">
                  Note
                </Label>
                <textarea
                  id="wl-note"
                  rows={2}
                  className="merlin-textarea"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={disabled}
                  placeholder="Anything else you'd like to share (optional)"
                  maxLength={NOTE_MAX}
                />
              </div>

              <div aria-live="polite">
                {error && <p className="merlin-error">{error}</p>}
              </div>

              <div className="merlin-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={disabled}
                >
                  {submitting ? "Submitting…" : "Submit application"}
                </button>
              </div>
            </form>
          )}
        </section>

        <div className="merlin-auth-foot">
          {isMerlinConfigured ? (
            <button
              type="button"
              className="merlin-text-link"
              disabled={submitting}
              onClick={onGoToSignIn}
            >
              Already invited? Sign in
            </button>
          ) : (
            <span className="merlin-muted">Already invited? Sign in</span>
          )}
        </div>
      </div>
    </div>
  );
}
