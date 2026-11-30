import { icon } from './icons.js';
import { audio, ALL_MUSIC } from '../game/audio.js';
import { openFeedback } from './feedback.js';

const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
const CSS = `
#lobby{position:fixed;inset:0;z-index:200;overflow:hidden;background:#0a0814;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transition:opacity .7s ease,transform .7s ease}
#lobby.out{opacity:0;transform:scale(1.04);pointer-events:none}
#lobby .bg{position:absolute;inset:-2%;background:radial-gradient(ellipse at 50% 40%,#2a1d4a 0%,#0e0a1c 70%) center/cover;opacity:0;transition:opacity 1.2s ease;animation:lbZoom 45s ease-in-out infinite alternate}
#lobby .bg.img{background-image:var(--img)}
#lobby.shown .bg{opacity:1}
@keyframes lbZoom{from{transform:scale(1) translate(0,0)}to{transform:scale(1.07) translate(-.8%,-.6%)}}
#lobby .shade{position:absolute;inset:0;opacity:0;transition:opacity 1.2s;background:linear-gradient(180deg,rgba(14,8,32,.62) 0%,rgba(14,8,32,0) 30%,rgba(14,8,32,0) 58%,rgba(10,6,24,.82) 100%),radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(8,4,20,.5) 100%)}
#lobby.shown .shade{opacity:1}
#lobby .spark{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1.5s;background:radial-gradient(circle at 12% 8%,rgba(255,196,90,.35),transparent 22%),radial-gradient(circle at 88% 14%,rgba(176,90,255,.28),transparent 30%);animation:lbPulse 6s ease-in-out infinite alternate}
#lobby.shown .spark{opacity:1}
@keyframes lbPulse{from{opacity:.55}to{opacity:1}}

/* loading */
#lobby .load{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;transition:opacity .6s,transform .6s}
#lobby .enter{display:none;margin-top:6px;padding:16px 38px;border-radius:16px;border:2px solid rgba(255,224,130,.95);background:linear-gradient(180deg,#ffd75e,#ff9f0f);color:#2a1800;font:inherit;font-size:20px;font-weight:900;letter-spacing:.05em;cursor:pointer;box-shadow:0 10px 34px rgba(255,160,20,.5),inset 0 1px 0 rgba(255,255,255,.6);animation:lbPulse2 1.4s ease-in-out infinite alternate}
@keyframes lbPulse2{from{transform:scale(1)}to{transform:scale(1.05)}}
#lobby .enter:hover{filter:brightness(1.08)}
#lobby.loaded .bar,#lobby.loaded .load .st{display:none}
#lobby.loaded .enter{display:block}
#lobby.shown .load{opacity:0;transform:translateY(-12px);pointer-events:none}
#lobby .load .lg{font-weight:900;font-size:clamp(34px,6vw,64px);letter-spacing:.06em;line-height:1;background:linear-gradient(180deg,#fff 10%,#ffe08a 55%,#ff9d1a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
#lobby .load .lg small{display:block;margin-top:8px;font-size:.3em;letter-spacing:.5em;background:linear-gradient(180deg,#d9b6ff,#9b5cff);-webkit-background-clip:text;background-clip:text;color:transparent}
#lobby .bar{width:min(440px,78vw);height:10px;border-radius:10px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
#lobby .bar i{display:block;height:100%;width:0;border-radius:10px;background:linear-gradient(90deg,#ff9d1a,#ffd75e,#b57bff);background-size:200% 100%;animation:lbFlow 1.6s linear infinite;transition:width .25s ease-out}
@keyframes lbFlow{to{background-position:-200% 0}}
#lobby .load .st{display:flex;justify-content:space-between;width:min(440px,78vw);font-size:12px;letter-spacing:.06em;color:#b8aed0}
#lobby .load .st b{color:#fff;font-variant-numeric:tabular-nums}

/* content */
#lobby .wrap{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:clamp(18px,4vh,44px) 24px clamp(48px,9vh,84px);text-align:center;pointer-events:none}
#lobby .wrap>*{opacity:0;transform:translateY(16px);transition:opacity .9s,transform .9s}
#lobby.shown .wrap>*{opacity:1;transform:none;pointer-events:auto}
#lobby.shown .wrap>.top{transition-delay:.25s}#lobby.shown .wrap>.menu{transition-delay:.7s}
#lobby .eyebrow{font-size:clamp(10px,1.2vw,13px);letter-spacing:.32em;text-transform:uppercase;color:#ffeccb;text-shadow:0 2px 10px rgba(30,10,50,.9);display:flex;align-items:center;justify-content:center;gap:12px}
#lobby .eyebrow:before,#lobby .eyebrow:after{content:"";width:46px;height:1px;background:linear-gradient(90deg,transparent,rgba(255,236,203,.8))}
#lobby .eyebrow:after{transform:scaleX(-1)}
#lobby h1{margin:10px 0 0;font-weight:900;font-size:clamp(46px,9vw,112px);line-height:.92;letter-spacing:.03em;text-transform:uppercase;background:linear-gradient(180deg,#fff 8%,#ffe08a 46%,#ff9d1a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 rgba(90,30,0,.6)) drop-shadow(0 10px 28px rgba(120,40,200,.5))}
#lobby h1 span{display:block;font-size:.32em;letter-spacing:.52em;margin-top:.4em;margin-right:-.52em;background:linear-gradient(180deg,#e3c7ff,#a35cff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 12px rgba(150,70,255,.7))}
#lobby .menu{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
#lobby .row{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;width:100%}
#lobby .btn{position:relative;display:flex;align-items:center;gap:14px;width:min(320px,88vw);padding:0 18px;height:64px;border-radius:16px;border:1px solid rgba(255,255,255,.28);background:rgba(24,14,46,.62);backdrop-filter:blur(10px);color:#fff;font:inherit;font-size:18px;font-weight:800;letter-spacing:.04em;text-align:left;cursor:pointer;transition:transform .18s,box-shadow .18s,background .18s,border-color .18s}
#lobby .btn .ic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none;font-size:20px}
#lobby .btn .tx{flex:1;display:flex;flex-direction:column;gap:2px}
#lobby .btn .tx small{font-size:12px;font-weight:500;letter-spacing:.02em;opacity:.8}
#lobby .btn.primary{border-color:rgba(255,224,130,.95);background:linear-gradient(180deg,#ffd75e,#ff9f0f);color:#2a1800;box-shadow:0 8px 30px rgba(255,160,20,.45),inset 0 1px 0 rgba(255,255,255,.6)}
#lobby .btn.primary .ic{background:rgba(42,24,0,.16)}
#lobby .btn.primary:hover:not(:disabled){transform:translateY(-3px) scale(1.03);box-shadow:0 14px 40px rgba(255,160,20,.65),inset 0 1px 0 rgba(255,255,255,.7)}
#lobby .btn.primary:active:not(:disabled){transform:translateY(0) scale(.99)}
#lobby .btn.locked{cursor:not-allowed;color:#cfc6e2;background:rgba(18,10,36,.66);border-style:dashed}
#lobby .btn.locked .ic{background:rgba(255,255,255,.07)}
#lobby .btn .soon{font-size:10px;font-weight:800;letter-spacing:.14em;padding:5px 9px;border-radius:20px;background:rgba(255,200,61,.16);color:#ffd25a;border:1px solid rgba(255,200,61,.4)}
#lobby .note{display:flex;align-items:center;gap:8px;justify-content:center;font-size:12px;color:#d8cdee;text-shadow:0 1px 8px rgba(0,0,0,.8);min-height:18px;transition:color .2s}
#lobby .note.hit{color:#ffd25a}
#lobby .fb{display:inline-flex;align-items:center;gap:10px;margin-top:4px;padding:11px 22px;border-radius:14px;border:2px solid rgba(255,214,102,.9);background:rgba(24,14,46,.72);backdrop-filter:blur(10px);color:#ffe08a;font:inherit;font-size:15px;font-weight:800;letter-spacing:.05em;cursor:pointer;transition:transform .18s,background .18s,box-shadow .18s}
#lobby .fb:hover{transform:translateY(-2px);background:rgba(255,214,102,.18);box-shadow:0 8px 26px rgba(255,160,20,.3)}
#lobby .shake{animation:lbShake .4s}
@keyframes lbShake{20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
#lobby .foot{position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:space-between;align-items:center;padding:0 26px;font-size:12px;color:#d6cce8;text-shadow:0 1px 8px rgba(0,0,0,.9);pointer-events:none;opacity:0;transition:opacity 1s .9s}
#lobby.shown .foot{opacity:1}
#lobby .keys b{color:#fff;font-weight:700}
@media (max-height:640px){#lobby .btn{height:54px}}
@media (max-width:700px){#lobby .foot .keys{display:none}}`;

