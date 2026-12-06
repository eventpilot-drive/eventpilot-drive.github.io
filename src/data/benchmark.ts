export interface DatasetInfo {
  name: string;
  source: 'Real' | 'Simulated (v2e)';
  sensor: string;
  trainSeq: number;
  testSeq: number;
  trainQA: number;
  testQA: number;
  totalQA: number;
  highlights: string;
}

export interface QuestionTypeItem {
  name: string;
  example: string;
  answerType: string;
  sources: string;
  /** Matched interactive video demo ID from realDemos.json (preferred) */
  demoId?: string;
  /** Fallback paired RGB+Event visual figure for types without a clip in the 80-demo pack */
  staticImage?: string;
  staticGt?: string;
  staticCondition?: string;
}

export interface QuestionFamily {
  id: string;
  index: number;
  name: string;
  shortName: string;
  trainQA: number;
  testQA: number;
  summary: string;
  accent: string;
  examplePlate: string;
  types: QuestionTypeItem[];
}

export interface BenchmarkComparisonRow {
  name: string;
  input: string;
  events: string;
  labels: string;
  scoring: string;
  metricGeo: boolean;
  metricMotion: boolean;
  agentPred: boolean;
  egoTraj: boolean;
  adverse: boolean;
  scale: string;
  isOurs?: boolean;
}

export const DATASETS: DatasetInfo[] = [
  {
    name: 'Argoverse 2',
    source: 'Simulated (v2e)',
    sensor: '640×360',
    trainSeq: 766,
    testSeq: 84,
    trainQA: 505776,
    testQA: 52558,
    totalQA: 558334,
    highlights: 'Lane geometry, cut-in traffic events, and 3 s open-loop planning',
  },
  {
    name: 'PEOD',
    source: 'Real',
    sensor: '1280×720 → 640×360',
    trainSeq: 99,
    testSeq: 19,
    trainQA: 437545,
    testQA: 90949,
    totalQA: 528494,
    highlights: 'High-resolution automotive event streams with night and emergence scenes',
  },
  {
    name: 'M3ED',
    source: 'Real',
    sensor: '1280×720 → 640×360',
    trainSeq: 10,
    testSeq: 2,
    trainQA: 308692,
    testQA: 111061,
    totalQA: 419753,
    highlights: 'Multi-sensor night and daytime urban driving with 3D tracks and ego poses',
  },
  {
    name: 'nuScenes',
    source: 'Simulated (v2e)',
    sensor: '640×360',
    trainSeq: 780,
    testSeq: 70,
    trainQA: 148597,
    testQA: 14304,
    totalQA: 162901,
    highlights: 'Standardized open-loop planning benchmark with ego motion and heading',
  },
  {
    name: 'DSEC (+ 3DOD)',
    source: 'Real',
    sensor: '640×480',
    trainSeq: 27,
    testSeq: 7,
    trainQA: 27722,
    testQA: 7998,
    totalQA: 35720,
    highlights: 'Stereo event-RGB driving with 3D object boxes and hard-to-see targets',
  },
  {
    name: 'DDD20',
    source: 'Real',
    sensor: 'DAVIS346 (346×260)',
    trainSeq: 19,
    testSeq: 5,
    trainQA: 27354,
    testQA: 4992,
    totalQA: 32346,
    highlights: 'Highway driving across real night, tunnel glare, and high-speed curves',
  },
  {
    name: 'CoSEC',
    source: 'Real',
    sensor: '1200×624 → 600×312',
    trainSeq: 8,
    testSeq: 4,
    trainQA: 13548,
    testQA: 4067,
    totalQA: 17615,
    highlights: 'Aligned RGB-event sequences for 2D/3D object motion and state queries',
  },
  {
    name: 'EvTTC',
    source: 'Real',
    sensor: '1280×720 → 640×360',
    trainSeq: 21,
    testSeq: 11,
    trainQA: 5588,
    testQA: 2576,
    totalQA: 8164,
    highlights: 'Measured ground-truth time-to-collision during rapid vehicle approach',
  },
];

