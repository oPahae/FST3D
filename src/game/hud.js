import { ITEMS, EFFECT_NAMES, EFFECT_COLORS, iconURL } from './items.js';
import { icon } from '../ui/icons.js';
import { TOFI } from '../data/people.js';

const CSS = `
#gHud{position:absolute;inset:0;pointer-events:none;z-index:15;font-family:system-ui,sans-serif;color:#fff}
#gHud.off{display:none}
#gCross{position:absolute;left:50%;top:50%;width:14px;height:14px;transform:translate(-50%,-50%);opacity:.8}
#gCross:before,#gCross:after{content:"";position:absolute;background:#fff;box-shadow:0 0 2px #000}
#gCross:before{left:6px;top:0;width:2px;height:14px}#gCross:after{top:6px;left:0;height:2px;width:14px}
#gBottom{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px}
#gName{height:20px;font-size:14px;font-weight:700;text-shadow:0 1px 3px #000;transition:opacity .4s;white-space:nowrap}
.gBarRow{display:flex;gap:16px}
.gBar{display:flex;align-items:center;gap:8px}
.gBar .ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:16px;box-shadow:0 2px 6px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.4)}
.gBar.hp .ic{background:radial-gradient(circle at 35% 30%,#ff8a8a,#b71c1c)}
.gBar.hg .ic{background:radial-gradient(circle at 35% 30%,#ffd27a,#c76a00)}
.gBar .ic svg{width:17px;height:17px;fill:#fff;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}
.gBar .track{position:relative;width:190px;height:20px;border-radius:11px;background:linear-gradient(#0c0e12,#1a1d24);border:2px solid rgba(255,255,255,.55);box-shadow:0 2px 8px rgba(0,0,0,.6),inset 0 2px 4px rgba(0,0,0,.7);overflow:hidden}
.gBar .fill,.gBar .ghost{position:absolute;left:0;top:0;bottom:0;border-radius:9px;transition:width .25s ease-out}
.gBar .ghost{background:rgba(255,255,255,.75);transition:width .9s ease-in .35s}
.gBar.hp .fill{background:linear-gradient(#ff8f8f,#e53935 45%,#9b1c1c)}
.gBar.hg .fill{background:linear-gradient(#ffd98a,#f59e0b 45%,#b45f00)}
.gBar .track:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1.5px),rgba(0,0,0,.55) calc(10% - 1.5px) 10%);pointer-events:none}
.gBar .track:before{content:"";position:absolute;left:3px;right:3px;top:2px;height:5px;border-radius:4px;background:linear-gradient(rgba(255,255,255,.45),rgba(255,255,255,0));z-index:2;pointer-events:none}
.gBar .tx{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:800;text-shadow:0 1px 3px #000;z-index:3}
#gHot{display:flex;gap:4px;background:rgba(10,12,16,.7);padding:5px;border-radius:9px}
.gSlot{position:relative;width:46px;height:46px;border:2px solid rgba(255,255,255,.25);border-radius:6px;background:rgba(255,255,255,.06);display:grid;place-items:center}
.gSlot.sel{border-color:#ffd25a;background:rgba(255,210,90,.16);box-shadow:0 0 8px rgba(255,210,90,.5)}
.gSlot img{width:34px;height:34px;image-rendering:auto}
.gSlot .n{position:absolute;right:3px;bottom:0;font-size:12px;font-weight:800;text-shadow:0 1px 2px #000}
.gSlot .k{position:absolute;left:3px;top:0;font-size:10px;opacity:.7}
#gDiamonds{position:absolute;left:12px;top:12px;background:rgba(10,12,16,.7);padding:5px 10px;border-radius:8px;font-weight:700}
#gEffects{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:5px;align-items:flex-end}
.gFx{background:rgba(10,12,16,.75);padding:4px 9px;border-radius:7px;font-size:12px;border-left:4px solid #fff;display:flex;gap:8px}
#gBoss{position:absolute;left:50%;top:12px;transform:translateX(-50%);width:min(560px,62vw);text-align:center;display:none}
#gBoss .nm{font-weight:900;font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:#ffe9b0;text-shadow:0 2px 6px #000,0 0 14px rgba(255,80,40,.7)}
#gBoss .nm b{color:#ff5a3c;margin:0 10px}
#gBoss .frame{position:relative;height:20px;margin:4px 0 3px;border-radius:5px;background:#120808;border:2px solid #d9b25a;box-shadow:0 0 0 2px #3a2208,0 4px 14px rgba(0,0,0,.7),inset 0 2px 5px #000;overflow:hidden}
#gBoss .ghost,#gBoss .fillb{position:absolute;left:0;top:0;bottom:0}
#gBoss .ghost{background:#ffe08a;transition:width 1s ease-in .4s}
#gBoss .fillb{background:linear-gradient(#ff7a5c,#d32a1d 50%,#7d0f0a);transition:width .25s ease-out;box-shadow:0 0 12px rgba(255,60,30,.7)}
#gBoss .frame:after{content:"";position:absolute;left:0;right:0;top:0;height:7px;background:linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,0))}
#gBoss .hpn{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:800;text-shadow:0 1px 3px #000;z-index:2}
#gBoss .st{font-size:12px;opacity:.9;display:flex;gap:16px;justify-content:center;text-shadow:0 1px 3px #000}
#gBoss .dist{font-weight:800;color:#ffd25a}
#gMini{position:absolute;right:12px;bottom:12px;width:190px;height:190px;border-radius:50%;border:3px solid rgba(255,255,255,.75);box-shadow:0 2px 10px rgba(0,0,0,.6);background:#222}
#gHurt{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(255,0,0,0) 40%,rgba(200,0,0,.65));opacity:0;transition:opacity .25s}
#gDark{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,.55) 8%,rgba(0,0,0,.97) 60%);opacity:0;transition:opacity 1.2s}
#gMsg{position:absolute;left:50%;top:22%;transform:translateX(-50%);background:rgba(10,12,16,.8);padding:8px 18px;border-radius:9px;font-weight:600;opacity:0;transition:opacity .4s;text-align:center}
#gTrans{position:absolute;inset:0;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity .6s;z-index:40;pointer-events:none;text-align:center}
#gTrans .big{font-size:54px;font-weight:900;letter-spacing:.06em;color:#ffd25a}
#gTrans .sub{font-size:22px;margin-top:10px;opacity:.9}
#gInv{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(18,20,26,.96);border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:18px 22px;display:none;pointer-events:auto;z-index:35;text-align:center}
#gInv h3{margin:0 0 4px;color:#ffd25a}
#gInv .sub{font-size:12px;color:#aab;margin-bottom:12px}
#gInv .row{display:flex;gap:8px;justify-content:center}
#gTrash{margin:14px auto 0;width:62px;height:62px;border:2px dashed #e5484d;border-radius:8px;display:grid;place-items:center;font-size:30px;font-weight:900;color:#e5484d;background:rgba(229,72,77,.1);pointer-events:auto;cursor:pointer}
#gTrash:hover{background:rgba(229,72,77,.3)}
#gInv .gSlot{width:62px;height:62px;cursor:pointer;pointer-events:auto}
#gInv .gSlot img{width:46px;height:46px}
#gHeld{position:fixed;width:40px;height:40px;pointer-events:none;z-index:60;display:none;opacity:.92}
#gHeld img{width:40px;height:40px;image-rendering:auto}
#gMini.gain{animation:gMiniGain 1.4s ease-out}
@keyframes gMiniGain{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
#gGuide{position:absolute;left:50%;top:18px;transform:translateX(-50%);display:none;align-items:center;gap:14px;padding:10px 24px 10px 16px;border-radius:40px;background:rgba(10,14,18,.82);border:2px solid #22c55e;box-shadow:0 4px 22px rgba(0,0,0,.5),0 0 18px rgba(34,197,94,.35);z-index:44;font-family:system-ui,sans-serif}
#gGuide .ar{width:34px;height:34px;color:#22c55e;transition:transform .08s linear}
#gGuide .nm{font-size:13px;font-weight:700;letter-spacing:.1em;color:#9fe9b5;text-transform:uppercase}
#gGuide .ds{font-size:30px;font-weight:900;color:#fff;line-height:1;text-shadow:0 2px 8px rgba(0,0,0,.7);font-variant-numeric:tabular-nums}
#gGuide .ds small{font-size:16px;font-weight:700;margin-left:3px;color:#cfe}
#gDlg{position:absolute;left:50%;bottom:60px;transform:translateX(-50%);width:min(720px,88vw);background:rgba(10,12,16,.9);border:2px solid #ffd25a;border-radius:12px;padding:14px 18px;display:none;pointer-events:auto;z-index:45}
#gDlg .who{color:#ffd25a;font-weight:800;margin-bottom:6px}
#gDlg .tx{font-size:17px;line-height:1.4;min-height:48px}
#gDlg .go{margin-top:8px;font-size:12px;opacity:.7}
#gHud.cine>*:not(#gDlg):not(#gMsg){display:none}
#prompt{bottom:200px!important}
#hint{bottom:4px!important}
`;

