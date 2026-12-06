export interface PredictionEntry {
  model: string;
  answer: string;
  correct: boolean;
  isOurs?: boolean;
}

export interface StageDemoCase {
  id: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  dataset: string;
  condition: 'Real Adverse' | 'Degraded' | 'Clean';
  family: string;
  question: string;
  groundTruth: string;
  takeaway: string;
  /** Optional web-ready video URLs under /media/stage/<id>/ (leave undefined until exported) */
  rgbVideo?: string;
  eventVideo?: string;
  degradedVideo?: string;
  poster?: string;
  /** Fallback visual style for Phase 1 interactive preview before MP4s arrive */
  previewScene: 'night-glare' | 'tunnel-overexposure' | 'motion-blur' | 'ttc-approach' | 'night-curve';
  predictions: PredictionEntry[];
}

export interface ExplorerCase {
  id: string;
  title: string;
  dataset: string;
  familyId: string;
  familyName: string;
  condition: 'Clean' | 'Real Adverse' | 'Degraded';
  question: string;
  groundTruth: string;
  oursAnswer: string;
  rgbAnswer: string;
  baselineName: string;
  baselineAnswer: string;
  takeaway: string;
  rgbVideo?: string;
  eventVideo?: string;
  poster?: string;
}

export interface HeroTile {
  label: string;
  dataset: string;
  tag: string;
  video?: string;
  poster?: string;
  hue: 'cyan' | 'amber' | 'mixed';
}

/**
 * Hero tiles: once you drop encoded clips into public/media/hero/*.mp4 + *.webp,
 * populate `video` and `poster` here (e.g. '/media/hero/hero_01.mp4').
 */
export const HERO_TILES: HeroTile[] = [
  { label: 'M3ED Night Urban', dataset: 'M3ED', tag: 'Real Adverse', hue: 'cyan' },
  { label: 'EvTTC Rapid Closing', dataset: 'EvTTC', tag: 'TTC < 3 s', hue: 'amber' },
  { label: 'PEOD Sudden Emergence', dataset: 'PEOD', tag: 'Traffic Event', hue: 'mixed' },
  { label: 'DDD20 Highway Glare', dataset: 'DDD20', tag: 'Overexposure', hue: 'amber' },
  { label: 'DSEC Hard-to-See Pedestrian', dataset: 'DSEC', tag: 'Low Light', hue: 'cyan' },
  { label: 'Argoverse 2 Lane Cut-in', dataset: 'Argoverse 2', tag: 'Lane Entry', hue: 'mixed' },
  { label: 'nuScenes Degraded Planning', dataset: 'nuScenes', tag: '3 s Waypoints', hue: 'cyan' },
  { label: 'CoSEC Crossing Vehicle', dataset: 'CoSEC', tag: '2D/3D Motion', hue: 'amber' },
  { label: 'M3ED Unlit Curve', dataset: 'M3ED', tag: 'Ego Planning', hue: 'mixed' },
];

/**
 * Adverse & Modality Interactive Stage cases.
 * Drop synced `rgb.mp4` + `event.mp4` into `public/media/stage/<id>/` and set `rgbVideo`/`eventVideo`
 * to automatically switch each card from the interactive canvas preview to live synced dual-track video.
 */
