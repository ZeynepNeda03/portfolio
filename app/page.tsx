"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type WheelEvent,
} from "react";
import Link from "next/link";

import elonkyImg from "@/app/images/elonky/elonky.svg";

import Typography from "@/app/ui/styles/Typography";
import EegPage from "@/app/eeg/page";
import ElonkyPage from "@/app/elonky/page";
import WidgetsPage from "@/app/widgets/page";

import { CSS } from "./styles";

type Project = {
  id: string;
  navTitle: string;
  tag: string;
  title: string;
  status: string;
  href: string;
  image?: { src: string };
  summary: string;
  scope: string;
  industry: string;
};

// replace the [bracketed] texts with your own
const PROJECTS: Project[] = [
  {
    id: "brain-activity",
    navTitle: "EEG",
    tag: "healthtech",
    title: "Making EEG Understandable",
    status: "Handed off",
    href: "/eeg",
    summary:
      "Simplifying session reporting so that 4 out of 5 users can correctly interpret their session results.",
    scope: "[Scope]",
    industry: "HealthTech",
  },
  {
    id: "food-travel",
    navTitle: "Instead",
    tag: "AI productivity",
    title: "Project title",
    status: "In progress",
    href: "/eeg1",
    summary: "[One or two sentences about the project]",
    scope: "[Scope]",
    industry: "[Industry]",
  },
  {
    id: "elonky",
    navTitle: "Elonky",
    tag: "admin tools",
    title: "Editing the homepage without code",
    status: "Shipped",
    href: "/elonky",
    image: elonkyImg,
    summary: "Cut content update time from 3 hours to 5 minutes with a no-code tool.",
    scope: "[Scope]",
    industry: "[Industry]",
  },
  {
    id: "discovery",
    navTitle: "Route",
    tag: "travel tech",
    title: "Project title",
    status: "Coming soon",
    href: "/discovery",
    summary: "[One or two sentences about the project]",
    scope: "[Scope]",
    industry: "[Industry]",
  },
  {
    id: "about",
    navTitle: "Me",
    tag: "About",
    title: "About Me",
    status: "Intro",
    href: "/about",
    summary:
      "A little about my background, the way I approach design, and what I enjoy building.",
    scope: "Design & Development",
    industry: "Digital Products",
  },
];

const ABOUT = [
  [
    "About",
    "I’m a designer with an engineer’s mindset, interested in creating thoughtful digital experiences. With a background in computer engineering, I enjoy working across UI/UX design and frontend development.",
  ],
  [
    "Background",
    "My work brings together design thinking and technical implementation, from exploring a problem and shaping an interface to building responsive experiences.",
  ],
  [
    "What I do",
    "UI/UX design, interaction design, prototyping, and frontend development.",
  ],
];

const LINKS = [
  ["LinkedIn", "https://www.linkedin.com/in/YOUR-USERNAME/"],
  ["Twitter", "https://twitter.com/YOUR-USERNAME"],
  ["Email", "mailto:YOUR-EMAIL"],
  ["Resume", "/resume.pdf"],
];

const MOBILE_QUERY = "(max-width: 800px)";
const POINTER_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 768px)";

// intro animation
const INTRO_KEY = "introPlayedAt";
const INTRO_COOLDOWN = 2 * 60 * 1000; // don't replay for 2 minutes
const INTRO_HOLD = 800; // time in the center
const INTRO_MOVE = 1600; // time to travel

const playedRecently = () => {
  try {
    return Date.now() - Number(localStorage.getItem(INTRO_KEY)) < INTRO_COOLDOWN;
  } catch {
    return false;
  }
};

const slideOf = (id: string) => PROJECTS.findIndex((p) => p.id === id) + 1;

const isPlainClick = (e: MouseEvent) =>
  !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="case__section" data-section={title}>
      <h3><Typography>{title}</Typography></h3>
      <p><Typography>{children}</Typography></p>
    </section>
  );
}

const CASES: Record<string, ReactNode> = {
  "brain-activity": <EegPage />,
  elonky: <ElonkyPage />,
  about: ABOUT.map(([title, text]) => (
    <Section key={title} title={title}>{text}</Section>
  )),
};

const PLACEHOLDER = ["Problem", "Process", "Result"].map((title) => (
  <Section key={title} title={title}>[Write the {title.toLowerCase()} here]</Section>
));

