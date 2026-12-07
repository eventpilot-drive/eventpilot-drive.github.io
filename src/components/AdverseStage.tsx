import { useState } from 'react';
import rawDemos from '../data/realDemos.json';
import type { RealDemosBundle } from '../data/demoTypes';
import DemoVideoPair from './DemoVideoPair';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const STAGE_CASES = BUNDLE.stageIds.map((id) => BUNDLE.cases[id]);

const TAB_SHORT: Record<string, string> = {
  F_F7_peod_966c4259_real_adverse: 'Tunnel Overexposure · Hidden Car',
  A_A1_peod_375cb95b_real_adverse: 'Pitch-Black Night · 2D Motion',
  B_B12_m3ed_fb2dd712_real_adverse: 'Dark Night · Future Distance',
  C_C3_evttc_93eec934_degraded: 'Overexposure · Time to Collision',
  D_D6_peod_2efb4725_real_adverse: 'Dark Night · Sudden Emergence',
  E_E1_m3ed_e2443db6_real_adverse_left: 'Night Crosswalk · Left Turn',
};

export default function AdverseStage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [layout, setLayout] = useState<'side-by-side' | 'wipe'>('side-by-side');
  const [wipe, setWipe] = useState(50);
  const [rate, setRate] = useState(1.0);
  const [replayTick, setReplayTick] = useState(0);

  const active = STAGE_CASES[activeIdx];
  const isTraj = active.metric === 'trajectory';

  return (
    <div>
      <div className="stage-shell stage-shell-wide">
        <div className="stage-viewport">
          <div className="stage-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div className="mode-pills" role="group" aria-label="Comparison layout">
                <button
                  type="button"
                  className={`mode-pill${layout === 'side-by-side' ? ' on' : ''}`}
                  onClick={() => setLayout('side-by-side')}
                >
                  Side-by-Side
                </button>
                <button
                  type="button"
                  className={`mode-pill${layout === 'wipe' ? ' on' : ''}`}
                  onClick={() => setLayout('wipe')}
                >
                  Split Wipe
                </button>
              </div>

              <div className="mode-pills" role="group" aria-label="Playback speed">
                {[
                  { label: '0.25×', val: 0.5 },
                  { label: '0.5×', val: 1.0 },
                  { label: '1.0×', val: 2.0 },
                ].map((s) => (
                  <button
                    type="button"
                    key={s.label}
                    className={`mode-pill${rate === s.val ? ' on' : ''}`}
                    onClick={() => setRate(s.val)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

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

            <span className="stage-badge">{active.conditionLabel}</span>
          </div>

          <div style={{ padding: '14px' }}>
            <DemoVideoPair
              demo={active}
              playbackRate={rate}
              layout={layout}
              wipePercent={wipe}
              onWipeChange={setWipe}
              showBaselines={false}
              replayTick={replayTick}
            />
          </div>
        </div>

        <div className="stage-panel">
          <div>
            <div className="stage-q-label">{active.familyName}</div>
            <h3 className="stage-question">{active.question}</h3>
            {isTraj ? (
              <div className="traj-legend-row">
                <span>
                  <i className="traj-swatch" style={{ background: '#10b981' }} />
                  Ground Truth
                </span>
                <span>
                  <i className="traj-swatch" style={{ background: '#38bdf8' }} />
                  EventPilot ({active.planning_l2?.ours?.toFixed(2)} m)
                </span>
              </div>
            ) : (
              <div className="stage-gt">Ground Truth: {active.gt_text}</div>
            )}
          </div>

          <div className="pred-list">
            {isTraj && active.planning_l2 ? (
              <div className="pred-item is-ours">
                <span className="pred-model">EventPilot (Ours)</span>
                <span className="pred-ans ok">L2 {active.planning_l2.ours.toFixed(2)} m</span>
              </div>
            ) : (
              <div className="pred-item is-ours">
                <span className="pred-model">EventPilot (Ours)</span>
                <span className="pred-ans ok">✓ {active.ours_text}</span>
              </div>
            )}
          </div>

          <p className="stage-takeaway">
            Synchronized RGB and event streams play the observation window cleanly and display
            calibrated target boxes and trajectories on the final query frame (t = 0.0 s).
          </p>
        </div>
      </div>

      <div className="stage-tabs stage-tabs-6" role="tablist" aria-label="Flagship driving demos">
        {STAGE_CASES.map((c, idx) => (
          <button
            type="button"
            role="tab"
            key={c.name}
            aria-selected={idx === activeIdx}
            className={`stage-tab${idx === activeIdx ? ' on' : ''}`}
            onClick={() => setActiveIdx(idx)}
          >
            <img src={c.eventPoster} alt="" className="stage-tab-thumb" loading="lazy" />
            <div>
              <b>{TAB_SHORT[c.name] || c.familyName}</b>
              <small>{c.conditionLabel}</small>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
