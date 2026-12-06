export type ModelGroup = 'ours' | 'general' | 'driving' | 'event';

export interface LeaderboardRow {
  id: string;
  name: string;
  group: ModelGroup;
  input: 'RGB + Events' | 'RGB' | 'Events';
  clean: number;
  realAdv: number;
  degraded: number;
  testAvg: number;
  families: [number, number, number, number, number, number]; // F1..F6
  isOurs?: boolean;
  isMainOurs?: boolean;
  note?: string;
}

export const LEADERBOARD_ROWS: LeaderboardRow[] = [
  // Ours
  { id: 'eventpilot', name: 'EventPilot (Ours)', group: 'ours', input: 'RGB + Events', clean: 72.6, realAdv: 71.4, degraded: 69.5, testAvg: 68.4, families: [70.7, 69.8, 75.8, 65.6, 39.3, 89.3], isOurs: true, isMainOurs: true },
  { id: 'ours-rgb', name: 'EventPilot (RGB only)', group: 'ours', input: 'RGB', clean: 70.7, realAdv: 65.7, degraded: 61.6, testAvg: 64.8, families: [68.6, 67.3, 65.3, 65.4, 33.9, 88.5], isOurs: true },
  { id: 'ours-events', name: 'EventPilot (Event only)', group: 'ours', input: 'Events', clean: 69.3, realAdv: 66.2, degraded: 69.0, testAvg: 64.4, families: [68.8, 63.6, 77.4, 68.7, 25.7, 82.1], isOurs: true },

  // General VLMs
  { id: 'gemini-3-8-flash', name: 'Gemini 3.8 Flash', group: 'general', input: 'RGB', clean: 57.3, realAdv: 53.8, degraded: 51.2, testAvg: 56.9, families: [68.7, 58.8, 51.0, 62.7, 20.4, 79.8] },
  { id: 'gpt-6-1', name: 'GPT-6.1', group: 'general', input: 'RGB', clean: 56.4, realAdv: 49.7, degraded: 43.9, testAvg: 56.8, families: [67.9, 53.4, 61.0, 64.1, 23.1, 71.0] },
  { id: 'qwen3-8-27b', name: 'Qwen3.8-27B', group: 'general', input: 'RGB', clean: 42.3, realAdv: 41.7, degraded: 32.1, testAvg: 42.1, families: [47.1, 49.2, 23.8, 44.1, 17.1, 71.0] },
  { id: 'qwen3-5-9b', name: 'Qwen3.5-9B', group: 'general', input: 'RGB', clean: 41.9, realAdv: 40.3, degraded: 29.6, testAvg: 42.3, families: [45.3, 45.5, 22.9, 57.6, 15.7, 66.7] },
  { id: 'deepseek-v4-flash', name: 'DeepSeek-V4-Flash', group: 'general', input: 'RGB', clean: 41.3, realAdv: 42.2, degraded: 35.5, testAvg: 42.8, families: [39.4, 48.4, 30.2, 47.5, 18.9, 72.2] },
  { id: 'gemma-4-31b', name: 'Gemma-4-31B', group: 'general', input: 'RGB', clean: 38.6, realAdv: 39.5, degraded: 30.6, testAvg: 44.7, families: [42.3, 44.8, 24.0, 58.5, 20.4, 78.0] },
  { id: 'kimi-k2-6', name: 'Kimi-K2.6', group: 'general', input: 'RGB', clean: 38.3, realAdv: 36.1, degraded: 32.8, testAvg: 46.6, families: [48.3, 43.4, 38.4, 58.0, 21.3, 70.0] },
  { id: 'minicpm-v-4-7', name: 'MiniCPM-V-4.7', group: 'general', input: 'RGB', clean: 36.8, realAdv: 39.1, degraded: 33.6, testAvg: 44.8, families: [47.3, 42.0, 30.1, 55.5, 24.1, 69.6] },
  { id: 'qwen3-5-27b', name: 'Qwen3.5-27B', group: 'general', input: 'RGB', clean: 35.7, realAdv: 34.6, degraded: 30.6, testAvg: 41.7, families: [45.3, 41.6, 25.4, 50.8, 13.5, 73.8] },
  { id: 'muse-glimmer', name: 'Muse-Glimmer', group: 'general', input: 'RGB', clean: 33.5, realAdv: 32.7, degraded: 31.8, testAvg: 35.8, families: [28.1, 43.1, 22.2, 52.7, 14.6, 54.2] },
  { id: 'glm-4-6v-flash', name: 'GLM-4.6V-Flash', group: 'general', input: 'RGB', clean: 27.2, realAdv: 33.4, degraded: 26.9, testAvg: 39.1, families: [41.7, 32.1, 24.5, 39.2, 20.4, 76.8] },

  // Driving VLMs
  { id: 'recogdrive', name: 'ReCogDrive', group: 'driving', input: 'RGB', clean: 36.7, realAdv: 40.2, degraded: 32.4, testAvg: 37.1, families: [40.7, 39.2, 21.9, 51.7, 0.2, 68.8], note: 'Does not follow Family 5 JSON format' },
  { id: 'qwen-drive', name: 'Qwen-Drive', group: 'driving', input: 'RGB', clean: 33.4, realAdv: 35.5, degraded: 30.7, testAvg: 38.2, families: [45.9, 41.7, 21.7, 31.6, 21.5, 66.9] },
  { id: 'mimo-embodied', name: 'MiMo-Embodied', group: 'driving', input: 'RGB', clean: 30.1, realAdv: 35.5, degraded: 29.8, testAvg: 37.1, families: [38.9, 32.8, 24.5, 47.6, 13.6, 65.4] },
  { id: 'alpamayo2', name: 'Alpamayo2', group: 'driving', input: 'RGB', clean: 27.1, realAdv: 30.4, degraded: 26.8, testAvg: 33.7, families: [36.3, 36.6, 21.9, 49.3, 0.0, 57.9], note: 'Does not follow Family 5 JSON format' },

  // Event-based VLMs
  { id: 'evqa-rgbe', name: 'EvQA (RGB + E2VID)', group: 'event', input: 'RGB + Events', clean: 39.4, realAdv: 41.6, degraded: 28.8, testAvg: 44.3, families: [45.2, 45.4, 23.6, 52.9, 14.5, 83.9] },
  { id: 'evqa-e', name: 'EvQA (E2VID only)', group: 'event', input: 'Events', clean: 34.5, realAdv: 32.7, degraded: 32.4, testAvg: 42.8, families: [43.6, 41.2, 24.9, 53.1, 16.7, 77.1] },
  { id: 'eventgpt-plus', name: 'EventGPT-Plus', group: 'event', input: 'Events', clean: 24.1, realAdv: 23.9, degraded: 24.3, testAvg: 32.2, families: [45.2, 32.4, 22.0, 43.6, 0.0, 50.0], note: 'Does not follow Family 5 JSON format' },
];

