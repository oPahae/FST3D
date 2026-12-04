import * as THREE from 'three';
import { makeHumanoid } from './mobs.js';
import { audio } from './audio.js';
import { bossName } from '../data/people.js';

/** Bosses, in the order of the stages. hp from the brief; scale grows with the level (Nasserdine ~ 5x the player). */
export const BOSSES = [
  { id: 'Tal7a', name: bossName('Tal7a'),      hp: 20,  scale: 1.3, skin: 0xc9a07a, shirt: 0x6b7a3a, pants: 0x3a3a2a, speed: 3.2, ab: [{ t: 'melee', dmg: 1, cd: 1.2 }] },
  { id: 'Polfan', name: bossName('Polfan'),     hp: 30,  scale: 1.5, skin: 0x9bd36f, shirt: 0x6a3d9a, pants: 0x2a2440, speed: 3.0, weapon: 'potion', range: 13, ab: [{ t: 'poison', dmg: 4, cd: 2.6 }] },
  { id: 'Po3iyad', name: bossName('Po3iyad'),    hp: 60,  scale: 1.8, skin: 0xb98a6a, shirt: 0x8a2a2a, pants: 0x2d2d33, speed: 3.0, weapon: 'hammer', ab: [{ t: 'hammer', dmg: 9, cd: 5 }] },
  { id: 'Shipani', name: bossName('Shipani'),    hp: 100,  scale: 2.1, skin: 0xd8c9a8, shirt: 0x2b5fb8, pants: 0x1c2a4a, speed: 3.2, range: 12, ab: [{ t: 'lightning', dmg: 3, cd: 2.4 }, { t: 'melee', dmg: 2, cd: 1.4 }] },
  { id: '3apod', name: bossName('3apod'),      hp: 150,  scale: 2.4, skin: 0x8a6a52, shirt: 0x1d1d22, pants: 0x2a2a30, speed: 3.0, weapon: 'gun', range: 14, ab: [{ t: 'gun', dmg: 2, cd: 1.0 }, { t: 'summon', n: 2, hp: 10, dmg: 1, every: 30 }] },
  { id: '9ash9ashi', name: bossName('9ash9ashi'),  hp: 250,  scale: 2.8, skin: 0xe0a070, shirt: 0xc2410c, pants: 0x4a1d10, speed: 3.4, range: 13, ab: [{ t: 'fireball', dmg: 3, cd: 2.4 }, { t: 'teleport', cd: 8 }, { t: 'summon', n: 4, hp: 10, dmg: 1, every: 30 }] },
  { id: 'L7arti', name: bossName('L7arti'),     hp: 300,  scale: 3.3, skin: 0x7a9a6a, shirt: 0x2f4a3a, pants: 0x22302a, speed: 3.3, weapon: 'sword', ab: [{ t: 'melee', dmg: 5, cd: 1.1 }, { t: 'summon', n: 5, hp: 10, dmg: 3, every: 30 }] },
  { id: 'Pnmkhlof', name: bossName('Pnmkhlof'),   hp: 400, scale: 3.9, skin: 0xd9a0c0, shirt: 0xa21caf, pants: 0x3b0f4a, speed: 3.0, range: 14, ab: [{ t: 'energy', dmg: 4, cd: 2.8 }, { t: 'summon', n: 5, hp: 20, dmg: 5, every: 30, hammer: true }, { t: 'regen' }] },
  { id: 'Nasserdine', name: bossName('Nasserdine'), hp: 500, scale: 4.8, skin: 0x5a4a6a, shirt: 0x0b0b12, pants: 0x14141c, speed: 3.4, weapon: 'sword', range: 12,
    ab: [{ t: 'hammer', dmg: 9, cd: 6 }, { t: 'melee', dmg: 5, cd: 1.2 }, { t: 'poison', dmg: 4, cd: 3.5 }, { t: 'lightning', dmg: 3, cd: 3 }, { t: 'gun', dmg: 2, cd: 1.4 }, { t: 'fireball', dmg: 3, cd: 3.2 }, { t: 'energy', dmg: 4, cd: 3.6 },
         { t: 'teleport', cd: 10 }, { t: 'summon', n: 5, hp: 20, dmg: 5, every: 30, hammer: true }, { t: 'regen' }, { t: 'darkness', cd: 32, dur: 12 }] },
];

