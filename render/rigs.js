// Shared gym equipment and hand-attachment helpers.
import * as THREE from 'three';
import { V, box, dumbbell, holdDB } from './engine.js';

export function flatBench(st, { x = -0.17, y = 0.4, length = 1.24, width = 0.4 } = {}) {
  const m = st.mats;
  const pad = box(st, length, 0.08, width, m.pad, 0.03);
  pad.position.set(x, y, 0);
  const rail = box(st, length - 0.14, 0.05, 0.08, m.graphite, 0.01);
  rail.position.set(x, y - 0.065, 0);
  for (const dx of [-length * 0.39, length * 0.39]) {
    const leg = box(st, 0.06, y - 0.08, 0.06, m.graphite, 0.01);
    leg.position.set(x + dx, (y - 0.08) / 2, 0);
    const foot = box(st, 0.07, 0.04, width + 0.15, m.graphite, 0.01);
    foot.position.set(x + dx, 0.02, 0);
  }
}

export function seatedBench(st) {
  flatBench(st, { x: -0.03, y: 0.44, length: 0.58, width: 0.44 });
  const back = box(st, 0.1, 0.82, 0.46, st.mats.pad, 0.035);
  back.position.set(-0.27, 0.87, 0);
  back.rotation.z = -0.08;
  const support = box(st, 0.05, 0.64, 0.08, st.mats.graphite, 0.01);
  support.position.set(-0.25, 0.67, 0);
}

// Incline bench whose pad rises toward +X at `angle` (rad). `centre` is the pad's centre;
// the frame (rail, upright and floor base) is built underneath it.
export function inclineBench(st, { angle = 0.7, centre = [0.07, 0.93], length = 0.62, width = 0.3 } = {}) {
  const m = st.mats;
  const ax = [Math.cos(angle), Math.sin(angle)], down = [Math.sin(angle), -Math.cos(angle)];
  const pad = box(st, length, 0.09, width, m.pad, 0.035);
  pad.position.set(centre[0], centre[1], 0);
  pad.rotation.z = angle;
  const rc = [centre[0] + down[0] * 0.07, centre[1] + down[1] * 0.07];
  const rail = box(st, length * 0.85, 0.05, 0.08, m.graphite, 0.01);
  rail.position.set(rc[0], rc[1], 0);
  rail.rotation.z = angle;
  // upright from the rail's lower third to the floor, plus a strut from its upper end
  const lo = [rc[0] - ax[0] * length * 0.22, rc[1] - ax[1] * length * 0.22];
  const post = box(st, 0.06, lo[1], 0.06, m.graphite, 0.01);
  post.position.set(lo[0], lo[1] / 2, 0);
  const hi = [rc[0] + ax[0] * length * 0.3, rc[1] + ax[1] * length * 0.3];
  const foot = [hi[0] + 0.12, 0.04];
  const sl = Math.hypot(hi[0] - foot[0], hi[1] - foot[1]);
  const strut = box(st, 0.05, sl, 0.05, m.graphite, 0.01);
  strut.position.set((hi[0] + foot[0]) / 2, (hi[1] + foot[1]) / 2, 0);
  strut.rotation.z = Math.atan2(foot[0] - hi[0], hi[1] - foot[1]);
  const base = box(st, foot[0] - lo[0] + 0.14, 0.04, 0.07, m.graphite, 0.01);
  base.position.set((foot[0] + lo[0]) / 2, 0.02, 0);
  for (const x of [lo[0], foot[0]]) {
    const cross = box(st, 0.08, 0.04, 0.5, m.graphite, 0.01);
    cross.position.set(x, 0.02, 0);
  }
}

export function hipThrustBench(st) {
  const m = st.mats, x = -0.38, y = 0.38;
  const pad = box(st, 0.36, 0.08, 1.05, m.pad, 0.035);
  pad.position.set(x, y, 0);
  const rail = box(st, 0.08, 0.05, 0.91, m.graphite, 0.01);
  rail.position.set(x, y - 0.065, 0);
  for (const z of [-0.38, 0.38]) {
    const leg = box(st, 0.06, y - 0.08, 0.06, m.graphite, 0.01);
    leg.position.set(x, (y - 0.08) / 2, z);
    const foot = box(st, 0.52, 0.04, 0.07, m.graphite, 0.01);
    foot.position.set(x, 0.02, z);
  }
}

export function twoDumbbells(st) {
  const right = dumbbell(st), left = dumbbell(st);
  return {
    update(J) {
      holdDB(right, J.hand.R);
      holdDB(left, J.hand.L);
    },
  };
}

export function rightDumbbell(st) {
  const db = dumbbell(st);
  return { update(J) { holdDB(db, J.hand.R); } };
}

export function centredDumbbell(st, { length = 0.24, radius = 0.065 } = {}) {
  const db = dumbbell(st, length, radius);
  return {
    update(J) {
      db.position.copy(J.hand.R.G).add(J.hand.L.G).multiplyScalar(0.5);
      db.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0, 0, 1)));
    },
  };
}

// Vertical dumbbell with its upper head cupped by both hands at the chest.
export function gobletDumbbell(st) {
  const db = dumbbell(st, 0.18, 0.075);
  return {
    update(J) {
      const hands = J.hand.R.G.clone().add(J.hand.L.G).multiplyScalar(0.5);
      db.position.copy(hands).add(V(0, -0.10, 0));
      db.quaternion.identity();
    },
  };
}

// One vertical dumbbell held by both hands under its top plate (overhead extension).
// Its axis follows the forearms, so it hangs behind the head as the elbows bend.
export function cuppedDumbbell(st) {
  const db = dumbbell(st, 0.16, 0.072);
  return {
    update(J) {
      const hands = J.hand.R.G.clone().add(J.hand.L.G).multiplyScalar(0.5);
      const fore = J.wri.R.clone().sub(J.elb.R).add(J.wri.L.clone().sub(J.elb.L)).normalize();
      db.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), fore));
      db.position.copy(hands).addScaledVector(fore, -0.025);
    },
  };
}
