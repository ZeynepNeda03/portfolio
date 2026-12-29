"use client";

import React, { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import elonkyImg from "@/app/images/elonky/elonky.svg";
import Typography from "@/app/ui/styles/Typography";
import EegPage from "@/app/eeg/page";
import ElonkyPage from "@/app/elonky/page";
import WidgetsPage from "@/app/widgets/page";

const CSS = `
:root {
  --bg-page: #ecebe8;
  --edge: clamp(16px, 2.1vw, 24px);
  --slide-w: 46.9vw;
  --slide-gap: 2.06vw;
  --slide-start: 26.55vw;
  --content: 720px;
  --accent: #1f883d;
}
*, *::before, *::after { box-sizing: border-box; }
html, body, #root { width: 100%; max-width: none; background: var(--bg-page); }
html { scrollbar-gutter: stable; }
body { overflow-x: hidden; color: var(--color-black-100); }
.page { min-height: 100vh; min-height: 100dvh; background: var(--bg-page); }
.page :where(h1, h2, h3) { font: inherit; margin: 0; }
.page button { background: none; border: 0; padding: 0; font: inherit; text-align: left; cursor: pointer; color: var(--color-black-40); }
.page button * { color: inherit; }

.header { position: fixed; z-index: 3; top: 0; left: 0; right: 0; display: flex; align-items: flex-start; justify-content: space-between; padding: var(--edge); }
.header .header__home { width: 15px; height: 15px; background: var(--color-black-100); }
.header nav { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.header nav a, .header nav a * { text-decoration: none; color: var(--color-black-40); }
.header nav a:hover *, .header nav a[aria-current="page"] * { color: var(--color-black-100); }

.home { min-height: 100vh; min-height: 100dvh; padding: 0 0 96px; overflow-x: clip; scroll-margin-top: 0; }
.stage-row { height: calc(46.16vh - 21px); overflow: hidden; mask-image: linear-gradient(to right, transparent 2%, #000 11%, #000 89%, transparent 98%); }
.track { display: flex; gap: var(--slide-gap); height: 100%; margin-left: var(--slide-start); translate: calc(var(--i) * (var(--slide-w) + var(--slide-gap)) * -1) 0; transition: translate 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
.slide { flex: 0 0 var(--slide-w); height: 100%; opacity: 0.5; cursor: pointer; transition: opacity 0.4s ease, visibility 0.4s; }
.slide[data-active="true"] { opacity: 1; }
.slide--cover { display: block; background: #d9d9d9; }
.slide img { display: block; width: 100%; height: 100%; object-fit: cover; }
.slide--intro { cursor: default; }

.content { display: flex; flex-direction: column; gap: 32px; width: var(--slide-w); margin-left: var(--slide-start); padding-top: 3.84vh; }

.brief { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); scroll-margin-top: calc(var(--edge) + 56px); }
.brief__intro { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; padding-right: 24px; }
.brief__title { overflow-wrap: break-word; }
.brief__details { display: flex; flex-direction: column; gap: 32px; padding-left: 32px; }
.brief__icons { display: flex; gap: 8px; }
.brief__icons img { width: 40px; height: 40px; padding: 8px; border-radius: 6px; background: rgba(0, 0, 0, 0.04); object-fit: contain; }
.brief__summary { margin: 0; color: var(--color-black-60); }
.brief__meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; margin: 0; }
.brief__meta dd { margin: 0; color: var(--color-black-60); white-space: pre-line; }
.brief__meta dt * { color: var(--color-black-100); }
.brief__summary *, .brief__meta dd * { color: var(--color-black-60); }
.brief__meta dd.brief__live * { color: var(--accent); }
.brief__meta > div:nth-child(-n + 2) { order: 1; }

@media (min-width: 801px) {
  .brief { row-gap: 32px; }
  .brief__details { display: contents; }
  .brief__summary { grid-column: 2; }
  .brief__meta { grid-column: 1 / -1; grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.page[data-expanded="true"] .slide:not([data-active="true"]) { opacity: 0; visibility: hidden; }

.side-nav { position: fixed; z-index: 2; left: var(--edge); top: 50vh; transform: translateY(calc(var(--shift) * -1)); transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
.side-nav ul { list-style: none; margin: 0; padding: 0; }
.side-nav li, .side-nav__intro { display: block; margin-bottom: 14px; }
.side-nav li { position: relative; }
.side-nav li:last-child { margin-bottom: 0; }
.page .side-nav button { display: inline-flex; align-items: center; gap: 6px; }
.page .side-nav .side-nav__intro { display: inline-flex; align-items: center; }
.side-nav li > button { white-space: nowrap; font-variant-numeric: tabular-nums; }
.page .side-nav button:hover, .page .side-nav button[aria-current="true"] { color: var(--color-black-100); }
.page .side-nav .side-nav__tag { line-height: 1; color: var(--color-black-40); transition: color 0.2s ease; }
.page[data-expanded="true"] .side-nav .side-nav__tag,
.page .side-nav li[data-has-subsections="true"] .side-nav__tag { display: none; }
.page .side-nav button:is(:hover, :focus-visible, [aria-current="true"]) .side-nav__tag { color: var(--color-black-60); }
.page .side-nav ul ul button:not([aria-current="true"]):hover { color: var(--color-black-60); }

.side-nav ul ul { --row: 22px; position: absolute; left: 72px; top: 50%; white-space: nowrap; transform: translateY(calc((var(--sub) + 0.5) * var(--row) * -1)); transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
.side-nav ul ul li { display: flex; align-items: center; height: var(--row); margin: 0; }
.side-nav ul ul button { display: inline-flex; align-items: center; position: relative; }
.side-nav ul ul button[aria-current="true"]::before { content: ""; position: absolute; left: -18px; top: 50%; width: 8px; height: 14px; translate: 0 -50%; background: var(--color-black-100); clip-path: polygon(0 0, 100% 50%, 0 100%); }

.links { position: fixed; z-index: 2; right: var(--edge); bottom: var(--edge); display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.links a { text-decoration: none; }
.page .links a * { color: var(--color-black-60); }
.page .links a:hover * { color: var(--color-black-100); }

.site-main { width: 100%; max-width: var(--content); margin: 0 auto; padding: 72px 24px; }
.case { scroll-margin-top: 24px; min-width: 0; display: flex; flex-direction: column; gap: 32px; }
.case__section { display: flex; flex-direction: column; gap: 8px; }
.case__img { display: block; width: 100%; height: auto; }
[data-section] { scroll-margin-top: 24px; }
.site-main--widgets { width: var(--slide-w); max-width: none; margin: 0 0 0 var(--slide-start); padding: 9.66vh 0 96px; }

@media (max-width: 800px) {
  :root { --slide-w: 84vw; --slide-start: 8vw; }
  .header { background: var(--bg-page); }
  .header nav { flex-direction: row; gap: 16px; }
  .page .side-nav { display: none; }
  .mobile { display: flex; flex-direction: column; gap: 72px; padding: 72px var(--edge) 48px; }
  .mobile__case { display: flex; flex-direction: column; gap: 16px; scroll-margin-top: 64px; }
  .mobile__link { display: flex; flex-direction: column; gap: 16px; color: inherit; text-decoration: none; }
  .mobile__label { display: flex; justify-content: space-between; margin-bottom: -8px; }
  .mobile__cover { display: block; position: relative; width: 100%; aspect-ratio: 16 / 10; background: #d9d9d9; }
  .mobile__cover img { display: block; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mobile--case { gap: 24px; }
  .brief { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .brief__intro { padding-right: 0; gap: 4px; }
  .brief__details { padding: 0; gap: 16px; }
  .brief__meta { gap: 12px 16px; }
  .mobile .brief__title * { font-size: 1.25rem; }
  .case, [data-section] { scroll-margin-top: 72px; }
  .links { position: static; padding: 0 var(--edge) var(--edge); }
}

.header, .links, .stage-row, .side-nav > ul { transition: opacity 0.7s ease; }
.page:not([data-intro="done"]) :is(.header, .links, .stage-row, .side-nav > ul) { opacity: 0; pointer-events: none; }
.page:not([data-intro="done"]) :is(.home, .side-nav__intro) { pointer-events: none; }
.page:not([data-intro="done"]) .side-nav { transition: none; }
.intro-name { display: inline-block; }
.intro-word { transition: opacity 0.4s ease calc(var(--w) * 70ms); }
.page:is([data-intro="wait"], [data-intro="hello"]) .intro-word { opacity: 0; transition: none; }
.page[data-intro="wait"] :is(.side-nav__intro, .intro-name) { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .track, .slide, .side-nav, .side-nav ul ul { transition: none; }
}
`;

const INTRO_NAME = "a designer with an engineer’s mindset";
const INTRO_REST = "experiences in health and wellness products.".split(" ");

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/YOUR-USERNAME/" },
  { label: "Twitter", href: "https://twitter.com/YOUR-USERNAME" },
  { label: "Email", href: "mailto:YOUR-EMAIL" },
  { label: "Resume", href: "/resume.pdf" },
];

