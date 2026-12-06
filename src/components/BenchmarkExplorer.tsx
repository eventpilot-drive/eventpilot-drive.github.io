import { useState } from 'react';
import { BENCHMARK_COMPARISON, DATASETS, QUESTION_FAMILIES } from '../data/benchmark';
import rawDemos from '../data/realDemos.json';
import type { RealDemosBundle } from '../data/demoTypes';
import DemoVideoPair from './DemoVideoPair';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const MAX_QA = Math.max(...DATASETS.map((d) => d.totalQA));

export default function BenchmarkExplorer() {
  const [selectedFamily, setSelectedFamily] = useState(QUESTION_FAMILIES[0].id);
  const family = QUESTION_FAMILIES.find((f) => f.id === selectedFamily) ?? QUESTION_FAMILIES[0];
  const famDemoId = BUNDLE.familyDemoIds?.[family.id];
  const famDemo = famDemoId ? BUNDLE.cases[famDemoId] : undefined;

  return (
    <div>
      {/* 1. Fixed full-width Data Construction Pipeline figure (large & legible) */}
      <div className="figure-frame" style={{ marginBottom: '28px' }}>
        <img
          src="/media/figures/data_pipeline.png"
          alt="EventPilot benchmark construction pipeline"
          loading="lazy"
        />
        <p className="figure-cap">
          <strong>Physical &amp; geometric ground truth only.</strong> Every answer is computed
          directly from 3D bounding boxes, tracks, ego poses, HD maps, vehicle signals, and
          measured time-to-collision, eliminating frame-biased LLM labeling.
        </p>
      </div>

      {/* 2. Fixed full-width Eight Driving Datasets card (compact 2-column grid) */}
      <div className="panel-card" style={{ marginBottom: '48px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '18px',
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 4px' }}>Eight Driving Datasets (6 Real + 2 Simulated)</h3>
            <p className="panel-sub" style={{ margin: 0 }}>
              1,763,327 Q&amp;A pairs across 1,730 train and 202 strictly held-out test sequences.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', fontSize: '12px', fontFamily: 'var(--mono)' }}>
            <span>
              <i className="latency-dot" style={{ background: 'var(--cyan)' }} />
              Real Event Camera
            </span>
            <span>
              <i className="latency-dot" style={{ background: 'var(--amber)' }} />
              Simulated (v2e)
            </span>
          </div>
        </div>

        <div className="ds-grid-2">
          {DATASETS.map((ds) => (
            <div className="ds-row" key={ds.name} style={{ marginBottom: 0 }}>
              <div className="ds-row-top">
                <span>
                  <span className="ds-name">{ds.name}</span>
                  <span className={`ds-tag ${ds.source === 'Real' ? 'real' : 'sim'}`}>
                    {ds.source === 'Real' ? 'Real' : 'v2e'}
                  </span>
                </span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--ink-2)' }}>
                  {ds.totalQA.toLocaleString()} QA · {ds.trainSeq}/{ds.testSeq} seq
                </span>
              </div>
              <div className="ds-track">
                <div
                  className={`ds-fill ${ds.source === 'Real' ? 'real' : 'sim'}`}
                  style={{ width: `${Math.max(4, (ds.totalQA / MAX_QA) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Interactive 6 Question Families selector (placed below fixed cards with consistent height) */}
      <div style={{ marginBottom: '48px' }}>
        <h3 style={{ fontSize: '21px', marginBottom: '14px' }}>
          Six Driving-Loop Question Families (21 Task Types)
        </h3>
        <div className="family-tabs" role="tablist" aria-label="Question families">
          {QUESTION_FAMILIES.map((f) => (
            <button
              type="button"
              role="tab"
              key={f.id}
              aria-selected={f.id === family.id}
              className={`chip-btn${f.id === family.id ? ' on' : ''}`}
              onClick={() => setSelectedFamily(f.id)}
            >
              {f.index}. {f.name}
            </button>
          ))}
        </div>

        <div className="family-card family-card-fixed">
          <div className="family-card-head">
            <div>
              <h3>
                Family {family.index}: {family.name}
              </h3>
              <p>{family.summary}</p>
            </div>
            <div className="family-count">
              Train {family.trainQA.toLocaleString()} · Test {family.testQA.toLocaleString()}
            </div>
          </div>

          {famDemo && (
            <div className="family-visual-box">
              <div className="family-visual-head">
                <span className="family-visual-tag">
                  Representative Example · {famDemo.conditionLabel}
                </span>
                <span className="family-visual-ans">
                  {famDemo.metric === 'trajectory' && famDemo.planning_l2 ? (
                    <>
                      EventPilot L2 <strong>{famDemo.planning_l2.ours?.toFixed(2)} m</strong> vs. RGB{' '}
                      {famDemo.planning_l2.ours_rgb?.toFixed(2)} m
                    </>
                  ) : (
                    <>
                      GT: <strong>{famDemo.gt_text}</strong> · EventPilot:{' '}
                      <strong>{famDemo.ours_text} ✓</strong>
                    </>
                  )}
                </span>
              </div>
              <DemoVideoPair demo={famDemo} playbackRate={1.0} showBaselines={true} compact />
              <p className="family-visual-q">“{famDemo.question}”</p>
            </div>
          )}

          <div className="qtype-grid">
            {family.types.map((qt) => (
              <div className="qtype-item" key={qt.name}>
                <div className="qtype-top">
                  <strong>{qt.name}</strong>
                  <span className="qtype-badge">{qt.answerType}</span>
                </div>
                <p className="qtype-example" style={{ marginBottom: 0 }}>
                  “{qt.example}”
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Compact full-fit Comparison Table (zero horizontal scroll on desktop) */}
      <div>
        <h3 style={{ fontSize: '21px', marginBottom: '14px' }}>
          Comparison with Existing Event-Language Benchmarks
        </h3>
        <div className="table-scroll">
          <table className="data-table data-table-compact">
            <thead>
              <tr>
                <th>Benchmark</th>
                <th>Inputs</th>
                <th>Events</th>
                <th>Labels</th>
                <th>Scoring</th>
                <th className="num">Geo.</th>
                <th className="num">Motion</th>
                <th className="num">Agent</th>
                <th className="num">Traj.</th>
                <th className="num">Adverse</th>
                <th className="num">#QA</th>
              </tr>
            </thead>
            <tbody>
              {BENCHMARK_COMPARISON.map((row) => (
                <tr key={row.name} className={row.isOurs ? 'is-main-ours' : undefined}>
                  <td>{row.name}</td>
                  <td>{row.input.replace('Events', 'E').replace('Frame', 'F')}</td>
                  <td>{row.events}</td>
                  <td>{row.labels}</td>
                  <td>{row.scoring}</td>
                  <td className="num">{row.metricGeo ? '✓' : '·'}</td>
                  <td className="num">{row.metricMotion ? '✓' : '·'}</td>
                  <td className="num">{row.agentPred ? '✓' : '·'}</td>
                  <td className="num">{row.egoTraj ? '✓' : '·'}</td>
                  <td className="num">{row.adverse ? '✓' : '·'}</td>
                  <td className="num">{row.scale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '12.5px', color: 'var(--ink-3)', marginTop: '10px', marginBottom: 0 }}>
          Inputs: E = events, 1 F = single RGB frame, Video = multi-frame RGB. Columns check metric geometry (Geo.), metric motion (Motion), agent prediction (Agent), ego trajectory (Traj.), and adverse visibility evaluation (Adverse).
        </p>
      </div>
    </div>
  );
}
