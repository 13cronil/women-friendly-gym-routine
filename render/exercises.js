// Choreography for every clip. World: floor y=0, figure faces +X, right side +Z.
import { V, D, pelvisFor, shoOffset } from './engine.js';
import { flatBench, hipThrustBench, adjustableBench, twoDumbbells, rightDumbbell, centredDumbbell, gobletDumbbell, cuppedDumbbell } from './rigs.js';

const DEG = Math.PI / 180;
// Tall standing posture: a soft (~10°) knee, not a quarter squat.
const STAND = {
  pelvis: [0, 0.955, 0], pitch: 0.02, curl: 0, shrug: -0.02, head: 0,
  a: [0.03, 0.075, 0.12], k: [1, 0, 0.04], t: [1, 0, 0.1],
};
const DB_HANDS = { Dh: [0, 1, 0], n: [1, 0, 0], grip: 1 };
// Dumbbells at the sides, palms facing the thighs; DB axis points forward.
const CARRY_HANDS = { Dh: [0, -1, 0], n: [0, 0, -1], grip: 1 };
const CARRY_ARMS = { ...CARRY_HANDS, hRel: [0.03, -0.53, 0.08], e: [-1, 0, 0.3] };

export const EX = {};

// World position of the right (s=1) or left (s=-1) shoulder for a pose.
function shoulderOf(p, s) {
  const o = shoOffset(p);
  return V(p.pelvis[0] + o.x, p.pelvis[1] + o.y, p.pelvis[2] + o.z + s * D.shoW);
}
const side = s => (s > 0 ? 'R' : 'L');

// ---------- warm-up ----------
function squatSpec(goblet) {
  // Feet just wider than hips, toes ~17° out, knees tracking over the toes.
  const feet = { a: [0.03, 0.075, 0.18], t: [1, 0, 0.3], k: [1, 0, 0.32] };
  const high = { ...STAND, ...feet, pitch: 0.03 };
  const low = goblet
    ? { pelvis: [-0.17, 0.52, 0], pitch: 0.42, curl: 0.02 }
    : { pelvis: [-0.21, 0.52, 0], pitch: 0.56, curl: 0.02 };
  const arms = goblet
    // Both palms cup the top head of a vertical dumbbell held against the chest.
    ? { hRel: [0.15, -0.13, -0.14], e: [0.15, -1, 0.35], Dh: [0, 0.3, -1], n: [0, 1, 0], grip: 0.55 }
    // Hands lightly clasped in front of the chest, elbows relaxed down.
    : { hRel: [0.2, -0.24, -0.16], e: [0.1, -1, 0.5], Dh: [0.35, 1, 0], n: [0, 0, -1], grip: 0.35 };
  return {
    chips: ['LOWER', 'DRIVE UP'],
    cam: { look: [0.02, 0.8, 0], az: goblet ? 50 : 55, el: 8, dist: 4.4, orbit: 4 },
    shadow: { c: [0, 0.75, 0], r: 1.35 },
    base: { ...high, ...arms },
    segs: [
      { d: 1.45, chip: 0, to: { ...low } },
      { d: 0.3, chip: 0 },
      { d: 1.25, chip: 1, to: { ...high } },
      { d: 0.35, chip: 1 },
    ],
    cues: goblet ? [
      { seg: [0, 1], text: 'Knees track over toes', at: J => J.knee.R, off: [150, 30] },
      { seg: [2], text: 'Chest tall, weight close', at: J => J.shoC, off: [160, -70] },
    ] : [
      { seg: [0, 1], text: 'Hips back and down', at: J => J.P, off: [-180, 20] },
      { seg: [2], text: 'Push the floor away', at: J => J.ank.R, off: [140, 60] },
    ],
    props: goblet ? gobletDumbbell : undefined,
  };
}
EX['bodyweight-squat'] = squatSpec(false);
EX['goblet-squat'] = squatSpec(true);

