
"use client";

import React, { useState, useEffect } from "react";

export default function RingTimer() {
  const SEG = 12;
  const STEP = 5 * 60000;
  const C = 160;

  const [total, setTotal] = useState(15 * 60000);
  const [rem, setRem] = useState(15 * 60000);
  const [state, setState] = useState<'idle' | 'run' | 'pause'>('idle');
  const [last, setLast] = useState(0);
  const [endTimeStr, setEndTimeStr] = useState('');

  useEffect(() => {
    if (state !== 'idle') {
      const targetTime = new Date(Date.now() + rem);

      setEndTimeStr(
        String(targetTime.getHours()).padStart(2, '0') +
        ':' +
        String(targetTime.getMinutes()).padStart(2, '0')
      );
    }
  }, [state, rem]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (state === 'run') {
      interval = setInterval(() => {
        const n = Date.now();

        setRem((prevRem) => {
          const nextRem = prevRem - (n - last);

          if (nextRem <= 0) {
            setState('idle');
            return total;
          }

          return nextRem;
        });

        setLast(n);
      }, 200);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [state, last, total]);

  const pt = (r: number, d: number): [number, number] => {
    const a = (d * Math.PI) / 180;

    return [
      C + r * Math.sin(a),
      C - r * Math.cos(a),
    ];
  };

  // Sector generator with true rounded corners
  const sector = (
    a0: number,
    a1: number,
    ri: number,
    ro: number,
    cornerRadius: number = 6
  ) => {
    const cr = Math.min(
      cornerRadius,
      (ro - ri) / 2
    );

    const outerDelta =
      Math.asin(cr / (ro - cr)) * (180 / Math.PI);

    const innerDelta =
      Math.asin(cr / (ri + cr)) * (180 / Math.PI);

    const outerTangent = Math.sqrt(
      (ro - cr) ** 2 - cr ** 2
    );

    const innerTangent = Math.sqrt(
      (ri + cr) ** 2 - cr ** 2
    );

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

  const theme = {
    baseFill: '#333333',
    activeFill: '#1c2130',
    activeStroke: '#007aff',
    strokeWidth: 3,
  };

  const renderRing = () => {
    const s = [];
    const cur = state === 'idle' ? 'pointer' : 'default';

    // Base background segments
    for (let i = 0; i < SEG; i++) {
      const vs = i * 30 + 2;
      const ve = vs + 26;

      s.push(
        <path
          key={`base-${i}`}
          data-i={i}
          d={sector(vs, ve, 114, 142, 6)}
          fill={theme.baseFill}
          stroke={theme.baseFill}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ cursor: cur }}
        />
      );
    }

    // Active progress segments
    for (let i = 0; i < SEG; i++) {
      const f = Math.max(0, Math.min(1, rem / STEP - i));

      if (f <= 0) continue;
      const vs = i * 30 + 2;
      const ve = vs + 26;

      s.push(
        <path
          key={`prog-${i}`}
          data-i={i}
          d={sector(vs, ve, 114, 142, 6)}
          fill={theme.activeFill}
          stroke={theme.activeStroke}
          strokeWidth={theme.strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{ cursor: cur }}
        />
      );
    }

    return s;
  };

  const two = (n: number) => String(n).padStart(2, '0');

  const fmt = (ms: number) => {
    const s = Math.ceil(ms / 1000);

    return (
      two(Math.floor(s / 3600)) +
      ':' +
      two(Math.floor((s % 3600) / 60)) +
      ':' +
      two(s % 60)
    );
  };

  const handleRingClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (state !== 'idle') return;

    const target = (e.target as HTMLElement).closest('path');

    if (!target) return;

    const i = target.getAttribute('data-i');

    if (i !== null) {
      const newTotal = (+i + 1) * STEP;

      setTotal(newTotal);
      setRem(newTotal);
    }
  };

  const handleAction = (a: string) => {
    if (a === 'play') {
      setState('run');
      setLast(Date.now());
    } else if (a === 'pause') {
      if (state === 'run') {
        setState('pause');
      } else {
        setState('run');
        setLast(Date.now());
      }
    } else if (a === 'stop') {
      setState('idle');
      setRem(total);
    }
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '320px',
        aspectRatio: '1/1',
        background: '#000000',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        className="ring"
        viewBox="0 0 320 320"
        aria-hidden="true"
        onClick={handleRingClick}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      >
        {renderRing()}
      </svg>

      {/* TIMER CONTENT */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
        }}
      >
        {/* END TIME */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            color: '#F3F3F3',
            opacity: 0.6,
            fontSize: '11px',
            fontWeight: 500,
            height: '13px',
            marginBottom: '2px',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {state !== 'idle' && (
            <>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="#F3F3F3"
                style={{ opacity: 0.85 }}
              >
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
              </svg>

              <span>{endTimeStr}</span>
            </>
          )}
        </div>

        {/* TIMER DISPLAY */}
        <p
          style={{
            color: '#ffffff',
            fontSize: '20px',
            fontWeight: '400',
            letterSpacing: '-0.5px',
            margin: 0,
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 1,
          }}
        >
          {fmt(state === 'idle' ? total : rem)}
        </p>

        {/* CONTROLS */}
        <div
          style={{
            pointerEvents: 'auto',
            marginTop: '4px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          {state === 'idle' && (
            <button
              onClick={() => handleAction('play')}
              aria-label="Start"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#007aff',
                border: 'none',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          )}

          {state !== 'idle' && (
            <>
              <button
                onClick={() => handleAction('stop')}
                aria-label="Stop"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#2c2c2e',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              </button>

              <button
                onClick={() => handleAction('pause')}
                aria-label={state === 'pause' ? 'Resume' : 'Pause'}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: state === 'pause' ? '#007aff' : '#ff9500',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {state === 'pause' ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
