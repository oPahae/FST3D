import { icon } from './icons.js';
import { sendFinish, esc } from '../net/mail.js';
import { audio } from '../game/audio.js';

const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
/** Names shown in the credits: edit here. */
export const CREDITS = {
  title: 'FST Zombie Virus',
  author: 'LAMRISSI Bahaa-eddine',
  sections: [
    ['Conception & développement', ['LAMRISSI Bahaa-eddine']],
    ['Le monde', ['Faculté des Sciences et Techniques de Settat', 'Modélisation 3D du campus et des intérieurs']],
    ['Les professeurs', ['Tal7a', 'Polfan', 'Po3iyad', 'Shipani', '3apod', '9ash9ashi', 'L7arti', 'Pnmkhlof', 'Nasserdine']],
    ['Les personnages', ['Tofi9 — le seul professeur épargné', 'Le Doyen — Abdelmajid FARCHI', 'Toi — le héros de la FST']],
    ['Technologies', ['Three.js r170 — rendu 3D WebGL', 'Vite 5 — build et serveur de développement', 'JavaScript (modules ES)', 'Web Audio API — effets sonores', 'HTMLAudioElement — musiques en boucle', 'Canvas 2D — minimap et icônes des objets', 'SVG — icônes de l\'interface', 'HTML / CSS — menus, HUD et écrans', 'Playwright — tests automatisés']],
    ['Remerciements', ['À toute la FST', 'Et à toi, merci d\'avoir joué']],
  ],
};

