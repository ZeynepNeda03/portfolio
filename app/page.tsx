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

const CSS = `
:root {
  --pad-y: 48px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body, #root {
  width: 100%;
  max-width: none;
}

html {
  scroll-behavior: smooth;
}

body {
  overflow-x: hidden;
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

/* ALL SIDEBAR TEXT = black-40 BY DEFAULT */
.intro,
.intro * {
  color: var(--color-black-40) !important;
  transition: color 0.15s ease;
}

.intro__links a {
  text-underline-offset: 4px;
}

.intro__links a:hover {
  color: var(--color-black-100) !important;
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
  text-decoration: none;
}

/* OPEN CASE (or active project when none is open) */
.selected-works__link:hover,
.selected-works__link:hover *,
.selected-works__link[aria-current="true"],
.selected-works__link[aria-current="true"] * {
  color: var(--color-black-100) !important;
}

/* CASE SECTIONS */
.selected-works__sub {
  list-style: none;
  display: flex;
  flex-direction: column;
  padding-left: 24px;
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
}

.selected-works__sublink:hover,
.selected-works__sublink:hover *,
.selected-works__sublink[aria-current="true"],
.selected-works__sublink[aria-current="true"] * {
  color: var(--color-black-100) !important;
}

/* ACTIVE TRIANGLE */
.selected-works__sublink::before {
  content: "";
  position: absolute;
  left: -20px;
  top: 50%;
  width: 12px;
  height: 12px;
  translate: 0 -50%;
  background: var(--color-black-100);
  clip-path: polygon(0 0, 100% 50%, 0 100%);
  opacity: 0;
  transition: opacity 0.15s ease;
}

.selected-works__sublink[aria-current="true"]::before {
  opacity: 1;
}

[data-section] {
  scroll-margin-top: var(--pad-y);
}

/* WORK */
.work {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.work-card {
  display: block;
  color: inherit;
  text-decoration: none;
  scroll-margin-top: var(--pad-y);
}

.work-card__image {
  width: 100%;
  aspect-ratio: 16 / 10;
  background: var(--color-black-20);
  overflow: hidden;
}

.work-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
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

/* CASE */
.work[hidden] {
  display: none;
}

.case {
  grid-column: 2 / 5;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.case__back {
  position: sticky;
  top: var(--pad-y);
  z-index: 2;
  align-self: flex-start;
  margin-bottom: -76px;
  translate: 16px 16px;
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid var(--color-black-100);
  border-radius: 22px;
  background: var(--color-background);
  cursor: pointer;
}

.case__back--above {
  margin-bottom: 0;
  translate: none;
}

.case__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

@media (max-width: 1020px) {
  .case {
    grid-column: 1;
  }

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
};

function Placeholder() {
  return ["Problem", "Process", "Result"].map((heading) => (
    <section
      key={heading}
      className="case__section"
      data-section={heading}
    >
      <h3>
        <Typography>{heading}</Typography>
      </h3>

      <p>
        <Typography>
          [Write the {heading.toLowerCase()} here]
        </Typography>
      </p>
    </section>
  ));
}

const caseFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get("case");
  return PROJECTS.some((p) => p.id === id) ? id : null;
};

const isPlainClick = (e: MouseEvent) =>
  !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export default function Page() {
  const [active, setActive] = useState(PROJECTS[0].id);
  const [openId, setOpenId] = useState<string | null>(null);
  const [sections, setSections] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState(0);

  const workRef = useRef<HTMLElement>(null);
  const caseRef = useRef<HTMLElement>(null);
  const listScroll = useRef(0);
  const pushed = useRef(false);
  const wasOpen = useRef(false);
  const scrollFrame = useRef<number | null>(null);

  const open = PROJECTS.find((p) => p.id === openId);

  const getSectionEls = () =>
    Array.from(
      caseRef.current?.querySelectorAll<HTMLElement>(
        "[data-section]"
      ) ?? []
    );

  /* URL / HISTORY */
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    setOpenId(caseFromUrl());

    const onPop = () => {
      const id = caseFromUrl();
      pushed.current = Boolean(id);
      setOpenId(id);
    };

    window.addEventListener("popstate", onPop);

    return () => {
      window.removeEventListener("popstate", onPop);
      window.history.scrollRestoration = "auto";
    };
  }, []);

  /* SCROLL POSITION */
  useLayoutEffect(() => {
    if (openId) {
      wasOpen.current = true;

      const top =
        window.innerWidth > 1020
          ? 0
          : (caseRef.current?.getBoundingClientRect().top ?? 0) +
            window.scrollY -
            24;

      window.scrollTo({
        top,
        behavior: "instant",
      });
    } else if (wasOpen.current) {
      wasOpen.current = false;

      window.scrollTo({
        top: listScroll.current,
        behavior: "instant",
      });
    }
  }, [openId]);

  /* GET CASE SECTIONS */
  useEffect(() => {
    if (!openId) {
      setSections([]);
      setActiveSection(0);
      return;
    }

    const raf = requestAnimationFrame(() => {
      const els = getSectionEls();

      setSections(
        els.map((el) => el.dataset.section ?? "")
      );

      setActiveSection(0);
    });

    return () => cancelAnimationFrame(raf);
  }, [openId]);

  /* TRACK ACTIVE SECTION */
  useEffect(() => {
    if (!openId || sections.length === 0) return;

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

      setActiveSection((prev) =>
        prev === currentIndex ? prev : currentIndex
      );
    };

    const handleScroll = () => {
      if (scrollFrame.current !== null) return;

      scrollFrame.current = requestAnimationFrame(() => {
        updateActiveSection();
        scrollFrame.current = null;
      });
    };

    updateActiveSection();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (scrollFrame.current !== null) {
        cancelAnimationFrame(scrollFrame.current);
        scrollFrame.current = null;
      }
    };
  }, [openId, sections]);

  /* NAVIGATE TO SECTION */
  const goToSection = (i: number) => {
    const target = getSectionEls()[i];

    if (!target) return;

    setActiveSection(i);

    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  /* OPEN CASE */
  const openCase = (e: MouseEvent, id: string) => {
    if (!isPlainClick(e)) return;

    e.preventDefault();

    if (openId) {
      window.history.replaceState(null, "", `?case=${id}`);
    } else {
      listScroll.current = window.scrollY;
      pushed.current = true;

      window.history.pushState(null, "", `?case=${id}`);
    }

    setActive(id);
    setOpenId(id);
  };

  /* CLOSE CASE */
  const closeCase = () => {
    if (pushed.current) {
      window.history.back();
    } else {
      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );

      setOpenId(null);
    }
  };

  /* ACTIVE PROJECT ON WORK LIST */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setActive(e.target.id);
          }
        });
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );

    PROJECTS.forEach((p) => {
      const el = document.getElementById(p.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="page">
      <style>{CSS}</style>

      <main className="site-main">
        <header className="intro">
          <div className="intro__top">
            <p data-cursor="text">
              <Typography>I am Neda,</Typography>
            </p>

            <h1 data-cursor="text">
              <Typography>
                a designer with an engineer’s mindset
              </Typography>
            </h1>

            <p className="intro__links">
              <Typography>
                See my{" "}
                <a
                  href="#work"
                  onClick={(e) => {
                    if (!openId) return;

                    e.preventDefault();
                    closeCase();
                  }}
                >
                  work
                </a>
                , play with my{" "}
                <Link href="/widgets">widgets</Link>, or read{" "}
                <Link href="/about">about me</Link>.
              </Typography>
            </p>

            <nav
              className="selected-works"
              aria-label="Selected works"
            >
              <ul className="selected-works__list">
                {PROJECTS.map((p) => (
                  <li key={p.id}>
                    <a
                      href={p.href}
                      onClick={(e) => openCase(e, p.id)}
                      className="selected-works__link"
                      aria-current={
                        (openId ?? active) === p.id
                          ? "true"
                          : undefined
                      }
                    >
                      <Typography>{p.title}</Typography>
                    </a>

                    {openId === p.id &&
                      sections.length > 0 && (
                        <ul className="selected-works__sub">
                          {sections.map((label, i) => (
                            <li key={label + i}>
                              <button
                                type="button"
                                className="selected-works__sublink"
                                aria-current={
                                  activeSection === i
                                    ? "true"
                                    : undefined
                                }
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
          </div>

          <p>
            <Typography>plan → design → build</Typography>
          </p>
        </header>

        {/* WORK LIST */}
        <section
          className="work"
          id="work"
          ref={workRef}
          hidden={Boolean(open)}
        >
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
                  <img
                    src={p.image}
                    alt=""
                    className="work-card__img"
                  />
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

        {/* OPEN CASE */}
        {open && (
          <article
            className="case"
            key={open.id}
            ref={caseRef}
          >
            {CASES[open.id] ?? (
              <>
                <div className="work-card__image">
                  {open.image && (
                    <img
                      src={open.image}
                      alt=""
                      className="work-card__img"
                    />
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
      </main>
    </div>
  );
}