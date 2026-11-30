import * as THREE from 'three';
import { icon } from '../ui/icons.js';

const hint = (html) => {
  let el = document.getElementById('modeHint');
  if (!el) { el = document.createElement('div'); el.id = 'modeHint'; document.body.appendChild(el); }
  el.innerHTML = html; el.style.display = html ? '' : 'none';
};
function style() {
  if (document.getElementById('scr-style')) return;
  const s = document.createElement('style'); s.id = 'scr-style';
  s.textContent = `#scrBar{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);width:min(620px,90vw);z-index:25;display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:16px;background:rgba(12,15,20,.86);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);box-shadow:0 8px 30px rgba(0,0,0,.5);color:#e6ebf1;font:13px system-ui,sans-serif}
  #scrBar button{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;border:1px solid #3a4658;background:#1a212c;color:#e6ebf1;cursor:pointer;font-size:17px;flex:none}
  #scrBar button:hover:not(:disabled){background:#2a3547}#scrBar button:disabled{opacity:.35;cursor:default}
  #scrBar .mid{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}
  #scrBar .nm{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#9fb3c8}#scrBar .nm b{color:#ffd25a;font-weight:700}#scrBar .nm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #scrBar input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:6px;outline:0;cursor:pointer;background:linear-gradient(90deg,#ffc83d var(--p,0%),rgba(255,255,255,.16) var(--p,0%))}
  #scrBar input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;border:3px solid #ffb400}
  #scrBar input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid #ffb400}
  #scrBar .light{width:auto;padding:0 12px;gap:7px;font:600 12px system-ui;display:flex;align-items:center}
  #scrBar .empty{flex:1;padding:4px 6px;line-height:1.5;color:#9fb3c8}`;
  document.head.appendChild(s);
}

