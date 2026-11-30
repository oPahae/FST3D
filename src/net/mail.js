/** Mail relay (feedback + end-of-game report). GET https://pahae-utils.vercel.app/api/mail?email=<to>&subject=..&text=..&html=.. */
const ENDPOINT = 'https://pahae-utils.vercel.app/api/mail';
export const MAIL_TO = 'lam.bahae7@gmail.com';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Sends one mail to the author. Resolves true when the request left the browser (the relay does not answer with CORS headers, so the reply itself cannot be read). */
export async function sendMail({ subject, text, html }) {
  const url = `${ENDPOINT}?email=${encodeURIComponent(MAIL_TO)}&subject=${encodeURIComponent(subject)}&text=${encodeURIComponent(text)}&html=${encodeURIComponent(html)}`;
  try { await fetch(url, { mode: 'no-cors', cache: 'no-store' }); return true; } catch (_) { return false; }
}

const row = (k, v) => `<tr><td style="padding:6px 14px 6px 0;color:#667;font-weight:600">${esc(k)}</td><td style="padding:6px 0"><b>${esc(v)}</b></td></tr>`;

export function sendFeedback({ name, email, message }) {
  const html = `<div style="font-family:system-ui,Arial,sans-serif;font-size:15px;color:#222"><h2 style="margin:0 0 12px">Nouveau feedback — FST Zombie Virus</h2><table>${row('Nom complet', name)}${row('Email', email)}</table><p style="margin:14px 0 4px;color:#667;font-weight:600">Message</p><div style="white-space:pre-wrap;background:#f4f4f8;padding:12px;border-radius:8px">${esc(message)}</div></div>`;
  return sendMail({ subject: 'FEEDBACK DEPUIS FST ZOMBIE', text: 'feedback', html });
}

export function sendFinish({ name, time, deaths, bosses, monsters, diamonds, stars, rank }) {
  const html = `<div style="font-family:system-ui,Arial,sans-serif;font-size:15px;color:#222"><h2 style="margin:0 0 12px">${esc(name)} a terminé FST Zombie Virus</h2><table>${row('Joueur', name)}${row('Temps pour finir le jeu', time)}${row('Morts', deaths)}${row('Professeurs libérés', bosses + '/9')}${row('Monstres vaincus', monsters)}${row('Diamants gagnés', diamonds)}${row('Note', stars + '/5 — ' + rank)}${row('Date', new Date().toLocaleString('fr-FR'))}</table></div>`;
  return sendMail({ subject: `${name} a fini FST ZOMBIE`, text: 'fin de partie', html });
}
