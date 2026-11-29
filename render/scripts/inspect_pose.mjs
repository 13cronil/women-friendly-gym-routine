// Print joint positions and angles at each segment end for one clip: node scripts/inspect_pose.mjs <slug> [t...]
import { solve, buildTimeline, sampleAt } from '../engine.js';
import { EX } from '../exercises.js';

const [name, ...ts] = process.argv.slice(2);
const spec = EX[name];
const tl = buildTimeline(spec);
const f = v => `[${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}]`;
const ang = (a, b, c) => {
  const u = a.clone().sub(b).normalize(), w = c.clone().sub(b).normalize();
  return 180 - Math.acos(Math.max(-1, Math.min(1, u.dot(w)))) * 180 / Math.PI;
};
let times = ts.map(Number);
if (!times.length) { let acc = 0; times = [0]; for (const s of spec.segs) { acc += s.d; times.push(acc - 1e-3); } }
for (const t of times) {
  const { p, info } = sampleAt(spec, tl, t);
  if (spec.pre) spec.pre(p, t, info);
  const J = solve(p);
  console.log(`t=${t.toFixed(2)} seg=${info.seg} P=${f(J.P)} shoC=${f(J.shoC)} head=${f(J.headC)}`);
  for (const k of ['R', 'L']) {
    console.log(`  ${k} sho=${f(J.sho[k])} elb=${f(J.elb[k])} wri=${f(J.wri[k])} G=${f(J.hand[k].G)} elbFlex=${ang(J.sho[k], J.elb[k], J.wri[k]).toFixed(0)}`);
    console.log(`    hip=${f(J.hip[k])} knee=${f(J.knee[k])} ank=${f(J.ank[k])} kneeFlex=${ang(J.hip[k], J.knee[k], J.ank[k]).toFixed(0)} hipFlex=${ang(J.shoC, J.hip[k], J.knee[k]).toFixed(0)}`);
  }
}
