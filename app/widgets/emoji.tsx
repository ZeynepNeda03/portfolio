'use client';

import React, { useMemo, useState, useEffect } from 'react';
import purpleFace from '@/app/images/tired.svg';
import redFace from '@/app/images/angry.svg';
import yellowFace from '@/app/images/happy.svg';
import cyanFace from '@/app/images/calm.svg';
import orangeFace from '@/app/images/stressed.svg';
import greenFace from '@/app/images/neutral.svg';

type DayStatus = 'completed' | 'skipped' | 'current' | 'upcoming';

interface DayData {
  day: number;
  color: string | null;
  status: DayStatus;
}

interface BasePosition {
  day: number;
  x: number;
  y: number;
}

interface CalendarSpiralWidgetProps {
  size?: number;
  maxSize?: number;
  currentDayNumber?: number;
  onAddMood?: (day: number, color: string) => void;
}

const GRID = 180;
const CURRENT_SIZE = 44;
const NODE_SIZE = 21;
const GAP = 3;

const pct = (v: number) => `${(v / GRID) * 100}%`;
const cqw = (v: number) => `${(v / GRID) * 100}cqw`;

type ImageImport = string | { src: string };
const toSrc = (img: ImageImport): string =>
  typeof img === 'string' ? img : img.src;

const FACES: Record<string, string> = {
  '#8B5CF6': toSrc(purpleFace),
  '#FF333A': toSrc(redFace),
  '#FFD900': toSrc(yellowFace),
  '#06B6D4': toSrc(cyanFace),
  '#FF6800': toSrc(orangeFace),
  '#03B000': toSrc(greenFace),
};

const MOOD_OPTIONS = [
  { color: '#FFD900', label: 'Happy', face: yellowFace },
  { color: '#06B6D4', label: 'Calm', face: cyanFace },
  { color: '#FF6800', label: 'Stressed', face: orangeFace },
  { color: '#03B000', label: 'Neutral', face: greenFace },
  { color: '#FF333A', label: 'Angry', face: redFace },
  { color: '#8B5CF6', label: 'Tired', face: purpleFace },
];

const dayData: DayData[] = [
  { day: 1, color: '#FF6800', status: 'completed' },
  { day: 2, color: '#FFD900', status: 'completed' },
  { day: 3, color: '#03B000', status: 'completed' },
  { day: 4, color: '#03B000', status: 'completed' },
  { day: 5, color: '#8B5CF6', status: 'completed' },
  { day: 6, color: '#FF333A', status: 'completed' },
  { day: 7, color: '#06B6D4', status: 'completed' },
  { day: 8, color: '#06B6D4', status: 'completed' },
  { day: 9, color: '#06B6D4', status: 'completed' },
  { day: 10, color: '#FFD900', status: 'completed' },
  { day: 11, color: '#FF333A', status: 'completed' },
  { day: 12, color: '#FF6800', status: 'completed' },
  { day: 13, color: null, status: 'skipped' },
  { day: 14, color: '#03B000', status: 'completed' },
  { day: 15, color: null, status: 'skipped' },
  { day: 16, color: '#03B000', status: 'completed' },
  { day: 17, color: '#8B5CF6', status: 'completed' },
  { day: 18, color: null, status: 'skipped' },
  { day: 19, color: '#FF333A', status: 'completed' },
  { day: 20, color: '#FFD900', status: 'completed' },
  { day: 21, color: '#03B000', status: 'completed' },
  { day: 22, color: '#8B5CF6', status: 'completed' },
  { day: 23, color: '#06B6D4', status: 'completed' },
  { day: 24, color: null, status: 'skipped' },
  { day: 25, color: '#03B000', status: 'completed' },
  { day: 26, color: '#FFD900', status: 'completed' },
  { day: 27, color: '#FF333A', status: 'completed' },
  { day: 28, color: '#06B6D4', status: 'completed' },
  { day: 29, color: '#FF333A', status: 'current' },
  { day: 30, color: '#06B6D4', status: 'completed' },
  { day: 31, color: null, status: 'skipped' },
];