export function createGameHud(game) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.createElement('div'); root.id = 'gHud';
  root.innerHTML = `<div id="gCross"></div><div id="gHurt"></div><div id="gDark"></div>
  <div id="gDiamonds">${icon('gem')} <b id="gDia">0</b></div><div id="gEffects"></div>
  <div id="gBoss"><div class="nm"></div><div class="frame"><i class="ghost"></i><i class="fillb"></i><span class="hpn"></span></div><div class="st"><span class="stg"></span><span class="dist"></span></div></div>
  <div id="gMsg"></div>
  <canvas id="gMini" width="190" height="190"></canvas>
  <div id="gBottom"><div id="gName"></div>
    <div class="gBarRow"><div class="gBar hp" id="gHp"><div class="ic"><svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z"/></svg></div><div class="track"><i class="ghost"></i><i class="fill"></i><b class="tx"></b></div></div><div class="gBar hg" id="gHg"><div class="ic">${icon('drumstick')}</div><div class="track"><i class="ghost"></i><i class="fill"></i><b class="tx"></b></div></div></div>
    <div id="gHot"></div></div>
  <div id="gInv"><h3>Inventaire</h3><div class="sub">Glissez les objets pour les déplacer · sur X pour les jeter · R ou Échap pour fermer</div><div class="row" id="gInvRow"></div><div id="gTrash" title="Jeter l'objet">X</div></div>
  <div id="gGuide"><svg class="ar" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 18-8-4-8 4z"/></svg><div><div class="nm">${TOFI.name}</div><div class="ds"><span id="gGd">0</span><small>m</small></div></div></div>
  <div id="gDlg"><div class="who"></div><div class="tx"></div><div class="go"></div></div>`;
  document.body.appendChild(root);
  const trans = document.createElement('div'); trans.id = 'gTrans'; document.body.appendChild(trans);
  const held = document.createElement('div'); held.id = 'gHeld'; document.body.appendChild(held);
  const $ = (s) => root.querySelector(s);
  const bars = { hp: $('#gHp'), hg: $('#gHg') };
  const hot = $('#gHot'), hotEls = [], invEls = [];
  const slotEl = (i, parent, list, numbered) => {
    const d = document.createElement('div'); d.className = 'gSlot'; d.dataset.i = i; d.innerHTML = `${numbered ? `<span class="k">${i + 1}</span>` : ''}<img style="display:none"><span class="n"></span>`; parent.appendChild(d); list.push(d); return d;
  };
  for (let i = 0; i < 9; i++) { slotEl(i, hot, hotEls, true); slotEl(i, $('#gInvRow'), invEls, true); }
  let nameT = 0, msgT = 0;

  const setBar = (el, v) => { const f = Math.max(0, Math.min(1, v / 10)) * 100 + '%'; el.querySelector('.fill').style.width = f; el.querySelector('.ghost').style.width = f; el.querySelector('.tx').textContent = Math.ceil(v) + ' / 10'; };
  const paintSlot = (el, s, sel, extra) => {
    el.classList.toggle('sel', !!sel);
    const img = el.querySelector('img'), n = el.querySelector('.n');
    if (!s) { img.style.display = 'none'; n.textContent = ''; return; }
    img.style.display = ''; const u = iconURL(s.id); if (img.dataset.id !== s.id) { img.src = u; img.dataset.id = s.id; }
    n.textContent = extra || (s.n > 1 ? s.n : '');
  };
  const hud = {
    root, trans,
    setVisible(v) { root.classList.toggle('off', !v); },
    msg(t, ms = 2500) { const m = $('#gMsg'); m.textContent = t; m.style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => (m.style.opacity = 0), ms); },
    showName(inv) {
      const s = inv.current, el = $('#gName'); if (!s) { el.textContent = ''; return; }
      const it = ITEMS[s.id], d = it.dmg ? ` — Damage ${it.dmg}` : '';
      el.textContent = it.name + d; el.style.opacity = 1; clearTimeout(nameT); nameT = setTimeout(() => (el.style.opacity = 0), 3000);
    },
    hurtFlash() { const h = $('#gHurt'); h.style.opacity = 1; setTimeout(() => (h.style.opacity = 0), 160); },
    dark(on) { $('#gDark').style.opacity = on ? 1 : 0; },
    boss(e, stage, total, dist) {
      const b = $('#gBoss'); if (!e) { b.style.display = 'none'; return; }
      b.style.display = 'block'; b.querySelector('.nm').innerHTML = `<b>${icon('skull')}</b>${e.name}<b>${icon('skull')}</b>`;
      const f = Math.max(0, e.hp / e.max * 100) + '%'; b.querySelector('.fillb').style.width = f; b.querySelector('.ghost').style.width = f;
      b.querySelector('.hpn').textContent = `${Math.ceil(e.hp)} / ${e.max}`; b.querySelector('.stg').textContent = `Stage ${stage + 1}/${total}`;
      b.querySelector('.dist').innerHTML = `${icon('ruler')} ${Math.round(dist)} m`;
    },
    stat(g) {
      setBar(bars.hp, g.health); setBar(bars.hg, g.hunger); $('#gDia').textContent = g.diamonds;
      g.inv.slots.forEach((s, i) => { const extra = s && g.slotExtra(s); paintSlot(hotEls[i], s, i === g.inv.sel, extra); paintSlot(invEls[i], s, false, extra); });
      const fx = Object.entries(g.fx).filter(([, t]) => t > 0).map(([k, t]) => `<div class="gFx" style="border-color:${EFFECT_COLORS[k]}"><b>${EFFECT_NAMES[k]}</b><span>0:${String(Math.ceil(t)).padStart(2, '0')}</span></div>`).join('');
      const ef = $('#gEffects'); if (ef.dataset.h !== fx) { ef.innerHTML = fx; ef.dataset.h = fx; }
    },
    mini: $('#gMini'),
    guide(on, dist, ang) { const g = $('#gGuide'); g.style.display = on ? 'flex' : 'none'; if (!on) return; $('#gGd').textContent = Math.round(dist); g.querySelector('.ar').style.transform = `rotate(${ang}rad)`; },
    invPanel: $('#gInv'), invEls, held,
    dialog(who, text, go) { const d = $('#gDlg'); if (!who) { d.style.display = 'none'; return; } d.style.display = 'block'; d.querySelector('.who').textContent = who; d.querySelector('.tx').textContent = text; d.querySelector('.go').textContent = go || ''; },
    transition(big, sub, on) { trans.innerHTML = `<div class="big">${big}</div><div class="sub">${sub || ''}</div>`; trans.style.opacity = on ? 1 : 0; },
  };
  return hud;
}
