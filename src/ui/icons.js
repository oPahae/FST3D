/** Inline SVG icon set (24x24, stroke = currentColor). Used everywhere instead of emojis. */
const P = {
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/><path d="M12 7V3M16 10l4-1.5M14.5 15l2.5 4M9.5 15L7 19M8 10L4 8.5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  ticket: '<path d="M3 8a2 2 0 0 0 0 8v2a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-2a2 2 0 0 1 0-8V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M14 5v14" stroke-dasharray="2 2"/>',
  plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  skull: '<path d="M12 3a8 8 0 0 0-8 8c0 2.6 1.2 4.4 3 5.5V20h10v-3.5c1.8-1.100 3-2.900 3-5.500a8 8 0 0 0-8-8z"/><circle cx="9" cy="11.500" r="1.600"/><circle cx="15" cy="11.500" r="1.600"/><path d="M10 20v-2M14 20v-2"/>',
  arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  medal: '<circle cx="12" cy="15" r="6"/><path d="M8.500 3l3.500 7 3.500-7M12 12l1 2 2 .3-1.500 1.500.4 2.200L12 17l-1.900 1 .4-2.200L9 14.300l2-.3z"/>',
  drumstick: '<path d="M15 3a6 6 0 0 1 0 12l-1 1-6-6 1-1a6 6 0 0 1 6-6z"/><path d="M8 10l-4 4a2 2 0 1 0 3 3 2 2 0 1 0 3 3l4-4"/>',
  crepe: '<ellipse cx="12" cy="14" rx="9" ry="4"/><path d="M3 14v-2c0-2.200 4-4 9-4s9 1.800 9 4v2"/><path d="M9 10.500l1 2M13 10l1 2.500"/>',
  bread: '<path d="M5 20a2 2 0 0 1-2-2v-5a8 6 0 0 1 18 0v5a2 2 0 0 1-2 2z"/><path d="M8 9l2 3M12 8l2 3M16 9l1.500 2.500"/>',
  coffee: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3"/>',
  tea: '<path d="M3 11h15l-1.500 6a3 3 0 0 1-3 2.500H7.500a3 3 0 0 1-3-2.500z"/><path d="M18 12h1.500a2 2 0 0 1 0 4H17.500M7 4c1 1 1 2 0 3M11 4c1 1 1 2 0 3"/>',
  milk: '<path d="M8 3h8v4l2 3v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V10l2-3z"/><path d="M6 12h12"/>',
  juice: '<path d="M6 8h12v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M6 8l2-4h8l2 4M14 4l1-2h3"/><circle cx="12" cy="14" r="2.500"/>',
  soda: '<path d="M7 6h10l-1 14a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z"/><path d="M6 6h12M13 6l2-4h3"/><path d="M8.300 12h7.400"/>',
  cheese: '<path d="M3 17l18-3V9L3 6z"/><path d="M3 6v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3"/><circle cx="9" cy="12" r="1.200"/><circle cx="15" cy="12" r="1.200"/>',
  sandwich: '<path d="M3 10a9 5 0 0 1 18 0z"/><path d="M3 14h18l-2 1.500-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500-2 1.500z"/><path d="M4 18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1H4z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/>',
  mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  close: '<path d="M5 5l14 14M19 5L5 19"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.700"/><path d="M3 4v5h5"/>',
};
export function icon(name, size = '1em') {
  return `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.15em">${P[name] || ''}</svg>`;
}
