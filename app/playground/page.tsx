"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Drip = {
    x: number;
    y: number;
    r: number;
    age: number;
    delay: number;
    speed: number;
    pause: number;
    len: number;
    maxLen: number;
    phase: number;
    done: boolean;
};

type Bead = { x: number; y: number; r: number; born: number };

const FOG_BLUR = 5; // px of blur through fogged glass (was 11)
const MAX_DRIPS = 90;
const MAX_BEADS = 280;
const BEAD_LIFE = 30000; // ms before a leftover bead evaporates
const BRUSH = 12; // core brush width
const SOFT = 7; // extra feathered edge around the wipe
const REFOG_MS = 450;
const REFOG_ALPHA = 0.025;

const BASE = 400; // logical design space; everything is drawn in 400-unit coords and scaled up

// Fills the viewport height (minus the page header) and centers itself.
// Pass `size` to force a fixed square size instead.
export default function SteamyGlass({ size: fixed, topOffset = 83 }: { size?: number; topOffset?: number }) {
    const size = BASE;
    const [fit, setFit] = useState(1000);
    useEffect(() => {
        let t: ReturnType<typeof setTimeout>;
        const measure = () => setFit(Math.max(360, Math.min(window.innerHeight - topOffset, window.innerWidth)));
        measure();
        const onResize = () => {
            clearTimeout(t);
            t = setTimeout(measure, 150);
        };
        window.addEventListener("resize", onResize);
        return () => {
            clearTimeout(t);
            window.removeEventListener("resize", onResize);
        };
    }, [topOffset]);
    const px = fixed ?? fit;
    const u = Math.max(52, Math.round(px * 0.075)); // button height, scales with the widget
    const ps = useRef(1); // device pixels per logical unit
    const sceneRef = useRef<HTMLCanvasElement>(null);
    const fogRef = useRef<HTMLCanvasElement>(null);
    const dropRef = useRef<HTMLCanvasElement>(null);
    const fogSrc = useRef<HTMLCanvasElement | null>(null);
    const drips = useRef<Drip[]>([]);
    const beads = useRef<Bead[]>([]);
    const raf = useRef<number | null>(null);
    const last = useRef<{ x: number; y: number } | null>(null);
    const dist = useRef(0);
    const dpr = useRef(1);
    const [copied, setCopied] = useState(false);

    const share = async () => {
        const data = { title: document.title, text: "Wipe the steamy glass ✨", url: window.location.href };
        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(data.url);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
            }
        } catch {
            /* user cancelled */
        }
    };

    const paintScene = useCallback(
        (ctx: CanvasRenderingContext2D) => {
            const s = size;
            const g = ctx.createLinearGradient(0, 0, 0, s);
            g.addColorStop(0, "#0a2470");
            g.addColorStop(0.3, "#2b4f9e");
            g.addColorStop(0.5, "#5a78ad");
            g.addColorStop(0.7, "#2a4a3a");
            g.addColorStop(1, "#0b1a11");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, s, s);

            const rand = (() => {
                let a = 7;
                return () => ((a = (a * 16807) % 2147483647) / 2147483647);
            })();
            for (let i = 0; i < 26; i++) {
                const x = rand() * s;
                const y = rand() * s;
                const r = 6 + rand() * 20;
                const hue = [200, 45, 130, 20][Math.floor(rand() * 4)];
                const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
                rg.addColorStop(0, `hsla(${hue},90%,75%,.55)`);
                rg.addColorStop(0.8, `hsla(${hue},90%,65%,.25)`);
                rg.addColorStop(1, `hsla(${hue},90%,60%,0)`);
                ctx.fillStyle = rg;
                ctx.fillRect(x - r, y - r, r * 2, r * 2);
            }
            ctx.fillStyle = "rgba(10,25,20,.55)";
            ctx.beginPath();
            ctx.moveTo(0, s);
            for (let x = 0; x <= s; x += 14) ctx.lineTo(x, s * 0.78 + Math.sin(x * 0.05) * 14 + rand() * 18);
            ctx.lineTo(s, s);
            ctx.fill();
        },
        [size]
    );

    const buildFog = useCallback(() => {
        const scene = sceneRef.current!;
        const d = ps.current;
        const w = scene.width;
        const h = scene.height;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d")!;

        ctx.filter = `blur(${FOG_BLUR * d}px)`;
        ctx.drawImage(scene, -18 * d, -18 * d, w + 36 * d, h + 36 * d);
        ctx.filter = "none";

        // base haze, denser toward the bottom
        const hz = ctx.createLinearGradient(0, 0, 0, h);
        hz.addColorStop(0, "rgba(205,220,242,.36)");
        hz.addColorStop(1, "rgba(200,218,235,.48)");
        ctx.fillStyle = hz;
        ctx.fillRect(0, 0, w, h);

        // uneven condensation: large soft light/dark patches
        for (let i = 0; i < 16; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const r = (40 + Math.random() * 110) * d;
            const light = Math.random() > 0.45;
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, light ? "rgba(235,245,255,.14)" : "rgba(120,140,170,.10)");
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }

        // fine grain
        const n = document.createElement("canvas");
        n.width = n.height = 128;
        const nctx = n.getContext("2d")!;
        const img = nctx.createImageData(128, 128);
        for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.random() * 255;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 38;
        }
        nctx.putImageData(img, 0, 0);
        ctx.fillStyle = ctx.createPattern(n, "repeat")!;
        ctx.fillRect(0, 0, w, h);

        // micro beads + slightly bigger lens-like beads
        ctx.save();
        ctx.scale(d, d);
        for (let i = 0; i < size * 3; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = 0.35 + Math.random() * 0.8;
            ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.2})`;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
        for (let i = 0; i < 90; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const r = 1 + Math.random() * 1.7;
            const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
            g.addColorStop(0, "rgba(255,255,255,.6)");
            g.addColorStop(0.6, "rgba(220,235,250,.2)");
            g.addColorStop(1, "rgba(70,100,135,.28)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        fogSrc.current = c;
    }, [size]);

    // A water droplet on clear glass: refracts (inverts + magnifies) the sharp scene behind it.
    const drawDrop = useCallback((dc: CanvasRenderingContext2D, x: number, y: number, r: number, stretch: number, alpha: number) => {
        const scene = sceneRef.current!;
        const d = ps.current;
        const rx = r * 0.88;
        const ry = r * stretch;
        const path = () => {
            dc.beginPath();
            dc.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        };

        dc.save();
        dc.globalAlpha = alpha;

        // soft contact shadow (light falls from top-left)
        dc.fillStyle = "rgba(0,0,0,.20)";
        dc.beginPath();
        dc.ellipse(x + r * 0.3, y + ry * 0.4, rx * 1.05, ry * 1.0, 0, 0, Math.PI * 2);
        dc.fill();

        // refracted image: flipped both ways, magnified
        dc.save();
        path();
        dc.clip();
        dc.translate(x, y);
        dc.scale(-1, -1);
        const k = Math.max(r, 1.5) * 3.4;
        dc.drawImage(scene, (x - k) * d, (y - k) * d, k * 2 * d, k * 2 * d, -rx, -ry, rx * 2, ry * 2);
        dc.restore();

        // slight tint so it reads as water, not a hole
        dc.fillStyle = "rgba(190,215,240,.10)";
        path();
        dc.fill();

        // dark refractive rim
        const rim = dc.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
        rim.addColorStop(0, "rgba(255,255,255,0)");
        rim.addColorStop(0.62, "rgba(255,255,255,0)");
        rim.addColorStop(0.88, "rgba(10,25,45,.32)");
        rim.addColorStop(1, "rgba(5,15,30,.7)");
        dc.fillStyle = rim;
        path();
        dc.fill();

        // caustic: light gathers on the lower inside (opposite the light)
        const cg = dc.createRadialGradient(x + rx * 0.1, y + ry * 0.6, 0, x + rx * 0.1, y + ry * 0.6, ry * 0.75);
        cg.addColorStop(0, "rgba(255,255,255,.34)");
        cg.addColorStop(1, "rgba(255,255,255,0)");
        dc.fillStyle = cg;
        path();
        dc.fill();

        // specular highlights
        dc.fillStyle = "rgba(255,255,255,.92)";
        dc.beginPath();
        dc.ellipse(x - rx * 0.38, y - ry * 0.42, Math.max(0.5, rx * 0.22), Math.max(0.5, ry * 0.16), -0.5, 0, Math.PI * 2);
        dc.fill();
        if (r > 1.6) {
            dc.fillStyle = "rgba(255,255,255,.4)";
            dc.beginPath();
            dc.arc(x + rx * 0.4, y + ry * 0.45, Math.max(0.35, r * 0.09), 0, Math.PI * 2);
            dc.fill();
        }
        dc.restore();
    }, []);

    const render = useCallback(() => {
        const dc = dropRef.current?.getContext("2d");
        if (!dc) return;
        dc.clearRect(0, 0, size, size);
        const now = performance.now();
        beads.current = beads.current.filter((b) => now - b.born < BEAD_LIFE);
        beads.current.forEach((b) => {
            const life = 1 - (now - b.born) / BEAD_LIFE;
            drawDrop(dc, b.x, b.y, b.r, 1, Math.min(1, life * 2.2));
        });
        drips.current.forEach((p) => {
            const stretch = p.age < p.delay || p.pause > 0 || p.done ? 1.0 : 1 + Math.min(p.speed, 2) * 0.16;
            drawDrop(dc, p.x, p.y, p.r, stretch, 1);
        });
    }, [size, drawDrop]);

    const fog = useCallback(() => {
        const canvas = fogRef.current;
        if (!canvas || !fogSrc.current) return;
        const ctx = canvas.getContext("2d")!;
        const d = ps.current;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(fogSrc.current, 0, 0);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        drips.current = [];
        beads.current = [];
        const dc = dropRef.current?.getContext("2d");
        if (dc) dc.clearRect(0, 0, size, size);
    }, [size]);

    useEffect(() => {
        const d = Math.min(window.devicePixelRatio || 1, 2);
        dpr.current = d;
        const s = (d * px) / BASE;
        ps.current = s;
        [sceneRef, fogRef, dropRef].forEach((r) => {
            const c = r.current!;
            c.width = Math.round(px * d);
            c.height = Math.round(px * d);
            c.getContext("2d")!.setTransform(s, 0, 0, s, 0, 0);
        });
        paintScene(sceneRef.current!.getContext("2d")!);
        buildFog();
        fog();

        // condensation creeps back; leftover beads evaporate
        const id = setInterval(() => {
            const canvas = fogRef.current;
            if (!canvas || !fogSrc.current) return;
            const ctx = canvas.getContext("2d")!;
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalCompositeOperation = "source-over";
            ctx.globalAlpha = REFOG_ALPHA;
            ctx.drawImage(fogSrc.current, 0, 0);
            ctx.restore();
            if (raf.current == null && beads.current.length) render();
        }, REFOG_MS);

        return () => {
            clearInterval(id);
            if (raf.current) cancelAnimationFrame(raf.current);
        };
    }, [size, px, paintScene, buildFog, fog, render]);

    const addBead = (x: number, y: number, r: number) => {
        if (beads.current.length >= MAX_BEADS) beads.current.shift();
        beads.current.push({ x, y, r, born: performance.now() });
    };

    // soft feathered edge first, crisp core on top
    const clearLine = (ctx: CanvasRenderingContext2D, a: { x: number; y: number }, b: { x: number; y: number }, w: number, soft: number) => {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        if (soft > 0) {
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = w + soft;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    };

    const tick = useCallback(() => {
        const fc = fogRef.current!.getContext("2d")!;
        let active = false;

        drips.current.forEach((p) => {
            p.age++;
            if (p.age < p.delay) {
                p.r = Math.min(p.r + 0.035, 4.2);
                active = true;
            } else if (!p.done) {
                active = true;
                if (p.pause > 0) {
                    p.pause--;
                } else {
                    p.speed = Math.min(p.speed + 0.04, 2.1);
                    if (Math.random() < 0.012) {
                        p.pause = 6 + Math.floor(Math.random() * 28);
                        p.speed *= 0.3;
                    }
                    const ny = p.y + p.speed;
                    p.phase += 0.09;
                    const nx = p.x + Math.sin(p.phase) * 0.13 + (Math.random() - 0.5) * 0.12;
                    const w = Math.max(2.2, p.r * 1.25);

                    clearLine(fc, { x: p.x, y: p.y }, { x: nx, y: ny }, w, 2.5);

                    // runs leave tiny satellite beads behind
                    if (p.speed > 0.7 && Math.random() < 0.035) {
                        const side = Math.random() < 0.5 ? -1 : 1;
                        addBead(p.x + side * (w * 0.5 + 0.8 + Math.random() * 1.5), p.y - 2, 0.5 + Math.random() * 0.8);
                    }

                    p.len += ny - p.y;
                    p.x = nx;
                    p.y = ny;
                    p.r = Math.max(1.6, p.r - 0.0025);
                    if (p.len > p.maxLen || p.y > size) {
                        p.done = true;
                        p.r *= 0.8;
                    }
                }
            }
        });

        render();
        raf.current = active ? requestAnimationFrame(tick) : null;
    }, [size, render]);

    const kick = () => {
        if (raf.current == null) raf.current = requestAnimationFrame(tick);
    };

    const spawn = (x: number, y: number) => {
        if (drips.current.length >= MAX_DRIPS) drips.current.shift();
        drips.current.push({
            x,
            y,
            r: 1.8 + Math.random() * 1.2,
            age: 0,
            delay: 30 + Math.random() * 170,
            speed: 0.1,
            pause: 0,
            len: 0,
            maxLen: 30 + Math.random() * 190,
            phase: Math.random() * 6,
            done: false,
        });
        kick();
    };

    const pos = (e: React.PointerEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        return { x: ((e.clientX - rect.left) / rect.width) * size, y: ((e.clientY - rect.top) / rect.height) * size };
    };

    const wipe = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        clearLine(fogRef.current!.getContext("2d")!, a, b, BRUSH, SOFT);

        // water pushed to the edges of a finger wipe forms beads
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (len > 1.5 && Math.random() < 0.22) {
            const nx = -dy / len;
            const ny = dx / len;
            const side = Math.random() < 0.5 ? -1 : 1;
            const off = BRUSH / 2 + 1.5 + Math.random() * 3.5;
            addBead(b.x + nx * off * side, b.y + ny * off * side, 0.6 + Math.random() * 1.3);
            if (raf.current == null) render();
        }
    };

    const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = pos(e);
        last.current = p;
        dist.current = 0;
        wipe(p, { x: p.x + 0.01, y: p.y });
    };

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!last.current) return;
        const p = pos(e);
        wipe(last.current, p);
        dist.current += Math.hypot(p.x - last.current.x, p.y - last.current.y);
        if (dist.current > 30) {
            dist.current = 0;
            if (Math.random() < 0.3) spawn(p.x, p.y);
        }
        last.current = p;
    };

    const onUp = () => {
        if (last.current && Math.random() < 0.65) spawn(last.current.x, last.current.y);
        last.current = null;
    };

    const layer: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

    return (
        <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
            <div
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                style={{ position: "relative", width: px, height: px, background: "#000", overflow: "hidden", userSelect: "none", touchAction: "none", cursor: "crosshair", borderRadius: 40 }}
            >
                <canvas ref={sceneRef} style={layer} />
                <canvas ref={fogRef} style={layer} />
                <canvas ref={dropRef} style={{ ...layer, pointerEvents: "none" }} />
                <button
                    type="button"
                    aria-label={copied ? "Link copied" : "Share"}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={share}
                    style={{
                        position: "absolute",
                        top: Math.round(u * 0.3),
                        left: Math.round(u * 0.3),
                        display: "flex",
                        alignItems: "center",
                        gap: Math.round(u * 0.16),
                        height: u,
                        padding: `0 ${Math.round(u * 0.4)}px 0 ${Math.round(u * 0.32)}px`,
                        border: 0,
                        borderRadius: 999,
                        background: "#305CDE",
                        color: "#e9e9e9",
                        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif",
                        fontSize: Math.round(u * 0.36),
                        fontWeight: 600,
                        cursor: "pointer",
                    }}
                >
                    <svg width={Math.round(u * 0.42)} height={Math.round(u * 0.42)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 3v12" />
                        <path d="M8 7l4-4 4 4" />
                        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                    </svg>
                    {copied ? "Copied" : "Share"}
                </button>
                <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={fog}
                    style={{
                        position: "absolute",
                        top: Math.round(u * 0.3),
                        right: Math.round(u * 0.3),
                        height: u,
                        padding: `0 ${Math.round(u * 0.4)}px`,
                        border: 0,
                        borderRadius: 999,
                        background: "#305CDE",
                        color: "#e9e9e9",
                        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif",
                        fontSize: Math.round(u * 0.36),
                        fontWeight: 600,
                        cursor: "pointer",
                    }}
                >
                    Fog
                </button>
            </div>
        </div>
    );
}