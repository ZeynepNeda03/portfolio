"use client";

import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import Link from "next/link";

import elonkyImg from "@/app/images/elonky/elonky.svg";
import planning from "@/app/images/planning.svg";
import designing from "@/app/images/designing.svg";
import building from "@/app/images/building.svg";

import Typography from "@/app/ui/styles/Typography";
import EegPage from "@/app/eeg/page";
import ElonkyPage from "@/app/elonky/page";
import WidgetsPage from "@/app/widgets/page";
import CaseStudyCard from "@/app/ui/components/CaseStudy";

const CSS = `
:root {
  --pad: 24px;
  --content: 720px;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html, body, #root {
  width: 100%;
  max-width: none;
  background: var(--color-background);
}

html {
  scroll-behavior: smooth;
  scrollbar-gutter: stable;
}

html[data-instant-scroll="true"] {
  scroll-behavior: auto;
}

body {
  overflow-x: hidden;
  background: var(--color-background);
  color: var(--color-black-100);
}

.page {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  padding: var(--pad);
  background: var(--color-background);
  color: var(--color-black-100);
}

.page :where(h1, h2, h3),
.page .case__back {
  font: inherit;
}

/* TOP NAV */

.topnav {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
}

.topnav a,
.intro a {
  color: var(--color-black-60);
  text-decoration: underline dashed 1px;
  text-underline-offset: 4px;
  transition: color 0.15s ease;
}

.topnav a * {
  color: inherit;
}

.topnav a:hover,
.topnav a[aria-current="page"],
.intro a:hover {
  color: var(--color-black-100);
  text-decoration-style: solid;
}

/* no underline on Widgets, Play, Resume */
.topnav a,
.topnav a * {
  text-decoration: none;
}

/* inactive: black-40, active and hover: black-100 */
.topnav a {
  color: var(--color-black-40);
}

.topnav a:hover,
.topnav a[aria-current="page"] {
  color: var(--color-black-100);
}

/* MAIN COLUMN */

.site-main {
  width: 100%;
  max-width: var(--content);
  margin: 0 auto;
  flex: 1;
  padding-top: 72px;
}

/* INTRO */

.intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin: 0 auto 120px;
  text-align: center;
  color: var(--color-black-40);
}

.intro p,
.intro p > * {
  color: var(--color-black-80);
}

.intro p a,
.intro p a * {
  color: var(--color-black-100);
}

.intro p a:hover,
.intro p a:hover * {
  color: var(--color-black-100);
}

.process-rail {
  display: flex;
  justify-content: center;
  width: 100%;
}

.process-rail__item {
  flex: 0 1 160px;
  min-width: 0;
  aspect-ratio: 1;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.process-rail__item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.process-rail__item:hover {
  transform: translateY(-3px);
  opacity: 0.65;
}

/* LEFT NAV: works + case study subsections */

.side-nav {
  position: fixed;
  left: calc(var(--pad) + 16px);
  top: 50%;
  translate: 0 -50%;
  width: 170px;
  max-height: 80vh;
  overflow-y: auto;
  display: none;
}

.side-nav ul {
  list-style: none;
  margin: 0;
  padding: 0 0 0 13px;
}

.side-nav ul ul {
  padding-left: 39px;
}

.side-nav button {
  position: relative;
  background: none;
  border: 0;
  padding: 2px 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: var(--color-black-40);
}

.side-nav button * {
  color: inherit;
}

.side-nav button:hover,
.side-nav button[aria-current="true"] {
  color: var(--color-black-100);
}

.side-nav button .side-nav__tags {
  display: inline;
  margin-left: 12px;
  color: var(--color-black-40);
  transition: color 0.2s ease;
}

.side-nav button:hover .side-nav__tags,
.side-nav button[aria-current="true"] .side-nav__tags {
  color: var(--color-black-60);
}

.side-nav .side-nav__intro {
  margin-left: 13px;
}

.side-nav ul ul button[aria-current="true"] {
  color: var(--color-black-60);
}

.side-nav ul ul button[aria-current="true"]::before {
  content: "";
  position: absolute;
  left: -12px;
  top: calc(50% + 1px);
  width: 5px;
  height: 10px;
  translate: 0 -50%;
  background: var(--color-black-100);
  clip-path: polygon(0 0, 100% 50%, 0 100%);
}

/* SOCIAL ICONS */

.socials {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 56px;
}

.socials a {
  display: flex;
  width: 22px;
  height: 22px;
  align-items: center;
  justify-content: center;
  color: var(--color-black-60);
  transition: color 0.2s ease, transform 0.2s ease;
}

.socials a:hover {
  color: var(--color-black-100);
  transform: translateY(-2px);
}

.socials svg {
  width: 18px;
  height: 18px;
  display: block;
  fill: currentColor;
}

.socials svg[fill="none"] {
  fill: none;
}

/* SCROLL TARGETS */

[data-section] {
  scroll-margin-top: var(--pad);
}

/* WORK LIST */

.work {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 48px;
  align-items: start;
}

.work[hidden] {
  display: none;
}

.work-card__img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
}

/* CASE / WIDGET CONTENT */

.case {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.case__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* WIDE SCREENS: room in the side margins */

@media (min-width: 1280px) {
  .side-nav {
    display: block;
  }

  .topnav__works {
    display: none;
  }

  .socials {
    position: fixed;
    right: calc(var(--pad) + 16px);
    top: 50%;
    translate: 0 -50%;
    flex-direction: column;
    margin: 0;
  }
}

/* MOBILE */

@media (max-width: 600px) {
  .topnav {
    gap: 16px;
  }

  .site-main {
    padding-top: 40px;
  }

  .work {
    gap: 40px;
  }
}
`;

