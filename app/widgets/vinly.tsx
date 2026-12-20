"use client";

import React, { useState, useRef, useEffect, type PointerEvent } from "react";
import Image from "next/image";

// Album artwork imports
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

const fmt = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Geometry (ViewBox: 400x400 - Square Widget)
const VB_W = 400;
const VB_H = 400;
const CX = 120; 
const CY = 210; // Shifted slightly down to give room for text on top
const R_RECORD = 210;
const R_LABEL = 95;
const R_OUTER = 200;
const R_INNER = 100;
const PIVOT = { x: 344, y: 56 };
const ARM_LEN = 280;
const REST_ANGLE = 90;

const D = Math.hypot(CX - PIVOT.x, CY - PIVOT.y);
const PHI = Math.atan2(CY - PIVOT.y, CX - PIVOT.x);

function armAngleForRadius(r: number) {
  const cosA = (ARM_LEN ** 2 + D ** 2 - r ** 2) / (2 * ARM_LEN * D);
  const clampedCos = Math.min(1, Math.max(-1, cosA));
  const a = Math.acos(clampedCos);
  return ((PHI - a) * 180) / Math.PI;
}

const timeWrapStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "100%",
};

const timePillStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "22px",
  fontWeight: 600,
  padding: "2px 6px",
  borderRadius: "999px",
  fontVariantNumeric: "tabular-nums",
};

