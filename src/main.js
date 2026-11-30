import * as THREE from 'three';
import { buildSky } from './world/sky.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { LAYOUT_URL } from './config.js';
import { loadLayout } from './layout/loadLayout.js';
import { buildCampus, buildCollisionDebug } from './CampusWorld.js';
import { applyLabelFilter } from './world/labels.js';
import { Player } from './gameplay/Player.js';
import { initHud } from './ui/hud.js';
import { WorldManager } from './interiors/WorldManager.js';
import { Game } from './game/game.js';
import { audio } from './game/audio.js';
import { createLobby } from './ui/lobby.js';
const lobby = createLobby();
import { makeSurface } from './gameplay/surface.js';
import { Settings, keymap, hintHtml } from './game/settings.js';

const params = new URLSearchParams(location.search);
const MANUAL = params.has('manual');   // QA: render only when asked
const viewport = document.getElementById('viewport');
const labelHost = document.getElementById('labels');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: MANUAL });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
viewport.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer({ element: labelHost });

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9d3ea);   // fallback behind the sky dome
scene.fog = new THREE.Fog(0xc4d8ea, 900, 3200);
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0xb8b29c, 1.35);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
sun.castShadow = true;
const SM = +(params.get('shadow') || 2048);
sun.shadow.mapSize.set(SM, SM);
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.35;
scene.add(sun, sun.target);

const SUN_DIR = new THREE.Vector3(-260, 420, 190).normalize();
const skyDome = buildSky(scene, SUN_DIR);
const camera = new THREE.PerspectiveCamera(55, 1, 0.2, 7000);
const hud = initHud();
let campus = null, player = null, debugLines = null, worlds = null, game = null, settings = null;

// Place names: "O" shows / hides every label (roads stay off by default, as before).
const LABEL_FILTER = { named: true, provisional: true, unidentified: true, outside: true, entrances: true, places: true, roads: false };
let namesOn = false;   // labels cost a lot of DOM work each frame: off by default, O shows them
function setNames(on) {
  namesOn = on;
  labelHost.style.display = on ? '' : 'none';
  hud.setNamesVisible(on);
}

function refreshHint() { const h = document.getElementById('hint'); if (h) { h.innerHTML = hintHtml(); hud.setNamesVisible(namesOn); } }

const tick = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
async function loadWorld(url) {
  try {
    lobby.progress(0.05); await tick();
    const layout = await loadLayout(url);
    lobby.progress(0.25); await tick();
    campus = buildCampus(layout);
    lobby.progress(0.6); await tick();
    scene.add(campus.root);
    debugLines = buildCollisionDebug(campus.collision);
    scene.add(debugLines);

    const ex = campus.extentWorld;
    const cx = (ex.x0 + ex.x1) / 2, cz = (ex.z0 + ex.z1) / 2;
    sun.position.set(cx - 260, 420, cz + 190);
    sun.target.position.set(cx, 0, cz);
    const half = Math.max(ex.x1 - ex.x0, ex.z1 - ex.z0) * 0.62;
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 10, far: 1400 });
    sun.shadow.camera.updateProjectionMatrix();

    applyLabelFilter(campus.labels.items, LABEL_FILTER);
    setNames(namesOn);

    lobby.progress(0.7); await tick();
    player = new Player(campus.collision, ex);
    scene.add(player.avatar);
    const g = campus.entrance;
    player.teleport(g[0], g[1] - 10, 0);
    player.avatar.visible = true;

    worlds = new WorldManager({ scene, renderer, camera, player, campus, sun, hemi, skyDome, hud, labelHost, getNamesOn: () => namesOn, getDebug: () => debugLines });
    lobby.progress(0.85); await tick();
    game = new Game({ scene, camera, renderer, player, campus, worlds, sun, hemi, skyDome });
    worlds.game = game;
    audio.cam = camera; const surf = makeSurface(campus.env.group);
    player.onStep = (run) => { const s = worlds.inside ? 'hard' : surf(player.pos.x, player.pos.y, player.pos.z); audio.sfx('step_' + s, { vol: run ? 1 : 0.8, rate: run ? 1.12 : 1 }); };
    settings = new Settings({ game, player, camera, canvas: renderer.domElement, onChange: refreshHint });
    refreshHint();
    // dev / QA: ?world=library|amphi|d04 starts directly inside an interior
    const startWorld = params.get('world');
    if (startWorld) worlds.enterNow(startWorld, +(params.get('slot') || 0));

    resize();
    game.bake(); game.start(); lobby.ready(() => { audio.sfx('pickup', { vol: 0.5 }); game.begin(); });
    window.__fstReady = true;
  } catch (err) {
    console.error(err);
    hud.showError(String(err.message || err));
    window.__fstError = String(err.stack || err);
  }
}

