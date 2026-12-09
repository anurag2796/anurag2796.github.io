import { useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { deleteLink, formatMerlinError, saveLink } from "../api";
import { LINK_KINDS, type LinkKind, type MerlinLink } from "../types";
import { brandKalki, isValidHttpsUrl, LINK_KIND_LABELS, trimOrNull } from "../utils";

interface LinksAdminSectionProps {
  links: MerlinLink[];
  onChanged: () => Promise<void>;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}

function LinkEditorRow({
  link,
  onChanged,
  onError,
  onNotice,
}: {
  link: MerlinLink;
  onChanged: () => Promise<void>;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [kind, setKind] = useState<LinkKind>(link.kind);
  const [note, setNote] = useState(link.note ?? "");
  const [sort, setSort] = useState(String(link.sort));
  const [busy, setBusy] = useState(false);

  function startEdit() {
    setTitle(link.title);
    setUrl(link.url);
    setKind(link.kind);
    setNote(link.note ?? "");
    setSort(String(link.sort));
    setEditing(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    onError("");
    if (!title.trim()) {
      onError("Link title is required.");
      return;
    }
    if (!url.trim() || !isValidHttpsUrl(url)) {
      onError("Link URL must start with https://");
      return;
    }
    const parsedSort = Number.parseInt(sort, 10);
    if (Number.isNaN(parsedSort)) {
      onError("Link sort order must be a whole number.");
      return;
    }

    setBusy(true);
    try {
      await saveLink({
        id: link.id,
        title: title.trim(),
        url: url.trim(),
        kind,
        note: trimOrNull(note),
        sort: parsedSort,
      });
      setEditing(false);
      onNotice("Link updated.");
      await onChanged();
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
      await deleteLink(link.id);
      onNotice("Link deleted.");
      await onChanged();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  if (!editing) {
    return (
      <div className="merlin-inline-row">
        <div className="merlin-stack-xs">
          <div className="merlin-badge-row">
            <span className="status">{LINK_KIND_LABELS[link.kind]}</span>
            {isValidHttpsUrl(link.url) ? (
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="merlin-ext-link"
              >
                {brandKalki(link.title)} ↗
              </a>
            ) : (
              <strong>{brandKalki(link.title)}</strong>
            )}
            <span className="merlin-mono-meta">sort {link.sort}</span>
          </div>
          {link.note && <p className="merlin-muted">{brandKalki(link.note)}</p>}
        </div>

        <div className="merlin-badge-row">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={busy}
            onClick={startEdit}
          >
            Edit
          </button>
          <button
            type="button"
            className="merlin-danger-link"
            disabled={busy}
            onClick={() => void handleDelete()}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="merlin-inline-editor" noValidate>
      <div className="merlin-form-grid">
        <div className="merlin-field">
          <Label htmlFor={`link-title-${link.id}`} className="merlin-label">
            Title <span className="merlin-req">*</span>
          </Label>
          <input
            id={`link-title-${link.id}`}
            type="text"
            className="merlin-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={busy}
            maxLength={120}
          />
        </div>
        <div className="merlin-field">
          <Label htmlFor={`link-url-${link.id}`} className="merlin-label">
            HTTPS URL <span className="merlin-req">*</span>
          </Label>
          <input
            id={`link-url-${link.id}`}
            type="url"
            className="merlin-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={busy}
          />
        </div>
        <div className="merlin-field">
          <Label htmlFor={`link-kind-${link.id}`} className="merlin-label">
            Kind
          </Label>
          <select
            id={`link-kind-${link.id}`}
            className="merlin-select"
            value={kind}
            onChange={(e) => setKind(e.target.value as LinkKind)}
            disabled={busy}
          >
            {LINK_KINDS.map((k) => (
              <option key={k} value={k}>
                {LINK_KIND_LABELS[k]}
              </option>
            ))}
          </select>
        </div>
        <div className="merlin-field">
          <Label htmlFor={`link-sort-${link.id}`} className="merlin-label">
            Sort order
          </Label>
          <input
            id={`link-sort-${link.id}`}
            type="number"
            className="merlin-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            disabled={busy}
          />
        </div>
      </div>

      <div className="merlin-field">
        <Label htmlFor={`link-note-${link.id}`} className="merlin-label">
          Note
        </Label>
        <input
          id={`link-note-${link.id}`}
          type="text"
          className="merlin-input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={busy}
          maxLength={200}
        />
      </div>

      <div className="merlin-actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
          {busy ? "Saving…" : "Save link"}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={() => setEditing(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function LinksAdminSection({
  links,
  onChanged,
  onError,
  onNotice,
}: LinksAdminSectionProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<LinkKind>("github");
  const [note, setNote] = useState("");
  const [sort, setSort] = useState("10");
  const [busy, setBusy] = useState(false);

  const sortedLinks = [...links].sort((a, b) => a.sort - b.sort || a.id - b.id);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    onError("");
    if (!title.trim()) {
      onError("Link title is required.");
      return;
    }
    if (!url.trim() || !isValidHttpsUrl(url)) {
      onError("Link URL must start with https://");
      return;
    }
    const parsedSort = Number.parseInt(sort, 10);
    if (Number.isNaN(parsedSort)) {
      onError("Link sort order must be a whole number.");
      return;
    }

    setBusy(true);
    try {
      await saveLink({
        title: title.trim(),
        url: url.trim(),
        kind,
        note: trimOrNull(note),
        sort: parsedSort,
      });
      setTitle("");
      setUrl("");
      setNote("");
      setSort("10");
      onNotice("Link added.");
      await onChanged();
    } catch (err) {
      onError(formatMerlinError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="merlin-card">
      <h2 className="merlin-h2">Links ({links.length})</h2>
      <form onSubmit={handleCreate} className="merlin-form" noValidate>
        <div className="merlin-form-grid">
          <div className="merlin-field">
            <Label htmlFor="new-link-title" className="merlin-label">
              Title <span className="merlin-req">*</span>
            </Label>
            <input
              id="new-link-title"
              type="text"
              required
              className="merlin-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={busy}
              maxLength={120}
              placeholder="GitHub org"
            />
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-link-url" className="merlin-label">
              HTTPS URL <span className="merlin-req">*</span>
            </Label>
            <input
              id="new-link-url"
              type="url"
              required
              className="merlin-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={busy}
              placeholder="https://github.com/..."
            />
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-link-kind" className="merlin-label">
              Kind
            </Label>
            <select
              id="new-link-kind"
              className="merlin-select"
              value={kind}
              onChange={(e) => setKind(e.target.value as LinkKind)}
              disabled={busy}
            >
              {LINK_KINDS.map((k) => (
                <option key={k} value={k}>
                  {LINK_KIND_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="merlin-field">
            <Label htmlFor="new-link-sort" className="merlin-label">
              Sort order
            </Label>
            <input
              id="new-link-sort"
              type="number"
              className="merlin-input"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              disabled={busy}
            />
          </div>
        </div>

        <div className="merlin-field">
          <Label htmlFor="new-link-note" className="merlin-label">
            Note
          </Label>
          <input
            id="new-link-note"
            type="text"
            className="merlin-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={busy}
            maxLength={200}
            placeholder="Optional description"
          />
        </div>

        <div className="merlin-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? "Adding…" : "Add link"}
          </button>
        </div>
      </form>

      {sortedLinks.length > 0 && (
        <div className="merlin-stack-sm merlin-mt">
          {sortedLinks.map((l) => (
            <LinkEditorRow
              key={l.id}
              link={l}
              onChanged={onChanged}
              onError={onError}
              onNotice={onNotice}
            />
          ))}
        </div>
      )}
    </section>
  );
}
