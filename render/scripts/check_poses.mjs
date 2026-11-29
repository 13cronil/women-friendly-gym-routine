import { solve, buildTimeline, sampleAt, warnings } from '../engine.js';
import { EX, ORDER } from '../exercises.js';

let failed = false;
const missing = ORDER.filter(name => !EX[name]);
const unlisted = Object.keys(EX).filter(name => !ORDER.includes(name));
if (missing.length || unlisted.length) {
  console.error({ missing, unlisted });
  process.exit(1);
}

for (const name of ORDER) {
  const spec = EX[name];
  const timeline = buildTimeline(spec);
  if (!(timeline.total > 0) || !spec.segs.length) {
    console.error(`${name}: invalid timeline`);
    failed = true;
    continue;
  }
  warnings.length = 0;
  let lowFoot = Infinity, previous = null, maxStep = 0;
  const anatomy = new Set();
  const frames = Math.round(timeline.total * 30);
  for (let i = 0; i <= frames; i++) {
    const t = timeline.total * i / frames;
    const { p, info } = sampleAt(spec, timeline, t);
    if (spec.pre) spec.pre(p, t, info);
    const J = solve(p);
    lowFoot = Math.min(lowFoot, J.ank.R.y, J.ank.L.y);
    for (const side of ['R', 'L']) {
      // A bent knee must protrude towards the toes; otherwise it is hyperextended.
      const H = J.hip[side], K = J.knee[side], A = J.ank[side];
      const axis = A.clone().sub(H).normalize();
      const off = K.clone().sub(H).addScaledVector(axis, -K.clone().sub(H).dot(axis));
      if (off.length() > 0.04 && off.dot(J.foot[side].toe) < -0.01) anatomy.add(`knee${side} bends backwards`);
      // Joints must stay above the floor.
      for (const key of ['knee', 'elb', 'wri', 'hip']) if (J[key][side].y < 0.02) anatomy.add(`${key}${side} below floor`);
    }
    if (previous) {
      for (const key of ['elb', 'wri', 'knee', 'ank']) for (const side of ['R', 'L']) {
        maxStep = Math.max(maxStep, J[key][side].distanceTo(previous[key][side]));
      }
    }
    previous = J;
  }
  const continuous = maxStep <= 0.18;
  if (!continuous) failed = true;
  const start = sampleAt(spec, timeline, 0);
  const base = { ...spec.base };
  if (spec.pre) { spec.pre(base, 0, start.info); spec.pre(start.p, 0, start.info); }
  const loopMatches = JSON.stringify(solve(base)) === JSON.stringify(solve(start.p));
  if (!loopMatches) failed = true;
  const unique = [...new Set(warnings), ...anatomy];
  if (unique.length) failed = true;
  console.log(name.padEnd(26), `T=${timeline.total.toFixed(2)}`, `minAnkle=${lowFoot.toFixed(3)}`, `maxStep=${maxStep.toFixed(3)}m`, loopMatches ? 'loop=OK' : 'LOOP=MISMATCH', continuous ? '' : 'DISCONTINUITY', unique.slice(0, 4).join(' | '));
}
if (failed) process.exitCode = 1;
