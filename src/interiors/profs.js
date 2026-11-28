import * as THREE from 'three';
import { Interior } from './Interior.js';
import { makePerson } from './kit.js';
import { rectWindow, skirting, exitSign } from './roomkit.js';
import { ITEMS, iconURL } from '../game/items.js';
import { icon } from '../ui/icons.js';

/** Items sold by Tofi9, in diamonds. */
export const CATALOG = [
  ['apple', 1, 'Hunger +3'], ['golden_apple', 10, 'Hunger +10'], ['ench_apple', 50, 'Hunger +10 · Untouchable 20 s'],
  ['stone_sword', 10, 'Damage 4'], ['iron_sword', 20, 'Damage 8'], ['diamond_sword', 30, 'Damage 15'],
  ['ender_pearl', 10, 'Téléportation'], ['gun', 40, 'Damage 4 par tir'],
  ['pot_strength', 10, 'Damage ×2 · 20 s'], ['pot_speed', 10, 'Vitesse ×2 · 20 s'], ['pot_invis', 10, 'Invisible · 20 s'], ['pot_regen', 10, 'Régénération ×2 · 20 s'],
];

function style() {
  if (document.getElementById('tofi-style')) return;
  const s = document.createElement('style'); s.id = 'tofi-style';
  s.textContent = `#tofi{position:absolute;right:14px;top:50%;transform:translateY(-50%);width:min(400px,46vw);max-height:86vh;overflow:auto;z-index:28;background:rgba(22,18,14,.94);color:#f3ece2;font:14px system-ui,sans-serif;border:1px solid rgba(255,190,90,.4);border-radius:12px;padding:14px 16px}
  #tofi h3{margin:0 0 2px;color:#ffd25a}#tofi .who{color:#cdbfae;font-size:12px;margin-bottom:6px}
  #tofi .say{background:rgba(255,255,255,.07);border-radius:8px;padding:7px 9px;margin:6px 0;font-size:13px}
  #tofi .p{display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:7px;cursor:pointer}
  #tofi .p.sel{background:rgba(255,210,90,.18)}#tofi .p img{width:28px;height:28px;image-rendering:auto}
  #tofi .p .nm{flex:1;line-height:1.15}#tofi .p small{display:block;color:#b9ab98;font-size:11px}#tofi .p .pr{color:#8ff3ee;font-weight:700;width:58px;text-align:right}
  #tofi .btn{display:block;width:100%;padding:8px;border:0;border-radius:8px;background:#3b3027;color:#f3ece2;font-weight:600;cursor:pointer;margin-top:8px}
  #tofi .dia{float:right;color:#8ff3ee;font-weight:800}`;
  document.head.appendChild(s);
}

function createTofiMode(mgr, cam) {
  style();
  const game = mgr.game, panel = document.createElement('div'); panel.id = 'tofi'; document.body.appendChild(panel);
  let sel = 0, said = '« Bienvenue ! Que veux-tu acheter ? »';
  const render = () => {
    panel.innerHTML = `<h3>Boutique <span class="dia">${icon('gem')} ${game ? game.diamonds : 0}</span></h3><div class="who">Vendeur : <b>Tofi9</b></div><div class="say">${said}</div>
      ${CATALOG.map(([id, pr, d], i) => `<div class="p ${i === sel ? 'sel' : ''}" data-i="${i}"><img src="${iconURL(id)}"><span class="nm">${ITEMS[id].name}<small>${d}</small></span><span class="pr">${pr} ${icon('gem')}</span></div>`).join('')}
      <button class="btn" data-q="1">Échap : partir</button><div class="who" style="margin-top:6px">↑ ↓ choisir · <b>K</b> / clic : acheter</div>`;
  };
  const buy = (i) => {
    sel = i; const [id, pr] = CATALOG[i]; if (!game) return;
    const err = game.buy(id, pr); said = err ? `« ${err} »` : `« Voilà ton ${ITEMS[id].name} ! Merci. »`; render();
  };
  panel.addEventListener('click', (e) => { if (e.target.closest('[data-q]')) { end(); return; } const p = e.target.closest('.p'); if (p) buy(+p.dataset.i); });
  const end = () => { panel.remove(); const h = document.getElementById('modeHint'); if (h) h.style.display = 'none'; mgr.endMode(); };
  let h = document.getElementById('modeHint'); if (!h) { h = document.createElement('div'); h.id = 'modeHint'; document.body.appendChild(h); }
  h.style.display = ''; h.innerHTML = '<b>↑ ↓</b> choisir · <b>K</b> acheter · <b>Échap</b> partir';
  render();
  return {
    cam, update() {},
    onKey(e) {
      if (e.type !== 'keydown') return true; e.preventDefault(); const k = e.key.toLowerCase();
      if (k === 'escape') end(); else if (k === 'arrowup') { sel = (sel + CATALOG.length - 1) % CATALOG.length; render(); } else if (k === 'arrowdown') { sel = (sel + 1) % CATALOG.length; render(); }
      else if ((k === 'k' || k === 'enter') && !e.repeat) buy(sel);
      return true;
    },
  };
}

