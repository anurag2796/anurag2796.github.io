import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import {
  deletePerson,
  formatMerlinError,
  getTranscriptUrl,
  savePerson,
  uploadTranscript,
  validateTranscriptFile,
} from "../../api";
import { SUPABASE_URL } from "../../config";
import {
  PERSON_GENDERS,
  TRANSCRIPT_KINDS,
  type MerlinPerson,
  type MerlinTranscript,
  type PersonGender,
  type TranscriptKind,
} from "../../types";
import {
  formatDate,
  PERSON_GENDER_LABELS,
  recordOwnerId,
  safeHttpsUrl,
  TRANSCRIPT_KIND_LABELS,
  trimOrNull,
} from "../../utils";

interface PeopleTabProps {
  currentUserId: string;
  people: MerlinPerson[];
  transcripts: MerlinTranscript[];
  onChanged: () => Promise<void>;
}

const MAX_PEOPLE = 1000;

export function PeopleTab({
  currentUserId,
  people,
  transcripts,
  onChanged,
}: PeopleTabProps) {
  const formRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Person form state (create & edit)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [gender, setGender] = useState<PersonGender>("unspecified");
  const [profession, setProfession] = useState("");
  const [firstMet, setFirstMet] = useState("");
  const [lastMet, setLastMet] = useState("");
  const [good1, setGood1] = useState("");
  const [good2, setGood2] = useState("");
  const [bad1, setBad1] = useState("");
  const [bad2, setBad2] = useState("");
  const [note, setNote] = useState("");

  const [personBusy, setPersonBusy] = useState(false);
  const [deletingPersonId, setDeletingPersonId] = useState<number | null>(null);
  const [personError, setPersonError] = useState<string | null>(null);
  const [personSuccess, setPersonSuccess] = useState<string | null>(null);

  // Transcript form state
  const [transcriptKind, setTranscriptKind] = useState<TranscriptKind>("people_record");
  const [transcriptTitle, setTranscriptTitle] = useState("");
  const [transcriptNote, setTranscriptNote] = useState("");
  const [transcriptFile, setTranscriptFile] = useState<File | null>(null);
  const [transcriptBusy, setTranscriptBusy] = useState(false);
  const [openingTranscriptId, setOpeningTranscriptId] = useState<number | null>(null);
  const [transcriptError, setTranscriptError] = useState<string | null>(null);
  const [transcriptSuccess, setTranscriptSuccess] = useState<string | null>(null);

  const ownPeople = people.filter((p) => {
    const owner = recordOwnerId(p);
    return !owner || owner === currentUserId;
  });

  const ownTranscripts = transcripts.filter((t) => {
    const owner = recordOwnerId(t);
    return !owner || owner === currentUserId;
  });

  function resetPersonForm() {
    setEditingId(null);
    setName("");
    setGender("unspecified");
    setProfession("");
    setFirstMet("");
    setLastMet("");
    setGood1("");
    setGood2("");
    setBad1("");
    setBad2("");
    setNote("");
  }

  function startEdit(person: MerlinPerson) {
    setPersonError(null);
    setPersonSuccess(null);
    setEditingId(person.id);
    setName(person.name);
    setGender(person.gender);
    setProfession(person.profession);
    setFirstMet(person.first_met ?? "");
    setLastMet(person.last_met ?? "");
    setGood1(person.good_1);
    setGood2(person.good_2);
    setBad1(person.bad_1);
    setBad2(person.bad_2);
    setNote(person.note ?? "");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    nameInputRef.current?.focus();
  }

  async function handleSavePerson(e: FormEvent) {
    e.preventDefault();
    setPersonError(null);
    setPersonSuccess(null);

    if (!name.trim() || name.trim().length > 120) {
      setPersonError("Name is required (up to 120 characters).");
      return;
    }
    if (!profession.trim() || profession.trim().length > 120) {
      setPersonError("Profession is required (up to 120 characters).");
      return;
    }
    if (firstMet.trim().length > 60 || lastMet.trim().length > 60) {
      setPersonError("First met and last met must be 60 characters or fewer.");
      return;
    }
    if (
      !good1.trim() ||
      !good2.trim() ||
      !bad1.trim() ||
      !bad2.trim() ||
      good1.trim().length > 200 ||
      good2.trim().length > 200 ||
      bad1.trim().length > 200 ||
      bad2.trim().length > 200
    ) {
      setPersonError(
        "All two good and two bad qualities are required (up to 200 characters each).",
      );
      return;
    }
    if (note.trim().length > 1000) {
      setPersonError("Note must be 1,000 characters or fewer.");
      return;
    }

    setPersonBusy(true);
    try {
      const wasEditing = editingId !== null;
      await savePerson({
        id: editingId ?? undefined,
        name: name.trim(),
        gender,
        profession: profession.trim(),
        first_met: trimOrNull(firstMet),
        last_met: trimOrNull(lastMet),
        good_1: good1.trim(),
        good_2: good2.trim(),
        bad_1: bad1.trim(),
        bad_2: bad2.trim(),
        note: trimOrNull(note),
      });
      resetPersonForm();
      setPersonSuccess(wasEditing ? "Entry updated." : "Person saved.");
      await onChanged();
    } catch (err) {
      setPersonError(formatMerlinError(err));
    } finally {
      setPersonBusy(false);
    }
  }

  async function handleDeletePerson(id: number) {
    setPersonError(null);
    setPersonSuccess(null);
    setDeletingPersonId(id);
    try {
      await deletePerson(id);
      if (editingId === id) {
        resetPersonForm();
      }
      await onChanged();
    } catch (err) {
      setPersonError(formatMerlinError(err));
    } finally {
      setDeletingPersonId(null);
    }
  }

  function handleTranscriptFileChange(e: ChangeEvent<HTMLInputElement>) {
    setTranscriptError(null);
    setTranscriptSuccess(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setTranscriptFile(null);
      return;
    }
    const check = validateTranscriptFile(file);
    if (!check.ok) {
      setTranscriptFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTranscriptError(check.error);
      return;
    }
    setTranscriptFile(file);
    if (!transcriptTitle.trim()) {
      const base = file.name.replace(/\.[^.]+$/, "");
      if (base) setTranscriptTitle(base.slice(0, 120));
    }
  }

  async function handleUploadTranscript(e: FormEvent) {
    e.preventDefault();
    setTranscriptError(null);
    setTranscriptSuccess(null);

    if (!transcriptTitle.trim()) {
      setTranscriptError("Transcript title is required.");
      return;
    }
    if (!transcriptFile) {
      setTranscriptError("Please choose a transcript file (.txt, .md, .json, or .pdf).");
      return;
    }
    const check = validateTranscriptFile(transcriptFile);
    if (!check.ok) {
      setTranscriptError(check.error);
      return;
    }

    setTranscriptBusy(true);
    try {
      await uploadTranscript({
        kind: transcriptKind,
        title: transcriptTitle.trim(),
        note: trimOrNull(transcriptNote),
        file: transcriptFile,
      });
      setTranscriptTitle("");
      setTranscriptNote("");
      setTranscriptFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTranscriptSuccess("Transcript uploaded.");
      await onChanged();
    } catch (err) {
      setTranscriptError(formatMerlinError(err));
    } finally {
      setTranscriptBusy(false);
    }
  }

  async function handleOpenTranscript(transcript: MerlinTranscript) {
    setTranscriptError(null);
    setOpeningTranscriptId(transcript.id);
    try {
      const signedUrl = await getTranscriptUrl(transcript.path);
      const safeUrl =
        safeHttpsUrl(signedUrl) ??
        (SUPABASE_URL.startsWith("http://") && signedUrl.startsWith(SUPABASE_URL)
          ? signedUrl
          : null);
      if (!safeUrl) {
        setTranscriptError("Transcript link was invalid.");
        return;
      }
      const win = window.open(safeUrl, "_blank", "noopener,noreferrer");
      if (!win) {
        setTranscriptError(
          "Pop-up blocked. Please allow pop-ups for this site to open the transcript.",
        );
      }
    } catch (err) {
      setTranscriptError(formatMerlinError(err));
    } finally {
      setOpeningTranscriptId(null);
    }
  }

  return (
    <div className="merlin-stack-lg">
      <p className="merlin-notice" role="note">
        Private: only you and Merlin&apos;s First Friend can see these entries. A
        first name or nickname is enough. Delete any entry whenever you want.
      </p>

      <section ref={formRef} className="merlin-card">
        <div className="merlin-row-between">
          <h2 className="merlin-h2">
            {editingId !== null ? "Edit person" : "Add a person"}
          </h2>
          <span className="merlin-mono-meta">
            {ownPeople.length.toLocaleString()} of {MAX_PEOPLE.toLocaleString()}
          </span>
        </div>

        <form onSubmit={handleSavePerson} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="ppl-name" className="merlin-label">
                Name or nickname <span className="merlin-req">*</span>
              </Label>
              <input
                ref={nameInputRef}
                id="ppl-name"
                type="text"
                required
                className="merlin-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={personBusy}
                maxLength={120}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-gender" className="merlin-label">
                Gender <span className="merlin-req">*</span>
              </Label>
              <select
                id="ppl-gender"
                className="merlin-select"
                value={gender}
                onChange={(e) => setGender(e.target.value as PersonGender)}
                disabled={personBusy}
              >
                {PERSON_GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {PERSON_GENDER_LABELS[g]}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-profession" className="merlin-label">
                Profession <span className="merlin-req">*</span>
              </Label>
              <input
                id="ppl-profession"
                type="text"
                required
                className="merlin-input"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                disabled={personBusy}
                maxLength={120}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-first-met" className="merlin-label">
                First met
              </Label>
              <input
                id="ppl-first-met"
                type="text"
                className="merlin-input"
                value={firstMet}
                onChange={(e) => setFirstMet(e.target.value)}
                disabled={personBusy}
                maxLength={60}
                placeholder='e.g. "age 10" or "2019"'
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-last-met" className="merlin-label">
                Last met
              </Label>
              <input
                id="ppl-last-met"
                type="text"
                className="merlin-input"
                value={lastMet}
                onChange={(e) => setLastMet(e.target.value)}
                disabled={personBusy}
                maxLength={60}
                placeholder='e.g. "last month" or "2024"'
              />
            </div>
          </div>

          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="ppl-good1" className="merlin-label">
                Good quality 1 <span className="merlin-req">*</span>
              </Label>
              <input
                id="ppl-good1"
                type="text"
                required
                className="merlin-input"
                value={good1}
                onChange={(e) => setGood1(e.target.value)}
                disabled={personBusy}
                maxLength={200}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-good2" className="merlin-label">
                Good quality 2 <span className="merlin-req">*</span>
              </Label>
              <input
                id="ppl-good2"
                type="text"
                required
                className="merlin-input"
                value={good2}
                onChange={(e) => setGood2(e.target.value)}
                disabled={personBusy}
                maxLength={200}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-bad1" className="merlin-label">
                Bad quality 1 <span className="merlin-req">*</span>
              </Label>
              <input
                id="ppl-bad1"
                type="text"
                required
                className="merlin-input"
                value={bad1}
                onChange={(e) => setBad1(e.target.value)}
                disabled={personBusy}
                maxLength={200}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ppl-bad2" className="merlin-label">
                Bad quality 2 <span className="merlin-req">*</span>
              </Label>
              <input
                id="ppl-bad2"
                type="text"
                required
                className="merlin-input"
                value={bad2}
                onChange={(e) => setBad2(e.target.value)}
                disabled={personBusy}
                maxLength={200}
              />
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="ppl-note" className="merlin-label">
              Note
            </Label>
            <textarea
              id="ppl-note"
              rows={2}
              className="merlin-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={personBusy}
              maxLength={1000}
              placeholder="Optional context"
            />
          </div>

          <div aria-live="polite">
            {personError && <p className="merlin-error">{personError}</p>}
            {personSuccess && (
              <p className="merlin-status-box merlin-status-box--ok">
                {personSuccess}
              </p>
            )}
          </div>

          <div className="merlin-actions">
            <button type="submit" className="btn btn-primary" disabled={personBusy}>
              {personBusy
                ? "Saving…"
                : editingId !== null
                  ? "Save changes"
                  : "Save person"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={personBusy}
                onClick={resetPersonForm}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="merlin-card">
        <div className="merlin-row-between">
          <h2 className="merlin-h2">Your people record</h2>
          <span className="merlin-mono-meta">
            {ownPeople.length.toLocaleString()} of {MAX_PEOPLE.toLocaleString()}
          </span>
        </div>

        {ownPeople.length === 0 ? (
          <p className="merlin-muted">No entries recorded yet.</p>
        ) : (
          <div className="merlin-stack-sm">
            {ownPeople.map((person) => (
              <article key={person.id} className="merlin-card merlin-list-card">
                <div className="merlin-row-between">
                  <div className="merlin-badge-row">
                    <h3 className="merlin-h3">{person.name}</h3>
                    <span className="status">
                      {PERSON_GENDER_LABELS[person.gender] ?? person.gender}
                    </span>
                    <span className="merlin-muted">{person.profession}</span>
                  </div>
                  <div className="merlin-badge-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={deletingPersonId === person.id}
                      onClick={() => startEdit(person)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="merlin-danger-link"
                      disabled={deletingPersonId === person.id}
                      onClick={() => void handleDeletePerson(person.id)}
                    >
                      {deletingPersonId === person.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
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
            ))}
          </div>
        )}
      </section>

      <section className="merlin-card">
        <h2 className="merlin-h2">Transcripts</h2>
        <p className="merlin-muted">
          Upload the whole chat you had with the AI while writing.
        </p>

        <form onSubmit={handleUploadTranscript} className="merlin-form" noValidate>
          <div className="merlin-form-grid">
            <div className="merlin-field">
              <Label htmlFor="tr-kind" className="merlin-label">
                Kind
              </Label>
              <select
                id="tr-kind"
                className="merlin-select"
                value={transcriptKind}
                onChange={(e) => setTranscriptKind(e.target.value as TranscriptKind)}
                disabled={transcriptBusy}
              >
                {TRANSCRIPT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {TRANSCRIPT_KIND_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div className="merlin-field">
              <Label htmlFor="tr-title" className="merlin-label">
                Title <span className="merlin-req">*</span>
              </Label>
              <input
                id="tr-title"
                type="text"
                required
                className="merlin-input"
                value={transcriptTitle}
                onChange={(e) => setTranscriptTitle(e.target.value)}
                disabled={transcriptBusy}
                maxLength={200}
                placeholder="People record chat #1"
              />
            </div>
          </div>

          <div className="merlin-field">
            <Label htmlFor="tr-file" className="merlin-label">
              Transcript file (.txt, .md, .json, .pdf, max 10 MB){" "}
              <span className="merlin-req">*</span>
            </Label>
            <input
              ref={fileInputRef}
              id="tr-file"
              type="file"
              accept=".txt,.md,.json,.pdf"
              className="merlin-input"
              onChange={handleTranscriptFileChange}
              disabled={transcriptBusy}
            />
          </div>

          <div className="merlin-field">
            <Label htmlFor="tr-note" className="merlin-label">
              Note
            </Label>
            <textarea
              id="tr-note"
              rows={2}
              className="merlin-textarea"
              value={transcriptNote}
              onChange={(e) => setTranscriptNote(e.target.value)}
              disabled={transcriptBusy}
              maxLength={1000}
              placeholder="Optional"
            />
          </div>

          <div aria-live="polite">
            {transcriptError && <p className="merlin-error">{transcriptError}</p>}
            {transcriptSuccess && (
              <p className="merlin-status-box merlin-status-box--ok">
                {transcriptSuccess}
              </p>
            )}
          </div>

          <div className="merlin-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={transcriptBusy}
            >
              {transcriptBusy ? "Uploading…" : "Upload transcript"}
            </button>
          </div>
        </form>

        {ownTranscripts.length === 0 ? (
          <p className="merlin-muted">No transcripts uploaded yet.</p>
        ) : (
          <div className="merlin-stack-sm merlin-mt">
            {ownTranscripts.map((t) => (
              <div key={t.id} className="merlin-inline-row">
                <div className="merlin-stack-xs">
                  <div className="merlin-badge-row">
                    <span className="status">
                      {TRANSCRIPT_KIND_LABELS[t.kind] ?? t.kind}
                    </span>
                    <strong>{t.title}</strong>
                    <span className="merlin-mono-meta">
                      {formatDate(t.created_at)}
                    </span>
                  </div>
                  {t.note && <p className="merlin-muted">{t.note}</p>}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={openingTranscriptId === t.id}
                  onClick={() => void handleOpenTranscript(t)}
                >
                  {openingTranscriptId === t.id ? "Opening…" : "Open"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