function resize() {
  const w = viewport.clientWidth, h = viewport.clientHeight;
  renderer.setSize(w, h);
  labelRenderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---- mouse: click to capture the pointer, then free look; left = use item, right = attack, wheel = change slot ------------------------
const cv = renderer.domElement;
const locked = () => document.pointerLockElement === cv;
cv.addEventListener('mousedown', (e) => {
  if (!game || (worlds && worlds.mode)) return;
  if (game.paused) return;
  if (!locked()) { if (!game.invOpen && cv.requestPointerLock) cv.requestPointerLock(); return; }
  e.preventDefault(); game.onMouse(e.button, true);
});
window.addEventListener('mouseup', (e) => { if (game) game.onMouse(e.button, false); });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mousemove', (e) => { if (player && !(worlds && worlds.mode) && !(game && (game.invOpen || game.paused))) player.look(e.movementX, e.movementY); });
const capture = () => { if (!locked() && game && game.phase !== 'end' && game.phase !== 'finale' && game.phase !== 'lobby' && game.phase !== 'prologue' && !game.invOpen && !(worlds && worlds.mode) && cv.requestPointerLock) { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) {} } };
window.addEventListener('keydown', (e) => { if (e.key !== 'Escape' && !(game && game.paused)) capture(); }, true);
// Esc (pointer lock released by the browser, or the key itself) opens the settings menu
const escOK = () => settings && game && game.phase !== 'lobby' && !game.invOpen && !(worlds && (worlds.mode || worlds.fade)) && game.phase !== 'end' && game.phase !== 'finale';
document.addEventListener('pointerlockchange', () => { if (!locked() && escOK() && !settings.justClosed) settings.open(); });
window.addEventListener('wheel', (e) => { if (game) game.onWheel(e.deltaY); }, { passive: true });

// ---- keyboard: ZQSD (AZERTY) / arrows, Shift, Space, O = place names, C = collision debug --------------------------
window.addEventListener('keydown', (e) => {
  if (worlds && worlds.captureKey(e)) return;
  if (e.key === 'Escape' && escOK()) { e.preventDefault(); if (!e.repeat && performance.now() - settings.openedAt > 250) settings.toggle(); return; }
  if (game && game.paused) return;
  if (game && game.onKey(e)) { e.preventDefault(); return; }
  const k = e.key.toLowerCase();
  if (player) player.keys.add(k);
  if (!e.repeat) {
    if (k === keymap.names) setNames(!namesOn);
    if (k === 'c' && debugLines && !(worlds && worlds.inside)) debugLines.visible = !debugLines.visible;
    if (k === keymap.interact && worlds) worlds.interact();
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
window.addEventListener('keyup', (e) => player && !(worlds && worlds.mode) && player.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => player && player.keys.clear());

// ---- loop ---------------------------------------------------------------------------------------------------------
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  skyDome.update(camera, clock.elapsedTime);
  if (player && !(game && game.paused)) {
    player.update(dt, camera);
    if (!(worlds && worlds.inside)) for (const u of campus.env.updaters || []) u(dt, player.pos);
    worlds.update(dt, clock.elapsedTime);
    if (game) game.update(dt);
  }
  renderer.render(scene, camera);
  if (!(worlds && worlds.inside)) labelRenderer.render(scene, camera);
  if (!MANUAL) requestAnimationFrame(frame);
}

// ---- QA hooks (qa/*.mjs) ------------------------------------------------------------------------------------------
window.__fst = {
  audio,
  get campus() { return campus; }, get player() { return player; }, get worlds() { return worlds; }, get game() { return game; }, THREE, camera, scene,
  walkTo(x, z, yaw = 0) { player.teleport(x, z, yaw); },
  hold(key, on) { if (on) player.keys.add(key); else player.keys.delete(key); },
  stepSim(dt = 1 / 30, n = 1) { for (let i = 0; i < n; i++) player.update(dt, camera); },
  render() { renderer.render(scene, camera); if (!(worlds && worlds.inside)) labelRenderer.render(scene, camera); },
  tick(dt = 1 / 30, n = 1) { for (let i = 0; i < n; i++) { player.update(dt, camera); worlds.update(dt, (this._t = (this._t || 0) + dt)); if (game) game.update(dt); } },
  state: () => ({ x: player?.pos.x, y: player?.pos.y, z: player?.pos.z }),
  labels: (on) => { labelHost.style.display = on ? '' : 'none'; },
};

resize();
loadWorld(LAYOUT_URL).then(() => { if (!MANUAL) requestAnimationFrame(frame); });
