import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const links = [
  { to: "/abilities", label: "Abilities" },
  { to: "/strengths", label: "Strengths" },
  { to: "/study", label: "Study lab" },
  { to: "/reading", label: "Reading" },
  { to: "/fluency", label: "Speed" },
  { to: "/mosaic", label: "Results" },
];

export function Layout() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="app-shell">
        <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
          <NavLink to="/" className="brand" aria-label="Mosaic home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="brand-name">Mosaic</span>
          </NavLink>
          <nav aria-label="Primary">
            <ul className="nav-links">
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) => (isActive ? undefined : undefined)}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main">
          <Outlet />
        </main>
        <footer className="site-footer">
          <p>
            Mosaic keeps preferences on this device only. Informational exploration —
            not a clinical or educational diagnosis.
          </p>
        </footer>
      </div>
    </>
  );
}
