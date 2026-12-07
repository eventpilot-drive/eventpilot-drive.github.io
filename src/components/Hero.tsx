import { useEffect, useRef, useState } from 'react';
import rawDemos from '../data/realDemos.json';
import type { RealDemosBundle } from '../data/demoTypes';

const BUNDLE = rawDemos as unknown as RealDemosBundle;
const TILES = BUNDLE.heroTiles; // All curated pure-event clips
const ROW_COUNT = 4;
const ROW_SIZE = Math.ceil(TILES.length / ROW_COUNT);

const ROWS = Array.from({ length: ROW_COUNT }, (_, i) =>
  TILES.slice(i * ROW_SIZE, (i + 1) * ROW_SIZE)
);

export default function Hero() {
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPaused(true);
      return;
    }

    const videos = videoRefs.current.filter((v): v is HTMLVideoElement => Boolean(v));
    if (paused) {
      videos.forEach((v) => v.pause());
      return;
    }

    // Lazily load & play only tiles currently intersecting the viewport so all 80 clips stay silky-smooth
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const v = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            if (!v.getAttribute('src') && v.dataset.src) {
              v.src = v.dataset.src;
            }
            v.playbackRate = 0.75;
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        }
      },
      { root: null, rootMargin: '60px' }
    );

    videos.forEach((v) => io.observe(v));
    return () => {
      io.disconnect();
      videos.forEach((v) => v.pause());
    };
  }, [paused]);

  let vIdx = 0;

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`hero${paused ? ' is-paused' : ''}`}
      aria-labelledby="hero-title"
    >
      <div className="hm hm-full80" aria-hidden="true">
        {ROWS.map((row, rIdx) => (
          <div className="hm-row hm-row-long" key={rIdx}>
            {[...row, ...row].map((tile, tIdx) => {
              const myIdx = vIdx++;
              return (
                <span className="hm-tile" key={`${rIdx}-${tIdx}`}>
                  <video
                    ref={(el) => {
                      videoRefs.current[myIdx] = el;
                    }}
                    data-src={tile.video}
                    poster={tile.poster}
                    muted
                    loop
                    playsInline
                    preload="none"
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>

      <div className="hero-shade" aria-hidden="true" />

      <div className="hero-copy">
        <h1 id="hero-title">
          Event<span>Pilot</span>
        </h1>
        <p className="hero-sub">Event Cameras for Dynamic Driving Reasoning and Planning</p>
        <p className="hero-desc">
          A 1.76M-question physical ground-truth benchmark and single-stage event vision-language
          model &amp; planner recovering agent and ego dynamics where RGB frames fail.
        </p>

        <p className="hero-authors">
          Dongyue Lu<sup>1,2</sup> &nbsp;·&nbsp; Guian Fang<sup>1</sup> &nbsp;·&nbsp; Ao Liang<sup>1</sup> &nbsp;·&nbsp; Wei Chow<sup>1</sup> &nbsp;·&nbsp; Lingdong Kong<sup>1,3</sup> &nbsp;·&nbsp; Camille Simon Chane<sup>4</sup> &nbsp;·&nbsp; Wei Tsang Ooi<sup>1,2</sup>
        </p>

        <div className="hero-affils">
          <span><sup>1</sup>National University of Singapore</span>
          <span><sup>2</sup>IPAL, CNRS IRL 2955, Singapore</span>
          <span><sup>3</sup>CNRS@CREATE</span>
          <span><sup>4</sup>ETIS UMR 8051, CY Cergy Paris University, ENSEA, CNRS, France</span>
        </div>

        <div className="hero-btns">
          <a className="hbtn hbtn-solid" href="#demo">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5z" />
            </svg>
            Interactive Demo
          </a>
          <a
            className="hbtn hbtn-glass"
            href="/EventPilot.pdf"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M9 13h6M9 17h6" />
            </svg>
            Paper
          </a>
          <a
            className="hbtn hbtn-glass"
            href="https://github.com/DylanOrange/EventPilot"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .7a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2.23c-3.22.7-3.9-1.37-3.9-1.37-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.57-.3-5.27-1.29-5.27-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.93 10.93 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.4-2.71 5.38-5.29 5.67.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z" />
            </svg>
            Code
          </a>
          <a
            className="hbtn hbtn-glass"
            href="https://huggingface.co/datasets/dylanorange/EventPilot"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <ellipse cx="12" cy="5" rx="8" ry="3" />
              <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
            </svg>
            Dataset
          </a>
          <a
            className="hbtn hbtn-glass"
            href="https://huggingface.co/dylanorange/EventPilot-models"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 3 4 7.5v9L12 21l8-4.5v-9z" />
              <path d="M4 7.5 12 12l8-4.5M12 12v9" />
            </svg>
            Checkpoints
          </a>
          <a className="hbtn hbtn-glass" href="#leaderboard">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </svg>
            Leaderboard
          </a>
        </div>
      </div>

      <div className="hero-foot">
        <button
          type="button"
          className="hero-pause"
          aria-label={paused ? 'Resume background motion' : 'Pause background motion'}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M6 4.5v11l9-5.5z" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M6 4h3v12H6zm5 0h3v12h-3z" />
            </svg>
          )}
        </button>
      </div>
    </section>
  );
}
