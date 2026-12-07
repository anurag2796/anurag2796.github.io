import { useEffect, useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import {
  completeOnboarding,
  fetchOnboardingContext,
  formatMerlinError,
  signOut,
} from "../api";
import type { MerlinMember } from "../types";
import { isValidEmail, isValidHttpsUrl, parseOptionalInt, trimOrNull } from "../utils";
import { FocusChips } from "./FocusChips";
import { MarkdownContent } from "./MarkdownContent";

interface OnboardingViewProps {
  member: MerlinMember;
  onCompleted: () => void;
}

function getDefaultTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
}

export function OnboardingView({ member, onCompleted }: OnboardingViewProps) {
  const [termsBody, setTermsBody] = useState("");
  const [termsVersion, setTermsVersion] = useState("1.0");
  const [loadingContext, setLoadingContext] = useState(true);
  const [contextError, setContextError] = useState(false);

  // Shown to the team
  const [displayName, setDisplayName] = useState(member.display_name ?? "");
  const [github, setGithub] = useState(member.github ?? "");
  const [focus, setFocus] = useState<string[]>(member.focus ?? []);
  const [bio, setBio] = useState(member.bio ?? "");

  // Private: only you and Merlin's First Friend see this
  const [legalName, setLegalName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [otherEmails, setOtherEmails] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [timezone, setTimezone] = useState(getDefaultTimezone);
  const [linkedin, setLinkedin] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("");
  const [commitmentMonths, setCommitmentMonths] = useState("");
  const [wantsToDo, setWantsToDo] = useState("");
  const [skills, setSkills] = useState("");
  const [employerIpConflict, setEmployerIpConflict] = useState("");
  const [visaWorkLimits, setVisaWorkLimits] = useState("");
  const [competingWork, setCompetingWork] = useState("");
  const [priorIp, setPriorIp] = useState("");
  const [equityExpectation, setEquityExpectation] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchOnboardingContext()
      .then((ctx) => {
        if (cancelled) return;
        setTermsBody(ctx.termsBody);
        setTermsVersion(ctx.termsVersion);
        setContextError(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setContextError(true);
        setError(formatMerlinError(err));
      })
      .finally(() => {
        if (!cancelled) setLoadingContext(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!displayName.trim()) {
      setError("Display name is required.");
      return;
    }
    if (!legalName.trim()) {
      setError("Legal name is required.");
      return;
    }
    if (!googleEmail.trim() || !isValidEmail(googleEmail)) {
      setError("Please enter a valid Google account email for the shared Drive.");
      return;
    }
    if (!wantsToDo.trim()) {
      setError("Please share what you want to do in Merlin.");
      return;
    }
    if (linkedin.trim() && !isValidHttpsUrl(linkedin)) {
      setError("LinkedIn URL must start with https://");
      return;
    }
    const hrs = parseOptionalInt(hoursPerWeek);
    if (hrs !== null && (hrs < 0 || hrs > 80)) {
      setError("Hours per week must be between 0 and 80.");
      return;
    }
    const months = parseOptionalInt(commitmentMonths);
    if (months !== null && (months < 0 || months > 60)) {
      setError("Months you can commit must be between 0 and 60.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please read and accept the contributor terms.");
      return;
    }

    setSubmitting(true);
    try {
      await completeOnboarding(
        {
          display_name: displayName.trim(),
          github: trimOrNull(github),
          focus,
          bio: trimOrNull(bio),
        },
        {
          legal_name: legalName.trim(),
          google_email: googleEmail.trim().toLowerCase(),
          other_emails: trimOrNull(otherEmails),
          phone: trimOrNull(phone),
          country: trimOrNull(country),
          timezone: trimOrNull(timezone),
          linkedin: trimOrNull(linkedin),
          hours_per_week: hrs,
          commitment_months: months,
          wants_to_do: wantsToDo.trim(),
          skills: trimOrNull(skills),
          employer_ip_conflict: trimOrNull(employerIpConflict),
          visa_work_limits: trimOrNull(visaWorkLimits),
          competing_work: trimOrNull(competingWork),
          prior_ip: trimOrNull(priorIp),
          equity_expectation: trimOrNull(equityExpectation),
        },
        termsVersion,
      );
      onCompleted();
    } catch (err) {
      setError(formatMerlinError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="merlin-shell">
      <div className="merlin-onboard-wrap">
        <header className="merlin-topbar">
          <div>
            <p className="kicker">MERLIN · ONBOARDING</p>
            <h1 className="merlin-h1">Complete your profile</h1>
            <p className="merlin-muted">Signed in as {member.email}</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              void signOut().catch((err) => setError(formatMerlinError(err)));
            }}
          >
            Sign out
          </button>
        </header>

        <form onSubmit={handleSubmit} className="merlin-stack-lg" noValidate>
          <section className="merlin-card">
            <h2 className="merlin-h2">Shown to the team</h2>
            <div className="merlin-form-grid">
              <div className="merlin-field">
                <Label htmlFor="ob-display-name" className="merlin-label">
                  Display name <span className="merlin-req">*</span>
                </Label>
                <input
                  id="ob-display-name"
                  type="text"
                  required
                  className="merlin-input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={80}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-github" className="merlin-label">
                  GitHub username
                </Label>
                <input
                  id="ob-github"
                  type="text"
                  className="merlin-input"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="handle"
                  maxLength={39}
                />
              </div>
            </div>

            <div className="merlin-field">
              <span className="merlin-label">Focus areas</span>
              <FocusChips selected={focus} onChange={setFocus} />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-bio" className="merlin-label">
                Short bio
              </Label>
              <textarea
                id="ob-bio"
                rows={3}
                className="merlin-textarea"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={1000}
              />
            </div>
          </section>

          <section className="merlin-card">
            <h2 className="merlin-h2">
              Private: only you and Merlin&apos;s First Friend see this
            </h2>
            <p className="merlin-notice">
              Never upload ID documents, passport, SSN or bank details here or in the Drive.
            </p>

            <div className="merlin-form-grid">
              <div className="merlin-field">
                <Label htmlFor="ob-legal-name" className="merlin-label">
                  Legal name <span className="merlin-req">*</span>
                </Label>
                <input
                  id="ob-legal-name"
                  type="text"
                  required
                  className="merlin-input"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  maxLength={120}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-google-email" className="merlin-label">
                  Google account email for the shared Drive{" "}
                  <span className="merlin-req">*</span>
                </Label>
                <input
                  id="ob-google-email"
                  type="email"
                  required
                  className="merlin-input"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="name@gmail.com"
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-other-emails" className="merlin-label">
                  Other emails
                </Label>
                <input
                  id="ob-other-emails"
                  type="text"
                  className="merlin-input"
                  value={otherEmails}
                  onChange={(e) => setOtherEmails(e.target.value)}
                  maxLength={500}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-phone" className="merlin-label">
                  Phone
                </Label>
                <input
                  id="ob-phone"
                  type="tel"
                  className="merlin-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={40}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-country" className="merlin-label">
                  Country
                </Label>
                <input
                  id="ob-country"
                  type="text"
                  className="merlin-input"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  maxLength={80}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-timezone" className="merlin-label">
                  Time zone
                </Label>
                <input
                  id="ob-timezone"
                  type="text"
                  className="merlin-input"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  maxLength={64}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-linkedin" className="merlin-label">
                  LinkedIn URL
                </Label>
                <input
                  id="ob-linkedin"
                  type="url"
                  className="merlin-input"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-hours" className="merlin-label">
                  Hours per week
                </Label>
                <input
                  id="ob-hours"
                  type="number"
                  min={0}
                  max={80}
                  className="merlin-input"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(e.target.value)}
                />
              </div>

              <div className="merlin-field">
                <Label htmlFor="ob-months" className="merlin-label">
                  Months you can commit
                </Label>
                <input
                  id="ob-months"
                  type="number"
                  min={0}
                  max={60}
                  className="merlin-input"
                  value={commitmentMonths}
                  onChange={(e) => setCommitmentMonths(e.target.value)}
                />
              </div>
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-wants" className="merlin-label">
                What you want to do in Merlin <span className="merlin-req">*</span>
              </Label>
              <textarea
                id="ob-wants"
                rows={3}
                required
                className="merlin-textarea"
                value={wantsToDo}
                onChange={(e) => setWantsToDo(e.target.value)}
                maxLength={2000}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-skills" className="merlin-label">
                Skills
              </Label>
              <textarea
                id="ob-skills"
                rows={2}
                className="merlin-textarea"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                maxLength={2000}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-employer-ip" className="merlin-label">
                Does your employer&apos;s contract claim side projects?
              </Label>
              <textarea
                id="ob-employer-ip"
                rows={2}
                className="merlin-textarea"
                value={employerIpConflict}
                onChange={(e) => setEmployerIpConflict(e.target.value)}
                maxLength={1000}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-visa" className="merlin-label">
                Any visa or work-permit limits on unpaid work or equity?
              </Label>
              <textarea
                id="ob-visa"
                rows={2}
                className="merlin-textarea"
                value={visaWorkLimits}
                onChange={(e) => setVisaWorkLimits(e.target.value)}
                maxLength={1000}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-competing" className="merlin-label">
                Anything you work on that competes?
              </Label>
              <textarea
                id="ob-competing"
                rows={2}
                className="merlin-textarea"
                value={competingWork}
                onChange={(e) => setCompetingWork(e.target.value)}
                maxLength={1000}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-prior-ip" className="merlin-label">
                Prior work you&apos;d bring in that stays yours
              </Label>
              <textarea
                id="ob-prior-ip"
                rows={2}
                className="merlin-textarea"
                value={priorIp}
                onChange={(e) => setPriorIp(e.target.value)}
                maxLength={2000}
              />
            </div>

            <div className="merlin-field">
              <Label htmlFor="ob-equity" className="merlin-label">
                What equity do you expect, in your words
              </Label>
              <textarea
                id="ob-equity"
                rows={2}
                className="merlin-textarea"
                value={equityExpectation}
                onChange={(e) => setEquityExpectation(e.target.value)}
                maxLength={1000}
              />
            </div>
          </section>

          <section className="merlin-card">
            <h2 className="merlin-h2">Contributor terms</h2>
            {loadingContext ? (
              <p className="merlin-muted">Loading terms…</p>
            ) : (
              <div className="merlin-terms-box">
                <MarkdownContent content={termsBody} />
              </div>
            )}

            <label className="merlin-checkbox-row" htmlFor="ob-accept-terms">
              <input
                id="ob-accept-terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <span>
                I have read and accept the contributor terms (version {termsVersion})
              </span>
            </label>
          </section>

          <div aria-live="polite">
            {error && <p className="merlin-error">{error}</p>}
          </div>

          <div className="merlin-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || loadingContext || contextError}
            >
              {submitting ? "Saving…" : "Complete onboarding"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
