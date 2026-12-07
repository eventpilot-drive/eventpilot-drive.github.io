import { useEffect, useRef, useState } from 'react';
import { MARK_COLORS, type RealDemoCase } from '../data/demoTypes';

interface Props {
  demo: RealDemoCase;
  /** Native clips are 0.5x real-time: rate 0.5 => 0.25x, rate 1.0 => 0.5x, rate 2.0 => 1.0x */
  playbackRate?: number;
  showBaselines?: boolean;
  /** 'split' shows synced RGB | Events side by side; 'wipe' shows draggable curtain */
  layout?: 'side-by-side' | 'wipe';
  wipePercent?: number;
  onWipeChange?: (pct: number) => void;
  /** Compact styling for gallery cards vs larger stage */
  compact?: boolean;
  /** External trigger counter to force replay */
  replayTick?: number;
}

const HOLD_MS = 2300;
const DRAW_MS = 750;

function partialPoints(pts: Array<[number, number] | null>, frac: number): Array<[number, number]> {
  const n = pts.length - 1;
  if (n <= 0) return [];
  const upto = frac * n;
  const seg: Array<[number, number]> = [];
  for (let k = 0; k <= n; k++) {
    const cur = pts[k];
    if (!cur) continue;
    if (k <= upto) {
      seg.push(cur);
    } else if (k > 0 && pts[k - 1] && k - 1 < upto) {
      const prev = pts[k - 1]!;
      const t = upto - (k - 1);
      seg.push([prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]);
    }
  }
  return seg;
}