export interface DegradationBreakdownRow {
  category: string;
  level: 'Moderate' | 'Strong' | 'All six';
  rgbOnly: number;
  ours: number;
  gain: number;
}

export const DEGRADATION_BREAKDOWN: DegradationBreakdownRow[] = [
  { category: 'Low light', level: 'Moderate', rgbOnly: 59.2, ours: 66.3, gain: 7.1 },
  { category: 'Low light', level: 'Strong', rgbOnly: 58.4, ours: 72.2, gain: 13.8 },
  { category: 'Overexposure', level: 'Moderate', rgbOnly: 68.1, ours: 70.9, gain: 2.8 },
  { category: 'Overexposure', level: 'Strong', rgbOnly: 60.5, ours: 73.4, gain: 12.9 },
  { category: 'Motion blur', level: 'Moderate', rgbOnly: 61.8, ours: 68.8, gain: 7.0 },
  { category: 'Motion blur', level: 'Strong', rgbOnly: 59.5, ours: 65.9, gain: 6.4 },
];

export interface PlanningDatasetRow {
  dataset: 'nuScenes' | 'Argoverse 2' | 'M3ED' | 'DDD20';
  condition: 'Clean' | 'Degraded' | 'Real Adverse';
  impromptu: number;
  fsdrive: number;
  pwm: number;
  oursRgb: number;
  ours: number;
}

