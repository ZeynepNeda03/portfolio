"use client";

import React, { useEffect, useRef, useState } from "react";
import Typography from "@/app/ui/styles/Typography";

type Mode = "default" | "project" | "compress" | "button" | "text";
type CursorState = { mode: Mode; height?: number; centerY?: number };

// Text bar width, relative to the hovered font size
const BAR_WIDTH = 0.1;

const CSS = `
html.has-custom-cursor,
html.has-custom-cursor * {
  cursor: none !important;
}

::selection {
  background: #000000;
  color: #FFFFFF !important;
}

::-moz-selection {
  background: #000000;
  color: #FFFFFF !important;
}

.cur {
  --text-h: 20px;
  --text-w: 2px;
  --a: 4px;   /* triangle: top/left reach */
  --b: 8px;   /* triangle: point reach */
  position: fixed;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  pointer-events: none;
  z-index: 9999;
  opacity: 0;
  will-change: transform;
  transition: opacity .1s linear;
}

.cur[data-visible="true"] {
  opacity: 1;
}

/*
  400x400 box centered on the pointer (pointer = 200px 200px inside it),
  big enough for the bar on large headings.
  The shape is a 4-point polygon, so every state can morph into the others.
  Points: [top-left, top-right, bottom-right, bottom-left]
*/
.cur__shape {
  position: absolute;
  left: -200px;
  top: -200px;
  width: 400px;
  height: 400px;
  background: var(--color-black-100, #383838);
  transform-origin: 200px 200px;
  --r: 0deg;
  transform: rotate(var(--r));

  /* DEFAULT: right triangle. Resized with --a / --b, never with scale */
  clip-path: polygon(
    calc(200px - var(--a)) calc(200px - var(--a)),
    calc(200px + var(--b)) calc(200px - var(--a)),
    calc(200px - var(--a)) calc(200px + var(--b)),
    calc(200px - var(--a)) calc(200px + var(--b))
  );

  transition:
    transform .4s cubic-bezier(.16, 1, .3, 1),
    clip-path .2s cubic-bezier(.16, 1, .3, 1);
}

/* PROJECT: down-pointing triangle */
.cur[data-mode="project"] .cur__shape {
  --r: -135deg;
}

/* COMPRESS: up-pointing triangle */
.cur[data-mode="compress"] .cur__shape {
  --r: 45deg;
}

/* TEXT: bar matching the hovered text size */
.cur[data-mode="text"] .cur__shape {
  clip-path: polygon(
    calc(200px - var(--text-w) / 2) calc(200px - var(--text-h) / 2),
    calc(200px + var(--text-w) / 2) calc(200px - var(--text-h) / 2),
    calc(200px + var(--text-w) / 2) calc(200px + var(--text-h) / 2),
    calc(200px - var(--text-w) / 2) calc(200px + var(--text-h) / 2)
  );
}

/* LABEL */

.cur__label {
  position: absolute;
  left: 7px;
  top: 0;
  white-space: nowrap;
  color: var(--color-black-100, #383838);

  opacity: 0;
  transform: translate(-10px, -50%);
  clip-path: inset(-2px 100% -2px -2px);

  transition:
    opacity .15s ease,
    transform .2s cubic-bezier(.4, 0, 1, 1),
    clip-path .2s cubic-bezier(.4, 0, 1, 1);
}

.cur[data-mode="project"] .cur__label,
.cur[data-mode="compress"] .cur__label {
  opacity: 1;
  transform: translate(0, -50%);
  clip-path: inset(-2px -2px -2px -2px);

  transition:
    opacity .3s ease .1s,
    transform .45s cubic-bezier(.16, 1, .3, 1) .1s,
    clip-path .45s cubic-bezier(.16, 1, .3, 1) .1s;
}

.cur__text {
  display: none;
}

.cur[data-mode="project"] .cur__text--project,
.cur[data-mode="compress"] .cur__text--compress {
  display: inline;
}

/* both triangles are wide: room for the gap, text level with the triangle */
.cur[data-mode="project"] .cur__label {
  left: 17px;
  top: 1px;
}

.cur[data-mode="compress"] .cur__label {
  left: 17px;
  top: -1px;
}

/* CLICK AND LINK SIZES (order matters) */

.cur[data-clicking="true"] {
  --a: 3.4px;
  --b: 6.8px;
}

.cur[data-mode="button"] {
  --a: 3px;
  --b: 6px;
}

.cur[data-clicking="true"][data-mode="button"] {
  --a: 2.6px;
  --b: 5.2px;
}

@media (prefers-reduced-motion: reduce) {
  .cur,
  .cur__shape,
  .cur__label {
    transition: none !important;
  }
}
`;

const TEXT_INPUT =
  "input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']):not([type='range']):not([type='color']):not([type='file']), textarea, [contenteditable=''], [contenteditable='true']";

let sharedRange: Range | null = null;
let sharedCtx: CanvasRenderingContext2D | null = null;

