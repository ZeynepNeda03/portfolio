
"use client";

import { useEffect, useMemo, useState, useRef, useCallback } from "react";

type DialEvent = {
    title: string;
    start: number;
    end: number;
    color: string;
};

const INITIAL_EVENTS: DialEvent[] = [
    { title: "Morning Run", start: 5 + 18 / 60, end: 6 + 18 / 60, color: "#ff2d7a" },
    { title: "Deep Work", start: 7.2, end: 10.1, color: "#ffd60a" },
    { title: "Design Review Meeting", start: 11, end: 12.5, color: "#1ec8f0" },
    { title: "Lunch", start: 13, end: 13.6, color: "#ff7a00" },
    { title: "Walk", start: 13.85, end: 14.3, color: "#22c722" },
    { title: "Study", start: 15.2, end: 16.8, color: "#1a73ff" },
    { title: "Dinner & Reading", start: 19.8, end: 21.6, color: "#1fc7b0" },
];

const C = 200;
const R_OUT = 188;
const R_IN = 144;
const R_MID = (R_OUT + R_IN) / 2;
const R_HOUR = 122;
const CORNER = 8;
const NOW_RED = "#ff3b30";

const ang = (h: number) => (h / 24) * Math.PI * 2;

const P = (r: number, a: number): [number, number] => [
    C + r * Math.sin(a),
    C - r * Math.cos(a),
];

const pt = (r: number, h: number) => P(r, ang(h));
const f = (n: number) => n.toFixed(2);

const wrap12 = (d: number) => ((((d + 12) % 24) + 24) % 24) - 12;
const pad = (n: number) => String(n).padStart(2, "0");

const hm = (h: number) => {
    const m = Math.round(h * 60);

    if (m === 1440) return "24:00";

    const mm = ((m % 1440) + 1440) % 1440;

    return `${pad(Math.floor(mm / 60))}:${pad(mm % 60)}`;
};

const MIN_SPAN = 0.2;

// Annular sector with rounded corners
function barPath(h1: number, h2: number, rho: number) {
    const t1 = ang(h1);
    const t2 = ang(h2);

    const Roc = R_OUT - rho;
    const Ric = R_IN + rho;

    const Do = Math.asin(rho / Roc);
    const Di = Math.asin(rho / Ric);

    const lo = Roc * Math.cos(Do);
    const li = Ric * Math.cos(Di);

    const q = (p: [number, number]) => `${f(p[0])} ${f(p[1])}`;

    const a = P(R_OUT, t1 + Do);
    const b = P(R_OUT, t2 - Do);
    const c = P(lo, t2);
    const d = P(li, t2);
    const e = P(R_IN, t2 - Di);
    const g = P(R_IN, t1 + Di);
    const h = P(li, t1);
    const i = P(lo, t1);

    return (
        `M${q(a)}A${R_OUT} ${R_OUT} 0 0 1 ${q(b)}` +
        `A${rho} ${rho} 0 0 1 ${q(c)}L${q(d)}` +
        `A${rho} ${rho} 0 0 1 ${q(e)}` +
        `A${R_IN} ${R_IN} 0 0 0 ${q(g)}` +
        `A${rho} ${rho} 0 0 1 ${q(h)}L${q(i)}` +
        `A${rho} ${rho} 0 0 1 ${q(a)}Z`
    );
}

