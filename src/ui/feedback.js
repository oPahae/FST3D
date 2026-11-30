import { icon } from './icons.js';
import { sendFeedback } from '../net/mail.js';

const CSS = `
#fbModal{position:fixed;inset:0;z-index:400;display:grid;place-items:center;padding:16px;background:rgba(6,3,16,.72);backdrop-filter:blur(6px);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;animation:fbIn .25s ease}
@keyframes fbIn{from{opacity:0}to{opacity:1}}
#fbModal .box{width:min(460px,100%);max-height:100%;overflow:auto;border-radius:20px;padding:24px 24px 20px;background:linear-gradient(180deg,rgba(40,24,78,.96),rgba(18,12,38,.97));border:1px solid rgba(255,214,102,.55);box-shadow:0 20px 70px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.06) inset,0 0 40px rgba(150,70,255,.25);animation:fbUp .3s ease}
@keyframes fbUp{from{transform:translateY(16px) scale(.97)}to{transform:none}}
#fbModal header{display:flex;align-items:center;gap:12px;margin-bottom:6px}
#fbModal header .ic{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(180deg,#ffd75e,#ff9f0f);color:#2a1800;font-size:22px;flex:none}
#fbModal h2{margin:0;font-size:22px;font-weight:900;letter-spacing:.03em}
#fbModal .sub{margin:2px 0 16px;font-size:13px;color:#cfc4e6}
#fbModal label{display:block;margin:12px 0 6px;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#ffd25a}
#fbModal input,#fbModal textarea{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:12px;border:2px solid rgba(255,255,255,.16);background:rgba(8,5,20,.7);color:#fff;font:inherit;font-size:15px;outline:0;transition:border-color .15s,box-shadow .15s;caret-color:#ffd25a}
#fbModal textarea{min-height:120px;resize:vertical}
#fbModal input:focus,#fbModal textarea:focus{border-color:#ffd25a;box-shadow:0 0 0 4px rgba(255,210,90,.18)}
#fbModal .bad{border-color:#ff5a5a!important}
#fbModal .err{min-height:18px;margin-top:10px;font-size:13px;color:#ff8a8a}
#fbModal .ok{margin-top:10px;font-size:14px;color:#8dffb0;font-weight:700}
#fbModal .acts{display:flex;gap:10px;margin-top:14px}
#fbModal button{flex:1;height:48px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-weight:800;font-size:15px;letter-spacing:.04em;cursor:pointer;transition:transform .15s,filter .15s}
#fbModal button:hover:not(:disabled){transform:translateY(-2px)}
#fbModal button.go{flex:1.4;border-color:rgba(255,224,130,.95);background:linear-gradient(180deg,#ffd75e,#ff9f0f);color:#2a1800;box-shadow:0 6px 22px rgba(255,160,20,.4)}
#fbModal button:disabled{filter:saturate(.4) brightness(.8);cursor:progress}`;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Feedback form: full name, e-mail address and message, sent to the author. */
export function openFeedback() {
  if (document.getElementById('fbModal')) return;
  if (!document.getElementById('fbCss')) { const st = document.createElement('style'); st.id = 'fbCss'; st.textContent = CSS; document.head.appendChild(st); }
  const m = document.createElement('div'); m.id = 'fbModal';
  m.innerHTML = `<form class="box" novalidate>
    <header><div class="ic">${icon('mail', '1em')}</div><div><h2>Ton avis compte</h2></div></header>
    <p class="sub">Un bug, une idée, un retour ? Écris-moi, ton message m'est envoyé directement.</p>
    <label for="fbName">Nom complet</label><input id="fbName" maxlength="80" autocomplete="name" placeholder="Prénom Nom">
    <label for="fbMail">Adresse email</label><input id="fbMail" type="email" maxlength="120" autocomplete="email" placeholder="nom@exemple.com">
    <label for="fbMsg">Message</label><textarea id="fbMsg" maxlength="2000" placeholder="Écris ton message ici…"></textarea>
    <div class="err" id="fbErr"></div>
    <div class="acts"><button type="button" id="fbCancel">Annuler</button><button type="submit" class="go" id="fbSend">Envoyer</button></div></form>`;
  document.body.appendChild(m);
  const $ = (s) => m.querySelector(s), form = $('form'), err = $('#fbErr'), send = $('#fbSend');
  const close = () => { m.remove(); };
  m.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); }, true);
  m.addEventListener('mousedown', (e) => { if (e.target === m) close(); });
  $('#fbCancel').onclick = close;
  setTimeout(() => $('#fbName').focus(), 50);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#fbName').value.trim(), email = $('#fbMail').value.trim(), message = $('#fbMsg').value.trim();
    for (const i of m.querySelectorAll('input,textarea')) i.classList.remove('bad');
    const fail = (sel, t) => { $(sel).classList.add('bad'); $(sel).focus(); err.textContent = t; };
    if (name.length < 2) return fail('#fbName', 'Entre ton nom complet.');
    if (!EMAIL.test(email)) return fail('#fbMail', 'Entre une adresse email valide.');
    if (message.length < 5) return fail('#fbMsg', 'Ton message est trop court.');
    err.textContent = ''; send.disabled = true; send.textContent = 'Envoi…';
    const ok = await sendFeedback({ name, email, message });
    if (ok) { form.innerHTML = `<header><div class="ic">${icon('mail', '1em')}</div><div><h2>Merci ${name.split(' ')[0].replace(/[<>&"]/g, '')} !</h2></div></header><p class="ok">Ton message a bien été envoyé.</p><div class="acts"><button type="button" class="go" id="fbClose">Fermer</button></div>`; $('#fbClose').onclick = close; setTimeout(close, 4000); }
    else { send.disabled = false; send.textContent = 'Envoyer'; err.textContent = 'Envoi impossible : vérifie ta connexion et réessaie.'; }
  });
}
