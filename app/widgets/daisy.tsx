'use client';

import React, { useEffect, useMemo, useState } from 'react';

interface DaisyWidgetProps {
    minPetals?: number;
    maxPetals?: number;
    onResult?: (lovesMe: boolean) => void;
}

const DESIGN_BOX = 180;
const PAD = 16;
const HEAD_H = 16;
const HEAD_MB = 6;

const LOVE = '#FF4D8D';
const NOT = '#8E8E93';
const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const CX = 74;
const CY = 67;
const R = 64;

interface Petal {
    angle: number;
    d: string;
    veins: string;
    dx: number;
    dy: number;
    spin: number;
    plucked: boolean;
}

const f = (n: number) => n.toFixed(2);

const makePetals = (min: number, max: number, avoid?: number): Petal[] => {
    let n = min + Math.floor(Math.random() * (max - min + 1));
    // never repeat the previous count, so every new daisy differs
    while (n === avoid && max > min) n = min + Math.floor(Math.random() * (max - min + 1));
    const petals = Array.from({ length: n }, (_, i) => {
        const L = R - 6 + Math.random() * 10;
        const w = 7.5 + Math.random() * 2.5;
        const lean = (Math.random() - 0.5) * 3; // slight asymmetry at the tip
        const d =
            `M0 -14 C${f(-w * 0.6)} -24 ${f(-w)} ${f(-L * 0.45)} ${f(-w * 0.9)} ${f(-L * 0.75)} ` +
            `C${f(-w * 0.8)} ${f(-L * 0.92)} ${f(-w * 0.3 + lean)} ${f(-L)} ${f(lean)} ${f(-L)} ` +
            `C${f(w * 0.3 + lean)} ${f(-L)} ${f(w * 0.8)} ${f(-L * 0.92)} ${f(w * 0.9)} ${f(-L * 0.75)} ` +
            `C${f(w)} ${f(-L * 0.45)} ${f(w * 0.6)} -24 0 -14Z`;
        const veins = [-0.45, -0.15, 0.15, 0.45]
            .map((k) => `M0 -17 Q${f(w * k * 0.6)} ${f(-L * 0.5)} ${f(w * k * 0.85 + lean * 0.5)} ${f(-L * 0.9)}`)
            .join(' ');
        return {
            angle: (360 / n) * i + (Math.random() * 5 - 2.5),
            d,
            veins,
            dx: Math.random() * 60 - 30,
            dy: 85 + Math.random() * 25,
            spin: Math.random() * 360 - 180,
            plucked: false
        };
    });
    return petals;
};