/** Smart screen of D04: K starts it; a slider (buttons, range, arrows) slides through public/ecran/* on the 3D screen. */
export function createScreenMode(mgr, it, scr) {
  style();
  const { mesh, x, y, z, w, h } = scr;
  const origMat = mesh.material, base = import.meta.env.BASE_URL;
  const bar = document.createElement('div'); bar.id = 'scrBar'; document.body.appendChild(bar);
  const lights = []; it.group.traverse((o) => { if (o.isLight) lights.push([o, o.intensity]); });
  const em = ['lamp', 'lampWarm', 'daylight', 'screenWhite'].map((n) => mgr.mats && mgr.mats[n]).filter(Boolean).map((m) => [m, m.emissiveIntensity]);
  const hemi0 = mgr.hemi.intensity, env0 = mgr.scene.environmentIntensity;
  let list = [], imgs = [], idx = 0, dark = false, tex = null, anim = null, raf = 0;
  const CW = 1920, CH = Math.round(1920 * h / w), cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('2d');
  const setDark = (d) => {
    dark = d; const f = d ? 0.04 : 1;
    for (const [l, i] of lights) l.intensity = i * f;
    for (const [m, i] of em) m.emissiveIntensity = i * (d ? 0.05 : 1);
    mgr.hemi.intensity = hemi0 * (d ? 0.05 : 1); mgr.scene.environmentIntensity = env0 * (d ? 0.03 : 1);
    const b = bar.querySelector('.light'); if (b) b.innerHTML = (d ? icon('moon') : icon('bulb')) + (d ? ' Éteinte' : ' Allumée');
  };
  // picture drawn "contain" (whole image visible) on a black canvas; ox = horizontal offset in canvas widths (for the slide)
  const draw = (img, ox) => {
    if (!img || !img.naturalWidth) return;
    const a = img.naturalWidth / img.naturalHeight, ca = CW / CH; let dw = CW, dh = CH; if (a > ca) dh = CW / a; else dw = CH * a;
    g.drawImage(img, ox * CW + (CW - dw) / 2, (CH - dh) / 2, dw, dh);
  };
  const paint = (t) => {   // t: slide progress 0..1 (from -> to)
    g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH);
    if (anim) { const e = 1 - Math.pow(1 - t, 3), d = anim.dir; draw(imgs[anim.from], -d * e); draw(imgs[anim.to], d * (1 - e)); } else draw(imgs[idx], 0);
    if (tex) tex.needsUpdate = true;
  };
  const ensureTex = () => {
    if (tex) return; tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    mesh.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });   // shown exactly as the file, no lighting / tone mapping
  };
  const load = (i) => new Promise((res) => {
    if (imgs[i]) { res(imgs[i]); return; }
    const im = new Image(); im.onload = () => { imgs[i] = im; res(im); }; im.onerror = () => res(null); im.src = base + 'ecran/' + encodeURIComponent(list[i]);
  });
  const ui = () => {
    if (!list.length) { bar.innerHTML = '<div class="empty">Aucune image trouvée.<br>Placez vos images dans <b>public/ecran</b> puis relancez <b>npm run dev</b> (ou <b>npm run build</b>).</div>'; return; }
    bar.innerHTML = `<button id="scrP" title="Précédente (←)">${icon('arrowRight', '18px').replace('<svg', '<svg style="transform:scaleX(-1)"')}</button>
      <div class="mid"><div class="nm"><span>${list[idx].replace(/\.[^.]+$/, '')}</span><b>${idx + 1} / ${list.length}</b></div><input type="range" id="scrR" min="0" max="${Math.max(0, list.length - 1)}" step="1" value="${idx}" style="--p:${list.length > 1 ? (idx / (list.length - 1)) * 100 : 0}%"></div>
      <button id="scrN" title="Suivante (→)">${icon('arrowRight', '18px')}</button><button class="light" id="scrL" title="Lumière (L)"></button>`;
    bar.querySelector('#scrP').onclick = () => go(idx - 1); bar.querySelector('#scrN').onclick = () => go(idx + 1);
    bar.querySelector('#scrR').oninput = (e) => go(+e.target.value); bar.querySelector('#scrL').onclick = () => setDark(!dark);
    bar.querySelector('#scrP').disabled = idx <= 0; bar.querySelector('#scrN').disabled = idx >= list.length - 1; setDark(dark);
  };
  const go = async (i) => {
    if (!list.length) return; i = Math.max(0, Math.min(list.length - 1, i)); if (i === idx && imgs[idx] && tex) return;
    const from = idx, im = await load(i); if (!im) return;
    ensureTex(); const dir = i >= from ? 1 : -1; idx = i; ui();
    if (!imgs[from] || from === i) { anim = null; paint(1); return; }
    anim = { from, to: i, dir }; const t0 = performance.now(), dur = 520; cancelAnimationFrame(raf);
    const step = () => { const t = Math.min(1, (performance.now() - t0) / dur); paint(t); if (t < 1) raf = requestAnimationFrame(step); else { anim = null; paint(1); } };
    step();
  };
  fetch(base + 'ecran/index.json', { cache: 'no-store' }).then((r) => r.json()).then((l) => { list = Array.isArray(l) ? l : []; ui(); if (list.length) go(0); }).catch(() => { list = []; ui(); });
  ui();
  hint('<b>← →</b> faire glisser · <b>L</b> lumière · <b>Échap</b> quitter');

  function end() {
    cancelAnimationFrame(raf);
    if (tex) tex.dispose();
    if (mesh.material !== origMat) mesh.material.dispose();
    mesh.material = origMat; mesh.scale.set(1, 1, 1); setDark(false);
    bar.remove(); hint(''); mgr.endMode();
  }
  return {
    cam: { pos: new THREE.Vector3(x + 0.55, y - 0.05, z + 2.7), target: new THREE.Vector3(x + 0.55, y - 0.05, 0), fov: 48 },
    update() {},
    onKey(e) {
      if (e.type !== 'keydown') return true;
      e.preventDefault();
      const k = e.key;
      if (k === 'Escape') end();
      else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'd' || k === 'D') go(idx + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'q' || k === 'Q') go(idx - 1);
      else if (k === 'l' || k === 'L') setDark(!dark);
      return true;
    },
  };
}
