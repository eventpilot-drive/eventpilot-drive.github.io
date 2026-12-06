import { useState } from 'react';
import { LATENCY_DATA, PLANNING_ROWS, type PlanningDatasetRow } from '../data/leaderboard';
import rawDemos from '../data/realDemos.json';
import type { RealDemosBundle } from '../data/demoTypes';
import DemoVideoPair from './DemoVideoPair';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const PLAN_DEMOS = BUNDLE.planningIds.map((id) => BUNDLE.cases[id]);

function formatPlanLabel(name: string, dataset: string, cond: string): string {
  const maneuver = name.split('_').pop() || '';
  const mMap: Record<string, string> = {
    left: 'Turn Left',
    right: 'Turn Right',
    straight: 'Straight',
    slowdown: 'Slowdown',
    stop: 'Stop',
  };
  const mLabel = mMap[maneuver] || maneuver;
  return `${dataset} · ${cond} · ${mLabel}`;
}

type DsFilter = 'All' | PlanningDatasetRow['dataset'];
const DS_OPTIONS: DsFilter[] = ['All', 'nuScenes', 'Argoverse 2', 'M3ED', 'DDD20'];

export default function PlanningShowcase() {
  const [ds, setDs] = useState<DsFilter>('All');
  const [visualMode, setVisualMode] = useState<'videos' | 'plate'>('videos');
  const [planIdx, setPlanIdx] = useState(0);
  const [showBaselines, setShowBaselines] = useState(true);
  const [replayTick, setReplayTick] = useState(0);

  const rows = ds === 'All' ? PLANNING_ROWS : PLANNING_ROWS.filter((r) => r.dataset === ds);
  const totalMs = LATENCY_DATA.breakdown.reduce((acc, b) => acc + b.ms, 0);
  const activePlan = PLAN_DEMOS[planIdx];
  const l2 = activePlan.planning_l2 || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div>
        <div className="family-tabs" style={{ marginBottom: '18px' }}>
          {DS_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt}
              className={`chip-btn${ds === opt ? ' on' : ''}`}
              onClick={() => setDs(opt)}
            >
              {opt === 'All' ? 'All 4 Datasets (10 / 10 First)' : opt}
            </button>
          ))}
        </div>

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
              {rows.map((r) => {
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

      {/* Interactive 3s Trajectory Video Stage + Paper Figure Switcher */}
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
          <div className="mode-pills" style={{ background: 'rgba(17,31,40,0.06)' }}>
            <button
              type="button"
              className={`mode-pill${visualMode === 'videos' ? ' on' : ''}`}
              style={{ color: visualMode === 'videos' ? '#fff' : 'var(--ink-2)' }}
              onClick={() => setVisualMode('videos')}
            >
              Interactive Videos ({PLAN_DEMOS.length})
            </button>
            <button
              type="button"
              className={`mode-pill${visualMode === 'plate' ? ' on' : ''}`}
              style={{ color: visualMode === 'plate' ? '#fff' : 'var(--ink-2)' }}
              onClick={() => setVisualMode('plate')}
            >
              Paper Plate (DDD20 &amp; M3ED)
            </button>
          </div>
        </div>

        {visualMode === 'videos' ? (
          <div>
            <div className="family-tabs" style={{ marginBottom: '16px' }}>
              {PLAN_DEMOS.map((p, idx) => (
                <button
                  type="button"
                  key={p.name}
                  className={`chip-btn${idx === planIdx ? ' on' : ''}`}
                  onClick={() => setPlanIdx(idx)}
                >
                  {formatPlanLabel(p.name, p.dataset, p.conditionLabel)}
                </button>
              ))}
            </div>

            <div className="plan-video-frame">
              <div className="plan-video-bar">
                <div className="traj-legend-row" style={{ color: '#e2edf6' }}>
                  <span>
                    <i className="traj-swatch" style={{ background: '#10b981' }} />
                    Ground Truth
                  </span>
                  <span>
                    <i className="traj-swatch" style={{ background: '#38bdf8' }} />
                    EventPilot ({l2.ours?.toFixed(2)} m)
                  </span>
                  {showBaselines && l2.ours_rgb != null && (
                    <span>
                      <i className="traj-swatch dashed" style={{ borderColor: '#f87171' }} />
                      Ours RGB ({l2.ours_rgb.toFixed(2)} m)
                    </span>
                  )}
                  {showBaselines && l2.pwm != null && (
                    <span>
                      <i className="traj-swatch dashed" style={{ borderColor: '#fb923c' }} />
                      PWM ({l2.pwm.toFixed(2)} m)
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className={`mode-pill${showBaselines ? ' on' : ''}`}
                    style={{ border: '1px solid var(--night-line)' }}
                    onClick={() => setShowBaselines((b) => !b)}
                  >
                    Baselines: {showBaselines ? 'ON' : 'OFF'}
                  </button>
                  <button
                    type="button"
                    className="mode-pill"
                    style={{
                      border: '1px solid var(--night-line)',
                      background: 'rgba(255,255,255,0.06)',
                      color: '#eef4f9',
                    }}
                    onClick={() => setReplayTick((t) => t + 1)}
                  >
                    ↻ Replay
                  </button>
                </div>
              </div>

              <DemoVideoPair
                demo={activePlan}
                playbackRate={1.0}
                showBaselines={showBaselines}
                replayTick={replayTick}
              />

              <div className="plan-video-foot">
                <span>{activePlan.question}</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--night-ink-2)' }}>
                  {l2.fsdrive != null && `FSDrive ${l2.fsdrive.toFixed(2)} m`}
                  {l2.impromptu != null && ` · Impromptu-VLA ${l2.impromptu.toFixed(2)} m`}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <img
              src="/media/figures/planning_qual.png"
              alt="Qualitative open-loop planning trajectories in night and overexposed driving"
              loading="lazy"
              style={{ width: '100%', borderRadius: '10px' }}
            />
            <p className="figure-cap">
              <strong>Real night and overexposed planning (without ego status).</strong> On unlit
              curves and white-out exposure in DDD20 and M3ED, baseline planners drift straight or
              halt, whereas EventPilot tracks ground-truth trajectories by recovering road structure
              and ego motion from the event stream.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
