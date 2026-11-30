import * as THREE from 'three';

/** Item catalogue: stack = max per slot (64 for consumables, 1 for gear). */
export const ITEMS = {
  wooden_sword:   { name: 'Wooden sword',   type: 'sword', dmg: 2,  stack: 1 },
  stone_sword:    { name: 'Stone Sword',    type: 'sword', dmg: 4,  stack: 1 },
  iron_sword:     { name: 'Iron Sword',     type: 'sword', dmg: 8,  stack: 1 },
  diamond_sword:  { name: 'Diamond Sword',  type: 'sword', dmg: 15, stack: 1 },
  netherite_sword:{ name: 'Netherite Sword', type: 'sword', dmg: 250, stack: 1 },
  gun:            { name: 'Gun',            type: 'gun',   dmg: 4,  stack: 1, mag: 8 },
  apple:          { name: 'Apple',          type: 'food',  hunger: 3,  stack: 64 },
  golden_apple:   { name: 'Golden Apple',   type: 'food',  hunger: 10, stack: 64 },
  ench_apple:     { name: 'Enchanted Golden Apple', type: 'food', hunger: 10, effect: ['untouchable', 20], stack: 64 },
  ender_pearl:    { name: 'Ender Pearl',    type: 'pearl', stack: 64 },
  pot_strength:   { name: 'Potion of Strength',     type: 'potion', effect: ['strength', 20],     stack: 64, color: '#d33a2c' },
  pot_speed:      { name: 'Potion of Speed',        type: 'potion', effect: ['speed', 20],        stack: 64, color: '#4fc3f7' },
  pot_invis:      { name: 'Potion of Invisibility', type: 'potion', effect: ['invisibility', 20], stack: 64, color: '#d8d8e8' },
  pot_regen:      { name: 'Potion of Regeneration', type: 'potion', effect: ['regeneration', 20], stack: 64, color: '#f06292' },
};
export const EFFECT_NAMES = { strength: 'Strength', speed: 'Speed', invisibility: 'Invisibility', regeneration: 'Regeneration', untouchable: 'Untouchable' };
export const EFFECT_COLORS = { strength: '#d33a2c', speed: '#4fc3f7', invisibility: '#d8d8e8', regeneration: '#f06292', untouchable: '#ffd54a' };

const SWORD_COL = { wooden_sword: '#a8743a', stone_sword: '#9a9a9a', iron_sword: '#e4e8ec', diamond_sword: '#4fe3e0', netherite_sword: '#3b3445' };

