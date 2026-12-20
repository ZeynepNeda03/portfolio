
"use client";

import React, { useState } from "react";
import Image from "next/image";
import airpods from "@/app/images/airpods.png";

export default function AirPodsWidget() {
  const CX = 160;
  const CY = 185;

  // Battery values
  const [leftBattery] = useState(60);
  const [rightBattery] = useState(20);
  const [caseBattery] = useState(85);

  const pt = (r: number, d: number) => {
    const a = (d * Math.PI) / 180;
    return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
  };

  // Sector generator with true rounded corners
  const sector = (
    a0: number,
    a1: number,
    ri: number,
    ro: number,
    cornerRadius: number = 8
  ) => {
    const cr = Math.min(cornerRadius, (ro - ri) / 2);

    const outerDelta = Math.asin(cr / (ro - cr)) * (180 / Math.PI);
    const innerDelta = Math.asin(cr / (ri + cr)) * (180 / Math.PI);

    const outerTangent = Math.sqrt((ro - cr) ** 2 - cr ** 2);
    const innerTangent = Math.sqrt((ri + cr) ** 2 - cr ** 2);

    const span = a1 - a0;
    const largeArc = span > 180 ? 1 : 0;

    const fmt = (p: number[]) =>
      `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

    const p1 = fmt(pt(outerTangent, a0));
    const p2 = fmt(pt(ro, a0 + outerDelta));
    const p3 = fmt(pt(ro, a1 - outerDelta));
    const p4 = fmt(pt(outerTangent, a1));

    const p5 = fmt(pt(innerTangent, a1));
    const p6 = fmt(pt(ri, a1 - innerDelta));
    const p7 = fmt(pt(ri, a0 + innerDelta));
    const p8 = fmt(pt(innerTangent, a0));

    return `
      M ${p1}
      A ${cr} ${cr} 0 0 1 ${p2}
      A ${ro} ${ro} 0 ${largeArc} 1 ${p3}
      A ${cr} ${cr} 0 0 1 ${p4}
      L ${p5}
      A ${cr} ${cr} 0 0 1 ${p6}
      A ${ri} ${ri} 0 ${largeArc} 0 ${p7}
      A ${cr} ${cr} 0 0 1 ${p8}
      Z
    `;
  };

  // Track geometries
  const leftTrackPath = sector(225, 310, 94, 146);
  const rightTrackPath = sector(50, 130, 94, 146);

  // Battery indicators
  const leftGreenPath = sector(226, 279, 96, 145, 4);
  const rightYellowPath = sector(112, 129, 96, 145, 4);

  const sfProFont =
    '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "169px",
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
      }}
    >
      {/* Scaled content area */}
      <div
        style={{
          position: "absolute",
          inset: "4px",
          overflow: "hidden",
        }}
      >
        {/* SVG Arc Overlays & Text */}
        <svg
          viewBox="0 0 320 320"
          preserveAspectRatio="xMidYMid meet"
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            position: "absolute",
            inset: 0,
            zIndex: 2,
            pointerEvents: "none",
          }}
        >
          {/* HEADER */}
          <text
            x="32"
            y="48"
            fill="#f3f3f3"
            fontSize="28"
            fontWeight="550"
            letterSpacing="-0.8px"
            fontFamily={sfProFont}
          >
            Neda’s AirPods Pro
          </text>

          <text
            x="32"
            y="74"
            fill="#f3f3f3"
            opacity="0.6"
            fontSize="22"
            fontWeight="400"
            fontFamily={sfProFont}
          >
            Awareness
          </text>

          {/* BACKGROUND GRAY TRACKS */}
          <path
            d={leftTrackPath}
            fill="#333336"
            stroke="#333336"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <path
            d={rightTrackPath}
            fill="#333336"
            stroke="#333336"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* BATTERY INDICATORS */}
          <path
            d={leftGreenPath}
            fill="#1b5e20"
            stroke="#30d158"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          <path
            d={rightYellowPath}
            fill="#785e07"
            stroke="#ffd60a"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* LEFT PERCENTAGE */}
          <text
            x="40"
            y="190"
            fill="#f3f3f3"
            fontSize="20"
            fontWeight="500"
            fontFamily={sfProFont}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {leftBattery}%
          </text>

          {/* RIGHT PERCENTAGE */}
          <text
            x="280"
            y="190"
            fill="#f3f3f3"
            fontSize="20"
            fontWeight="500"
            fontFamily={sfProFont}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {rightBattery}%
          </text>

          {/* CASE BATTERY */}
          <text
            x="160"
            y="235"
            fill="#F3F3F3"
            opacity="0.8"
            fontSize="20"
            fontWeight="500"
            fontFamily={sfProFont}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {caseBattery}%
          </text>
        </svg>

        {/* CENTER AIRPODS IMAGE */}
        <div
          style={{
            position: "absolute",
            top: "60%",
            left: "50%",
            transform: "translate(-50%, -55%)",
            width: "115px",
            height: "fit-content",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Image
            src={airpods}
            alt="AirPods Pro"
            width={115}
            height={115}
            style={{
              width: "100%",
              height: "auto",
              objectFit: "contain",
            }}
            priority
          />
        </div>
      </div>
    </div>
  );
}
