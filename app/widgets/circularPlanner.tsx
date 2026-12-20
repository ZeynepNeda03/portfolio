'use client';

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

type Ev = {
    id: string;
    title: string;
    color: string;
    s: number; // start hour (0-24, decimal)
    e: number; // end hour
    alarm?: string;
};

const C = 354;
const R_OUT = 320;
const R_IN = 240;
const R_LBL = R_OUT + 52; // hour labels sit OUTSIDE the ring
const PAD = 70; // extra viewBox room so outer labels + dot never clip
const BAR_EXTRA = 1; // bars are 2px wider than the gray track (1px each side)
const KNOB_R = 40; // red dot radius (64 x 64)
const R_KNOB = R_LBL; // dot center radius: same ring as the hour labels (outside the bars)
const BAR_RADIUS = 14; // bar corner radius (px in viewBox units)
const MIN_LEN = 0.25; // 15 min
const SNAP = 12; // 5 min steps

const INITIAL: Ev[] = [
    { id: "pink", title: "Morning Run", color: "#ff1f7a", s: 5.3, e: 6.3, alarm: "05:00" },
    { id: "yellow", title: "Deep Work", color: "#ffd400", s: 7.3, e: 10.9, alarm: "07:00" },
    { id: "cyan", title: "Design Re...", color: "#14b8e6", s: 11, e: 12.5, alarm: "13:00" },
    { id: "orange", title: "Lunch", color: "#ff7a00", s: 12.6, e: 13.4, alarm: "12:30" },
    { id: "green", title: "Call", color: "#18c418", s: 13.6, e: 14.2, alarm: "13:30" },
    { id: "blue", title: "Dev Sync", color: "#1a7bff", s: 14.8, e: 16.4, alarm: "14:30" },
    { id: "teal", title: "Gym", color: "#16c2b0", s: 19.75, e: 21.75, alarm: "19:30" },
];

const pt = (r: number, h: number): [number, number] => {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
    // round so server (Node) and client (browser) produce identical strings
    const round = (v: number) => Math.round(v * 100) / 100;
    return [round(C + r * Math.cos(a)), round(C + r * Math.sin(a))];
};

