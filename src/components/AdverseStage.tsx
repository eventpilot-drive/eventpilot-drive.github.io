import { useState } from 'react';
import rawDemos from '../data/realDemos.json';
import { BL_LABELS, BL_ORDER, type RealDemosBundle } from '../data/demoTypes';
import DemoVideoPair from './DemoVideoPair';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const STAGE_CASES = BUNDLE.stageIds.map((id) => BUNDLE.cases[id]);

const TAB_SHORT: Record<string, string> = {
  C_C3_evttc_93eec934_degraded: 'Overexposure TTC',
  B_B8_m3ed_f528751b_real_adverse: 'Night Target Speed',
  A_A2_peod_4e838d74_real_adverse: 'Glare Scale Motion',
  B_B4_dsec3dod_7194401d_degraded: 'Motion Blur 3D Dist.',
  E_E1_m3ed_e2443db6_real_adverse_left: 'Night Left-Turn Plan',
  F_F7_peod_966c4259_real_adverse: 'Overexposure Hard-to-See',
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

            <span className="stage-badge">
              {active.dataset} · {active.conditionLabel}
            </span>
          </div>

          <div style={{ padding: '14px' }}>
            <DemoVideoPair
              demo={active}
              playbackRate={rate}
              layout={layout}
              wipePercent={wipe}
              onWipeChange={setWipe}
              showBaselines={true}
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
                <span>
                  <i className="traj-swatch dashed" style={{ borderColor: '#f87171' }} />
                  Ours RGB ({active.planning_l2?.ours_rgb?.toFixed(2)} m)
                </span>
                <span>
                  <i className="traj-swatch dashed" style={{ borderColor: '#fb923c' }} />
                  PWM ({active.planning_l2?.pwm?.toFixed(2)} m)
                </span>
              </div>
            ) : (
              <div className="stage-gt">Ground Truth: {active.gt_text}</div>
            )}
          </div>

          <div className="pred-list">
            {isTraj && active.planning_l2 ? (
              [
                { key: 'ours', label: 'EventPilot (Ours)', isOurs: true },
                { key: 'ours_rgb', label: 'EventPilot (RGB only)', isOurs: false },
                { key: 'pwm', label: 'PWM', isOurs: false },
                { key: 'fsdrive', label: 'FSDrive', isOurs: false },
                { key: 'impromptu', label: 'Impromptu-VLA', isOurs: false },
              ]
                .filter((row) => active.planning_l2?.[row.key] != null)
                .map((row) => {
                  const val = active.planning_l2![row.key];
                  return (
                    <div className={`pred-item${row.isOurs ? ' is-ours' : ''}`} key={row.key}>
                      <span className="pred-model">{row.label}</span>
                      <span className={`pred-ans ${row.isOurs ? 'ok' : 'bad'}`}>
                        L2 {val.toFixed(2)} m
                      </span>
                    </div>
                  );
                })
            ) : (
              <>
                <div className="pred-item is-ours">
                  <span className="pred-model">EventPilot (Ours)</span>
                  <span className="pred-ans ok">✓ {active.ours_text}</span>
                </div>
                {BL_ORDER.filter((k) => active.baselines[k]?.text != null)
                  .slice(0, 5)
                  .map((k) => {
                    const b = active.baselines[k];
                    const ok = b.correct === true;
                    return (
                      <div className="pred-item" key={k}>
                        <span className="pred-model">{BL_LABELS[k] || k}</span>
                        <span className={`pred-ans ${ok ? 'ok' : 'bad'}`}>
                          {ok ? '✓' : '✕'} {b.text}
                        </span>
                      </div>
                    );
                  })}
              </>
            )}
          </div>

          <p className="stage-takeaway">
            {active.title} — Synchronized RGB and event streams play the observation window and
            hold at t = 0.0 s with calibrated sensor overlays.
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
              <small>
                {c.dataset} · {c.conditionLabel}
              </small>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