type Brief = {
  summary: string;
  duration: string;
  role: string;
  outcome: { label: string; value: string };
  icons?: string[];
};

const BRIEFS: Record<string, Brief> = {
  "brain-activity": {
    summary: "Transforming complex brain activity data into clear, accessible insights through simplified reporting, intuitive navigation, and focused session experiences.",
    duration: "Summer 2024",
    role: "UI/UX Designer\nFrontend Developer",
    outcome: { label: "Outcome", value: "4 of 5 interpreted results correctly" },
  },
  "food-travel": { summary: "[One or two sentences about the project]", duration: "[Duration]", role: "[Role]", outcome: { label: "Outcome", value: "[Outcome]" } },
  elonky: {
    summary: "Designed and developed a homepage management tool that allows administrators to organize, customize, and update homepage content through an intuitive interface, without requiring code changes.",
    duration: "[Duration]",
    role: "[Role]",
    outcome: { label: "Content update time", value: "2 days to 10 minutes" },
  },
  discovery: { summary: "[One or two sentences about the project]", duration: "[Duration]", role: "[Role]", outcome: { label: "Outcome", value: "[Outcome]" } },
};

const PROJECTS = [
  { id: "brain-activity", company: "EEG", tags: ["HealthTech", "Health"], title: "| Making EEG Understandable", status: "Handed off", href: "/eeg", image: undefined },
  { id: "food-travel", company: "adhd", tags: ["Productivity", "Health"], title: "| Project title", status: "In progress", href: "/eeg1", image: undefined },
  { id: "elonky", company: "Elonky", tags: ["B2B", "UX"], title: "| Editing the homepage without code", status: "Shipped", href: "/elonky", image: elonkyImg },
  { id: "discovery", company: "Discovery", tags: ["TravelTech", "Tag"], title: "| Project title", status: "Coming soon", href: "/discovery", image: undefined },
];