EX['glute-bridge'] = (() => {
  const shoulders = [-0.25, 0.112, 0];
  const headAngle = -1.62;
  const pre = p => {
    p.pelvis = pelvisFor(p, shoulders);
    // Keep the supported head in a stable world orientation as the torso rises.
    p.head = headAngle - p.pitch - (p.curl || 0);
  };
  return {
    chips: ['LIFT HIPS', 'SQUEEZE', 'LOWER'],
    cam: { look: [0.12, 0.3, 0], az: 72, el: 12, dist: 3.5, orbit: 4 },
    shadow: { c: [0.1, 0.25, 0], r: 1.25 },
    pre,
    base: {
      pelvis: [0.2, 0.112, 0], pitch: -Math.PI / 2, curl: 0, head: 0,
      a: [0.56, 0.075, 0.12], k: [0, 1, 0], t: [1, 0, 0.06],
      // Arms long and relaxed on the floor, palms down.
      h: [0.29, 0.045, 0.27], Dh: [1, 0, 0], n: [0, -1, 0], e: [0, 0.4, 1], grip: 0.1,
    },
    segs: [
      { d: 1.25, chip: 0, to: { pitch: -2.08 } },
      { d: 0.75, chip: 1 },
      { d: 1.5, chip: 2, to: { pitch: -Math.PI / 2 } },
      { d: 0.35, chip: 2 },
    ],
    cues: [
      { seg: [0, 1], text: 'Drive through your heels', at: J => J.ank.R, off: [150, 40] },
      { seg: [1], text: 'Squeeze glutes at the top', at: J => J.P, off: [60, -200] },
    ],
  };
})();