export default function DayDial({ size = 400 }: { size?: number }) {
    // Initialize the date only on the client to prevent prerender errors.
    const [now, setNow] = useState<Date | null>(null);

    const [events, setEvents] = useState<DialEvent[]>(INITIAL_EVENTS);

    const [dragging, setDragging] = useState<{
        index: number;
        type: "start" | "end" | "move";
        offset?: number;
    } | null>(null);

    const [selected, setSelected] = useState<number | null>(null);
    const [editing, setEditing] = useState(false);

    const svgRef = useRef<SVGSVGElement>(null);

    // Set the current time after the component mounts.
    useEffect(() => {
        setNow(new Date());

        const id = setInterval(() => {
            setNow(new Date());
        }, 15000);

        return () => clearInterval(id);
    }, []);

    const h = now
        ? now.getHours() + now.getMinutes() / 60
        : 0;

    const ev = useMemo(() => {
        const picked = selected !== null ? events[selected] : undefined;

        if (picked) {
            return { event: picked, label: "Selected" };
        }

        const current = events.find((e) => h >= e.start && h < e.end);

        if (current) {
            return { event: current, label: "Now" };
        }

        const next = events.find((e) => e.start > h) ?? events[0];

        return { event: next, label: "Upcoming" };
    }, [h, events, selected]);

    const dot = pt(R_HOUR, h);
    const edge = pt(R_OUT, h);

    const words = ev.event.title.split(" ");
    const wrap = ev.event.title.length > 12 && words.length > 1;
    const mid = Math.ceil(words.length / 2);

    const fmtDate = (d: Date) =>
        d.toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
        });

    const dayOffset = (n: number) => {
        const d = now ? new Date(now) : new Date(0);
        d.setDate(d.getDate() + n);
        return d;
    };

    const date = !now
        ? ""
        : ev.event.start < 0
            ? `${fmtDate(dayOffset(-1))} – ${fmtDate(now)}`
            : ev.event.end > 24
                ? `${fmtDate(now)} – ${fmtDate(dayOffset(1))}`
                : fmtDate(now);

    const getHourFromCoord = useCallback(
        (clientX: number, clientY: number) => {
            if (!svgRef.current) return 0;

            const rect = svgRef.current.getBoundingClientRect();

            const x = clientX - rect.left;
            const y = clientY - rect.top;

            const svgX = (x / rect.width) * 400;
            const svgY = (y / rect.height) * 400;

            const dx = svgX - C;
            const dy = C - svgY;

            let angle = Math.atan2(dx, dy);

            if (angle < 0) angle += Math.PI * 2;

            return (angle / (Math.PI * 2)) * 24;
        },
        []
    );

    const handleMouseDown = (
        index: number,
        type: "start" | "end" | "move",
        e: React.MouseEvent
    ) => {
        e.stopPropagation();

        setSelected(index);

        const clickHour = getHourFromCoord(e.clientX, e.clientY);
        const event = events[index];

        let offset = 0;

        if (type === "move") {
            offset = wrap12(clickHour - event.start);
        }

        setDragging({ index, type, offset });
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!dragging) return;

            const currentHour = getHourFromCoord(e.clientX, e.clientY);

            setEvents((prev) => {
                const updated = [...prev];

                const ev = { ...updated[dragging.index] };
                const duration = ev.end - ev.start;

                const otherEvents = prev.filter(
                    (_, idx) => idx !== dragging.index
                );

                if (dragging.type === "start") {
                    let closestBelowEnd = 0;

                    otherEvents.forEach((other) => {
                        if (
                            other.end <= ev.end &&
                            other.end > closestBelowEnd
                        ) {
                            closestBelowEnd = other.end;
                        }
                    });

                    const next =
                        ev.start + wrap12(currentHour - ev.start);

                    ev.start = Math.max(
                        closestBelowEnd,
                        Math.min(next, ev.end - MIN_SPAN)
                    );
                } else if (dragging.type === "end") {
                    let closestAboveStart = 24;

                    otherEvents.forEach((other) => {
                        if (
                            other.start >= ev.start &&
                            other.start < closestAboveStart
                        ) {
                            closestAboveStart = other.start;
                        }
                    });

                    const next =
                        ev.end + wrap12(currentHour - ev.end);

                    ev.end = Math.max(
                        ev.start + MIN_SPAN,
                        Math.min(next, closestAboveStart)
                    );
                } else if (
                    dragging.type === "move" &&
                    dragging.offset !== undefined
                ) {
                    let closestBelowEnd = 0;
                    let closestAboveStart = 24;

                    otherEvents.forEach((other) => {
                        if (other.end <= ev.start + 0.001) {
                            if (other.end > closestBelowEnd) {
                                closestBelowEnd = other.end;
                            }
                        }

                        if (other.start >= ev.end - 0.001) {
                            if (other.start < closestAboveStart) {
                                closestAboveStart = other.start;
                            }
                        }
                    });

                    const next =
                        ev.start +
                        wrap12(
                            currentHour - dragging.offset - ev.start
                        );

                    ev.start = Math.max(
                        closestBelowEnd,
                        Math.min(next, closestAboveStart - duration)
                    );

                    ev.end = ev.start + duration;
                }

                updated[dragging.index] = ev;

                return updated;
            });
        };

        const handleMouseUp = () => {
            setDragging(null);
        };

        if (dragging) {
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
        }

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [dragging, getHourFromCoord]);

    // Keep the server-rendered and initial client-rendered output consistent.
    if (!now) {
        return (
            <div
                style={{
                    position: "relative",
                    width: size,
                    height: size,
                    background: "#000",
                    overflow: "hidden",
                    userSelect: "none",
                }}
            />
        );
    }

    return (
        <div
            style={{
                position: "relative",
                width: size,
                height: size,
                background: "#000",
                overflow: "hidden",
                userSelect: "none",
            }}
        >
            <svg
                ref={svgRef}
                viewBox="0 0 400 400"
                width="100%"
                height="100%"
                role="img"
                aria-label="24-hour day dial"
                onMouseDown={() => setSelected(null)}
            >
                <circle
                    cx={C}
                    cy={C}
                    r={R_MID}
                    fill="none"
                    stroke="#2f2f2f"
                    strokeWidth={R_OUT - R_IN}
                />

                {events.map((e, index) => {
                    const s = e.start + 0.03;
                    const en = e.end - 0.03;

                    const arcLen =
                        (en - s) * ((Math.PI * 2) / 24) * R_MID;

                    const handleInset = Math.min(10, arcLen * 0.28);
                    const spacing = arcLen - 2 * handleInset;

                    const handleW = Math.max(
                        4,
                        Math.min(14, spacing - 2)
                    );

                    const hitW = Math.max(
                        handleW,
                        Math.min(30, arcLen * 0.45)
                    );

                    return (
                        <g key={e.title} style={{ cursor: "pointer" }}>
                            <path
                                d={barPath(s, en, CORNER)}
                                fill={e.color}
                                fillOpacity={
                                    dragging?.index === index ||
                                    selected === index
                                        ? 0.75
                                        : 0.55
                                }
                                stroke={e.color}
                                strokeWidth={3}
                                strokeLinejoin="round"
                                onMouseDown={(evt) =>
                                    handleMouseDown(index, "move", evt)
                                }
                            />

                            {[
                                { hour: s, type: "start" as const },
                                { hour: en, type: "end" as const },
                            ].map((handle) => {
                                const a =
                                    ang(handle.hour) +
                                    (handle.type === "start"
                                        ? handleInset
                                        : -handleInset) /
                                        R_MID;

                                const p1 = P(R_IN + 11, a);
                                const p2 = P(R_OUT - 11, a);

                                const common = {
                                    x1: p1[0],
                                    y1: p1[1],
                                    x2: p2[0],
                                    y2: p2[1],
                                    strokeLinecap: "round" as const,
                                    onMouseDown: (evt: React.MouseEvent) =>
                                        handleMouseDown(
                                            index,
                                            handle.type,
                                            evt
                                        ),
                                };

                                return (
                                    <g
                                        key={handle.type}
                                        style={{ cursor: "ew-resize" }}
                                    >
                                        <line
                                            {...common}
                                            stroke={e.color}
                                            strokeWidth={handleW}
                                        />

                                        <line
                                            {...common}
                                            stroke="transparent"
                                            strokeWidth={hitW}
                                        />
                                    </g>
                                );
                            })}
                        </g>
                    );
                })}

                {Array.from({ length: 96 }, (_, i) => {
                    const hr = i / 4;

                    const kind =
                        i % 4 === 0
                            ? "hour"
                            : i % 2 === 0
                                ? "half"
                                : "quarter";

                    const len =
                        kind === "hour"
                            ? 16
                            : kind === "half"
                                ? 8
                                : 4;

                    const a = pt(R_OUT - len, hr);
                    const b = pt(R_OUT, hr);

                    return (
                        <line
                            key={i}
                            x1={a[0]}
                            y1={a[1]}
                            x2={b[0]}
                            y2={b[1]}
                            stroke={
                                kind === "quarter"
                                    ? "rgba(255,255,255,.14)"
                                    : "rgba(255,255,255,.2)"
                            }
                            strokeWidth={kind === "hour" ? 1.2 : 1}
                            pointerEvents="none"
                        />
                    );
                })}

                {Array.from({ length: 24 }, (_, i) => {
                    const k = i + 1;
                    const [x, y] = pt(R_HOUR, k);

                    return (
                        <text
                            key={k}
                            x={x}
                            y={y}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontFamily="'Bitcount Grid Single', monospace"
                            fontSize={15}
                            fill="#e9e9e9"
                        >
                            {k}
                        </text>
                    );
                })}

                <g
                    textAnchor="middle"
                    fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif"
                >
                    <text
                        x={C}
                        y={146}
                        fontSize={15}
                        fontWeight={500}
                        fill="#9b9b9b"
                    >
                        {ev.label}
                    </text>

                    <text
                        x={C}
                        y={172}
                        fontSize={17}
                        fontWeight={500}
                        fill={ev.event.color}
                        style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                        {hm(ev.event.start)}-{hm(ev.event.end)}
                    </text>

                    <text
                        x={C}
                        y={C}
                        dominantBaseline="central"
                        fontSize={wrap ? 24 : 27}
                        fontWeight={500}
                        fill="#fff"
                        letterSpacing="-0.01em"
                    >
                        {wrap ? (
                            <>
                                <tspan x={C} dy="-0.55em">
                                    {words.slice(0, mid).join(" ")}
                                </tspan>

                                <tspan x={C} dy="1.1em">
                                    {words.slice(mid).join(" ")}
                                </tspan>
                            </>
                        ) : (
                            ev.event.title
                        )}
                    </text>

                    <text
                        x={C}
                        y={250}
                        fontSize={date.length > 12 ? 13 : 15}
                        fontWeight={500}
                        fill="#9b9b9b"
                    >
                        {date}
                    </text>
                </g>

                <line
                    x1={edge[0]}
                    y1={edge[1]}
                    x2={dot[0]}
                    y2={dot[1]}
                    stroke={NOW_RED}
                    strokeWidth={3}
                    strokeLinecap="round"
                />

                <circle
                    cx={dot[0]}
                    cy={dot[1]}
                    r={17}
                    fill={NOW_RED}
                />

                <g
                    textAnchor="middle"
                    fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif"
                    fontWeight={700}
                    fill="#000"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                >
                    <text
                        x={dot[0]}
                        y={dot[1] - 1}
                        fontSize={15}
                    >
                        {pad(now.getHours())}
                    </text>

                    <text
                        x={dot[0]}
                        y={dot[1] + 11}
                        fontSize={11}
                    >
                        {pad(now.getMinutes())}
                    </text>
                </g>
            </svg>

            <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                aria-pressed={editing}
                style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    padding: "6px 12px",
                    border: 0,
                    borderRadius: 999,
                    background: editing ? "#fff" : "#2f2f2f",
                    color: editing ? "#000" : "#e9e9e9",
                    fontFamily:
                        "-apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                }}
            >
                {editing ? "Done" : "Edit"}
            </button>
        </div>
    );
}