const CASES: Record<string, ReactNode> = {
  "brain-activity": <EegPage />,
  elonky: <ElonkyPage />,
};

const MOBILE_QUERY = "(max-width: 800px)";
const isPlainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
const caseFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get("case");
  return PROJECTS.some((p) => p.id === id) ? id : null;
};
const widgetsFromUrl = () => new URLSearchParams(window.location.search).get("view") === "widgets";

function Placeholder() {
  return ["Problem", "Process", "Result"].map((heading) => (
    <section key={heading} className="case__section" data-section={heading}>
      <h3><Typography>{heading}</Typography></h3>
      <p><Typography>[Write the {heading.toLowerCase()} here]</Typography></p>
    </section>
  ));
}

function BriefView({ project, brief, innerRef }: { project: (typeof PROJECTS)[number]; brief: Brief; innerRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className="brief" ref={innerRef} data-section={innerRef ? "Brief" : undefined}>
      <div className="brief__intro">
        <h2 className="brief__title"><Typography variant="display">{project.title.replace(/^\|\s*/, "")}</Typography></h2>
      </div>
      <div className="brief__details">
        {brief.icons && (
          <div className="brief__icons">
            {brief.icons.map((src) => <img key={src} src={src} alt="" />)}
          </div>
        )}
        <p className="brief__summary"><Typography>{brief.summary}</Typography></p>
        <dl className="brief__meta">
          {[
            { label: "Duration", value: brief.duration },
            { label: "Role", value: brief.role },
            brief.outcome,
            { label: "Status", value: project.status },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt><Typography variant="caption">{label}</Typography></dt>
              <dd className={value === "Shipped" ? "brief__live" : undefined}><Typography variant="caption">{value}</Typography></dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export default function Page() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [sections, setSections] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState(0);
  const [slide, setSlide] = useState(0);
  const [navShift, setNavShift] = useState(0);
  const [navHovered, setNavHovered] = useState(false);
  const [intro, setIntro] = useState<"wait" | "hello" | "sentence" | "done">("wait");
  const [isMobile, setIsMobile] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const helloRef = useRef<HTMLButtonElement>(null);
  const homeRef = useRef<HTMLElement>(null);
  const caseRef = useRef<HTMLElement>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  const scrollFrame = useRef<number | null>(null);
  const wheelLock = useRef(0);
  const jumpTimer = useRef<number | null>(null);
  const touchX = useRef(0);
  const listScroll = useRef(0);

  const detailOpen = Boolean(openId || widgetsOpen);
  const current = slide > 0 ? PROJECTS[slide - 1] : null;
  const brief = current ? BRIEFS[current.id] : undefined;
  const expanded = Boolean(current && openId === current.id);

  const getSectionEls = () => [
    ...(briefRef.current ? [briefRef.current] : []),
    ...Array.from(caseRef.current?.querySelectorAll<HTMLElement>("[data-section]") ?? []),
  ];

  const step = (dir: number) => setSlide((i) => Math.min(PROJECTS.length, Math.max(0, i + dir)));

  useLayoutEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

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

  useLayoutEffect(() => {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      window.scrollTo({ top: openId || widgetsOpen ? 0 : listScroll.current, behavior: "auto" });
    } else if (openId) {
      homeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [openId, widgetsOpen, slide, isMobile]);

  useLayoutEffect(() => {
    if (navHovered) return;
    const el = navRef.current?.querySelector<HTMLElement>('[data-nav-current="true"]');
    const nav = navRef.current;
    if (el && nav) {
      const box = el.getBoundingClientRect();
      setNavShift(box.top - nav.getBoundingClientRect().top + box.height / 2);
    }
  }, [slide, openId, widgetsOpen, sections, activeSection, navHovered]);

  useEffect(() => {
    const hello = helloRef.current;
    const name = homeRef.current?.querySelector<HTMLElement>(".intro-name");
    if (!hello || !name || window.matchMedia(MOBILE_QUERY).matches || caseFromUrl() || widgetsFromUrl() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntro("done");
      return;
    }

    let cancelled = false;
    let timer = 0;
    let animations: Animation[] = [];

    document.fonts.ready.then(() => {
      if (cancelled) return;
      const a = hello.getBoundingClientRect();
      const b = name.getBoundingClientRect();
      const nameSize = parseFloat(getComputedStyle(name).fontSize);
      const helloSize = parseFloat(getComputedStyle(hello.firstElementChild ?? hello).fontSize);
      const scale = nameSize / helloSize;
      const space = nameSize * 0.28;
      const total = a.width * scale + space + b.width;
      const midX = document.documentElement.clientWidth / 2;
      const midY = window.innerHeight / 2;
      const stacked = total > midX * 2 - 32;

      const move = (el: HTMLElement, box: DOMRect, x: number, y: number, s: number) => {
        const center = `translate(${x - (box.left + box.width / 2)}px, ${y - (box.top + box.height / 2)}px) scale(${s})`;
        return el.animate(
          [
            { opacity: 0, transform: center },
            { opacity: 1, transform: center, offset: 0.2 },
            { opacity: 1, transform: center, offset: 0.6, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
            { opacity: 1, transform: "translate(0px, 0px) scale(1)" },
          ],
          { duration: 2600, fill: "backwards" }
        );
      };

      animations = [
        move(hello, a, stacked ? midX : midX - total / 2 + (a.width * scale) / 2, stacked ? midY - b.height / 2 : midY, scale),
        move(name, b, stacked ? midX : midX + total / 2 - b.width / 2, stacked ? midY + b.height / 2 : midY, 1),
      ];
      animations[0].onfinish = () => {
        setIntro("sentence");
        timer = window.setTimeout(() => setIntro("done"), INTRO_REST.length * 70 + 500);
      };
      setIntro("hello");
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      animations.forEach((anim) => anim.cancel());
    };
  }, []);

  useEffect(() => {
    if (detailOpen || intro !== "done") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpen, intro]);

  const onWheel = (e: React.WheelEvent) => {
    if (detailOpen) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 8) return;
    const canScroll = delta > 0 ? window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2 : window.scrollY > 1;
    const now = Date.now();
    const locked = now < wheelLock.current;
    wheelLock.current = now + (locked || canScroll ? 200 : 600);
    if (!locked && !canScroll) step(delta > 0 ? 1 : -1);
  };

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

  const endJump = () => {
    if (jumpTimer.current !== null) window.clearTimeout(jumpTimer.current);
    jumpTimer.current = null;
  };
  const waitForScrollEnd = () => {
    endJump();
    jumpTimer.current = window.setTimeout(endJump, 150);
  };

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
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
        currentIndex = els.length - 1;
      }
      setActiveSection(currentIndex);
    };

    const handleScroll = () => {
      if (jumpTimer.current !== null) return waitForScrollEnd();
      if (scrollFrame.current !== null) return;
      scrollFrame.current = requestAnimationFrame(() => {
        updateActiveSection();
        scrollFrame.current = null;
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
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
      if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = null;
    };
  }, [detailOpen, sections]);

  const goToSection = (i: number) => {
    const target = getSectionEls()[i];
    if (!target) return;
    setActiveSection(i);
    waitForScrollEnd();
    if (target === briefRef.current) window.scrollTo({ top: 0, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openDetail = (e: MouseEvent, url: string, id: string | null) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    (detailOpen ? window.history.replaceState : window.history.pushState).call(window.history, null, "", url);
    setOpenId(id);
    setWidgetsOpen(id === null);
    if (id) setSlide(PROJECTS.findIndex((p) => p.id === id) + 1);
  };

  const compress = () => {
    window.history.pushState(null, "", "/");
    setOpenId(null);
  };

  const onContentClick = (e: MouseEvent) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches) return;
    if (!isPlainClick(e)) return;
    if ((e.target as Element).closest("a, button, input, textarea, select, video[controls], summary, label")) return;
    if (window.getSelection()?.toString()) return;
    if (expanded) compress();
    else if (current) openDetail(e, `?case=${current.id}`, current.id);
  };

  const goHome = () => {
    if (detailOpen) window.history.pushState(null, "", "/");
    setOpenId(null);
    setWidgetsOpen(false);
    setSlide(0);
  };

  return (
    <div className="page" data-view={widgetsOpen ? "widgets" : "home"} data-expanded={expanded} data-intro={intro}>
      <style>{CSS}</style>

      <header className="header">
        <button type="button" className="header__home" onClick={goHome} aria-label="Home" />
        <nav aria-label="Main">
          <Link href="/widgets" onClick={(e) => openDetail(e, "?view=widgets", null)} aria-current={widgetsOpen ? "page" : undefined}>
            <Typography variant="caption">Widget</Typography>
          </Link>
          <Link href="/playground"><Typography variant="caption">Playground</Typography></Link>
        </nav>
      </header>

      <nav ref={navRef} className="side-nav" aria-label="Works" onMouseEnter={() => setNavHovered(true)} onMouseLeave={() => setNavHovered(false)} style={{ "--shift": `${navShift}px` } as React.CSSProperties}>
        <button ref={helloRef} type="button" className="side-nav__intro" data-nav-current={!detailOpen && slide === 0} aria-current={!detailOpen && slide === 0 ? "true" : undefined} onMouseEnter={() => !detailOpen && setSlide(0)} onClick={goHome}>
          <Typography variant={!detailOpen && slide === 0 ? "h2" : "caption"}>I am{intro === "wait" || intro === "hello"}</Typography>
        </button>

        {widgetsOpen ? (
          <ul>
            {sections.map((label, i) => (
              <li key={label}>
                <button type="button" aria-current={activeSection === i ? "true" : undefined} data-nav-current={activeSection === i} onClick={() => goToSection(i)}>
                  <Typography variant={activeSection === i ? "h2" : "caption"}>{label}</Typography>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul>
            {PROJECTS.map((p, index) => {
              const active = detailOpen ? openId === p.id : slide === index + 1;
              const hasSubsections = openId === p.id && sections.length > 0;
              return (
                <li key={p.id} data-has-subsections={hasSubsections ? "true" : undefined}>
                  <button type="button" aria-current={active ? "true" : undefined} aria-label={p.company} data-nav-current={active} onMouseEnter={() => !detailOpen && setSlide(index + 1)} onFocus={() => !detailOpen && setSlide(index + 1)} onClick={(e) => openDetail(e, `?case=${p.id}`, p.id)}>
                    <Typography variant={active ? "h2" : "caption"}>{String(index + 1).padStart(3, "0")}</Typography>
                    {!expanded && !hasSubsections && (
                      <span className="side-nav__tag"><Typography variant="caption">#{p.tags[0]}</Typography></span>
                    )}
                  </button>
                  {hasSubsections && (
                    <ul style={{ "--sub": activeSection } as React.CSSProperties}>
                      {sections.map((label, i) => (
                        <li key={label + i}>
                          <button type="button" aria-current={activeSection === i ? "true" : undefined} onClick={() => goToSection(i)}>
                            <Typography variant="caption">{label}</Typography>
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

      {widgetsOpen ? (
        <main className="site-main site-main--widgets">
          <article className="case" ref={caseRef}><WidgetsPage /></article>
        </main>
      ) : isMobile && current && openId === current.id ? (
        <main className="mobile mobile--case">
          <div className="mobile__cover">{current.image && <img src={current.image.src} alt="" />}</div>
          <BriefView project={current} brief={BRIEFS[current.id]} />
          <article className="case" key={current.id} ref={caseRef}>{CASES[current.id] ?? <Placeholder />}</article>
        </main>
      ) : isMobile ? (
        <main className="mobile">
          <h1><Typography variant="display">I am {INTRO_NAME}, {INTRO_REST.join(" ")}</Typography></h1>
          {PROJECTS.map((p, index) => (
            <section key={p.id} className="mobile__case">
              <Link href={`/?case=${p.id}`} className="mobile__link" onClick={(e) => { listScroll.current = window.scrollY; openDetail(e, `?case=${p.id}`, p.id); }}>
                <div className="mobile__label">
                  <Typography variant="caption">{String(index + 1).padStart(3, "0")}</Typography>
                  <Typography variant="caption">#{p.tags[0]}</Typography>
                </div>
                <div className="mobile__cover">{p.image && <img src={p.image.src} alt="" />}</div>
                <BriefView project={p} brief={BRIEFS[p.id]} />
              </Link>
            </section>
          ))}
        </main>
      ) : (
        <main ref={homeRef} className="home" onWheel={onWheel} onTouchStart={(e) => (touchX.current = e.touches[0].clientX)} onTouchEnd={(e) => { if (!openId && Math.abs(e.changedTouches[0].clientX - touchX.current) > 50) step(e.changedTouches[0].clientX - touchX.current < 0 ? 1 : -1); }}>
          <div className="stage-row">
            <div className="track" style={{ "--i": slide } as React.CSSProperties}>
              <div className="slide slide--intro" aria-hidden="true" />
              {PROJECTS.map((p, index) => {
                const active = slide === index + 1;
                return (
                  <a key={p.id} href={p.href} className="slide slide--cover" aria-label={p.company} tabIndex={active ? 0 : -1} data-active={active} data-cursor={active ? (expanded ? "compress" : "project") : undefined} onClick={(e) => {
                    if (active && expanded) { if (!isPlainClick(e)) return; e.preventDefault(); compress(); }
                    else if (active || openId) openDetail(e, `?case=${p.id}`, p.id);
                    else { e.preventDefault(); setSlide(index + 1); }
                  }}>
                    {p.image && <img src={p.image.src} alt="" />}
                  </a>
                );
              })}
            </div>
          </div>
          <div className="content" data-cursor={current ? (expanded ? "compress" : "project") : undefined} onClick={current ? onContentClick : undefined}>
            {current && brief ? (
              <BriefView project={current} brief={brief} innerRef={briefRef} />
            ) : (
              <h1 aria-live="polite">
                <Typography variant="display">
                  <>
                    <span className="intro-name">{INTRO_NAME}<span className="intro-word" style={{ "--w": 0 } as React.CSSProperties}>,</span></span>
                    {INTRO_REST.map((word, i) => (
                      <React.Fragment key={i}>
                        {i === 0 ? <br /> : " "}
                        <span className="intro-word" style={{ "--w": i + 1 } as React.CSSProperties}>{word}</span>
                      </React.Fragment>
                    ))}
                  </>
                </Typography>
              </h1>
            )}
            {expanded && current && <article className="case" key={current.id} ref={caseRef}>{CASES[current.id] ?? <Placeholder />}</article>}
          </div>
        </main>
      )}

      <div className="links">
        {LINKS.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer"><Typography variant="caption">{l.label}</Typography></a>
        ))}
      </div>
    </div>
  );
}