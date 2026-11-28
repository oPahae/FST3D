import * as THREE from 'three';
import { makeModel } from './items.js';

/** Detailed blocky humanoid used by bosses and monsters. Rig API: root, mats, armL/armR/legL/legR, head, held, h, anim(t). */
export function makeHumanoid({ skin, shirt, pants, scale, weapon, glow = 0xff3030, look = 'plain' }) {
  const root = new THREE.Group(), mats = [], anims = [];
  const M = (c, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o }); mats.push(m); return m; };
  const E = (c) => new THREE.MeshBasicMaterial({ color: c });          // glowing parts (not tinted by the hit flash)
  const mesh = (geo, m, x, y, z, parent = root, rot) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (rot) o.rotation.set(...rot); o.castShadow = true; parent.add(o); return o; };
  const box = (w, h, d, m, x, y, z, parent = root, rot) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent, rot);
  const cone = (r, h, m, x, y, z, parent = root, rot) => mesh(new THREE.ConeGeometry(r, h, 7), m, x, y, z, parent, rot);
  const sph = (r, m, x, y, z, parent = root) => mesh(new THREE.SphereGeometry(r, 12, 9), m, x, y, z, parent);
  const cyl = (rt, rb, h, m, x, y, z, parent = root, rot) => mesh(new THREE.CylinderGeometry(rt, rb, h, 12), m, x, y, z, parent, rot);
  const shade = (c, f) => new THREE.Color(c).multiplyScalar(f).getHex();
  const mSkin = M(skin), mShirt = M(shirt), mPants = M(pants), mDark = M(shade(shirt, 0.45)), mBelt = M(0x2a1e14), mGold = M(0xd9a82a, { metalness: 0.7, roughness: 0.3 });
  const mSteel = M(0x9aa3ad, { metalness: 0.75, roughness: 0.35 }), mBlack = M(0x15151a), mBone = M(0xe8e0c8);

  // ---- body ----
  box(0.52, 0.72, 0.28, mShirt, 0, 1.08, 0);                                // torso
  box(0.54, 0.09, 0.3, mBelt, 0, 0.8, 0); box(0.1, 0.08, 0.02, mGold, 0, 0.8, -0.16);   // belt + buckle
  box(0.3, 0.12, 0.2, mDark, 0, 1.46, 0);                                   // collar / neck
  box(0.4, 0.5, 0.01, mDark, 0, 1.1, -0.145);                               // shirt panel
  // head
  const head = new THREE.Group(); head.position.set(0, 1.64, 0); root.add(head);
  box(0.34, 0.34, 0.34, mSkin, 0, 0, 0, head);
  box(0.36, 0.1, 0.36, M(shade(skin, 0.55)), 0, 0.12, 0, head);             // hair/brow band base
  const eyeM = E(glow);
  box(0.075, 0.05, 0.02, E(0xffffff), -0.085, 0.02, -0.175, head); box(0.075, 0.05, 0.02, E(0xffffff), 0.085, 0.02, -0.175, head);
  box(0.045, 0.045, 0.02, eyeM, -0.085, 0.02, -0.18, head); box(0.045, 0.045, 0.02, eyeM, 0.085, 0.02, -0.18, head);
  box(0.12, 0.025, 0.02, mBlack, -0.09, 0.075, -0.18, head, [0, 0, -0.35]); box(0.12, 0.025, 0.02, mBlack, 0.09, 0.075, -0.18, head, [0, 0, 0.35]);   // angry brows
  box(0.15, 0.04, 0.02, mBlack, 0, -0.1, -0.175, head); box(0.02, 0.03, 0.02, mBone, -0.04, -0.085, -0.18, head); box(0.02, 0.03, 0.02, mBone, 0.04, -0.085, -0.18, head);   // mouth + fangs
  // limbs: sleeve on the upper part, skin below, hand at the end
  const limb = (x, y, w, h, upM, loM, hand) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); root.add(g);
    box(w, h * 0.55, w, upM, 0, -h * 0.275, 0, g); box(w * 0.92, h * 0.45, w * 0.92, loM, 0, -h * 0.775, 0, g);
    if (hand) box(w * 1.05, 0.1, w * 1.05, hand, 0, -h - 0.02, 0, g);
    return g;
  };
  const mGlove = M(shade(shirt, 0.35));
  const armL = limb(-0.35, 1.4, 0.16, 0.62, mShirt, mSkin, mGlove), armR = limb(0.35, 1.4, 0.16, 0.62, mShirt, mSkin, mGlove);
  box(0.2, 0.14, 0.2, mDark, -0.36, 1.42, 0); box(0.2, 0.14, 0.2, mDark, 0.36, 1.42, 0);   // shoulders
  const legL = limb(-0.13, 0.72, 0.2, 0.72, mPants, mPants, null), legR = limb(0.13, 0.72, 0.2, 0.72, mPants, mPants, null);
  for (const l of [legL, legR]) { box(0.23, 0.14, 0.3, mBlack, 0, -0.68, -0.04, l); box(0.22, 0.06, 0.22, mDark, 0, -0.3, 0, l); }   // boots + knee pads

  const flick = (arr, f) => anims.push((t) => arr.forEach((o, i) => o.scale.set(1, 0.8 + 0.4 * Math.abs(Math.sin(t * f + i * 1.7)), 1)));
  const orbit = (n, R, y, col, r, spd = 1.6) => {
    const os = []; for (let i = 0; i < n; i++) os.push(sph(r, E(col), 0, y, 0));
    anims.push((t) => os.forEach((o, i) => { const a = t * spd + (i / n) * 6.283; o.position.set(Math.cos(a) * R, y + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * R); }));
  };
  const cape = (col, w, len, trim) => {
    const g = new THREE.Group(); g.position.set(0, 1.42, 0.17); root.add(g);
    box(w, len, 0.04, M(col), 0, -len / 2, 0, g); if (trim) box(w + 0.02, 0.05, 0.05, mGold, 0, -len, 0, g);
    anims.push((t) => { g.rotation.x = 0.12 + Math.sin(t * 2.2) * 0.06; });
  };

  // ---- identity ----
  const L = look;
  if (L === 'Tal7a') {
    box(0.37, 0.07, 0.37, M(0xb3201a), 0, 0.12, 0, head); box(0.06, 0.2, 0.03, M(0xb3201a), 0.1, 0.05, 0.2, head, [0.3, 0, 0.2]);
    box(0.3, 0.13, 0.06, M(0x2b1a10), 0, -0.1, -0.15, head); box(0.02, 0.1, 0.02, mBone, 0.09, 0.02, -0.18, head, [0, 0, 0.2]);
    for (const x of [-0.35, 0.35]) box(0.2, 0.05, 0.2, M(0x2a2a2a, { metalness: 0.6 }), x, 0.97, 0);
    box(0.5, 0.16, 0.02, mBelt, 0, 1.2, -0.15, root, [0, 0, 0.5]);
  } else if (L === 'Polfan') {
    box(0.42, 0.42, 0.42, M(0x3b1d5e), 0, 0.05, 0.03, head); box(0.34, 0.06, 0.02, M(0x15091f), 0, 0.12, -0.2, head);
    cone(0.24, 0.5, M(0x3b1d5e), 0, 0.42, 0.05, head); cape(0x4a2578, 0.5, 1.0, false);
    for (let i = 0; i < 3; i++) { const b = sph(0.06, M(0x7bd35a, { transparent: true, opacity: 0.85 }), -0.2 + i * 0.2, 0.75, -0.18); cyl(0.02, 0.02, 0.05, mBone, -0.2 + i * 0.2, 0.82, -0.18); }
    orbit(3, 0.75, 1.3, 0x8bff5a, 0.07, 1.1);
  } else if (L === 'Po3iyad') {
    cyl(0.2, 0.22, 0.2, mSteel, 0, 0.14, 0, head); cone(0.05, 0.3, mBone, -0.22, 0.2, 0, head, [0, 0, 0.9]); cone(0.05, 0.3, mBone, 0.22, 0.2, 0, head, [0, 0, -0.9]);
    box(0.3, 0.18, 0.06, M(0x6b2a1a), 0, -0.1, -0.15, head);
    for (const x of [-0.38, 0.38]) { sph(0.17, mSteel, x, 1.46, 0); cone(0.05, 0.14, mSteel, x, 1.62, 0); }
    box(0.46, 0.1, 0.02, mGold, 0, 1.36, -0.15);
  } else if (L === 'Shipani') {
    const sp = []; for (let i = 0; i < 7; i++) sp.push(cone(0.05, 0.28, E(i % 2 ? 0xffffff : 0x66ccff), -0.14 + i * 0.047, 0.28, (i % 3 - 1) * 0.06, head, [0, 0, (i - 3) * 0.12]));
    cape(0x1f3f8a, 0.5, 1.1, true);
    box(0.08, 0.3, 0.02, E(0xffe94a), 0.02, 1.2, -0.15, root, [0, 0, 0.5]); box(0.08, 0.2, 0.02, E(0xffe94a), -0.04, 1.0, -0.15, root, [0, 0, -0.5]);
    orbit(4, 0.8, 1.2, 0x9be8ff, 0.06, 3);
  } else if (L === '3apod') {
    cyl(0.28, 0.28, 0.03, mBlack, 0, 0.17, 0, head); cyl(0.18, 0.2, 0.18, mBlack, 0, 0.27, 0, head); box(0.2, 0.04, 0.2, M(0x7a1414), 0, 0.2, 0, head);
    box(0.3, 0.07, 0.03, mBlack, 0, 0.02, -0.18, head);
    box(0.62, 0.55, 0.36, M(0x131318), 0, 0.58, 0);                                       // long coat
    box(0.07, 0.4, 0.02, M(0x8a1a1a), 0, 1.18, -0.15);
    const ba = box(0.55, 0.07, 0.03, mGold, 0, 1.1, -0.16, root, [0, 0, 0.55]); for (let i = 0; i < 5; i++) box(0.03, 0.08, 0.03, M(0xb87a2a), -0.18 + i * 0.09, 1.1 - (-0.18 + i * 0.09) * -0.0, -0.18, root);
  } else if (L === '9ash9ashi') {
    const f = []; for (let i = 0; i < 6; i++) f.push(cone(0.07, 0.34, E(i % 2 ? 0xffb02e : 0xff5a1a), -0.15 + i * 0.06, 0.3, (i % 2 - 0.5) * 0.12, head));
    flick(f, 7);
    for (const x of [-0.38, 0.38]) { sph(0.15, M(0x4a1d10), x, 1.46, 0); sph(0.09, E(0xff7a1a), x, 1.5, 0); }
    sph(0.1, E(0xffa52e), 0, 1.15, -0.15); anims.push((t) => {});
    orbit(4, 0.7, 0.9, 0xff8a2e, 0.07, 2.4);
  } else if (L === 'L7arti') {
    box(0.4, 0.34, 0.4, mSteel, 0, 0.08, 0, head); box(0.3, 0.05, 0.02, mBlack, 0, 0.03, -0.205, head); box(0.06, 0.22, 0.34, M(0xb3201a), 0, 0.34, 0, head);
    box(0.5, 0.5, 0.04, mSteel, 0, 1.18, -0.16); box(0.4, 0.03, 0.02, mGold, 0, 1.3, -0.18);
    for (const x of [-0.4, 0.4]) { box(0.24, 0.16, 0.24, mSteel, x, 1.48, 0); box(0.05, 0.12, 0.05, mSteel, x, 1.6, 0); }
    const sh = box(0.06, 0.6, 0.42, mSteel, -0.1, -0.35, -0.1, armL); box(0.07, 0.3, 0.2, M(0xb3201a), -0.12, -0.35, -0.1, armL);
    cape(0x7a1313, 0.46, 1.0, false);
  } else if (L === 'Pnmkhlof') {
    cyl(0.17, 0.2, 0.12, mGold, 0, 0.26, 0, head); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; cone(0.04, 0.14, mGold, Math.cos(a) * 0.15, 0.38, Math.sin(a) * 0.15, head); }
    sph(0.04, E(0xff3ad0), 0, 0.28, -0.19, head);
    cape(0x7a1fa8, 0.54, 1.15, true); sph(0.08, E(0xff3ad0), 0, 1.22, -0.17);
    for (const x of [-0.38, 0.38]) box(0.24, 0.1, 0.24, mGold, x, 1.5, 0);
    orbit(3, 0.85, 1.4, 0xff5ae0, 0.1, 1.5);
  } else if (L === 'Nasserdine') {
    for (const s of [-1, 1]) { cone(0.07, 0.55, mBlack, s * 0.2, 0.34, 0.02, head, [0, 0, -s * 0.5]); cone(0.05, 0.3, mBlack, s * 0.34, 0.62, 0.02, head, [0, 0, s * 0.15]); }
    box(0.4, 0.05, 0.02, E(0xff2020), 0, 0.02, -0.18, head);
    for (const s of [-1, 1]) { sph(0.2, mBlack, s * 0.4, 1.47, 0); for (let i = 0; i < 3; i++) cone(0.05, 0.28, mBlack, s * (0.4 + i * 0.03), 1.66, (i - 1) * 0.1); }
    box(0.5, 0.5, 0.03, M(0x1a1a26, { metalness: 0.6 }), 0, 1.15, -0.16); sph(0.09, E(0xff2a2a), 0, 1.18, -0.19);
    cape(0x0b0b12, 0.6, 1.3, false);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 28), E(0x9a3cff)); ring.position.set(0, 2.25, 0); ring.rotation.x = Math.PI / 2; root.add(ring); anims.push((t) => { ring.rotation.z = t * 1.4; });
    orbit(5, 0.95, 1.1, 0xb34dff, 0.09, 1.2);
  } else if (L === 'imp') {
    for (const s of [-1, 1]) { cone(0.04, 0.2, mBone, s * 0.1, 0.25, 0, head, [0, 0, -s * 0.3]); cone(0.05, 0.2, mSkin, s * 0.22, 0.0, 0, head, [0, 0, -s * 1.3]); }
    const tail = box(0.05, 0.05, 0.5, mSkin, 0, 0.7, 0.4); cone(0.08, 0.2, M(0xc03030), 0, 0.7, 0.7, root, [-Math.PI / 2, 0, 0]);
  } else if (L === 'brute') {
    for (const s of [-1, 1]) cone(0.03, 0.14, mBone, s * 0.1, -0.12, -0.17, head, [Math.PI, 0, 0]);
    for (let i = 0; i < 5; i++) cone(0.06, 0.22, mDark, 0, 1.38 - i * 0.14, 0.2, root, [Math.PI / 2, 0, 0]);
    box(0.7, 0.16, 0.34, mDark, 0, 1.42, 0);
  } else if (L === 'skull') {
    box(0.4, 0.4, 0.4, M(0x1a1a22), 0, 0.04, 0.02, head); box(0.3, 0.3, 0.05, mBone, 0, 0, -0.18, head);
    box(0.07, 0.08, 0.02, mBlack, -0.07, 0.03, -0.215, head); box(0.07, 0.08, 0.02, mBlack, 0.07, 0.03, -0.215, head); for (let i = 0; i < 4; i++) box(0.04, 0.05, 0.02, mBlack, -0.06 + i * 0.04, -0.09, -0.215, head);
  }

  let held = null;
  if (weapon) { held = makeModel(weapon === 'gun' ? 'gun_e' : weapon); held.position.set(0, -0.6, -0.08); held.rotation.x = weapon === 'gun' ? 0 : -0.3; armR.add(held); }
  root.scale.setScalar(scale);
  return { root, mats, armL, armR, legL, legR, head, held, h: 1.84 * scale, anim: (t) => anims.forEach((f) => f(t)) };
}
