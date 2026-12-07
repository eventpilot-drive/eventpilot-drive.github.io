import { useMemo, useState } from 'react';
import {
  LEADERBOARD_ROWS,
  type LeaderboardRow,
  type ModelGroup,
} from '../data/leaderboard';

type SortKey = 'clean' | 'realAdv' | 'degraded' | 'testAvg' | 'f0' | 'f1' | 'f2' | 'f3' | 'f4' | 'f5';
type ViewTab = 'eval' | 'families';

const GROUP_LABELS: Record<'all' | ModelGroup, string> = {
  all: 'All 21 Models',
  ours: 'EventPilot (Ours)',
  general: 'General VLMs',
  driving: 'Driving VLMs',
  event: 'Event VLMs',
};

const FAMILY_COLS = ['2D Motion', '3D State', 'Ego & Int.', 'Traffic', 'Planning', 'Hard-to-See'];

function getVal(row: LeaderboardRow, key: SortKey): number {
  if (key.startsWith('f')) {
    return row.families[Number(key.slice(1))];
  }
  return row[key as 'clean' | 'realAdv' | 'degraded' | 'testAvg'];
}

export default function Leaderboard() {
  const [group, setGroup] = useState<'all' | ModelGroup>('all');
  const [view, setView] = useState<ViewTab>('eval');
  const [sortKey, setSortKey] = useState<SortKey>('degraded');
  const [sortDesc, setSortDesc] = useState(true);

  const rows = useMemo(() => {
    const base = group === 'all' ? LEADERBOARD_ROWS : LEADERBOARD_ROWS.filter((r) => r.group === group);
    return [...base].sort((a, b) => {
      const diff = getVal(b, sortKey) - getVal(a, sortKey);
      return sortDesc ? diff : -diff;
    });
  }, [group, sortKey, sortDesc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((d) => !d);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const colMax = useMemo(() => {
    const keys: SortKey[] = ['clean', 'realAdv', 'degraded', 'testAvg', 'f0', 'f1', 'f2', 'f3', 'f4', 'f5'];
    const map: Record<string, number> = {};
    for (const k of keys) {
      map[k] = Math.max(...LEADERBOARD_ROWS.map((r) => getVal(r, k)));
    }
    return map;
  }, []);

  const arrow = (key: SortKey) => (sortKey === key ? (sortDesc ? ' ↓' : ' ↑') : '');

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
              <th>#</th>
              <th>Method</th>
              <th>Inputs</th>
              {view === 'eval' ? (
                <>
                  <th className="num sortable" onClick={() => handleSort('clean')}>
                    Clean{arrow('clean')}
                  </th>
                  <th className="num sortable" onClick={() => handleSort('realAdv')}>
                    Real Adverse{arrow('realAdv')}
                  </th>
                  <th className="num sortable" onClick={() => handleSort('degraded')}>
                    Degraded{arrow('degraded')}
                  </th>
                  <th className="num sortable" onClick={() => handleSort('testAvg')}>
                    Test Avg.{arrow('testAvg')}
                  </th>
                </>
              ) : (
                FAMILY_COLS.map((label, idx) => {
                  const k = `f${idx}` as SortKey;
                  return (
                    <th key={label} className="num sortable" onClick={() => handleSort(k)}>
                      {label}
                      {arrow(k)}
                    </th>
                  );
                })
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr
                key={r.id}
                className={r.isMainOurs ? 'is-main-ours' : r.isOurs ? 'is-ours' : undefined}
              >
                <td style={{ fontFamily: 'var(--mono)', color: 'var(--ink-3)' }}>{idx + 1}</td>
                <td>
                  {r.name}
                  {r.note && (
                    <span
                      title={r.note}
                      style={{ marginLeft: '5px', color: 'var(--ink-3)', fontSize: '11px' }}
                    >
                      †
                    </span>
                  )}
                </td>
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
                    const k = `f${fIdx}` as SortKey;
                    return (
                      <td key={fIdx} className={`num${val === colMax[k] ? ' best-val' : ''}`}>
                        {val.toFixed(1)}
                      </td>
                    );
                  })
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: '12.5px', color: 'var(--ink-3)', marginTop: '10px', marginBottom: 0 }}>
        <sup>†</sup> Does not follow the structured JSON output format required by Family 5 (Ego Planning) future-motion queries.
      </p>
    </div>
  );
}
