'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

interface Note {
    id: number;
    text: string;
    accent: string;
    done: boolean;
}

interface NoteDustWidgetProps {
    initialNotes?: Omit<Note, 'done'>[];
    onToggle?: (id: number, done: boolean) => void;
}

const DESIGN_BOX = 180; 
const PAD = 16; 
const HEAD_H = 16; 
const HEAD_MB = 6; 
const GAP = 8;
const TOTAL_AVAILABLE_HEIGHT = DESIGN_BOX - (PAD * 2) - HEAD_H - HEAD_MB - (GAP * 3);
const ROW = Math.floor(TOTAL_AVAILABLE_HEIGHT / 4); 

const CHECK = 22; 
const RADIUS = 4; 
const FONT_SIZE = 15; 

const G = 160; 
const HOLD = 10;

const DEFAULT_NOTES: Omit<Note, 'done'>[] = [
    { id: 1, text: 'Reply to emails', accent: '#FFD900' },
    { id: 2, text: 'Design review', accent: '#06B6D4' },
    { id: 3, text: 'Buy groceries', accent: '#FF6800' },
    { id: 4, text: 'Call mom', accent: '#8B5CF6' },
    { id: 5, text: 'Book dentist', accent: '#03B000' },
    { id: 6, text: 'Update portfolio', accent: '#FF333A' },
    { id: 7, text: 'Water the plants', accent: '#06B6D4' }
];

const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const pack = (r: number, g: number, b: number) =>
    ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const unpack = (c: number): [number, number, number] => [c & 255, (c >> 8) & 255, (c >> 16) & 255];

const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

interface Particle {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    sr: number;
    sg: number;
    sb: number;
    delay: number;
    dur: number;
    arc: number;
    swirl: number;
    phase: number;
    x: number;
    y: number;
    c: number;
}
interface Reassembly {
    id: number;
    parts: Particle[];
    frame: number;
    end: number;
    revealed: boolean;
}

