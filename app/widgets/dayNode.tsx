"use client";

import React, { useId, useMemo } from "react";

export type HabitDay = { label: string; done: boolean };

export type HabitWidgetProps = {
    title?: string;
    time?: string;
    streak?: number;
    days?: HabitDay[];
};

const DEFAULT_DAYS: HabitDay[] = [
    { label: "Su", done: true },
    { label: "Mo", done: true },
    { label: "Tu", done: true },
    { label: "We", done: false },
    { label: "Th", done: true },
    { label: "Fr", done: false },
    { label: "Sa", done: false },
];

const VIEW = 320;
const CX = VIEW / 2; // 160
const CY = 168;      // Center for circular day arrangement
const R = 118;       // Radius for wider arc

// Degree angles for day positions (Su -> Sa)
const ANGLES = [215, 170, 130, 90, 50, 10, -35];

const BUBBLE_R = 32; // Scaled up bubble radius
const GREEN = "#03B000";
const GRAY = "#505052";

export default function HabitWidget({
    title = "Wake Up",
    time = "07:00AM",
    streak = 1,
    days = DEFAULT_DAYS,
}: HabitWidgetProps) {
    const uid = useId().replace(/:/g, "");
    const gooId = `goo-${uid}`;
    const flameId = `flame-${uid}`;

    // Pre-calculate exact polar coordinates for all 7 days
    const pts = useMemo(
        () =>
            days.map((_, i) => {
                const rad = (ANGLES[i] * Math.PI) / 180;
                return {
                    x: CX + R * Math.cos(rad),
                    y: CY - R * Math.sin(rad),
                };
            }),
        [days]
    );

    const done = days.map((d, i) => ({ ...d, ...pts[i] })).filter((d) => d.done);

    // Find consecutive done days to build metaball bridges
    const links = days
        .map((d, i) => (d.done && days[i + 1]?.done ? [pts[i], pts[i + 1]] : null))
        .filter(Boolean) as { x: number; y: number }[][];

    const [line1, line2] = title.split(" ");

    const sfProFont =
        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif';

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxSizing: "border-box",
                borderRadius: "28px",
                fontFamily: sfProFont,
                userSelect: "none",
                background:
                    "linear-gradient(180deg, #191919 0%, #101010 100%)",
                backdropFilter: "blur(30px) saturate(180%)",
                WebkitBackdropFilter: "blur(30px) saturate(180%)",
                border: "1px solid rgba(255,255,255,0.22)",
                boxShadow: `
                    inset 0 1px 1px rgba(255,255,255,0.25),
                    0 8px 15px rgba(0,0,0,0.2),
                    0 0 0 1px rgba(255,255,255,0.08)
                `,
                overflow: "hidden",
            }}
        >
            <svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${VIEW} ${VIEW}`}
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label={`${title} at ${time}, ${streak} day streak`}
                style={{
                    display: "block",
                }}
            >
                <defs>
                    {/* Gooey / Metaball Filter */}
                    <filter
                        id={gooId}
                        filterUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width={VIEW}
                        height={VIEW}
                        colorInterpolationFilters="sRGB"
                    >
                        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
                        <feColorMatrix
                            in="blur"
                            mode="matrix"
                            values="1 0 0 0 0
                                    0 1 0 0 0
                                    0 0 1 0 0
                                    0 0 0 22 -9"
                        />
                    </filter>
                    <linearGradient id={flameId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffb347" />
                        <stop offset="1" stopColor="#ff5e1a" />
                    </linearGradient>
                </defs>

                {/* Gray (Incomplete) Day Circles */}
                {days.map((d, i) =>
                    d.done ? null : (
                        <circle
                            key={d.label}
                            cx={pts[i].x}
                            cy={pts[i].y}
                            r={BUBBLE_R}
                            fill={GRAY}
                        />
                    )
                )}

                {/* Green Active Days & Connecting Liquid Bridges */}
                <g filter={`url(#${gooId})`} fill={GREEN} stroke={GREEN}>
                    {done.map((d) => (
                        <circle key={d.label} cx={d.x} cy={d.y} r={BUBBLE_R} stroke="none" />
                    ))}
                    {links.map(([a, b], i) => (
                        <line
                            key={i}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                    ))}
                </g>

                {/* Day Text Labels (Full Opacity for all days) */}
                {days.map((d, i) => (
                    <text
                        key={d.label}
                        x={pts[i].x}
                        y={pts[i].y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={24}
                        fontWeight={500}
                        fill={d.done ? "#000000" : "#ffffff"}
                        opacity={1}
                    >
                        {d.label}
                    </text>
                ))}

                {/* Center Text Block */}
                <text
                    x={CX}
                    y={124}
                    textAnchor="middle"
                    fontSize={20}
                    fontWeight={500}
                    fill="#88888e"
                >
                    {time}
                </text>
                <text
                    x={CX}
                    y={172}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={500}
                    fill="#ffffff"
                    letterSpacing="-0.6"
                >
                    {line1}
                </text>
                {line2 && (
                    <text
                        x={CX}
                        y={218}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={500}
                        fill="#ffffff"
                        letterSpacing="-0.6"
                    >
                        {line2}
                    </text>
                )}

                {/* Centered Bottom Streak Group */}
                <g transform={`translate(${CX - 48}, 252)`}>
                    <path
                        d="M12 1c1 5-4 7-4 12 0 1.2.4 2.2 1 3-2-.3-3.6-2-3.6-4.2C3 14 2 16 2 18.5 2 23.2 6.5 27 12 27s10-3.8 10-8.5C22 11 15 9 12 1Z"
                        fill={`url(#${flameId})`}
                        transform="scale(1.25)"
                    />
                    <path
                        d="M12 27c-2.6 0-4.6-1.8-4.6-4.2 0-2.2 1.6-3.4 2.6-5 .6 1.2 1.4 1.6 2.2 2 1.2.6 2.6 1.4 2.6 3.2 0 2.2-1.8 4-2.8 4Z"
                        fill="#ffd27a"
                        opacity={0.85}
                        transform="scale(1.25)"
                    />
                    <text x={38} y={26} fontSize={28} fontWeight={600} fill="#ffffff">
                        {streak}
                        <tspan dx={6} fontSize={24} fontWeight={500} fill="#e0e0e5">
                            {streak === 1 ? "day" : "days"}
                        </tspan>
                    </text>
                </g>
            </svg>
        </div>
    );
}