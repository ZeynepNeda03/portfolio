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
import elonkyImg from "@/app/images/elonky.png";
import Typography from "@/app/components/styles/Typography";
import EegPage from "@/app/eeg/page";
import ElonkyPage from "@/app/elonky/page";
import WidgetsPage from "@/app/widgets/page";

const CSS = `
:root {
  --pad-y: 24px;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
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
  background: var(--color-background);
  color: var(--color-black-100);
}

.page :where(h1, h2, h3),
.page .case__back {
  font: inherit;
}

/* LAYOUT */
.site-main {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: start;
  column-gap: 64px;
  padding: var(--pad-y) 244px;
}

.intro {
  grid-column: 1;
}

.work {
  grid-column: 2 / 5;
}

/* LEFT SIDEBAR */
.intro {
  position: sticky;
  top: var(--pad-y);
  height: calc(100vh - var(--pad-y) * 2);
  height: calc(100dvh - var(--pad-y) * 2);
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 48px;
  overflow: visible;
}

.intro__top {
  display: flex;
  flex-direction: column;
  gap: 32px;
  overflow: visible;
}

/* SIDEBAR DEFAULT TEXT */
.intro,
.intro * {
  color: var(--color-black-40);
  transition: color 0.15s ease;
}

/* ALL SIDEBAR LINKS */
.intro a {
  color: var(--color-black-60) !important;
  font: inherit;
  font-size: inherit;
  text-decoration-line: underline;
  text-decoration-style: dashed;
  text-decoration-color: currentColor;
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
  cursor: pointer;
}

.intro a:hover,
.intro a:hover * {
  color: var(--color-black-100) !important;
  text-decoration-style: solid;
}

.intro a[aria-current="page"],
.intro a[aria-current="true"],
.intro a[aria-current="page"] *,
.intro a[aria-current="true"] * {
  color: var(--color-black-100) !important;
  text-decoration-style: solid;
}

/* SELECTED WORKS */
.selected-works {
  display: flex;
  flex-direction: column;
}


.selected-works__list {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.selected-works__link {
  display: inline-block;
}

/* SUBSECTIONS */
.selected-works__sub {
  list-style: none;
  display: flex;
  flex-direction: column;
  padding-left: 13px;
}

.selected-works__sublink {
  position: relative;
  display: inline-block;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: var(--color-black-60) !important;
  text-decoration: none;
}

.selected-works__sublink:hover,
.selected-works__sublink:hover * {
  color: var(--color-black-100) !important;
}

.selected-works__sublink[aria-current="true"],
.selected-works__sublink[aria-current="true"] * {
  color: var(--color-black-100) !important;
}

.selected-works__sublink::before {
  content: "";
  position: absolute;
  left: -13px;
  top: 50%;
  width: 5px;
  height: 10px;
  translate: 0 -50%;
  background: var(--color-black-100);
  clip-path: polygon(0 0, 100% 50%, 0 100%);
  opacity: 0;
}

.selected-works__sublink[aria-current="true"]::before {
  opacity: 1;
}

/* SOCIAL LINKS */
.intro__socials {
  padding-top: 24px;
  gap: 8px;
}

.intro__socials a {
  margin-right: 8px;
}

.intro__socials a:last-child {
  margin-right: 0;
}

/* SCROLL TARGETS */
[data-section] {
  scroll-margin-top: var(--pad-y);
}

/* WORK LIST - 2x2 GRID */
.work {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  align-content: start;
}

.work-card {
  display: block;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  scroll-margin-top: var(--pad-y);
}

.work-card__image {
  width: 100%;
  height: auto;
  background: transparent;
  overflow: visible;
}

.work-card__img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
}

.work-card__title {
  margin-top: 16px;
}

.work-card__labels {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.work-tag {
  background: var(--color-black-20);
  padding: 6px 11px;
}

/* CASE / WIDGET CONTENT */
.work[hidden] {
  display: none;
}

.case {
  grid-column: 2 / 5;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 32px;
  background: var(--color-background);
}

.case__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* TABLET */
@media (max-width: 1020px) {
  .case,
  .intro,
  .work {
    grid-column: 1;
  }

  .site-main {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 56px;
    padding: 24px 20px 40px;
  }

  .intro {
    position: static;
    height: auto;
    min-height: 0;
  }

  .intro__socials {
    margin-top: 0;
    gap: 16px;
  }
}

/* MOBILE */
@media (max-width: 600px) {
  .work {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }
}
`;

