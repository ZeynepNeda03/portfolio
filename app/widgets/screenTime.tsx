import React from "react";

type AppUsage = { name: string; duration: string; color: string };

const apps: AppUsage[] = [
    { name: "YouTube", duration: "1 hr 17 min", color: "#ff1f8e" },
    { name: "Chrome", duration: "44 min", color: "#1ea81e" },
    { name: "Instagram", duration: "32 min", color: "#ffd60a" },
    { name: "Twitter / X", duration: "11 min", color: "#2ec4e0" },
];

type Segment = { color: string; from: number; to: number };
const segments: Segment[] = [
    { color: "#ff1f8e", from: 0, to: 135 },
    { color: "#1ea81e", from: 135, to: 248 },
    { color: "#ffd60a", from: 248, to: 306 },
    { color: "#2ec4e0", from: 306, to: 334 },
    { color: "#f5842a", from: 334, to: 350 },
    { color: "#2a7fd6", from: 350, to: 360 },
];

const SIZE = 180;
const CX = SIZE / 2;
const CY = SIZE / 2;
const RM = 70; // Ring middle radius
const TRACK_W = 20; // Full bar width
const FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif";

const polar = (r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)];
};

const arc = (a0: number, a1: number) => {
    const [x0, y0] = polar(RM, a0);
    const [x1, y1] = polar(RM, a1);
    const largeArcFlag = a1 - a0 > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${RM} ${RM} 0 ${largeArcFlag} 1 ${x1} ${y1}`;
};

const ScreenTimeGauge: React.FC = () => (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ display: "block" }}>
        {/* Base track */}
        <circle cx={CX} cy={CY} r={RM} fill="none" stroke="#2c2c2e" strokeWidth={TRACK_W} />

        {/* Segments filling track width with 0 corner radius and 0.5 opacity */}
        {segments.map((s, i) => {
            const d = arc(s.from, s.to);
            return (
                <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeOpacity={0.5}
                    strokeWidth={TRACK_W}
                    strokeLinecap="butt"
                />
            );
        })}

        {/* Center text aligned to bottom baseline */}
        <g transform={`translate(${CX}, ${CY - 2})`}>
            <text
                x={0}
                y={0}
                textAnchor="middle"
                style={{ fontFamily: FONT }}
            >
                <tspan fill="#fff" fontSize={24} fontWeight={600} dominantBaseline="alphabetic">
                    2
                </tspan>
                <tspan fill="#e6e6e6" fontSize={13} fontWeight={500} dx={1} dominantBaseline="alphabetic">
                    hr
                </tspan>
                <tspan fill="#fff" fontSize={24} fontWeight={600} dx={6} dominantBaseline="alphabetic">
                    44
                </tspan>
                <tspan fill="#e6e6e6" fontSize={13} fontWeight={500} dx={1} dominantBaseline="alphabetic">
                    min
                </tspan>
            </text>

            <text
                x={0}
                y={20}
                fill="#a0a0a0"
                fontSize={12}
                fontWeight={500}
                textAnchor="middle"
                dominantBaseline="alphabetic"
                style={{ fontFamily: FONT }}
            >
                Screen Time
            </text>
        </g>
    </svg>
);

export const ScreenTimeWidget: React.FC = () => (
    <div
        style={{
            width: 384,
            height: 180,
            background: "linear-gradient(180deg, #222222 0%, #161616 100%)",
            borderRadius: 20,
            display: "flex",
            alignItems: "center",
            padding: "0 24px 0 6px",
            boxSizing: "border-box",
            fontFamily: FONT,
            color: "#fff",
            boxShadow: "0 12px 24px rgba(0,0,0,0.35)",
            overflow: "hidden",
        }}
    >
        <div style={{ flexShrink: 0 }}>
            <ScreenTimeGauge />
        </div>

        <div
            style={{
                flex: 1,
                minWidth: 0,
                paddingLeft: 8,
                display: "flex",
                flexDirection: "column",
                gap: 10,
            }}
        >
            {apps.map((app, i) => (
                <div
                    key={i}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        whiteSpace: "nowrap",
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                        <span
                            style={{
                                width: 9,
                                height: 9,
                                borderRadius: "50%",
                                backgroundColor: app.color,
                                flexShrink: 0,
                            }}
                        />
                        <span
                            style={{
                                color: "#a0a0a0",
                                fontSize: 14,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                            }}
                        >
                            {app.name}
                        </span>
                    </div>
                    <span style={{ color: "#fff", fontSize: 14, fontWeight: 500, flexShrink: 0, paddingLeft: 8 }}>
                        {app.duration}
                    </span>
                </div>
            ))}
        </div>
    </div>
);

export default ScreenTimeWidget;