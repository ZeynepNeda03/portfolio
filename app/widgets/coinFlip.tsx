"use client";

import React, { useRef, useState } from "react";

const DURATION = 1400;
const THICKNESS = 8; // coin edge thickness in px
const TILT = 20; // resting tilt (deg) so the edge is visible

const LABELS = {
    heads: "Heads",
    tails: "Tails",
    idle: "Heads or tails?",
    flipping: "Flipping…",
};

type Side = "heads" | "tails";

const sfProFont =
    '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const polar = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
};

const starPoints = (cx: number, cy: number, ro: number, ri: number) =>
    Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 === 0 ? ro : ri;
        const a = ((i * 36 - 90) * Math.PI) / 180;
        return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
    }).join(" ");

// Laurel leaves along the gold ring
const leaves = (from: number, to: number, step: number) => {
    const out: { cx: number; cy: number; rot: number }[] = [];
    let i = 0;
    for (let d = from; d <= to; d += step, i++) {
        const [cx, cy] = polar(42 + (i % 2 === 0 ? 1.6 : -1.6), d);
        out.push({ cx, cy, rot: d + (i % 2 === 0 ? -25 : 25) });
    }
    return out;
};
const LEAVES = [...leaves(232, 308, 6), ...leaves(52, 128, 6)];

const GOLD_DARK = "#8a6508";
const SILVER_DARK = "#6f7279";

// Ring text path: clockwise from lower-left, over the top, to lower-right
const [rx0, ry0] = polar(40, 215);
const [rx1, ry1] = polar(40, 145);
const RING_PATH = `M ${rx0.toFixed(2)} ${ry0.toFixed(2)} A 40 40 0 1 1 ${rx1.toFixed(2)} ${ry1.toFixed(2)}`;

function Ornament() {
    return (
        <g fill="none" stroke="#9a9da4" strokeWidth="1.1" strokeLinecap="round">
            <path d="M38 36 q-7 -5 -2 -10 q6 -3 8 3 q-5 0 -4 4" />
            <path d="M36 46 q-9 -1 -8 7 q2 6 9 3 q4 -3 0 -6" />
            <path d="M38 58 q-6 2 -4 8 q4 4 9 0" />
            <path d="M32 40 q-4 2 -2 6" />
        </g>
    );
}