const PROJECTS = [
  {
    id: "brain-activity",
    title: "EEG",
    labels: ["Label", "Label", "Label"],
    href: "/eeg",
  },
  {
    id: "food-travel",
    title: "adhd",
    labels: ["Label", "Label", "Label"],
    href: "/eeg1",
  },
  {
    id: "elonky",
    title: "Elonky",
    labels: ["UI/UX Designer", "Full-Stack", "Admin Tools"],
    href: "/elonky",
    image: elonkyImg?.src,
  },
  {
    id: "discovery",
    title: "Discovery",
    labels: ["Label", "Label", "Label"],
    href: "/discovery",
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
  if (typeof window === "undefined") return null;
  const id = new URLSearchParams(window.location.search).get("case");
  return PROJECTS.some((p) => p.id === id) ? id : null;
};

const widgetsFromUrl = (): boolean => {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("view") === "widgets";
};

const isPlainClick = (e: MouseEvent) =>
  !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export default function Page() {
  const initialCase = caseFromUrl();
  const initialWidgets = initialCase ? false : widgetsFromUrl();

  const [active, setActive] = useState(initialCase ?? PROJECTS[0].id);
  const [openId, setOpenId] = useState<string | null>(initialCase);
  const [widgetsOpen, setWidgetsOpen] = useState(initialWidgets);
  const [sections, setSections] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState(0);

  const caseRef = useRef<HTMLElement>(null);
  const listScroll = useRef(0);
  const wasOpen = useRef(Boolean(initialCase || initialWidgets));
  const scrollFrame = useRef<number | null>(null);

  const open = PROJECTS.find((p) => p.id === openId);
  const detailOpen = Boolean(openId || widgetsOpen);

  const getSectionEls = () =>
    Array.from(caseRef.current?.querySelectorAll<HTMLElement>("[data-section]") ?? []);

  /* URL / HISTORY */
  useEffect(() => {
    window.history.scrollRestoration = "manual";

    const syncFromUrl = () => {
      const id = caseFromUrl();
      const showWidgets = id ? false : widgetsFromUrl();
      setOpenId(id);
      setWidgetsOpen(showWidgets);
      if (id) setActive(id);
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);

    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.history.scrollRestoration = "auto";
    };
  }, []);

  /* SCROLL POSITION (disable smooth scroll during instant swaps) */
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.instantScroll = "true";

    if (detailOpen) {
      wasOpen.current = true;
      const top =
        window.innerWidth > 1020
          ? 0
          : (caseRef.current?.getBoundingClientRect().top ?? 0) +
            window.scrollY -
            24;

      window.scrollTo({ top, behavior: "auto" });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      window.scrollTo({ top: listScroll.current, behavior: "auto" });
    }

    const raf = requestAnimationFrame(() => {
      delete html.dataset.instantScroll;
    });

    return () => cancelAnimationFrame(raf);
  }, [detailOpen]);

  /* GET CASE / WIDGET SECTIONS */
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

      setActiveSection((prev) => (prev === currentIndex ? prev : currentIndex));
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

  const goToSection = (i: number) => {
    const target = getSectionEls()[i];
    if (!target) return;
    setActiveSection(i);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openCase = (e: MouseEvent, id: string) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();

    if (detailOpen) {
      window.history.replaceState(null, "", `?case=${id}`);
    } else {
      listScroll.current = window.scrollY;
      window.history.pushState(null, "", `?case=${id}`);
    }

    setActive(id);
    setWidgetsOpen(false);
    setOpenId(id);
  };

  const openWidgets = (e: MouseEvent) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();

    if (!detailOpen) {
      listScroll.current = window.scrollY;
      window.history.pushState(null, "", "?view=widgets");
    } else {
      window.history.replaceState(null, "", "?view=widgets");
    }

    setOpenId(null);
    setWidgetsOpen(true);
  };

  useEffect(() => {
    if (detailOpen) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );

    PROJECTS.forEach((p) => {
      const el = document.getElementById(p.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [detailOpen]);

  return (
    <div className="page">
      <style>{CSS}</style>

      <main className="site-main">
        <header className="intro">
          <div className="intro__top">
            <p data-cursor="text">
              <Typography>
                I am{" "}
                <Link href="/about" className="intro__name">
                  Zeynep Neda
                </Link>
                , a designer with an engineer’s mindset, focused on health and
                wellness products.
              </Typography>
            </p>

            <nav className="selected-works" aria-label="Selected works">
              <p className="selected-works__heading">
                <Typography>
                  Selected{" "}
                  <Link
                    href="/"
                    onClick={(e) => {
                      if (!isPlainClick(e)) return;
                      e.preventDefault();
                      window.history.pushState(null, "", "/");
                      setOpenId(null);
                      setWidgetsOpen(false);
                      setActive(PROJECTS[0].id);
                    }}
                    aria-current={!detailOpen ? "page" : undefined}
                  >
                    works
                  </Link>
                  :
                </Typography>
              </p>

              <ul className="selected-works__list">
                {PROJECTS.map((p) => (
                  <li key={p.id}>
                    <a
                      href={p.href}
                      onClick={(e) => openCase(e, p.id)}
                      className="selected-works__link"
                      aria-current={openId === p.id ? "true" : undefined}
                    >
                      <Typography>{p.title}</Typography>
                    </a>

                    {openId === p.id && sections.length > 0 && (
                      <ul className="selected-works__sub">
                        {sections.map((label, i) => (
                          <li key={label + i}>
                            <button
                              type="button"
                              className="selected-works__sublink"
                              aria-current={activeSection === i ? "true" : undefined}
                              onClick={() => goToSection(i)}
                            >
                              <Typography>{label}</Typography>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <p className="intro__links">
              <Typography>
                You can also play with my{" "}
                <Link
                  href="/widgets"
                  onClick={openWidgets}
                  aria-current={widgetsOpen ? "true" : undefined}
                >
                  widgets
                </Link>{" "}
                and see <Link href="/playground">side projects</Link>.
              </Typography>
            </p>

            {widgetsOpen && sections.length > 0 && (
              <ul className="selected-works__sub">
                {sections.map((label, i) => (
                  <li key={label + i}>
                    <button
                      type="button"
                      className="selected-works__sublink"
                      aria-current={activeSection === i ? "true" : undefined}
                      onClick={() => goToSection(i)}
                    >
                      <Typography>{label}</Typography>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="intro__socials">
            <Typography>
              <Link
                href="https://www.linkedin.com/in/YOUR-USERNAME/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </Link>{" "}
              <Link
                href="https://twitter.com/YOUR-USERNAME"
                target="_blank"
                rel="noopener noreferrer"
              >
                Twitter
              </Link>{" "}
              <Link href="mailto:YOUR-EMAIL">Email</Link>
            </Typography>
          </div>
        </header>

        <section className="work" id="work" hidden={detailOpen}>
          {PROJECTS.map((p) => (
            <a
              key={p.id}
              id={p.id}
              className="work-card"
              href={p.href}
              onClick={(e) => openCase(e, p.id)}
              data-cursor="project"
            >
              <div className="work-card__image">
                {p.image && (
                  <img src={p.image} alt="" className="work-card__img" />
                )}
              </div>

              <h3 className="work-card__title">
                <Typography>{p.title}</Typography>
              </h3>

              <div className="work-card__labels">
                {p.labels.map((t, j) => (
                  <Typography key={j} className="work-tag">
                    {t}
                  </Typography>
                ))}
              </div>
            </a>
          ))}
        </section>

        {open && (
          <article className="case" key={open.id} ref={caseRef}>
            {CASES[open.id] ?? (
              <>
                <div className="work-card__image">
                  {open.image && (
                    <img src={open.image} alt="" className="work-card__img" />
                  )}
                </div>
                <h2>
                  <Typography>{open.title}</Typography>
                </h2>
                <Placeholder />
              </>
            )}
          </article>
        )}

        {widgetsOpen && (
          <article className="case" key="widgets" ref={caseRef}>
            <WidgetsPage />
          </article>
        )}
      </main>
    </div>
  );
}