const fmt = (h: number) => {
    const m = Math.round(h * 60);
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// annular sector with true rounded corners (radius auto-shrinks on very short bars)
const sector = (s: number, e: number, ro = R_OUT + BAR_EXTRA, ri = R_IN - BAR_EXTRA) => {
    const span = ((e - s) / 24) * Math.PI * 2;
    const k = Math.sin(span * 0.45);
    const rc = Math.max(0.5, Math.min(BAR_RADIUS, (ri * k) / (1 - k), (ro - ri) / 2 - 1));
    const toH = (rad: number) => (rad * 24) / (Math.PI * 2);
    const po = ro - rc;
    const pi = ri + rc;
    const fo = toH(Math.asin(rc / po)); // angular offset of outer corner centers
    const fi = toH(Math.asin(rc / pi)); // angular offset of inner corner centers
    const dO = Math.sqrt(po * po - rc * rc); // where the fillet meets the radial edge
    const dI = Math.sqrt(pi * pi - rc * rc);
    const P = (r: number, h: number) => pt(r, h).join(" ");
    const largeO = e - s - 2 * fo > 12 ? 1 : 0;
    const largeI = e - s - 2 * fi > 12 ? 1 : 0;
    return (
        `M${P(dO, s)}A${rc} ${rc} 0 0 1 ${P(ro, s + fo)}` +
        `A${ro} ${ro} 0 ${largeO} 1 ${P(ro, e - fo)}` +
        `A${rc} ${rc} 0 0 1 ${P(dO, e)}` +
        `L${P(dI, e)}` +
        `A${rc} ${rc} 0 0 1 ${P(ri, e - fi)}` +
        `A${ri} ${ri} 0 ${largeI} 0 ${P(ri, s + fi)}` +
        `A${rc} ${rc} 0 0 1 ${P(dI, s)}Z`
    );
};

const wrap = (t: string, max = 12) => {
    const lines: string[] = [];
    let cur = "";
    t.split(" ").forEach((w) => {
        if (cur && `${cur} ${w}`.length > max) {
            lines.push(cur);
            cur = w;
        } else cur = `${cur} ${w}`.trim();
    });
    if (cur) lines.push(cur);
    return lines;
};

export default function CircularPlanner() {
    const svgRef = useRef<SVGSVGElement>(null);
    const [events, setEvents] = useState<Ev[]>(INITIAL);
    // null = red dot is on a gray gap → show the upcoming task
    const [selected, setSelected] = useState<string | null>("cyan");
    const [nowH, setNowH] = useState(12);
    const [dateLabel, setDateLabel] = useState("");

    useEffect(() => {
        const d = new Date();
        const h = d.getHours() + d.getMinutes() / 60;
        setNowH(h);
        const hit = INITIAL.find((o) => h >= o.s && h <= o.e);
        setSelected(hit ? hit.id : null);
        setDateLabel(
            d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
        );
    }, []);

    const hourFromPointer = (e: PointerEvent): number => {
        const svg = svgRef.current!;
        const p = svg.createSVGPoint();
        p.x = e.clientX;
        p.y = e.clientY;
        const q = p.matrixTransform(svg.getScreenCTM()!.inverse());
        let a = Math.atan2(q.y - C, q.x - C) + Math.PI / 2;
        if (a < 0) a += Math.PI * 2;
        return (a / (Math.PI * 2)) * 24;
    };

    const onHandleDown = (e: PointerEvent<SVGGElement>, id: string) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setSelected(id);
    };

    const onHandleMove = (e: PointerEvent<SVGGElement>, id: string, side: "s" | "e") => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const h = Math.round(hourFromPointer(e) * SNAP) / SNAP;
        setEvents((prev) => {
            const ev = prev.find((x) => x.id === id)!;
            const others = prev.filter((x) => x.id !== id);
            let { s, e: end } = ev;
            if (side === "s") {
                const lo = Math.max(0, ...others.filter((o) => o.e <= ev.s + 1e-9).map((o) => o.e));
                s = clamp(h, lo, ev.e - MIN_LEN);
            } else {
                const hi = Math.min(24, ...others.filter((o) => o.s >= ev.e - 1e-9).map((o) => o.s));
                end = clamp(h, ev.s + MIN_LEN, hi);
            }
            return prev.map((x) => (x.id === id ? { ...x, s, e: end } : x));
        });
    };

    const onKnobDown = (e: PointerEvent<SVGGElement>) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const onKnobMove = (e: PointerEvent<SVGGElement>) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const h = hourFromPointer(e);
        setNowH(h);
        const hit = events.find((o) => h >= o.s && h <= o.e);
        setSelected(hit ? hit.id : null);
    };

    const sorted = [...events].sort((a, b) => a.s - b.s);
    const upcoming = sorted.find((o) => o.s > nowH) ?? sorted[0]; // wraps to tomorrow's first task
    const isUpcoming = selected === null;
    const sel = isUpcoming ? upcoming : events.find((x) => x.id === selected);
    const lines = sel ? wrap(sel.title) : [];
    // knob sits on the number ring, directly over the hour numbers
    const [kx, ky] = pt(R_KNOB, nowH);
    const [lx1, ly1] = pt(R_KNOB - KNOB_R + 4, nowH); // tucked under the dot's inner edge: no gap
    const [lx2, ly2] = pt(R_IN - BAR_EXTRA, nowH); // runs across the full bar, drawn on top of it
    const totalMin = Math.round(nowH * 60) % 1440;
    const knobHour = Math.floor(totalMin / 60) || 24;
    const knobMin = String(totalMin % 60).padStart(2, "0");

    return (
        <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
            <svg
                ref={svgRef}
                viewBox={`${-PAD} ${-PAD} ${708 + PAD * 2} ${708 + PAD * 2}`}
                style={{
                    width: "100%",
                    height: "100%",
                    display: "block",
                    touchAction: "none",
                    userSelect: "none",
                    fontFamily: "'DotGothic16', ui-monospace, monospace",
                }}
            >
                <style>{`
  @import url('https://fonts.googleapis.com/css2?family=Bitcount+Grid+Single&display=swap');
  @import url('https://fonts.googleapis.com/css2?family=DotGothic16&display=swap');
`}</style>
                <rect x={-PAD} y={-PAD} width={708 + PAD * 2} height={708 + PAD * 2} rx="0" fill="#000" />

                {/* track */}
                <circle
                    cx={C}
                    cy={C}
                    r={(R_OUT + R_IN) / 2}
                    fill="none"
                    stroke="#333"
                    strokeWidth={R_OUT - R_IN}
                />

                {/* bars */}
                {events.map((ev) => (
                    <path
                        key={ev.id}
                        d={sector(ev.s, ev.e)}
                        fill={ev.color}
                        fillOpacity={0.6}
                        stroke={ev.color}
                        strokeOpacity={1}
                        strokeWidth={ev.id === selected ? 4 : 3}
                        strokeLinejoin="round"
                        style={{ cursor: "pointer" }}
                        onPointerDown={() => setSelected(ev.id)}
                    />
                ))}

                {/* ticks */}
                <g pointerEvents="none">
                    {Array.from({ length: 96 }, (_, i) => {
                        const h = i / 4;
                        const len = i % 4 === 0 ? 22 : i % 2 === 0 ? 14 : 9;
                        const [x1, y1] = pt(R_OUT, h);
                        const [x2, y2] = pt(R_OUT - len, h);
                        return (
                            <line
                                key={i}
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke="#fff"
                                strokeOpacity={i % 4 === 0 ? 0.3 : 0.2}
                                strokeWidth={1.5}
                            />
                        );
                    })}
                </g>

                {/* hour labels: every hour (1 … 24), outside the ring, rotated along the circle.
                    Labels in the lower half are flipped 180° so they stay readable. */}
                {Array.from({ length: 24 }, (_, i) => {
                    const h = i + 1;
                    const [x, y] = pt(R_LBL, h);
                    return (
                        <text
                            key={h}
                            x={x}
                            y={y}
                            fill="#fff"
                            opacity={0.85}
                            fontSize={44}
                            style={{ fontFamily: "'Bitcount Grid Single', monospace" }}
                            textAnchor="middle"
                            dominantBaseline="central"
                            pointerEvents="none"
                        >
                            {h}
                        </text>
                    );
                })}

                {/* center info */}
                <g pointerEvents="none" textAnchor="middle">
                    <text x={C} y={480} fontSize={44} fill="#f3f3f3" opacity={0.6} style={{ fontFamily: "'-apple-system', 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif" }}>
                        {dateLabel}
                    </text>
                    {sel && (
                        <>
                            {isUpcoming && (
                                <text x={C} y={228} fontSize={44} fill="#f3f3f3" opacity={0.75} style={{ fontFamily: "-apple-system, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif" }}>
                                    Upcoming
                                </text>
                            )}
                            <text x={C} y={288} fontSize={48} fill={sel.color} style={{ fontFamily: "'-apple-system', 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif" }}>
                                {fmt(sel.s)}-{fmt(sel.e)}
                            </text>
                            <text
                                x={C}
                                y={C}
                                fontSize={72}
                                fill="#fff"
                                textAnchor="middle"
                                dominantBaseline="central"
                                style={{ fontFamily: "'-apple-system', 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif" }}
                            >
                                {lines.map((l, i) => (
                                    <tspan
                                        key={i}
                                        x={C}
                                        dy={i === 0 ? `-${(lines.length - 1) * 24}px` : "56px"}
                                    >
                                        {l}
                                    </tspan>
                                ))}
                            </text>
                        </>
                    )}
                </g>

                {/* start/end touch lines */}
                {events.flatMap((ev) =>
                    (["s", "e"] as const).map((side) => {
                        const inset = Math.min(0.12, (ev.e - ev.s) / 2 - 0.03);
                        const h = side === "s" ? ev.s + inset : ev.e - inset;
                        const [x1, y1] = pt(R_OUT - 14, h);
                        const [x2, y2] = pt(R_IN + 14, h);
                        return (
                            <g
                                key={ev.id + side}
                                style={{ cursor: "grab" }}
                                onPointerDown={(e) => onHandleDown(e, ev.id)}
                                onPointerMove={(e) => onHandleMove(e, ev.id, side)}
                            >
                                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={20} />
                                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ev.color} strokeWidth={5} strokeLinecap="round" />
                            </g>
                        );
                    })
                )}

                {/* red now-line (starts at the dot) */}
                <line
                    x1={lx1}
                    y1={ly1}
                    x2={lx2}
                    y2={ly2}
                    stroke="#ff3b30"
                    strokeWidth={7}
                    strokeLinecap="butt"
                    pointerEvents="none"
                />

                {/* draggable dot, shows the hour */}
                <g
                    transform={`translate(${kx} ${ky})`}
                    style={{ cursor: "grab" }}
                    onPointerDown={onKnobDown}
                    onPointerMove={onKnobMove}
                >
                    <circle r={KNOB_R + 8} fill="transparent" />
                    <circle r={KNOB_R} fill="#ff3b30" /> {/* 64 x 64 */}
                    <g
                        fill="#000"
                        textAnchor="middle"
                        dominantBaseline="central"
                        pointerEvents="none"
                        style={{ fontFamily: "-apple-system, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif", fontWeight: 600 }}
                    >
                        <text y={-13} fontSize={38}>{knobHour}.</text>
                        <text y={19} fontSize={28}>{knobMin}</text>
                    </g>
                </g>
            </svg>
        </div>
    );
}