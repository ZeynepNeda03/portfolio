"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type Story = {
    id: string;
    time: string;
    caption: string;
    bg: string;
};

type Account = {
    id: string;
    name: string;
    avatarColor?: string;
    notificationsOn: boolean;
    stories: Story[];
};

type Pos = { a: number; s: number };
type Anim = { kind: "cube" | "fade"; from: Pos; dir: number; run: boolean };

const W = 169;
const H = 362;
const MAX_MINIS = 4;
const CUBE_MS = 520; // account -> account
const FADE_MS = 240; // story -> story inside one account
const CUBE_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const FADE_EASE = "ease-out";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const DEFAULT_ACCOUNTS: Account[] = [
    {
        id: "1",
        name: "Alex",
        avatarColor: "#764ba2",
        notificationsOn: true,
        stories: [
            { id: "1a", time: "2h ago", caption: "Weekend getaways 🌲", bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
            { id: "1b", time: "2h ago", caption: "Summit by noon ⛰️", bg: "linear-gradient(135deg, #43cea2 0%, #185a9d 100%)" },
            { id: "1c", time: "1h ago", caption: "Campfire time 🔥", bg: "linear-gradient(135deg, #cb2d3e 0%, #ef473a 100%)" },
        ],
    },
    {
        id: "2",
        name: "Sarah",
        avatarColor: "#ff0844",
        notificationsOn: true,
        stories: [
            { id: "2a", time: "4h ago", caption: "Late night coding 💻", bg: "linear-gradient(135deg, #ff0844 0%, #ffb199 100%)" },
            { id: "2b", time: "3h ago", caption: "Coffee refill ☕", bg: "linear-gradient(135deg, #8e2de2 0%, #4a00e0 100%)" },
        ],
    },
    {
        id: "3",
        name: "Mia",
        avatarColor: "#134e5e",
        notificationsOn: true,
        stories: [{ id: "3a", time: "6h ago", caption: "Studio day 🎨", bg: "linear-gradient(135deg, #134e5e 0%, #71b280 100%)" }],
    },
];

export default function StoryWidget({ accounts = DEFAULT_ACCOUNTS, duration = 5000 }: { accounts?: Account[]; duration?: number }) {
    const source = accounts && accounts.length > 0 ? accounts : DEFAULT_ACCOUNTS;
    const list = source.filter((x) => x.notificationsOn && x.stories.length > 0);
    const [pos, setPos] = useState<Pos>({ a: 0, s: 0 });
    const [anim, setAnim] = useState<Anim | null>(null);
    const posRef = useRef<Pos>({ a: 0, s: 0 });
    const listRef = useRef(list);
    listRef.current = list;
    const busy = useRef(false);
    const raf = useRef<number | null>(null);
    const fillRef = useRef<HTMLDivElement | null>(null);
    const stageRef = useRef<HTMLDivElement | null>(null);

    const go = useCallback((d: number) => {
        const l = listRef.current;
        if (busy.current || l.length === 0) return;
        const { a, s } = posRef.current;
        const ca = Math.min(a, l.length - 1);
        let na = ca;
        let ns = s + d;
        let kind: Anim["kind"] = "fade";
        if (ns >= l[ca].stories.length) {
            na = (ca + 1) % l.length;
            ns = 0;
            if (l.length > 1) kind = "cube";
        } else if (ns < 0) {
            na = (ca - 1 + l.length) % l.length;
            ns = 0;
            if (l.length > 1) kind = "cube";
        }
        if (na === ca && ns === s) return;
        busy.current = true;
        posRef.current = { a: na, s: ns };
        setAnim({ kind, from: { a: ca, s }, dir: d, run: false });
        setPos({ a: na, s: ns });
    }, []);

    useIsoLayoutEffect(() => {
        if (!anim || anim.run) return;
        void stageRef.current?.offsetWidth;
        setAnim((x) => (x ? { ...x, run: true } : x));
    }, [anim]);

    useEffect(() => {
        if (!anim || !anim.run) return;
        const t = setTimeout(() => {
            setAnim(null);
            busy.current = false;
        }, (anim.kind === "cube" ? CUBE_MS : FADE_MS) + 40);
        return () => clearTimeout(t);
    }, [anim]);

    // Progress bar runs on the compositor (Web Animations, scaleX) so main-thread work
    // during the cube transition can't make it stutter. onfinish advances the story.
    useEffect(() => {
        const el = fillRef.current;
        if (!el || list.length < 1) return;
        const advance = () => {
            if (busy.current) raf.current = requestAnimationFrame(advance);
            else go(1);
        };
        const fill = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration, easing: "linear", fill: "forwards" });
        fill.onfinish = advance;
        return () => {
            fill.onfinish = null;
            fill.cancel();
            if (raf.current) cancelAnimationFrame(raf.current);
        };
    }, [pos.a, pos.s, duration, go, list.length]);

    if (!list.length) return null;
    const a = Math.min(pos.a, list.length - 1);
    const acc = list[a];
    const s = Math.min(pos.s, acc.stories.length - 1);
    const story = acc.stories[s];
    const pa = anim ? list[Math.min(anim.from.a, list.length - 1)] : null;
    const pstory = pa && anim ? pa.stories[Math.min(anim.from.s, pa.stories.length - 1)] : null;

    const ordered = [...list.slice(a + 1), ...list.slice(0, a + 1)].slice(-MAX_MINIS);

    const layer: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
    const tap: React.CSSProperties = {
        position: "absolute",
        top: 64,
        bottom: 64,
        padding: 0,
        border: 0,
        background: "transparent",
        cursor: "pointer",
    };
    const face: React.CSSProperties = { ...layer, backfaceVisibility: "hidden", willChange: "transform", outline: "1px solid transparent" };

    const renderFace = (x: Account, st: Story, k: number, dim: number) => (
        <>
            <div style={{ ...layer, background: st.bg }} />
            <div
                style={{
                    position: "absolute",
                    width: 200,
                    height: 200,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,.14)",
                    left: -30 + (k % 3) * 40,
                    top: 100 + (k % 2) * 40,
                }}
            />
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 96, background: "linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,0))" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6))" }} />

            <div style={{ position: "absolute", left: 12, right: 12, top: 24, display: "flex", alignItems: "center", gap: 7 }}>
                <div
                    style={{
                        flex: "none",
                        width: 34,
                        height: 34,
                        boxSizing: "border-box",
                        padding: 2,
                        borderRadius: "50%",
                        background: "conic-gradient(#f9ce34,#ee2a7b,#6228d7,#f9ce34)",
                    }}
                >
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            boxSizing: "border-box",
                            borderRadius: "50%",
                            background: "#1b1b1f",
                            border: "2px solid #1b1b1f",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            fontWeight: 700,
                        }}
                    >
                        {x.name.charAt(0)}
                    </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x.name}</span>
                    <span style={{ fontSize: 10, lineHeight: 1.3, color: "rgba(255,255,255,.88)" }}>{st.time}</span>
                </div>
            </div>

            <div style={{ position: "absolute", left: 14, right: 14, bottom: 56, fontSize: 15, fontWeight: 700, lineHeight: 1.25 }}>{st.caption}</div>

            <div style={{ ...layer, background: "#000", opacity: dim, transition: `opacity ${CUBE_MS}ms ${CUBE_EASE}` }} />
        </>
    );

    return (
        <div
            style={{
                position: "relative",
                width: W,
                height: H,
                overflow: "hidden",
                borderRadius: 24,
                background: "#111",
                color: "#fff",
                fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro', sans-serif",
                userSelect: "none",
            }}
        >
            <div ref={stageRef} style={{ ...layer, perspective: 700, pointerEvents: "none" }}>
                {anim && pa && pstory ? (
                    anim.kind === "cube" ? (
                        <div
                            style={{
                                ...layer,
                                transformStyle: "preserve-3d",
                                willChange: "transform",
                                transform: `translateZ(${-W / 2}px) rotateY(${anim.run ? -anim.dir * 90 : 0}deg)`,
                                transition: anim.run ? `transform ${CUBE_MS}ms ${CUBE_EASE}` : "none",
                            }}
                        >
                            <div style={{ ...face, transform: `translateZ(${W / 2}px)` }}>{renderFace(pa, pstory, anim.from.a + anim.from.s, anim.run ? 0.55 : 0)}</div>
                            <div style={{ ...face, transform: `rotateY(${anim.dir * 90}deg) translateZ(${W / 2}px)` }}>{renderFace(acc, story, a + s, anim.run ? 0 : 0.55)}</div>
                        </div>
                    ) : (
                        <>
                            <div style={layer}>{renderFace(pa, pstory, anim.from.a + anim.from.s, 0)}</div>
                            <div style={{ ...layer, opacity: anim.run ? 1 : 0, transition: `opacity ${FADE_MS}ms ${FADE_EASE}` }}>{renderFace(acc, story, a + s, 0)}</div>
                        </>
                    )
                ) : (
                    <div style={layer}>{renderFace(acc, story, a + s, 0)}</div>
                )}
            </div>

            <button type="button" aria-label="Previous story" onClick={() => go(-1)} style={{ ...tap, left: 0, width: 56 }} />
            <button type="button" aria-label="Next story" onClick={() => go(1)} style={{ ...tap, right: 0, width: 113 }} />

            <div style={{ position: "absolute", left: 12, right: 12, top: 12, display: "flex", gap: 5, pointerEvents: "none" }}>
                {list.map((x, ai) => (
                    <div key={x.id} style={{ flex: 1, display: "flex", gap: 2 }}>
                        {x.stories.map((st, si) => {
                            const isCur = ai === a;
                            const done = isCur && si < s;
                            const active = isCur && si === s;
                            return (
                                <div key={st.id} style={{ flex: 1, height: 3, borderRadius: 2, background: `rgba(255,255,255,${isCur ? 0.6 : 0.2})`, overflow: "hidden" }}>
                                    <div
                                        ref={active ? fillRef : undefined}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            background: "#fff",
                                            transformOrigin: "left center",
                                            transform: done ? "scaleX(1)" : "scaleX(0)",
                                            willChange: active ? "transform" : undefined,
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

            <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, display: "flex", justifyContent: "flex-end", pointerEvents: "none" }}>
                {ordered.map((x, i) => {
                    const isCur = x.id === acc.id;
                    return (
                        <div
                            key={x.id}
                            style={{
                                position: "relative",
                                zIndex: i,
                                marginLeft: i === 0 ? 0 : -8,
                                width: 26,
                                height: 26,
                                boxSizing: "border-box",
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 10,
                                fontWeight: 700,
                                background: x.avatarColor ?? "#444",
                                border: isCur ? "2px solid #fff" : "2px solid #111",
                                filter: isCur ? "none" : "brightness(.8)",
                            }}
                        >
                            {x.name.charAt(0)}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}