const basePositions: BasePosition[] = [
  { day: 1, x: 45.5, y: 27.8 },
  { day: 2, x: 76.6, y: 14.7 },
  { day: 3, x: 101.6, y: 14.4 },
  { day: 4, x: 144.9, y: 36.7 },
  { day: 5, x: 159.2, y: 57.3 },
  { day: 6, x: 160.2, y: 87.1 },
  { day: 7, x: 152.0, y: 114.0 },
  { day: 8, x: 135.6, y: 139.1 },
  { day: 9, x: 109.8, y: 158.7 },
  { day: 10, x: 80.0, y: 156.0 },
  { day: 11, x: 52.3, y: 148.3 },
  { day: 12, x: 24.6, y: 129.6 },
  { day: 13, x: 19.0, y: 101.0 },
  { day: 14, x: 19.1, y: 71.4 },
  { day: 15, x: 27.8, y: 45.5 },
  { day: 16, x: 50.5, y: 56.1 },
  { day: 17, x: 68.2, y: 38.3 },
  { day: 18, x: 120.5, y: 30.9 },
  { day: 19, x: 134.4, y: 61.2 },
  { day: 20, x: 135.2, y: 86.3 },
  { day: 21, x: 126.4, y: 113.7 },
  { day: 22, x: 111.1, y: 133.6 },
  { day: 23, x: 72.5, y: 132.1 },
  { day: 24, x: 48.9, y: 123.4 },
  { day: 25, x: 39.7, y: 85.8 },
  { day: 26, x: 59.8, y: 100.9 },
  { day: 27, x: 92.4, y: 116.9 },
  { day: 28, x: 111.2, y: 93.8 },
  { day: 29, x: 97.9, y: 59.7 },
  { day: 30, x: 65.3, y: 76.4 },
  { day: 31, x: 83.7, y: 93.4 },
];

const CENTER = GRID / 2;
const EDGE = 3;

type Pt = { x: number; y: number };

const relax = (
  activeIdx: number,
  targets: Pt[],
  init: Pt[],
  spring: number,
  gravity: number,
  iterations: number,
  settlePasses = 60
): Pt[] => {
  const n = targets.length;
  const radii = targets.map(
    (_, i) => (i === activeIdx ? CURRENT_SIZE : NODE_SIZE) / 2
  );

  const pos = init.map((p) => ({ x: p.x, y: p.y }));

  const clampCircle = (i: number) => {
    const maxR = GRID / 2 - radii[i] - EDGE;
    const dx = pos[i].x - CENTER;
    const dy = pos[i].y - CENTER;
    const d = Math.sqrt(dx * dx + dy * dy);

    if (d > maxR) {
      pos[i].x = CENTER + (dx / d) * maxR;
      pos[i].y = CENTER + (dy / d) * maxR;
    }
  };

  const resolve = () => {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = pos[j].x - pos[i].x;
        let dy = pos[j].y - pos[i].y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        const minDist = radii[i] + radii[j] + GAP;

        if (dist >= minDist) continue;

        if (dist < 0.0001) {
          dx = 1;
          dy = 0;
          dist = 1;
        }

        const overlap = minDist - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        if (i === activeIdx) {
          pos[j].x += nx * overlap;
          pos[j].y += ny * overlap;
        } else if (j === activeIdx) {
          pos[i].x -= nx * overlap;
          pos[i].y -= ny * overlap;
        } else {
          pos[i].x -= (nx * overlap) / 2;
          pos[i].y -= (ny * overlap) / 2;
          pos[j].x += (nx * overlap) / 2;
          pos[j].y += (ny * overlap) / 2;
        }
      }
    }
  };

  const clampAll = () => {
    for (let i = 0; i < n; i++) clampCircle(i);
  };

  for (let it = 0; it < iterations; it++) {
    for (let i = 0; i < n; i++) {
      if (i === activeIdx) continue;

      pos[i].x +=
        (targets[i].x - pos[i].x) * spring +
        (CENTER - pos[i].x) * gravity;

      pos[i].y +=
        (targets[i].y - pos[i].y) * spring +
        (CENTER - pos[i].y) * gravity;
    }

    resolve();
    clampAll();
  }

  for (let k = 0; k < settlePasses; k++) {
    resolve();
    clampAll();
  }

  return pos;
};

const RINGS = [
  { first: 1, count: 15, radius: 68, startDeg: -32, dir: 1 },
  { first: 16, count: 10, radius: 45, startDeg: -54, dir: 1 },
  { first: 26, count: 5, radius: 23.5, startDeg: 236, dir: -1 },
];