/** Procedural 2D icon (64x64, shaded and outlined) used in the hotbar, inventory and shop. */
const iconCache = {};
export function iconURL(id) {
  if (iconCache[id]) return iconCache[id];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const it = ITEMS[id];
  const OL = '#17181d';
  const lin = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s)); return gr; };
  const rad = (x, y, r0, r1, a, b, c2) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); gr.addColorStop(0, a); gr.addColorStop(c2 ? 0.55 : 1, b); if (c2) gr.addColorStop(1, c2); return gr; };
  const fillStroke = (fill, w = 2) => { g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = OL; g.lineJoin = 'round'; g.stroke(); };
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const sparkle = (x, y, r, col = '#fff') => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
  const shadow = (blur, col) => { g.shadowBlur = blur; g.shadowColor = col; };
  const noShadow = () => { g.shadowBlur = 0; g.shadowColor = 'transparent'; };

  if (id === 'diamond') {
    shadow(8, '#4fe3e0'); poly([[32, 6], [52, 22], [32, 58], [12, 22]]); fillStroke(lin(12, 6, 52, 58, ['#b9fffb', '#4fe3e0', '#18a6b8'])); noShadow();
    g.fillStyle = 'rgba(255,255,255,.55)'; poly([[32, 6], [40, 22], [24, 22]]); g.fill(); g.strokeStyle = 'rgba(0,70,90,.55)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(12, 22); g.lineTo(52, 22); g.moveTo(24, 22); g.lineTo(32, 58); g.moveTo(40, 22); g.lineTo(32, 58); g.stroke(); sparkle(46, 12, 5);
  } else if (it && it.type === 'sword') {
    const col = { wooden_sword: ['#d9a35c', '#a8743a', '#6e4a22'], stone_sword: ['#d0d0d0', '#9a9a9a', '#5c5c5c'], iron_sword: ['#ffffff', '#dfe4e9', '#8f99a4'], diamond_sword: ['#d6fffd', '#4fe3e0', '#139aa8'], netherite_sword: ['#7a6e8c', '#3b3445', '#1c1824'] }[id];
    g.save(); g.translate(32, 32); g.rotate(Math.PI / 4);
    if (id === 'diamond_sword') shadow(10, '#4fe3e0'); if (id === 'netherite_sword') shadow(10, '#9a3cff');
    poly([[-4.5, 8], [-4.5, -20], [0, -29], [4.5, -20], [4.5, 8]]); fillStroke(lin(-5, 0, 5, 0, col)); noShadow();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 6); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-3.2, -19, 1.4, 24);
    g.beginPath(); g.roundRect(-13, 8, 26, 5, 2); fillStroke(lin(0, 8, 0, 13, ['#f0c24a', '#b07a14']));
    g.beginPath(); g.roundRect(-3, 13, 6, 12, 1.5); fillStroke(lin(-3, 0, 3, 0, ['#7a4e26', '#4a2d14']));
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let y = 15; y < 25; y += 3.2) { g.beginPath(); g.moveTo(-3, y); g.lineTo(3, y + 1.5); g.stroke(); }
    g.beginPath(); g.arc(0, 27, 3.4, 0, 7); fillStroke(lin(0, 24, 0, 30, ['#f0c24a', '#b07a14']));
    if (id === 'diamond_sword') { poly([[0, 8.5], [2.2, 10.5], [0, 12.5], [-2.2, 10.5]]); g.fillStyle = '#fff'; g.fill(); }
    g.restore();
  } else if (id === 'apple' || id === 'golden_apple' || id === 'ench_apple') {
    const gold = id !== 'apple';
    if (id === 'ench_apple') { shadow(14, '#b46cff'); }
    g.beginPath(); g.moveTo(32, 20); g.bezierCurveTo(24, 12, 8, 16, 9, 34); g.bezierCurveTo(10, 50, 22, 58, 32, 54); g.bezierCurveTo(42, 58, 54, 50, 55, 34); g.bezierCurveTo(56, 16, 40, 12, 32, 20); g.closePath();
    fillStroke(gold ? rad(25, 28, 2, 30, '#fff3a6', '#f2c230', '#b9820e') : rad(25, 28, 2, 30, '#ff8a7a', '#d8322b', '#8a1410')); noShadow();
    g.strokeStyle = OL; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 20); g.quadraticCurveTo(32, 12, 36, 6); g.stroke();
    g.beginPath(); g.moveTo(35, 11); g.bezierCurveTo(40, 3, 50, 5, 52, 10); g.bezierCurveTo(46, 15, 38, 15, 35, 11); fillStroke(lin(35, 5, 52, 15, ['#7bd35a', '#2f8f3a']), 1.6);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(21, 30, 3.5, 7, 0.5, 0, 7); g.fill();
    if (gold) { sparkle(47, 28, 4); sparkle(18, 46, 3); }
    if (id === 'ench_apple') { sparkle(52, 14, 5, '#e6c8ff'); sparkle(12, 18, 4, '#e6c8ff'); g.strokeStyle = 'rgba(190,120,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(32, 36, 27, 0.2, 5.6); g.stroke(); }
  } else if (id === 'ender_pearl') {
    shadow(10, '#2de0b0'); g.beginPath(); g.arc(32, 32, 22, 0, 7); fillStroke(rad(25, 24, 2, 26, '#c8ffee', '#17a58a', '#06382f')); noShadow();
    g.strokeStyle = 'rgba(210,255,240,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(32, 33, 12, 3.4, 6.2); g.stroke(); g.beginPath(); g.arc(34, 31, 7, 0.4, 3.6); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(22, 21, 4, 6, 0.8, 0, 7); g.fill(); sparkle(48, 14, 4, '#b8fff0');
  } else if (id === 'gun') {
    g.beginPath(); g.roundRect(6, 16, 46, 14, 3); fillStroke(lin(0, 16, 0, 30, ['#7b8494', '#3a404c', '#23272f']));
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(9, 18, 38, 2);
    poly([[40, 30], [52, 30], [52, 34], [42, 34]]); fillStroke('#2b2f36', 1.6);
    poly([[12, 30], [28, 30], [24, 56], [10, 56]]); fillStroke(lin(10, 0, 28, 0, ['#5a3a1c', '#8a5a2c', '#4a2d14']));
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let y = 36; y < 54; y += 4) { g.beginPath(); g.moveTo(13, y); g.lineTo(25, y); g.stroke(); }
    g.beginPath(); g.moveTo(30, 31); g.quadraticCurveTo(32, 44, 40, 38); g.strokeStyle = OL; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = '#e0e4ea'; g.fillRect(50, 12, 4, 4); g.fillRect(8, 12, 4, 4); g.fillStyle = '#ffb02e'; g.fillRect(52, 20, 8, 5);
  } else if (it && it.type === 'potion') {
    shadow(8, it.color);
    g.beginPath(); g.moveTo(26, 8); g.lineTo(38, 8); g.lineTo(38, 20); g.bezierCurveTo(54, 26, 56, 52, 44, 57); g.lineTo(20, 57); g.bezierCurveTo(8, 52, 10, 26, 26, 20); g.closePath();
    fillStroke('rgba(215,235,248,.85)', 2.2); noShadow();
    g.save(); g.clip(); g.fillStyle = lin(0, 30, 0, 58, [it.color, 'rgba(0,0,0,.45)']); g.beginPath(); g.moveTo(5, 33); g.quadraticCurveTo(32, 26, 59, 33); g.lineTo(59, 60); g.lineTo(5, 60); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(32, 31, 20, 3.4, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(18, 42, 2.6, 8, 0.2, 0, 7); g.fill(); g.beginPath(); g.arc(40, 44, 2, 0, 7); g.arc(35, 51, 1.4, 0, 7); g.fill();
    g.beginPath(); g.roundRect(25, 2, 14, 8, 2); fillStroke(lin(0, 2, 0, 10, ['#b07a3a', '#6e4a22']), 1.8);
  }
  return (iconCache[id] = c.toDataURL());
}