const MON_COLORS = [0x4f9a54, 0x7a5aa8, 0xa8553a, 0x4a7aa8, 0x9a9a3a];

export class Enemies {
  constructor(scene, collision, extent, game) {
    this.scene = scene; this.c = collision; this.ex = extent; this.game = game;
    this.list = []; this.proj = []; this.fx = []; this.t = 0; this.BOSSES = BOSSES;
    this.CS = 2;   // nav cell size (m)
    this.nx = Math.ceil((extent.x1 - extent.x0) / this.CS); this.nz = Math.ceil((extent.z1 - extent.z0) / this.CS);
    this.free = new Int8Array(this.nx * this.nz).fill(-1);
    this.group = new THREE.Group(); scene.add(this.group);
    this.flow = null; this.flowT = 0; this.flowCell = -1;
    this._ring = new THREE.RingGeometry(0.85, 1, 40).rotateX(-Math.PI / 2);
    this._sph = new THREE.SphereGeometry(1, 14, 10);
  }
  setVisible(v) { this.group.visible = v; }

  // ---- navigation grid ----------------------------------------------------------------------------------------------------
  cell(x, z) { return [Math.floor((x - this.ex.x0) / this.CS), Math.floor((z - this.ex.z0) / this.CS)]; }
  center(cx, cz) { return [this.ex.x0 + (cx + 0.5) * this.CS, this.ex.z0 + (cz + 0.5) * this.CS]; }
  isFree(cx, cz) {
    if (cx < 0 || cz < 0 || cx >= this.nx || cz >= this.nz) return false;
    const i = cz * this.nx + cx; let f = this.free[i];
    if (f < 0) { const [x, z] = this.center(cx, cz), py = this.c.playerY; this.c.playerY = 0; f = !this.c.blocked(x, z, 0.7) && this.c.groundHeight(x, z) < 0.9 ? 1 : 0; this.c.playerY = py; this.free[i] = f; }
    return f === 1;
  }
  /** fills the walkability cache a little every frame so the path-finding never stalls */
  warm() { const n = this.nx * this.nz; for (let k = 0; k < 500 && (this.warmI || 0) < n; k++, this.warmI = (this.warmI || 0) + 1) this.isFree(this.warmI % this.nx, Math.floor(this.warmI / this.nx)); }
  /** BFS from a cell over a window of +-R cells; returns {dist, x0, z0, W} */
  bfs(cx0, cz0, R, W = 2 * R + 1) {
    const dist = new Int16Array(W * W).fill(-1), qx = [], qz = [], x0 = cx0 - R, z0 = cz0 - R;
    if (!this.isFree(cx0, cz0)) {   // start on a blocked cell: snap to the nearest free one
      let found = false; for (let r = 1; r < 5 && !found; r++) for (let dx = -r; dx <= r && !found; dx++) for (let dz = -r; dz <= r && !found; dz++) if (this.isFree(cx0 + dx, cz0 + dz)) { cx0 += dx; cz0 += dz; found = true; }
      if (!found) return { dist, x0, z0, W };
    }
    dist[(cz0 - z0) * W + (cx0 - x0)] = 0; qx.push(cx0); qz.push(cz0);
    for (let h = 0; h < qx.length; h++) {
      const cx = qx[h], cz = qz[h], d = dist[(cz - z0) * W + (cx - x0)];
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const nx = cx + dx, nz = cz + dz, lx = nx - x0, lz = nz - z0;
        if (lx < 0 || lz < 0 || lx >= W || lz >= W || dist[lz * W + lx] >= 0 || !this.isFree(nx, nz)) continue;
        if (dx && dz && (!this.isFree(cx + dx, cz) || !this.isFree(cx, cz + dz))) continue;
        dist[lz * W + lx] = d + 1; qx.push(nx); qz.push(nz);
      }
    }
    return { dist, x0, z0, W };
  }
  updateFlow(px, pz) {
    const [cx, cz] = this.cell(px, pz), id = cz * this.nx + cx;
    if (id === this.flowCell && this.t - this.flowT < 1.5) return;
    this.flow = this.bfs(cx, cz, 75); this.flowCell = id; this.flowT = this.t;
  }
  /** random reachable spot between dmin and dmax metres (path steps) away from the player */
  randomSpot(px, pz, dmin = 60, dmax = 200) {
    const [cx, cz] = this.cell(px, pz), R = Math.ceil(dmax / this.CS), g = this.bfs(cx, cz, R), out = [];
    for (let i = 0; i < g.dist.length; i++) { const d = g.dist[i]; if (d * this.CS >= dmin && d * this.CS <= dmax) out.push(i); }
    if (!out.length) { for (let i = 0; i < g.dist.length; i++) if (g.dist[i] * this.CS >= 20) out.push(i); }
    if (!out.length) return [px + 40, pz];
    const i = out[Math.floor(Math.random() * out.length)];
    return this.center(g.x0 + (i % g.W), g.z0 + Math.floor(i / g.W));
  }
  /** a free spot at distance r from (x,z) */
  spotAround(x, z, r) {
    for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, sx = x + Math.cos(a) * r, sz = z + Math.sin(a) * r, [cx, cz] = this.cell(sx, sz); if (this.isFree(cx, cz)) return [sx, sz]; }
    return [x, z];
  }

  // ---- spawning -------------------------------------------------------------------------------------------------------------
  _make(def, o) {
    const h = makeHumanoid({ skin: def.skin, shirt: def.shirt, pants: def.pants, scale: def.scale, weapon: def.weapon, glow: o.boss ? 0xffd040 : 0xff3030, look: def.id || def.look });
    h.root.position.set(o.x, this.c.groundHeight(o.x, o.z), o.z); this.group.add(h.root);
    const e = { h, boss: !!o.boss, def, name: def.name || 'Monster', hp: def.hp, max: def.hp, x: o.x, z: o.z, y: h.root.position.y, scale: def.scale, r: Math.min(0.28 * def.scale + 0.15, 1.3), speed: def.speed, dmg: o.dmg || 1,
      cd: {}, gcd: 1.5, aggro: false, phase: Math.random() * 6, atk: 0, flash: 0, lastHit: -99, summonT: 4, wander: null, face: 0, windup: null, dead: false, slow: 0, abs: def.ab || [] };
    this.list.push(e); return e;
  }
  spawnBoss(stage, x, z) { const def = BOSSES[stage]; const e = this._make(def, { x, z, boss: true }); e.ab = def.ab; e.darkT = 20; e.range = def.range || 0; this.boss = e; return e; }
  spawnMinion(x, z, { hp = 10, dmg = 1, hammer = false } = {}) {
    const def = { hp, scale: 1.1, skin: MON_COLORS[Math.floor(Math.random() * MON_COLORS.length)], shirt: 0x333a44, pants: 0x22262c, speed: 3.1, weapon: hammer ? 'hammer' : null, look: ['imp', 'brute', 'skull'][Math.floor(Math.random() * 3)] };
    const e = this._make(def, { x, z, dmg }); e.aggro = true; e.minion = true; e.name = 'Monster'; this.fxPuff(x, e.y + 1, z, 0x9a4cff, 1.2); return e;
  }
  clearAll() { for (const e of this.list) this.group.remove(e.h.root); this.list.length = 0; for (const p of this.proj) this.group.remove(p.mesh); this.proj.length = 0; for (const f of this.fx) this.group.remove(f.mesh); this.fx.length = 0; this.boss = null; }
  clearMinions() { for (const e of this.list) if (!e.boss) { this.group.remove(e.h.root); e.dead = true; } this.list = this.list.filter((e) => !e.dead); }

  // ---- fx ---------------------------------------------------------------------------------------------------------------------
  addFx(mesh, dur, upd) { this.group.add(mesh); this.fx.push({ mesh, t: 0, dur, upd }); }
  fxPuff(x, y, z, col, r = 1.5) {
    const m = new THREE.Mesh(this._sph, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, depthWrite: false })); m.position.set(x, y, z);
    this.addFx(m, 0.5, (f) => { m.scale.setScalar(0.3 + f * r); m.material.opacity = 0.7 * (1 - f); });
  }
  fxRing(x, z, r, col, dur = 0.6, grow = false) {
    const m = new THREE.Mesh(this._ring, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x, this.c.groundHeight(x, z) + 0.08, z); m.scale.setScalar(grow ? 0.2 : r);
    this.addFx(m, dur, (f) => { if (grow) m.scale.setScalar(0.2 + f * r); m.material.opacity = grow ? 0.8 * (1 - f) : 0.35 + 0.45 * Math.sin(f * 20) ** 2; });
  }
  fxBolt(from, to) {
    const pts = [from.clone()]; const n = 9;
    for (let i = 1; i < n; i++) { const t = i / n; pts.push(new THREE.Vector3(from.x + (to.x - from.x) * t + (Math.random() - 0.5) * 1.2, from.y + (to.y - from.y) * t + (Math.random() - 0.5) * 0.8, from.z + (to.z - from.z) * t + (Math.random() - 0.5) * 1.2)); }
    pts.push(to.clone());
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xbfe6ff, transparent: true }));
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), new THREE.MeshBasicMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.6 }));
    this.addFx(l, 0.3, (f) => { l.material.opacity = 1 - f; });
    void l2;
  }
  fxTracer(from, to, col = 0xffe9a0) {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([from, to]), new THREE.LineBasicMaterial({ color: col, transparent: true }));
    this.addFx(l, 0.12, (f) => { l.material.opacity = 1 - f; });
  }

  // ---- projectiles ----------------------------------------------------------------------------------------------------------
  shoot(e, kind, target, o) {
    const from = new THREE.Vector3(e.x, e.y + e.h.h * 0.72, e.z);
    const col = { poison: 0x5be04a, bullet: 0xffe28a, fire: 0xff6a1a, energy: 0xb05cff }[kind];
    const rad = { poison: 0.28, bullet: 0.09, fire: 0.4, energy: 0.45 }[kind];
    const mesh = new THREE.Mesh(this._sph, new THREE.MeshBasicMaterial({ color: col })); mesh.scale.setScalar(rad); mesh.position.copy(from); this.group.add(mesh);
    const aim = new THREE.Vector3(target.x, target.y + 0.9, target.z), d = aim.clone().sub(from);
    let vel;
    if (kind === 'poison') { const T = Math.max(0.6, Math.hypot(d.x, d.z) / 14); vel = new THREE.Vector3(d.x / T, d.y / T + 0.5 * 18 * T, d.z / T); }
    else { const sp = { bullet: 42, fire: 16, energy: 12 }[kind]; vel = d.normalize().multiplyScalar(sp); if (kind === 'bullet') { vel.x += (Math.random() - 0.5) * 2.5; vel.y += (Math.random() - 0.5) * 1.5; vel.z += (Math.random() - 0.5) * 2.5; } }
    { const at = { x: e.x, y: e.y + 1.5, z: e.z }, big = { ref: 28, max: 180 }; if (kind === 'poison') audio.sfx('poison_throw', { at, ...big }); else if (kind === 'bullet') audio.sfx('gun_shot', { at, rate: 0.9, vol: 0.8, ...big }); else if (kind === 'fire') audio.sfx('fire_cast', { at, ...big }); else audio.sfx('energy_cast', { at, ...big }); }
    this.proj.push({ mesh, pos: from, vel, kind, dmg: o.dmg, rad, grav: kind === 'poison' ? 18 : 0, life: 7, homing: kind === 'energy' });
  }
  updateProj(dt, P) {
    for (const p of this.proj) {
      p.life -= dt;
      if (p.homing) { const to = new THREE.Vector3(P.x, P.y + 0.9, P.z).sub(p.pos).normalize().multiplyScalar(12); p.vel.lerp(to, Math.min(1, dt * 0.9)); }
      p.vel.y -= p.grav * dt; p.pos.addScaledVector(p.vel, dt); p.mesh.position.copy(p.pos);
      const dx = p.pos.x - P.x, dz = p.pos.z - P.z, dy = p.pos.y - (P.y + 0.9);
      const ground = this.c.groundHeight(p.pos.x, p.pos.z);
      let hit = false;
      if (p.kind !== 'poison' && Math.hypot(dx, dz) < 0.5 + p.rad && Math.abs(dy) < 1.0) { this.game.hurt(p.dmg, 'projectile'); hit = true; }
      else if (p.pos.y <= ground + 0.05) { if (p.kind === 'poison') { if (Math.hypot(dx, dz) < 2.8) this.game.hurt(p.dmg, 'poison'); audio.sfx('poison_splash', { at: p.pos, ref: 18 }); this.fxRing(p.pos.x, p.pos.z, 2.8, 0x5be04a, 0.9, true); this.fxPuff(p.pos.x, p.pos.y + 0.4, p.pos.z, 0x5be04a, 2.6); } hit = true; }
      else { const py = this.c.playerY; this.c.playerY = 0; if (p.pos.y < 6 && this.c.blocked(p.pos.x, p.pos.z, 0.05)) hit = true; this.c.playerY = py; }
      if (hit || p.life <= 0) { if (hit && p.kind === 'fire') audio.sfx('fire_boom', { at: p.pos, ref: 20 }); else if (hit && p.kind === 'energy') audio.sfx('energy_hit', { at: p.pos, ref: 18 }); p.dead = true; this.group.remove(p.mesh); if (p.kind === 'fire' || p.kind === 'energy') this.fxPuff(p.pos.x, p.pos.y, p.pos.z, p.kind === 'fire' ? 0xff6a1a : 0xb05cff, 1.4); }
    }
    this.proj = this.proj.filter((p) => !p.dead);
  }

  // ---- damage dealt to enemies ----------------------------------------------------------------------------------------------
  hurtEnemy(e, dmg, from) {
    if (e.dead) return;
    e.hp -= dmg; e.flash = 0.15; e.lastHit = this.t;
    if (!e.aggro && e.boss) audio.sfx('boss_roar', { at: e, rate: Math.max(0.7, 1.25 - 0.12 * e.scale), ref: 45, max: 400, vol: 1.1 });
    e.aggro = true; e.engaged = true;
    if (e.hp > 0 && this.t - (e.hurtSnd || -9) > 0.3) { e.hurtSnd = this.t; audio.sfx(e.boss ? 'boss_hurt' : 'mob_hurt', { at: e, rate: e.boss ? Math.max(0.7, 1.3 - 0.13 * e.scale) : 1, ref: e.boss ? 35 : 14 }); }
    if (from) { const dx = e.x - from.x, dz = e.z - from.z, d = Math.hypot(dx, dz) || 1, k = e.boss ? 0.15 : 0.9; const [rx, rz] = this._slide(e, e.x + dx / d * k, e.z + dz / d * k); e.x = rx; e.z = rz; }
    if (e.hp <= 0) this.kill(e);
  }
  kill(e) {
    e.dead = true; audio.sfx(e.boss ? 'boss_die' : 'mob_die', { at: e, ref: e.boss ? 60 : 14, rate: e.boss ? Math.max(0.7, 1.2 - 0.1 * e.scale) : 1, vol: e.boss ? 1.2 : 1 }); if (!(e.boss && e.def.id === 'Nasserdine')) { this.group.remove(e.h.root); this.fxPuff(e.x, e.y + e.h.h / 2, e.z, e.boss ? 0xffd040 : 0xff5050, e.boss ? 4 : 1.6); }   // the last boss stays for the death cutscene
    this.list = this.list.filter((q) => q !== e);
    this.game.onKill(e);
  }
  _slide(e, nx, nz) { const py = this.c.playerY; this.c.playerY = 0; const r = this.c.resolve(nx, nz, e.r); this.c.playerY = py; return r; }

  // ---- AI -------------------------------------------------------------------------------------------------------------------
  moveToward(e, tx, tz, dt, speed) {
    // follow the flow field when the player is within the window, else go straight
    let gx = tx, gz = tz;
    if (this.flow && tx === this.game.player.pos.x) {
      const f = this.flow, [cx, cz] = this.cell(e.x, e.z), lx = cx - f.x0, lz = cz - f.z0;
      if (lx > 0 && lz > 0 && lx < f.W - 1 && lz < f.W - 1) {
        let best = f.dist[lz * f.W + lx] >= 0 ? f.dist[lz * f.W + lx] : 1e9, bx = cx, bz = cz;
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const d = f.dist[(lz + dz) * f.W + lx + dx]; if (d >= 0 && d < best) { best = d; bx = cx + dx; bz = cz + dz; } }
        if (bx !== cx || bz !== cz) { [gx, gz] = this.center(bx, bz); }
        const dd = Math.hypot(tx - e.x, tz - e.z); if (dd < 6 && best <= 3) { gx = tx; gz = tz; }
      }
    }
    const dx = gx - e.x, dz = gz - e.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    const step = Math.min(d, speed * dt), [rx, rz] = this._slide(e, e.x + dx / d * step, e.z + dz / d * step);
    e.face = Math.atan2(-dx, -dz); e.x = rx; e.z = rz; return true;
  }
  update(dt, P, ctx) {
    this.t += dt;
    this.warm();
    const inv = ctx.invisible;
    this.updateFlow(P.x, P.z);
    for (const f of this.fx) { f.t += dt; const k = f.t / f.dur; if (k >= 1) { f.dead = true; this.group.remove(f.mesh); } else f.upd(k); }
    this.fx = this.fx.filter((f) => !f.dead);
    this.updateProj(dt, P);
    for (const e of [...this.list]) {
      if (e.dead) continue;
      for (const k in e.cd) if (e.cd[k] > 0) e.cd[k] -= dt;
      e.gcd -= dt; e.atk = Math.max(0, e.atk - dt * 2.2);
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz);
      if (!e.aggro && !inv && d < 400) { e.aggro = true; e.engaged = true; if (e.boss) audio.sfx('boss_roar', { at: e, rate: Math.max(0.7, 1.25 - 0.12 * e.scale), ref: 45, max: 400, vol: 1.1 }); }
      if (inv && !e.boss) e.aggro = d < 6 ? e.aggro : false;
      let moving = false;
      if (e.windup) this.processWindup(e, dt, P);
      else if (e.aggro && !inv) { moving = this.behave(e, dt, P, d); }
      else if (!e.aggro || inv) { // wander slowly
        if (!e.wander || Math.hypot(e.wander[0] - e.x, e.wander[1] - e.z) < 1 || Math.random() < dt * 0.1) e.wander = this.spotAround(e.x, e.z, 8);
        moving = this.moveToward(e, e.wander[0], e.wander[1], dt, e.speed * 0.35);
      }
      if (e.boss && e.ab.some((a) => a.t === 'regen') && this.t - e.lastHit > 6 && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + 2 * dt); }
      if (e.boss) this.bossTimers(e, dt, P);
      // visuals
      e.y = this.c.groundHeight(e.x, e.z);
      const r = e.h.root; r.position.set(e.x, e.y, e.z); r.rotation.y = e.face;
      { const s0 = Math.sin(e.phase); e.phase += dt * (moving ? 7 : 0); if (moving && s0 * Math.sin(e.phase) < 0 && d < 80) audio.sfx(e.boss ? 'boss_step' : 'mob_step', { at: e, rate: e.boss ? Math.max(0.6, 1.3 - 0.14 * e.scale) : 1, ref: e.boss ? 22 : 7, max: e.boss ? 120 : 45, vol: e.boss ? 0.6 + 0.15 * e.scale : 1 });
        if (!e.boss && e.aggro && d < 40 && (e.growlT = (e.growlT ?? 3 + Math.random() * 8) - dt) <= 0) { e.growlT = 6 + Math.random() * 10; audio.sfx('mob_growl', { at: e, ref: 10, max: 60, vol: 0.8 }); } }
      const sw = moving ? Math.sin(e.phase) * 0.7 : 0;
      e.h.legL.rotation.x = sw; e.h.legR.rotation.x = -sw; e.h.armL.rotation.x = -sw * 0.7;
      e.h.armR.rotation.x = e.atk > 0 ? -2.3 * Math.sin(Math.min(1, e.atk) * Math.PI) : sw * 0.7;
      if (e.h.anim) e.h.anim(this.t);
      if (e.flash > 0) { e.flash -= dt; for (const m of e.h.mats) m.emissive.setHex(e.flash > 0 ? 0xaa1111 : 0); }
    }
  }
  behave(e, dt, P, d) {
    const reach = e.r + 1.1;
    if (!e.boss) {   // minion: chase and hit
      let mv = false; if (d > reach) mv = this.moveToward(e, P.x, P.z, dt, e.speed);
      else e.face = Math.atan2(-(P.x - e.x), -(P.z - e.z));
      if (d <= reach + 0.2 && !(e.cd.hit > 0)) { e.cd.hit = 1.1; e.atk = 1; audio.sfx('mob_attack', { at: e, ref: 8, max: 40 }); this.game.hurt(e.dmg, 'monster'); }
      return mv;
    }
    const range = e.range, hammerBoss = e.ab.some((a) => a.t === 'hammer');
    let mv = false;
    const meleeOnly = !range && !e.ab.some((a) => ['poison', 'lightning', 'gun', 'fireball', 'energy'].includes(a.t));
    const want = meleeOnly ? reach : (hammerBoss && e.ab.length === 1 ? e.r + 2.5 : range || 11);
    if (d > want + 2) mv = this.moveToward(e, P.x, P.z, dt, e.speed);
    else if (range && d < want - 4) { const dx = e.x - P.x, dz = e.z - P.z; mv = this.moveToward(e, e.x + dx, e.z + dz, dt, e.speed * 0.7); }
    if (d <= want + 2) e.face = Math.atan2(-(P.x - e.x), -(P.z - e.z));
    if (e.gcd <= 0) this.pickAbility(e, P, d);
    return mv;
  }
  pickAbility(e, P, d) {
    const reach = e.r + 1.2;
    const target = { x: P.x, y: P.y, z: P.z };
    for (const a of e.ab) {
      if (e.cd[a.t] > 0) continue;
      if (a.t === 'melee' && d < reach + 0.4) { e.cd[a.t] = a.cd; e.gcd = 0.5; e.atk = 1; audio.sfx('boss_swing', { at: e, ref: 25, rate: Math.max(0.7, 1.3 - 0.12 * e.scale) }); this.game.hurt(a.dmg, 'melee'); return; }
      if (a.t === 'hammer' && d < e.r + 3.2) { e.windup = { t: 0, dur: 0.8, type: 'hammer', a }; audio.sfx('hammer_raise', { at: e, ref: 30 }); e.cd.hammer = a.cd; e.gcd = 1; e.atk = 1.4; return; }
      if (a.t === 'poison' && d < 30 && d > 4) { this.shoot(e, 'poison', target, a); e.cd.poison = a.cd; e.gcd = 0.8; e.atk = 1; return; }
      if (a.t === 'gun' && d < 36) { this.shoot(e, 'bullet', target, a); e.cd.gun = a.cd; e.gcd = 0.4; e.atk = 0.6; return; }
      if (a.t === 'fireball' && d < 34) { this.shoot(e, 'fire', target, a); e.cd.fireball = a.cd; e.gcd = 0.8; e.atk = 1; return; }
      if (a.t === 'energy' && d < 36) { this.shoot(e, 'energy', target, a); e.cd.energy = a.cd; e.gcd = 0.8; e.atk = 1; return; }
      if (a.t === 'lightning' && d < 26) { e.windup = { t: 0, dur: 0.7, type: 'lightning', a, x: P.x, z: P.z }; audio.sfx('lightning_charge', { at: { x: P.x, y: P.y, z: P.z }, ref: 25 }); this.fxRing(P.x, P.z, 2, 0x9fd4ff, 0.7); e.cd.lightning = a.cd; e.gcd = 0.9; e.atk = 1; return; }
      if (a.t === 'teleport' && (d > 16 || Math.random() < 0.15)) { const [x, z] = this.spotAround(P.x, P.z, 11); this.fxPuff(e.x, e.y + 1, e.z, 0xff7a1a, 3); audio.sfx('teleport', { at: e, ref: 30 }); e.x = x; e.z = z; this.fxPuff(x, this.c.groundHeight(x, z) + 1, z, 0xff7a1a, 3); e.cd.teleport = a.cd; e.gcd = 0.7; return; }
    }
  }
  processWindup(e, dt, P) {
    const w = e.windup; w.t += dt; e.atk = Math.max(e.atk, 0.9 * (1 - w.t / w.dur) + 0.1);
    if (w.t < w.dur) return;
    e.windup = null;
    if (w.type === 'hammer') {
      audio.sfx('hammer_slam', { at: e, ref: 45, max: 250, vol: 1.2 }); const R = e.r + 5.5; e.atk = 0.2; this.fxRing(e.x, e.z, R, 0xcfae7a, 0.7, true); this.game.shakeCam(0.35);
      const d = Math.hypot(P.x - e.x, P.z - e.z); if (d < R && P.y < this.c.groundHeight(P.x, P.z) + 0.9) this.game.hurt(w.a.dmg, 'hammer');
    } else if (w.type === 'lightning') {
      const top = new THREE.Vector3(w.x, e.y + 22, w.z), bot = new THREE.Vector3(w.x, this.c.groundHeight(w.x, w.z), w.z); audio.sfx('thunder', { at: bot, ref: 40, max: 250, vol: 1.1 }); this.fxBolt(top, bot); this.fxPuff(w.x, bot.y + 0.5, w.z, 0xbfe6ff, 2.5);
      if (Math.hypot(P.x - w.x, P.z - w.z) < 2.2) this.game.hurt(w.a.dmg, 'lightning');
    }
  }
  bossTimers(e, dt, P) {
    const sm = e.ab.find((a) => a.t === 'summon');
    if (sm && e.aggro) { e.summonT -= dt; if (e.summonT <= 0) { audio.sfx('summon', { at: e, ref: 50, max: 250 }); e.summonT = sm.every; for (let i = 0; i < sm.n; i++) { const [x, z] = this.spotAround(e.x, e.z, e.r + 2.5); this.spawnMinion(x, z, { hp: sm.hp, dmg: sm.dmg, hammer: sm.hammer }); } this.game.say(`${e.name} invoque ${sm.n} monstres !`); } }
    const dk = e.ab.find((a) => a.t === 'darkness');
    if (dk && e.aggro) { e.darkT -= dt; if (e.darkT <= 0) { e.darkT = dk.cd; this.game.darken(dk.dur); } }
  }

  /** nearest enemy hit by a ray (origin o, unit dir d) within range; returns {e, t} */
  rayHit(o, d, range) {
    let best = null;
    for (const e of this.list) {
      const ex = e.x - o.x, ez = e.z - o.z, t = ex * d.x + ez * d.z;     // horizontal projection (the cylinder is vertical)
      const hd = Math.hypot(d.x, d.z) || 1e-6, tt = t / hd;
      if (tt < 0 || tt > range) continue;
      const px = o.x + d.x / hd * tt, pz = o.z + d.z / hd * tt;
      if (Math.hypot(px - e.x, pz - e.z) > e.r + 0.25) continue;
      const y = o.y + d.y / hd * tt; if (y < e.y - 0.2 || y > e.y + e.h.h + 0.2) continue;
      if (!best || tt < best.t) best = { e, t: tt };
    }
    return best;
  }
}