function SvgOverlay({
  demo,
  which,
  solid,
  trajFrac,
  showBaselines,
}: {
  demo: RealDemoCase;
  which: 'rgb' | 'ev';
  solid: boolean;
  trajFrac: number;
  showBaselines: boolean;
}) {
  const w = demo.width;
  const h = demo.height;
  const mapObj = which === 'rgb' ? demo.trajectories_rgb : demo.trajectories_ev;
  const scalePts = (arr?: Array<[number, number] | null>) =>
    arr ? arr.map((p) => (p ? ([p[0] * w, p[1] * h] as [number, number]) : null)) : [];

  const renderLine = (
    pts: Array<[number, number] | null>,
    color: string,
    strokeWidth: number,
    dashed = false,
    showDots = true
  ) => {
    const seg = partialPoints(pts, trajFrac);
    if (seg.length < 2) return null;
    const upto = trajFrac * (pts.length - 1);
    return (
      <g>
        <polyline
          points={seg.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dashed ? '6 4' : undefined}
        />
        {showDots &&
          [2, 4, 6].map((k) => {
            const p = pts[k];
            if (!p || k > upto + 1e-4) return null;
            return (
              <circle
                key={k}
                cx={p[0]}
                cy={p[1]}
                r={4.2}
                fill={color}
                stroke="#ffffff"
                strokeWidth={1.5}
              />
            );
          })}
      </g>
    );
  };

  // Top-view BEV inset rendered on the Events panel for trajectory tasks
  const renderBev = () => {
    if (which !== 'ev' || !demo.trajectories_ego || !solid) return null;
    const ego = demo.trajectories_ego;
    const keys = showBaselines ? ['gt', 'ours', 'ours_rgb', 'pwm'] : ['gt', 'ours'];
    const allPts: Array<[number, number]> = [];
    for (const k of keys) {
      if (ego[k]) allPts.push(...ego[k]);
    }
    if (!allPts.length) return null;
    const fwd = Math.max(18, Math.min(44, Math.max(...allPts.map((p) => p[0])) + 3));
    const lat = Math.max(6, Math.min(18, Math.max(...allPts.map((p) => Math.abs(p[1]))) + 2));
    const bw = 138;
    const bh = Math.min(182, Math.round(h * 0.64));
    const bx = w - bw - 8;
    const by = h - bh - 8;
    const s = Math.min((bw - 18) / (2 * lat), (bh - 32) / (fwd + 2));
    const ox = bx + bw / 2;
    const oy = by + bh - 12 - 2 * s;
    const clipId = `bev_${demo.name.replace(/[^a-zA-Z0-9_]/g, '_')}`;

    const toBev = (arr?: Array<[number, number]>): Array<[number, number] | null> =>
      arr ? ([[0, 0], ...arr] as Array<[number, number]>).map(([f, l]) => [ox - l * s, oy - f * s]) : [];

    const gridLines: number[] = [];
    for (let f = 0; f <= fwd; f += 5) {
      const y = oy - f * s;
      if (y >= by + 18 && y <= by + bh - 4) gridLines.push(y);
    }

    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <rect x={bx} y={by} width={bw} height={bh} rx={6} />
          </clipPath>
        </defs>
        <rect
          x={bx}
          y={by}
          width={bw}
          height={bh}
          rx={6}
          fill="rgba(10, 16, 22, 0.88)"
          stroke="rgba(148, 184, 212, 0.35)"
          strokeWidth={1}
        />
        <g clipPath={`url(#${clipId})`}>
          {gridLines.map((y, idx) => (
            <line
              key={idx}
              x1={bx + 6}
              y1={y}
              x2={bx + bw - 6}
              y2={y}
              stroke="rgba(148, 184, 212, 0.14)"
              strokeWidth={1}
            />
          ))}
          <line
            x1={ox}
            y1={by + 18}
            x2={ox}
            y2={by + bh - 6}
            stroke="rgba(148, 184, 212, 0.24)"
            strokeWidth={1}
          />
          <polygon
            points={`${ox - 5},${oy + 6} ${ox},${oy - 6} ${ox + 5},${oy + 6}`}
            fill="#eef4f9"
          />
          {showBaselines && ego.ours_rgb && renderLine(toBev(ego.ours_rgb), '#f87171', 2.0, true, false)}
          {showBaselines && ego.pwm && renderLine(toBev(ego.pwm), '#fb923c', 2.0, true, false)}
          {ego.gt && renderLine(toBev(ego.gt), '#10b981', 3.0, false, true)}
          {ego.ours && renderLine(toBev(ego.ours), '#38bdf8', 3.0, false, true)}
        </g>
        <text
          x={bx + 8}
          y={by + 14}
          fill="#a9bac8"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="JetBrains Mono, monospace"
        >
          BEV 3s
        </text>
      </g>
    );
  };

  return (
    <svg className="demo-svg-overlay" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      {/* Only draw calibrated target boxes on the final query frame (t = 0.0 s) so moving targets never misalign */}
      {solid && demo.marks.map((m, idx) => {
        const coords = m[which];
        if (!coords) return null;
        const col = MARK_COLORS[m.name] || MARK_COLORS.A;
        if (m.kind === 'box') {
          const [x0, y0, x1, y1] = [coords[0] * w, coords[1] * h, coords[2] * w, coords[3] * h];
          const ty = Math.max(2, y0 - 20);
          return (
            <g key={`${m.name}-${idx}`}>
              <rect
                x={x0}
                y={y0}
                width={Math.max(2, x1 - x0)}
                height={Math.max(2, y1 - y0)}
                fill="none"
                stroke={col}
                strokeWidth={2.6}
              />
              <rect x={x0} y={ty} width={19} height={19} rx={4} fill={col} />
              <text
                x={x0 + 9.5}
                y={ty + 13.5}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="700"
              >
                {m.name}
              </text>
            </g>
          );
        }
        const [cx, cy] = [coords[0] * w, coords[1] * h];
        const ty = Math.max(2, cy - 28);
        return (
          <g key={`${m.name}-${idx}`}>
            <circle cx={cx} cy={cy} r={8} fill="none" stroke={col} strokeWidth={2.5} />
            <rect x={cx - 9.5} y={ty} width={19} height={19} rx={4} fill={col} />
            <text
              x={cx}
              y={ty + 13.5}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="12"
              fontWeight="700"
            >
              {m.name}
            </text>
          </g>
        );
      })}

      {demo.metric === 'trajectory' && solid && mapObj && (
        <g>
          {showBaselines && mapObj.ours_rgb && renderLine(scalePts(mapObj.ours_rgb), '#f87171', 2.4, true, false)}
          {showBaselines && mapObj.pwm && renderLine(scalePts(mapObj.pwm), '#fb923c', 2.4, true, false)}
          {mapObj.gt && renderLine(scalePts(mapObj.gt), '#10b981', 4.0, false, true)}
          {mapObj.ours && renderLine(scalePts(mapObj.ours), '#38bdf8', 4.0, false, true)}
        </g>
      )}

      {renderBev()}
    </svg>
  );
}