function Intro({
  onHover,
  onOpen,
}: {
  onHover: (id: string | null) => void;
  onOpen: (e: MouseEvent, id: string) => void;
}) {
  const areas = PROJECTS.filter((p) => p.id !== "about");

  return (
    <>
      <span className="intro-title">
        <Typography variant="h1">a product designer & builder</Typography>
      </span>
      <Typography variant="h3" className="intro-experience">
        experience in{" "}
        {areas.map((p, i) => (
          <Fragment key={p.id}>
            {i > 0 && (i === areas.length - 1 ? " and " : ", ")}
            <button
              type="button"
              className="intro-tag"
              onMouseEnter={() => onHover(p.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(p.id)}
              onBlur={() => onHover(null)}
              onClick={(e) => {
                onHover(null);
                onOpen(e, p.id);
              }}
            >
              {p.tag}
            </button>
          </Fragment>
        ))}
      </Typography>
    </>
  );
}

// innerRef (desktop) makes the brief the first subsection
function Brief({ project, innerRef }: { project: Project; innerRef?: Ref<HTMLDivElement> }) {
  const meta = [
    ["Status", project.status],
    ["Scope", project.scope],
    ["Industry", project.industry],
  ];

  return (
    <div className="brief" ref={innerRef} data-section={innerRef ? "Brief" : undefined}>
      <div className="brief__intro">
        <Typography variant="h1" className="brief__title">{project.title}</Typography>
      </div>
      <div className="brief__details">
        <p className="brief__summary">
          <Typography>{project.summary}</Typography>
        </p>
        <dl className="brief__meta">
          {meta.map(([label, value]) => (
            <div key={label}>
              <dt><Typography variant="caption">{label}</Typography></dt>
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

function Cover({ image }: { image?: Project["image"] }) {
  return (
    <div className="mobile__cover">
      {image && <img src={image.src} alt="" />}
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
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null); // intro hashtag

  const [intro, setIntro] = useState<"pending" | "play" | "done">("pending");

  const pageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const caseRef = useRef<HTMLElement>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  const wheelLock = useRef(0);
  const jumpTimer = useRef<number | null>(null); // set while a click is scrolling
  const touchX = useRef(0);
  const listScroll = useRef(0); // phones: where the list was

  const detailOpen = Boolean(openId || widgetsOpen);
  const current = PROJECTS[slide - 1]; // undefined on the intro slide
  const expanded = Boolean(current && openId === current.id);
  const cursor = expanded ? "compress" : "project";

  const step = (dir: number) =>
    setSlide((i) => Math.min(PROJECTS.length, Math.max(0, i + dir)));

  const getSectionEls = () => [
    ...(briefRef.current ? [briefRef.current] : []),
    ...(caseRef.current?.querySelectorAll<HTMLElement>("[data-section]") ?? []),
  ];

  /* NAVIGATION */

  const openDetail = (e: MouseEvent, id: string | null) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();

    const url = id ? `?case=${id}` : "?view=widgets";
    window.history[detailOpen ? "replaceState" : "pushState"](null, "", url);
    setOpenId(id);
    setWidgetsOpen(!id);
    if (id) setSlide(slideOf(id));
  };

  const compress = () => {
    window.history.pushState(null, "", "/");
    setOpenId(null);
  };

  const goHome = () => {
    if (detailOpen) window.history.pushState(null, "", "/");
    setOpenId(null);
    setWidgetsOpen(false);
    setSlide(0);
  };

  // a click anywhere on the case study expands / compresses it
  const onContentClick = (e: MouseEvent) => {
    if (!window.matchMedia(POINTER_QUERY).matches || !isPlainClick(e)) return;
    if ((e.target as Element).closest("a, button, input, textarea, select, video[controls], summary, label")) return;
    if (window.getSelection()?.toString()) return;

    if (expanded) compress();
    else openDetail(e, current.id);
  };

  // one case study per scroll gesture
  const onWheel = (e: WheelEvent) => {
    if (detailOpen) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 8) return;

    const canScroll =
      delta > 0
        ? window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2
        : window.scrollY > 1;

    const now = Date.now();
    const locked = now < wheelLock.current;
    wheelLock.current = now + (locked || canScroll ? 200 : 600);

    if (!locked && !canScroll) step(delta > 0 ? 1 : -1);
  };

  /* CLICK-TO-SCROLL LOCK: ends once scroll events stop */

  const endJump = () => {
    if (jumpTimer.current !== null) window.clearTimeout(jumpTimer.current);
    jumpTimer.current = null;
  };

  const waitForScrollEnd = () => {
    endJump();
    jumpTimer.current = window.setTimeout(endJump, 150);
  };

  const goToSection = (i: number) => {
    const target = getSectionEls()[i];
    if (!target) return;

    setActiveSection(i);
    waitForScrollEnd();

    // the brief sits under the banner, so show that too
    if (target === briefRef.current) window.scrollTo({ top: 0, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* EFFECTS */

  useLayoutEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // URL -> state
  useEffect(() => {
    window.history.scrollRestoration = "manual";

    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const project = PROJECTS.find((p) => p.id === params.get("case"));

      setOpenId(project?.id ?? null);
      setWidgetsOpen(!project && params.get("view") === "widgets");
      if (project) setSlide(slideOf(project.id));
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.history.scrollRestoration = "auto";
    };
  }, []);

  // scroll to top; on phones, "back" returns to the same spot in the list
  useLayoutEffect(() => {
    window.scrollTo({ top: isMobile && !detailOpen ? listScroll.current : 0, behavior: "auto" });
  }, [openId, widgetsOpen, slide, isMobile]);

  // keep the current nav item in the middle (the first match is the title)
  useLayoutEffect(() => {
    const nav = navRef.current;
    const el = nav?.querySelector('[aria-current="true"]');
    if (navHovered || !nav || !el) return;

    const box = el.getBoundingClientRect();
    setNavShift(box.top - nav.getBoundingClientRect().top + box.height / 2);
  }, [slide, openId, widgetsOpen, sections, activeSection, navHovered]);

  // "I am a product designer & builder" in the center, then each part moves to its place
  useEffect(() => {
    const skip =
      window.location.search !== "" || // opened directly on a case or widgets
      window.matchMedia(MOBILE_QUERY).matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      playedRecently();

    if (skip) {
      setIntro("done");
      return;
    }

    let cancelled = false;
    let timer: number | undefined;
    let animations: Animation[] = [];

    document.fonts.ready.then(() => {
      const am = pageRef.current?.querySelector<HTMLElement>(".intro-am");
      const title = pageRef.current?.querySelector<HTMLElement>(".intro-title");
      if (cancelled) return;
      if (!am || !title) {
        setIntro("done");
        return;
      }

      const fontSize = (el: Element) =>
        parseFloat(getComputedStyle(el.firstElementChild ?? el).fontSize);

      const a = am.getBoundingClientRect();
      const t = title.getBoundingClientRect();
      const scale = fontSize(title) / fontSize(am);
      const gap = fontSize(title) * 0.25;
      const left = (window.innerWidth - (a.width * scale + gap + t.width)) / 2;

      const move = (el: HTMLElement, box: DOMRect, x: number, size: number) => {
        const dx = x - box.left;
        const dy = window.innerHeight / 2 - (box.top + box.height / 2);

        return el.animate(
          [{ transform: `translate(${dx}px, ${dy}px) scale(${size})` }, { transform: "none" }],
          {
            delay: INTRO_HOLD,
            duration: INTRO_MOVE,
            easing: "cubic-bezier(0.45, 0, 0.15, 1)",
            fill: "backwards",
          }
        );
      };

      animations = [
        move(am, a, left, scale),
        move(title, t, left + a.width * scale + gap, 1),
      ];
      setIntro("play");

      timer = window.setTimeout(() => {
        // fade the rest in, only after the animation has played
        pageRef.current
          ?.querySelectorAll(".header, .links, .stage-row, .side-nav > ul, .intro-experience")
          .forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: "ease" }));
        setIntro("done");
        try {
          localStorage.setItem(INTRO_KEY, String(Date.now()));
        } catch {}
      }, INTRO_HOLD + INTRO_MOVE);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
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

  useLayoutEffect(() => {
    setSections(detailOpen ? getSectionEls().map((el) => el.dataset.section ?? "") : []);
    setActiveSection(0);
  }, [openId, widgetsOpen]);

  // track the active section
  useEffect(() => {
    if (!detailOpen || sections.length === 0) return;
    let frame: number | null = null;

    const update = () => {
      frame = null;
      const els = getSectionEls();
      if (!els.length) return;

      let index = 0;
      let currentTop = -Infinity;
      els.forEach((el, i) => {
        const { top } = el.getBoundingClientRect();
        if (top <= window.innerHeight * 0.3 && top > currentTop + 1) {
          index = i;
          currentTop = top;
        }
      });

      const atBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;

      setActiveSection(atBottom ? els.length - 1 : index);
    };

    const onScroll = () => {
      // during a click-to-scroll, keep the clicked item selected
      if (jumpTimer.current !== null) waitForScrollEnd();
      else if (frame === null) frame = requestAnimationFrame(update);
    };

    // if the person scrolls themselves, follow them again right away
    const userEvents = ["wheel", "touchstart", "keydown"];

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    userEvents.forEach((type) => window.addEventListener(type, endJump, { passive: true }));

    return () => {
      endJump();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      userEvents.forEach((type) => window.removeEventListener(type, endJump));
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [detailOpen, sections]);

  /* RENDER */

  const sectionItems = (activeVariant: "h2" | "caption") =>
    sections.map((label, i) => (
      <li key={label + i}>
        <button
          type="button"
          aria-current={activeSection === i ? "true" : undefined}
          onClick={() => goToSection(i)}
        >
          <Typography variant={activeSection === i ? activeVariant : "caption"}>{label}</Typography>
        </button>
      </li>
    ));

  const caseStudy = current && (
    <article className="case" key={current.id} ref={caseRef}>
      {CASES[current.id] ?? PLACEHOLDER}
    </article>
  );

  const introCurrent = !detailOpen && slide === 0;

  return (
    <div ref={pageRef} className="page" data-expanded={expanded} data-intro={intro}>
      <style>{CSS}</style>

      <header className="header">
        <button type="button" className="header__home" onClick={goHome} aria-label="Home" />
        <nav aria-label="Main">
          <Link
            href="/widgets"
            onClick={(e) => openDetail(e, null)}
            aria-current={widgetsOpen ? "page" : undefined}
          >
            <Typography variant="caption">Widget</Typography>
          </Link>
          <Link href="/playground">
            <Typography variant="caption">Playground</Typography>
          </Link>
        </nav>
      </header>

      <nav
        ref={navRef}
        className="side-nav"
        aria-label="Works"
        onMouseEnter={() => setNavHovered(true)}
        onMouseLeave={() => setNavHovered(false)}
        style={{ "--shift": `${navShift}px` } as CSSProperties}
      >
        <button
          type="button"
          className="side-nav__intro"
          aria-current={introCurrent ? "true" : undefined}
          onMouseEnter={() => !detailOpen && setSlide(0)}
          onClick={goHome}
        >
          <span className="intro-am">
            <Typography variant={introCurrent ? "h2" : "caption"}>I am</Typography>
          </span>
        </button>

        <ul>
          {widgetsOpen
            ? sectionItems("h2")
            : PROJECTS.map((p, i) => {
                const active = detailOpen ? openId === p.id : slide === i + 1;
                const shared = {
                  type: "button" as const,
                  "aria-current": active ? ("true" as const) : undefined,
                  onMouseEnter: () => { if (!detailOpen) setSlide(i + 1); },
                  onFocus: () => { if (!detailOpen) setSlide(i + 1); },
                  onClick: (e: MouseEvent) => openDetail(e, p.id),
                };

                return (
                  <li key={p.id} data-highlight={hoveredId === p.id}>
                    <div className="side-nav__item">
                      <button {...shared}>
                        <span className="side-nav__title">
                          <Typography variant={active || hoveredId === p.id ? "h2" : "caption"}>{p.navTitle}</Typography>
                        </span>
                      </button>
                    </div>

                    {openId === p.id && sections.length > 0 && (
                      <ul style={{ "--sub": activeSection } as CSSProperties}>
                        {sectionItems("caption")}
                      </ul>
                    )}
                  </li>
                );
              })}
        </ul>
      </nav>

      {widgetsOpen ? (
        <main className="site-main--widgets">
          <article className="case" ref={caseRef}>
            <WidgetsPage />
          </article>
        </main>
      ) : isMobile && expanded ? (
        <main className="mobile mobile--case">
          <Cover image={current.image} />
          <Brief project={current} />
          {caseStudy}
        </main>
      ) : isMobile ? (
        <main className="mobile">
          <h1><Intro onHover={setHoveredId} onOpen={openDetail} /></h1>
          {PROJECTS.map((p) => (
            <section key={p.id} className="mobile__case">
              <Link
                href={`/?case=${p.id}`}
                className="mobile__link"
                onClick={(e) => {
                  listScroll.current = window.scrollY;
                  openDetail(e, p.id);
                }}
              >
                <div className="mobile__label">
                  <Typography variant="caption">#{p.tag}</Typography>
                </div>
                <Cover image={p.image} />
                <Brief project={p} />
              </Link>
            </section>
          ))}
        </main>
      ) : (
        <main
          className="home"
          onWheel={onWheel}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (openId) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="stage-row">
            <div className="track" style={{ "--i": slide } as CSSProperties}>
              <div className="slide slide--intro" aria-hidden="true" />
              {PROJECTS.map((p, i) => {
                const active = slide === i + 1;

                return (
                  <a
                    key={p.id}
                    href={p.href}
                    className="slide slide--cover"
                    aria-label={p.navTitle}
                    tabIndex={active ? 0 : -1}
                    data-active={active}
                    data-cursor={active ? cursor : undefined}
                    onClick={(e) => {
                      if (active && expanded) {
                        if (!isPlainClick(e)) return;
                        e.preventDefault();
                        compress();
                      } else if (active || openId) {
                        openDetail(e, p.id);
                      } else {
                        e.preventDefault();
                        setSlide(i + 1);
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
            data-cursor={current ? cursor : undefined}
            onClick={current ? onContentClick : undefined}
          >
            {current ? (
              <Brief project={current} innerRef={briefRef} />
            ) : (
              <h1 aria-live="polite"><Intro onHover={setHoveredId} onOpen={openDetail} /></h1>
            )}
            {expanded && caseStudy}
          </div>
        </main>
      )}

      <div className="links">
        {LINKS.map(([label, href]) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer">
            <Typography variant="caption">{label}</Typography>
          </a>
        ))}
      </div>
    </div>
  );
}