const PROJECTS = [
  {
    id: "brain-activity",
    company: "EEG",
    tags: ["EEG", "Health"],
    title: "| Making brain activity easier to understand",
    status: "Handed off",
    href: "/eeg",
    image: undefined,
  },
  {
    id: "food-travel",
    company: "adhd",
    tags: ["ADHD", "Health"],
    title: "| Project title",
    status: "In progress",
    href: "/eeg1",
    image: undefined,
  },
  {
    id: "elonky",
    company: "Elonky",
    tags: ["AdminTools", "UX"],
    title: "| Editing the homepage without code",
    status: "Shipped",
    href: "/elonky",
    image: elonkyImg,
  },
  {
    id: "discovery",
    company: "Discovery",
    tags: ["Tag", "Tag"],
    title: "| Project title",
    status: "Coming soon",
    href: "/discovery",
    image: undefined,
  },
];

const CASES: Record<string, ReactNode> = {
  "brain-activity": <EegPage />,
  elonky: <ElonkyPage />,
};

function Placeholder() {
  return ["Problem", "Process", "Result"].map((heading) => (
    <section key={heading} className="case__section" data-section={heading}>
      <h3>
        <Typography>{heading}</Typography>
      </h3>
      <p>
        <Typography>[Write the {heading.toLowerCase()} here]</Typography>
      </p>
    </section>
  ));
}

const caseFromUrl = (): string | null => {
  const id = new URLSearchParams(window.location.search).get("case");
  return PROJECTS.some((p) => p.id === id) ? id : null;
};

const widgetsFromUrl = (): boolean => {
  return new URLSearchParams(window.location.search).get("view") === "widgets";
};

