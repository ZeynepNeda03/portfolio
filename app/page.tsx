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

import Typography from "@/app/ui/styles/Typography";
import EegPage from "@/app/eeg/page";
import ElonkyPage from "@/app/elonky/page";
import WidgetsPage from "@/app/widgets/page";
import MetaColumn from "@/app/ui/components/MetaColumn";

const CSS = `
:root {
  --bg-page: #fafafa;
  --edge: clamp(16px, 2.1vw, 40px);
  --slide-w: 46.9vw;
  --slide-gap: 2.06vw;
  --slide-start: 26.55vw;
  --content: 720px;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html, body, #root {
  width: 100%;
  max-width: none;
  background: var(--bg-page);
}

html {
  scrollbar-gutter: stable;
}

body {
  overflow-x: hidden;
  color: var(--color-black-100);
}

.page {
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--bg-page);
}

.page :where(h1, h2, h3) {
  font: inherit;
  margin: 0;
}

.page button {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: var(--color-black-40);
}

.page button * {
  color: inherit;
}

/* HEADER */

.header {
  position: fixed; /* stays on top and takes no height */
  z-index: 3;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: var(--edge);
}

.header .header__home {
  width: 15px;
  height: 15px;
  background: var(--color-black-100);
}

.header nav {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.header nav a,
.header nav a * {
  text-decoration: none;
  color: var(--color-black-40);
}

.header nav a:hover *,
.header nav a[aria-current="page"] * {
  color: var(--color-black-100);
}

/* HOME: SLIDER */

.home {
  min-height: 100vh;
  min-height: 100dvh;
  padding: 9.66vh 0 96px;
  overflow-x: clip;
  scroll-margin-top: 0;
}

.stage-row {
  height: calc(36.5vh - 21px); /* puts the headline on the middle line */
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent 2%, #000 11%, #000 89%, transparent 98%);
}

.stage-row[data-intro="true"] {
  visibility: hidden;
  pointer-events: none;
}

.track {
  display: flex;
  gap: var(--slide-gap);
  height: 100%;
  margin-left: var(--slide-start);
  translate: calc(var(--i) * (var(--slide-w) + var(--slide-gap)) * -1) 0;
  transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.slide {
  flex: 0 0 var(--slide-w);
  height: 100%;
  opacity: 0.5;
  cursor: pointer;
  transition: opacity 0.4s ease, visibility 0.4s;
}

.slide[data-active="true"] {
  opacity: 1;
}

.slide--cover {
  display: block;
  background: #d9d9d9;
}

.slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: var(--slide-w);
  margin: 3.84vh 0 0 var(--slide-start);
}

.summary {
  scroll-margin-top: calc(var(--edge) + 56px);
}

.summary__meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.summary__overview {
  grid-column: span 2;
}

.summary__result {
  display: flex;
  flex-direction: column;
}

/* DETAIL: only the current cover stays */

.page[data-expanded="true"] .slide:not([data-active="true"]) {
  opacity: 0;
  visibility: hidden;
}

/* LEFT NAV */

.side-nav {
  position: fixed;
  z-index: 2;
  left: var(--edge);
  top: 50vh; /* with --shift, the current item is exactly in the middle */
  transform: translateY(calc(var(--shift) * -1));
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.side-nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.side-nav li,
.side-nav__intro {
  display: block;
  margin-bottom: 14px;
}

.side-nav li {
  position: relative;
}

.side-nav li:last-child {
  margin-bottom: 0;
}

.page .side-nav button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.page .side-nav .side-nav__intro {
  display: inline-flex;
  align-items: center;
}

.side-nav li > button {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.page .side-nav button:hover,
.page .side-nav button[aria-current="true"] {
  color: var(--color-black-100);
}

.page .side-nav .side-nav__tag {
  margin-left: 0;
  line-height: 1;
  color: var(--color-black-40);
  transition: color 0.2s ease;
}

.page .side-nav button:hover .side-nav__tag,
.page .side-nav button:focus-visible .side-nav__tag,
.page .side-nav button[aria-current="true"] .side-nav__tag {
  color: var(--color-black-60);
}

/* only the active subsection is black, even when another moves under the pointer */

.page .side-nav ul ul button:not([aria-current="true"]):hover {
  color: var(--color-black-60);
}

/* subsections: locked to one vertical column past the longest tag */

.side-nav ul ul {
  --row: 22px;
  position: absolute;
  left: 164px;
  top: 50%;
  white-space: nowrap;
  transform: translateY(calc((var(--sub) + 0.5) * var(--row) * -1));
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.side-nav ul ul li {
  display: flex;
  align-items: center;
  height: var(--row);
  margin: 0;
}

.side-nav ul ul button {
  display: inline-flex;
  align-items: center;
  position: relative;
}

.side-nav ul ul button[aria-current="true"]::before {
  content: "";
  position: absolute;
  left: -18px;
  top: 50%;
  width: 8px;
  height: 14px;
  translate: 0 -50%;
  background: var(--color-black-100);
  clip-path: polygon(0 0, 100% 50%, 0 100%);
}

/* LINKS */

.links {
  position: fixed;
  z-index: 2;
  right: var(--edge);
  bottom: var(--edge);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.links a {
  text-decoration: none;
}

.page .links a * {
  color: var(--color-black-60);
}

.page .links a:hover * {
  color: var(--color-black-100);
}

/* CASE / WIDGET CONTENT */

.site-main {
  width: 100%;
  max-width: var(--content);
  margin: 0 auto;
  padding: 72px 24px;
}

.case {
  scroll-margin-top: 24px;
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

.case__img {
  display: block;
  width: 100%;
  height: auto;
}

[data-section] {
  scroll-margin-top: 24px;
}

/* WIDGETS: same column as the home covers */

.site-main--widgets {
  width: var(--slide-w);
  max-width: none;
  margin: 0 0 0 var(--slide-start);
  padding: 9.66vh 0 96px;
}

@media (max-width: 800px) {
  .page[data-view="widgets"] .side-nav {
    display: none;
  }
}

/* MOBILE */

@media (max-width: 800px) {
  :root {
    --slide-w: 84vw;
    --slide-gap: 4vw;
    --slide-start: 8vw;
  }

  .header {
    background: var(--bg-page);
  }

  .summary {
    scroll-margin-top: 72px;
  }

  .case,
  [data-section] {
    scroll-margin-top: 84px;
  }

  .stage-row {
    mask-image: none;
  }

  .headline * {
    font-size: 1.5rem !important;
  }

  .page[data-view="home"] .side-nav {
    top: auto;
    bottom: 0;
    width: 100%;
    padding: 12px var(--edge);
    background: var(--bg-page);
    transform: none;
  }

  .page[data-view="home"] .side-nav ul ul {
    display: none;
  }

  .summary__meta {
    grid-template-columns: minmax(0, 1fr);
  }

  .summary__overview {
    grid-column: auto;
  }

  .page[data-view="home"] .side-nav,
  .page[data-view="home"] .side-nav ul {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .page[data-view="home"] .side-nav li,
  .page[data-view="home"] .side-nav__intro {
    margin: 0;
  }

  .page[data-view="home"] {
    padding-bottom: 120px; /* room for the links column */
  }

  .page[data-view="home"] .links {
    bottom: calc(var(--edge) + 40px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .track,
  .slide,
  .side-nav,
  .side-nav ul ul {
    transition: none;
  }
}
`;