const seed: Pt[] = basePositions.map((p) => {
  const ring = RINGS.find(
    (r) => p.day >= r.first && p.day < r.first + r.count
  );

  if (!ring) return { x: CENTER, y: CENTER };

  const deg =
    ring.startDeg +
    (ring.dir * (p.day - ring.first) * 360) / ring.count;

  const rad = (deg * Math.PI) / 180;

  return {
    x: CENTER + ring.radius * Math.sin(rad),
    y: CENTER - ring.radius * Math.cos(rad),
  };
});

const REST: Pt[] = relax(-1, seed, seed, 0.05, 0, 60);

const computeLayout = (activeDay: number): Pt[] => {
  const idx = basePositions.findIndex((p) => p.day === activeDay);

  return relax(idx !== -1 ? idx : 0, REST, REST, 0.08, 0, 150);
};

const CalendarSpiralWidget: React.FC<CalendarSpiralWidgetProps> = ({
  size,
  maxSize = 320,
  currentDayNumber: currentDayProp,
  onAddMood,
}) => {
  const [isMounted, setIsMounted] = useState(false);

  // FIX: Initialize the date only on the client.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    setIsMounted(true);
  }, []);

  // Safe fallback values during server prerendering.
  const daysInMonth = now
    ? new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
      ).getDate()
    : 31;

  const rawCurrentDay = currentDayProp ?? now?.getDate() ?? 1;

  const currentDayNumber = Math.min(
    Math.max(1, rawCurrentDay),
    daysInMonth
  );

  const [days, setDays] = useState<DayData[]>(dayData);

  // Synchronize the calendar after the client date is available.
  useEffect(() => {
    if (!now) return;

    setDays(
      dayData.map((d) =>
        d.day === currentDayNumber
          ? { ...d, color: null, status: 'current' }
          : d
      )
    );
  }, [now, currentDayNumber]);

  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [isSelectingMood, setIsSelectingMood] = useState<boolean>(false);
  const [selectedMood, setSelectedMood] = useState(MOOD_OPTIONS[0]);

  const activeDay =
    hoveredDay !== null ? hoveredDay : currentDayNumber;

  const layout = useMemo(
    () => computeLayout(activeDay),
    [activeDay]
  );

  const confirmMood = () => {
    setDays((prev) =>
      prev.map((d) =>
        d.day === currentDayNumber
          ? {
              ...d,
              color: selectedMood.color,
              status: 'completed',
            }
          : d
      )
    );

    onAddMood?.(currentDayNumber, selectedMood.color);
    setIsSelectingMood(false);
  };

  if (!isMounted) {
    return (
      <div
        style={{
          containerType: 'inline-size',
          width: size ? `${size}px` : '100%',
          maxWidth: size ? undefined : `${maxSize}px`,
          aspectRatio: '1 / 1',
          backgroundColor: '#121212',
          borderRadius: '28cqw',
        }}
      />
    );
  }

  return (
    <div
      style={{
        containerType: 'inline-size',
        width: size ? `${size}px` : '100%',
        maxWidth: size ? undefined : `${maxSize}px`,
        aspectRatio: '1 / 1',
        WebkitTapHighlightColor: 'transparent',
        WebkitTextSizeAdjust: '100%',
        touchAction: 'manipulation',
      }}
    >
      <div
        role="img"
        aria-label={`Calendar: day ${currentDayNumber} of ${daysInMonth}`}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#121212',
          borderRadius: pct(28),
          position: 'relative',
          boxSizing: 'border-box',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
          contain: 'layout paint',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {isSelectingMood ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {MOOD_OPTIONS.map((mood, idx) => {
              const totalItems = MOOD_OPTIONS.length;
              const startAngle = -170;
              const endAngle = -10;

              const angleDeg =
                startAngle +
                (idx / (totalItems - 1)) *
                  (endAngle - startAngle);

              const angleRad = angleDeg * (Math.PI / 180);

              const radius = 64;
              const x = Math.cos(angleRad) * radius;
              const y = Math.sin(angleRad) * radius + 4;

              return (
                <div
                  key={mood.color}
                  onClick={() => setSelectedMood(mood)}
                  style={{
                    position: 'absolute',
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    transform: 'translate(-50%, -50%)',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: mood.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    zIndex: 10,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  }}
                >
                  <img
                    src={toSrc(mood.face)}
                    alt={mood.label}
                    style={{
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              );
            })}

            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -52%)',
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: selectedMood.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 5,
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
              }}
            >
              <img
                src={toSrc(selectedMood.face)}
                alt={selectedMood.label}
                style={{
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                }}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: '16px',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
                padding: '0 12px',
              }}
            >
              <div
                onClick={() => setIsSelectingMood(false)}
                style={{
                  width: '44px',
                  height: '44px',
                  flexShrink: 0,
                  borderRadius: '50%',
                  backgroundColor: '#242426',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="#FFFFFF"
                >
                  <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 12H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z" />
                </svg>
              </div>

              <div
                style={{
                  color: '#FFFFFF',
                  fontSize: '16px',
                  fontWeight: 400,
                  letterSpacing: '-0.2px',
                  textAlign: 'center',
                  flexGrow: 1,
                }}
              >
                {selectedMood.label}
              </div>

              <div
                onClick={confirmMood}
                style={{
                  width: '44px',
                  height: '44px',
                  flexShrink: 0,
                  borderRadius: '50%',
                  backgroundColor: '#007AFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>
          </div>
        ) : (
          <>
            {days.map((d, index) => {
              const isActive = d.day === activeDay;
              const isCurrent = d.day === currentDayNumber;
              const isPast = d.day < currentDayNumber;
              const isUpcoming = d.day > currentDayNumber;

              const needsEntry = isCurrent && !d.color;
              const isEmpty = isPast && !d.color;

              const face =
                d.color && !isUpcoming
                  ? FACES[d.color]
                  : undefined;

              const nodeSize = isActive
                ? CURRENT_SIZE
                : NODE_SIZE;

              const { x, y } = layout[index] || {
                x: CENTER,
                y: CENTER,
              };

              const bgColor = face
                ? d.color!
                : isEmpty
                  ? '#2A2A2A'
                  : '#2E2E2E';

              const textColor = '#FFFFFF';
              const opacity = isEmpty ? 0.6 : 1;

              return (
                <div
                  key={d.day}
                  style={{
                    position: 'absolute',
                    left: pct(x),
                    top: pct(y),
                    transform: 'translate(-50%, -50%)',
                    width: pct(nodeSize),
                    height: pct(nodeSize),
                    borderRadius: '50%',
                    backgroundColor: bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    zIndex: isActive ? 10 : 1,
                    pointerEvents: 'none',
                    transition:
                      'left 0.25s cubic-bezier(0.2, 0, 0, 1), top 0.25s cubic-bezier(0.2, 0, 0, 1), width 0.25s cubic-bezier(0.2, 0, 0, 1), height 0.25s cubic-bezier(0.2, 0, 0, 1), background-color 0.25s ease',
                  }}
                >
                  {needsEntry ? (
                    <svg
                      viewBox="0 0 24 24"
                      width="46%"
                      height="46%"
                      aria-label="Add today's mood"
                      shapeRendering="geometricPrecision"
                      style={{ display: 'block' }}
                    >
                      <polygon
                        fill="#FFFFFF"
                        points="10.25,3 13.75,3 13.75,10.25 21,10.25 21,13.75 13.75,13.75 13.75,21 10.25,21 10.25,13.75 3,13.75 3,10.25 10.25,10.25"
                      />
                    </svg>
                  ) : face ? (
                    <img
                      src={face}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '100%',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontFamily:
                          'monospace, "Courier New", sans-serif',
                        fontWeight: 'bold',
                        fontSize: cqw(isActive ? 15 : 10.5),
                        color: textColor,
                        opacity,
                        lineHeight: 1,
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
                        transition: 'font-size 0.25s ease',
                      }}
                    >
                      {d.day}
                    </span>
                  )}
                </div>
              );
            })}

            {basePositions.map((p, i) => {
              const matchingDayData = days.find(
                (d) => d.day === p.day
              );

              const isClickable =
                p.day === currentDayNumber &&
                matchingDayData &&
                !matchingDayData.color;

              return (
                <div
                  key={p.day}
                  onMouseEnter={() => setHoveredDay(p.day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onClick={() => {
                    if (isClickable) {
                      setIsSelectingMood(true);
                    }
                  }}
                  style={{
                    cursor: isClickable ? 'pointer' : undefined,
                    position: 'absolute',
                    left: pct(REST[i]?.x ?? CENTER),
                    top: pct(REST[i]?.y ?? CENTER),
                    transform: 'translate(-50%, -50%)',
                    width: pct(NODE_SIZE),
                    height: pct(NODE_SIZE),
                    borderRadius: '50%',
                    zIndex: 20,
                    pointerEvents: 'auto',
                  }}
                />
              );
            })}
          </>
        )}
      </div>
    </div>
  );
};

export default CalendarSpiralWidget;