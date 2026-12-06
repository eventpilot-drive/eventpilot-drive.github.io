import { useMemo, useState } from 'react';
import { LATENCY_DATA, PLANNING_ROWS } from '../data/leaderboard';
import rawDemos from '../data/realDemos.json';
import type { RealDemoCase, RealDemosBundle } from '../data/demoTypes';
import DemoVideoPair from './DemoVideoPair';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const PLAN_DEMOS = BUNDLE.planningIds.map((id) => BUNDLE.cases[id]);

type PlanCondKey = 'real_adverse' | 'overexpose' | 'low_light' | 'motion_blur' | 'clean';

const PLAN_COND_TABS: Array<{ key: PlanCondKey; label: string }> = [
  { key: 'real_adverse', label: 'Real Night' },
  { key: 'overexpose', label: 'Overexposure' },
  { key: 'low_light', label: 'Low Light' },
  { key: 'motion_blur', label: 'Motion Blur' },
  { key: 'clean', label: 'Clean' },
];

export default function PlanningShowcase() {
  const [cond, setCond] = useState<PlanCondKey>('real_adverse');
  const [showBaselines, setShowBaselines] = useState(true);

  const totalMs = LATENCY_DATA.breakdown.reduce((acc, b) => acc + b.ms, 0);

  const grouped = useMemo(() => {
    const m: Record<string, RealDemoCase[]> = {};
    for (const c of PLAN_DEMOS) {
      (m[c.conditionKind] ||= []).push(c);
    }
    return m;
  }, []);

  const activeDemos = grouped[cond] || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Single unified table across all 4 datasets */}
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Dataset</th>
              <th>Condition</th>
              <th className="num">Impromptu-VLA</th>
              <th className="num">FSDrive</th>
              <th className="num">PWM</th>
              <th className="num">Ours (RGB)</th>
              <th className="num">EventPilot</th>
              <th className="num">vs. RGB</th>
            </tr>
          </thead>
          <tbody>
            {PLANNING_ROWS.map((r) => {
              const pct = ((r.ours - r.oursRgb) / r.oursRgb) * 100;
              return (
                <tr key={`${r.dataset}-${r.condition}`} className="is-ours">
                  <td style={{ fontWeight: 700 }}>{r.dataset}</td>
                  <td>{r.condition}</td>
                  <td className="num">{r.impromptu.toFixed(2)}</td>
                  <td className="num">{r.fsdrive.toFixed(2)}</td>
                  <td className="num">{r.pwm.toFixed(2)}</td>
                  <td className="num">{r.oursRgb.toFixed(2)}</td>
                  <td className="num best-val">{r.ours.toFixed(2)}</td>
                  <td className="num" style={{ color: '#047857', fontWeight: 700 }}>
                    {pct.toFixed(0)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Latency card */}
      <div className="panel-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '18px' }}>
            End-to-End Inference with Waypoint Head: {LATENCY_DATA.oursHeadMs} ms ({LATENCY_DATA.speedup} Faster than Text Decoding)
          </h3>
          <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--ink-3)' }}>
            Waypoint MLP head: 0.3 ms · +47.4 ms over RGB-only 9B VLM ({LATENCY_DATA.oursRgbHeadMs} ms) · vs. {LATENCY_DATA.oursTextMs} ms autoregressive text
          </span>
        </div>

        <div className="latency-bar" aria-label="Inference latency breakdown">
          {LATENCY_DATA.breakdown.map((seg) => (
            <div
              key={seg.label}
              title={`${seg.label}: ${seg.ms} ms`}
              style={{
                width: `${Math.max(2, (seg.ms / totalMs) * 100)}%`,
                background: seg.color,
              }}
            />
          ))}
        </div>

        <div className="latency-legend">
          {LATENCY_DATA.breakdown.map((seg) => (
            <span key={seg.label}>
              <i className="latency-dot" style={{ background: seg.color }} />
              {seg.label}: <strong style={{ fontFamily: 'var(--mono)' }}>{seg.ms} ms</strong>
            </span>
          ))}
        </div>
      </div>

      {/* Interactive 3s Trajectory Videos grouped cleanly by condition only */}
      <div className="plan-visual-card">
        <div className="plan-visual-head">
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '20px' }}>
              3-Second Open-Loop Trajectory Visualizations
            </h3>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-2)' }}>
              Projected 3D waypoints on both RGB and event views alongside top-view BEV rollouts (without ego status).
            </p>
          </div>
          <button
            type="button"
            className={`chip-btn${showBaselines ? ' on' : ''}`}
            onClick={() => setShowBaselines((b) => !b)}
          >
            Baselines: {showBaselines ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="family-tabs" role="tablist" aria-label="Planning condition filter" style={{ marginBottom: '18px' }}>
          {PLAN_COND_TABS.filter((t) => (grouped[t.key]?.length || 0) > 0).map((t) => (
            <button
              type="button"
              role="tab"
              key={t.key}
              aria-selected={cond === t.key}
              className={`chip-btn${cond === t.key ? ' on' : ''}`}
              onClick={() => setCond(t.key)}
            >
              {t.label} ({grouped[t.key]?.length || 0})
            </button>
          ))}
        </div>

        <div className="plan-cond-grid">
          {activeDemos.map((demo) => {
            const l2 = demo.planning_l2 || {};
            return (
              <div className="plan-video-frame" key={demo.name}>
                <div className="plan-video-bar">
                  <div className="traj-legend-row" style={{ color: '#e2edf6' }}>
                    <span>
                      <i className="traj-swatch" style={{ background: '#10b981' }} />
                      GT
                    </span>
                    <span>
                      <i className="traj-swatch" style={{ background: '#38bdf8' }} />
                      EventPilot ({l2.ours?.toFixed(2)} m)
                    </span>
                    {showBaselines && l2.ours_rgb != null && (
                      <span>
                        <i className="traj-swatch dashed" style={{ borderColor: '#f87171' }} />
                        RGB ({l2.ours_rgb.toFixed(2)} m)
                      </span>
                    )}
                    {showBaselines && l2.pwm != null && (
                      <span>
                        <i className="traj-swatch dashed" style={{ borderColor: '#fb923c' }} />
                        PWM ({l2.pwm.toFixed(2)} m)
                      </span>
                    )}
                  </div>
                </div>

                <DemoVideoPair
                  demo={demo}
                  playbackRate={1.0}
                  showBaselines={showBaselines}
                  compact
                />

                <div className="plan-video-foot">
                  <span>{demo.question}</span>
                  {showBaselines && (
                    <span style={{ fontFamily: 'var(--mono)', fontSize: '11.5px', color: 'var(--night-ink-2)' }}>
                      {l2.fsdrive != null && `FSDrive ${l2.fsdrive.toFixed(2)} m`}
                      {l2.impromptu != null && ` · Impromptu-VLA ${l2.impromptu.toFixed(2)} m`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