// Line box under the pointer, only when it is actually over rendered text
function textRectAt(x: number, y: number, el: Element): DOMRect | null {
  if (!sharedRange) sharedRange = document.createRange();
  const range = sharedRange;
  const pad = 2;

  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    if (!node.textContent || !node.textContent.trim()) continue;

    range.selectNodeContents(node);
    const rects = range.getClientRects();

    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (
        x >= r.left - pad &&
        x <= r.right + pad &&
        y >= r.top - pad &&
        y <= r.bottom + pad
      ) {
        return r;
      }
    }
  }

  return null;
}

// Height and vertical center of the visible letters (ascender to descender)
function measureText(style: CSSStyleDeclaration, line: DOMRect) {
  const size = parseFloat(style.fontSize);

  if (!sharedCtx) {
    sharedCtx = document.createElement("canvas").getContext("2d");
  }
  if (!sharedCtx) {
    return { height: size, centerY: line.top + line.height / 2 };
  }

  sharedCtx.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
  const m = sharedCtx.measureText("Hdlgp");

  const baseline =
    line.top +
    (line.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 +
    m.fontBoundingBoxAscent;

  return {
    height: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
    centerY:
      baseline +
      (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2,
  };
}

function stateFromElement(
  el: Element | null,
  x: number,
  y: number
): CursorState {
  if (!el) return { mode: "default" };

  if (el.closest('[data-cursor="project"]')) return { mode: "project" };

  // Links and buttons inside an open case study keep their own cursor
  const control = el.closest("a, button, [role='button'], [data-cursor='button']");
  const compress = el.closest('[data-cursor="compress"]');

  // the banner is itself a link, so it carries data-cursor="compress" directly
  if (control && control !== compress) return { mode: "button" };
  if (compress && !el.closest(`${TEXT_INPUT}, video[controls]`)) return { mode: "compress" };

  // Inputs have no text nodes to measure: use the font size, follow the pointer
  if (el.closest(TEXT_INPUT)) {
    return {
      mode: "text",
      height: parseFloat(window.getComputedStyle(el).fontSize),
    };
  }

  const line = textRectAt(x, y, el);

  if (line) {
    return {
      mode: "text",
      ...measureText(window.getComputedStyle(el), line),
    };
  }

  return { mode: "default" };
}

export default function Cursor({
  label = "Extend Case",
  compressLabel = "Compress Project",
}: {
  label?: string;
  compressLabel?: string;
}) {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 768px)"
    );

    const update = () => setEnabled(mq.matches);

    update();
    mq.addEventListener("change", update);

    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    document.documentElement.classList.add("has-custom-cursor");

    let tx = -100;
    let ty = -100;
    let x = -100;
    let y = -100;

    let first = true;
    let raf = 0;
    let last = 0;
    let currentMode: Mode = "default";
    let currentHeight = 0;

    const frame = (now: number) => {
      raf = 0;

      const dt = last ? Math.min(now - last, 64) : 16;
      last = now;

      const k = reduced ? 1 : 1 - Math.exp(-dt / 18);

      x += (tx - x) * k;
      y += (ty - y) * k;

      const done = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1;

      if (done) {
        x = tx;
        y = ty;
      }

      root.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      if (!done) {
        raf = requestAnimationFrame(frame);
      } else {
        last = 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    let px = -100;
    let py = -100;
    let timer = 0;

    const apply = () => {
      const { mode, height, centerY } = stateFromElement(
        document.elementFromPoint(px, py),
        px,
        py
      );

      tx = px;
      // Over text, lock the bar to the line so it covers the letters exactly
      ty = centerY ?? py;

      if (first) {
        x = tx;
        y = ty;
        first = false;
      }

      root.dataset.visible = "true";

      // Height can change while the mode stays "text" (heading -> paragraph)
      if (height && height !== currentHeight) {
        currentHeight = height;
        root.style.setProperty("--text-h", `${Math.min(height, 400)}px`);
        root.style.setProperty("--text-w", `${height * BAR_WIDTH}px`);
      }

      if (mode !== currentMode) {
        currentMode = mode;
        root.dataset.mode = mode;
      }

      schedule();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;

      px = e.clientX;
      py = e.clientY;
      apply();
    };

    // the page can change under a still pointer (scroll, open, compress)
    const refresh = () => {
      if (!first) apply();
    };

    const onDown = () => {
      root.dataset.clicking = "true";
    };

    const onUp = () => {
      root.dataset.clicking = "false";
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 100);
    };

    const onLeave = () => {
      root.dataset.visible = "false";
    };

    const onEnter = () => {
      root.dataset.visible = "true";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("transitionend", refresh); // sliding covers
    const observer = new MutationObserver(refresh); // next case study, open, close
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-cursor"],
    });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("transitionend", refresh);
      observer.disconnect();
      window.clearTimeout(timer);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);

      if (raf) cancelAnimationFrame(raf);

      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <style>{CSS}</style>

      <div
        ref={rootRef}
        className="cur"
        data-mode="default"
        data-visible="false"
        data-clicking="false"
        aria-hidden="true"
      >
        <div className="cur__shape" />

        <Typography variant="text" className="cur__label">
          <span className="cur__text cur__text--project">{label}</span>
          <span className="cur__text cur__text--compress">{compressLabel}</span>
        </Typography>
      </div>
    </>
  );
}