// Seed-head florets laid out on a golden-angle spiral
const FLORETS = (() => {
    const out: { x: number; y: number; r: number; fill: string }[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const N = 280;
    for (let i = 1; i <= N; i++) {
        const t = Math.sqrt(i / N);
        // jitter only the outermost florets so the edge is slightly ragged
        const rad = 1.2 * Math.sqrt(i) + (t > 0.93 ? (((i * 7) % 5) - 2) * 0.22 : 0);
        const a = i * golden;
        let fill: string;
        if (t < 0.16) fill = '#E08400';
        else if (t < 0.5) fill = i % 2 ? '#F29A00' : '#F7A400';
        else fill = i % 2 ? '#FFB61A' : '#FFC233';
        out.push({
            x: Math.cos(a) * rad,
            y: Math.sin(a) * rad,
            r: 1.12,
            fill
        });
    }
    return out;
})();

const DaisyWidget: React.FC<DaisyWidgetProps> = ({ minPetals = 15, maxPetals = 25, onResult }) => {
    // Generated on the client after mount, so SSR can't freeze one count
    const [petals, setPetals] = useState<Petal[]>([]);
    const [count, setCount] = useState(0);
    const [wiggle, setWiggle] = useState(0);

    useEffect(() => {
        setPetals(makePetals(minPetals, maxPetals));
    }, [minPetals, maxPetals]);

    const total = petals.length;
    const finished = total > 0 && count === total;
    const lovesMe = count % 2 === 1;

    const label = useMemo(() => {
        if (count === 0) return { text: 'Pluck a petal', color: NOT };
        return lovesMe ? { text: 'Loves me', color: LOVE } : { text: 'Loves me not', color: NOT };
    }, [count, lovesMe]);

    const tap = () => {
        if (!total) return;
        if (finished) {
            setPetals(makePetals(minPetals, maxPetals, total));
            setCount(0);
            return;
        }
        const remaining = petals.map((p, i) => (p.plucked ? -1 : i)).filter((i) => i >= 0);
        const pick = remaining[Math.floor(Math.random() * remaining.length)];
        setPetals((prev) => prev.map((p, i) => (i === pick ? { ...p, plucked: true } : p)));
        const next = count + 1;
        setCount(next);
        setWiggle((w) => w + 1);
        if (next === total) onResult?.(next % 2 === 1);
    };

    return (
        <div
            role="button"
            tabIndex={0}
            aria-label={finished ? `${label.text}. Tap to grow a new daisy` : 'Pluck a daisy petal'}
            onClick={tap}
            onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    tap();
                }
            }}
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
                cursor: 'pointer',
                outline: 'none',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                WebkitTapHighlightColor: 'transparent',
                touchAction: 'manipulation'
            }}
        >
            <style>{`
                @keyframes dz-sway {
                    0% { transform: rotate(0deg); }
                    30% { transform: rotate(-2.5deg); }
                    65% { transform: rotate(1.5deg); }
                    100% { transform: rotate(0deg); }
                }
            `}</style>

            {/* Header */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexShrink: 0,
                    height: HEAD_H,
                    marginBottom: HEAD_MB,
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    position: 'relative',
                    zIndex: 2
                }}
            >
                <span style={{ color: label.color, transition: 'color 0.2s ease' }}>{label.text}</span>
                <span style={{ color: '#8E8E93', fontFamily: 'monospace, "Courier New", sans-serif' }}>
                    {!total ? '' : finished ? '↻' : total - count}
                </span>
            </div>

            <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
                <svg viewBox="0 0 148 134" width="100%" height="100%" style={{ overflow: 'visible' }}>
                    <defs>
                        <linearGradient id="dz-petal" x1="0" y1="1" x2="0" y2="0">
                            <stop offset="0" stopColor="#D9DCDF" />
                            <stop offset="0.35" stopColor="#F4F5F6" />
                            <stop offset="1" stopColor="#FFFFFF" />
                        </linearGradient>
                        <radialGradient id="dz-center" cx="0.5" cy="0.5" r="0.5">
                            <stop offset="0" stopColor="#FFC21A" />
                            <stop offset="0.75" stopColor="#FFB000" />
                            <stop offset="1" stopColor="#E88A00" />
                        </radialGradient>
                        <radialGradient id="dz-shadow" cx="0.5" cy="0.5" r="0.5">
                            <stop offset="0.55" stopColor="#000" stopOpacity="0.28" />
                            <stop offset="1" stopColor="#000" stopOpacity="0" />
                        </radialGradient>
                    </defs>

                    <g
                        key={wiggle}
                        style={{
                            transformOrigin: `${CX}px ${CY}px`,
                            animation: wiggle ? 'dz-sway 0.45s ease-out' : undefined
                        }}
                    >
                        <g transform={`translate(${CX} ${CY})`}>
                            {petals.map((p, i) => (
                                <g
                                    key={i}
                                    style={{
                                        transformOrigin: '0px 0px',
                                        transform: p.plucked
                                            ? `translate(${p.dx}px, ${p.dy}px) rotate(${p.angle + p.spin}deg)`
                                            : `translate(0px, 0px) rotate(${p.angle}deg)`,
                                        opacity: p.plucked ? 0 : 1,
                                        transition: p.plucked
                                            ? 'transform 1.2s cubic-bezier(.4,0,.8,.6), opacity 1.2s ease-in'
                                            : 'transform 0.5s ease, opacity 0.4s ease'
                                    }}
                                >
                                    <path d={p.d} fill="url(#dz-petal)" stroke="rgba(0,0,0,0.16)" strokeWidth="0.6" />
                                    <path d={p.veins} fill="none" stroke="rgba(120,125,135,0.22)" strokeWidth="0.45" />
                                </g>
                            ))}

                            {/* Soft shadow where the head sits on the petals */}
                            <circle r="25" fill="url(#dz-shadow)" />

                            {/* Seed head: dense domed florets */}
                            <circle r="19.5" fill="#C97800" />
                            {FLORETS.map((c, i) => (
                                <circle key={i} cx={f(c.x)} cy={f(c.y)} r={f(c.r)} fill={c.fill} />
                            ))}
                            {FLORETS.map((c, i) => (
                                <circle
                                    key={`h${i}`}
                                    cx={f(c.x - 0.3)}
                                    cy={f(c.y - 0.35)}
                                    r="0.42"
                                    fill="#FFE58A"
                                    opacity="0.65"
                                />
                            ))}
                        </g>
                    </g>
                </svg>
            </div>
        </div>
    );
};

export default DaisyWidget;