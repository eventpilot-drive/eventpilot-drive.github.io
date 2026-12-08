import { LATENCY_DATA, PLANNING_ROWS } from '../data/leaderboard';

export default function PlanningShowcase() {
  const totalMs = LATENCY_DATA.breakdown.reduce((acc, b) => acc + b.ms, 0);

  const jumpToPlanningCases = () => {
    window.dispatchEvent(new CustomEvent('eventpilot:select-family', { detail: 'ego-planning' }));
    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Single transposed table: Methods as rows, Datasets × Conditions as grouped columns */}
      <div>
        <div className="table-scroll">
          <table className="data-table data-table-compact plan-matrix">
            <thead>
              <tr>
                <th rowSpan={2} style={{ verticalAlign: 'bottom' }}>
                  Method
                </th>
                <th colSpan={2} className="plan-ds-head">
                  nuScenes
                </th>
                <th colSpan={2} className="plan-ds-head">
                  Argoverse 2
                </th>
                <th colSpan={3} className="plan-ds-head">
                  M3ED
                </th>
                <th colSpan={3} className="plan-ds-head">
                  DDD20
                </th>
              </tr>
              <tr>
                {PLANNING_ROWS.map((r, i) => {
                  const isGroupStart = i === 0 || PLANNING_ROWS[i - 1].dataset !== r.dataset;
                  const shortCond =
                    r.condition === 'Real Adverse' ? 'Adv.' : r.condition === 'Degraded' ? 'Deg.' : 'Clean';
                  return (
                    <th
                      key={`${r.dataset}-${r.condition}`}
                      className={`num${isGroupStart ? ' plan-group-start' : ''}`}
                    >
                      {shortCond}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  { label: 'Impromptu-VLA', field: 'impromptu', isOurs: false },
                  { label: 'FSDrive', field: 'fsdrive', isOurs: false },
                  { label: 'PWM', field: 'pwm', isOurs: false },
                  { label: 'Ours (RGB)', field: 'oursRgb', isOurs: false },
                  { label: 'EventPilot (Ours)', field: 'ours', isOurs: true },
                ] as const
              ).map((m) => (
                <tr key={m.label} className={m.isOurs ? 'is-main-ours' : undefined}>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: m.isOurs ? 700 : 500 }}>{m.label}</td>
                  {PLANNING_ROWS.map((r, i) => {
                    const isGroupStart = i === 0 || PLANNING_ROWS[i - 1].dataset !== r.dataset;
                    return (
                      <td
                        key={`${m.label}-${r.dataset}-${r.condition}`}
                        className={`num${m.isOurs ? ' best-val' : ''}${isGroupStart ? ' plan-group-start' : ''}`}
                      >
                        {r[m.field].toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="plan-delta-row">
                <td style={{ whiteSpace: 'nowrap', color: '#047857', fontWeight: 600 }}>vs. RGB</td>
                {PLANNING_ROWS.map((r, i) => {
                  const isGroupStart = i === 0 || PLANNING_ROWS[i - 1].dataset !== r.dataset;
                  const pct = ((r.ours - r.oursRgb) / r.oursRgb) * 100;
                  return (
                    <td
                      key={`delta-${r.dataset}-${r.condition}`}
                      className={`num${isGroupStart ? ' plan-group-start' : ''}`}
                      style={{ color: '#047857', fontWeight: 700 }}
                    >
                      {pct.toFixed(0)}%
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '12.5px', color: 'var(--ink-3)', marginTop: '10px', marginBottom: 0 }}>
          Average L2 trajectory error in meters (↓ lower is better) over 1 to 3 s without ego status. Adv. = Real Adverse, Deg. = Degraded.
        </p>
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

        <div
          style={{
            marginTop: '18px',
            paddingTop: '16px',
            borderTop: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <span style={{ fontSize: '13.5px', color: 'var(--ink-2)' }}>
            Inspect interactive 3-second projected trajectories and top-view BEV rollouts across all imaging conditions.
          </span>
          <button type="button" className="chip-btn on" onClick={jumpToPlanningCases}>
            View Planning Demos in Explorer →
          </button>
        </div>
      </div>
    </div>
  );
}