const NoteDustWidget: React.FC<NoteDustWidgetProps> = ({
    initialNotes = DEFAULT_NOTES,
    onToggle
}) => {
    const [notes, setNotes] = useState<Note[]>(() =>
        initialNotes.map((n) => ({ ...n, done: false }))
    );
    const [hidden, setHidden] = useState<Set<number>>(() => new Set());
    const [moreBelow, setMoreBelow] = useState(false);

    const rootRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const textRefs = useRef<Record<number, HTMLSpanElement | null>>({});

    const col = useRef(new Uint32Array(G * G));
    const ids = useRef(new Uint8Array(G * G));
    const wait = useRef(new Uint8Array(G * G));
    const imgRef = useRef<ImageData | null>(null);
    const buf32 = useRef<Uint32Array | null>(null);
    const raf = useRef(0);
    const tickN = useRef(0);
    const reasm = useRef<Reassembly[]>([]);

    const reveal = useCallback((id: number) => {
        setHidden((prev) => {
            if (!prev.has(id)) return prev;
            const next = new Set(prev);
            next.delete(id);
            return next;
        });
    }, []);

    const paint = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        if (!imgRef.current) {
            imgRef.current = ctx.createImageData(G, G);
            buf32.current = new Uint32Array(imgRef.current.data.buffer);
        }
        const buf = buf32.current!;
        buf.set(col.current);
        for (const r of reasm.current) {
            for (const p of r.parts) {
                const px = Math.round(p.x);
                const py = Math.round(p.y);
                if (px < 0 || px >= G || py < 0 || py >= G) continue;
                buf[py * G + px] = p.c;
            }
        }
        ctx.putImageData(imgRef.current, 0, 0);
    };

    const step = (): boolean => {
        const c = col.current;
        const idArr = ids.current;
        const w = wait.current;
        let moved = false;
        tickN.current++;

        const move = (a: number, b: number) => {
            c[b] = c[a];
            idArr[b] = idArr[a];
            c[a] = 0;
            idArr[a] = 0;
        };

        for (let y = G - 2; y >= 0; y--) {
            const ltr = (y + tickN.current) & 1;
            for (let k = 0; k < G; k++) {
                const x = ltr ? k : G - 1 - k;
                const i = y * G + x;
                if (!c[i]) continue;
                if (w[i] > 0) {
                    w[i]--;
                    moved = true;
                    continue;
                }
                const below = i + G;
                if (!c[below]) {
                    move(i, below);
                    moved = true;
                    continue;
                }
                const dir = Math.random() < 0.5 ? -1 : 1;
                for (const d of [dir, -dir]) {
                    const nx = x + d;
                    if (nx < 0 || nx >= G) continue;
                    if (!c[below + d] && !c[i + d]) {
                        move(i, below + d);
                        moved = true;
                        break;
                    }
                }
            }
        }
        return moved;
    };

    const updateParticles = (): boolean => {
        const list = reasm.current;
        if (!list.length) return false;
        for (const r of list) {
            r.frame++;
            for (const p of r.parts) {
                const t = Math.min(1, Math.max(0, (r.frame - p.delay) / p.dur));
                const e = easeInOutCubic(t);
                // Smoother converging arch during reassembly
                p.x = p.sx + (p.tx - p.sx) * e + Math.sin(t * Math.PI * 1.5 + p.phase) * p.swirl * (1 - t);
                p.y = p.sy + (p.ty - p.sy) * e - Math.sin(Math.PI * t) * (p.arc * 0.5);
                p.c = pack(
                    Math.round(p.sr + (255 - p.sr) * e),
                    Math.round(p.sg + (255 - p.sg) * e),
                    Math.round(p.sb + (255 - p.sb) * e)
                );
            }
            if (!r.revealed && r.frame >= r.end) {
                r.revealed = true;
                reveal(r.id);
            }
        }
        reasm.current = list.filter((r) => r.frame < r.end + HOLD);
        return reasm.current.length > 0;
    };

    const run = () => {
        if (raf.current) return;
        const loop = () => {
            let m = false;
            for (let s = 0; s < 2; s++) m = step() || m;
            m = updateParticles() || m;
            paint();
            raf.current = m ? requestAnimationFrame(loop) : 0;
        };
        raf.current = requestAnimationFrame(loop);
    };

    useEffect(() => {
        paint();
        return () => {
            if (raf.current) cancelAnimationFrame(raf.current);
            raf.current = 0;
        };
    }, []);

    const updateMore = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        setMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
    }, []);

    useEffect(() => {
        updateMore();
        const el = scrollRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const ro = new ResizeObserver(updateMore);
        ro.observe(el);
        return () => ro.disconnect();
    }, [notes.length, updateMore]);

    const onScroll = () => {
        updateMore();
        if (reasm.current.length) {
            reasm.current.forEach((r) => reveal(r.id));
            reasm.current = [];
            paint();
        }
    };

    const rasterText = (id: number): number[] => {
        const root = rootRef.current;
        const scroller = scrollRef.current;
        const el = textRefs.current[id];
        if (!root || !scroller || !el) return [];

        const rr = root.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        const sr = scroller.getBoundingClientRect();
        const scale = G / rr.width;

        const cl = Math.max(er.left, sr.left);
        const ct = Math.max(er.top, sr.top);
        const cr = Math.min(er.right, sr.right);
        const cb = Math.min(er.bottom, sr.bottom);
        if (cr <= cl || cb <= ct) return [];

        const off = document.createElement('canvas');
        off.width = G;
        off.height = G;
        const ctx = off.getContext('2d', { willReadFrequently: true });
        if (!ctx) return [];

        const cs = getComputedStyle(el);
        ctx.beginPath();
        ctx.rect((cl - rr.left) * scale, (ct - rr.top) * scale, (cr - cl) * scale, (cb - ct) * scale);
        ctx.clip();
        ctx.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * scale}px ${FONT_FAMILY}`;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(
            el.textContent ?? '',
            (er.left - rr.left) * scale,
            (er.top - rr.top + er.height / 2) * scale
        );

        const data = ctx.getImageData(0, 0, G, G).data;
        const out: number[] = [];
        for (let i = 0; i < G * G; i++) if (data[i * 4 + 3] >= 110) out.push(i);
        return out;
    };

    const spawn = (note: Note) => {
        const c = col.current;
        for (const i of rasterText(note.id)) {
            if (c[i]) continue;
            const x = i % G;
            c[i] = pack(255, 255, 255);
            ids.current[i] = note.id;
            wait.current[i] = Math.min(255, Math.floor((x / G) * 20 + Math.random() * 12));
        }
        paint();
        run();
    };

    const dropParticles = (id: number) => {
        const r = reasm.current.find((q) => q.id === id);
        if (!r) return false;
        for (const p of r.parts) {
            const px = Math.round(p.x);
            const py = Math.round(p.y);
            if (px < 0 || px >= G || py < 0 || py >= G) continue;
            const i = py * G + px;
            if (col.current[i]) continue;
            col.current[i] = p.c;
            ids.current[i] = id;
            wait.current[i] = 0;
        }
        reasm.current = reasm.current.filter((q) => q.id !== id);
        paint();
        run();
        return true;
    };

    const reassemble = (id: number) => {
        const c = col.current;
        const sources: { i: number; c: number }[] = [];
        for (let i = 0; i < c.length; i++) {
            if (ids.current[i] === id && c[i]) {
                sources.push({ i, c: c[i] });
                c[i] = 0;
                ids.current[i] = 0;
                wait.current[i] = 0;
            }
        }
        const targets = rasterText(id);

        if (!sources.length || !targets.length) {
            reveal(id);
            paint();
            run();
            return;
        }

        // Spatial nearest-neighbor matching for cleaner letter formation
        const unassignedTargets = new Set(targets);
        const matchedPairs: { sourceIdx: number; targetIdx: number; color: number }[] = [];

        for (const src of sources) {
            let bestTarget = -1;
            let bestDist = Infinity;
            const sx = src.i % G;
            const sy = Math.floor(src.i / G);

            for (const tgt of unassignedTargets) {
                const tx = tgt % G;
                const ty = Math.floor(tgt / G);
                const dist = (tx - sx) * (tx - sx) + (ty - sy) * (ty - sy);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestTarget = tgt;
                }
            }

            if (bestTarget !== -1) {
                unassignedTargets.delete(bestTarget);
                matchedPairs.push({ sourceIdx: src.i, targetIdx: bestTarget, color: src.c });
            }
        }

        // Handle any leftover unmatched targets/sources with direct cyclic mapping
        const n = Math.max(sources.length, targets.length);
        const parts: Particle[] = [];
        let end = 0;

        matchedPairs.forEach((pair, k) => {
            const sx = pair.sourceIdx % G;
            const sy = Math.floor(pair.sourceIdx / G);
            const tx = pair.targetIdx % G;
            const ty = Math.floor(pair.targetIdx / G);
            const [sr, sg, sb] = unpack(pair.color);
            const delay = Math.floor((tx / G) * 8 + Math.random() * 6);
            const dur = 22 + Math.floor(Math.random() * 10);
            end = Math.max(end, delay + dur);

            parts.push({
                sx,
                sy,
                tx,
                ty,
                sr,
                sg,
                sb,
                delay,
                dur,
                arc: 2 + Math.random() * 6,
                swirl: 0.5 + Math.random() * 1,
                phase: Math.random() * Math.PI * 2,
                x: sx,
                y: sy,
                c: pair.color
            });
        });

        reasm.current = reasm.current.filter((q) => q.id !== id);
        reasm.current.push({ id, parts, frame: 0, end, revealed: false });
        paint();
        run();
    };

    const toggle = (id: number) => {
        const note = notes.find((n) => n.id === id);
        if (!note) return;
        if (!note.done) {
            setHidden((prev) => new Set(prev).add(id));
            if (!dropParticles(id)) spawn(note);
        } else {
            reassemble(id);
        }
        setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, done: !n.done } : n)));
        onToggle?.(id, !note.done);
    };

    const doneCount = notes.filter((n) => n.done).length;

    return (
        <div
            ref={rootRef}
            style={{
                width: '100%',
                maxWidth: DESIGN_BOX,
                aspectRatio: '1 / 1',
                backgroundColor: '#161616',
                borderRadius: 24,
                position: 'relative',
                boxSizing: 'border-box',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
                contain: 'layout paint',
                fontFamily: FONT_FAMILY,
                display: 'flex',
                flexDirection: 'column',
                padding: PAD,
                WebkitTapHighlightColor: 'transparent',
                WebkitTextSizeAdjust: '100%',
                touchAction: 'manipulation'
            }}
        >
            <style>{`.nd-scroll::-webkit-scrollbar{display:none}`}</style>
            
            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexShrink: 0,
                    height: HEAD_H,
                    marginBottom: HEAD_MB,
                    color: '#8E8E93',
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    userSelect: 'none',
                    WebkitUserSelect: 'none'
                }}
            >
                <span>NOTES</span>
                <span style={{ fontFamily: 'monospace, "Courier New", sans-serif' }}>
                    {doneCount}/{notes.length}
                </span>
            </div>

            {/* Scrollable list container */}
            <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
                <div
                    ref={scrollRef}
                    className="nd-scroll"
                    onScroll={onScroll}
                    style={{
                        width: '100%',
                        height: '100%',
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        overscrollBehavior: 'contain',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        boxSizing: 'border-box',
                        scrollSnapType: 'y mandatory',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: GAP,
                        paddingBottom: 10
                    }}
                >
                    {notes.map((n) => (
                        <div
                            key={n.id}
                            role="checkbox"
                            aria-checked={n.done}
                            aria-label={n.text}
                            tabIndex={0}
                            onClick={() => toggle(n.id)}
                            onKeyDown={(e) => {
                                if (e.key === ' ' || e.key === 'Enter') {
                                    e.preventDefault();
                                    toggle(n.id);
                                }
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: GAP,
                                height: ROW,
                                flexShrink: 0,
                                cursor: 'pointer',
                                outline: 'none',
                                scrollSnapAlign: 'start'
                            }}
                        >
                            <div
                                style={{
                                    width: CHECK,
                                    height: CHECK,
                                    flexShrink: 0,
                                    borderRadius: RADIUS,
                                    boxSizing: 'border-box',
                                    border: `2px solid ${n.done ? n.accent : '#5A5A5E'}`,
                                    backgroundColor: n.done ? n.accent : 'transparent',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'background-color 0.2s ease, border-color 0.2s ease'
                                }}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    width="70%"
                                    height="70%"
                                    fill="none"
                                    stroke="#161616"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    style={{ opacity: n.done ? 1 : 0, transition: 'opacity 0.15s ease' }}
                                >
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </div>

                            <span
                                ref={(el) => {
                                    textRefs.current[n.id] = el;
                                }}
                                style={{
                                    display: 'inline-block',
                                    minWidth: 0,
                                    maxWidth: '100%',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    color: '#FFFFFF',
                                    fontSize: FONT_SIZE,
                                    fontWeight: 500,
                                    lineHeight: 1.4,
                                    userSelect: 'none',
                                    WebkitUserSelect: 'none',
                                    opacity: hidden.has(n.id) ? 0 : 1,
                                    transition: hidden.has(n.id) ? 'none' : 'opacity 0.2s ease'
                                }}
                            >
                                {n.text}
                            </span>
                        </div>
                    ))}
                </div>

                {/* "More below" gradient */}
                <div
                    aria-hidden="true"
                    style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: -1,
                        height: 12,
                        background: 'linear-gradient(to bottom, rgba(22,22,22,0), #161616 100%)',
                        pointerEvents: 'none',
                        opacity: moreBelow ? 1 : 0,
                        transition: 'opacity 0.2s ease',
                        zIndex: 1
                    }}
                />
            </div>

            {/* Pixel dust layer */}
            <canvas
                ref={canvasRef}
                width={G}
                height={G}
                aria-hidden="true"
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    imageRendering: 'pixelated',
                    pointerEvents: 'none',
                    zIndex: 2
                }}
            />
        </div>
    );
};

export default NoteDustWidget;