export const QUESTION_FAMILIES: QuestionFamily[] = [
  {
    id: 'motion-2d',
    index: 1,
    name: '2D Object Motion',
    shortName: '2D Motion',
    trainQA: 412054,
    testQA: 62576,
    summary: 'Tracks image-plane lateral shift and bounding-box expansion over the observation window to judge approaching or crossing motion.',
    accent: '#0ea5e9',
    examplePlate: '/media/figures/examples_famA.jpg',
    types: [
      {
        name: 'Horizontal motion',
        example: 'Did target A move left, right, or stay about the same?',
        answerType: 'Choice',
        sources: 'CoSEC, PEOD',
        demoId: 'A_A1_peod_375cb95b_real_adverse',
      },
      {
        name: 'Scale change',
        example: "Did target A's box get larger, smaller, or stay the same?",
        answerType: 'Choice',
        sources: 'CoSEC, PEOD',
        demoId: 'A_A2_peod_4e838d74_real_adverse',
      },
    ],
  },
  {
    id: 'state-3d',
    index: 2,
    name: '3D Object State',
    shortName: '3D State',
    trainQA: 669484,
    testQA: 122808,
    summary: 'Queries metric distance, pairwise separation, heading orientation, ground speed, and short-horizon range change directly from 3D boxes and tracks.',
    accent: '#2563eb',
    examplePlate: '/media/figures/examples_famB.jpg',
    types: [
      {
        name: 'Ground speed',
        example: "What was target A's average ground speed?",
        answerType: 'Number (m/s)',
        sources: 'M3ED',
        demoId: 'B_B8_m3ed_f528751b_real_adverse',
      },
      {
        name: 'Motion state',
        example: 'Is target A moving or stationary?',
        answerType: 'Choice',
        sources: 'CoSEC, M3ED',
        demoId: 'B_B13_m3ed_953d4eda_real_adverse',
      },
      {
        name: 'Pair distance',
        example: 'How far apart are target A and target B?',
        answerType: 'Number (m)',
        sources: 'DSEC',
        demoId: 'B_B4_dsec3dod_ee402a8b_real_adverse',
      },
      {
        name: 'Distance',
        example: 'How far is target A from our car?',
        answerType: 'Number (m)',
        sources: 'CoSEC, DSEC',
        demoId: 'B_B1_dsec3dod_77595348_degraded',
      },
      {
        name: 'Closer target',
        example: 'Which is closer, target A or target B?',
        answerType: 'Choice',
        sources: 'DSEC',
        demoId: 'B_B3_dsec3dod_b078a7de_degraded',
      },
      {
        name: 'Heading',
        example: 'Is target A facing the same, opposite, or crossing direction?',
        answerType: 'Choice',
        sources: 'DSEC, M3ED, nuScenes, AV2',
        demoId: 'B_B6_v2e_nuscenes_e5a3e1ce_degraded',
      },
      {
        name: 'Future distance change',
        example: 'How will the distance to target A change in 1 s?',
        answerType: 'Number (m)',
        sources: 'M3ED',
        demoId: 'B_B12_m3ed_a80a22ed_degraded',
      },
      {
        name: 'Object class',
        example: 'At the current time, what is target A?',
        answerType: 'Choice',
        sources: 'CoSEC',
        staticImage: '/media/figures/qtype_class.png',
        staticGt: 'rider',
        staticCondition: 'Clean',
      },
    ],
  },
  {
    id: 'ego-interaction',
    index: 3,
    name: 'Ego Motion & Interaction',
    shortName: 'Ego & Interaction',
    trainQA: 168484,
    testQA: 41066,
    summary: 'Measures ego acceleration, turning angle, relative closing speed, and physical time-to-collision without supplying external vehicle telemetry.',
    accent: '#0891b2',
    examplePlate: '/media/figures/examples_famC.jpg',
    types: [
      {
        name: 'Ego motion',
        example: 'Was our car speeding up/slowing down, or how far did it turn?',
        answerType: 'Choice / Number (deg)',
        sources: 'M3ED, nuScenes, AV2',
        demoId: 'C_C1_m3ed_72dc24e8_real_adverse',
      },
      {
        name: 'Closing speed',
        example: 'How fast was target A approaching our car?',
        answerType: 'Number (m/s)',
        sources: 'M3ED',
        demoId: 'C_C2_m3ed_26e6aa5c_real_adverse',
      },
      {
        name: 'Time to collision',
        example: 'How many seconds until we reach target A (or is TTC < 3 s)?',
        answerType: 'Number (s) / Choice',
        sources: 'EvTTC',
        demoId: 'C_C3_evttc_93eec934_degraded',
      },
    ],
  },
  {
    id: 'traffic-events',
    index: 4,
    name: 'Traffic Events',
    shortName: 'Traffic Events',
    trainQA: 94084,
    testQA: 17293,
    summary: 'Captures safety-critical driving interactions including lane cut-ins, path intrusion, 3-second occupancy conflicts, and sudden emergence from occlusion.',
    accent: '#f97316',
    examplePlate: '/media/figures/examples_famD.jpg',
    types: [
      {
        name: 'Path entry',
        example: 'Did target A enter our driving path ahead?',
        answerType: 'Choice',
        sources: 'M3ED',
        demoId: 'D_D2_m3ed_ec5b9b7c_real_adverse',
      },
      {
        name: 'Occupancy conflict',
        example: 'Will our car and target A overlap within 3 s?',
        answerType: 'Choice',
        sources: 'M3ED, AV2',
        demoId: 'D_D4_m3ed_c2ec1f90_degraded',
      },
      {
        name: 'Lane assignment',
        example: 'Which lane is target A in?',
        answerType: 'Choice',
        sources: 'AV2',
        demoId: 'D_D7_v2e_av2_82646e22_degraded',
      },
      {
        name: 'Lane entry',
        example: 'Did target A move from a neighboring lane into ours?',
        answerType: 'Choice',
        sources: 'AV2',
        demoId: 'D_D1_v2e_av2_dac63d46_clean',
      },
      {
        name: 'Emergence',
        example: 'In the last 0.5 s, did target A emerge from behind another object?',
        answerType: 'Choice',
        sources: 'M3ED, PEOD',
        staticImage: '/media/figures/qtype_emergence.png',
        staticGt: 'no',
        staticCondition: 'Clean',
      },
    ],
  },
  {
    id: 'ego-planning',
    index: 5,
    name: 'Ego Planning',
    shortName: 'Planning',
    trainQA: 109040,
    testQA: 15125,
    summary: 'Evaluates 3-second open-loop trajectory prediction and future speed/turning trends conditioned solely on visual/event streams and a navigation command.',
    accent: '#10b981',
    examplePlate: '/media/figures/examples_famE.jpg',
    types: [
      {
        name: 'Waypoints',
        example: 'Predict six future positions of our car over the next 3 s.',
        answerType: '6 Waypoints (m)',
        sources: 'M3ED, DDD20, nuScenes, AV2',
        demoId: 'E_E1_m3ed_e2443db6_real_adverse_left',
      },
      {
        name: 'Future motion',
        example: 'Predict the speed and turning trend over the next 3 s.',
        answerType: 'JSON',
        sources: 'M3ED, nuScenes, AV2',
        demoId: 'E_E2_v2e_nuscenes_143e295c_degraded',
      },
    ],
  },
  {
    id: 'hard-to-see',
    index: 6,
    name: 'Hard-to-See Targets',
    shortName: 'Hard-to-See',
    trainQA: 21676,
    testQA: 29637,
    summary: 'Probes whether models can spot and classify vehicles or pedestrians hidden in darkness, glare, or motion blur where RGB frames lose signal.',
    accent: '#e11d48',
    examplePlate: '/media/figures/examples_famF.jpg',
    types: [
      {
        name: 'Presence & class (Overexposure)',
        example: 'Is there a vehicle or person in region A?',
        answerType: 'Choice',
        sources: 'DSEC, M3ED, PEOD',
        demoId: 'F_F7_peod_966c4259_real_adverse',
      },
      {
        name: 'Presence & class (Pitch-Black Night)',
        example: 'Is there a vehicle or person in region A?',
        answerType: 'Choice',
        sources: 'DSEC, M3ED, PEOD',
        demoId: 'F_F7_peod_1eb2c3db_real_adverse',
      },
    ],
  },
];

