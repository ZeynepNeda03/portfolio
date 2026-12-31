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

const CSS = `
:root {
  --bg-page: #f5f5f5;
  --edge: clamp(16px, 2.1vw, 24px);
  --slide-w: 46.9vw;
  --slide-gap: 2.06vw;
  --slide-start: 26.55vw;
  --accent: #1f883d; /* "Shipped" */
  --selected: var(--color-black-100);
  --tag-size: 14px; /* Hashtag size */
  --nav-current-size: 18px;
  --nav-other-size: 14px;
  --subsection-current-size: 15px;
  --subsection-size: 13px; /* Default inactive subsection size */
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
  caret-color: transparent;
}

.page :is(input, textarea, [contenteditable="true"]) {
  caret-color: auto;
}

.page :where(h1, h3) {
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
  background: #4285F4;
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
  padding: 0 0 96px; /* the banner starts at the very top */
  overflow-x: clip;
  scroll-margin-top: 0;
}

.stage-row {
  height: calc(46.16vh - 21px); /* puts the headline on the middle line */
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent 2%, #000 11%, #000 89%, transparent 98%);
}

.track {
  display: flex;
  height: 100%;
  margin-left: calc((100% - var(--slide-w)) / 2); /* same center as the content */
  translate: calc(var(--i) * var(--slide-w) * -1) 0;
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
  object-fit: cover;
}

/* no image, but it keeps its width so the covers stay in place */
.slide--intro {
  cursor: default;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: var(--slide-w);
  margin: 0 auto; /* centered under the banner */
  padding-top: 3.84vh; /* padding, so the cursor has no gap under the banner */
}

/* BRIEF: title on the left, details on the right */

.brief {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  scroll-margin-top: 56px;
}

.brief__intro {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.brief__title {
  overflow-wrap: break-word;
}

.brief__details {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-left: 32px;
}

.brief__icons {
  display: flex;
  gap: 8px;
}

.brief__icons img {
  width: 40px;
  height: 40px;
  padding: 8px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.04);
  object-fit: contain;
}

.brief__summary {
  margin: 0;
  color: var(--color-black-60);
}

.brief__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)); /* stays inside the column */
  margin: 0;
}

.brief__meta dd {
  margin: 0;
  color: var(--color-black-60);
  white-space: pre-line;
}

@media (min-width: 800px) {
  .brief__meta > div {
    padding-right: 32px; /* Status, Role, Scope, Industry */
    padding-bottom: 12px;
  }
}

/* dark labels, grey texts (Typography brings its own colors) */
.brief__meta dt * {
  color: var(--color-black-100);
}

.brief__summary *,
.brief__meta dd * {
  color: var(--color-black-60);
}

.brief__meta dd.brief__live * {
  color: var(--accent);
}

/* small desktop windows: title, summary and details under each other */
@media (min-width: 801px) and (max-width: 1099px) {
  .brief {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 24px;
  }

  .brief__details {
    padding-left: 0;
  }
}

/* wide screens: the four details in one row under the title and summary */
@media (min-width: 1100px) {
  .brief {
    row-gap: 32px;
  }

  .brief__details {
    display: contents;
  }

  .brief__summary {
    grid-column: 2;
  }

  .brief__meta {
    grid-column: 1 / -1;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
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
  margin-bottom: 20px;
}

.side-nav li {
  position: relative;
  --title-center: 12px;
}

.side-nav li:last-child {
  margin-bottom: 0;
}

.side-nav .side-nav__item {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
}

.side-nav .side-nav__tags {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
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

.side-nav li > button,
.side-nav .side-nav__item > button {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.page .side-nav button:hover,
.page .side-nav button[aria-current="true"] {
  color: var(--selected);
}

/* Tags: black-40 default, no hover change, black-60 when selected */
.page .side-nav .side-nav__tag,
.page .side-nav .side-nav__tag * {
  font-size: var(--tag-size) !important;
  line-height: 1.2;
  color: var(--color-black-40);
  transition: color 0.2s ease;
}

.page .side-nav .side-nav__tag[aria-current="true"],
.page .side-nav .side-nav__tag[aria-current="true"] * {
  color: var(--color-black-60);
}

/* When a case study is selected, hovering or focusing one of its tags highlights the title */
.page .side-nav .side-nav__item:has(> button[aria-current="true"]):has(.side-nav__tag:hover) > button,
.page .side-nav .side-nav__item:has(> button[aria-current="true"]):has(.side-nav__tag:hover) > button *,
.page .side-nav .side-nav__item:has(> button[aria-current="true"]):has(.side-nav__tag:focus-visible) > button,
.page .side-nav .side-nav__item:has(> button[aria-current="true"]):has(.side-nav__tag:focus-visible) > button * {
  color: var(--selected);
}

/* only the active subsection is black, even when another moves under the pointer */

.page .side-nav ul ul button:not([aria-current="true"]):hover {
  color: var(--color-black-60);
}

/* subsections: aligned with the title row, 24px past the item edge */

.side-nav ul ul {
  --row: 22px;
  position: absolute;
  left: calc(100% + 24px);
  top: var(--title-center);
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

/* the arrow stays aligned with the title row, subsections move behind it */

.side-nav li:has(> ul)::after {
  content: "";
  position: absolute;
  left: calc(100% + 8px);
  top: var(--title-center);
  width: 8px;
  height: 14px;
  translate: 0 -50%;
  ''background: var(--color-black-100);
  clip-path: polygon(0 0, 100% 50%, 0 100%);
}

/* Title sizes follow the selected case */
.side-nav .side-nav__title,
.side-nav .side-nav__title * {
  font-size: var(--nav-size, var(--nav-other-size)) !important;
}

/* Subsection labels: current 15px, the rest 13px. */
.side-nav ul ul button,
.side-nav ul ul button * {
  font-size: var(--sub-nav-size, var(--subsection-size)) !important;
}

/* narrower windows: a smaller banner and content, so they stay clear of the nav */
@media (min-width: 801px) {
  .page[data-expanded="true"] {
    --slide-w: min(46.9vw, calc(100vw - 480px));
  }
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

/* MOBILE: title, then the case studies one below the other, links at the end */

@media (max-width: 800px) {
  :root {
    --slide-w: 84vw;
    --slide-start: 8vw;
  }

  .header {
    background: var(--bg-page);
  }

  .header nav {
    flex-direction: row; /* Widget and Playground side by side */
    gap: 16px;
  }

  .page .side-nav {
    display: none;
  }

  .mobile {
    display: flex;
    flex-direction: column;
    gap: 72px;
    padding: 72px var(--edge) 48px;
  }

  .mobile__case {
    display: flex;
    flex-direction: column;
    gap: 16px;
    scroll-margin-top: 64px;
  }

  .mobile__link {
    display: flex;
    flex-direction: column;
    gap: 16px;
    color: inherit;
    text-decoration: none;
  }

  .mobile__label {
    display: flex;
    justify-content: space-between;
    margin-bottom: -8px; /* close to its image */
  }

  .mobile__cover {
    display: block;
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    background: #d9d9d9;
  }

  .mobile__cover img {
    display: block;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .mobile--case {
    gap: 24px; /* the case study's own page */
  }

  /* smaller gaps in the brief */
  .brief {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .brief__intro {
    padding-right: 0;
    gap: 4px;
  }

  .brief__details {
    padding: 0;
    gap: 16px;
  }

  .brief__meta {
    gap: 12px 16px;
  }

  .mobile .brief__title * {
    font-size: 1.25rem;
  }

  .case,
  [data-section] {
    scroll-margin-top: 72px;
  }

  .links {
    position: static; /* at the bottom of the page */
    padding: 0 var(--edge) var(--edge);
  }
}

/* INTRO TEXT */

.intro-name {
  display: inline-block;
}

.intro-muted {
  color: var(--color-black-40);
}

.intro-strong {
  color: var(--color-black-100);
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

// "I am" + INTRO_NAME are in the middle first, INTRO_MORE appears as they separate,
// then INTRO_REST on a new line
const INTRO_NAME = "A product designer";
const INTRO_MORE = " with an engineer’s mindset";
const INTRO_REST =
  "experiences in health and wellness products.".split(" ");
const STRONG_WORDS = ["health", "wellness"]; // black, the other words are grey

const wordColor = (word: string) =>
  STRONG_WORDS.includes(word) ? "intro-strong" : "intro-muted";

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/YOUR-USERNAME/" },
  { label: "Twitter", href: "https://twitter.com/YOUR-USERNAME" },
  { label: "Email", href: "mailto:YOUR-EMAIL" },
  { label: "Resume", href: "/resume.pdf" },
];

type Brief = {
  summary: string;
  role: string;
  scope: string;
  industry: string;
  icons?: string[]; // paths in /public, e.g. ["/icons/figma.svg"]
};

// replace the [bracketed] texts with your own
const BRIEFS: Record<string, Brief> = {
  "brain-activity": {
    summary:
      "Simplifying session reporting so that 4 out of 5 users can correctly interpret their session results.",
    role: "UI/UX Designer\nFrontend Developer",
    scope: "[Scope]",
    industry: "HealthTech",
  },
  "food-travel": {
    summary: "[One or two sentences about the project]",
    role: "[Role]",
    scope: "[Scope]",
    industry: "[Industry]",
  },
  elonky: {
    summary:
      "Cut content update time from 3 hours to 5 minutes with a no-code tool.",
    role: "[Role]",
    scope: "[Scope]",
    industry: "[Industry]",
  },
  discovery: {
    summary: "[One or two sentences about the project]",
    role: "[Role]",
    scope: "[Scope]",
    industry: "[Industry]",
  },
  about: {
    summary:
      "A little about my background, the way I approach design, and what I enjoy building.",
    role: "UI/UX Designer\\nFrontend Developer",
    scope: "Design & Development",
    industry: "Digital Products",
  },
};

const PROJECTS = [
  {
    id: "brain-activity",
    company: "EEG",
    navTitle: "EEG",
    tags: ["HealthTech", "Data"],
    title: "| Making EEG Understandable",
    status: "Handed off",
    href: "/eeg",
    image: undefined,
  },
  {
    id: "food-travel",
    company: "adhd",
    navTitle: "Instead",
    tags: ["AI", "Wellbeing"],
    title: "| Project title",
    status: "In progress",
    href: "/eeg1",
    image: undefined,
  },
  {
    id: "elonky",
    company: "Elonky",
    navTitle: "Elonky",
    tags: ["B2B", "AdminTools"],
    title: "| Editing the homepage without code",
    status: "Shipped",
    href: "/elonky",
    image: elonkyImg,
  },
  {
    id: "discovery",
    company: "Discovery",
    navTitle: "Route Discovery",
    tags: ["TravelTech", "Tag"],
    title: "| Project title",
    status: "Coming soon",
    href: "/discovery",
    image: undefined,
  },
  {
    id: "about",
    company: "About",
    navTitle: "About Me",
    tags: ["About"],
    title: "| About Me",
    status: "Introduction",
    href: "/about",
    image: undefined,
  },
];

function AboutPage() {
  return (
    <>
      <section className="case__section" data-section="About">
        <h3><Typography>About</Typography></h3>
        <p>
          <Typography>
            I’m a designer with an engineer’s mindset, interested in creating
            thoughtful digital experiences. With a background in computer
            engineering, I enjoy working across UI/UX design and frontend
            development.
          </Typography>
        </p>
      </section>
      <section className="case__section" data-section="Background">
        <h3><Typography>Background</Typography></h3>
        <p>
          <Typography>
            My work brings together design thinking and technical
            implementation, from exploring a problem and shaping an interface
            to building responsive experiences.
          </Typography>
        </p>
      </section>
      <section className="case__section" data-section="What I do">
        <h3><Typography>What I do</Typography></h3>
        <p>
          <Typography>
            UI/UX design, interaction design, prototyping, and frontend
            development.
          </Typography>
        </p>
      </section>
    </>
  );
}

const CASES: Record<string, ReactNode> = {
  "brain-activity": <EegPage />,
  elonky: <ElonkyPage />,
  about: <AboutPage />,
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

function BriefView({
  project,
  brief,
  innerRef,
}: {
  project: (typeof PROJECTS)[number];
  brief: Brief;
  innerRef?: React.Ref<HTMLDivElement>; // desktop: makes it the "Brief" subsection
}) {
  return (
    <div
      className="brief"
      ref={innerRef}
      data-section={innerRef ? "Brief" : undefined}
    >
      <div className="brief__intro">
        <Typography variant="display" className="brief__title">
          {project.title.replace(/^\|\s*/, "")}
        </Typography>
      </div>

      <div className="brief__details">
        {brief.icons && (
          <div className="brief__icons">
            {brief.icons.map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}

        <p className="brief__summary">
          <Typography>{brief.summary}</Typography>
        </p>

        <dl className="brief__meta">
          {[
            { label: "Status", value: project.status },
            { label: "Scope", value: brief.scope },
            { label: "Industry", value: brief.industry },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt>
                <Typography variant="caption">{label}</Typography>
              </dt>
              <dd className={value === "Shipped" ? "brief__live" : undefined}>
                <Typography variant="caption">{value}</Typography>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

const MOBILE_QUERY = "(max-width: 800px)";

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
  const intro = "done" as const;

  const navRef = useRef<HTMLElement>(null);
  const helloRef = useRef<HTMLButtonElement>(null);
  const homeRef = useRef<HTMLElement>(null);
  const caseRef = useRef<HTMLElement>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  const scrollFrame = useRef<number | null>(null);
  const wheelLock = useRef(0);
  const jumpTimer = useRef<number | null>(null); // set while a click is scrolling
  const touchX = useRef(0);
  const listScroll = useRef(0); // phones: where the list was

  const detailOpen = Boolean(openId || widgetsOpen);
  const [isMobile, setIsMobile] = useState(false);

  useLayoutEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // the brief is the first subsection, followed by the case study's own
  const getSectionEls = () => [
    ...(briefRef.current ? [briefRef.current] : []),
    ...Array.from(
      caseRef.current?.querySelectorAll<HTMLElement>("[data-section]") ?? []
    ),
  ];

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
    if (window.matchMedia(MOBILE_QUERY).matches) {
      // phones: a case study starts at the top, "back" returns to the same spot
      window.scrollTo({
        top: openId || widgetsOpen ? 0 : listScroll.current,
        behavior: "auto",
      });
    } else if (openId) {
      homeRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [openId, widgetsOpen, slide, isMobile]);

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

    // the brief sits under the banner and title, so show those too
    if (target === briefRef.current) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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

  /* COMPRESS / EXPAND: a click anywhere on the case study */

  const compress = () => {
    window.history.pushState(null, "", "/");
    setOpenId(null);
  };

  const onContentClick = (e: MouseEvent) => {
    // same condition as the custom cursor, so a tap on mobile never closes it
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches) return;
    if (!isPlainClick(e)) return;
    if ((e.target as Element).closest("a, button, input, textarea, select, video[controls], summary, label")) return;
    if (window.getSelection()?.toString()) return; // selecting text

    if (expanded) compress();
    else if (current) openDetail(e, `?case=${current.id}`, current.id);
  };

  /* BACK TO INTRODUCTION */

  const goHome = () => {
    if (detailOpen) window.history.pushState(null, "", "/");

    setOpenId(null);
    setWidgetsOpen(false);
    setSlide(0);
  };

  const current = slide > 0 ? PROJECTS[slide - 1] : null;
  const brief = current ? BRIEFS[current.id] : undefined;
  const expanded = Boolean(current && openId === current.id);

  return (
    <div
      className="page"
      data-view={widgetsOpen ? "widgets" : "home"}
      data-expanded={expanded}
      data-intro={intro}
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
          ref={helloRef}
          type="button"
          className="side-nav__intro"
          data-nav-current={!detailOpen && slide === 0}
          aria-current={!detailOpen && slide === 0 ? "true" : undefined}
          onMouseEnter={() => !detailOpen && setSlide(0)}
          onClick={goHome}
        >
          <Typography variant={!detailOpen && slide === 0 ? "h2" : "caption"}>
            Introduction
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
                  style={{
                    "--sub-nav-size": activeSection === i
                      ? "var(--subsection-current-size)"
                      : "var(--subsection-size)",
                  } as React.CSSProperties}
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
              const navSize = active
                ? "var(--nav-current-size)"
                : "var(--nav-other-size)";
              const tags = p.tags.slice(0, 2);
              const titleCenter = active ? "13px" : "10px";

              return (
                <li
                  key={p.id}
                  style={{ "--title-center": titleCenter } as React.CSSProperties}
                >
                  <div className="side-nav__item">
                    <button
                      type="button"
                      aria-current={active ? "true" : undefined}
                      aria-label={`${p.navTitle} ${tags.map((t) => `#${t}`).join(" ")}`}
                      data-nav-current={active}
                      style={{ "--nav-size": navSize } as React.CSSProperties}
                      onMouseEnter={() => !detailOpen && setSlide(index + 1)}
                      onFocus={() => !detailOpen && setSlide(index + 1)}
                      onClick={(e) => openDetail(e, `?case=${p.id}`, p.id)}
                    >
                      <span className="side-nav__title">
                        <Typography variant={active ? "h2" : "caption"}>
                          {p.navTitle}
                        </Typography>
                      </span>
                    </button>

                    <div className="side-nav__tags">
                      {tags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className="side-nav__tag"
                          aria-current={active ? "true" : undefined}
                          onMouseEnter={() => !detailOpen && setSlide(index + 1)}
                          onFocus={() => !detailOpen && setSlide(index + 1)}
                          onClick={(e) => openDetail(e, `?case=${p.id}`, p.id)}
                        >
                          <Typography variant="caption">#{tag}</Typography>
                        </button>
                      ))}
                    </div>
                  </div>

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
                            style={{
                              "--sub-nav-size": activeSection === i
                                ? "var(--subsection-current-size)"
                                : "var(--subsection-size)",
                            } as React.CSSProperties}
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

      {!widgetsOpen && isMobile && current && openId === current.id ? (
        <main className="mobile mobile--case">
          <div className="mobile__cover">
            {current.image && <img src={current.image.src} alt="" />}
          </div>

          <BriefView project={current} brief={BRIEFS[current.id]} />

          <article className="case" key={current.id} ref={caseRef}>
            {CASES[current.id] ?? <Placeholder />}
          </article>
        </main>
      ) : !widgetsOpen && isMobile ? (
        <main className="mobile">
          <h1>
            <Typography variant="display">
              {INTRO_NAME}
              {INTRO_MORE},{" "}
              {INTRO_REST.map((word, i) => (
                <React.Fragment key={i}>
                  <span className={wordColor(word)}>{word}</span>{" "}
                </React.Fragment>
              ))}
            </Typography>
          </h1>

          {PROJECTS.map((p) => {
            const card = (
              <>
                <div className="mobile__label">
                  <Typography variant="caption">#{p.tags[0]}</Typography>
                </div>

                <div className="mobile__cover">
                  {p.image && <img src={p.image.src} alt="" />}
                </div>

                <BriefView project={p} brief={BRIEFS[p.id]} />
              </>
            );

            return (
              <section key={p.id} className="mobile__case">
                <Link
                  href={`/?case=${p.id}`}
                  className="mobile__link"
                  onClick={(e) => {
                    listScroll.current = window.scrollY;
                    openDetail(e, `?case=${p.id}`, p.id);
                  }}
                >
                  {card}
                </Link>
              </section>
            );
          })}
        </main>
      ) : !widgetsOpen ? (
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
          <div className="stage-row">
            <div
              className="track"
              style={{ "--i": slide } as React.CSSProperties}
            >
              <div className="slide slide--intro" aria-hidden="true" />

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
            data-cursor={
              current ? (expanded ? "compress" : "project") : undefined
            }
            onClick={current ? onContentClick : undefined}
          >
            {current && brief ? (
              <BriefView project={current} brief={brief} innerRef={briefRef} />
            ) : (
              <h1 aria-live="polite">
                <Typography variant="display">
                  <>
                    <span className="intro-name">
                      <span className="intro-first">{INTRO_NAME}</span>
                      <span className="intro-more">{INTRO_MORE}</span>
                      <span
                        className="intro-word"
                        style={{ "--w": 0 } as React.CSSProperties}
                      >
                        ,
                      </span>
                    </span>
                    {INTRO_REST.map((word, i) => (
                      <React.Fragment key={i}>
                        {/* "creating" starts on its own line */}
                        {i === 0 ? <br /> : " "}
                        <span
                          className={`intro-word ${wordColor(word)}`}
                          style={{ "--w": i + 1 } as React.CSSProperties}
                        >
                          {word}
                        </span>
                      </React.Fragment>
                    ))}
                  </>
                </Typography>
              </h1>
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