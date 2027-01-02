export const CSS = `
:root {
  --bg-page: #f5f5f5;
  --edge: clamp(16px, 2.1vw, 24px);
  --slide-w: 46.9vw;
  --slide-start: 26.55vw;
  --accent: #1f883d; /* "Shipped" */
}

*, *::before, *::after { box-sizing: border-box; }

html, body { width: 100%; max-width: none; background: var(--bg-page); }
html { scrollbar-gutter: stable; }
body { overflow-x: hidden; color: var(--color-black-100); }

.page { min-height: 100vh; min-height: 100dvh; background: var(--bg-page); caret-color: transparent; }
.page :is(input, textarea, [contenteditable="true"]) { caret-color: auto; }
.page :where(h1, h3) { font: inherit; margin: 0; }
.page button {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  text-align: left;
  cursor: pointer;
  color: var(--color-black-40);
}
.page button * { color: inherit; }

/* HEADER */
.header {
  position: fixed;
  z-index: 3;
  inset: 0 0 auto;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: var(--edge);
}
.header .header__home { width: 15px; height: 15px; background: #4285F4; }
.header nav { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.header nav a, .header nav a * { text-decoration: none; color: var(--color-black-40); }
.header nav a:hover *, .header nav a[aria-current="page"] * { color: var(--color-black-100); }

/* HOME: SLIDER */
.home { min-height: 100vh; min-height: 100dvh; padding-bottom: 96px; overflow-x: clip; }
.stage-row {
  height: calc(46.16vh - 21px); /* puts the headline on the middle line */
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent 2%, #000 11%, #000 89%, transparent 98%);
}
.track {
  display: flex;
  height: 100%;
  margin-left: calc((100% - var(--slide-w)) / 2);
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
.slide[data-active="true"] { opacity: 1; }
.slide--cover { display: block; background: #d9d9d9; }
.slide img { display: block; width: 100%; height: 100%; object-fit: cover; }
.slide--intro { cursor: default; } /* empty, but keeps covers in place */
.page[data-expanded="true"] .slide:not([data-active="true"]) { opacity: 0; visibility: hidden; }
.content {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: var(--slide-w);
  margin: 0 auto;
  padding-top: 3.84vh;
}

/* BRIEF */
.brief { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); scroll-margin-top: 56px; }
.brief__intro { display: flex; flex-direction: column; align-items: flex-start; margin-right: 32px }
.brief__title { overflow-wrap: break-word; }
.brief__details { display: flex; flex-direction: column; gap: 32px; padding-left: 32px; }
.brief__summary { margin: 0; }
.brief__meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 0; }
.brief__meta dd { margin: 0; white-space: pre-line; }
.brief__meta dt * { color: var(--color-black-100); }
.brief__summary, .brief__summary *, .brief__meta dd, .brief__meta dd * { color: var(--color-black-60); }
.brief__meta dd.brief__live * { color: var(--accent); }

@media (min-width: 800px) {
  .brief__meta > div { padding: 0 32px 12px 0; }
}
@media (min-width: 801px) and (max-width: 1099px) {
  .brief { grid-template-columns: minmax(0, 1fr); row-gap: 24px; }
  .brief__details { padding-left: 0; }
}
@media (min-width: 1100px) {
  .brief { row-gap: 32px; }
  .brief__details { display: contents; }
  .brief__summary { grid-column: 2; }
  .brief__meta { grid-column: 1 / -1; grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

/* LEFT NAV */
.side-nav {
  position: fixed;
  z-index: 2;
  left: var(--edge);
  top: 50vh;
  transform: translateY(calc(var(--shift) * -1));
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.side-nav ul { list-style: none; margin: 0; padding: 0; }
.side-nav li, .side-nav__intro { display: block; margin-bottom: 12px; }
.side-nav li { position: relative; }
.side-nav li:last-child { margin-bottom: 0; }
.side-nav__item { display: flex; flex-direction: column; align-items: flex-start; }
.side-nav__title { display: flex; }
.page .side-nav button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.page .side-nav button:hover,
.page .side-nav button[aria-current="true"] { color: var(--color-black-100); }

.side-nav li:not([data-highlight="true"]) button:not([aria-current="true"]) .side-nav__title,
.side-nav li:not([data-highlight="true"]) button:not([aria-current="true"]) .side-nav__title * { font-size: 14px !important; }

/* fixed row height: titles keep their place when the size changes */
.page .side-nav .side-nav__intro,
.page .side-nav .side-nav__item > button { height: 32px; }
.page .side-nav .side-nav__intro { display: flex; width: max-content; }

/* SUBSECTIONS */
.side-nav ul ul {
  --row: 22px;
  position: absolute;
  left: calc(100% + 24px);
  top: 50%;
  white-space: nowrap;
  transform: translateY(calc((var(--sub) + 0.5) * var(--row) * -1));
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.side-nav ul ul li { display: flex; align-items: center; height: var(--row); margin: 0; }
.page .side-nav ul ul button:not([aria-current="true"]):hover { color: var(--color-black-60); }
.side-nav ul ul button, .side-nav ul ul button * { font-size: 13px !important; }
.side-nav ul ul button[aria-current="true"],
.side-nav ul ul button[aria-current="true"] * { font-size: 15px !important; }

@media (min-width: 801px) {
  .page[data-expanded="true"] { --slide-w: min(46.9vw, calc(100vw - 480px)); }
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
.links a { text-decoration: none; }
.page .links a * { color: var(--color-black-60); }
.page .links a:hover * { color: var(--color-black-100); }

/* CASE / WIDGETS */
.case { min-width: 0; display: flex; flex-direction: column; gap: 32px; }
.case__section { display: flex; flex-direction: column; gap: 8px; }
.case__img { display: block; width: 100%; height: auto; }
.case, [data-section] { scroll-margin-top: 24px; }
.site-main--widgets { width: var(--slide-w); margin-left: var(--slide-start); padding: 9.66vh 0 96px; }

/* MOBILE */
@media (max-width: 800px) {
  :root { --slide-w: 84vw; --slide-start: 8vw; }
  .header { background: var(--bg-page); }
  .header nav { flex-direction: row; gap: 16px; }
  .page .side-nav { display: none; }
  .mobile { display: flex; flex-direction: column; gap: 72px; padding: 72px var(--edge) 48px; }
  .mobile--case { gap: 24px; }
  .mobile__case { display: flex; flex-direction: column; gap: 16px; scroll-margin-top: 64px; }
  .mobile__link { display: flex; flex-direction: column; gap: 16px; color: inherit; text-decoration: none; }
  .mobile__label { margin-bottom: -8px; }
  .mobile__cover { display: block; position: relative; width: 100%; aspect-ratio: 16 / 10; background: #d9d9d9; }
  .mobile__cover img { display: block; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .mobile .brief__title * { font-size: 1.25rem; }
  .brief { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .brief__intro { gap: 4px; }
  .brief__details { padding: 0; gap: 16px; }
  .brief__meta { gap: 12px 16px; }
  .case, [data-section] { scroll-margin-top: 72px; }
  .links { position: static; padding: 0 var(--edge) var(--edge); }
}

/* INTRO */
.intro-experience { display: block; margin-top: 8px; }
.page .intro-experience,
.page .intro-experience * { color: var(--color-black-40); }
.page .intro-experience .intro-tag {
  color: var(--color-black-100);
  text-decoration: underline dotted 1px;
  text-underline-offset: 3px;
  transition: color 0.2s ease;
}
.page .intro-experience .intro-tag:is(:hover, :focus-visible) { color: #4285F4; text-decoration-style: solid;}
.page .intro-experience .intro-tag { margin-left:3px ; margin-right:1px ; }

/* nav item of the hovered word */
.page .side-nav li[data-highlight="true"] button,
.page .side-nav li[data-highlight="true"] button * { color: #4285F4; }

/* OPENING ANIMATION */
.intro-am, .intro-title { display: block; transform-origin: left center; }
@media (min-width: 801px) {
  .intro-am, .intro-title { width: max-content; white-space: nowrap; }
}
.page:not([data-intro="done"]) { pointer-events: none; }
.page[data-intro="pending"] :is(.intro-am, .intro-title) { opacity: 0; }
.page:not([data-intro="done"]) :is(.header, .links, .stage-row, .side-nav > ul, .intro-experience) { opacity: 0; }
.page:not([data-intro="done"]) .side-nav { transition: none; }

@media (prefers-reduced-motion: reduce) {
  .track, .slide, .side-nav, .side-nav ul ul { transition: none; }
}
`;