export const BENCHMARK_COMPARISON: BenchmarkComparisonRow[] = [
  { name: 'EventGPT', input: 'Events', events: 'Real + Sim', labels: 'LLM', scoring: 'LLM Judge', metricGeo: false, metricMotion: false, agentPred: false, egoTraj: false, adverse: false, scale: '1.1M' },
  { name: 'EventVL', input: 'Events + 1 Frame', events: 'Real', labels: 'LLM', scoring: 'LLM Judge', metricGeo: false, metricMotion: false, agentPred: false, egoTraj: false, adverse: false, scale: '1.4M' },
  { name: 'LLaFEA', input: 'Events + Video', events: 'Real + Sim', labels: 'LLM + Det', scoring: 'LLM Judge', metricGeo: false, metricMotion: false, agentPred: false, egoTraj: false, adverse: true, scale: '3.3M' },
  { name: 'EventBench', input: 'Events', events: 'Real + Sim', labels: 'LLM + GT', scoring: 'Exact', metricGeo: true, metricMotion: false, agentPred: false, egoTraj: false, adverse: false, scale: '1.4M' },
  { name: 'EventFlash', input: 'Events', events: 'Real + Sim', labels: 'LLM', scoring: 'Judge + Exact', metricGeo: false, metricMotion: false, agentPred: false, egoTraj: false, adverse: false, scale: '500K' },
  { name: 'RE-VLM', input: 'Events + 1 Frame', events: 'Real + Sim', labels: 'LLM', scoring: 'LLM Judge', metricGeo: false, metricMotion: false, agentPred: false, egoTraj: false, adverse: true, scale: '125K' },
  { name: 'DriveXQA', input: 'Events + 1 Frame', events: 'Sim', labels: 'LLM', scoring: 'LLM Judge', metricGeo: true, metricMotion: false, agentPred: true, egoTraj: false, adverse: true, scale: '103K' },
  { name: 'EventDrive', input: 'Events + 1 Frame', events: 'Real', labels: 'LLM + GT', scoring: 'Exact', metricGeo: false, metricMotion: false, agentPred: true, egoTraj: true, adverse: true, scale: '471K' },
  { name: 'EventPilot (Ours)', input: 'Events + Video', events: 'Real + Sim', labels: 'Pure GT', scoring: 'Exact', metricGeo: true, metricMotion: true, agentPred: true, egoTraj: true, adverse: true, scale: '1.76M', isOurs: true },
];
