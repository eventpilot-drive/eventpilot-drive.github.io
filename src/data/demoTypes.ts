export interface DemoMark {
  name: string;
  kind: 'box' | 'point';
  rgb?: number[];
  ev?: number[];
}

export interface BaselinePred {
  raw?: string;
  text: string | null;
  correct?: boolean;
}

export interface RealDemoCase {
  name: string;
  familyId: string;
  familyName: string;
  dataset: string;
  conditionKind: 'real_adverse' | 'motion_blur' | 'low_light' | 'overexpose' | 'clean';
  conditionLabel: string;
  part: string;
  title: string;
  width: number;
  height: number;
  duration_s: number;
  question: string;
  metric: string;
  marks: DemoMark[];
  gt_raw: string | null;
  gt_text: string | null;
  ours_raw: string | null;
  ours_text: string | null;
  baselines: Record<string, BaselinePred>;
  planning_l2: Record<string, number> | null;
  trajectories_ego: Record<string, Array<[number, number]>> | null;
  trajectories_rgb: Record<string, Array<[number, number] | null>> | null;
  trajectories_ev: Record<string, Array<[number, number] | null>> | null;
  rgbVideo: string;
  eventVideo: string;
  rgbPoster: string;
  eventPoster: string;
}

export interface HeroRealTile {
  id: string;
  track: 'rgb' | 'event';
  video: string;
  poster: string;
  dataset: string;
  label: string;
}

export interface RealDemosBundle {
  stageIds: string[];
  explorerIds: string[];
  planningIds: string[];
  familyDemoIds?: Record<string, string>;
  heroTiles: HeroRealTile[];
  cases: Record<string, RealDemoCase>;
}

export const BL_ORDER = ['rgb', 'gemini', 'qwen', 'recog', 'egp', 'evqa'] as const;

export const BL_LABELS: Record<string, string> = {
  rgb: 'Ours (RGB)',
  gemini: 'Gemini 3.8 Flash',
  qwen: 'Qwen3.5-9B',
  recog: 'ReCogDrive',
  egp: 'EventGPT-Plus',
  evqa: 'EvQA',
};

export const MARK_COLORS: Record<string, string> = {
  A: '#f97316',
  B: '#38bdf8',
  C: '#ec4899',
  D: '#10b981',
};