const INTRO =
  "I am Zeynep Neda, a designer with an engineer’s mindset, focused on health and wellness products.";

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/YOUR-USERNAME/" },
  { label: "Twitter", href: "https://twitter.com/YOUR-USERNAME" },
  { label: "Email", href: "mailto:YOUR-EMAIL" },
  { label: "Resume", href: "/resume.pdf" },
];

type Summary = {
  overview: string;
  result: { value: string; label: string };
};

const SUMMARIES: Record<string, Summary> = {
  "brain-activity": {
    overview:
      "Transforming complex brain activity data into clear, accessible insights through simplified reporting, intuitive navigation, and focused session experiences.",
    result: {
      value: "4 of 5",
      label: "Correctly explained their session results",
    },
  },
  elonky: {
    overview:
      "Designed and developed a homepage management tool that allows administrators to organize, customize, and update homepage content through an intuitive interface, without requiring code changes.",
    result: { value: "2 days to 10 minutes", label: "Content update time" },
  },
};

const PROJECTS = [
  {
    id: "brain-activity",
    company: "EEG",
    tags: ["HealthTech", "Health"],
    title: "| Making brain activity easier to understand",
    status: "Handed off",
    href: "/eeg",
    image: undefined,
  },
  {
    id: "food-travel",
    company: "adhd",
    tags: ["Productivity", "Health"],
    title: "| Project title",
    status: "In progress",
    href: "/eeg1",
    image: undefined,
  },
  {
    id: "elonky",
    company: "Elonky",
    tags: ["B2B", "UX"],
    title: "| Editing the homepage without code",
    status: "Shipped",
    href: "/elonky",
    image: elonkyImg,
  },
  {
    id: "discovery",
    company: "Discovery",
    tags: ["TravelTech", "Tag"],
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
  const [openId, setOpenId] = useState<string | null>(null);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [sections, setSections] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState(0);
  const [slide, setSlide] = useState(0);

  const [navShift, setNavShift] = useState(0);
  const [navHovered, setNavHovered] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const homeRef = useRef<HTMLElement>(null);
  const caseRef = useRef<HTMLElement>(null);
  const scrollFrame = useRef<number | null>(null);
  const wheelLock = useRef(0);
  const jumpTimer = useRef<number | null>(null); // set while a click is scrolling
  const touchX = useRef(0);

  const detailOpen = Boolean(openId || widgetsOpen);

  const getSectionEls = () =>
    Array.from(
      caseRef.current?.querySelectorAll<HTMLElement>("[data-section]") ?? []
    );

  const step = (dir: number) =>
    setSlide((i) => Math.min(PROJECTS.length, Math.max(0, i + dir)));

  /* URL / HISTORY */

  useEffect(() => {
    window.history.scrollRestoration = "manual";

    const syncFromUrl = () => {
      const id = caseFromUrl();
      setOpenId(id);
      setWidgetsOpen(id ? false : widgetsFromUrl());
      if (id) setSlide(PROJECTS.findIndex((p) => p.id === id) + 1);
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);

    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.history.scrollRestoration = "auto";
    };
  }, []);

  /* expanded: keep the banner image in view, then reveal the brief and case study below */

  useLayoutEffect(() => {
    if (openId) {
      homeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [openId, widgetsOpen, slide]);

  /* LEFT NAV: move the current item to the middle */

  useLayoutEffect(() => {
    if (navHovered) return;

    const el = navRef.current?.querySelector<HTMLElement>(
      '[data-nav-current="true"]'
    );
    const nav = navRef.current;

    if (el && nav) {
      const box = el.getBoundingClientRect();
      setNavShift(box.top - nav.getBoundingClientRect().top + box.height / 2);
    }
  }, [slide, openId, widgetsOpen, sections, activeSection, navHovered]);

  /* ARROW KEYS ON HOME */

  useEffect(() => {
    if (detailOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpen]);

  /* SCROLL: next / previous case study, one per gesture */

  const onWheel = (e: React.WheelEvent) => {
    if (detailOpen) return;

    const delta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 8) return;

    const canScroll =
      delta > 0
        ? window.innerHeight + window.scrollY <
          document.documentElement.scrollHeight - 2
        : window.scrollY > 1;

    const now = Date.now();
    const locked = now < wheelLock.current;
    wheelLock.current = now + (locked || canScroll ? 200 : 600);

    if (!locked && !canScroll) step(delta > 0 ? 1 : -1);
  };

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

  /* CLICK-TO-SCROLL LOCK */

  const endJump = () => {
    if (jumpTimer.current !== null) window.clearTimeout(jumpTimer.current);
    jumpTimer.current = null;
  };

  // the lock ends once no scroll event has arrived for a moment
  const waitForScrollEnd = () => {
    endJump();
    jumpTimer.current = window.setTimeout(endJump, 150);
  };

  /* TRACK ACTIVE SECTION */

  useEffect(() => {
    if (!detailOpen || sections.length === 0) return;

    const updateActiveSection = () => {
      const els = getSectionEls();
      if (!els.length) return;

      const threshold = window.innerHeight * 0.3;
      let currentIndex = 0;
      let currentTop = -Infinity;

      els.forEach((el, i) => {
        const { top } = el.getBoundingClientRect();

        if (top <= threshold && top > currentTop + 1) {
          currentIndex = i;
          currentTop = top;
        }
      });

      const atPageBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 5;

      if (atPageBottom) {
        currentIndex = els.length - 1;
      }

      setActiveSection(currentIndex);
    };

    const handleScroll = () => {
      // during a click-to-scroll, keep the clicked item selected
      if (jumpTimer.current !== null) {
        waitForScrollEnd();
        return;
      }

      if (scrollFrame.current !== null) return;

      scrollFrame.current = requestAnimationFrame(() => {
        updateActiveSection();
        scrollFrame.current = null;
      });
    };

    updateActiveSection();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    // if the person scrolls themselves, follow them again right away
    window.addEventListener("wheel", endJump, { passive: true });
    window.addEventListener("touchstart", endJump, { passive: true });
    window.addEventListener("keydown", endJump);

    return () => {
      window.removeEventListener("wheel", endJump);
      window.removeEventListener("touchstart", endJump);
      window.removeEventListener("keydown", endJump);
      endJump();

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
    waitForScrollEnd();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* OPEN CASE STUDY / WIDGETS */

  const openDetail = (e: MouseEvent, url: string, id: string | null) => {
    if (!isPlainClick(e)) return;

    e.preventDefault();

    if (detailOpen) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
    }

    setOpenId(id);
    setWidgetsOpen(id === null);
    if (id) setSlide(PROJECTS.findIndex((p) => p.id === id) + 1);
  };

  /* COMPRESS: close the case study, stay on the same project */

  const compress = () => {
    window.history.pushState(null, "", "/");
    setOpenId(null);
  };

  const onCompressClick = (e: MouseEvent) => {
    // same condition as the custom cursor, so a tap on mobile never closes it
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches) return;
    if (!isPlainClick(e)) return;
    if ((e.target as Element).closest("a, button, input, textarea, select, video[controls], summary, label")) return;
    if (window.getSelection()?.toString()) return; // selecting text

    compress();
  };

  /* BACK TO INTRODUCTION */

  const goHome = () => {
    if (detailOpen) window.history.pushState(null, "", "/");

    setOpenId(null);
    setWidgetsOpen(false);
    setSlide(0);
  };

  const current = slide > 0 ? PROJECTS[slide - 1] : null;
  const summary = current ? SUMMARIES[current.id] : undefined;
  const expanded = Boolean(current && openId === current.id);

  return (
    <div
      className="page"
      data-view={widgetsOpen ? "widgets" : "home"}
      data-expanded={expanded}
    >
      <style>{CSS}</style>

      {/* HEADER */}

      <header className="header">
        <button
          type="button"
          className="header__home"
          onClick={goHome}
          aria-label="Home"
        />

        <nav aria-label="Main">
          <Link
            href="/widgets"
            onClick={(e) => openDetail(e, "?view=widgets", null)}
            aria-current={widgetsOpen ? "page" : undefined}
          >
            <Typography variant="caption">Widget</Typography>
          </Link>
          <Link href="/playground">
            <Typography variant="caption">Playground</Typography>
          </Link>
        </nav>
      </header>

      {/* LEFT NAV */}

      <nav
        ref={navRef}
        className="side-nav"
        aria-label="Works"
        onMouseEnter={() => setNavHovered(true)}
        onMouseLeave={() => setNavHovered(false)}
        style={{ "--shift": `${navShift}px` } as React.CSSProperties}
      >
        <button
          type="button"
          className="side-nav__intro"
          data-nav-current={!detailOpen && slide === 0}
          aria-current={!detailOpen && slide === 0 ? "true" : undefined}
          onMouseEnter={() => !detailOpen && setSlide(0)}
          onClick={goHome}
        >
          <Typography variant={!detailOpen && slide === 0 ? "h2" : "caption"}>
            Hello!
          </Typography>
        </button>

        {widgetsOpen ? (
          <ul>
            {sections.map((label, i) => (
              <li key={label}>
                <button
                  type="button"
                  aria-current={activeSection === i ? "true" : undefined}
                  data-nav-current={activeSection === i}
                  onClick={() => goToSection(i)}
                >
                  <Typography variant={activeSection === i ? "h2" : "caption"}>
                    {label}
                  </Typography>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul>
            {PROJECTS.map((p, index) => {
              const active = detailOpen ? openId === p.id : slide === index + 1;

              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    aria-label={`${p.company} #${p.tags[0]}`}
                    data-nav-current={active}
                    onMouseEnter={() => !detailOpen && setSlide(index + 1)}
                    onFocus={() => !detailOpen && setSlide(index + 1)}
                    onClick={(e) => openDetail(e, `?case=${p.id}`, p.id)}
                  >
                    <Typography variant={active ? "h2" : "caption"}>
                      {String(index + 1).padStart(3, "0")}
                    </Typography>
                    <span className="side-nav__tag">
                      <Typography variant="caption">#{p.tags[0]}</Typography>
                    </span>
                  </button>

                  {openId === p.id && sections.length > 0 && (
                    <ul
                      style={{ "--sub": activeSection } as React.CSSProperties}
                    >
                      {sections.map((label, i) => (
                        <li key={label + i}>
                          <button
                            type="button"
                            aria-current={
                              activeSection === i ? "true" : undefined
                            }
                            onClick={() => goToSection(i)}
                          >
                            <Typography variant="caption">
                              {label}
                            </Typography>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      {!widgetsOpen ? (
        <main
          ref={homeRef}
          className="home"
          onWheel={onWheel}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (openId) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="stage-row" data-intro={slide === 0}>
            <div
              className="track"
              style={{ "--i": Math.max(0, slide - 1) } as React.CSSProperties}
            >
              {PROJECTS.map((p, index) => {
                const active = slide === index + 1;

                return (
                  <a
                    key={p.id}
                    href={p.href}
                    className="slide slide--cover"
                    aria-label={p.company}
                    tabIndex={active ? 0 : -1}
                    data-active={active}
                    data-cursor={
                      active ? (expanded ? "compress" : "project") : undefined
                    }
                    onClick={(e) => {
                      if (active && expanded) {
                        if (!isPlainClick(e)) return;
                        e.preventDefault();
                        compress();
                      } else if (active || openId) {
                        openDetail(e, `?case=${p.id}`, p.id);
                      } else {
                        e.preventDefault();
                        setSlide(index + 1);
                      }
                    }}
                  >
                    {p.image && <img src={p.image.src} alt="" />}
                  </a>
                );
              })}
            </div>
          </div>

          <div
            className="content"
            data-cursor={expanded ? "compress" : undefined}
            onClick={expanded ? onCompressClick : undefined}
          >
            <h1 aria-live="polite">
              <Typography variant="h1">
                {current ? current.title.replace(/^\|\s*/, "") : INTRO}
              </Typography>
            </h1>

            {summary && (
              <div className="summary">
                <div className="summary__meta">
                  <MetaColumn
                    title="Overview"
                    className="summary__overview"
                    items={[summary.overview]}
                  />

                  <div className="summary__result">
                    <Typography variant="h2">{summary.result.value}</Typography>
                    <Typography variant="caption">
                      {summary.result.label}
                    </Typography>
                  </div>
                </div>
              </div>
            )}

            {expanded && current && (
              <article className="case" key={current.id} ref={caseRef}>
                {CASES[current.id] ?? <Placeholder />}
              </article>
            )}
          </div>
        </main>
      ) : (
        <main className="site-main site-main--widgets">
          <article className="case" ref={caseRef}>
            <WidgetsPage />
          </article>
        </main>
      )}

      {/* LINKS */}

      <div className="links">
        {LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Typography variant="caption">{l.label}</Typography>
          </a>
        ))}
      </div>
    </div>
  );
}