export default function DemoVideoPair({
  demo,
  playbackRate = 1.0,
  showBaselines = true,
  layout = 'side-by-side',
  wipePercent = 50,
  onWipeChange,
  compact = false,
  replayTick = 0,
}: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const vRgbRef = useRef<HTMLVideoElement | null>(null);
  const vEvRef = useRef<HTMLVideoElement | null>(null);

  const [inView, setInView] = useState(false);
  const [holding, setHolding] = useState(true);
  const [trajFrac, setTrajFrac] = useState(1);

  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          setInView(e.isIntersecting);
        }
      },
      { rootMargin: '120px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (vRgbRef.current) vRgbRef.current.playbackRate = playbackRate;
    if (vEvRef.current) vEvRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const clearAll = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const vRgb = vRgbRef.current;
    const vEv = vEvRef.current;
    if (!vRgb || !vEv) return;

    if (!inView) {
      clearAll();
      vRgb.pause();
      vEv.pause();
      setHolding(true);
      setTrajFrac(1);
      return;
    }

    let cancelled = false;

    const startCycle = () => {
      clearAll();
      if (cancelled) return;
      setHolding(false);
      setTrajFrac(0);
      vRgb.playbackRate = playbackRate;
      vEv.playbackRate = playbackRate;
      try {
        vRgb.currentTime = 0;
        vEv.currentTime = 0;
      } catch {
        // ignore seek error before metadata
      }
      vRgb.play().catch(() => {});
      vEv.play().catch(() => {});
    };

    const enterHold = () => {
      if (cancelled) return;
      clearAll();
      vRgb.pause();
      vEv.pause();
      setHolding(true);
      if (demo.metric === 'trajectory') {
        const t0 = performance.now();
        const step = (now: number) => {
          if (cancelled) return;
          const f = Math.min(1, (now - t0) / DRAW_MS);
          setTrajFrac(f);
          if (f < 1) rafRef.current = requestAnimationFrame(step);
        };
        rafRef.current = requestAnimationFrame(step);
      } else {
        setTrajFrac(1);
      }
      timerRef.current = window.setTimeout(() => {
        if (!cancelled) startCycle();
      }, HOLD_MS + (demo.metric === 'trajectory' ? DRAW_MS : 0));
    };

    const onEvEnded = () => enterHold();
    const onRgbEnded = () => {
      if (vEv.ended || vEv.paused) enterHold();
    };

    vEv.addEventListener('ended', onEvEnded);
    vRgb.addEventListener('ended', onRgbEnded);
    startCycle();

    return () => {
      cancelled = true;
      clearAll();
      vEv.removeEventListener('ended', onEvEnded);
      vRgb.removeEventListener('ended', onRgbEnded);
      vRgb.pause();
      vEv.pause();
    };
  }, [demo.name, demo.metric, inView, replayTick]);

  const aspect = `${demo.width} / ${demo.height}`;

  if (layout === 'wipe') {
    return (
      <div ref={wrapRef} className="demo-wipe-box" style={{ aspectRatio: aspect }}>
        <div
          className="demo-wipe-layer"
          style={{ clipPath: `inset(0 0 0 ${wipePercent}%)`, zIndex: 1 }}
        >
          <video
            ref={vEvRef}
            src={demo.eventVideo}
            poster={demo.eventPoster}
            muted
            playsInline
            preload="metadata"
          />
          <SvgOverlay
            demo={demo}
            which="ev"
            solid={holding}
            trajFrac={trajFrac}
            showBaselines={showBaselines}
          />
        </div>
        <div
          className="demo-wipe-layer"
          style={{ clipPath: `inset(0 ${100 - wipePercent}% 0 0)`, zIndex: 2 }}
        >
          <video
            ref={vRgbRef}
            src={demo.rgbVideo}
            poster={demo.rgbPoster}
            muted
            playsInline
            preload="metadata"
          />
          <SvgOverlay
            demo={demo}
            which="rgb"
            solid={holding}
            trajFrac={trajFrac}
            showBaselines={showBaselines}
          />
        </div>
        <span className="stage-corner-tag left">RGB Frame</span>
        <span className="stage-corner-tag right">Event Stream</span>
        <div className="stage-wipe-handle" style={{ left: `${wipePercent}%` }}>
          <span className="stage-wipe-knob">↔</span>
        </div>
        <input
          type="range"
          min={5}
          max={95}
          value={wipePercent}
          onChange={(e) => onWipeChange?.(Number(e.target.value))}
          aria-label="Drag to compare RGB frame and Event stream"
          className="stage-wipe-input"
        />
        <span className="demo-phase-pill">
          {holding ? 't = 0.0 s (answer)' : `${demo.duration_s === 4 ? '2.0' : '0.5'} s observation`}
        </span>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={`demo-pair-grid${compact ? ' is-compact' : ''}`}>
      <div className="demo-video-panel" style={{ aspectRatio: aspect }}>
        <video
          ref={vRgbRef}
          src={demo.rgbVideo}
          poster={demo.rgbPoster}
          muted
          playsInline
          preload="metadata"
        />
        <SvgOverlay
          demo={demo}
          which="rgb"
          solid={holding}
          trajFrac={trajFrac}
          showBaselines={showBaselines}
        />
        <span className="stage-corner-tag left">RGB</span>
      </div>
      <div className="demo-video-panel" style={{ aspectRatio: aspect }}>
        <video
          ref={vEvRef}
          src={demo.eventVideo}
          poster={demo.eventPoster}
          muted
          playsInline
          preload="metadata"
        />
        <SvgOverlay
          demo={demo}
          which="ev"
          solid={holding}
          trajFrac={trajFrac}
          showBaselines={showBaselines}
        />
        <span className="stage-corner-tag right">Events</span>
        <span className="demo-phase-pill">
          {holding ? 't = 0.0 s' : 'observing'}
        </span>
      </div>
    </div>
  );
}
