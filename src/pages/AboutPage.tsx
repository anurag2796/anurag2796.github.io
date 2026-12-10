import { ContactBand } from "@/components/ContactBand";
import { Go } from "@/components/links";
import { usePageTitle } from "@/lib/nav";
import { GITHUB, LINKEDIN, MAILTO, RESUME, ROUTES } from "@/site";

export function AboutPage() {
  usePageTitle("About");

  return (
    <>
      <section className="wrap about">
        <article aria-labelledby="a-h" className="about-main">
          <div className="enter stack-sm">
            <h1 id="a-h">Hi, I'm Anurag.</h1>
            <p className="lede">
              I'm Anurag Manoj Pandey, a software engineer. I'm building Kalki, a private AI friend that runs on your own
              computer and asks before it acts.
            </p>
          </div>

          <h2>Background</h2>
          <p className="p">
            I spent five years on backend systems for financial-services clients: USAA's consumer lending at TCS, then
            Morgan Stanley's fraud screening and BlackRock's portfolio data at EY. I started an M.S. in Computer Science
            at RIT in August 2024, expected December 2026, and I lead development of FedLearn, a federated-learning
            platform in RIT's Learning Optimization Group.
          </p>

          <h2>Why Kalki</h2>
          <p className="p">
            My parents taught me, from childhood, to help everyone, even at the cost of my own self. Kalki is built the
            same way: it works for you, and it asks before it acts.
          </p>
          <p className="p">
            I speak Hindi and English, and often a mix of the two, so Kalki listens in English, Hindi and Hinglish.
          </p>
          <p className="p">
            <Go className="link-strong" to={ROUTES.story}>
              How I got here, step by step
            </Go>
          </p>
        </article>

        <aside aria-label="Facts" className="about-aside enter-late">
          <dl>
            <div>
              <dt className="label">Target roles</dt>
              <dd>
                AI Systems Engineer
                <br />
                Backend Engineer
                <br />
                Full-stack AI Engineer
                <br />
                Applied AI Engineer
                <br />
                Forward-Deployed Engineer
              </dd>
            </div>
            <div>
              <dt className="label">Availability</dt>
              <dd>
                <span className="dot-available" aria-hidden="true" />
                Full-time from January 2027
              </dd>
            </div>
            <div>
              <dt className="label">Location</dt>
              <dd>Sunnyvale, CA</dd>
            </div>
            <div>
              <dt className="label">Education</dt>
              <dd>
                M.S. Computer Science, RIT
                <br />
                <span className="dim">Aug 2024 to December 2026 (expected)</span>
                <br />
                B.Tech Computer Science and Engineering, Sikkim Manipal Institute of Technology
                <br />
                <span className="dim">Jun 2015 to Jul 2019</span>
              </dd>
            </div>
            <div>
              <dt className="label">Certifications</dt>
              <dd>
                AWS Certified Cloud Practitioner
                <br />
                Oracle Certified Associate, Java Programmer
              </dd>
            </div>
          </dl>
        </aside>
      </section>

      <ContactBand body="Email is the fastest way to reach me. Based in Sunnyvale, CA, and available full-time from January 2027.">
        <dl className="contact-dl">
          <div>
            <dt>Email</dt>
            <dd>
              <a href={MAILTO}>Send me an email</a>
            </dd>
          </div>
          <div>
            <dt>LinkedIn</dt>
            <dd>
              <a href={LINKEDIN}>linkedin.com/in/anurag2796</a>
            </dd>
          </div>
          <div>
            <dt>GitHub</dt>
            <dd>
              <a href={GITHUB}>github.com/anurag2796</a>
            </dd>
          </div>
          <div>
            <dt>Résumé</dt>
            <dd>
              <a href={RESUME}>Download PDF</a>
            </dd>
          </div>
        </dl>
      </ContactBand>
    </>
  );
}