const CSS = `
#gEnd{position:fixed;inset:0;z-index:150;display:flex;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#07050f;opacity:0;transition:opacity 1.2s}
#gEnd.on{opacity:1}
#gEnd .bg{position:absolute;inset:0;background:var(--img) center/cover,#0b0818;filter:blur(7px) brightness(.38) saturate(1.15);transform:scale(1.06)}
#gEnd .shade{position:absolute;inset:0;background:radial-gradient(ellipse at 30% 50%,rgba(60,30,100,.25),rgba(5,3,14,.78))}
#gEnd .left{overflow:auto;scrollbar-width:none;position:relative;flex:1.1;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:28px 36px;text-align:center;gap:18px;min-width:0}
#gEnd h1{margin:0;font-weight:900;font-size:clamp(46px,8vw,104px);letter-spacing:.06em;line-height:1;background:linear-gradient(180deg,#fff 8%,#ffe08a 48%,#ff9d1a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 rgba(90,30,0,.55)) drop-shadow(0 8px 26px rgba(150,70,255,.45))}
#gEnd .sub{font-size:clamp(13px,1.6vw,18px);color:#e6dcf5;letter-spacing:.04em}
#gEnd .rank{display:flex;flex-direction:column;align-items:center;gap:6px}
#gEnd .stars{display:flex;gap:6px}
#gEnd .stars svg{width:clamp(30px,4vw,46px);height:clamp(30px,4vw,46px);opacity:0;transform:scale(.3) rotate(-30deg);animation:endStar .5s forwards}
#gEnd .stars svg.off{filter:grayscale(1) brightness(.5)}
@keyframes endStar{to{opacity:1;transform:none}}
#gEnd .rname{font-weight:800;font-size:clamp(16px,2vw,22px);color:#ffd25a;letter-spacing:.08em;text-transform:uppercase}
#gEnd .pn{width:min(430px,100%);display:flex;flex-direction:column;gap:8px;align-items:stretch;opacity:0;animation:endUp .6s .8s forwards}
#gEnd .pn label{font-size:11px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#ffd25a}
#gEnd .pn .in{display:flex;gap:8px}
#gEnd .pn input{flex:1;min-width:0;height:52px;padding:0 16px;border-radius:12px;border:3px solid #ffd25a;background:rgba(8,5,20,.82);color:#fff;font:inherit;font-size:19px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;text-align:center;outline:0;caret-color:#ffd25a;box-shadow:0 0 0 4px rgba(255,210,90,.15),inset 0 3px 0 rgba(0,0,0,.45),0 0 26px rgba(255,170,30,.25);transition:box-shadow .15s}
#gEnd .pn input::placeholder{color:#7d6fa3;letter-spacing:.05em;font-weight:600;text-transform:none}
#gEnd .pn input:focus{box-shadow:0 0 0 5px rgba(255,210,90,.32),inset 0 3px 0 rgba(0,0,0,.45),0 0 34px rgba(255,170,30,.5)}
#gEnd .pn input.bad{border-color:#ff5a5a}
#gEnd .pn button{height:52px;padding:0 22px}
#gEnd .pn .msg{min-height:18px;font-size:13px;color:#ff8a8a}
#gEnd .pn.done .msg{color:#8dffb0;font-size:15px;font-weight:700}
#gEnd .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:min(520px,100%)}
#gEnd .st{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;background:rgba(22,14,44,.66);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px);text-align:left;opacity:0;transform:translateY(12px);animation:endUp .6s forwards}
#gEnd .st .ic{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:rgba(255,210,90,.14);color:#ffd25a;flex:none;font-size:20px}
#gEnd .st b{display:block;font-size:clamp(18px,2.2vw,24px);font-variant-numeric:tabular-nums;line-height:1.1}
#gEnd .st span{font-size:12px;color:#c9bde0;letter-spacing:.04em}
@keyframes endUp{to{opacity:1;transform:none}}
#gEnd .btns{display:flex;gap:12px;margin-top:4px}
#gEnd button{padding:13px 26px;border-radius:12px;border:0;font:inherit;font-size:16px;font-weight:800;letter-spacing:.04em;cursor:pointer;background:linear-gradient(180deg,#ffd75e,#ff9f0f);color:#2a1800;box-shadow:0 8px 26px rgba(255,160,20,.4);transition:transform .15s}
#gEnd button:hover{transform:translateY(-2px) scale(1.03)}
#gEnd .left::-webkit-scrollbar,#gEnd::-webkit-scrollbar{display:none}
#gEnd{scrollbar-width:none}
#gEnd .right{position:relative;flex:.9;overflow:hidden;min-width:0;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 14%,#000 86%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 14%,#000 86%,transparent 100%)}
#gEnd .roll{position:absolute;left:0;right:0;top:100%;text-align:center;padding:0 24px;animation:endRoll 60s linear 1.2s forwards}
@keyframes endRoll{to{transform:translateY(calc(-100% - 100vh))}}
#gEnd .roll h2{margin:60px 0 14px;font-size:13px;letter-spacing:.4em;text-transform:uppercase;color:#ffd25a;font-weight:800}
#gEnd .roll p{margin:7px 0;font-size:clamp(15px,1.8vw,21px);color:#f3ecff}
#gEnd .roll .big{font-size:clamp(34px,5vw,58px);font-weight:900;margin-top:10vh;background:linear-gradient(180deg,#fff,#ffd25a);-webkit-background-clip:text;background-clip:text;color:transparent}
@media (max-height:760px){#gEnd h1{font-size:clamp(38px,6vw,70px)}#gEnd .left{gap:12px;padding:16px 30px}#gEnd .st{padding:8px 14px}}
@media (max-width:820px){#gEnd{flex-direction:column;overflow:auto}#gEnd .right{min-height:46vh;flex:none}#gEnd .left{flex:none}}`;

