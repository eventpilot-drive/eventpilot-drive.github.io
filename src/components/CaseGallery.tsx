import { useEffect, useMemo, useState } from 'react';
import rawDemos from '../data/realDemos.json';
import { BL_LABELS, BL_ORDER, type RealDemosBundle } from '../data/demoTypes';
import { QUESTION_FAMILIES } from '../data/benchmark';
import DemoVideoPair from './DemoVideoPair';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const ALL_CASES = BUNDLE.explorerIds.map((id) => BUNDLE.cases[id]);

type CondFilter = 'all' | 'real_adverse' | 'motion_blur' | 'low_light' | 'overexpose' | 'clean';

const COND_OPTIONS: Array<{ id: CondFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'real_adverse', label: 'Real Adverse' },
  { id: 'overexpose', label: 'Overexposure' },
  { id: 'low_light', label: 'Low Light' },
  { id: 'motion_blur', label: 'Motion Blur' },
  { id: 'clean', label: 'Clean' },
];

const INITIAL_LIMIT = 6;

export default function CaseGallery() {
  const [familyFilter, setFamilyFilter] = useState<string>('all');
  const [condFilter, setCondFilter] = useState<CondFilter>('all');
  const [rate, setRate] = useState(1.0);
  const [showBaselines, setShowBaselines] = useState(true);
  const [limit, setLimit] = useState(INITIAL_LIMIT);
  const [defaultCompact, setDefaultCompact] = useState(false);
  const [cardOverrides, setCardOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onSelectFamily = (e: Event) => {
      const fid = (e as CustomEvent<string>).detail;
      if (typeof fid === 'string') {
        setFamilyFilter(fid);
        setCondFilter('all');
        setLimit(INITIAL_LIMIT);
      }
    };
    window.addEventListener('eventpilot:select-family', onSelectFamily);
    return () => window.removeEventListener('eventpilot:select-family', onSelectFamily);
  }, []);

  const famCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of ALL_CASES) m[c.familyId] = (m[c.familyId] || 0) + 1;
    return m;
  }, []);

  const condCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of ALL_CASES) {
      if (familyFilter !== 'all' && c.familyId !== familyFilter) continue;
      m[c.conditionKind] = (m[c.conditionKind] || 0) + 1;
    }
    return m;
  }, [familyFilter]);

  const filtered = useMemo(
    () =>
      ALL_CASES.filter((c) => {
        if (familyFilter !== 'all' && c.familyId !== familyFilter) return false;
        if (condFilter !== 'all' && c.conditionKind !== condFilter) return false;
        return true;
      }),
    [familyFilter, condFilter]
  );

  const visible = filtered.slice(0, limit);

  const isCardCollapsed = (id: string) =>
    cardOverrides[id] !== undefined ? cardOverrides[id] : defaultCompact;

  const toggleCard = (id: string) => {
    setCardOverrides((prev) => ({
      ...prev,
      [id]: !isCardCollapsed(id),
    }));
  };

  const toggleAllCompact = () => {
    const next = !defaultCompact;
    setDefaultCompact(next);
    setCardOverrides({});
  };

  const handleFamilyChange = (fid: string) => {
    setFamilyFilter(fid);
    setLimit(INITIAL_LIMIT);
  };

  const handleCondChange = (cid: CondFilter) => {
    setCondFilter(cid);
    setLimit(INITIAL_LIMIT);
  };

  return (
    <div>
      <div className="explorer-filters">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
          <button
            type="button"
            className={`chip-btn${familyFilter === 'all' ? ' on' : ''}`}
            onClick={() => handleFamilyChange('all')}
          >
            All 6 Families ({ALL_CASES.length})
          </button>
          {QUESTION_FAMILIES.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`chip-btn${familyFilter === f.id ? ' on' : ''}`}
              onClick={() => handleFamilyChange(f.id)}
            >
              {f.shortName} ({famCounts[f.id] || 0})
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <div className="mode-pills" role="group" aria-label="Condition filter">
            {COND_OPTIONS.map((cond) => {
              const cnt = cond.id === 'all' ? filtered.length : condCounts[cond.id] || 0;
              return (
                <button
                  type="button"
                  key={cond.id}
                  className={`mode-pill${condFilter === cond.id ? ' on' : ''}`}
                  onClick={() => handleCondChange(cond.id)}
                >
                  {cond.label}
                  {cond.id !== 'all' ? ` (${cnt})` : ''}
                </button>
              );
            })}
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
            className={`chip-btn${showBaselines ? ' on' : ''}`}
            onClick={() => setShowBaselines((b) => !b)}
          >
            Baselines: {showBaselines ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            className={`chip-btn${defaultCompact ? ' on' : ''}`}
            onClick={toggleAllCompact}
          >
            {defaultCompact ? 'Cards: Collapsed' : 'Cards: Expanded'}
          </button>
        </div>
      </div>

      <div className="explorer-status-bar">
        <span>
          Showing <strong>{visible.length}</strong> of <strong>{filtered.length}</strong> matching
          cases ({ALL_CASES.length} total)
        </span>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {limit < filtered.length && (
            <button
              type="button"
              className="exp-mini-btn"
              onClick={() => setLimit(filtered.length)}
            >
              Expand all {filtered.length}
            </button>
          )}
          {limit > INITIAL_LIMIT && (
            <button
              type="button"
              className="exp-mini-btn"
              onClick={() => setLimit(INITIAL_LIMIT)}
            >
              Fold back to {INITIAL_LIMIT}
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="exp-empty">
          No demo clips match this exact filter combination. Try switching to “All”.
        </div>
      ) : (
        <div className="explorer-grid-2">
          {visible.map((item) => {
            const isTraj = item.metric === 'trajectory';
            const collapsed = isCardCollapsed(item.name);

            return (
              <article className={`exp-card${collapsed ? ' is-collapsed' : ''}`} key={item.name}>
                <div className="exp-meta">
                  <span className="exp-family">{item.familyName}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="exp-cond">{item.conditionLabel}</span>
                    <button
                      type="button"
                      className="exp-fold-btn"
                      onClick={() => toggleCard(item.name)}
                      aria-expanded={!collapsed}
                    >
                      {collapsed ? 'Expand ▾' : 'Collapse ▴'}
                    </button>
                  </div>
                </div>

                {collapsed ? (
                  <button
                    type="button"
                    className="exp-compact-body"
                    onClick={() => toggleCard(item.name)}
                  >
                    <div className="exp-compact-thumbs">
                      <img src={item.rgbPoster} alt="" loading="lazy" />
                      <img src={item.eventPoster} alt="" loading="lazy" />
                    </div>
                    <div className="exp-compact-info">
                      <p className="exp-q" style={{ marginBottom: '6px' }}>
                        “{item.question}”
                      </p>
                      <div className="exp-ans-strip" style={{ borderTop: 0, paddingTop: 0 }}>
                        {isTraj && item.planning_l2 ? (
                          <span className="ans-pill ours">
                            EventPilot L2 {item.planning_l2.ours?.toFixed(2)} m
                          </span>
                        ) : (
                          <>
                            <span className="ans-pill gt">GT: {item.gt_text}</span>
                            <span className="ans-pill ours">Ours: {item.ours_text} ✓</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                ) : (
                  <>
                    <DemoVideoPair
                      demo={item}
                      playbackRate={rate}
                      showBaselines={showBaselines}
                      compact
                    />

                    <p className="exp-q">“{item.question}”</p>

                    {isTraj && item.planning_l2 ? (
                      <div className="exp-ans-strip">
                        <span className="ans-pill gt">GT 3s Trajectory</span>
                        <span className="ans-pill ours">
                          EventPilot: L2 {item.planning_l2.ours?.toFixed(2)} m
                        </span>
                        {showBaselines && item.planning_l2.ours_rgb != null && (
                          <span className="ans-pill bad">
                            Ours (RGB): {item.planning_l2.ours_rgb.toFixed(2)} m
                          </span>
                        )}
                        {showBaselines && item.planning_l2.pwm != null && (
                          <span className="ans-pill bad">
                            PWM: {item.planning_l2.pwm.toFixed(2)} m
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="exp-ans-strip">
                        <span className="ans-pill gt">GT: {item.gt_text}</span>
                        <span className="ans-pill ours">EventPilot: {item.ours_text} ✓</span>
                        {showBaselines &&
                          BL_ORDER.filter((k) => item.baselines[k]?.text != null).map((k) => {
                            const b = item.baselines[k];
                            const ok = b.correct === true;
                            return (
                              <span key={k} className={`ans-pill ${ok ? 'ok-bl' : 'bad'}`}>
                                {BL_LABELS[k] || k}: {b.text} {ok ? '✓' : '✕'}
                              </span>
                            );
                          })}
                      </div>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom fold / expand controls */}
      {filtered.length > INITIAL_LIMIT && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            marginTop: '28px',
          }}
        >
          {limit < filtered.length && (
            <>
              <button
                type="button"
                className="hbtn hbtn-glass"
                onClick={() => setLimit((l) => Math.min(filtered.length, l + 12))}
              >
                Load 12 more ({filtered.length - limit} remaining)
              </button>
              <button
                type="button"
                className="hbtn hbtn-solid"
                onClick={() => setLimit(filtered.length)}
              >
                Expand all {filtered.length} cases
              </button>
            </>
          )}
          {limit > INITIAL_LIMIT && (
            <button
              type="button"
              className="hbtn hbtn-glass"
              onClick={() => setLimit(INITIAL_LIMIT)}
            >
              Collapse back to {INITIAL_LIMIT}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