// ---------- Workout A ----------
EX['db-bench-press'] = {
  chips: ['PRESS', 'LOWER'],
  cam: { look: [-0.05, 0.62, 0], az: 74, el: 22, dist: 4.1, orbit: 5 },
  shadow: { c: [0, 0.5, 0], r: 1.4 },
  base: {
    pelvis: [0.3, 0.548, 0], pitch: -Math.PI / 2, curl: 0, shrug: 0, protract: -0.022, head: 0.05,
    a: [0.74, 0.075, 0.22], k: [0.4, 1, 0.25], t: [1, 0, 0.12],
    // Bottom: forearms vertical, elbows ~45° from the body, bells beside the lower chest.
    h: [-0.03, 0.75, 0.39], e: [0.55, -1, 0.9], ...DB_HANDS,
  },
  segs: [
    { d: 1.0, chip: 0, to: { h: [-0.15, 1.065, 0.15] } },
    { d: 0.3, chip: 0 },
    { d: 1.8, chip: 1, to: { h: [-0.03, 0.75, 0.39] } },
    { d: 0.35, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Press up over your shoulders', at: J => J.hand.L.G, off: [160, -40] },
    { seg: [2, 3], text: 'Elbows about 45° out', at: J => J.elb.R, off: [170, 140] },
  ],
  props: st => { flatBench(st); return twoDumbbells(st); },
};

EX['single-arm-row'] = {
  chips: ['ROW UP', 'LOWER'],
  cam: { look: [-0.05, 0.68, 0.05], az: 82, el: 12, dist: 4.1, orbit: 4 },
  shadow: { c: [0, 0.6, 0], r: 1.4 },
  base: {
    pelvis: [-0.42, 0.86, 0], pitch: 1.35, curl: 0, head: 0,
    aR: [-0.55, 0.075, 0.18], aL: [-0.28, 0.075, -0.16], k: [1, 0, 0], t: [1, 0, 0.08],
    hL: [0.40, 0.545, -0.18], DhL: [1, 0, 0], nL: [0, -1, 0], gripL: 0.15,
    hR: [0.0, 0.43, 0.25], eR: [-1, 0, 0.35], ...DB_HANDS,
    DhR: [0, -1, 0], nR: [0, 0, -1], gripR: 1,
  },
  segs: [
    { d: 1.0, chip: 0, to: { hR: [-0.2, 0.85, 0.24] } },
    { d: 0.3, chip: 0 },
    { d: 1.7, chip: 1, to: { hR: [0.0, 0.43, 0.25] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Pull elbow towards your hip', at: J => J.elb.R, off: [160, -60] },
    { seg: [2, 3], text: 'Flat back, torso square', at: J => J.mid, off: [-180, -90] },
  ],
  props: st => { flatBench(st, { x: 0.48, y: 0.48, length: 0.72, width: 0.42 }); return rightDumbbell(st); },
};

// Romanian deadlift: hips travel back, shins stay near-vertical, bells slide down the thighs.
const RDL_HANDS = { Dh: [0, -1, 0], n: [-1, 0, 0], grip: 1, e: [-1, 0, 0.2] };
EX['db-rdl'] = {
  chips: ['HINGE DOWN', 'DRIVE HIPS FORWARD'],
  cam: { look: [0.0, 0.78, 0], az: 88, el: 7, dist: 4.35, orbit: 4 },
  shadow: { c: [0, 0.75, 0], r: 1.35 },
  base: {
    ...STAND, ...RDL_HANDS,
    hRel: [0.07, -0.53, -0.04],
  },
  segs: [
    { d: 1.7, chip: 0, to: { pelvis: [-0.19, 0.88, 0], pitch: 1.15, head: -0.25, hRel: [0.0, -0.54, -0.04] } },
    { d: 0.3, chip: 0 },
    { d: 1.45, chip: 1, to: { ...STAND, ...RDL_HANDS, hRel: [0.07, -0.53, -0.04] } },
    { d: 0.3, chip: 1 },
  ],
  cues: [
    { seg: [0, 1], text: 'Push your hips back', at: J => J.P, off: [-180, -20] },
    { seg: [0, 1, 2], text: 'Weights stay close to legs', at: J => J.hand.R.G, off: [160, 40] },
  ],
  props: twoDumbbells,
};

EX['lateral-raise'] = (() => {
  // The arm moves as one lever about the shoulder: a fixed soft elbow, raised in the
  // scapular plane (~25° forward of straight out to the side) up to shoulder height.
  const plane = 25 * DEG, bend = 15 * DEG;
  const pre = p => {
    for (const s of [1, -1]) {
      const S = shoulderOf(p, s), th = p.abd;
      const lat = V(Math.sin(plane), 0, s * Math.cos(plane)), down = V(0, -1, 0);
      const d = down.clone().multiplyScalar(Math.cos(th)).addScaledVector(lat, Math.sin(th));
      const fwd = V(1, 0, 0).addScaledVector(d, -d.x).normalize();
      const f = d.clone().multiplyScalar(Math.cos(bend)).addScaledVector(fwd, Math.sin(bend));
      p['E' + side(s)] = S.addScaledVector(d, D.upper).toArray();
      p['F' + side(s)] = f.toArray();
      // Palms face the thighs at the bottom and the floor at the top.
      p['n' + side(s)] = lat.clone().multiplyScalar(-Math.cos(th)).addScaledVector(down, Math.sin(th)).toArray();
    }
  };
  const low = 7 * DEG, high = 84 * DEG;
  return {
    chips: ['RAISE TO SHOULDER HEIGHT', 'LOWER WITH CONTROL'],
    cam: { look: [0, 0.95, 0], az: 18, el: 5, dist: 5.2, orbit: 3 },
    shadow: { c: [0, 0.9, 0], r: 1.5 },
    pre,
    base: { ...STAND, grip: 1, abd: low },
    segs: [
      { d: 1.3, chip: 0, to: { abd: high } },
      { d: 0.3, chip: 0 },
      { d: 1.8, chip: 1, to: { abd: low } },
      { d: 0.35, chip: 1 },
    ],
    cues: [
      { seg: [0, 1], text: 'Lead with your elbows', at: J => J.elb.L, off: [150, 110] },
      { seg: [1], text: 'Stop at shoulder height', at: J => J.wri.R, off: [-60, -170] },
    ],
    props: twoDumbbells,
  };
})();

EX['dead-bug'] = (() => {
  // Tabletop: thighs vertical over the hips, shins level; arms straight up over the shoulders.
  const armUp = [-0.24, 0.66, 0.19];
  const armOver = [-0.78, 0.18, 0.2];
  const knee90 = [0.66, 0.54, 0.095];
  const legLong = [1.07, 0.18, 0.095];
  const L = v => [v[0], v[1], -v[2]];
  return {
    chips: ['EXTEND OPPOSITES', 'RETURN', 'OTHER SIDE'],
    cam: { look: [0.15, 0.3, 0], az: 78, el: 24, dist: 4.1, orbit: 4 },
    shadow: { c: [0.1, 0.25, 0], r: 1.35 },
    base: {
      pelvis: [0.205, 0.11, 0], pitch: -Math.PI / 2, curl: 0, head: 0.12,
      hR: armUp, hL: L(armUp), e: [0.2, 0.4, 1], grip: 0.15,
      aR: knee90, aL: L(knee90), k: [0, 1, 0], t: [0.3, 1, 0], fu: [-1, 0.3, 0],
    },
    segs: [
      { d: 1.4, chip: 0, to: { hR: armOver, aL: L(legLong), tL: [1, 0.3, 0] } },
      { d: 0.3, chip: 0 },
      { d: 1.1, chip: 1, to: { hR: armUp, aL: L(knee90), tL: [0.3, 1, 0] } },
      { d: 1.4, chip: 2, to: { hL: L(armOver), aR: legLong, tR: [1, 0.3, 0] } },
      { d: 0.3, chip: 2 },
      { d: 1.1, chip: 1, to: { hL: L(armUp), aR: knee90, tR: [0.3, 1, 0] } },
    ],
    cues: [
      { seg: [0, 1, 3, 4], text: 'Lower back stays gently down', at: J => J.mid, off: [-260, -200] },
      { seg: [2, 5], text: 'Return with control', at: J => J.shoC, off: [-260, -200] },
    ],
  };
})();
// Per-side toe keys must exist from the start so the loop never jumps.
Object.assign(EX['dead-bug'].base, { tR: [0.3, 1, 0], tL: [0.3, 1, 0] });

// ---------- Workout B ----------
EX['hip-thrust'] = (() => {
  const shoulders = [-0.38, 0.52, 0];
  const pre = p => {
    p.pelvis = pelvisFor(p, shoulders);
    p.h = [p.pelvis[0] + 0.06, p.pelvis[1] + 0.14, 0.1];
  };
  return {
    chips: ['DRIVE UP', 'SQUEEZE', 'LOWER'],
    cam: { look: [0.03, 0.45, 0], az: 70, el: 10, dist: 4.0, orbit: 4 },
    shadow: { c: [0, 0.45, 0], r: 1.3 },
    pre,
    base: {
      pelvis: [0.015, 0.294, 0], pitch: -1.05, curl: 0, head: 0.35,
      a: [0.5, 0.075, 0.15], k: [1, 0, 0.1], t: [1, 0, 0.08],
      h: [0.075, 0.434, 0.1], Dh: [0, -1, 0], n: [1, 0, 0], e: [0, 0, 1], grip: 1,
    },
    segs: [
      // Chin stays tucked: eyes follow the knees as the hips rise.
      { d: 1.1, chip: 0, to: { pitch: -Math.PI / 2, head: 0.75 } },
      { d: 0.6, chip: 1 },
      { d: 1.55, chip: 2, to: { pitch: -1.05, head: 0.35 } },
      { d: 0.3, chip: 2 },
    ],
    cues: [
      { seg: [0, 1], text: 'Drive through your heels', at: J => J.ank.R, off: [150, 30] },
      { seg: [1], text: 'Chin tucked, ribs down', at: J => J.headC, off: [-170, -60] },
    ],
    props: st => { hipThrustBench(st); return centredDumbbell(st); },
  };
})();

EX['seated-overhead-press'] = (() => {
  // Backrest reclined ~10° from vertical (an 80° high incline): friendlier on the shoulders
  // and keeps the lower back supported. Weights still travel straight up over the shoulders.
  const recline = 10 * DEG, pitch = -recline;
  const pelvis = [-0.12, 0.55, 0];
  const seatTop = 0.46;
  // Backrest centre-line sits 0.135 m behind the spine; find where it meets the seat.
  const u = [Math.sin(pitch), Math.cos(pitch)], f = [Math.cos(pitch), -Math.sin(pitch)];
  const s0 = (seatTop + 0.035 - pelvis[1] + 0.135 * f[1]) / u[1];
  const hingeX = pelvis[0] - 0.135 * f[0] + s0 * u[0];
  const S = shoulderOf({ pelvis, pitch, curl: 0 }, 1);
  const bottom = { h: [S.x + 0.06, S.y + 0.08, 0.4] };
  const top = { h: [S.x + 0.01, S.y + 0.535, 0.17] };
  return {
    chips: ['PRESS UP', 'LOWER'],
    cam: { look: [-0.08, 1.0, 0], az: 42, el: 9, dist: 4.5, orbit: 4 },
    shadow: { c: [0, 0.9, 0], r: 1.4 },
    base: {
      pelvis, pitch, curl: 0, head: recline,
      a: [0.36, 0.075, 0.17], k: [1, 0.5, 0.15], t: [1, 0, 0.12],
      ...bottom, e: [0.3, -1, 0.8], ...DB_HANDS,
    },
    segs: [
      { d: 1.0, chip: 0, to: top },
      { d: 0.3, chip: 0 },
      { d: 1.7, chip: 1, to: bottom },
      { d: 0.3, chip: 1 },
    ],
    cues: [
      { seg: [0, 1], text: 'Back stays on the pad', at: J => J.mid, off: [-200, 20] },
      { seg: [2, 3], text: 'Lower to ear height', at: J => J.wri.R, off: [180, -110] },
    ],
    props: st => {
      adjustableBench(st, { hingeX, seatTop, seatLen: 0.55, seatDir: 1, backDir: -1, angle: Math.PI / 2 - recline, backLen: 0.82 });
      return twoDumbbells(st);
    },
  };
})();

EX['reverse-lunge'] = (() => {
  const home = { aR: [0.03, 0.075, 0.12], tR: [1, 0, 0.1], kR: [1, 0, 0.04] };
  const lift = { aR: [-0.32, 0.2, 0.12], tR: [0.75, -0.65, 0.05] };
  // Long step back onto the ball of the foot; rear knee hovers under the hip.
  const back = { aR: [-0.80, 0.12, 0.12], tR: [0.85, -0.52, 0.05], kR: [1, 0, 0] };
  return {
    chips: ['STEP BACK', 'PUSH UP'],
    cam: { look: [-0.22, 0.78, 0], az: 82, el: 8, dist: 4.6, orbit: 4 },
    shadow: { c: [-0.2, 0.7, 0], r: 1.5 },
    base: { ...STAND, ...CARRY_ARMS, ...home },
    segs: [
      { d: 0.55, chip: 0, to: { pelvis: [-0.04, 0.95, 0], ...lift } },
      { d: 1.05, chip: 0, to: { pelvis: [-0.37, 0.66, 0], pitch: 0.12, ...back } },
      { d: 0.3, chip: 0 },
      // Drive up through the front foot with both feet planted, then bring the rear foot home.
      { d: 0.9, chip: 1, to: { pelvis: [-0.29, 0.84, 0], pitch: 0.06, ...back } },
      { d: 0.55, chip: 1, to: { ...STAND, pelvis: [-0.04, 0.95, 0], ...lift } },
      { d: 0.3, chip: 1, to: { ...STAND, ...home } },
    ],
    cues: [
      { seg: [1, 2], text: 'Front shin stays upright', at: J => J.knee.L, off: [160, -40] },
      { seg: [3], text: 'Push through the front foot', at: J => J.ank.L, off: [150, -60] },
    ],
    props: twoDumbbells,
  };
})();

EX['chest-supported-row'] = (() => {
  // Adjustable bench with the backrest at ~40°. Straddle the seat, feet planted wide,
  // chest on the top of the pad with the head clear of it; arms hang straight down.
  const angle = 40 * DEG, pitch = Math.PI / 2 - angle;
  const seatTop = 0.46;
  const u = [Math.sin(pitch), Math.cos(pitch)], f = [Math.cos(pitch), -Math.sin(pitch)];
  const gap = 0.135, s0 = -0.1, backLen = 0.6;
  // Pelvis height that puts the pad's lower end on the seat.
  const py = seatTop + 0.035 - s0 * u[1] - gap * f[1];
  const pelvis = [-0.25, py, 0];
  const hingeX = pelvis[0] + s0 * u[0] + gap * f[0];
  const S = shoulderOf({ pelvis, pitch, curl: 0 }, 1);
  const hang = { h: [S.x + 0.01, S.y - 0.535, 0.23] };
  const top = { h: [S.x - 0.27, S.y - 0.17, 0.23] };
  return {
    chips: ['ROW UP', 'LOWER'],
    cam: { look: [-0.1, 0.6, 0], az: 66, el: 14, dist: 4.3, orbit: 4 },
    shadow: { c: [-0.1, 0.55, 0], r: 1.4 },
    base: {
      pelvis, pitch, curl: 0, head: -0.4,
      a: [-0.40, 0.075, 0.3], k: [1, 0, 0.75], t: [1, 0, 0.45],
      ...hang, e: [-0.4, 1, 0.5], ...CARRY_HANDS,
    },
    segs: [
      { d: 1.0, chip: 0, to: top },
      { d: 0.3, chip: 0 },
      { d: 1.7, chip: 1, to: hang },
      { d: 0.3, chip: 1 },
    ],
    cues: [
      { seg: [0, 1], text: 'Drive elbows back', at: J => J.elb.R, off: [140, -80] },
      { seg: [2, 3], text: 'Keep your chest on the pad', at: J => J.mid, off: [180, -160] },
    ],
    props: st => {
      adjustableBench(st, { hingeX, seatTop, seatLen: 0.55, seatDir: -1, backDir: 1, angle, backLen });
      return twoDumbbells(st);
    },
  };
})();

EX['bicep-curl'] = (() => {
  // Isolation: the elbow is pinned at the side and never moves; only the forearm rotates.
  const pre = p => {
    const a = p.curlA;
    p.F = [Math.sin(a), -Math.cos(a), 0];
    p.n = [Math.cos(a), Math.sin(a), 0]; // palms forward at the bottom, towards the shoulders at the top
  };
  const low = 8 * DEG, high = 140 * DEG;
  return {
    chips: ['CURL UP', 'LOWER'],
    cam: { look: [0.06, 0.95, 0], az: 74, el: 6, dist: 4.25, orbit: 4 },
    shadow: { c: [0, 1, 0], r: 1.4 },
    pre,
    base: { ...STAND, E: [0.03, 1.1, 0.2], curlA: low, grip: 1 },
    segs: [
      { d: 1.0, chip: 0, to: { curlA: high } },
      { d: 0.3, chip: 0 },
      { d: 1.8, chip: 1, to: { curlA: low } },
      { d: 0.3, chip: 1 },
    ],
    cues: [
      { seg: [0, 1], text: 'Elbows stay pinned to your sides', at: J => J.elb.R, off: [160, 20] },
      { seg: [2, 3], text: 'Lower all the way, no swinging', at: J => J.hand.R.G, off: [150, 40] },
    ],
    props: twoDumbbells,
  };
})();

EX['overhead-tricep-extension'] = (() => {
  // One dumbbell held vertically: both palms flat under the top plate, thumbs and index
  // fingers forming a diamond around the handle. Upper arms stay vertical beside the head;
  // only the elbows bend, lowering the weight behind the head.
  const pre = p => {
    for (const s of [1, -1]) {
      const S = shoulderOf(p, s), E = V(...p.E).setZ(s * p.E[2]);
      const ua = E.clone().sub(S).normalize();
      const back = V(-1, 0, 0).addScaledVector(ua, ua.x).normalize();
      const f = ua.clone().multiplyScalar(Math.cos(p.bendA)).addScaledVector(back, Math.sin(p.bendA));
      // Keep the wrists ~9 cm either side of the midline so both palms sit under the plate.
      const fz = (s * 0.09 - E.z) / D.fore, k = Math.sqrt(1 - fz * fz) / Math.hypot(f.x, f.y);
      f.set(f.x * k, f.y * k, fz);
      p['F' + side(s)] = f.toArray();
      p['n' + side(s)] = V(0, 1, 0).addScaledVector(f, 0.35).normalize().toArray();
    }
  };
  const top = { bendA: 6 * DEG }, bottom = { bendA: 135 * DEG };
  return {
    chips: ['EXTEND UP', 'BEND ELBOWS'],
    cam: { look: [-0.05, 1.15, 0], az: 58, el: 6, dist: 5.0, orbit: 4 },
    shadow: { c: [0, 1.1, 0], r: 1.5 },
    pre,
    base: {
      ...STAND,
      E: [0.035, 1.69, 0.115], ...bottom,
      Dh: [0, 0, -1], grip: 0.2,
    },
    segs: [
      { d: 1.05, chip: 0, to: top },
      { d: 0.3, chip: 0 },
      { d: 1.65, chip: 1, to: bottom },
      { d: 0.3, chip: 1 },
    ],
    cues: [
      { seg: [0, 1, 2, 3], text: 'Keep upper arms still', at: J => J.elb.L, off: [-180, -60] },
      { seg: [2, 3], text: 'Palms under the top plate', at: J => J.hand.R.G, off: [170, 90] },
    ],
    props: cuppedDumbbell,
  };
})();

EX['side-plank'] = (() => {
  // Authored upright (pitch 0), then rolled onto the right side about the right elbow.
  // The pose stays rigid in the plank; for "hips down" the roll increases while the feet stay put.
  const elbow = [0.0, 0.05, 0.0];
  const plankRoll = Math.PI / 2 - 0.315;
  const downRoll = Math.PI / 2 - 0.62;
  const axis = V(1, 0, 0);
  const rot = (v, a) => V(...v).sub(V(...elbow)).applyAxisAngle(axis, a).add(V(...elbow));
  const unrot = (v, a) => v.clone().sub(V(...elbow)).applyAxisAngle(axis, -a).add(V(...elbow));
  const legLen = 0.843;
  // Upright layout for a given roll: elbow fixed, shoulder directly above it in the world.
  function layout(p) {
    const a = p.rootAngle;
    const down = V(0, -1, 0).applyAxisAngle(axis, -a); // world "down" in the upright frame
    const sho = V(...elbow).addScaledVector(down, -D.upper);
    const shoC = [sho.x, sho.y, sho.z - D.shoW];
    p.pelvis = pelvisFor(p, shoC);
    return down;
  }
  // Feet: where straight legs land in the plank, fixed in the world for every frame.
  const feetWorld = (() => {
    const p = { pitch: 0, curl: 0, shrug: 0, rootAngle: plankRoll };
    layout(p);
    return [0.055, -0.055].map(z => rot([p.pelvis[0] + 0.02, p.pelvis[1] - D.hipDrop - Math.sqrt(legLen ** 2 - (D.hipW - Math.abs(z)) ** 2), p.pelvis[2] + z], plankRoll));
  })();
  const pre = p => {
    const down = layout(p);
    p.ER = elbow; p.FR = [1, 0, 0];
    p.nR = [down.x, down.y, down.z];
    p.aR = unrot(feetWorld[0], p.rootAngle).toArray();
    p.aL = unrot(feetWorld[1], p.rootAngle).toArray();
    p.hL = [p.pelvis[0] + 0.03, p.pelvis[1] + 0.02, p.pelvis[2] - 0.21];
    p.rootPivot = elbow;
  };
  return {
    chips: ['LIFT HIPS', 'HOLD 30–45 SEC', 'LOWER'],
    cam: { look: [0.0, 0.3, -0.5], az: 14, el: 10, dist: 4.4, orbit: 4 },
    shadow: { c: [0, 0.3, -0.5], r: 1.4 },
    pre,
    base: {
      pelvis: [0, 0.5, 0], pitch: 0, curl: 0, shrug: 0, head: 0,
      rootAngle: downRoll, rootAxis: [1, 0, 0],
      k: [1, 0, 0], t: [1, 0, 0], gripR: 0.35,
      eL: [-1, 0, -0.5], nL: [0, 0, 1], gripL: 0.2,
    },
    segs: [
      { d: 1.1, chip: 0, to: { rootAngle: plankRoll } },
      { d: 2.6, chip: 1 },
      { d: 1.1, chip: 2, to: { rootAngle: downRoll } },
      { d: 0.5, chip: 2 },
    ],
    cues: [
      { seg: [1], text: 'Straight line head to heels', at: J => J.P, off: [-170, -110] },
      { seg: [0, 1], text: 'Elbow under shoulder', at: J => J.elb.R, off: [-170, 40] },
    ],
  };
})();

export const ORDER = [
  'bodyweight-squat', 'glute-bridge',
  'goblet-squat', 'db-bench-press', 'single-arm-row', 'db-rdl',
  'lateral-raise', 'dead-bug',
  'hip-thrust', 'seated-overhead-press', 'reverse-lunge',
  'chest-supported-row', 'bicep-curl', 'overhead-tricep-extension', 'side-plank',
];
