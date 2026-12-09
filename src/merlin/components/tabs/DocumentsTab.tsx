import { useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { addDocument, deleteDocument, formatMerlinError } from "../../api";
import {
  DOCUMENT_CATEGORIES,
  type DocumentCategory,
  type MemberRole,
  type MerlinDocument,
  type MerlinMember,
} from "../../types";
import { formatDate, isValidHttpsUrl, memberLabel, trimOrNull } from "../../utils";

interface DocumentsTabProps {
  currentUserId: string;
  currentRole: MemberRole;
  documents: MerlinDocument[];
  driveFolderUrl?: string;
  membersById: Map<string, MerlinMember>;
  onChanged: () => Promise<void>;
}

export function DocumentsTab({
  currentUserId,
  currentRole,
  documents,
  driveFolderUrl,
  membersById,
  onChanged,
}: DocumentsTabProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("other");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const hasDriveUrl = Boolean(driveFolderUrl && isValidHttpsUrl(driveFolderUrl));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!url.trim() || !isValidHttpsUrl(url)) {
      setError("Document URL must start with https://");
      return;
    }

    setSubmitting(true);
    try {
      await addDocument({
        title: title.trim(),
        url: url.trim(),
        category,
        note: trimOrNull(note),
      });
      setTitle("");
      setUrl("");
      setNote("");
      setSuccess("Document link added.");
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    setSuccess(null);
    setDeletingId(id);
    try {
      await deleteDocument(id);
      await onChanged();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="merlin-stack-lg">
      <section className="merlin-card">
        <div className="merlin-row-between">
          <div>
            <h2 className="merlin-h2">Shared Google Drive (Files &amp; Transcripts)</h2>
            <p className="merlin-muted">
              Transcripts, PDFs, and project documents are stored in Google Drive
              — never duplicated in cloud DB. Upload files to the shared Drive
              folder and log their links below so they count toward Merlin.
            </p>
          </div>
          {hasDriveUrl ? (
            <a
              href={driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Open the shared Drive folder ↗
            </a>
          ) : (
            <span className="status status--prototype">
              Drive folder placeholder (awaiting First Friend link)
            </span>
          )}
        </div>
        {!hasDriveUrl && (
          <p className="merlin-hint">
            Placeholder active: First Friend will link the shared Drive folder in
            Admin → Settings. Meanwhile, upload to your Drive folder and log the
            https://drive.google.com/... link below.
          </p>
        )}
      </section>

      <section className="merlin-card">
        <h2 className="merlin-h2">Add a document link</h2>
        <form onSubmit={handleSubmit} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="doc-title" className="merlin-label">
                Title <span className="merlin-req">*</span>
              </Label>
              <input
                id="doc-title"
                type="text"
                required
                className="merlin-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={submitting}
                maxLength={200}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="doc-cat" className="merlin-label">
                Category
              </Label>
              <select
                id="doc-cat"
                className="merlin-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                disabled={submitting}
              >
                {DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="doc-url" className="merlin-label">
              URL <span className="merlin-req">*</span>
            </Label>
            <input
              id="doc-url"
              type="url"
              required
              className="merlin-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={submitting}
              placeholder="https://drive.google.com/..."
            />
            <span className="merlin-hint">
              Any https:// URL works (Google Drive links recommended).
            </span>
          </div>

          <div className="merlin-field">
            <Label htmlFor="doc-note" className="merlin-label">
              Note
            </Label>
            <textarea
              id="doc-note"
              rows={2}
              className="merlin-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={submitting}
              maxLength={1000}
            />
          </div>

          <div aria-live="polite">
            {error && <p className="merlin-error">{error}</p>}
            {success && (
              <p className="merlin-status-box merlin-status-box--ok">{success}</p>
            )}
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Adding…" : "Add link"}
            </button>
          </div>
        </form>
      </section>

      <section className="merlin-stack-md">
        <h2 className="merlin-h2">Shared links</h2>
        {documents.length === 0 ? (
          <p className="merlin-muted">No document links added yet.</p>
        ) : (
          <div className="merlin-stack-sm">
            {documents.map((doc) => {
              const adder = membersById.get(doc.added_by);
              const canDelete =
                doc.added_by === currentUserId || currentRole === "owner";
              return (
                <article key={doc.id} className="merlin-card merlin-list-card">
                  <div className="merlin-row-between">
                    <span className="status">{doc.category}</span>
                    <span className="merlin-mono-meta">
                      {formatDate(doc.created_at)}
                    </span>
                  </div>
                  <h3 className="merlin-h3">
                    {isValidHttpsUrl(doc.url) ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="merlin-ext-link"
                      >
                        {doc.title} ↗
                      </a>
                    ) : (
                      <span>{doc.title}</span>
                    )}
                  </h3>
                  {doc.note && <p className="merlin-p">{doc.note}</p>}
                  <div className="merlin-row-between">
                    <span className="merlin-mono-meta">
                      Added by {memberLabel(adder)}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        className="merlin-danger-link"
                        disabled={deletingId === doc.id}
                        onClick={() => void handleDelete(doc.id)}
                      >
                        {deletingId === doc.id ? "Removing…" : "Delete"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
