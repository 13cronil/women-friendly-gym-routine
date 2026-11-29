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

// Adjustable bench: horizontal seat plus a backrest hinged at one end of it.
// hinge: x of the hinge; the backrest centre-line starts at (hingeX, seatTop + 0.035).
// seatDir: +1/-1, the direction the seat extends from the hinge along X.
// backDir: +1/-1, the X direction the backrest rises towards; angle: backrest angle from the floor (rad).
export function adjustableBench(st, { hingeX, seatTop = 0.46, seatLen = 0.55, seatDir = 1, backDir = -1, angle = 1.4, backLen = 0.8, width = 0.28 }) {
  const m = st.mats, t = 0.07;
  const seat = box(st, seatLen, t, width, m.pad, 0.03);
  const seatEnd = hingeX + seatDir * seatLen;
  seat.position.set((hingeX + seatEnd) / 2, seatTop - t / 2, 0);
  const seatRail = box(st, seatLen - 0.06, 0.05, 0.08, m.graphite, 0.01);
  seatRail.position.set((hingeX + seatEnd) / 2, seatTop - t - 0.025, 0);
  const dir = [backDir * Math.cos(angle), Math.sin(angle)];
  const under = [backDir * Math.sin(angle), -Math.cos(angle)];
  const h0 = [hingeX, seatTop + t / 2];
  const back = box(st, backLen, t, width, m.pad, 0.03);
  back.position.set(h0[0] + dir[0] * backLen / 2, h0[1] + dir[1] * backLen / 2, 0);
  back.rotation.z = Math.atan2(dir[1], dir[0]);
  const backRail = box(st, backLen * 0.8, 0.05, 0.08, m.graphite, 0.01);
  backRail.position.set(h0[0] + dir[0] * backLen * 0.45 + under[0] * 0.06, h0[1] + dir[1] * backLen * 0.45 + under[1] * 0.06, 0);
  backRail.rotation.z = back.rotation.z;
  // floor frame: a spine rail with stabiliser bars at both ends
  const sy = seatTop - t - 0.05;
  const brace = [h0[0] + dir[0] * backLen * 0.55 + under[0] * 0.08, h0[1] + dir[1] * backLen * 0.55 + under[1] * 0.08];
  const braceFoot = [brace[0] + under[0] * 0.35 + backDir * 0.05, 0.04];
  const xs = [hingeX, seatEnd, braceFoot[0]];
  const lo = Math.min(...xs) - 0.04, hi = Math.max(...xs) + 0.04;
  const rail = box(st, hi - lo, 0.05, 0.07, m.graphite, 0.01);
  rail.position.set((lo + hi) / 2, 0.045, 0);
  for (const x of [lo + 0.03, hi - 0.03]) {
    const bar = box(st, 0.08, 0.045, 0.5, m.graphite, 0.01);
    bar.position.set(x, 0.0225, 0);
  }
  stick(st, [hingeX + seatDir * 0.06, 0.05], [hingeX + seatDir * 0.06, sy], 0.06);
  stick(st, [seatEnd - seatDir * 0.06, 0.05], [seatEnd - seatDir * 0.06, sy], 0.06);
  stick(st, braceFoot, brace, 0.05);
}

// Square tube between two points in the XY plane.
function stick(st, a, b, w) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const s = box(st, w, len, w, st.mats.graphite, 0.01);
  s.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
  s.rotation.z = Math.atan2(-(b[0] - a[0]), b[1] - a[1]);
  return s;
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

// One dumbbell held by both hands with the palms flat under its top plate
// (the "diamond" grip). Its axis follows the palms, so it hangs almost vertically.
export function cuppedDumbbell(st) {
  const db = dumbbell(st, 0.16, 0.072);
  const palm = h => h.W.clone().addScaledVector(h.hd, 0.048).addScaledVector(h.hn, 0.02);
  return {
    update(J) {
      const R = J.hand.R, L = J.hand.L;
      const axis = R.hn.clone().add(L.hn).normalize();
      db.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis));
      db.position.copy(palm(R).add(palm(L)).multiplyScalar(0.5)).addScaledVector(axis, -0.068);
    },
  };
}