export const PLANNING_ROWS: PlanningDatasetRow[] = [
  { dataset: 'nuScenes', condition: 'Clean', impromptu: 2.26, fsdrive: 2.08, pwm: 0.84, oursRgb: 0.79, ours: 0.73 },
  { dataset: 'nuScenes', condition: 'Degraded', impromptu: 4.41, fsdrive: 6.07, pwm: 3.30, oursRgb: 1.22, ours: 0.87 },
  { dataset: 'Argoverse 2', condition: 'Clean', impromptu: 2.40, fsdrive: 2.31, pwm: 1.01, oursRgb: 0.94, ours: 0.89 },
  { dataset: 'Argoverse 2', condition: 'Degraded', impromptu: 5.72, fsdrive: 4.58, pwm: 3.43, oursRgb: 1.44, ours: 1.02 },
  { dataset: 'M3ED', condition: 'Clean', impromptu: 2.25, fsdrive: 2.86, pwm: 0.76, oursRgb: 0.77, ours: 0.73 },
  { dataset: 'M3ED', condition: 'Real Adverse', impromptu: 1.54, fsdrive: 2.18, pwm: 0.81, oursRgb: 0.62, ours: 0.56 },
  { dataset: 'M3ED', condition: 'Degraded', impromptu: 3.28, fsdrive: 4.21, pwm: 1.09, oursRgb: 0.92, ours: 0.81 },
  { dataset: 'DDD20', condition: 'Clean', impromptu: 4.73, fsdrive: 5.11, pwm: 4.19, oursRgb: 4.83, ours: 3.83 },
  { dataset: 'DDD20', condition: 'Real Adverse', impromptu: 7.32, fsdrive: 6.93, pwm: 5.32, oursRgb: 5.35, ours: 4.90 },
  { dataset: 'DDD20', condition: 'Degraded', impromptu: 10.36, fsdrive: 10.03, pwm: 9.35, oursRgb: 6.22, ours: 3.53 },
];

export interface AblationRow {
  group: 'Base' | 'Fusion' | 'Training' | 'RGB only';
  variant: string;
  clean: number;
  realAdv: number;
  degraded: number;
  note: string;
}

export const ABLATION_ROWS: AblationRow[] = [
  { group: 'Base', variant: 'EventPilot (Half schedule)', clean: 67.4, realAdv: 65.8, degraded: 62.4, note: 'Default dual-scale fusion + 30% frame degradation' },
  { group: 'Fusion', variant: 'w/ Q-Former (32 tokens)', clean: 66.8, realAdv: 60.9, degraded: 58.4, note: 'Drops 4.9 / 4.0 pts under adverse & degraded frames' },
  { group: 'Fusion', variant: 'w/o local injection', clean: 62.4, realAdv: 63.1, degraded: 57.8, note: 'Loses spatial binding of motion to visual tokens' },
  { group: 'Fusion', variant: 'w/o global tokens', clean: 65.6, realAdv: 64.8, degraded: 61.5, note: 'Weaker scene-wide ego motion context' },
  { group: 'Fusion', variant: 'w/o centering & gate', clean: 51.9, realAdv: 49.0, degraded: 50.3, note: 'Unscaled residuals corrupt pretrained visual features (-12+ pts)' },
  { group: 'Training', variant: 'w/o frame degradation', clean: 70.2, realAdv: 65.0, degraded: 60.5, note: 'Events alone already lift Real Adverse to 65.0%' },
  { group: 'Training', variant: 'w/o RVT pretraining', clean: 62.4, realAdv: 60.2, degraded: 56.2, note: 'Loses 5.0 to 6.2 pts without 1 Mpx event priors' },
  { group: 'Training', variant: 'w/o balanced sampling', clean: 62.2, realAdv: 62.5, degraded: 57.6, note: 'Frequent static types overwhelm metric dynamic tasks' },
  { group: 'RGB only', variant: 'Ours (RGB) w/ degradation', clean: 66.1, realAdv: 60.6, degraded: 60.0, note: 'Augmentation helps synthetic but barely lifts real night/glare (+0.7)' },
  { group: 'RGB only', variant: 'Ours (RGB) w/o degradation', clean: 61.1, realAdv: 59.9, degraded: 53.3, note: 'Severe drop under degraded frames without events' },
];

export const LATENCY_DATA = {
  oursHeadMs: 160.7,
  oursRgbHeadMs: 113.3,
  oursTextMs: 3756,
  evqaTextMs: 4107,
  speedup: '23×',
  breakdown: [
    { label: 'RVT Event Encoding', ms: 48.4, color: '#0ea5e9' },
    { label: 'Input Embedding', ms: 36.9, color: '#38bdf8' },
    { label: 'LLM Prefill (Qwen3.5-9B)', ms: 76.5, color: '#6366f1' },
    { label: 'Waypoint MLP Head', ms: 0.3, color: '#10b981' },
  ],
};