function CoinFace({
    side,
    portraitSrc,
}: {
    side: Side;
    portraitSrc?: string;
}) {
    const id = side;
    return (
        <svg
            viewBox="0 0 100 100"
            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform:
                    side === "tails"
                        ? `rotateY(180deg) translateZ(${THICKNESS / 2}px)`
                        : `translateZ(${THICKNESS / 2}px)`,
            }}
        >
            <defs>
                <linearGradient id={`gold-${id}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fbe08a" />
                    <stop offset="0.5" stopColor="#dca51c" />
                    <stop offset="1" stopColor="#a87908" />
                </linearGradient>
                <radialGradient id={`silver-${id}`} cx="0.3" cy="0.28" r="0.95">
                    <stop offset="0" stopColor="#f6f7f9" />
                    <stop offset="0.55" stopColor="#c6c9cf" />
                    <stop offset="1" stopColor="#9a9da4" />
                </radialGradient>
                <mask id={`moon-${id}`}>
                    <rect width="100" height="100" fill="white" />
                    <circle cx="51.4" cy="11.5" r="3.5" fill="black" />
                </mask>
                <clipPath id={`clip-${id}`}>
                    <circle cx="50" cy="50" r="33" />
                </clipPath>
                <linearGradient id={`gloss-${id}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
                    <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
                    <stop offset="0.55" stopColor="#000" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.28" />
                </linearGradient>
            </defs>

            {/* gold outer ring */}
            <circle cx="50" cy="50" r="48" fill={`url(#gold-${id})`} />
            <circle cx="50" cy="50" r="47" fill="none" stroke="#fff" strokeOpacity="0.45" />
            <circle cx="50" cy="50" r="38" fill="none" stroke={GOLD_DARK} strokeOpacity="0.5" />

            {/* silver center */}
            <circle cx="50" cy="50" r="36" fill={`url(#silver-${id})`} />
            <circle cx="50" cy="50" r="36" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8" />

            {side === "tails" ? (
                <>
                    {/* crescent + star */}
                    <circle cx="48.6" cy="11.5" r="4.3" fill={GOLD_DARK} mask={`url(#moon-${id})`} />
                    <polygon points={starPoints(55, 11.5, 2.6, 1.1)} fill={GOLD_DARK} />

                    {/* laurel */}
                    {LEAVES.map((l, i) => (
                        <ellipse
                            key={i}
                            cx={l.cx}
                            cy={l.cy}
                            rx="3.3"
                            ry="1.4"
                            fill={GOLD_DARK}
                            fillOpacity="0.7"
                            transform={`rotate(${l.rot} ${l.cx} ${l.cy})`}
                        />
                    ))}

                    {/* year */}
                    <text
                        x="50"
                        y="93.5"
                        textAnchor="middle"
                        fontFamily={sfProFont}
                        fontSize="5.5"
                        fontWeight="700"
                        fill={GOLD_DARK}
                    >
                        2009
                    </text>

                    {/* ornaments */}
                    <Ornament />
                    <g transform="translate(100,0) scale(-1,1)">
                        <Ornament />
                    </g>

                    {/* big 1 */}
                    <text
                        x="50"
                        y="63"
                        textAnchor="middle"
                        fontFamily={sfProFont}
                        fontSize="50"
                        fontWeight="800"
                        fill="#b4b7be"
                        stroke={SILVER_DARK}
                        strokeWidth="0.9"
                    >
                        1
                    </text>

                    {/* TÜRK LİRASI along the bottom */}
                    <path id="lira-arc" d="M 20 50 A 30 30 0 0 0 80 50" fill="none" />
                    <text
                        fontFamily={sfProFont}
                        fontSize="6.2"
                        fontWeight="700"
                        letterSpacing="1.6"
                        fill={SILVER_DARK}
                    >
                        <textPath href="#lira-arc" startOffset="50%" textAnchor="middle">
                            TÜRK LİRASİ
                        </textPath>
                    </text>
                </>
            ) : (
                <>
                    {/* TÜRKİYE CUMHURİYETİ around the ring */}
                    <path id="ring-arc" d={RING_PATH} fill="none" />
                    <text
                        fontFamily={sfProFont}
                        fontSize="8.2"
                        fontWeight="800"
                        letterSpacing="2.4"
                        fill={GOLD_DARK}
                    >
                        <textPath href="#ring-arc" startOffset="50%" textAnchor="middle">
                            TÜRKİYE CUMHURİYETİ
                        </textPath>
                    </text>
                    <circle cx="50" cy="91" r="1.9" fill={GOLD_DARK} />

                    {/* center: plug in your own artwork via portraitSrc */}
                    {portraitSrc ? (
                        <image
                            href={portraitSrc}
                            x="17"
                            y="17"
                            width="66"
                            height="66"
                            preserveAspectRatio="xMidYMid slice"
                            clipPath={`url(#clip-${id})`}
                        />
                    ) : (
                        <circle
                            cx="50"
                            cy="50"
                            r="30"
                            fill="none"
                            stroke={SILVER_DARK}
                            strokeOpacity="0.35"
                            strokeWidth="0.8"
                        />
                    )}
                </>
            )}
            {/* gloss */}
            <circle cx="50" cy="50" r="48" fill={`url(#gloss-${id})`} pointerEvents="none" />
        </svg>
    );
}

