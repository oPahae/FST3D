import { icon } from '../ui/icons.js';
import { audio } from './audio.js';
/** Settings menu (Esc): mouse sensitivity, invert Y, field of view, view bobbing, key bindings. Saved in localStorage. */
export const DEFAULT_KEYS = { forward: 'z', back: 's', left: 'q', right: 'd', run: 'shift', jump: ' ', interact: 'k', view: 'v', inventory: 'r', names: 'o' };
const LABELS = { forward: 'Avancer', back: 'Reculer', left: 'Gauche', right: 'Droite', run: 'Courir', jump: 'Sauter', interact: 'Interagir / entrer', view: 'Changer de vue', inventory: 'Inventaire', names: 'Noms des lieux' };
const DEFAULTS = { sens: 1, invertY: false, fov: 55, bob: 1, vol: { master: 1, music: 0.6, sfx: 0.8 } };
export const keymap = { ...DEFAULT_KEYS };
export const settings = { ...DEFAULTS, vol: { ...DEFAULTS.vol } };

const nice = (k) => ({ ' ': 'Espace', shift: 'Maj', control: 'Ctrl', alt: 'Alt', tab: 'Tab', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' }[k] || k.toUpperCase());

function load() {
  try { const j = JSON.parse(localStorage.getItem('fst-settings') || 'null'); if (j) { Object.assign(settings, j); settings.vol = { ...DEFAULTS.vol, ...(j.vol || {}) }; Object.assign(keymap, DEFAULT_KEYS, j.keys || {}); } } catch (_) {}
}
function save() { try { localStorage.setItem('fst-settings', JSON.stringify({ ...settings, keys: { ...keymap } })); } catch (_) {} }
load();

const CSS = `
#gSet{position:fixed;inset:0;display:none;z-index:9999;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#e9eef5;background:linear-gradient(90deg,rgba(6,9,14,0) 35%,rgba(6,9,14,.55) 100%);justify-content:flex-end}
#gSet .box{width:min(430px,100vw);height:100%;display:flex;flex-direction:column;background:rgba(17,21,29,.88);backdrop-filter:blur(14px);border-left:1px solid rgba(255,255,255,.09);box-shadow:-14px 0 50px rgba(0,0,0,.45);animation:gSetIn .22s ease-out}
@keyframes gSetIn{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
#gSet header{display:flex;align-items:center;gap:12px;padding:20px 22px 12px}
#gSet header .ib{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:linear-gradient(135deg,#ffd25a,#ff9d00);color:#241700;font-size:20px}
#gSet header h2{margin:0;font-size:19px;font-weight:800;letter-spacing:.01em;flex:1}
#gSet header h2 small{display:block;font-size:11.5px;font-weight:500;color:#8c9ab0;margin-top:2px}
#gSet .x{width:34px;height:34px;border-radius:9px;border:0;background:rgba(255,255,255,.07);color:#cfd8e6;cursor:pointer;font-size:15px;display:grid;place-items:center}
#gSet .x:hover{background:rgba(255,255,255,.16)}
#gSet nav{display:flex;gap:6px;margin:4px 22px 8px;padding:4px;background:rgba(255,255,255,.05);border-radius:11px}
#gSet nav button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:9px 4px;border:0;border-radius:8px;background:none;color:#98a6bb;font:600 13px inherit;font-family:inherit;cursor:pointer;transition:.15s}
#gSet nav button.on{background:#262e3d;color:#ffd25a;box-shadow:0 1px 6px rgba(0,0,0,.3)}
#gSet .body{flex:1;overflow:auto;padding:6px 22px 14px}
#gSet .card{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.06);border-radius:13px;padding:6px 16px;margin-bottom:12px}
#gSet .r{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.05)}
#gSet .r:last-child{border:0}
#gSet .r label{flex:1;font-size:13.5px}
#gSet .r label.sw{flex:none;width:44px}
#gSet .r .v{min-width:48px;text-align:right;color:#ffd25a;font-weight:800;font-size:13px;font-variant-numeric:tabular-nums}
#gSet input[type=range]{-webkit-appearance:none;appearance:none;width:170px;height:6px;border-radius:6px;outline:0;cursor:pointer;background:linear-gradient(90deg,#ffc83d var(--p,50%),rgba(255,255,255,.14) var(--p,50%))}
#gSet input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;border:3px solid #ffb400;box-shadow:0 1px 6px rgba(0,0,0,.5)}
#gSet input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid #ffb400}
#gSet .sw{position:relative;width:44px;height:25px;flex:none}
#gSet .sw input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;z-index:1}
#gSet .sw i{position:absolute;inset:0;border-radius:20px;background:rgba(255,255,255,.16);transition:.18s}
#gSet .sw i:after{content:"";position:absolute;left:3px;top:3px;width:19px;height:19px;border-radius:50%;background:#fff;transition:.18s}
#gSet .sw input:checked+i{background:#ffb400}
#gSet .sw input:checked+i:after{transform:translateX(19px)}
#gSet .kb{min-width:84px;padding:7px 12px;border-radius:8px;border:1px solid #3b475b;border-bottom-width:3px;background:#242c3a;color:#fff;font:700 12.5px inherit;font-family:inherit;cursor:pointer;transition:.12s}
#gSet .kb:hover{border-color:#6d7f9c}
#gSet .kb.on{border-color:#ffc83d;color:#ffd25a;background:#3a3015;animation:gSetPulse 1s infinite}
@keyframes gSetPulse{50%{box-shadow:0 0 0 4px rgba(255,200,61,.2)}}
#gSet .np{padding-bottom:12px}
#gSet .npr{display:flex;align-items:center;gap:14px;margin-top:8px}
#gSet .npi{width:64px;height:64px;border-radius:12px;flex:none;display:grid;place-items:center;background:linear-gradient(135deg,#3a2a66,#1d2740);color:#ffd25a;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#gSet .npi img{width:100%;height:100%;object-fit:cover;display:block}
#gSet .npx{display:flex;flex-direction:column;gap:3px;min-width:0}
#gSet .npx b{font-size:15px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gSet .npx span{font-size:12.5px;color:#9fb0c6}
#gSet .st{color:#8c9ab0;font-size:12.5px}
#gSet footer{display:flex;align-items:center;gap:10px;padding:12px 22px 18px;border-top:1px solid rgba(255,255,255,.07);font-size:11.5px;color:#7f8da3}
#gSet footer span{flex:1;display:flex;align-items:center;gap:6px}
#gSet .rs{display:flex;align-items:center;gap:7px;padding:8px 12px;border-radius:9px;border:1px solid rgba(255,255,255,.14);background:none;color:#cfd8e6;font:600 12.5px inherit;font-family:inherit;cursor:pointer}
#gSet .rs:hover{background:rgba(255,255,255,.09)}
#gSet .tag{font-size:10.5px;padding:2px 7px;border-radius:20px;background:rgba(255,200,61,.14);color:#ffd25a;font-weight:700}`;

export class Settings {
  constructor({ game, player, canvas, camera, onChange }) {
    this.game = game; this.player = player; this.canvas = canvas; this.camera = camera; this.isOpen = false; clearInterval(this._npI); this._npKey = null; this.listen = null; this.openedAt = 0; this.tab = 'view';
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'gSet'; document.body.appendChild(this.el);
    this.onChange = onChange || (() => {});
    window.addEventListener('keydown', (e) => {
      if (!this.listen) return;
      e.preventDefault(); e.stopPropagation();
      if (e.key !== 'Escape' && !['Control', 'Alt', 'Meta'].includes(e.key)) {
        const k = e.key.toLowerCase(); for (const a in keymap) if (keymap[a] === k && a !== this.listen) keymap[a] = keymap[this.listen]; keymap[this.listen] = k; save(); this.onChange();
      }
      this.listen = null; this.render();
    }, true);
    this.apply();
  }
  apply() {
    const P = this.player; P.sens = settings.sens; P.invertY = settings.invertY; P.baseFov = settings.fov; P.bobScale = settings.bob; P.keymap = keymap; audio.setVolumes(settings.vol);
    if (this.camera) { P._fov = settings.fov; this.camera.fov = settings.fov; this.camera.updateProjectionMatrix(); }   // live: visible at once behind the panel
  }
  render() {
    const S = settings;
    const range = (id, label, min, max, step, val, fmt) => `<div class="r"><label>${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="--p:${((val - min) / (max - min)) * 100}%"><span class="v" id="${id}v">${fmt(val)}</span></div>`;
    const view = `<div class="card">
        ${range('sSens', 'Sensibilité de la souris', 0.2, 3, 0.05, S.sens, (v) => (+v).toFixed(2) + '×')}
        <div class="r"><label>Inverser l'axe vertical</label><label class="sw"><input type="checkbox" id="sInv" ${S.invertY ? 'checked' : ''}><i></i></label></div></div>
      <div class="card">
        ${range('sFov', 'Champ de vision (FOV)', 50, 100, 1, S.fov, (v) => v + '°')}
        ${range('sBob', 'Intensité du view bobbing', 0, 2, 0.1, S.bob, (v) => (+v).toFixed(1) + '×')}</div>`;
    const pct = (v) => Math.round(v * 100) + '%';
    const audioTab = `<div class="card">
        ${range('aMas', 'Volume général', 0, 1, 0.01, S.vol.master, pct)}
        ${range('aMus', 'Musique', 0, 1, 0.01, S.vol.music, pct)}
        ${range('aSfx', 'Effets sonores', 0, 1, 0.01, S.vol.sfx, pct)}</div>
      <div class="card np"><div class="st" style="margin:10px 0 2px">En cours de lecture</div><div class="npr"><div class="npi" id="npI"></div><div class="npx"><b id="npT"></b><span id="npO"></span></div></div></div>`;
    const keys = `<div class="card">${Object.keys(LABELS).map((a) => `<div class="r"><label>${LABELS[a]}</label><button class="kb ${this.listen === a ? 'on' : ''}" data-a="${a}">${this.listen === a ? 'appuyez…' : nice(keymap[a])}</button></div>`).join('')}
        <div class="r"><label>Objets de l'inventaire</label><span class="st">1 – 9 · molette</span></div></div>
      <div class="st" style="padding:0 4px">Cliquez sur une touche puis appuyez sur la nouvelle. Si elle est déjà utilisée, les deux actions s'échangent.</div>`;
    this.el.innerHTML = `<div class="box">
      <header><div class="ib">${icon('gear', '22px')}</div><h2>Paramètres<small>Appliqués instantanément</small></h2><button class="x" id="sX" title="Fermer (Échap)">${icon('close', '16px')}</button></header>
      <nav><button data-t="view" class="${this.tab === 'view' ? 'on' : ''}">${icon('mouse', '16px')} Souris & vue</button><button data-t="audio" class="${this.tab === 'audio' ? 'on' : ''}">${icon('speaker', '16px')} Audio</button><button data-t="keys" class="${this.tab === 'keys' ? 'on' : ''}">${icon('keyboard', '16px')} Touches</button></nav>
      <div class="body">${this.tab === 'view' ? view : this.tab === 'audio' ? audioTab : keys}</div>
      <footer><span>Fermer : <b class="tag">Échap</b></span><button class="rs" id="sRs">${icon('reset', '14px')} Par défaut</button></footer></div>`;
    const q = (x) => this.el.querySelector(x);
    const bind = (id, key, fmt, min, max) => q('#' + id).addEventListener('input', (e) => { S[key] = +e.target.value; e.target.style.setProperty('--p', ((S[key] - min) / (max - min)) * 100 + '%'); q('#' + id + 'v').textContent = fmt(S[key]); save(); this.apply(); });
    if (this.tab === 'audio') {
      const bv = (id, key, test) => { const el = q('#' + id); el.addEventListener('input', (e) => { S.vol[key] = +e.target.value; e.target.style.setProperty('--p', S.vol[key] * 100 + '%'); q('#' + id + 'v').textContent = pct(S.vol[key]); save(); this.apply(); }); el.addEventListener('change', () => audio.sfx(test, { throttle: 0.15 })); };
      bv('aMas', 'master', 'sword_hit'); bv('aMus', 'music', 'pickup'); bv('aSfx', 'sfx', 'sword_hit');
    } else if (this.tab === 'view') {
      bind('sSens', 'sens', (v) => v.toFixed(2) + '×', 0.2, 3); bind('sFov', 'fov', (v) => v + '°', 50, 100); bind('sBob', 'bob', (v) => v.toFixed(1) + '×', 0, 2);
      q('#sInv').addEventListener('change', (e) => { S.invertY = e.target.checked; save(); this.apply(); });
    } else this.el.querySelectorAll('.kb').forEach((b) => b.addEventListener('click', () => { this.listen = b.dataset.a; this.render(); }));
    this.el.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => { this.tab = b.dataset.t; this.listen = null; this.render(); }));
    q('#sX').addEventListener('click', () => this.close());
    this._np();
    this.el.onclick = (e) => { if (e.target === this.el || e.target.closest('.box') === null) this.close(); };   // click outside the panel = close
    q('#sRs').addEventListener('click', () => { Object.assign(S, DEFAULTS); S.vol = { ...DEFAULTS.vol }; Object.assign(keymap, DEFAULT_KEYS); save(); this.apply(); this.onChange(); this.render(); });
  }
  /** audio tab: image, title and owner of the music that is playing (public/config.json) */
  _np() {
    const I = this.el.querySelector('#npI'); if (!I) return;
    const name = audio.active || audio.cur, info = name ? audio.info(name) : null, key = name + '|' + (info ? info.title + info.owner + info.image : '');
    if (this._npKey === key && I.childNodes.length) return; this._npKey = key;
    const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
    I.innerHTML = ''; if (info && info.image) { const im = new Image(); im.alt = ''; im.onerror = () => { im.remove(); I.innerHTML = icon('speaker', '1.6em'); }; im.src = BASE + String(info.image).replace(/^\//, ''); I.appendChild(im); } else I.innerHTML = icon('speaker', '1.6em');
    this.el.querySelector('#npT').textContent = info && info.title ? info.title : (name ? name : '—'); this.el.querySelector('#npO').textContent = info && info.owner ? info.owner : '';
  }
  open() {
    if (this.isOpen) return; this.isOpen = true; this.openedAt = performance.now(); this.game.paused = true; this.player.keys.clear();
    if (document.exitPointerLock) document.exitPointerLock();
    this.render(); this.el.style.display = 'flex'; this._npI = setInterval(() => this._np(), 400);
  }
  /** true shortly after closing: the pointer-lock change caused by that very Esc press must not reopen the menu */
  get justClosed() { return performance.now() - (this.closedAt || -1e9) < 900; }
  close(byKey = false) {
    if (!this.isOpen) return; this.isOpen = false; this.listen = null; this.game.paused = false; this.el.style.display = 'none'; this.closedAt = performance.now();
    const lock = () => { try { const r = this.canvas.requestPointerLock && this.canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) {} };
    if (byKey) setTimeout(lock, 450); else lock();   // after Esc the browser would immediately release a lock taken in the same key press (menu reopening)
  }
  toggle() { if (this.isOpen) this.close(true); else this.open(); }
}
export function hintHtml() {
  const k = (a) => nice(keymap[a]);
  return `<b>${k('forward')}${k('left')}${k('back')}${k('right')}</b> bouger · <b>${k('run')}</b> courir · <b>${k('jump')}</b> sauter · <b>souris</b> regarder · <b>${k('view')}</b> vue · <b>1-9</b>/molette objet · <b>clic G</b> attaquer · <b>clic D</b> utiliser · <b>${k('inventory')}</b> inventaire · <b>${k('interact')}</b> entrer · <b>${k('names')}</b> noms : <span id="namesState">non</span> · <b>Échap</b> paramètres`;
}
