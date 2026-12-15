"use client";
// Sticky header: brand, section links (active one highlighted while scrolling),
// theme toggle, resume button, mobile menu, and the reading-progress bar.
// The prototype's search button / command menu was removed on request.
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { NAV, NAV_LINKS, SITE } from "@/data/site";
import { ResumeLink } from "@/components/ui/Buttons";
import useScrollFrame from "@/hooks/useScrollFrame";

export default function Nav() {
  const [theme, setTheme] = useState("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");
  const barRef = useRef(null);

  // Theme: read what the inline script in layout.js applied.
  useEffect(() => { setTheme(document.documentElement.dataset.theme || "dark"); }, []);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  };

  // Header border after scrolling + reading progress (0 → 1 across the page).
  useScrollFrame(() => {
    setScrolled(window.scrollY > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    barRef.current?.style.setProperty("--sp", (max > 0 ? window.scrollY / max : 0).toFixed(4));
  });

  // Highlight the link of the section in the middle of the screen.
  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActiveId(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));
    return () => spy.disconnect();
  }, []);

  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <>
      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="wrap nav-inner">
          <a href="#top" className="brand" aria-label={`${SITE.name}${NAV.homeLabel}`}>
            <span className="mono">{SITE.initials}</span>
            <span>{SITE.name}</span>
          </a>
          <nav aria-label={NAV.mainNavLabel}>
            <ul className="nav-links">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={activeId === l.href.slice(1) ? "active" : undefined}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="nav-actions">
            <button className="icon-btn" onClick={toggleTheme} aria-label={NAV.themeToggleLabel}>
              <ThemeIcon aria-hidden="true" />
            </button>
            <ResumeLink>{NAV.resumeButton}</ResumeLink>
            <button
              className="icon-btn menu-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={NAV.menuLabel}
              aria-expanded={menuOpen}
            >
              <Menu aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="progress" ref={barRef} />
      </header>

      {/* Mobile menu (shown below 820px) */}
      <div className={`drawer${menuOpen ? " open" : ""}`}>
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)}>{l.label}</a>
        ))}
        <div style={{ marginTop: 18 }}>
          <ResumeLink style={{ font: "600 15px var(--font-body)", border: 0, display: "inline-flex" }}>
            {NAV.drawerResumeButton}
          </ResumeLink>
        </div>
      </div>
    </>
  );
}

