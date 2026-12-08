import { Fragment, useMemo, useState } from 'react';
import {
  LEADERBOARD_ROWS,
  type LeaderboardRow,
  type ModelGroup,
} from '../data/leaderboard';

type MetricKey = 'clean' | 'realAdv' | 'degraded' | 'testAvg' | 'f0' | 'f1' | 'f2' | 'f3' | 'f4' | 'f5';
type ViewTab = 'eval' | 'families';

const GROUP_LABELS: Record<'all' | ModelGroup, string> = {
  all: 'All 21 Models',
  general: 'General VLMs',
  driving: 'Driving VLMs',
  event: 'Event VLMs',
  ours: 'EventPilot (Ours)',
};

const GROUP_ORDER: Array<{ id: ModelGroup; heading: string }> = [
  { id: 'general', heading: 'General VLMs' },
  { id: 'driving', heading: 'Driving VLMs' },
  { id: 'event', heading: 'Event-Based VLMs' },
  { id: 'ours', heading: 'Ours' },
];

const FAMILY_COLS = ['2D Motion', '3D State', 'Ego & Int.', 'Traffic', 'Planning', 'Hard-to-See'];

function getVal(row: LeaderboardRow, key: MetricKey): number {
  if (key.startsWith('f')) {
    return row.families[Number(key.slice(1))];
  }
  return row[key as 'clean' | 'realAdv' | 'degraded' | 'testAvg'];
}

export default function Leaderboard() {
  const [group, setGroup] = useState<'all' | ModelGroup>('all');
  const [view, setView] = useState<ViewTab>('eval');

  const colMax = useMemo(() => {
    const keys: MetricKey[] = ['clean', 'realAdv', 'degraded', 'testAvg', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5'];
    const map: Record<string, number> = {};
    for (const k of keys) {
      map[k] = Math.max(...LEADERBOARD_ROWS.map((r) => getVal(r, k)));
    }
    return map;
  }, []);

  const sections = useMemo(() => {
    if (group !== 'all') {
      return [{ id: group, heading: '', rows: LEADERBOARD_ROWS.filter((r) => r.group === group) }];
    }
    return GROUP_ORDER.map((g) => ({
      id: g.id,
      heading: g.heading,
      rows: LEADERBOARD_ROWS.filter((r) => r.group === g.id),
    }));
  }, [group]);

  const colCount = view === 'eval' ? 6 : 8;

  return (
    <div>
      <div className="lb-controls">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
          {(Object.keys(GROUP_LABELS) as Array<'all' | ModelGroup>).map((g) => (
            <button
              type="button"
              key={g}
              className={`chip-btn${group === g ? ' on' : ''}`}
              onClick={() => setGroup(g)}
            >
              {GROUP_LABELS[g]}
            </button>
          ))}
        </div>

        <div className="mode-pills" style={{ background: 'rgba(17,31,40,0.06)' }}>
          <button
            type="button"
            className={`mode-pill${view === 'eval' ? ' on' : ''}`}
            style={{ color: view === 'eval' ? '#fff' : 'var(--ink-2)' }}
            onClick={() => setView('eval')}
          >
            Imaging Robustness
          </button>
          <button
            type="button"
            className={`mode-pill${view === 'families' ? ' on' : ''}`}
            style={{ color: view === 'families' ? '#fff' : 'var(--ink-2)' }}
            onClick={() => setView('families')}
          >
            6-Family Breakdown
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Method</th>
              <th>Inputs</th>
              {view === 'eval' ? (
                <>
                  <th className="num">Clean</th>
                  <th className="num">Real Adverse</th>
                  <th className="num">Degraded</th>
                  <th className="num">Test Avg.</th>
                </>
              ) : (
                FAMILY_COLS.map((label) => (
                  <th key={label} className="num">
                    {label}
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {sections.map((sec) => (
              <Fragment key={sec.id}>
                {sec.heading && (
                  <tr className="table-group-row">
                    <td
                      colSpan={colCount}
                      style={{
                        background: 'var(--paper-2)',
                        fontFamily: 'var(--mono)',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: 'var(--ink-3)',
                        padding: '8px 14px',
                      }}
                    >
                      {sec.heading}
                    </td>
                  </tr>
                )}
                {sec.rows.map((r) => (
                  <tr
                    key={r.id}
                    className={r.isMainOurs ? 'is-main-ours' : r.isOurs ? 'is-ours' : undefined}
                  >
                    <td>{r.name}</td>
                    <td>
                      <span className={`input-pill${r.input.includes('Events') ? ' ev' : ''}`}>
                        {r.input}
                      </span>
                    </td>
                    {view === 'eval' ? (
                      <>
                        <td className={`num${r.clean === colMax.clean ? ' best-val' : ''}`}>
                          {r.clean.toFixed(1)}
                        </td>
                        <td className={`num${r.realAdv === colMax.realAdv ? ' best-val' : ''}`}>
                          {r.realAdv.toFixed(1)}
                        </td>
                        <td className={`num${r.degraded === colMax.degraded ? ' best-val' : ''}`}>
                          {r.degraded.toFixed(1)}
                        </td>
                        <td className={`num${r.testAvg === colMax.testAvg ? ' best-val' : ''}`}>
                          {r.testAvg.toFixed(1)}
                        </td>
                      </>
                    ) : (
                      r.families.map((val, fIdx) => {
                        const k = `f${fIdx}` as MetricKey;
                        return (
                          <td key={fIdx} className={`num${val === colMax[k] ? ' best-val' : ''}`}>
                            {val.toFixed(1)}
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