export const STAGE_DEMO_CASES: StageDemoCase[] = [
  {
    id: 'm3ed_night_glare',
    title: 'Headlight Glare & Oncoming Closing Speed',
    shortLabel: 'Night Glare',
    subtitle: 'M3ED · Real Adverse',
    dataset: 'M3ED',
    condition: 'Real Adverse',
    family: 'Ego Motion & Interaction',
    question: 'How fast is the oncoming vehicle in region A approaching our car?',
    groundTruth: '11.4 m/s',
    takeaway: 'Oncoming headlights saturate the RGB sensor, washing out vehicle boundaries. High-dynamic-range events preserve crisp leading edges across every 50 ms step.',
    previewScene: 'night-glare',
    predictions: [
      { model: 'EventPilot (Ours)', answer: '11.2 m/s', correct: true, isOurs: true },
      { model: 'EventPilot (Event only)', answer: '10.9 m/s', correct: true, isOurs: true },
      { model: 'EventPilot (RGB only)', answer: '4.3 m/s', correct: false },
      { model: 'Gemini 3.8 Flash', answer: '3.0 m/s (glare obscured)', correct: false },
    ],
  },
  {
    id: 'peod_motion_blur',
    title: 'Fast-Moving Pedestrian Under Motion Blur',
    shortLabel: 'Motion Blur',
    subtitle: 'PEOD · Degraded (8% Blur)',
    dataset: 'PEOD',
    condition: 'Degraded',
    family: 'Hard-to-See Targets',
    question: 'Is there a vehicle or person in region A, and which direction are they moving?',
    groundTruth: 'Person · Moving right',
    takeaway: 'Strong motion blur smears the crossing pedestrian into background clutter on RGB frames, whereas asynchronous events outline the silhouette with microsecond sharpness.',
    previewScene: 'motion-blur',
    predictions: [
      { model: 'EventPilot (Ours)', answer: 'Person · Moving right', correct: true, isOurs: true },
      { model: 'EventPilot (Event only)', answer: 'Person · Moving right', correct: true, isOurs: true },
      { model: 'EventPilot (RGB only)', answer: 'No target visible', correct: false },
      { model: 'EvQA (RGB + E2VID)', answer: 'Vehicle · Stationary', correct: false },
    ],
  },
  {
    id: 'ddd20_tunnel_overexposure',
    title: 'Tunnel Exit Overexposure & Highway Planning',
    shortLabel: 'Overexposure',
    subtitle: 'DDD20 · Real Adverse',
    dataset: 'DDD20',
    condition: 'Real Adverse',
    family: 'Ego Planning',
    question: 'Follow the road ahead (no ego status): predict 3 s trajectory under harsh overexposure.',
    groundTruth: 'Smooth deceleration along curve (L2 ref)',
    takeaway: 'White-out exposure hides lane markings and brake lights. Events retain road structure and optic-flow ego velocity, cutting high-speed degraded planning error by 43%.',
    previewScene: 'tunnel-overexposure',
    predictions: [
      { model: 'EventPilot Planner', answer: 'Tracks curve & slows (L2 0.62 m)', correct: true, isOurs: true },
      { model: 'EventPilot (RGB only)', answer: 'Drifts wide right (L2 2.41 m)', correct: false },
      { model: 'PWM (Retrained)', answer: 'Overshoots straight (L2 4.18 m)', correct: false },
      { model: 'Impromptu-VLA', answer: 'Abrupt halt (L2 5.30 m)', correct: false },
    ],
  },
  {
    id: 'evttc_rapid_approach',
    title: 'Sudden Braking & Time-to-Collision',
    shortLabel: 'Rapid TTC',
    subtitle: 'EvTTC · Real Events',
    dataset: 'EvTTC',
    condition: 'Clean',
    family: 'Ego Motion & Interaction',
    question: 'How many seconds until our car reaches the decelerating vehicle ahead?',
    groundTruth: '1.8 s (TTC < 3 s)',
    takeaway: 'Sub-second expansion of the lead vehicle creates dense outward ON/OFF event fronts that directly encode inverse time-to-collision.',
    previewScene: 'ttc-approach',
    predictions: [
      { model: 'EventPilot (Ours)', answer: '1.9 s (TTC < 3 s)', correct: true, isOurs: true },
      { model: 'EventPilot (Event only)', answer: '1.7 s (TTC < 3 s)', correct: true, isOurs: true },
      { model: 'ReCogDrive', answer: '4.5 s (safe)', correct: false },
      { model: 'GPT-6.1', answer: '3.8 s', correct: false },
    ],
  },
];

