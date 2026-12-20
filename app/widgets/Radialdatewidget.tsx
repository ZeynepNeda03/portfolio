import React, { useRef, useState } from "react";

type Props = {
    date?: Date;
    title?: string;
    size?: number;
    onAdd?: (date: Date) => void; // called when "+" is tapped on a day with no event
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const W = 316;
const CX = W / 2;
const CY = 300;
const PX_PER_DAY = 34; // drag distance per day
const PX_PER_MONTH = 48; // drag distance per month on the month band

const mod = (n: number, m: number) => ((n % m) + m) % m;
const addDays = (d: Date, n: number) => {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
};
const addMonths = (d: Date, n: number) => {
    const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), last));
};

type Ring = {
    key: string;
    innerR: number; // band start
    outerR: number; // band end
    step: number; // degrees between items
    span: number; // visible items each side
    fill: string;
    index: number; // current rotation index (can be unbounded)
    label: (k: number) => string;
};

export default function RadialDateWidget({
    date = new Date(2026, 7, 21),
    title = "Elif's Birthday",
    size = 180,
    onAdd,
}: Props) {
    const [offset, setOffset] = useState(0); // days from base date
    const [monthOff, setMonthOff] = useState(0); // months from base date, independent of days
    const drag = useRef<{ x: number; start: number; ring: "month" | "day" } | null>(null);

    const current = addMonths(addDays(date, offset), monthOff);
    const baseMonth = date.getMonth();
    const baseWd = date.getDay();
    const monthOffset = monthOff;

    const hasEvent = offset === 0 && monthOff === 0;

    // every band is 44px wide (min touch target), 8px gap between bands
    const rings: Ring[] = [
        {
            key: "day",
            innerR: 252,
            outerR: 296,
            step: 8.8,
            span: 4,
            fill: "#3a3a3c",
            index: offset,
            label: (k) => String(addDays(date, k).getDate()),
        },
        {
            key: "month",
            innerR: 200,
            outerR: 244,
            step: 13.5,
            span: 3,
            fill: "#2c2c2e",
            index: monthOffset,
            label: (k) => MONTHS[mod(baseMonth + k, 12)],
        },
        {
            key: "weekday",
            innerR: 148,
            outerR: 192,
            step: 19,
            span: 2,
            fill: "#1c1c1e",
            index: offset,
            label: (k) => DAYS[mod(baseWd + k, 7)],
        },
    ];

    const onPointerDown = (e: React.PointerEvent) => {
        const el = e.currentTarget as SVGSVGElement;
        el.setPointerCapture(e.pointerId);
        const rect = el.getBoundingClientRect();
        const sx = ((e.clientX - rect.left) * W) / rect.width;
        const sy = ((e.clientY - rect.top) * W) / rect.height;
        const dist = Math.hypot(sx - CX, sy - CY);
        // touching the month band -> drag by months, anywhere else -> by days
        const ring = dist >= 196 && dist <= 248 ? "month" : "day";
        drag.current = { x: e.clientX, start: ring === "month" ? monthOff : offset, ring };
    };

    const onPointerMove = (e: React.PointerEvent) => {
        if (!drag.current) return;
        const el = e.currentTarget as SVGSVGElement;
        const rect = el.getBoundingClientRect();
        const scale = W / rect.width;
        const dx = (e.clientX - drag.current.x) * scale;

        if (drag.current.ring === "day") {
            setOffset(drag.current.start - Math.round(dx / PX_PER_DAY));
        } else {
            setMonthOff(drag.current.start - Math.round(dx / PX_PER_MONTH));
        }
    };

    const onPointerUp = () => (drag.current = null);
    const onWheel = (e: React.WheelEvent) =>
        setOffset((o) => o + (e.deltaY + e.deltaX > 0 ? 1 : -1));
    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowRight") setOffset((o) => o + 1);
        if (e.key === "ArrowLeft") setOffset((o) => o - 1);
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox={`0 0 ${W} ${W}`}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
            onKeyDown={onKeyDown}
            style={{
                width: "100%",
                height: "100%",
                maxWidth: size,
                maxHeight: size,
                display: "block",
                touchAction: "none",
                userSelect: "none",
                outline: "none",
                cursor: "grab",
            }}
            fontFamily="-apple-system, 'SF Pro Display', system-ui, sans-serif"
        >
            <defs>
                <clipPath id="rdw-clip">
                    <rect width={W} height={W} rx={44} />
                </clipPath>
            </defs>

            <g clipPath="url(#rdw-clip)">
                <rect width={W} height={W} fill="#000" />

                {/* ring bands (gaps = black background showing through) */}
                {rings.map((r) => (
                    <circle
                        key={r.key}
                        cx={CX}
                        cy={CY}
                        r={(r.innerR + r.outerR) / 2}
                        fill="none"
                        stroke={r.fill}
                        strokeWidth={r.outerR - r.innerR}
                    />
                ))}
                <circle cx={CX} cy={CY} r={140} fill="#0a0a0a" />

                {/* fixed highlight pills */}
                {rings.map((r) => {
                    const textR = (r.innerR + r.outerR) / 2;
                    const w = Math.max(44, r.label(r.index).length * 13 + 24);
                    return (
                        <rect
                            key={`pill-${r.key}`}
                            x={CX - w / 2}
                            y={CY - textR - 22}
                            width={w}
                            height={44}
                            rx={10}
                            fill="#000"
                            style={{ transition: "width .25s ease" }}
                        />
                    );
                })}

                {/* rotating labels */}
                {rings.map((r) => {
                    const textR = (r.innerR + r.outerR) / 2;
                    const ks = Array.from({ length: r.span * 2 + 3 }, (_, i) => r.index - r.span - 1 + i);
                    return (
                        <g
                            key={`labels-${r.key}`}
                            style={{
                                transform: `rotate(${-r.index * r.step}deg)`,
                                transformOrigin: `${CX}px ${CY}px`,
                                transition: "transform .35s cubic-bezier(.2,.8,.2,1)",
                            }}
                        >
                            {ks.map((k) => {
                                const dist = Math.abs(k - r.index);
                                const selected = dist === 0;
                                return (
                                    <text
                                        key={k}
                                        x={CX}
                                        y={CY - textR}
                                        transform={`rotate(${k * r.step} ${CX} ${CY})`}
                                        textAnchor="middle"
                                        dominantBaseline="central"
                                        fontSize={selected ? 24 : 20}
                                        fontWeight={selected ? 700 : 500}
                                        fill={selected ? "#fff" : "#8e8e93"}
                                        opacity={dist > r.span ? 0 : Math.max(0.35, 1 - dist * 0.18)}
                                        style={{ transition: "opacity .3s, fill .3s" }}
                                    >
                                        {r.label(k)}
                                    </text>
                                );
                            })}
                        </g>
                    );
                })}

                {hasEvent ? (
                    <g>
                        {/* cake icon */}
                        <g transform={`translate(${CX} 212)`} stroke="#fff" strokeWidth={2.5} fill="none" strokeLinejoin="round">
                            <path d="M0 -22 v6" strokeLinecap="round" />
                            <circle cx={0} cy={-25} r={1.5} fill="#fff" />
                            <rect x={-9} y={-14} width={18} height={9} rx={2} />
                            <rect x={-17} y={-5} width={34} height={14} rx={2} />
                        </g>
                        <text x={CX} y={268} textAnchor="middle" fontSize={24} fontWeight={600} fill="#fff">
                            {title}
                        </text>
                    </g>
                ) : (
                    <g>
                        {/* "+" button, 44x44 touch target */}
                        <g
                            role="button"
                            aria-label="Add event"
                            style={{ cursor: "pointer" }}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => onAdd?.(current)}
                        >
                            <rect x={CX - 22} y={190} width={44} height={44} rx={22} fill="#1c1c1e" />
                            <path
                                d={`M${CX - 8} 212 h16 M${CX} 204 v16`}
                                stroke="#fff"
                                strokeWidth={2.5}
                                strokeLinecap="round"
                            />
                        </g>
                        <text x={CX} y={268} textAnchor="middle" fontSize={22} fontWeight={600} fill="#8e8e93">
                            No event
                        </text>
                    </g>
                )}
            </g>
        </svg>
    );
}