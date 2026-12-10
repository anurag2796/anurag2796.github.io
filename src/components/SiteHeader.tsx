import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { NavLink, useLocation } from "react-router";
import { Go } from "@/components/links";
import { GITHUB, LINKEDIN, MAILTO, RESUME, ROUTES } from "@/site";

const PRIMARY = [
  { to: ROUTES.kalki, label: "Kalki", kalki: true },
  { to: ROUTES.story, label: "Story" },
  { to: ROUTES.startups, label: "Startups" },
  { to: ROUTES.work, label: "Work" },
  { to: ROUTES.experience, label: "Experience" },
  { to: ROUTES.about, label: "About" },
];

/** Below this width the links fold into a menu. Keep in step with the CSS breakpoint. */
const WIDE = "(min-width: 1024px)";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  // Close the menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  // Move focus into the menu when it opens.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>("a")?.focus();
  }, [open]);

  // Close the menu if the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  // Esc closes; Tab cycles between the menu button and the menu's links.
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.key !== "Tab") return;
    const items = [
      buttonRef.current,
      ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []),
    ].filter(Boolean) as HTMLElement[];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const linkClass = (base: string, kalki?: boolean) => (kalki ? `${base} ${base}--kalki` : base);

  return (
    <header className="site-header" onKeyDown={onKeyDown}>
      <nav aria-label="Primary" className="wrap site-nav">
        <Go to={ROUTES.home} className="brand" aria-label="Anurag Manoj Pandey, home">
          <span className="brand-name">Anurag Manoj Pandey</span>
        </Go>

        <div className="nav-links">
          {PRIMARY.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass("nav-link", item.kalki)} viewTransition>
              {item.label}
            </NavLink>
          ))}
          <a className="nav-link" href={RESUME}>
            Résumé
          </a>
        </div>

        <div className="nav-compact">
          <a className="resume-link" href={RESUME}>
            Résumé
          </a>
          <button
            ref={buttonRef}
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      {open && (
        <div id="site-menu" ref={menuRef} className="site-menu">
          {PRIMARY.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass("row-link", item.kalki)} viewTransition>
              {item.label}
            </NavLink>
          ))}
          <a className="row-link" href={RESUME}>
            Résumé (PDF)
          </a>
          <div className="menu-socials">
            <a href={MAILTO}>Email</a>
            <a href={GITHUB}>GitHub</a>
            <a href={LINKEDIN}>LinkedIn</a>
          </div>
        </div>
      )}
    </header>
  );
}
