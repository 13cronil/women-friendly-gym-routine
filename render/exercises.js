// Choreography for every clip. World: floor y=0, figure faces +X, right side +Z.
import { V, D, pelvisFor } from './engine.js';
import { flatBench, hipThrustBench, seatedBench, inclineBench, twoDumbbells, rightDumbbell, centredDumbbell, gobletDumbbell } from './rigs.js';

const DEG = Math.PI / 180;
const STAND = {
  pelvis: [0, 0.91, 0], pitch: 0.02, curl: 0, shrug: -0.02,
  a: [0.03, 0.075, 0.13], k: [1, 0, 0.04], t: [1, 0, 0.08], grip: 0.25,
};
const DB_HANDS = { Dh: [0, 1, 0], n: [1, 0, 0], grip: 1 };
const CARRY_HANDS = { Dh: [0, -1, 0], n: [0, 0, -1], grip: 1 };

export const EX = {};

// ---------- warm-up ----------
function squatSpec(goblet) {
  const high = { ...STAND, pitch: 0.03 };
  const low = { pelvis: [-0.13, 0.53, 0], pitch: 0.30, curl: 0.02 };
  const arms = goblet
    ? { hRel: [0.20, -0.12, 0.10], e: [0.2, -1, 0.6], Dh: [0, 0, -1], n: [0, 1, 0], grip: 0.55 }
    : { hRel: [0.38, -0.18, 0.1], e: [-0.2, -1, 0.3], grip: 0.2 };
  const lowArms = goblet ? {} : { hRel: [0.40, -0.05, 0.1] };
  return {
    chips: ['LOWER', 'DRIVE UP'],
    cam: { look: [0.02, 0.82, 0], az: goblet ? 52 : 68, el: 8, dist: 4.4, orbit: 4 },
    shadow: { c: [0, 0.75, 0], r: 1.35 },
    base: { ...high, ...arms },
    segs: [
      { d: 1.35, chip: 0, to: { ...low, ...lowArms } },
      { d: 0.25, chip: 0 },
      { d: 1.35, chip: 1, to: { ...high, ...arms } },
      { d: 0.3, chip: 1 },
    ],
    cues: goblet ? [
      { seg: [0, 1], text: 'Knees track over toes', at: J => J.knee.R, off: [150, 30] },
      { seg: [2], text: 'Chest tall, weight close', at: J => J.shoC, off: [160, -70] },
    ] : [
      { seg: [0, 1], text: 'Sit between your hips', at: J => J.P, off: [-180, 20] },
      { seg: [2], text: 'Push the floor away', at: J => J.ank.R, off: [140, 60] },
    ],
    props: goblet ? gobletDumbbell : undefined,
  };
}
EX['bodyweight-squat'] = squatSpec(false);
EX['goblet-squat'] = squatSpec(true);

EX['glute-bridge'] = (() => {
  const shoulders = [-0.25, 0.112, 0];
  const headAngle = -1.67;
  const pre = p => {
    p.pelvis = pelvisFor(p, shoulders);
    // Keep the supported head in a stable world orientation as the torso rises.
    p.head = headAngle - p.pitch - (p.curl || 0);
  };
  return {
    chips: ['LIFT HIPS', 'SQUEEZE', 'LOWER'],
    cam: { look: [0.12, 0.3, 0], az: 68, el: 12, dist: 3.5, orbit: 4 },
    shadow: { c: [0.1, 0.25, 0], r: 1.25 },
    pre,
    base: {
      pelvis: [0.2, 0.112, 0], pitch: -Math.PI / 2, curl: 0, head: 0,
      a: [0.70, 0.075, 0.12], k: [0, 1, 0], t: [1, 0, 0.06],
      h: [0.20, 0.065, 0.28], Dh: [1, 0, 0], n: [0, -1, 0], e: [0, 1, 0], grip: 0.1,
    },
    segs: [
      { d: 1.25, chip: 0, to: { pitch: -2.08 } },
      { d: 0.65, chip: 1 },
      { d: 1.5, chip: 2, to: { pitch: -Math.PI / 2 } },
      { d: 0.3, chip: 2 },
    ],
    cues: [
      { seg: [0, 1], text: 'Drive through your heels', at: J => J.ank.R, off: [150, 40] },
      { seg: [1], text: 'Squeeze glutes at the top', at: J => J.P, off: [150, -80] },
    ],
  };
})();

