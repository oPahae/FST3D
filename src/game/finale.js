import * as THREE from 'three';
import { makePerson } from '../interiors/kit.js';
import { audio } from './audio.js';
import { BOSSES } from './enemies.js';
import { bossName, TOFI } from '../data/people.js';

/**
 * Final cutscene, installed on Game.prototype:
 *  1. Nasserdine dies: the minions fall, his energy dissipates, he sinks and slumps, then explodes;
 *  2. the energy wave spreads over the whole FST;
 *  3. the nine bosses appear in front of the player, cured and human again; they talk (Pnmkhlof, Nasserdine, the others);
 *  4. Tofi9 walks in and congratulates the player;
 *  5. -> Game.ending() (the Dean and the medal), then the End screen.
 */
const SPH = new THREE.SphereGeometry(1, 14, 10), RING = new THREE.RingGeometry(0.93, 1, 64).rotateX(-Math.PI / 2);
const rnd = (a, b) => a + Math.random() * (b - a), V = (x, y, z) => new THREE.Vector3(x, y, z);
const T_DIE = 9, T_CHARGE = 11.2, T_WAVE = 15.8;

// cured professors: human clothes (the zombie colours are toned down), natural skin and hair
const LOOKS = {
  Tal7a: { skin: 0xc9a07a, hair: 0x2a1d14 }, Polfan: { skin: 0xd9b08c, hijab: 0x6a3d9a, top: 0x5a3d8a, bottom: 0x3b2a5a, dress: true }, Po3iyad: { skin: 0xb98a6a, hair: 0x15100c },
  Shipani: { skin: 0xd8c0a0, hair: 0x6b4a2a }, '3apod': { skin: 0x8a6a52, hair: 0x15100c, top: 0x2d2d38 }, '9ash9ashi': { skin: 0xe0a070, hair: 0x7a3a14 },
  L7arti: { skin: 0xc4a07c, hair: 0x2a2a2a, top: 0x3a5a48 }, Pnmkhlof: { skin: 0xd9a890, hair: 0x2a1020, top: 0x9a3aa8 }, Nasserdine: { skin: 0xb89070, hair: 0x15100c, top: 0x26304a, bottom: 0x1c1c26 },
};
const ORDER = ['Tal7a', 'Polfan', 'Po3iyad', 'Shipani', 'Nasserdine', 'Pnmkhlof', 'L7arti', '9ash9ashi', '3apod'];   // Nasserdine in the middle, Pnmkhlof next to him

function label(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = '700 30px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(text, 128, 34); g.fillStyle = '#fff'; g.fillText(text, 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.scale.set(1.5, 0.375, 1); s.renderOrder = 10; return s;
}