/** Buvette des profs: small staff cafeteria with the shop of Tofi9. Plan x 0..10, z 0 (back wall) .. 8 (entrance wall, south). */
export function buildProfs({ mats, tex }, mgr) {
  const W = 10, D = 8, H = 3.2;
  const it = new Interior('profs', { name: 'Buvette des profs', mats, tex, bg: 0x1c1e22, hemi: [0xffffff, 0xe6dccb, 0.6], envIntensity: 0.4, ceilingY: H, camDist: 3.6 });
  const k = it.kit;
  k.span('tileGrey', 0, W, -0.1, 0, 0, D); k.span('ceilTile', 0, W, H, H + 0.08, 0, D);
  k.span('wallWhite', -0.3, 0, 0, H, 0, D); k.span('wallWhite', W, W + 0.3, 0, H, 0, D); k.span('wallWhite', 0, W, 0, H, -0.3, 0); k.span('wallCream', 0, W, 0, H, D, D + 0.3);
  k.span('wallCream', 0, W, 0, H, 0, 0.03);
  it.roomWalls(0, 0, W, D);
  skirting(it, 0.02, 0.02, W - 0.02, 0.02); skirting(it, 0.02, 0.02, 0.02, D - 0.02); skirting(it, W - 0.02, 0.02, W - 0.02, D - 0.02);
  for (const x of [2.5, 7.5]) rectWindow(it, { x, y: 0.9, z: D - 0.01, yaw: Math.PI, w: 2.2, h: 1.6, frameKey: 'frameAlu', mull: 1.1 });
  for (const z of [3.0, 5.5]) rectWindow(it, { x: 0.01, y: 0.9, z, yaw: Math.PI / 2, w: 1.6, h: 1.4, frameKey: 'frameAlu', mull: 0.8 });
  // counter + shelves (Tofi9)
  k.span('counterWood', 2.6, 7.4, 0, 1.05, 1.75, 2.35); k.span('granite' in mats ? 'granite' : 'concrete', 2.5, 7.5, 1.05, 1.1, 1.7, 2.4);
  for (let i = 0; i < 3; i++) k.span('woodLight', 2.2, 7.8, 0.7 + i * 0.6, 0.74 + i * 0.6, 0.05, 0.45);
  const cols = ['boxRed', 'boxBlue', 'boxGreen', 'boxYellow', 'boxOrange'];
  for (let i = 0; i < 3; i++) for (let x = 2.4; x < 7.7; x += 0.38) k.box(mats[cols[(i + Math.round(x * 3)) % 5]] ? cols[(i + Math.round(x * 3)) % 5] : 'paper', x, 0.74 + i * 0.6 + 0.12, 0.25, 0.22, 0.22, 0.22);
  // display of weapons on the wall
  k.span('deskDark', 0.05, 0.12, 1.3, 2.3, 3.4, 6.4);
  for (let i = 0; i < 4; i++) k.box(['metalGrey', 'stone' in mats ? 'stone' : 'concrete', 'metalGrey', 'metalDark'][i], 0.2, 1.8, 3.8 + i * 0.7, 0.05, 0.7, 0.07);
  // tables for the teachers
  for (const [x, z] of [[2.2, 5.0], [5.0, 5.4], [7.8, 5.0]]) {
    k.span('woodPine', x - 0.7, x + 0.7, 0.72, 0.76, z - 0.45, z + 0.45); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.span('metalDark', x + sx * 0.62 - 0.025, x + sx * 0.62 + 0.025, 0, 0.72, z + sz * 0.37 - 0.025, z + sz * 0.37 + 0.025);
    it.solid(x - 0.75, z - 0.5, x + 0.75, z + 0.5, 'table');
  }
  it.solid(2.4, 0, 7.6, 2.45, 'counter');
  // Tofi9
  const p = makePerson({ seated: false, top: 0x7a2f8f, bottom: 0x2a2f3a, skin: 0xc08a60, hair: 0x15100c }); p.position.set(5, 0, 1.05); it.group.add(p);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = 'rgba(14,18,24,.85)'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffd25a'; g.font = 'bold 40px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Tofi9', 128, 34);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.225), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); tag.position.set(5, 2.1, 1.05); it.group.add(tag);
  it.updaters.push(() => { const c = mgr.camera; tag.quaternion.copy(c.quaternion); });
  // lights
  for (const x of [2.5, 7.5]) for (const z of [2.5, 5.5]) { k.cyl('lamp', x, H - 0.012, z, 0.14, 0.025, 16); it.light(0xfff1dc, 7, x, H - 0.5, z, 10, 2); }
  // exit + station
  exitSign(it, 5, 2.8, D - 0.1, Math.PI);
  k.span('doorGreen', 4.4, 5.6, 0, 2.3, D - 0.05, D); 
  it.addExit(5, D, 0, -1, 0, { standOff: 1.2, doorH: 2.4, markerScale: 0.7, markerY: 2.6, label: 'Sortir' });
  it.spawns.push({ x: 5, z: D - 2.2, yaw: 0 });
  it.stations.push({ x: 5, z: 3.3, r: 1.7, label: 'acheter', where: 'Tofi9 · boutique', start: (m) => createTofiMode(m, { pos: new THREE.Vector3(5.0, 1.65, 3.7), target: new THREE.Vector3(5.0, 1.45, 1.0), fov: 50 }) });
  return it.finalize();
}