/** Small 3D model (about 0.5 m) of an item or enemy weapon; origin at the grip. */
export function makeModel(id) {
  const g = new THREE.Group();
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  const sph = (r, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); g.add(o); return o; };
  const it = ITEMS[id];
  const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 12), m); o.position.set(x, y, z); g.add(o); return o; };
  const cone = (r, h, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), m); o.position.set(x, y, z); o.rotation.y = Math.PI / 4; g.add(o); return o; };
  const GOLD = () => M('#e0b030', { metalness: 0.8, roughness: 0.28 });
  if (it && it.type === 'sword' || id === 'sword') {
    const col = id === 'sword' ? '#c8ccd2' : SWORD_COL[id], bm = M(col, { metalness: id === 'wooden_sword' ? 0 : 0.65, roughness: id === 'wooden_sword' ? 0.8 : 0.28, ...(id === 'diamond_sword' ? { emissive: 0x1aa8a0, emissiveIntensity: 0.55 } : {}) });
    box(0.06, 0.5, 0.018, bm, 0, 0.33, 0); cone(0.038, 0.12, bm, 0, 0.64, 0).scale.set(1, 1, 0.3);      // blade + tip
    box(0.012, 0.44, 0.022, M('#000', { transparent: true, opacity: 0.22 }), 0, 0.33, 0);                // fuller
    box(0.24, 0.045, 0.06, GOLD(), 0, 0.07, 0); box(0.05, 0.07, 0.07, GOLD(), -0.12, 0.07, 0); box(0.05, 0.07, 0.07, GOLD(), 0.12, 0.07, 0);
    if (id === 'diamond_sword') sph(0.025, M('#b8fffb', { emissive: 0x4fe3e0, emissiveIntensity: 1 }), 0, 0.07, -0.04);
    cyl(0.022, 0.022, 0.15, M('#5a3a1c'), 0, -0.03, 0); for (let i = 0; i < 3; i++) cyl(0.026, 0.026, 0.015, M('#2e1d0e'), 0, -0.07 + i * 0.045, 0); sph(0.034, GOLD(), 0, -0.12, 0);
  } else if (id === 'hammer') {
    cyl(0.03, 0.03, 0.9, M('#6b4a2a'), 0, 0.3, 0); box(0.52, 0.3, 0.3, M('#555a62', { metalness: 0.65, roughness: 0.35 }), 0, 0.82, 0);
    box(0.54, 0.05, 0.32, M('#2f3238', { metalness: 0.7 }), 0, 0.97, 0); box(0.54, 0.05, 0.32, M('#2f3238', { metalness: 0.7 }), 0, 0.67, 0); sph(0.05, GOLD(), 0, -0.16, 0);
  } else if (id === 'gun' || id === 'gun_e') {
    const dk = M('#2b2f36', { metalness: 0.6, roughness: 0.35 });
    box(0.075, 0.09, 0.3, dk, 0, 0.06, -0.15); cyl(0.022, 0.022, 0.16, M('#6b7280', { metalness: 0.8 }), 0, 0.055, -0.38).rotation.x = Math.PI / 2;
    box(0.07, 0.2, 0.085, M('#5a3a1c'), 0, -0.07, 0.0).rotation.x = -0.25; box(0.05, 0.015, 0.1, dk, 0, -0.02, -0.07); box(0.012, 0.03, 0.012, M('#e0e4ea'), 0, 0.118, -0.3);
  } else if (id === 'apple' || id === 'golden_apple' || id === 'ench_apple') {
    const col = id === 'apple' ? '#d8322b' : '#f2c230', am = M(col, id === 'ench_apple' ? { emissive: 0x9a4cff, emissiveIntensity: 0.6 } : id === 'golden_apple' ? { metalness: 0.5, roughness: 0.3, emissive: 0x6a4a00, emissiveIntensity: 0.3 } : { roughness: 0.35 });
    sph(0.1, am, -0.04, 0, 0); sph(0.1, am, 0.04, 0, 0); sph(0.1, am, 0, 0, 0); cyl(0.012, 0.012, 0.07, M('#5b3a1a'), 0, 0.12, 0);
    const lf = box(0.08, 0.012, 0.04, M('#3f9f3f'), 0.05, 0.14, 0); lf.rotation.z = 0.4;
  } else if (id === 'ender_pearl') {
    sph(0.09, M('#17a58a', { emissive: 0x0b6b5a, emissiveIntensity: 0.9, roughness: 0.2 })); const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 20), new THREE.MeshBasicMaterial({ color: 0xaaffee })); r1.rotation.x = 1.1; g.add(r1);
    const r2 = r1.clone(); r2.rotation.set(0.3, 0.9, 0.5); g.add(r2);
  } else if (it && it.type === 'potion' || id === 'potion') {
    const col = it ? it.color : '#7bd35a', gl = new THREE.MeshStandardMaterial({ color: '#dff0fa', transparent: true, opacity: 0.45, roughness: 0.1 });
    sph(0.095, gl, 0, 0, 0); sph(0.078, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.3 }), 0, -0.01, 0);
    cyl(0.03, 0.04, 0.1, gl, 0, 0.13, 0); cyl(0.034, 0.034, 0.04, M('#8a5a2b'), 0, 0.2, 0);
  } else sph(0.08, M('#999'));
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