export default function MusicPlayerWidget() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingArm = useRef(false);
  const dragStartPos = useRef<{ x: number; y: number } | null>(null);
  const [scrubbing, setScrubbing] = useState(false);

  const currentTrack = playlist[currentIndex];
  const clampedProgress = Math.min(
    1,
    Math.max(0, currentTimeSec / currentTrack.durationSec)
  );

  const currentRadius = R_OUTER - clampedProgress * (R_OUTER - R_INNER);
  const live = isPlaying || scrubbing;
  const angle = live ? armAngleForRadius(currentRadius) : REST_ANGLE;

  // Audio lifecycle
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(currentTrack.audioSrc);
    audioRef.current = audio;

    audio.ontimeupdate = () => {
      if (!scrubbing) {
        setCurrentTimeSec(audio.currentTime);
      }
    };

    audio.onended = () => {
      setCurrentIndex((prev) => (prev + 1) % playlist.length);
      setCurrentTimeSec(0);
      setIsPlaying(true);
    };

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }

    return () => {
      audio.pause();
    };
  }, [currentIndex]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((e) => console.log("Playback error:", e));
      setIsPlaying(true);
    }
  };

  const toSvgCoords = (e: PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const k = VB_W / rect.width;
    return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k };
  };

  const updateSeekFromCoords = (x: number, y: number) => {
    const r = Math.hypot(x - CX, y - CY);
    const calculatedProgress = (R_OUTER - r) / (R_OUTER - R_INNER);
    const newProg = Math.min(1, Math.max(0, calculatedProgress));
    const newSec = newProg * currentTrack.durationSec;
    setCurrentTimeSec(newSec);
    if (audioRef.current) {
      audioRef.current.currentTime = newSec;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    const coords = toSvgCoords(e);
    dragStartPos.current = coords;
    const r = Math.hypot(coords.x - CX, coords.y - CY);
    if (r <= R_RECORD) {
      draggingArm.current = true;
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragStartPos.current) return;
    const coords = toSvgCoords(e);

    if (
      !scrubbing &&
      Math.hypot(
        coords.x - dragStartPos.current.x,
        coords.y - dragStartPos.current.y
      ) > 4
    ) {
      setScrubbing(true);
    }

    if (scrubbing || draggingArm.current) {
      updateSeekFromCoords(coords.x, coords.y);
    }
  };

  const onPointerUp = () => {
    if (dragStartPos.current && !scrubbing) {
      togglePlay();
    }
    dragStartPos.current = null;
    draggingArm.current = false;
    setScrubbing(false);
  };

  const grooves = [];
  for (let r = R_LABEL + 4; r < R_RECORD - 4; r += 5) {
    grooves.push(
      <circle
        key={r}
        cx={CX}
        cy={CY}
        r={r}
        fill="none"
        stroke="#ffffff"
        strokeOpacity={0.06}
        strokeWidth={1}
      />
    );
  }

  const sfProFont =
    '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif';

  const labelClass = `rw-label ${live ? "rw-live" : ""} ${
    scrubbing ? "rw-arm-scrubbing" : ""
  }`;
  const labelStyle: React.CSSProperties = {
    transform: `rotate(${-angle}deg)`,
    transformOrigin: "0px 0px",
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "360px",
        aspectRatio: "1 / 1",
        position: "relative",
        overflow: "hidden",
        boxSizing: "border-box",
        fontFamily: sfProFont,
        userSelect: "none",
        backgroundColor: "#222327",
        boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
        margin: "0 auto",
      }}
    >
      <style>{`
        @keyframes rw-spin { to { transform: rotate(360deg); } }
        .rw-disc { transform-origin: ${CX}px ${CY}px; animation: rw-spin 3s linear infinite; }
        .rw-arm { transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1); }
        .rw-arm.rw-live { transition: transform 0.1s linear; }
        .rw-arm-scrubbing { transition: none !important; }
        .rw-label { transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1); }
        .rw-label.rw-live { transition: transform 0.1s linear; }
        .rw-label.rw-arm-scrubbing { transition: none !important; }
      `}</style>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        width="100%"
        height="100%"
        style={{
          touchAction: "none",
          display: "block",
          cursor: scrubbing ? "grabbing" : "pointer",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          dragStartPos.current = null;
          setScrubbing(false);
        }}
      >
        <defs>
          <clipPath id="vinyl-label-clip">
            <circle cx={CX} cy={CY} r={R_LABEL} />
          </clipPath>
        </defs>

        {/* Outer rim */}
        <circle cx={CX} cy={CY} r={R_RECORD + 3} fill="#0a0a0b" />

        {/* Record Disc */}
        <g
          className="rw-disc"
          style={{ animationPlayState: isPlaying ? "running" : "paused" }}
        >
          <circle cx={CX} cy={CY} r={R_RECORD} fill="#141417" />
          {grooves}

          {/* Vinyl glare / light reflection */}
          <path
            d={`M ${CX} ${CY} L ${CX + R_RECORD * Math.cos(-0.4)} ${
              CY + R_RECORD * Math.sin(-0.4)
            } A ${R_RECORD} ${R_RECORD} 0 0 1 ${
              CX + R_RECORD * Math.cos(0.4)
            } ${CY + R_RECORD * Math.sin(0.4)} Z`}
            fill="#ffffff"
            fillOpacity={0.035}
          />
          <path
            d={`M ${CX} ${CY} L ${CX + R_RECORD * Math.cos(2.7)} ${
              CY + R_RECORD * Math.sin(2.7)
            } A ${R_RECORD} ${R_RECORD} 0 0 1 ${
              CX + R_RECORD * Math.cos(3.5)
            } ${CY + R_RECORD * Math.sin(3.5)} Z`}
            fill="#ffffff"
            fillOpacity={0.035}
          />

          {/* Center label artwork */}
          <circle cx={CX} cy={CY} r={R_LABEL} fill="#202020" />
          <foreignObject
            x={CX - R_LABEL}
            y={CY - R_LABEL}
            width={R_LABEL * 2}
            height={R_LABEL * 2}
            clipPath="url(#vinyl-label-clip)"
          >
            <div style={{ width: "100%", height: "100%", position: "relative" }}>
              <Image
                src={currentTrack.artwork}
                alt={currentTrack.title}
                fill
                style={{ objectFit: "cover" }}
              />
            </div>
          </foreignObject>

          {/* Spindle hole */}
          <circle
            cx={CX}
            cy={CY}
            r={6}
            fill="#111113"
            stroke="#2a2a2e"
            strokeWidth={1}
          />
          <circle cx={CX} cy={CY} r={2.5} fill="#77777e" />
        </g>

        {/* Tonearm Rest Pin (Top-Right) */}
        <circle cx={PIVOT.x} cy={PIVOT.y - 12} r={3} fill="#55555c" />
        <line
          x1={PIVOT.x}
          y1={PIVOT.y - 12}
          x2={PIVOT.x}
          y2={PIVOT.y}
          stroke="#44444a"
          strokeWidth={2}
        />

        {/* Pivot base outer halo */}
        <circle
          cx={PIVOT.x}
          cy={PIVOT.y}
          r={42}
          fill="#ffffff"
          fillOpacity={0.07}
        />

        {/* Tonearm Assembly */}
        <g
          className={`rw-arm ${live ? "rw-live" : ""} ${
            scrubbing ? "rw-arm-scrubbing" : ""
          }`}
          style={{
            transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`,
            transform: `rotate(${angle}deg)`,
            filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.5))",
          }}
        >
          <g transform={`translate(${PIVOT.x} ${PIVOT.y})`}>
            {/* Pivot cap */}
            <circle cx={0} cy={0} r={16} fill="#ffffff" />
            <circle cx={0} cy={0} r={8} fill="#d8d8dc" />

            {/* Arm shaft */}
            <line
              x1={0}
              y1={0}
              x2={ARM_LEN}
              y2={0}
              stroke="#e2e2e6"
              strokeWidth={8}
              strokeLinecap="round"
            />
            {/* Played progress inner line */}
            <line
              x1={0}
              y1={0}
              x2={clampedProgress * ARM_LEN}
              y2={0}
              stroke={scrubbing ? "#34c759" : "#1a1a1a"}
              strokeWidth={6}
              strokeLinecap="round"
            />

            {/* Cartridge / Headshell */}
            <g transform={`translate(${ARM_LEN} 0) rotate(18)`}>
              <rect
                x={-4}
                y={-8}
                width={34}
                height={16}
                rx={4}
                fill="#ffffff"
                stroke="#cfcfd4"
                strokeWidth={1}
              />
              <circle cx={0} cy={0} r={3} fill="#4a4a4e" />
            </g>

            {/* Start time bubble */}
            <g className={labelClass} style={labelStyle}>
              <foreignObject x={-80} y={-10} width={50} height={20}>
                <div style={timeWrapStyle}>
                  <span style={timePillStyle}>{fmt(currentTimeSec)}</span>
                </div>
              </foreignObject>
            </g>

            {/* End time bubble */}
            <g transform={`translate(${ARM_LEN} 0)`}>
              <g className={labelClass} style={labelStyle}>
                <foreignObject x={-70} y={-20} width={50} height={20}>
                  <div style={timeWrapStyle}>
                    <span style={timePillStyle}>{currentTrack.duration}</span>
                  </div>
                </foreignObject>
              </g>
            </g>
          </g>
        </g>

        {/* Track Title and Artist (Moved to top-left with larger text) */}
        <foreignObject x={32} y={32} width={250} height={70}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
              textAlign: "left",
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                fontSize: "30px",
                fontWeight: 700,
                lineHeight: 1.15,
                color: "#ffffff",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "240px",
                textShadow: "0 2px 4px rgba(0,0,0,0.8)",
              }}
            >
              {currentTrack.title}
            </span>
            <span
              style={{
                fontSize: "24px",
                fontWeight: 500,
                color: "#98989f",
                lineHeight: 1.2,
                marginTop: "3px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "240px",
                textShadow: "0 1px 3px rgba(0,0,0,0.8)",
              }}
            >
              {currentTrack.artist}
            </span>
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}