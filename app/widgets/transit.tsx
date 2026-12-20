"use client";

import React, { CSSProperties, ReactNode } from "react";
import mapImage from "@/app/images/map.png";

/* ---------- types ---------- */
type IconName = "bus" | "walk" | "pin";

export interface TransitWidgetProps {
    eta?: number;                 // minutes
    address?: string;
    mapSlot?: ReactNode;         // optional custom overlay slot
    size?: number | string;      // container size (px or responsive units like "100%")
}

/* ---------- config ---------- */
const VB = 180;
const CX = 90, CY = 90, R = 72;
const BLUE = "#007AFF";

const BLUE_DOTS = [225, 240, 255, 270, 285, 300, 315, 330, 350, 10, 25, 40];
const GRAY_DOTS = [55, 80, 100, 115];

const ICONS: Record<IconName, string> = {
    bus: "M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12v5z",
    walk: "M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7z",
    pin: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z",
};

/* ---------- helpers ---------- */
const rad = (d: number) => ((d - 90) * Math.PI) / 180;
const pt = (d: number, r = R): [number, number] => [
    Number((CX + r * Math.cos(rad(d))).toFixed(2)),
    Number((CY + r * Math.sin(rad(d))).toFixed(2)),
];

const arc = (a0: number, a1: number, r = R) => {
    const [x0, y0] = pt(a0, r);
    const [x1, y1] = pt(a1, r);
    const delta = (a1 - a0 + 360) % 360;
    const largeArc = delta > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1}`;
};

export default function TransitWidget({
    eta = 22,
    address = "18 Rue de Rivoli, 75004 Paris, France",
    mapSlot,
    size = "100%",
}: TransitWidgetProps) {

    const bgImageSrc = typeof mapImage === "string" ? mapImage : (mapImage as any).src;

    const Node = ({ deg, icon, color, bg = "#2c2c2e" }: { deg: number; icon: IconName; color: string; bg?: string }) => {
        const [x, y] = pt(deg);
        return (
            <g>
                <circle cx={x} cy={y} r={13} fill={bg} />
                <path
                    d={ICONS[icon]}
                    fill={color}
                    transform={`translate(${x - 7} ${y - 7}) scale(0.58)`}
                />
            </g>
        );
    };

    const renderRing = () => (
        <svg viewBox={`0 0 ${VB} ${VB}`} style={styles.ring} aria-hidden="true">
            <path d={arc(220, 295)} stroke="#1c1c1e" strokeWidth={25} strokeLinecap="round" fill="none" />
            <path d={arc(320, 58)} stroke="#1c1c1e" strokeWidth={25} strokeLinecap="round" fill="none" />
            <path d={arc(85, 140)} stroke="#1c1c1e" strokeWidth={25} strokeLinecap="round" fill="none" />

            <path d={arc(220, 40)} stroke={BLUE} strokeWidth={4} strokeLinecap="round" fill="none" />
            <path d={arc(40, 140)} stroke="#3a3a3c" strokeWidth={4} fill="none" />

            {BLUE_DOTS.map((d) => {
                const [x, y] = pt(d);
                return <circle key={`b${d}`} cx={x} cy={y} r={4} fill={BLUE} />;
            })}
            {GRAY_DOTS.map((d) => {
                const [x, y] = pt(d);
                return <circle key={`g${d}`} cx={x} cy={y} r={4} fill="#3a3a3c" />;
            })}

            <Node deg={220} icon="bus" color={BLUE} />
            <Node deg={318} icon="bus" color={BLUE} />
            <Node deg={82} icon="walk" color="#ffffff" />
            <Node deg={140} icon="pin" color="#ffffff" bg={BLUE} />
        </svg>
    );

    return (
        <div style={{
            width: size,
            maxWidth: "100%",
            aspectRatio: "1/1",
            position: "relative",
            boxSizing: "border-box",
            background: "#000000",
            backdropFilter: "blur(30px) saturate(180%)",
            WebkitBackdropFilter: "blur(30px) saturate(180%)",
            border: "1px solid rgba(255,255,255,0.22)",
            boxShadow: `
                inset 0 1px 1px rgba(255,255,255,0.25),
                0 8px 15px rgba(0,0,0,0.2),
                0 0 0 1px rgba(255,255,255,0.08)
            `,
        }}>
            <div style={styles.innerContainer}>
                {renderRing()}

                {/* Map Circle using hardcoded @/app/images/map.png */}
                <div style={{
                    ...styles.map,
                    backgroundImage: `url(${bgImageSrc})`,
                }}>
                    {mapSlot}

                    {/* Gradient Overlay & Content Container */}
                    <div style={styles.mapGradientOverlay}>
                        <div style={styles.mapContent}>
                            <svg width="18" height="18" viewBox="0 0 24 24" style={styles.pinIcon}>
                                <path d={ICONS.pin} fill={BLUE} />
                            </svg>
                            <div style={styles.addr}>{address}</div>
                        </div>
                    </div>
                </div>

                {/* ETA and Label positioned between bottom icons */}
                <div style={styles.info}>
                    <div style={styles.eta}>{eta} min</div>
                    <div style={styles.label}>until next stop</div>
                </div>
            </div>
        </div>
    );
}

/* ---------- styles ---------- */
const styles: Record<string, CSSProperties> = {
    innerContainer: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
    },
    ring: {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
    },
    map: {
        position: "absolute",
        left: `${(CX - 58) / VB * 100}%`,
        top: `${(CY - 58) / VB * 100}%`,
        width: `${116 / VB * 100}%`,
        height: `${116 / VB * 100}%`,
        borderRadius: "50%",
        overflow: "hidden",
        backgroundColor: "#1c1c1e",
        backgroundSize: "cover",
        backgroundPosition: "center",
        border: "3px solid #000000",
    },
    mapGradientOverlay: {
        position: "absolute",
        inset: 0,
        background: "linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.5) 30%, rgba(0, 0, 0, 0) 55%)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: "40px",
        zIndex: 2,
    },
    mapContent: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 12px",
        width: "100%",
    },
    pinIcon: {
        width: "24px",
        height: "24px",
        marginBottom: "2px",
        alignSelf: "center",
        // Add these lines for SVG:
        stroke: "#f3f3f3",       // The stroke color (e.g., White)
        strokeWidth: "2px",      // The thickness of the line
    },

    info: {
        position: "absolute",
        left: "22%",
        right: "22%",
        bottom: "6%",
        zIndex: 3,
        textAlign: "center",
        color: "#ffffff",
        pointerEvents: "none",
    },
    eta: {
        fontSize: "clamp(12px, 4vw, 16px)",
        fontWeight: 600,
        letterSpacing: "-0.3px",
        lineHeight: 1,
    },
    label: {
        fontSize: "clamp(10px, 2.2vw, 12px)",
        fontWeight: 500,
        color: "#8e8e93",
        letterSpacing: "-0.2px",
    },
    addr: {
        fontSize: "clamp(12px, 1.8vw, 12px)",
        fontWeight: 500,
        color: "#ffffff",
        textAlign: "center",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        padding: "0 4px",
        width: "100%",
        // Increased stroke width to 1.2px for a wider outline
        WebkitTextStroke: "2px #000000",
        paintOrder: "stroke fill",
        textShadow: "0 1px 2px rgba(0,0,0,0.8)",
    },
};