export function installFinale(Game) {
  const G = Game.prototype;

  // ---- tiny effect system (the enemy one only runs during combat) ----
  G._fxAdd = function (mesh, dur, upd) { this.scene.add(mesh); (this._fxl = this._fxl || []).push({ mesh, t: 0, dur, upd }); };
  G._fxStep = function (dt) {
    if (!this._fxl || !this._fxl.length) return;
    for (const f of this._fxl) { f.t += dt; const k = f.t / f.dur; if (k >= 1) { f.dead = true; this.scene.remove(f.mesh); if (f.mesh.material) f.mesh.material.dispose(); } else f.upd(k); }
    this._fxl = this._fxl.filter((f) => !f.dead);
  };
  const glow = (col, op = 0.9) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  G._spark = function (pos, col, size, v, dur) {
    const m = new THREE.Mesh(SPH, glow(col)); m.position.copy(pos); m.scale.setScalar(size); const o = pos.clone();
    this._fxAdd(m, dur, (k) => { m.position.set(o.x + v.x * k * dur, o.y + v.y * k * dur, o.z + v.z * k * dur); m.material.opacity = 0.9 * (1 - k); m.scale.setScalar(size * (1 - 0.6 * k)); });
  };
  G._burst = function (x, y, z, col, r = 2, dur = 0.6) {
    const m = new THREE.Mesh(SPH, glow(col, 0.7)); m.position.set(x, y, z);
    this._fxAdd(m, dur, (k) => { m.scale.setScalar(0.3 + k * r); m.material.opacity = 0.7 * (1 - k); });
  };
  G._wave = function (x, z, col, R, dur, delay = 0) {
    const m = new THREE.Mesh(RING, glow(col, 0)); m.position.set(x, this.campus.collision.groundHeight(x, z) + 0.15, z); m.scale.setScalar(0.5); m.visible = false;
    setTimeout(() => { m.visible = true; this._fxAdd(m, dur, (k) => { m.scale.setScalar(0.5 + k * R); m.material.opacity = 0.85 * (1 - k); }); }, delay * 1000);
    m.visible = false;
  };
  G._flash = function (on, ms = 600, color = '#fff') {
    let f = document.getElementById('gFlash');
    if (!f) { f = document.createElement('div'); f.id = 'gFlash'; f.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none;z-index:45'; document.body.appendChild(f); }
    f.style.background = color; f.style.transition = `opacity ${ms}ms ease-out`; void f.offsetWidth; f.style.opacity = on ? 1 : 0;
  };

  // ---- dialogue ----
  G._talk = function (lines, done) {
    const tok = (this._tk = {}); let i = 0, ch = 0; const dlg = this.hud.dialog, hint = '[K] / clic : continuer';
    document.getElementById('gDlg').onclick = () => this.endNext && this.endNext();
    const type = () => { if (this._tk !== tok) return; ch++; dlg(lines[i].who, lines[i].text.slice(0, ch), hint); if (ch < lines[i].text.length) setTimeout(type, 26); };
    const show = () => { ch = 0; this.castSpeaker = lines[i].by || null; type(); };
    this.endNext = () => {
      if (this._tk !== tok) return;
      if (ch < lines[i].text.length) { ch = lines[i].text.length; dlg(lines[i].who, lines[i].text, hint); return; }
      i++; if (i >= lines.length) { this._tk = null; this.endNext = null; this.castSpeaker = null; dlg(null); done(); return; }
      show();
    };
    show();
  };

  // ---- 1-2: Nasserdine's death ----
  G.victory = function (e) {
    const P = this.player;
    this.phase = 'finale'; this.clockStop = true; this.endMusic = true;   // Nasserdine's theme stops: public/osts/end.mp3 plays until the end of the game
    this.darkT = 0; P.keys.clear(); if (document.exitPointerLock) document.exitPointerLock();
    for (const m of this.enemies.list) if (!m.boss) { this._burst(m.x, m.y + 1, m.z, 0xff5050, 2.2); audio.sfx('mob_die', { at: m, ref: 14 }); }
    this.enemies.clearMinions();
    const hh = e.h.h;
    this.fin = { e, t: 0, step: 'die', a0: Math.atan2(P.pos.x - e.x, P.pos.z - e.z), R: Math.max(13, hh * 1.7), sp: 0, mats: e.h.mats.map((m) => ({ m, c: m.color.clone() })), grey: new THREE.Color(0x3a3a52) };
    this.fin.mats.forEach(({ m }) => { m.transparent = true; });
    const aura = new THREE.Mesh(SPH, glow(0x9a3cff, 0.0)); aura.position.set(e.x, e.y + hh * 0.5, e.z); aura.scale.setScalar(hh * 0.55); this.scene.add(aura); this.fin.aura = aura;
    P.avatar.visible = false; P.camOverride = { pos: V(e.x, e.y + 3, e.z + 14), target: V(e.x, e.y + hh * 0.5, e.z), fov: 52 };
    document.getElementById('gDlg').onclick = () => this.endNext && this.endNext();
    this.hud.dialog(null);
    audio.sfx('boss_die', { vol: 1.1, rate: 0.8 });
    this.say(`${bossName('Nasserdine')} perd son énergie…`, 3500);
  };

  G._finaleUpdate = function (dt) {
    const f = this.fin; if (!f) return;
    f.t += dt; const t = f.t, e = f.e, hh = e.h.h, root = e.h.root, P = this.player;
    if (f.step === 'die' || f.step === 'charge') {
      const k = Math.min(1, t / T_DIE), k2 = k * k, ch = f.step === 'charge' ? Math.min(1, (t - T_DIE) / (T_CHARGE - T_DIE)) : 0;
      const sink = hh * 0.36 * k2, shake = (0.02 + 0.07 * k + 0.25 * ch) * (1 + hh * 0.05);
      root.position.set(e.x + (Math.random() - 0.5) * shake, e.y - sink, e.z + (Math.random() - 0.5) * shake);
      root.rotation.x = -0.5 * k2; e.h.head.rotation.x = -0.55 * k; e.h.legL.rotation.x = e.h.legR.rotation.x = 0.95 * k;
      e.h.armL.rotation.set(0.25 * k, 0, -0.35 * k); e.h.armR.rotation.set(0.25 * k, 0, 0.35 * k);
      f.mats.forEach(({ m, c }) => { m.color.copy(c).lerp(f.grey, k); m.opacity = 1 - 0.5 * k; });
      e.h.anim(t);
      // energy leaks out of his body, drifting up and away
      const rate = Math.max(0.02, 0.06 - 0.04 * k - (ch > 0 ? 0.02 : 0)); f.sp -= dt;
      while (f.sp <= 0) {
        f.sp += rate;
        const a = rnd(0, 6.283), r = rnd(0.2, 1) * hh * 0.18, y = e.y - sink + rnd(0.1, 0.95) * hh * (1 - 0.25 * k);
        const col = [0xb34dff, 0xff3a3a, 0xe0b0ff, 0xffffff][Math.floor(Math.random() * 4)];
        this._spark(V(e.x + Math.cos(a) * r, y, e.z + Math.sin(a) * r), col, rnd(0.18, 0.5) * (1 + hh * 0.06), V(Math.cos(a) * rnd(0.5, 2), rnd(2, 6), Math.sin(a) * rnd(0.5, 2)), rnd(1, 1.8));
      }
      if (f.step === 'die' && f.t > T_DIE) { f.step = 'charge'; this.say('L\'énergie se concentre…', 2500); audio.sfx('energy_cast', { vol: 1, rate: 0.7 }); }
      if (!f.s1 && t > 3) { f.s1 = true; audio.sfx('energy_hit', { vol: 0.9, rate: 0.6 }); }
      if (!f.s2 && t > 6) { f.s2 = true; audio.sfx('regen', { vol: 0.6, rate: 0.5 }); }
      // aura pulses and swells
      const aOp = 0.18 + 0.2 * k + 0.5 * ch + 0.08 * Math.sin(t * 9); f.aura.material.opacity = aOp; f.aura.scale.setScalar(hh * (0.5 + 0.1 * k + 0.5 * ch) * (1 + 0.04 * Math.sin(t * 14)));
      f.aura.position.set(e.x, e.y - sink * 0.5 + hh * 0.45, e.z);
      f.aura.material.color.setHex(ch > 0.6 ? 0xffffff : 0x9a3cff);
      if (f.step === 'charge' && !f.in) { f.in = 0; }
      if (f.step === 'charge') { f.in = (f.in || 0) - dt; if (f.in <= 0) { f.in = 0.03; const a = rnd(0, 6.283), el = rnd(-0.3, 1), R = rnd(7, 11), cx = e.x + Math.cos(a) * R * Math.cos(el), cy = e.y + hh * 0.4 + Math.sin(el) * R, cz = e.z + Math.sin(a) * R * Math.cos(el); this._spark(V(cx, cy, cz), 0xe9ccff, 0.35, V((e.x - cx) / 0.7, (e.y + hh * 0.4 - cy) / 0.7, (e.z - cz) / 0.7), 0.7); } }
      if (f.step === 'charge' && t > T_CHARGE) this._explode();
      f.cam = { r: f.R * (1 - 0.15 * k), h: 2 + hh * 0.3, look: e.y + hh * 0.5 - sink * 0.6 };
    } else if (f.step === 'wave') {
      const w = t - f.tb;
      f.cam = { r: f.R * 0.95 + w * 0.6, h: 3 + w * 0.9, look: e.y + hh * 0.5 + w * 0.5 };
      f.sp -= dt; if (f.sp <= 0) { f.sp = 0.025; const a = rnd(0, 6.283), r = rnd(2, 45); this._spark(V(e.x + Math.cos(a) * r, e.y + rnd(0, 3), e.z + Math.sin(a) * r), [0xffe08a, 0xbaffc8, 0xffffff][Math.floor(Math.random() * 3)], rnd(0.2, 0.55), V(rnd(-1, 1), rnd(3, 8), rnd(-1, 1)), rnd(1.2, 2.2)); }
      if (t >= T_WAVE && !f.castDone) { f.castDone = true; this._flash(true, 700); setTimeout(() => this._castStart(), 750); }
    } else if (f.step === 'cast') this._castUpdate(dt);
    if (f.cam && P.camOverride && f.step !== 'cast') {
      const ang = f.a0 + t * 0.1, c = f.cam, jit = f.step === 'charge' ? 0.12 * Math.min(1, (t - T_DIE) / 2) : (f.step === 'wave' && t - f.tb < 1.2 ? 0.4 * (1 - (t - f.tb) / 1.2) : 0);
      P.camOverride.pos.set(e.x + Math.sin(ang) * c.r + (Math.random() - 0.5) * jit, e.y + c.h + (Math.random() - 0.5) * jit, e.z + Math.cos(ang) * c.r);
      P.camOverride.target.set(e.x, c.look, e.z);
    }
  };

  G._explode = function () {
    const f = this.fin, e = f.e, hh = e.h.h; f.step = 'wave'; f.tb = f.t;
    this.enemies.group.remove(e.h.root); this.scene.remove(f.aura);
    const cy = e.y + hh * 0.35;
    this._flash(true, 80); setTimeout(() => this._flash(false, 1800), 120);
    audio.sfx('fire_boom', { vol: 1.3, rate: 0.6 }); audio.sfx('thunder', { vol: 1.2, rate: 0.7 }); audio.sfx('boss_die', { vol: 1, rate: 0.5 });
    // the blast: a bright shell that sweeps over the whole campus, plus ground waves
    for (const [col, dur, R] of [[0xffffff, 3.2, 520], [0xffd27a, 4.2, 520], [0xb88bff, 5, 520]]) {
      const m = new THREE.Mesh(SPH, glow(col, 0.55)); m.position.set(e.x, cy, e.z); m.frustumCulled = false;
      this._fxAdd(m, dur, (k) => { m.scale.setScalar(2 + k * R); m.material.opacity = 0.55 * (1 - k) ** 1.5; });
    }
    this._wave(e.x, e.z, 0xffffff, 420, 4, 0); this._wave(e.x, e.z, 0xffd27a, 420, 4.6, 0.25); this._wave(e.x, e.z, 0x9bffc0, 420, 5.2, 0.6);
    this._burst(e.x, cy, e.z, 0xffffff, hh * 1.6, 1.2);
    for (let i = 0; i < 90; i++) { const a = rnd(0, 6.283), el = rnd(-0.2, 1.2), s = rnd(8, 26); this._spark(V(e.x, cy, e.z), [0xffe08a, 0xffffff, 0xc89cff, 0x9bffc0][i % 4], rnd(0.3, 0.8), V(Math.cos(a) * Math.cos(el) * s, Math.sin(el) * s, Math.sin(a) * Math.cos(el) * s), rnd(1.5, 3)); }
    this.say('L\'énergie se diffuse sur toute la FST…', 4000);
  };

  // ---- 3: the cured bosses appear ----
  G._castStart = function () {
    const f = this.fin, P = this.player, C = this.campus.collision;
    this.say('', 1);
    const cx = P.pos.x, cz = P.pos.z, ex0 = f.e.x, ez0 = f.e.z;
    // heading: where Nasserdine fell, else where the player looked, choosing the clearest direction
    const base = Math.atan2(ex0 - cx, ez0 - cz) + Math.PI;   // heading as an angle with dir = (-sin h, -cos h)
    let best = null;
    for (const off of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.0, -2.0, 2.4, -2.4, 2.8, -2.8, 3.14]) {
      const h = base + off; let bad = 0;
      const g0 = C.groundHeight(cx, cz);
      for (let i = 0; i < 9; i++) { const a = h + (i - 4) * 0.19, r = 7; const x = cx - Math.sin(a) * r, z = cz - Math.cos(a) * r; if (C.blocked(x, z, 0.8) || Math.abs(C.groundHeight(x, z) - g0) > 0.5) bad++; }
      if (C.blocked(cx - Math.sin(h) * 3.5, cz - Math.cos(h) * 3.5, 0.7)) bad += 3;
      if (!best || bad < best.bad) best = { h, bad }; if (bad === 0) break;
    }
    const h = best.h, gy = (x, z) => C.groundHeight(x, z);
    const cast = (f.cast = { people: [], t: 0, h, cx, cz });
    ORDER.forEach((name, i) => {
      const def = BOSSES.find((b) => b.id === name), L = LOOKS[name] || {};
      const p = makePerson({ top: L.top ?? def.shirt, bottom: L.bottom ?? def.pants, skin: L.skin, hair: L.hair, hijab: L.hijab ?? null, dress: !!L.dress, seated: false, shoes: 0x1a1a1a }); p.scale.setScalar(1.08);
      const a = h + (i - 4) * 0.19, r = 6.4 + (i % 2) * 1.1, x = cx - Math.sin(a) * r, z = cz - Math.cos(a) * r, y = gy(x, z);
      p.position.set(x, y, z); p.rotation.y = Math.atan2(cx - x, cz - z); p.visible = false;
      const lb = label(def.name); lb.position.set(0, 2.25, 0); lb.visible = true; p.add(lb);
      this.scene.add(p); cast.people.push({ name, p, x, y, z, delay: 0.5 + i * 0.28, shown: false, ph: i * 1.3 });
    });
    const gc = gy(cx, cz);
    P.camOverride = { pos: V(cx, gc + 1.65, cz), target: V(cx - Math.sin(h) * 6.5, gc + 1.3, cz - Math.cos(h) * 6.5), fov: 62 };
    f.step = 'cast'; this._flash(false, 1200); this.hud.dialog(null);
    audio.sfx('stage_clear', { vol: 0.8 });
  };

  G._castUpdate = function (dt) {
    const c = this.fin.cast; c.t += dt;
    for (const q of c.people) {
      if (!q.shown && c.t >= q.delay) { q.shown = true; q.p.visible = true; this._burst(q.x, q.y + 1, q.z, 0xbaffc8, 2.4, 0.7); this._burst(q.x, q.y + 1.2, q.z, 0xffffff, 1.2, 0.4); audio.sfx('regen', { vol: 0.35, rate: 0.9 + Math.random() * 0.4 }); for (let i = 0; i < 8; i++) this._spark(V(q.x, q.y + 0.2, q.z), 0xbaffc8, 0.18, V(rnd(-1, 1), rnd(2, 4), rnd(-1, 1)), 1.2); }
      if (q.shown) {
        const age = Math.min(1, (c.t - q.delay) / 0.4), talk = this.castSpeaker === q.name || this.castSpeaker === '*';
        q.p.scale.setScalar(1.08 * (0.3 + 0.7 * (1 - (1 - age) ** 3)));
        q.p.position.y = q.y + (talk ? Math.abs(Math.sin(c.t * 7 + q.ph)) * 0.14 : Math.abs(Math.sin(c.t * 1.6 + q.ph)) * 0.025);
      }
    }
    if (c.tofi) {   // Tofi9 walks in
      const T = c.tofi, k = Math.min(1, (c.t - T.t0) / 3.2), e = k * k * (3 - 2 * k);
      T.p.position.set(T.x0 + (T.x1 - T.x0) * e, T.y0 + (T.y1 - T.y0) * e + Math.abs(Math.sin(c.t * 9)) * 0.06 * (k < 1 ? 1 : 0), T.z0 + (T.z1 - T.z0) * e);
      T.p.rotation.y = k < 1 ? Math.atan2(T.x1 - T.x0, T.z1 - T.z0) : Math.atan2(c.cx - T.x1, c.cz - T.z1);
      if (k >= 1 && !T.arrived) { T.arrived = true; T.onArrive(); }
    }
    if (!c.started && c.t > 0.5 + 9 * 0.28 + 0.9) { c.started = true; this._castTalk(); }
  };

  G._castTalk = function () {
    const c = this.fin.cast;
    const A = (who, by, text) => ({ who, by, text });
    this._talk([
      A(bossName('Pnmkhlof'), 'Pnmkhlof', 'Le virus a quitté mon corps… Merci, étudiant. Sans toi, nous serions restés prisonniers de cette folie.'),
      A(bossName('Nasserdine'), 'Nasserdine', 'C\'est grâce à toi que nous sommes redevenus nous-mêmes. Tu es le héros de la FST !'),
      A('Les professeurs', '*', 'Merci ! Merci infiniment, étudiant !'),
      A(bossName('Shipani'), 'Shipani', 'Un tel courage… La faculté ne l\'oubliera jamais.'),
    ], () => this._tofiComes());
    void c;
  };

  // ---- 4: Tofi9 ----
  G._tofiComes = function () {
    const c = this.fin.cast, C = this.campus.collision, a0 = c.h + 1.9;
    const p = makePerson({ seated: false, top: 0x7a2f8f, bottom: 0x2a2f3a, skin: 0xc08a60, hair: null, beard: 0x1a120c, shoes: 0xf0f0ee }); p.scale.setScalar(1.08);
    const x0 = c.cx - Math.sin(a0) * 9, z0 = c.cz - Math.cos(a0) * 9, x1 = c.cx - Math.sin(c.h + 0.3) * 4.4, z1 = c.cz - Math.cos(c.h + 0.3) * 4.4;
    const y0 = C.groundHeight(x0, z0), y1 = C.groundHeight(x1, z1); p.position.set(x0, y0, z0);
    const lb = label(TOFI.name); lb.position.set(0, 2.25, 0); p.add(lb); this.scene.add(p);
    this._burst(x0, y0 + 1, z0, 0xffffff, 1.5, 0.5);
    c.tofi = { p, x0, y0, z0, x1, z1, t0: c.t, y1, onArrive: () => {
      this._talk([
        { who: TOFI.name, by: null, text: 'Bravo ! Je savais que tu y arriverais. Toute la FST te félicite !' },
        { who: TOFI.name, by: null, text: 'Viens, le Doyen veut te parler.' },
      ], () => this._castEnd());
    } };
    this.say(`${TOFI.name} arrive…`, 2500);
  };

  G._castEnd = function () {
    this._flash(true, 600, '#000');
    setTimeout(() => {
      const c = this.fin.cast; for (const q of c.people) this.scene.remove(q.p); if (c.tofi) this.scene.remove(c.tofi.p);
      this.fin = null; this.ending(); this._flash(false, 900, '#000');
    }, 700);
  };
}