const STAR = (on) => `<svg viewBox="0 0 24 24" class="${on ? '' : 'off'}"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#ffc928" stroke="#a86a00" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

export function formatTime(s) {
  s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60, p = (n) => String(n).padStart(2, '0');
  return h ? `${h} h ${p(m)} min ${p(r)} s` : `${m} min ${p(r)} s`;
}

/** Rating out of 5 stars from the time taken and the number of deaths. */
export function rate(timeS, deaths) {
  const min = timeS / 60;
  const pt = min <= 40 ? 0 : min <= 70 ? 1 : min <= 110 ? 2 : 3;
  const pd = deaths === 0 ? 0 : deaths <= 2 ? 1 : deaths <= 5 ? 2 : deaths <= 9 ? 3 : 4;
  const stars = Math.max(1, 5 - Math.min(4, pt + pd));
  return { stars, name: ['', 'Rescapé', 'Survivant', 'Brave étudiant', 'Héros de la FST', 'Légende de la FST'][stars] };
}

/** Credits sections + a "Musiques" section built from public/config.json (title and owner of each track), placed after the technologies */
function creditSections() {
  const list = Object.values((audio.config && audio.config.music) || {}).filter((m) => m && m.title && m.owner).map((m) => `${esc(m.title)} — ${esc(m.owner)}`);
  const out = CREDITS.sections.map(([h, l]) => [h, l.map(esc)]);
  if (list.length) { const i = out.findIndex(([h]) => h === 'Technologies'); out.splice(i < 0 ? out.length : i + 1, 0, ['Musiques', list]); }
  return out;
}

/** "The End": rating, statistics and rolling credits. */
export function showEnd({ time, deaths, monsters, bosses, diamonds, onReplay }) {
  if (!document.getElementById('gEndCss')) { const st = document.createElement('style'); st.id = 'gEndCss'; st.textContent = CSS; document.head.appendChild(st); }
  const r = rate(time, deaths);
  const el = document.createElement('div'); el.id = 'gEnd';
  el.style.setProperty('--img', `url("${BASE}home.png")`);
  const stat = (ic, v, l, i) => `<div class="st" style="animation-delay:${0.9 + i * 0.12}s"><div class="ic">${ic}</div><div><b>${v}</b><span>${l}</span></div></div>`;
  el.innerHTML = `<div class="bg"></div><div class="shade"></div>
    <div class="left">
      <h1>THE END</h1><div class="sub">La FST est sauvée. Merci d'avoir joué !</div>
      <div class="rank"><div class="stars">${[1, 2, 3, 4, 5].map((i) => STAR(i <= r.stars).replace('<svg', `<svg style="animation-delay:${0.5 + i * 0.18}s"`)).join('')}</div><div class="rname">${r.name}</div></div>
      <form class="pn" id="gEndPn" autocomplete="off"><label for="gEndName">Nom du joueur</label><div class="in"><input id="gEndName" maxlength="32" placeholder="Entre ton nom…"><button type="submit" id="gEndOk">Valider</button></div><div class="msg" id="gEndMsg"></div></form>
      <div class="grid">
        ${stat(icon('play', '1em'), formatTime(time), 'Temps pour finir le jeu', 0)}
        ${stat(icon('skull', '1.1em'), deaths, deaths > 1 ? 'Morts' : 'Mort', 1)}
        ${stat(icon('users', '1.1em'), `${bosses}/9`, 'Professeurs libérés', 2)}
        ${stat(icon('ball', '1.1em'), monsters, 'Monstres vaincus', 3)}
        ${stat(icon('gem', '1.1em'), diamonds, 'Diamants gagnés', 4)}
        ${stat(icon('medal', '1.1em'), `${r.stars}/5`, 'Note', 5)}
      </div>
      <div class="btns"><button id="gEndAgain">Rejouer</button></div>
    </div>
    <div class="right"><div class="roll">
      <div class="big">${CREDITS.title}</div>
      ${creditSections().map(([h, l]) => `<h2>${esc(h)}</h2>${l.map((x) => `<p>${x}</p>`).join('')}`).join('')}
      <div class="big" style="margin-bottom:30vh">Fin</div>
    </div></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  const form = el.querySelector('#gEndPn'), inp = el.querySelector('#gEndName'), msg = el.querySelector('#gEndMsg'), ok = el.querySelector('#gEndOk'); let sent = false;
  el.addEventListener('keydown', (e) => e.stopPropagation());
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (sent) return;
    const name = inp.value.trim().replace(/\s+/g, ' ');
    inp.classList.remove('bad'); if (name.length < 2) { inp.classList.add('bad'); msg.textContent = 'Entre ton nom (2 caractères minimum).'; inp.focus(); return; }
    ok.disabled = true; ok.textContent = 'Envoi…'; msg.textContent = '';
    const done = await sendFinish({ name, time: formatTime(time), deaths, bosses, monsters, diamonds, stars: r.stars, rank: r.name });
    if (done) { sent = true; form.classList.add('done'); form.innerHTML = `<label>Joueur</label><div class="rname" style="font-size:26px">${esc(name)}</div><div class="msg">Ton résultat a été enregistré. Merci d'avoir joué !</div>`; }
    else { ok.disabled = false; ok.textContent = 'Valider'; msg.textContent = 'Envoi impossible : vérifie ta connexion et réessaie.'; }
  });
  setTimeout(() => inp.focus(), 1600);
  el.querySelector('#gEndAgain').onclick = onReplay || (() => location.reload());
  return el;
}