export default function CoinFlipWidget({
    portraitSrc,
}: {
    portraitSrc?: string;
}) {
    const [rotation, setRotation] = useState(0);
    const [flipping, setFlipping] = useState(false);
    const [result, setResult] = useState<Side | null>(null);
    const liftRef = useRef<HTMLDivElement>(null);
    const tiltRef = useRef<HTMLDivElement>(null);
    const shadowRef = useRef<HTMLDivElement>(null);

    const flip = () => {
        if (flipping) return;

        const isHeads = Math.random() < 0.5;
        const base = Math.ceil(rotation / 360) * 360;
        const next = base + 360 * 5 + (isHeads ? 0 : 180);

        setFlipping(true);
        setResult(null);
        setRotation(next);

        liftRef.current?.animate(
            [
                { transform: "translateY(0) scale(1)" },
                { transform: "translateY(-32px) scale(1.15)", offset: 0.5 },
                { transform: "translateY(0) scale(1)" },
            ],
            { duration: DURATION, easing: "ease-in-out" }
        );

        // tumble end-over-end while in the air
        tiltRef.current?.animate(
            [
                { transform: `rotateX(${TILT}deg)` },
                { transform: `rotateX(${TILT + 360}deg)` },
            ],
            { duration: DURATION, easing: "cubic-bezier(0.22, 0.8, 0.3, 1)" }
        );

        // shadow shrinks and fades as the coin rises
        shadowRef.current?.animate(
            [
                { transform: "scale(1)", opacity: 0.45 },
                { transform: "scale(0.6)", opacity: 0.15, offset: 0.5 },
                { transform: "scale(1)", opacity: 0.45 },
            ],
            { duration: DURATION, easing: "ease-in-out" }
        );

        setTimeout(() => {
            setResult(isHeads ? "heads" : "tails");
            setFlipping(false);
        }, DURATION);
    };

    const title = flipping
        ? LABELS.flipping
        : result
            ? LABELS[result]
            : LABELS.idle;

    return (
        <div
            onClick={flip}
            style={{
                width: "100%",
                maxWidth: "320px",
                aspectRatio: "1 / 1",
                position: "relative",
                overflow: "hidden",
                boxSizing: "border-box",
                fontFamily: sfProFont,
                userSelect: "none",
                background:
                    "linear-gradient(0deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.04)), #101010",
                backgroundBlendMode: "luminosity, plus-lighter",
                boxShadow:
                    "1.25px 0px 0px -0.75px #D0D0D0, -1.25px 0px 0px -0.75px #D0D0D0, 0px 0px 0px 0.5px #CCCCCC, 0px 8px 15px rgba(0, 0, 0, 0.02)",
                borderRadius: "28px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px",
                cursor: flipping ? "default" : "pointer",
                padding: "24px",
            }}
        >
            {/* RESULT */}
            <div
                style={{
                    color: "#f3f3f3",
                    fontSize: 16,
                    fontWeight: 550,
                    letterSpacing: "-0.5px",
                    opacity: flipping || !result ? 0.6 : 1,
                    transition: "opacity 200ms",
                    textAlign: "center",
                    flexShrink: 0,
                }}
            >
                {title}
            </div>

            {/* COIN AREA CONTAINER - Centered precisely */}
            <div
                style={{
                    position: "relative",
                    width: 96,
                    height: 96,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                }}
            >
                {/* SHADOW */}
                <div
                    ref={shadowRef}
                    style={{
                        position: "absolute",
                        bottom: -10,
                        width: 70,
                        height: 12,
                        borderRadius: "50%",
                        background: "radial-gradient(ellipse, #000 0%, transparent 70%)",
                        opacity: 0.45,
                        pointerEvents: "none",
                    }}
                />

                {/* COIN */}
                <div
                    ref={liftRef}
                    style={{
                        width: 96,
                        height: 96,
                        perspective: 700,
                        position: "relative",
                        zIndex: 1,
                    }}
                >
                    <div
                        ref={tiltRef}
                        style={{
                            width: "100%",
                            height: "100%",
                            position: "relative",
                            transformStyle: "preserve-3d",
                            transform: `rotateX(${TILT}deg)`,
                        }}
                    >
                        <div
                            style={{
                                width: "100%",
                                height: "100%",
                                position: "relative",
                                transformStyle: "preserve-3d",
                                transform: `rotateY(${rotation}deg)`,
                                transition: `transform ${DURATION}ms cubic-bezier(0.22, 0.8, 0.3, 1)`,
                            }}
                        >
                            {/* edge: stacked discs between the two faces */}
                            {Array.from({ length: THICKNESS - 1 }, (_, i) => (
                                <div
                                    key={i}
                                    style={{
                                        position: "absolute",
                                        inset: 0,
                                        borderRadius: "50%",
                                        background: i % 2 === 0 ? "#d9a21b" : "#a87908",
                                        transform: `translateZ(${-THICKNESS / 2 + 1 + i}px)`,
                                    }}
                                />
                            ))}
                            <CoinFace side="heads" portraitSrc={portraitSrc} />
                            <CoinFace side="tails" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}