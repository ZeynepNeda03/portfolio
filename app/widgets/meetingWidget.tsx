import React from "react";

const PINK = "255, 31, 142";
const LAYER_OPACITY = 0.1;

const stackedAlpha = (n: number) => 1 - Math.pow(1 - LAYER_OPACITY, n);

type Meeting = { count: number; time: string };

const meetings: Meeting[] = [
    { count: 11, time: "12 PM - 1 PM" },
    { count: 8, time: "3 PM - 4 PM" },
    { count: 6, time: "1 PM - 2 PM" },
];

const polar = (cx: number, cy: number, r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
};

const CX = 94;
const CY = 100;
const R_IN = 44;
const R_OUT = 68;
const R_LABEL = 80; // Placed outside the ring (R_OUT 68 + spacing)
const START = -135;
const SWEEP = 270;
const GAP = 2;

const slotLayers = [0, 2, 4, 6, 8, 10, 11, 8, 5, 0, 3];
const boundaryLabels: [string, "AM" | "PM"][] = [
    ["8", "AM"],
    ["9", "AM"],
    ["10", "AM"],
    ["11", "AM"],
    ["12", "PM"],
    ["1", "PM"],
    ["2", "PM"],
    ["3", "PM"],
    ["4", "PM"],
    ["5", "PM"],
    ["6", "PM"],
    ["7", "PM"],
];

const PITCH = SWEEP / slotLayers.length;
const slotStart = (i: number) => START + i * PITCH + GAP / 2;
const slotEnd = (i: number) => START + (i + 1) * PITCH - GAP / 2;

const Gauge: React.FC<{ date: string; extra: number }> = ({ date, extra }) => (
    <>
        <style>{`
      @import url('https://fonts.cdnfonts.com/css/bitcount-grid-single');
      .bitcount-font {
        font-family: 'Bitcount Grid Single', sans-serif !important;
      }
    `}</style>
        <svg width={190} height={200} viewBox="0 0 190 200" style={{ display: "block" }}>
            <defs>
                {slotLayers.map((_, i) => {
                    const a0 = slotStart(i);
                    const a1 = slotEnd(i);
                    const [x0, y0] = polar(CX, CY, R_OUT, a0);
                    const [x1, y1] = polar(CX, CY, R_OUT, a1);
                    const [x2, y2] = polar(CX, CY, R_IN, a1);
                    const [x3, y3] = polar(CX, CY, R_IN, a0);
                    const large = a1 - a0 > 180 ? 1 : 0;
                    const d = `M${x0} ${y0} A${R_OUT} ${R_OUT} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${R_IN} ${R_IN} 0 ${large} 0 ${x3} ${y3} Z`;
                    return (
                        <clipPath key={`clip-${i}`} id={`sector-clip-${i}`}>
                            <path d={d} />
                        </clipPath>
                    );
                })}
            </defs>

            {slotLayers.map((layers, i) => {
                const a0 = slotStart(i);
                const a1 = slotEnd(i);
                const [x0, y0] = polar(CX, CY, R_OUT, a0);
                const [x1, y1] = polar(CX, CY, R_OUT, a1);
                const [x2, y2] = polar(CX, CY, R_IN, a1);
                const [x3, y3] = polar(CX, CY, R_IN, a0);
                const large = a1 - a0 > 180 ? 1 : 0;
                const d = `M${x0} ${y0} A${R_OUT} ${R_OUT} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${R_IN} ${R_IN} 0 ${large} 0 ${x3} ${y3} Z`;

                return (
                    <g key={i}>
                        <path
                            d={d}
                            fill="#1c1c1c"
                            stroke="#1c1c1c"
                            strokeWidth={3}
                            strokeLinejoin="round"
                        />
                        <g clipPath={`url(#sector-clip-${i})`}>
                            {Array.from({ length: layers }).map((_, j) => (
                                <path
                                    key={j}
                                    d={d}
                                    fill={`rgb(${PINK})`}
                                    fillOpacity={LAYER_OPACITY}
                                />
                            ))}
                        </g>
                    </g>
                );
            })}

            {boundaryLabels.map(([num, suffix], k) => {
                const [x, y] = polar(CX, CY, R_LABEL, START + k * PITCH);
                const busiest = Math.max(slotLayers[k - 1] ?? 0, slotLayers[k] ?? 0);
                return (
                    <text
                        key={k}
                        x={x}
                        y={y}
                        fill="#fff"
                        fillOpacity={0.4 + stackedAlpha(busiest) * 0.6}
                        fontSize={9}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="bitcount-font"
                    >
                        {num}
                        <tspan fontSize={6} dx={0.5}>
                            {suffix}
                        </tspan>
                    </text>
                );
            })}

            <circle cx={86} cy={92} r={8} fill="#fff" fillOpacity={0.5} />
            <circle cx={95} cy={92} r={8} fill="#fff" fillOpacity={0.5} />
            <circle cx={104} cy={92} r={8} fill="#fff" fillOpacity={0.9} />
            <text
                x={CX}
                y={112}
                fill="#fff"
                fontSize={16}
                textAnchor="middle"
                dominantBaseline="central"
                className="bitcount-font"
            >
                +{extra}
            </text>
            <text x={CX} y={165} fill="#fff" fontSize={13} textAnchor="middle">
                {date}
            </text>
        </svg>
    </>
);

const Badge: React.FC<{ n: number }> = ({ n }) => (
    <div
        style={{
            position: "relative",
            width: 26,
            height: 26,
            borderRadius: "50%",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: 13,
            fontWeight: 500,
        }}
    >
        {Array.from({ length: n }).map((_, i) => (
            <span
                key={i}
                style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "50%",
                    background: `rgba(${PINK}, ${LAYER_OPACITY})`,
                }}
            />
        ))}
        <span style={{ position: "relative" }}>{n}</span>
    </div>
);

export const MeetingWidget: React.FC = () => (
    <div
        style={{
            width: "100%",
            height: "100%",
            background: "#000",
            borderRadius: 36,
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            boxSizing: "border-box",
            fontFamily:
                "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif",
            color: "#fff",
        }}
    >
        <div style={{ flexShrink: 0 }}>
            <Gauge date="Aug 21, Fri" extra={21} />
        </div>

        <div style={{ flex: 1, minWidth: 0, paddingLeft: 8 }}>
            <h2
                style={{
                    margin: "0 0 14px",
                    fontSize: 15,
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                }}
            >
                Weekly Project Sync
            </h2>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                }}
            >
                {meetings.map((m, i) => (
                    <div
                        key={i}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            fontSize: 13,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                        }}
                    >
                        <Badge n={m.count} />
                        <span style={{ opacity: 0.9, overflow: "hidden", textOverflow: "ellipsis" }}>{m.time}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export default MeetingWidget;