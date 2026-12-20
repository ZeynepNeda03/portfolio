"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

// Album artwork
import takeMeAwayArt from "@/app/images/takeMeAway.png";
import watchMeArt from "@/app/images/watchMe.png";
import swarmOfFishArt from "@/app/images/swarmFish.jpg";

interface Track {
    title: string;
    artist: string;
    duration: string;
    durationSec: number;
    audioSrc: string;
    artwork: any;
}

const playlist: Track[] = [
    {
        title: "Take Me Away",
        artist: "Lash",
        duration: "4:20",
        durationSec: 260,
        audioSrc: "/mp3/takeMeAway.mp3",
        artwork: takeMeAwayArt,
    },
    {
        title: "Watch Me",
        artist: "K/DA",
        duration: "3:15",
        durationSec: 195,
        audioSrc: "/mp3/watchMe.mp3",
        artwork: watchMeArt,
    },
    {
        title: "Swarm of Fish",
        artist: "PianoPassion",
        duration: "2:50",
        durationSec: 170,
        audioSrc: "/mp3/swarmFish.mp3",
        artwork: swarmOfFishArt,
    },
];

export default function MusicPlayerWidget() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTimeSec, setCurrentTimeSec] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const currentTrack = playlist[currentIndex];

    // Responsive breakpoint
    useEffect(() => {
        const mediaQuery = window.matchMedia("(max-width: 640px)");
        const updateMobile = () => setIsMobile(mediaQuery.matches);

        updateMobile();
        mediaQuery.addEventListener("change", updateMobile);

        return () => {
            mediaQuery.removeEventListener("change", updateMobile);
        };
    }, []);

    // SVG Geometry
    const CX = 160;
    const CY = 138;
    const R = 116;

    const pt = (angle: number) => {
        const rad = (angle * Math.PI) / 180;
        return {
            x: CX + R * Math.sin(rad),
            y: CY - R * Math.cos(rad),
        };
    };

    const getProgressAngle = () => {
        const progress = Math.min(
            currentTimeSec / currentTrack.durationSec,
            1
        );
        const span = 138;
        let angle = 260 + progress * span;

        if (angle >= 360) angle -= 360;
        return angle;
    };

    const arc = (start: number, end: number) => {
        const p1 = pt(start);
        const p2 = pt(end);
        const span = (end - start + 360) % 360;
        const largeArc = span > 180 ? 1 : 0;

        return `M ${p1.x} ${p1.y} A ${R} ${R} 0 ${largeArc} 1 ${p2.x} ${p2.y}`;
    };

    const formatTime = (sec: number) => {
        const mins = Math.floor(sec / 60);
        const secs = Math.floor(sec % 60);
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    // Play / Pause
    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current
                .play()
                .catch((e) => console.log("Playback error:", e));
            setIsPlaying(true);
        }
    };

    // Next track
    const handleNext = () => {
        const nextIndex = (currentIndex + 1) % playlist.length;
        setCurrentIndex(nextIndex);
        setCurrentTimeSec(0);
        setIsPlaying(true);
    };

    // Previous track
    const handlePrev = () => {
        const prevIndex =
            (currentIndex - 1 + playlist.length) % playlist.length;
        setCurrentIndex(prevIndex);
        setCurrentTimeSec(0);
        setIsPlaying(true);
    };

    // Audio lifecycle
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.pause();
        }

        const audio = new Audio(currentTrack.audioSrc);
        audioRef.current = audio;

        audio.ontimeupdate = () => {
            setCurrentTimeSec(audio.currentTime);
        };

        audio.onended = () => {
            handleNext();
        };

        if (isPlaying) {
            audio.play().catch(() => setIsPlaying(false));
        }

        return () => {
            audio.pause();
        };
    }, [currentIndex]);

    const sfProFont =
        '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif';

    return (
        <div
            style={{
                width: "100%",
                maxWidth: "320px",
                aspectRatio: "1 / 1",
                position: "relative",
                overflow: "hidden",
                boxSizing: "border-box",
                borderRadius: "24px",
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
            }}
        >
            {/* Progress Ring */}
            <svg
                viewBox="0 0 320 320"
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    zIndex: 1,
                    pointerEvents: "none",
                }}
            >
                <path
                    d={arc(260, 100)}
                    fill="none"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="12"
                    strokeLinecap="round"
                />

                <path
                    d={arc(260, getProgressAngle())}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="12"
                    strokeLinecap="round"
                />
            </svg>

            {/* Album Artwork - Centered */}
            <div
                style={{
                    position: "absolute",
                    top: isMobile ? "20px" : "18px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "106px",
                    height: "106px",
                    aspectRatio: "1 / 1",
                    borderRadius: "50%",
                    overflow: "hidden",
                    zIndex: 2,
                }}
            >
                <Image
                    key={currentTrack.title}
                    src={currentTrack.artwork}
                    alt={`${currentTrack.title} ${currentTrack.artist}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 96px, 114px"
                    style={{
                        objectFit: "cover",
                        filter: "brightness(0.65) contrast(1.1)",
                    }}
                />

                {/* Artwork Gradient */}
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background:
                            "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 25%, transparent 55%)",
                        pointerEvents: "none",
                        zIndex: 1,
                    }}
                />
            </div>

            {/* Track Information */}
            <div
                style={{
                    position: "absolute",
                    top: "32%",
                    left: 0,
                    width: "100%",
                    zIndex: 3,
                    textAlign: "center",
                    padding: "0 12px",
                    boxSizing: "border-box",
                }}
            >
                <h2
                    style={{
                        color: "#fff",
                        fontSize: isMobile ? "16px" : "18px",
                        fontWeight: 500,
                        letterSpacing: "-0.6px",
                        lineHeight: 1.2,
                        margin: 0,
                    }}
                >
                    {currentTrack.title}
                </h2>

                <p
                    style={{
                        color: "#f3f3f3",
                        opacity: 0.6,
                        fontSize: "12px",
                        fontWeight: 400,
                        margin: "2px 0 0 0",
                    }}
                >
                    {currentTrack.artist}
                </p>
            </div>

            {/* Timestamps */}
            <div
                style={{
                    position: "absolute",
                    left: "7%",
                    right: "7%",
                    bottom: "36%",
                    zIndex: 3,
                    display: "flex",
                    justifyContent: "space-between",
                    color: "#fff",
                    opacity: 0.85,
                    fontSize: "13px",
                    fontWeight: 500,
                    fontVariantNumeric: "tabular-nums",
                    textShadow: "0 1px 3px rgba(0,0,0,0.5)",
                }}
            >
                <span>{formatTime(currentTimeSec)}</span>
                <span>{currentTrack.duration}</span>
            </div>

            {/* Controls */}
            <div
                style={{
                    position: "absolute",
                    bottom: "7.5%",
                    left: 0,
                    width: "100%",
                    zIndex: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                }}
            >
                {/* Previous */}
                <button
                    onClick={handlePrev}
                    aria-label="Previous Track"
                    style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "50%",
                        background: "#f3f3f3",
                        opacity: 0.4,
                        border: "none",
                        color: "#000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        transform: "translateY(-8px)",
                    }}
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                    </svg>
                </button>

                {/* Play / Pause */}
                <button
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "50%",
                        background: "#fff",
                        border: "none",
                        color: "#000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                    }}
                >
                    {isPlaying ? (
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <rect x="6" y="5" width="4" height="14" rx="0.5" />
                            <rect x="14" y="5" width="4" height="14" rx="0.5" />
                        </svg>
                    ) : (
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    )}
                </button>

                {/* Next */}
                <button
                    onClick={handleNext}
                    aria-label="Next Track"
                    style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "50%",
                        background: "#f3f3f3",
                        opacity: 0.4,
                        border: "none",
                        color: "#000",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        transform: "translateY(-8px)",
                    }}
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                </button>
            </div>
        </div>
    );
}