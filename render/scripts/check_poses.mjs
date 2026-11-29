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
  let lowFoot = Infinity;
  for (let i = 0; i <= 120; i++) {
    const t = timeline.total * i / 120;
    const { p, info } = sampleAt(spec, timeline, t);
    if (spec.pre) spec.pre(p, t, info);
    const J = solve(p);
    lowFoot = Math.min(lowFoot, J.ank.R.y, J.ank.L.y);
  }
  const start = sampleAt(spec, timeline, 0);
  const base = { ...spec.base };
  if (spec.pre) { spec.pre(base, 0, start.info); spec.pre(start.p, 0, start.info); }
  const loopMatches = JSON.stringify(solve(base)) === JSON.stringify(solve(start.p));
  if (!loopMatches) failed = true;
  const unique = [...new Set(warnings)];
  if (unique.length) failed = true;
  console.log(name.padEnd(26), `T=${timeline.total.toFixed(2)}`, `minAnkle=${lowFoot.toFixed(3)}`, loopMatches ? 'loop=OK' : 'LOOP=MISMATCH', unique.slice(0, 4).join(' | '));
}
if (failed) process.exitCode = 1;