export const EXPLORER_CASES: ExplorerCase[] = [
  {
    id: 'exp-f1-scale',
    title: 'Approaching Cyclist Scale Expansion',
    dataset: 'PEOD',
    familyId: 'motion-2d',
    familyName: '2D Object Motion',
    condition: 'Real Adverse',
    question: "Did target A's bounding box get larger, smaller, or stay about the same?",
    groundTruth: 'Larger',
    oursAnswer: 'Larger',
    rgbAnswer: 'Same',
    baselineName: 'Gemini 3.8 Flash',
    baselineAnswer: 'Same',
    takeaway: 'At dusk, RGB contrast flattens the cyclist silhouette while event polarity halos clearly expand.',
  },
  {
    id: 'exp-f2-speed',
    title: 'Nighttime Cross-Traffic Ground Speed',
    dataset: 'M3ED',
    familyId: 'state-3d',
    familyName: '3D Object State',
    condition: 'Real Adverse',
    question: "What was target A's average ground speed over the past window?",
    groundTruth: '9.6 m/s',
    oursAnswer: '9.3 m/s',
    rgbAnswer: '5.1 m/s',
    baselineName: 'GPT-6.1',
    baselineAnswer: '4.0 m/s',
    takeaway: 'Continuous 50 ms event slices recover inter-frame displacement lost to nighttime exposure blur.',
  },
  {
    id: 'exp-f3-ttc',
    title: 'Close-Range Braking Time-to-Collision',
    dataset: 'EvTTC',
    familyId: 'ego-interaction',
    familyName: 'Ego Motion & Interaction',
    condition: 'Degraded',
    question: 'Is time-to-collision with target A shorter than 3 seconds?',
    groundTruth: 'Yes (1.6 s)',
    oursAnswer: 'Yes (1.7 s)',
    rgbAnswer: 'No (3.9 s)',
    baselineName: 'EvQA',
    baselineAnswer: 'No',
    takeaway: 'Under strong low light, EventPilot maintains metric closing dynamics directly from events.',
  },
  {
    id: 'exp-f4-emergence',
    title: 'Occluded Vehicle Emerging at Intersection',
    dataset: 'M3ED',
    familyId: 'traffic-events',
    familyName: 'Traffic Events',
    condition: 'Clean',
    question: 'Did target A newly emerge from behind another vehicle into our driving path?',
    groundTruth: 'Yes, emerged & entered path',
    oursAnswer: 'Yes, emerged & entered path',
    rgbAnswer: 'No',
    baselineName: 'ReCogDrive',
    baselineAnswer: 'No',
    takeaway: 'Event onset bursts immediately flag newly uncovered moving boundaries behind an occluder.',
  },
  {
    id: 'exp-f5-plan',
    title: 'Unlit Night Turn Without Ego Telemetry',
    dataset: 'M3ED',
    familyId: 'ego-planning',
    familyName: 'Ego Planning',
    condition: 'Real Adverse',
    question: 'Given only "turn left" command, predict 6 future ego waypoints over 3 s.',
    groundTruth: 'Left turn arc (0.56 m avg L2)',
    oursAnswer: 'Follows curb & speed profile',
    rgbAnswer: 'Undershoots turn arc',
    baselineName: 'PWM',
    baselineAnswer: 'Drifts straight',
    takeaway: 'Global temporal event tokens capture ego yaw rate and forward speed without vehicle bus signals.',
  },
  {
    id: 'exp-f6-hidden',
    title: 'Pedestrian Hidden in Heavy Glare',
    dataset: 'DSEC',
    familyId: 'hard-to-see',
    familyName: 'Hard-to-See Targets',
    condition: 'Degraded',
    question: 'Is there a vehicle or person in region A, and which class?',
    groundTruth: 'Yes — Person',
    oursAnswer: 'Yes — Person',
    rgbAnswer: 'No target',
    baselineName: 'Gemini 3.8 Flash',
    baselineAnswer: 'No target',
    takeaway: 'On barely visible targets, event gain widens to +7.3% over an identical RGB-only model.',
  },
];
