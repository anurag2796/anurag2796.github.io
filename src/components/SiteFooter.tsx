import { Go } from "@/components/links";
import { GITHUB, LINKEDIN, MAILTO, RESUME, ROUTES } from "@/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="footer-name">
          <Go to={ROUTES.home}>Anurag Manoj Pandey</Go>, Sunnyvale, CA, © {new Date().getFullYear()}
        </p>
        <ul className="footer-links" aria-label="Contact and profiles">
          <li>
            <a href={MAILTO}>Email</a>
          </li>
          <li>
            <a href={GITHUB}>GitHub</a>
          </li>
          <li>
            <a href={LINKEDIN}>LinkedIn</a>
          </li>
          <li>
            <a href={RESUME}>Résumé</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