/** Slots of 9; consumables stack to 64. */
export class Inventory {
  constructor() { this.slots = new Array(9).fill(null); this.sel = 0; }
  stackMax(id) { return ITEMS[id].stack; }
  /** returns the quantity that did not fit */
  add(id, n = 1) {
    const max = this.stackMax(id);
    for (const s of this.slots) if (s && s.id === id && s.n < max && max > 1) { const t = Math.min(n, max - s.n); s.n += t; n -= t; if (!n) return 0; }
    for (let i = 0; i < 9 && n; i++) if (!this.slots[i]) { const t = Math.min(n, max); this.slots[i] = { id, n: t }; n -= t; }
    return n;
  }
  canAdd(id, n = 1) { const c = this.clone(); return c.add(id, n) === 0; }
  clone() { const c = new Inventory(); c.slots = this.slots.map((s) => s && { ...s }); return c; }
  take(i, n = 1) { const s = this.slots[i]; if (!s) return; s.n -= n; if (s.n <= 0) this.slots[i] = null; }
  /** drag & drop semantics: merge equal stackable items, otherwise swap */
  move(a, b) {
    if (a === b) return;
    const A = this.slots[a], B = this.slots[b];
    if (A && B && A.id === B.id && this.stackMax(A.id) > 1) { const t = Math.min(A.n, this.stackMax(A.id) - B.n); B.n += t; A.n -= t; if (A.n <= 0) this.slots[a] = null; if (t > 0) return; }
    this.slots[a] = B; this.slots[b] = A;
  }
  get current() { return this.slots[this.sel]; }
}
