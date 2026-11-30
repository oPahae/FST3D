import { renderTel } from './ui/telPage.js';

/** Entry: phones are sent to /tel (mobile version not available yet); everybody else loads the game. */
const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
const q = new URLSearchParams(location.search);
const path = location.pathname.replace(/\/+$/, '');
const onTel = path === BASE.replace(/\/+$/, '') + '/tel';

function isPhone() {
  const ua = navigator.userAgent || '', uad = navigator.userAgentData;
  if (uad && uad.mobile) return true;
  if (/Android|iPhone|iPad|iPod|Mobile|Windows Phone|webOS|BlackBerry|IEMobile|Opera Mini|Silk/i.test(ua)) return true;
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;   // iPadOS pretends to be a Mac
  return !!(window.matchMedia && matchMedia('(pointer: coarse) and (hover: none)').matches);
}

if (onTel) renderTel(BASE);
else if (isPhone() && !q.has('desktop')) location.replace(BASE + 'tel');
else import('./main.js');
