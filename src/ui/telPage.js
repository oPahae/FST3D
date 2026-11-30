/** /tel : the mobile version is not available yet. */
export function renderTel(BASE = '/') {
  document.title = 'FST Zombie Virus — version mobile';
  document.body.innerHTML = '';
  const st = document.createElement('style'); st.textContent = `
  html,body{overflow:auto!important;height:100%;margin:0}
  #tel{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:32px 24px;text-align:center;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:linear-gradient(180deg,rgba(14,8,32,.55),rgba(10,6,24,.92)),url("${BASE}home.png") center/cover,#0a0814}
  #tel .lg{font-weight:900;font-size:clamp(40px,14vw,72px);letter-spacing:.05em;line-height:1;background:linear-gradient(180deg,#fff 8%,#ffe08a 48%,#ff9d1a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 24px rgba(120,40,200,.5))}
  #tel .lg small{display:block;margin-top:8px;font-size:.26em;letter-spacing:.45em;background:linear-gradient(180deg,#e3c7ff,#a35cff);-webkit-background-clip:text;background-clip:text;color:transparent}
  #tel .card{max-width:420px;padding:22px 22px 20px;border-radius:20px;background:rgba(24,14,46,.72);border:1px solid rgba(255,214,102,.55);backdrop-filter:blur(10px);box-shadow:0 16px 50px rgba(0,0,0,.5)}
  #tel h1{margin:0 0 8px;font-size:21px;font-weight:900}
  #tel p{margin:0;font-size:15px;line-height:1.5;color:#e2d9f3}
  #tel a{margin-top:6px;font-size:13px;color:#ffd25a}`;
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'tel';
  d.innerHTML = `<div class="lg">FST<small>ZOMBIE VIRUS</small></div>
    <div class="card"><h1>Version mobile bientôt disponible</h1><p>La version mobile n'est pas encore disponible. Ouvre le jeu sur un ordinateur, avec un clavier et une souris, pour sauver la FST.</p></div>
    <a href="${BASE}?desktop=1">Je suis sur un ordinateur</a>`;
  document.body.appendChild(d);
}
