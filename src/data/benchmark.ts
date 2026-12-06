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
  /** Compact paired RGB+Event static visual cropped from the paper examples */
  staticImage: string;
  staticGt: string;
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
    types: [
      {
        name: 'Horizontal motion',
        example: 'Over the last 0.5 s, did target A move left, right, or stay about the same in the image?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/horizontal-motion.jpg',
        staticGt: 'A. Left',
      },
      {
        name: 'Scale change',
        example: "Over the last 0.5 s, did target A's box get larger, smaller, or stay about the same?",
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/scale-change.jpg',
        staticGt: 'A. Increase',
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
    types: [
      {
        name: 'Ground speed',
        example: "Over the last 0.5 s, what was target A's average speed, in m/s? (ignore our own motion)",
        answerType: 'Number (m/s)',
        staticImage: '/media/figures/qtypes/ground-speed.jpg',
        staticGt: '4.29 m/s',
      },
      {
        name: 'Motion state',
        example: 'At the current time, is target A moving or stationary? (ignore our own motion)',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/motion-state.jpg',
        staticGt: 'A. Moving',
      },
      {
        name: 'Distance',
        example: 'At the current time, how far is target A from our car, in meters?',
        answerType: 'Number (m)',
        staticImage: '/media/figures/qtypes/distance.jpg',
        staticGt: '43.5 m',
      },
      {
        name: 'Future distance (1 s)',
        example: 'From now to 1 s in the future, by how many meters will the distance to target A change?',
        answerType: 'Number (m)',
        staticImage: '/media/figures/qtypes/future-distance.jpg',
        staticGt: '0.26 m',
      },
      {
        name: 'Pair distance',
        example: 'At the current time, how far apart are target A and target B, in meters?',
        answerType: 'Number (m)',
        staticImage: '/media/figures/qtypes/pair-distance.jpg',
        staticGt: '13.1 m',
      },
      {
        name: 'Closer target',
        example: 'At the current time, which is closer to our car, target A or target B?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/closer-target.jpg',
        staticGt: 'B. Target B',
      },
      {
        name: 'Heading',
        example: 'At the current time, is target A facing the same direction as our car, opposite, or crosswise?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/heading.jpg',
        staticGt: 'B. Opposite direction',
      },
      {
        name: 'Object class',
        example: 'At the current time, what is target A?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/object-class.jpg',
        staticGt: 'C. Rider',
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
    types: [
      {
        name: 'Ego speed trend',
        example: 'Over the last 0.5 s, was our car speeding up, slowing down, or keeping about the same speed?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/ego-speed.jpg',
        staticGt: 'A. Increasing',
      },
      {
        name: 'Ego heading change',
        example: 'Over the last 0.5 s, how many degrees did our car turn? (positive means left)',
        answerType: 'Number (deg)',
        staticImage: '/media/figures/qtypes/ego-heading.jpg',
        staticGt: '0.14 deg',
      },
      {
        name: 'Closing speed',
        example: 'Over the last 0.5 s, how fast was target A getting closer to our car, in m/s?',
        answerType: 'Number (m/s)',
        staticImage: '/media/figures/qtypes/closing-speed.jpg',
        staticGt: '-0.69 m/s',
      },
      {
        name: 'Time to collision',
        example: 'At constant relative speed, how many seconds until we reach target A?',
        answerType: 'Number (s) / Choice',
        staticImage: '/media/figures/qtypes/ttc.jpg',
        staticGt: '3.31 s',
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
    types: [
      {
        name: 'Path entry',
        example: 'In the last 0.5 s, did target A move into our driving path ahead (up to 30 m)?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/path-entry.jpg',
        staticGt: 'A. Yes',
      },
      {
        name: 'Lane entry (2 s)',
        example: 'Over the last 2 s, did the center of target A move from an immediate neighboring lane into ours?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/lane-entry.jpg',
        staticGt: 'B. No',
      },
      {
        name: 'Occupancy conflict',
        example: 'At constant motion, which marked target will overlap our car within the next 3 s?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/occupancy-conflict.jpg',
        staticGt: 'E. None of them',
      },
      {
        name: 'Lane assignment',
        example: 'At the current time, which lane is the center of target A in?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/lane-assignment.jpg',
        staticGt: 'C. Lane immediately to our right',
      },
      {
        name: 'Emergence',
        example: 'In the last 0.5 s, did target A emerge from behind another object?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/emergence.jpg',
        staticGt: 'B. No',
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
    types: [
      {
        name: 'Waypoints',
        example: 'Navigation command: go straight (speed 5.0 m/s). Predict six (forward, left) positions over the next 3 s at 0.5 s intervals.',
        answerType: '6 Waypoints (m)',
        staticImage: '/media/figures/qtypes/waypoints.jpg',
        staticGt: '(2.43, -0.04) → (13.85, -0.10) m',
      },
      {
        name: 'Future motion',
        example: 'Navigation command: go straight. Over the next 3 s, predict our car’s speed trend and turning direction.',
        answerType: 'JSON',
        staticImage: '/media/figures/qtypes/future-motion.jpg',
        staticGt: 'increasing, straight',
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
    types: [
      {
        name: 'Presence (Tunnel Overexposure)',
        example: 'At the current time, is there a vehicle or a person in region A?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/hard-presence-glare.jpg',
        staticGt: 'A. Yes',
      },
      {
        name: 'Presence (Pitch-Black Night)',
        example: 'At the current time, is there a vehicle or a person in region A?',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/hard-presence-night.jpg',
        staticGt: 'A. Yes',
      },
      {
        name: 'Class (Night Vehicle)',
        example: 'At the current time, what is target A? (Vehicle / Person)',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/hard-class-vehicle.jpg',
        staticGt: 'A. Vehicle',
      },
      {
        name: 'Class (Night Pedestrian)',
        example: 'At the current time, what is target A? (Vehicle / Person)',
        answerType: 'Choice',
        staticImage: '/media/figures/qtypes/hard-class-person.jpg',
        staticGt: 'B. Person',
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