// ---------- Workout A ----------
EX['db-bench-press'] = {
  chips: ['PRESS', 'LOWER'],
  cam: { look: [-0.05, 0.6, 0], az: 64, el: 20, dist: 4.1, orbit: 5 },
  shadow: { c: [0, 0.5, 0], r: 1.4 },
  base: {
    pelvis: [0.3, 0.548, 0], pitch: -Math.PI / 2, curl: 0, shrug: 0, protract: -0.022, head: 0.05,
    a: [0.74, 0.075, 0.2], k: [0.4, 1, 0.25], t: [1, 0, 0.12],
    h: [-0.1, 0.66, 0.3], e: [0.5, -1, 0.85], ...DB_HANDS,
  },
  segs: [
    { d: 1.0, chip: 0, to: { h: [-0.165, 1.065, 0.135] } },
    { d: 0.25, chip: 0 },
    { d: 1.8, chip: 1, to: { h: [-0.1, 0.66, 0.3] } },
    { d: 0.35, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Shoulder blades stay pinned', at: J => J.sho.R, off: [170, 60] },
    { seg: [2, 3], text: 'Elbows about 45° out', at: J => J.elb.R, off: [170, 70] },
  ],
  props: st => { flatBench(st); return twoDumbbells(st); },
};

EX['single-arm-row'] = {
  chips: ['ROW UP', 'LOWER'],
  cam: { look: [-0.02, 0.68, 0.05], az: 60, el: 12, dist: 4.1, orbit: 4 },
  shadow: { c: [0, 0.6, 0], r: 1.4 },
  base: {
    pelvis: [-0.42, 0.86, 0], pitch: 1.35, curl: 0, head: -0.2,
    aR: [-0.55, 0.075, 0.16], aL: [-0.28, 0.075, -0.16], k: [1, 0, 0], t: [1, 0, 0.08],
    hL: [0.38, 0.545, -0.18], DhL: [1, 0, 0], nL: [0, -1, 0], gripL: 0.15,
    hR: [-0.02, 0.45, 0.28], eR: [-1, 0, 0.35], ...DB_HANDS,
    DhR: [0, -1, 0], nR: [0, 0, -1], gripR: 1,
  },
  segs: [
    { d: 1.0, chip: 0, to: { hR: [-0.17, 0.77, 0.32] } },
    { d: 0.25, chip: 0 },
    { d: 1.7, chip: 1, to: { hR: [-0.02, 0.45, 0.28] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Pull elbow towards your hip', at: J => J.elb.R, off: [160, -60] },
    { seg: [2, 3], text: 'Keep your torso square', at: J => J.shoC, off: [-180, -70] },
  ],
  props: st => { flatBench(st, { x: 0.36, y: 0.48, length: 0.72, width: 0.42 }); return rightDumbbell(st); },
};

EX['db-rdl'] = {
  chips: ['HINGE DOWN', 'DRIVE HIPS FORWARD'],
  cam: { look: [0.02, 0.78, 0], az: 72, el: 7, dist: 4.35, orbit: 4 },
  shadow: { c: [0, 0.75, 0], r: 1.35 },
  base: {
    ...STAND, ...CARRY_HANDS,
    hRel: [0.02, -0.50, 0.14], e: [-1, 0, 0.15],
  },
  segs: [
    { d: 1.7, chip: 0, to: { pelvis: [-0.14, 0.90, 0], pitch: 1.2, head: -0.35, hRel: [-0.20, -0.46, 0.14] } },
    { d: 0.25, chip: 0 },
    { d: 1.45, chip: 1, to: { ...STAND, ...CARRY_HANDS, head: 0, hRel: [0.02, -0.50, 0.14] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Push your hips back', at: J => J.P, off: [-180, -20] },
    { seg: [0, 1, 2], text: 'Keep weights close to legs', at: J => J.hand.R.G, off: [160, 30] },
  ],
  props: twoDumbbells,
};

EX['lateral-raise'] = {
  chips: ['RAISE TO SHOULDER HEIGHT', 'LOWER WITH CONTROL'],
  cam: { look: [0, 0.88, 0], az: 0, el: 5, dist: 5.2, orbit: 3 },
  shadow: { c: [0, 0.9, 0], r: 1.5 },
  base: {
    ...STAND, grip: 1,
    hRel: [0.02, -0.50, 0.14], e: [1, -0.1, 0.1],
    Dh: [0, -1, 0], n: [0, 0, -1],
  },
  segs: [
    { d: 1.2, chip: 0, to: { hRel: [0, -0.02, 0.49], e: [0, -1, 0], Dh: [0, 0, 1], n: [0, -1, 0] } },
    { d: 0.25, chip: 0 },
    { d: 1.7, chip: 1, to: { hRel: [0.02, -0.50, 0.14], e: [1, -0.1, 0.1], Dh: [0, -1, 0], n: [0, 0, -1] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Lead with your elbows', at: J => J.elb.R, off: [160, -60] },
    { seg: [0, 1], text: 'Stop at shoulder height', at: J => J.wri.R, off: [150, 50] },
  ],
  props: twoDumbbells,
};

EX['dead-bug'] = (() => {
  const armUp = [-0.25, 0.66, 0.185];
  const kneeBent = [0.55, 0.51, 0.095];
  return {
    chips: ['EXTEND OPPOSITES', 'RETURN', 'SWITCH SIDES'],
    cam: { look: [0.12, 0.35, 0], az: 58, el: 28, dist: 4.1, orbit: 4 },
    shadow: { c: [0.1, 0.25, 0], r: 1.35 },
    base: {
      pelvis: [0.205, 0.11, 0], pitch: -Math.PI / 2, curl: 0, head: -0.10,
      hR: armUp, hL: [-0.25, 0.66, -0.185], e: [0, 0, 1], grip: 0.15,
      aR: kneeBent, aL: [0.55, 0.51, -0.095], k: [0, 1, 0], t: [0, 1, 0], fu: [-1, 0, 0],
    },
    segs: [
      { d: 1.25, chip: 0, to: { hR: [-0.68, 0.14, 0.185], aL: [0.95, 0.14, -0.095] } },
      { d: 0.25, chip: 0 },
      { d: 1.0, chip: 1, to: { hR: armUp, aL: [0.55, 0.51, -0.095] } },
      { d: 1.25, chip: 2, to: { hL: [-0.68, 0.14, -0.185], aR: [0.95, 0.14, 0.095] } },
      { d: 0.25, chip: 2 },
      { d: 1.0, chip: 1, to: { hL: [-0.25, 0.66, -0.185], aR: kneeBent } },
    ],
    cues: [
      { seg: [0, 1, 3, 4], text: 'Lower back stays gently down', at: J => J.P, off: [150, -90] },
      { seg: [2, 5], text: 'Return with control', at: J => J.shoC, off: [-180, -70] },
    ],
  };
})();

// ---------- Workout B ----------
EX['hip-thrust'] = (() => {
  const shoulders = [-0.38, 0.52, 0];
  const pre = p => {
    p.pelvis = pelvisFor(p, shoulders);
    p.h = [p.pelvis[0] + 0.06, p.pelvis[1] + 0.14, 0.16];
  };
  return {
    chips: ['DRIVE UP', 'SQUEEZE', 'LOWER'],
    cam: { look: [0.03, 0.45, 0], az: 55, el: 10, dist: 4.0, orbit: 4 },
    shadow: { c: [0, 0.45, 0], r: 1.3 },
    pre,
    base: {
      pelvis: [0.015, 0.294, 0], pitch: -1.05, curl: 0, head: 0.15,
      a: [0.62, 0.075, 0.15], k: [1, 0, 0.1], t: [1, 0, 0.06],
      h: [0.075, 0.434, 0.16], Dh: [0, -1, 0], n: [1, 0, 0], e: [0, 0, 1], grip: 1,
    },
    segs: [
      { d: 1.1, chip: 0, to: { pitch: -Math.PI / 2 } },
      { d: 0.55, chip: 1 },
      { d: 1.55, chip: 2, to: { pitch: -1.05 } },
      { d: 0.3, chip: 2 },
    ],
    cues: [
      { seg: [0, 1], text: 'Drive through your heels', at: J => J.ank.R, off: [150, 30] },
      { seg: [1], text: 'Finish with your glutes', at: J => J.P, off: [160, -70] },
    ],
    props: st => { hipThrustBench(st); return centredDumbbell(st); },
  };
})();

EX['seated-overhead-press'] = {
  chips: ['PRESS UP', 'LOWER'],
  cam: { look: [0.03, 1.0, 0], az: 50, el: 9, dist: 4.45, orbit: 4 },
  shadow: { c: [0, 0.9, 0], r: 1.4 },
  base: {
    pelvis: [0, 0.55, 0], pitch: 0, curl: 0, head: 0,
    a: [0.46, 0.075, 0.15], k: [1, 0.5, 0.1], t: [1, 0, 0.1],
    h: [0.12, 1.03, 0.29], e: [0.5, -1, 0.8], ...DB_HANDS,
  },
  segs: [
    { d: 1.0, chip: 0, to: { h: [0, 1.49, 0.2] } },
    { d: 0.25, chip: 0 },
    { d: 1.7, chip: 1, to: { h: [0.12, 1.03, 0.29] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Keep ribs gently stacked', at: J => J.mid, off: [-180, 20] },
    { seg: [2, 3], text: 'Dumbbells to shoulder level', at: J => J.wri.R, off: [160, -50] },
  ],
  props: st => { seatedBench(st); return twoDumbbells(st); },
};

EX['reverse-lunge'] = {
  chips: ['STEP BACK', 'PUSH UP'],
  cam: { look: [-0.12, 0.78, 0], az: 72, el: 8, dist: 4.5, orbit: 4 },
  shadow: { c: [-0.1, 0.7, 0], r: 1.5 },
  base: {
    ...STAND, ...CARRY_HANDS,
    aR: [0.03, 0.075, 0.13], tR: [1, 0, 0.08],
    hRel: [0.02, -0.50, 0.14], e: [-1, 0, 0.15],
  },
  segs: [
    // Lift and move the rear foot instead of dragging it along the floor.
    { d: 0.55, chip: 0, to: { aR: [-0.30, 0.18, 0.13], tR: [0.75, -0.65, 0.05] } },
    { d: 1.0, chip: 0, to: { pelvis: [-0.10, 0.57, 0], aR: [-0.62, 0.13, 0.13], tR: [0.92, -0.38, 0.05], kR: [1, 0, 0] } },
    { d: 0.25, chip: 0 },
    // Rise with both feet planted, then lift the rear foot back in.
    { d: 0.9, chip: 1, to: { ...STAND, ...CARRY_HANDS, pelvis: [-0.06, 0.76, 0], aR: [-0.62, 0.13, 0.13], tR: [0.92, -0.38, 0.05], kR: [1, 0, 0.04] } },
    { d: 0.55, chip: 1, to: { ...STAND, ...CARRY_HANDS, aR: [-0.30, 0.18, 0.13], tR: [0.75, -0.65, 0.05] } },
    { d: 0.25, chip: 1, to: { ...STAND, ...CARRY_HANDS, aR: [0.03, 0.075, 0.13], tR: [1, 0, 0.08], kR: [1, 0, 0.04] } },
  ],
  cues: [
    { seg: [1, 2], text: 'Front knee tracks over toes', at: J => J.knee.L, off: [150, -40] },
    { seg: [3], text: 'Push through the front foot', at: J => J.ank.L, off: [150, 40] },
  ],
  props: twoDumbbells,
};

EX['chest-supported-row'] = {
  chips: ['ROW UP', 'LOWER'],
  cam: { look: [-0.02, 0.72, 0], az: 58, el: 13, dist: 4.3, orbit: 4 },
  shadow: { c: [0, 0.65, 0], r: 1.4 },
  base: {
    pelvis: [-0.25, 0.80, 0], pitch: 1.05, curl: 0, head: -0.1,
    a: [-0.60, 0.075, 0.16], k: [-1, 0, 0], t: [1, 0, 0.04],
    h: [0.15, 0.52, 0.28], e: [-1, 0, 0.8], ...CARRY_HANDS,
  },
  segs: [
    { d: 1.0, chip: 0, to: { h: [-0.06, 0.86, 0.32] } },
    { d: 0.25, chip: 0 },
    { d: 1.7, chip: 1, to: { h: [0.15, 0.52, 0.28] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Squeeze shoulder blades', at: J => J.sho.R, off: [160, -60] },
    { seg: [2, 3], text: 'Keep your chest on the pad', at: J => J.mid, off: [-180, -60] },
  ],
  props: st => { inclineBench(st); return twoDumbbells(st); },
};

EX['bicep-curl'] = (() => {
  const E = [-0.012, 1.118, 0.2];
  const wrist = angle => [E[0] + D.fore * Math.sin(angle), E[1] - D.fore * Math.cos(angle), 0.2];
  const low = { h: wrist(12 * DEG), n: [1, 0, 0] };
  const high = { h: wrist(128 * DEG), n: [-0.8, 0.6, 0] };
  return {
    chips: ['CURL UP', 'LOWER'],
    cam: { look: [0.06, 0.93, 0], az: 74, el: 6, dist: 4.25, orbit: 4 },
    shadow: { c: [0, 1, 0], r: 1.4 },
    base: { ...STAND, pelvis: [0, 0.95, 0], ...low, e: [-1, 0, -0.04], grip: 1 },
    segs: [
      { d: 1.0, chip: 0, to: high },
      { d: 0.25, chip: 0 },
      { d: 1.8, chip: 1, to: low },
      { d: 0.3, chip: 1 },
    ],
    cues: [
      { seg: [0, 1], text: 'Keep elbows by your sides', at: J => J.elb.R, off: [160, 20] },
      { seg: [2, 3], text: 'Lower without swinging', at: J => J.hand.R.G, off: [150, 40] },
    ],
    props: twoDumbbells,
  };
})();

EX['overhead-tricep-extension'] = {
  chips: ['EXTEND UP', 'BEND ELBOWS'],
  cam: { look: [-0.02, 1.25, 0], az: 58, el: 7, dist: 4.75, orbit: 4 },
  shadow: { c: [0, 1.1, 0], r: 1.5 },
  base: {
    ...STAND, pelvis: [0, 0.95, 0],
    E: [-0.03, 1.69, 0.20], F: [-0.78, -0.58, -0.25],
    n: [0, 0, -1], grip: 1,
  },
  segs: [
    { d: 1.05, chip: 0, to: { F: [-0.12, 0.97, -0.18] } },
    { d: 0.25, chip: 0 },
    { d: 1.65, chip: 1, to: { F: [-0.78, -0.58, -0.25] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1, 2, 3], text: 'Keep upper arms still', at: J => J.elb.R, off: [160, -40] },
    { seg: [2, 3], text: 'Lower behind your head', at: J => J.hand.R.G, off: [-180, 40] },
  ],
  props: st => centredDumbbell(st, { length: 0.18, radius: 0.075 }),
};

EX['side-plank'] = {
  chips: ['HOLD · 30–45 SEC / SIDE'],
  cam: { look: [-0.1, 0.45, 0], az: 80, el: 10, dist: 4.35, orbit: 5 },
  shadow: { c: [-0.1, 0.35, 0], r: 1.35 },
  base: {
    // Torso, pelvis and supporting foot share one rising diagonal.
    pelvis: [0.011, 0.228, 0], pitch: 1.348, curl: 0, head: 0,
    a: [-0.80, 0.046, 0.035], k: [1, 0, 0], t: [-1, 0, 0], fu: [0, 0, 1],
    ER: [0.455, 0.04, 0.185], FR: [0, 0, -1], nR: [0, -1, 0], gripR: 0.15,
    hL: [0.455, 0.85, -0.185], eL: [1, 0, 0], gripL: 0.15,
  },
  segs: [{ d: 4.0, chip: 0 }],
  cues: [
    { seg: [0], text: 'Straight line head to heels', at: J => J.mid, off: [150, -70] },
    { seg: [0], text: 'Shoulder over elbow', at: J => J.sho.R, off: [-170, 50] },
  ],
};

export const ORDER = [
  'bodyweight-squat', 'glute-bridge',
  'goblet-squat', 'db-bench-press', 'single-arm-row', 'db-rdl',
  'lateral-raise', 'dead-bug',
  'hip-thrust', 'seated-overhead-press', 'reverse-lunge',
  'chest-supported-row', 'bicep-curl', 'overhead-tricep-extension', 'side-plank',
];
