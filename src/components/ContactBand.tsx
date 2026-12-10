import type { ReactNode } from "react";
import { EMAIL, GITHUB, LINKEDIN, MAILTO, RESUME } from "@/site";

export const CONTACT_HEADLINE = "Open to backend and ML-infrastructure roles.";

/** Dark hiring band. `children` replaces the default action column. */
export function ContactBand({
  body,
  headline = CONTACT_HEADLINE,
  children,
}: {
  body: string;
  headline?: string;
  children?: ReactNode;
}) {
  return (
    <section id="contact" aria-labelledby="contact-h" className="contact-band">
      <div className="wrap">
        <div className="contact-copy">
          <h2 id="contact-h">{headline}</h2>
          <p>{body}</p>
        </div>
        {children ?? (
          <div className="contact-actions">
            <a className="btn btn-light" href={MAILTO}>
              {EMAIL}
            </a>
            <ul className="contact-links" aria-label="Profiles and résumé">
              <li>
                <a href={GITHUB}>GitHub</a>
              </li>
              <li>
                <a href={LINKEDIN}>LinkedIn</a>
              </li>
              <li>
                <a href={RESUME}>Résumé (PDF)</a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