/** Fetches `url` and reports progress (0..1); resolves with a blob URL (or null on failure) */
async function fetchWithProgress(url, onP) {
  try {
    const r = await fetch(url); if (!r.ok) throw new Error(r.status);
    const total = +r.headers.get('content-length') || 0;
    if (!r.body || !total) { const b = await r.blob(); onP(1); return URL.createObjectURL(b); }
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onP(Math.min(1, got / total)); }
    onP(1); return URL.createObjectURL(new Blob(parts));
  } catch (_) { onP(1); return null; }
}

/** Home screen: a loading bar (image + music + world), then the page appears. "Single player" starts the prologue, "Multi player" is locked. */
export function createLobby() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'lobby';
  el.innerHTML = `<div class="bg"></div><div class="shade"></div><div class="spark"></div>
    <div class="load"><div class="lg">FST<small>ZOMBIE VIRUS</small></div><div class="bar"><i id="lbBar"></i></div><div class="st"><span id="lbWhat">Chargement…</span><b id="lbPct">0%</b></div><button class="enter" id="lbEnter">Entrer dans le jeu</button></div>
    <div class="wrap">
      <div class="top"><div class="eyebrow">Faculté des Sciences et Techniques · Settat</div><h1>FST<span>Zombie Virus</span></h1></div>
      <div class="menu">
        <div class="row">
          <button class="btn primary" id="lbSingle" disabled><span class="ic">${icon('play', '1em')}</span><span class="tx"><span>Single player</span><small>Sauve la faculté</small></span></button>
          <button class="btn locked" id="lbMulti" aria-disabled="true"><span class="ic">${icon('lock', '1.1em')}</span><span class="tx"><span>Multi player</span><small>Jouer avec des amis</small></span><span class="soon">BIENTÔT</span></button>
        </div>
        <div class="note" id="lbNote">${icon('lock', '1.1em')}<span>Le mode multijoueur sera disponible bientôt.</span></div>
        <button class="fb" id="lbFb">${icon('mail', '1.2em')}<span>Donner mon avis (Feedback)</span></button>
      </div>
    </div>
    <div class="foot"><span class="keys"><b>ZQSD</b> bouger · <b>Maj</b> courir · <b>K</b> interagir · <b>Échap</b> paramètres</span></div>`;
  document.body.appendChild(el);

  // ---- loading: weighted progress of the image, the lobby music and the world build ----
  const W = { img: 0.4, mus: 0.2, world: 0.4 }, P = { img: 0, mus: 0, world: 0 };
  const bar = el.querySelector('#lbBar'), pct = el.querySelector('#lbPct'), what = el.querySelector('#lbWhat');
  const LABEL = { img: 'Chargement de l\'image…', mus: 'Chargement de la musique…', world: 'Construction du campus…' };
  let loaded = false, shown = false, ready = false, onPlay = null, done = false, shownSince = 0;
  const total = () => P.img * W.img + P.mus * W.mus + P.world * W.world;
  const update = () => {
    const t = total(); bar.style.width = `${Math.round(t * 100)}%`; pct.textContent = `${Math.round(t * 100)}%`;
    const open = Object.keys(P).find((k) => P[k] < 1); if (open) what.textContent = LABEL[open];
    if (!loaded && t >= 0.999) { loaded = true; what.textContent = 'Prêt'; setTimeout(() => el.classList.add('loaded'), 300); }
  };
  const set = (k, v) => { P[k] = Math.max(P[k], Math.min(1, v)); update(); };
  const single = el.querySelector('#lbSingle');

  fetchWithProgress(`${BASE}home.png`, (f) => set('img', f)).then((u) => {
    if (u) { const im = new Image(); im.onload = () => { const bg = el.querySelector('.bg'); bg.style.setProperty('--img', `url("${u}")`); bg.classList.add('img'); }; im.src = u; }
  });
  audio.music('lobby');
  { // music: follow the buffering of the lobby track, done when playable or missing
    const t = audio._track('lobby'), t0 = performance.now();
    const iv = setInterval(() => {
      let f = 0; const e = t.el;
      if (e && e.duration > 0 && e.buffered && e.buffered.length) f = e.buffered.end(e.buffered.length - 1) / e.duration;
      if (t.state !== 'loading' || performance.now() - t0 > 20000) { set('mus', 1); clearInterval(iv); audio.preload(ALL_MUSIC); } else set('mus', Math.min(0.95, f));
    }, 80);
  }

  const multi = el.querySelector('#lbMulti'), note = el.querySelector('#lbNote');
  multi.addEventListener('click', () => { multi.classList.remove('shake'); void multi.offsetWidth; multi.classList.add('shake'); note.classList.add('hit'); setTimeout(() => note.classList.remove('hit'), 1400); });
  const go = () => { if (!ready || !shown || done) return; done = true; el.classList.add('out'); setTimeout(() => el.remove(), 800); onPlay && onPlay(); };
  const enter = el.querySelector('#lbEnter');
  const reveal = () => {   // the click is the user gesture that lets the browser play the music: reveal the home page and start it
    if (shown) return; shown = true; audio.unlock(); audio.music('lobby'); el.classList.add('shown'); single.disabled = !ready;
  };
  enter.addEventListener('click', reveal);
  window.addEventListener('keydown', (e) => { if (loaded && !shown && e.key === 'Enter') reveal(); });
  single.addEventListener('click', go);
  el.querySelector('#lbFb').addEventListener('click', openFeedback);
  window.addEventListener('keydown', (e) => { if (!done && ready && shown && e.key === 'Enter' && !document.getElementById('fbModal') && !/^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) go(); });
  return {
    /** progress (0..1) of the world build */
    progress(f) { set('world', f); },
    /** the world is built: the page appears once everything is loaded; cb is called when the player starts */
    ready(cb) { onPlay = cb; ready = true; set('world', 1); if (shown) single.disabled = false; },
  };
}