const isPlainClick = (e: MouseEvent) =>
  !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export default function Page() {
  // IMPORTANT:
  // Keep initial state identical on server and client.
  // Read URL parameters only after mounting.

  const [openId, setOpenId] = useState<string | null>(null);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [sections, setSections] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState(0);

  const [hovered, setHovered] = useState<string | null>(null);
  const [activeWork, setActiveWork] = useState("intro");

  const caseRef = useRef<HTMLElement>(null);
  const listScroll = useRef(0);
  const wasOpen = useRef(false);
  const scrollFrame = useRef<number | null>(null);

  const open = PROJECTS.find((p) => p.id === openId);
  const detailOpen = Boolean(openId || widgetsOpen);

  const getSectionEls = () =>
    Array.from(
      caseRef.current?.querySelectorAll<HTMLElement>("[data-section]") ?? []
    );

  /* URL / HISTORY */

  useEffect(() => {
    window.history.scrollRestoration = "manual";

    const syncFromUrl = () => {
      const id = caseFromUrl();
      setOpenId(id);
      setWidgetsOpen(id ? false : widgetsFromUrl());
    };

    // Synchronize after hydration.
    syncFromUrl();

    window.addEventListener("popstate", syncFromUrl);

    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.history.scrollRestoration = "auto";
    };
  }, []);

  /* SCROLL POSITION */

  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.instantScroll = "true";

    if (detailOpen) {
      wasOpen.current = true;
      window.scrollTo({ top: 0, behavior: "auto" });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      window.scrollTo({ top: listScroll.current, behavior: "auto" });
    }

    const raf = requestAnimationFrame(() => {
      delete html.dataset.instantScroll;
    });

    return () => cancelAnimationFrame(raf);
  }, [detailOpen, openId, widgetsOpen]);

  /* GET SECTIONS */

  useLayoutEffect(() => {
    if (!detailOpen) {
      setSections([]);
      setActiveSection(0);
      return;
    }

    const els = getSectionEls();

    setSections(els.map((el) => el.dataset.section ?? ""));
    setActiveSection(0);
  }, [openId, widgetsOpen, detailOpen]);

  /* TRACK ACTIVE SECTION */

  useEffect(() => {
    if (!detailOpen || sections.length === 0) return;

    const updateActiveSection = () => {
      const els = getSectionEls();
      if (!els.length) return;

      const threshold = window.innerHeight * 0.3;
      let currentIndex = 0;

      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= threshold) {
          currentIndex = i;
        }
      });

      const atPageBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5;

      if (atPageBottom) {
        currentIndex = els.length - 1;
      }

      setActiveSection(currentIndex);
    };

    const handleScroll = () => {
      if (scrollFrame.current !== null) return;

      scrollFrame.current = requestAnimationFrame(() => {
        updateActiveSection();
        scrollFrame.current = null;
      });
    };

    updateActiveSection();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (scrollFrame.current !== null) {
        cancelAnimationFrame(scrollFrame.current);
        scrollFrame.current = null;
      }
    };
  }, [detailOpen, sections]);

  /* NAVIGATE TO SECTION */

  const goToSection = (i: number) => {
    const target = getSectionEls()[i];
    if (!target) return;

    setActiveSection(i);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* HOME PAGE: which part is on screen */

  useEffect(() => {
    if (detailOpen) return;

    const onScroll = () => {
      let current = "intro";

      if (window.scrollY > 50) {
        const middle = window.innerHeight / 2;

        PROJECTS.forEach((p) => {
          const el = document.getElementById(p.id);
          if (el && el.getBoundingClientRect().top <= middle) current = p.id;
        });

        const atPageBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 5;

        if (atPageBottom) current = PROJECTS[PROJECTS.length - 1].id;
      }

      setActiveWork(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, [detailOpen]);

  const isCurrent = (id: string) =>
    detailOpen ? openId === id : activeWork === id;

  // h3 when hovered or on screen
  const navVariant = (id: string, current: boolean) =>
    current || hovered === id ? "h3" : "caption";

  /* HOVER: SCROLL TO A WORK ON THE HOME PAGE */

  const scrollToWork = (id: string) => {
    if (detailOpen) return;

    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  /* OPEN CASE STUDY / WIDGETS */

  const openDetail = (e: MouseEvent, url: string, id: string | null) => {
    if (!isPlainClick(e)) return;

    e.preventDefault();

    if (detailOpen) {
      window.history.replaceState(null, "", url);
    } else {
      listScroll.current = window.scrollY;
      window.history.pushState(null, "", url);
    }

    setOpenId(id);
    setWidgetsOpen(id === null);
  };

  /* BACK TO WORKS */

  const goToWorks = (e: MouseEvent) => {
    if (!isPlainClick(e)) return;

    e.preventDefault();

    window.history.pushState(null, "", "/");

    setOpenId(null);
    setWidgetsOpen(false);
  };

  return (
    <div className="page">
      <style>{CSS}</style>

      {/* TOP NAV */}

      <nav className="topnav" aria-label="Main">
        <Link
          className="topnav__works"
          href="/"
          onClick={goToWorks}
          aria-current={!widgetsOpen ? "page" : undefined}
        >
          <Typography variant="caption">Works</Typography>
        </Link>
        <Link
          href="/widgets"
          onClick={(e) => openDetail(e, "?view=widgets", null)}
          aria-current={widgetsOpen ? "page" : undefined}
        >
          <Typography variant="caption">Widgets</Typography>
        </Link>
        <Link href="/playground">
          <Typography variant="caption">Play</Typography>
        </Link>
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">
          <Typography variant="caption">Resume</Typography>
        </a>
      </nav>

      {/* LEFT NAV */}

      <nav className="side-nav" aria-label="Works">
        <ul>
          {PROJECTS.map((p, index) => (
            <li key={p.id}>
              <button
                type="button"
                aria-current={isCurrent(p.id) ? "true" : undefined}
                onMouseEnter={() => {
                  setHovered(p.id);
                  scrollToWork(p.id);
                }}
                onMouseLeave={() => setHovered(null)}
                onClick={(e) => openDetail(e, `?case=${p.id}`, p.id)}
              >
                <Typography variant={navVariant(p.id, isCurrent(p.id))}>
                  <span>{String(index + 1).padStart(3, "0")}</span>
                  <span className="side-nav__tags">
                    {p.tags.map((tag) => `#${tag}`).join(" ")}
                  </span>
                </Typography>
              </button>

              {openId === p.id && sections.length > 0 && (
                <ul>
                  {sections.map((label, i) => (
                    <li key={label + i}>
                      <button
                        type="button"
                        aria-current={
                          activeSection === i ? "true" : undefined
                        }
                        onMouseEnter={() => setHovered(label)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => goToSection(i)}
                      >
                        <Typography
                          variant={navVariant(label, activeSection === i)}
                        >
                          {label}
                        </Typography>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <main className="site-main">
        {/* INTRO */}

        {!detailOpen && (
          <header className="intro">
            <div
              className="process-rail"
              role="group"
              aria-label="Design process"
            >
              <div className="process-rail__item">
                <img src={planning.src} alt="Planning" />
              </div>
              <div className="process-rail__item">
                <img src={designing.src} alt="Designing" />
              </div>
              <div className="process-rail__item">
                <img src={building.src} alt="Building" />
              </div>
            </div>

            <p data-cursor="text">
              <Typography variant="display">
                I am Zeynep Neda, a designer with an engineer’s mindset, focused on health and
                wellness products.
              </Typography>
            </p>
          </header>
        )}

        {/* PROJECT GRID */}

        <section className="work" id="work" hidden={detailOpen}>
          {PROJECTS.map((p) => (
            <div
              key={p.id}
              id={p.id}
              data-cursor="project"
              onClickCapture={(e) => openDetail(e, `?case=${p.id}`, p.id)}
            >
              <CaseStudyCard
                title={p.company}
                caption={p.title}
                status={p.status}
                href={p.href}
                image={p.image}
              />
            </div>
          ))}
        </section>

        {/* CASE STUDIES */}

        {open && (
          <article className="case" key={open.id} ref={caseRef}>
            {CASES[open.id] ?? (
              <>
                <div className="work-card__image">
                  {open.image && (
                    <img src={open.image.src} alt="" className="work-card__img" />
                  )}
                </div>

                <h2>
                  <Typography>{open.company}</Typography>
                </h2>

                <Placeholder />
              </>
            )}
          </article>
        )}

        {/* WIDGETS */}

        {widgetsOpen && (
          <article className="case" key="widgets" ref={caseRef}>
            <WidgetsPage />
          </article>
        )}
      </main>

      {/* SOCIAL ICONS */}

      <nav className="socials" aria-label="Social links">
        <a
          href="https://www.linkedin.com/in/YOUR-USERNAME/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V8.98h3.42v1.57h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.37 4.28 5.46v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V8.98h3.56v11.47ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54c0 .96.79 1.73 1.77 1.73h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
          </svg>
        </a>

        <a
          href="https://twitter.com/YOUR-USERNAME"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Twitter"
          title="Twitter"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-8.08L4.97 22H1.84l7.25-8.29L1.5 2h6.4l4.43 7.37L18.9 2Zm-1.1 18h1.73L6.97 3.88H5.11L17.8 20Z" />
          </svg>
        </a>

        <a href="mailto:YOUR-EMAIL" aria-label="Email" title="Email">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
            <path d="m3 6 9 7 9-7" />
          </svg>
        </a>
      </nav>
    </div>
  );
}