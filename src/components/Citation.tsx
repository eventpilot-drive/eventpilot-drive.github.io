import { useState } from 'react';

const BIBTEX = `@article{lu2026eventpilot,
  title     = {EventPilot: Event Cameras for Dynamic Driving Reasoning and Planning},
  author    = {Lu, Dongyue and Fang, Guian and Liang, Ao and Chow, Wei and Kong, Lingdong and Simon Chane, Camille and Ooi, Wei Tsang},
  journal   = {arXiv preprint},
  year      = {2026},
  url       = {https://eventpilot-drive.github.io/}
}`;

export default function Citation() {
  const [copiedBib, setCopiedBib] = useState(false);

  const copyBib = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      setCopiedBib(true);
      window.setTimeout(() => setCopiedBib(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="code-block">
      <button type="button" className="copy-btn" onClick={copyBib}>
        {copiedBib ? 'Copied ✓' : 'Copy BibTeX'}
      </button>
      <pre style={{ margin: 0 }}>{BIBTEX}</pre>
    </div>
  );
}
