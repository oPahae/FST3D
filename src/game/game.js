import * as THREE from 'three';
import { ITEMS, Inventory, makeModel, iconURL } from './items.js';
import { Enemies, BOSSES } from './enemies.js';
import { createGameHud } from './hud.js';
import { makePerson } from '../interiors/kit.js';
import { keymap } from './settings.js';
import { audio } from './audio.js';
import { icon } from '../ui/icons.js';
import { installFinale } from './finale.js';
import { showEnd } from '../ui/endScreen.js';
import { bossName, TOFI, DEAN_LABEL } from '../data/people.js';

const MAXH = 10, STAGES = BOSSES.length;

/** RPG layer: health / hunger / inventory / items / stages with bosses. Lives only in the campus world (the interiors are safe zones). */
export class Game {
  constructor({ scene, camera, renderer, player, campus, worlds, sun, hemi, skyDome }) {
    Object.assign(this, { scene, camera, renderer, player, campus, worlds, sun, hemi, skyDome });
    this.health = MAXH; this.hunger = MAXH; this.diamonds = 0;
    this.inv = new Inventory();   // empty: Tofi9 hands over the Wooden Sword and the apples
    this.hasMap = false;
    this.fx = {};            // active effects: name -> seconds left
    this.act = null;         // eating / drinking / reloading
    this.cdAtk = 0; this.swing = 0; this.hungerT = 0; this.regenT = 0;
    this.playTime = 0; this.deaths = 0; this.kills = 0; this.earned = 0; this.clockStop = false; this.endMusic = false;
    this.stage = 0; this.phase = 'init';   // init | intro | play | trans | dead | end
    this.mouse = [false, false, false]; this.invOpen = false; this.held = null;
    this.darkT = 0; this.dark = 0; this.base = { sun: sun.intensity, hemi: hemi.intensity, env: scene.environmentIntensity };
    this.enemies = new Enemies(scene, campus.collision, campus.extentWorld, this);
    this.hud = createGameHud(this);
    scene.add(camera);
    this.fp = new THREE.Group(); this.fp.position.set(0.3, -0.3, -0.55); camera.add(this.fp);
    this.tp = new THREE.Group(); this.tp.position.set(0, -0.32, 0); this.player.armR.el.add(this.tp);
    this._heldId = null; this.pearl = null;
    this._bindInventory();
    this.hud.showName(this.inv);
  }

  // ---- minimap ------------------------------------------------------------------------------------------------------------------
  bake() {
    const ex = this.campus.extentWorld, size = Math.max(ex.x1 - ex.x0, ex.z1 - ex.z0), cx = (ex.x0 + ex.x1) / 2, cz = (ex.z0 + ex.z1) / 2, N = 1024;
    this.mapSize = size; this.mapOrg = [cx - size / 2, cz - size / 2];
    const cam = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 1, 1500); cam.up.set(0, 0, -1); cam.position.set(cx, 800, cz); cam.lookAt(cx, 0, cz);
    const rt = new THREE.WebGLRenderTarget(N, N, { colorSpace: THREE.SRGBColorSpace });
    const old = { bg: this.scene.background, fog: this.scene.fog, av: this.player.avatar.visible, sky: this.skyDome }, r = this.renderer;
    this.scene.fog = null; this.scene.background = new THREE.Color(0x6f8f4d); this.skyDome.setVisible(false); this.player.avatar.visible = false;
    const stm = r.shadowMap.autoUpdate; r.setRenderTarget(rt); r.render(this.scene, cam); r.setRenderTarget(null);
    r.shadowMap.autoUpdate = stm;
    const buf = new Uint8Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, buf); rt.dispose();
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N);
    for (let y = 0; y < N; y++) img.data.set(buf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
    g.putImageData(img, 0, 0); this.mapImg = c;
    this.scene.fog = old.fog; this.scene.background = old.bg; this.skyDome.setVisible(true); this.player.avatar.visible = old.av;
  }
  drawMini() {
    const c = this.hud.mini, g = c.getContext('2d'), R = 95, view = 140, k = R / view, P = this.player;
    g.clearRect(0, 0, 190, 190); g.save(); g.beginPath(); g.arc(R, R, R, 0, 7); g.clip(); g.fillStyle = '#1b2a1b'; g.fillRect(0, 0, 190, 190);
    g.translate(R, R); g.rotate(P.camYaw); g.scale(k, k);
    if (this.mapImg) g.drawImage(this.mapImg, this.mapOrg[0] - P.pos.x, this.mapOrg[1] - P.pos.z, this.mapSize, this.mapSize);
    for (const e of this.enemies.list) {
      g.beginPath(); g.arc(e.x - P.pos.x, e.z - P.pos.z, e.boss ? 5 : 2.6, 0, 7); g.fillStyle = 'rgba(235,30,30,.95)'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = '#fff'; g.stroke();
    }
    for (const d of this.worlds.campusDoors || []) {   // enterable places: yellow dots (the staff buvette keeps its green one)
      if (d.world === 'profs') continue; const dx = d.x - P.pos.x, dz = d.z - P.pos.z; if (Math.hypot(dx, dz) > view - 2) continue;
      g.beginPath(); g.arc(dx, dz, 3.8, 0, 7); g.fillStyle = '#ffc928'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = '#fff'; g.stroke();
    }
    if (this.profsDoor) {   // Buvette des profs: green dot (pinned on the rim when far away)
      let dx = this.profsDoor.x - P.pos.x, dz = this.profsDoor.z - P.pos.z; const dd = Math.hypot(dx, dz), lim = view - 4;
      if (dd > lim) { dx *= lim / dd; dz *= lim / dd; }
      g.beginPath(); g.arc(dx, dz, 4.5, 0, 7); g.fillStyle = '#22c55e'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.stroke();
    }
    g.restore();
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(R, R - 9); g.lineTo(R + 6, R + 7); g.lineTo(R, R + 3); g.lineTo(R - 6, R + 7); g.closePath(); g.fill(); g.stroke();
  }

  // ---- input ------------------------------------------------------------------------------------------------------------------------
  get busy() { return this.worlds.mode || this.worlds.fade; }
  onKey(e) {
    const k = e.key.toLowerCase();
    if (e.shiftKey && e.ctrlKey && e.altKey && !e.repeat) {   // test shortcuts: Shift+Ctrl+Alt+S = start the game here, +G = Netherite Sword (250 dmg)
      if (e.code === 'KeyS') { this.debugStart(); return true; }
      if (e.code === 'KeyT') { this.debugTpBoss(); return true; }
      if (e.code === 'KeyG') { if (this.inv.add('netherite_sword')) this.say('Inventaire plein.', 1500); else { this.hud.showName(this.inv); this.say('Netherite Sword obtenue', 1500); audio.sfx('pickup'); } return true; }
    }
    if (this.phase === 'end' || this.phase === 'prologue' || this.phase === 'finale') { if (!e.repeat && (k === 'k' || k === 'enter' || k === ' ')) this.endNext && this.endNext(); return true; }
    if (this.busy) return false;
    if (this.invOpen) { if (!e.repeat && (k === keymap.inventory || k === 'escape')) { this.toggleInv(false); } return k === keymap.inventory || k === 'escape'; }
    if (e.repeat) return false;
    const dm = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || ''); if (dm) { this.select(+dm[1] - 1); return true; }
    if (k === keymap.view) { this.player.view = this.player.view === 'first' ? 'third' : 'first'; this.player._camInit = false; return true; }
    if (k === keymap.inventory) { this.toggleInv(true); return true; }
    return false;
  }
  onMouse(button, down) {
    this.mouse[button] = down;
    if (this.paused) return;
    if (!down || this.busy || this.invOpen || this.player.dead) return;
    if (button === 0) this.attack(); else if (button === 2) this.useItem();
  }
  onWheel(dy) { if (this.busy || this.invOpen) return; this.select((this.inv.sel + (dy > 0 ? 1 : 8)) % 9); }
  select(i) { if (i === this.inv.sel) { this.hud.showName(this.inv); return; } this.inv.sel = i; this.act = null; this.hud.showName(this.inv); }
  toggleInv(on) {
    this.invOpen = on; this.hud.invPanel.style.display = on ? 'block' : 'none'; this.held = null; this.hud.held.style.display = 'none';
    if (on && document.exitPointerLock) document.exitPointerLock();
  }
  _bindInventory() {
    const H = this.hud, inv = this.inv;
    const showHeld = () => { const h = H.held; if (!this.held) { h.style.display = 'none'; return; } const s = inv.slots[this.held.from]; if (!s) { this.held = null; h.style.display = 'none'; return; } h.innerHTML = `<img src="${iconURL(s.id)}">`; h.style.display = 'block'; };
    H.invEls.forEach((el, i) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.held && this.held.sticky) { inv.move(this.held.from, i); this.held = null; }
        else if (inv.slots[i]) this.held = { from: i, sticky: false };
        showHeld(); H.held.style.left = e.clientX - 20 + 'px'; H.held.style.top = e.clientY - 20 + 'px';
      });
      el.addEventListener('pointerup', (e) => {
        if (!this.held || this.held.sticky) return;
        if (this.held.from === i) this.held.sticky = true; else { inv.move(this.held.from, i); this.held = null; }
        showHeld();
      });
    });
    const trash = H.invPanel.querySelector('#gTrash');
    const dump = () => { if (!this.held) return; inv.slots[this.held.from] = null; this.held = null; showHeld(); };
    trash.addEventListener('pointerdown', (e) => { e.preventDefault(); if (this.held && this.held.sticky) dump(); });
    trash.addEventListener('pointerup', () => { if (this.held && !this.held.sticky) dump(); });
    window.addEventListener('pointerup', (e) => { if (this.held && !this.held.sticky && !e.target.closest('.gSlot') && !e.target.closest('#gTrash')) { this.held = null; showHeld(); } });
    window.addEventListener('pointermove', (e) => { if (this.held) { H.held.style.left = e.clientX - 20 + 'px'; H.held.style.top = e.clientY - 20 + 'px'; } });
  }
  slotExtra(s) { return s.id === 'gun' ? `${s.mag ?? ITEMS.gun.mag}/${ITEMS.gun.mag}` : null; }

  // ---- stats ------------------------------------------------------------------------------------------------------------------------
  /** the track that must be playing right now, computed only from the game state */
  musicFor() {
    if (this.phase === 'lobby') return 'lobby';
    if (this.endMusic) return 'end';
    if (this.phase === 'trans' && this._transAt && performance.now() - this._transAt > 1000) return '';   // 1 s of silence before the next stage screen, whose theme then starts at once
    if (this.stageOn && ['intro', 'play', 'trans', 'dead'].includes(this.phase) && BOSSES[this.stage]) return BOSSES[this.stage].id;
    return 'main';
  }
  say(t, ms) { this.hud.msg(t, ms); }
  shakeCam(v) { this.player.shake = Math.max(this.player.shake, v); }
  darken(sec) { this.darkT = sec; audio.sfx('darkness'); this.say(`${bossName('Nasserdine')} fait l'obscurité !`, 2500); }
  heal(n) { this.health = Math.min(MAXH, this.health + n); }
  hurt(n, src) {
    if (this.player.dead || this.phase !== 'play' || this.fx.untouchable > 0 || this.worlds.inside) return;
    this.health = Math.max(0, this.health - n); this.hud.hurtFlash(); audio.sfx(this.health <= 0 ? 'player_die' : (src === 'melee' ? 'boss_hit' : 'player_hurt'), { throttle: 0.2 }); if (src === 'melee' && this.health > 0) audio.sfx('player_hurt', { vol: 0.7, throttle: 0.2 });
    if (src === 'hammer' || src === 'lightning') this.shakeCam(0.2);
    if (this.health <= 0) this.die();
  }
  die() {
    this.deaths++; this.player.dead = true; this.phase = 'dead'; this.hud.transition('Vous êtes mort', 'Le boss garde sa vie — retournez le chercher !', true);
    setTimeout(() => {
      this.health = MAXH; this.hunger = MAXH; this.fx = {}; this.player.dead = false; this.darkT = 0;
      const g = this.campus.entrance; this.player.teleport(g[0], g[1] - 10, 0); this.hud.transition('', '', false); this.phase = 'play';
      for (const e of this.enemies.list) { e.windup = null; e.aggro = false; }
    }, 3000);
  }
  onKill(e) {
    if (!e.boss) { this.diamonds += 1; this.earned += 1; this.kills++; audio.sfx('pickup'); return; }
    const gain = Math.round(e.max / 4); this.diamonds += gain; this.earned += gain;
    if (e.def.id === 'Nasserdine') { this.victory(e); return; }   // last boss: death cutscene, cured professors, then the Dean
    audio.sfx('stage_clear', { vol: 0.9 }); this.enemies.clearMinions(); this.phase = 'trans'; this.darkT = 0; this._transAt = performance.now();
    this.say(`${e.name} vaincu ! +${gain} diamants`, 3000);
    this.hud.transition(`Stage ${this.stage + 1} terminé !`, `${e.name} vaincu · +${gain} diamants`, true);
    setTimeout(() => { if (this.stage + 1 < STAGES) this.startStage(this.stage + 1); else this.ending(); }, 2800);
  }
  buy(id, price) {
    if (this.diamonds < price) return 'Pas assez de diamants.';
    if (!this.inv.canAdd(id, 1)) return 'Inventaire plein.';
    this.diamonds -= price; this.inv.add(id, 1); return null;
  }

  // ---- stages -------------------------------------------------------------------------------------------------------------------
  start() { this.profsDoor = (this.worlds.campusDoors || []).find((d) => d.world === 'profs') || null; this.phase = 'lobby'; this.paused = true; audio.music('lobby'); this.hud.root.style.display = 'none'; }
  /** "Single player": prologue. The Dean waits in the passage leading to the East connector patio, then Tofi9 gives the starting kit. */
  begin() {
    const P = this.player, S = this.campus.layout ? 150 : 150, sx = 0.372 * S, sz = 0.0152 * S;
    this.playTime = 0; this.deaths = 0; this.kills = 0; this.earned = 0; this.clockStop = false;
    this.endMusic = false; this.stageOn = false;
    this.paused = false; this.hud.root.style.display = ''; this.phase = 'prologue'; P.teleport(sx, sz, -Math.PI / 2); P.keys.clear(); P.camYaw = -Math.PI / 2; P.camPitch = 0.15;
    if (document.exitPointerLock) document.exitPointerLock();
    const dx = 1, dz = 0, ex = sx + 4.2, ez = sz;
    const doyen = makePerson({ top: 0x15151c, bottom: 0x15151c, skin: 0xd9b08c, hair: 0xd8d8d8, seated: false, shoes: 0x111111 });
    doyen.scale.setScalar(1.05); doyen.position.set(ex, this.campus.collision.groundHeight(ex, ez), ez); doyen.rotation.y = Math.atan2(-dx, -dz); this.scene.add(doyen); this.doyen = doyen;
    const oy = doyen.position.y;
    P.camOverride = { pos: new THREE.Vector3(ex - 3.4, oy + 1.65, ez + 0.5), target: new THREE.Vector3(ex, oy + 1.55, ez), fov: 45 };
    P.avatar.visible = false; document.getElementById('gDlg').onclick = () => this.endNext && this.endNext();
    const WHO = DEAN_LABEL;
    const lines = [
      'Étudiant ! Dieu merci, tu es là. Je suis le Doyen de la FST de Settat.',
      'Un terrible virus zombie s\'est répandu : nos professeurs sont infectés. Ils ont perdu la raison et attaquent tout ce qui bouge.',
      'Tu es notre dernier espoir. Il faut sauver la FST !',
      'Prends cette minimap. Elle te montre les environs, et les monstres apparaissent en rouge.',
      `Cherche d'abord le professeur ${TOFI.name}, le seul à ne pas être infecté. Il est indiqué en vert sur la minimap.`,
      'La distance qui te sépare de lui s\'affiche en haut de l\'écran. Il t\'attend à la Buvette des profs.',
      'Bon courage, et reviens-nous vivant !',
    ];
    let i = 0, ch = 0; const dlg = this.hud.dialog;
    const type = () => { if (this.phase !== 'prologue' || this._lineId !== i + ':' + lines[i]) return; ch++; dlg(WHO, lines[i].slice(0, ch), '[K] / clic : continuer'); if (ch < lines[i].length) setTimeout(type, 24); };
    const show = () => { this._lineId = i + ':' + lines[i]; ch = 0; if (i === 3) { this.hasMap = true; this.hud.mini.classList.add('gain'); this.hud.msg('Minimap obtenue !', 2600); audio.sfx('pickup'); } type(); };
    this.endNext = () => {
      if (this.phase !== 'prologue') return;
      if (ch < lines[i].length) { ch = lines[i].length; dlg(WHO, lines[i], '[K] / clic : continuer'); return; }
      i++; if (i >= lines.length) { this._endPrologue(); return; } show();
    };
    show();
  }
  /** test shortcut: teleport next to the current boss, facing it */
  debugTpBoss() {
    const B = this.enemies.boss; if (!B || B.dead || !['intro', 'play'].includes(this.phase)) { this.say('Aucun boss actif.', 1500); return; }
    if (this.worlds.inside && this.worlds.leaveNow) this.worlds.leaveNow();
    const C = this.campus.collision, R = B.r + 4;
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, x = B.x + Math.cos(a) * R, z = B.z + Math.sin(a) * R;
      if (C.blocked(x, z, 0.5) && k < 15) continue;
      this.player.teleport(x, z, Math.atan2(-(B.x - x), -(B.z - z))); this.player.camPitch = 0.1; break;
    }
    this.say(`Téléporté près de ${B.name}`, 1500);
  }
  /** test shortcut: skip the prologue and Tofi9, get the kit and start stage 1 on the spot */
  debugStart() {
    if (this.phase === 'lobby' || this.phase === 'init' || this.phase === 'play' || this.phase === 'intro' || this.phase === 'trans' || this.phase === 'dead' || this.phase === 'finale' || this.phase === 'end') return;
    if (this.phase === 'prologue') { this._endPrologue(); if (this.doyen) { this.scene.remove(this.doyen); this.doyen = null; } }
    this.hasMap = true; this.hud.mini.classList.add('gain'); if (this.worlds.inside && this.worlds.leaveNow) this.worlds.leaveNow();
    if (this.phase === 'find') this.giveKit(); this.clockStop = false; this.say('Mode test : le jeu commence', 2000);
  }
  _endPrologue() {
    const P = this.player; this.hud.dialog(null); this.phase = 'find'; P.camOverride = null; P.avatar.visible = true; P._camInit = false; this.endNext = null; this._lineId = null;
    this.say(`Trouve ${TOFI.name} à la Buvette des profs (point vert)`, 4000);
  }
  /** top-of-screen guide towards Tofi9 while looking for him */
  _guide(inside) {
    const on = this.phase === 'find' && !inside && this.profsDoor && !this.player.camOverride;
    if (!on) { this.hud.guide(false); return; }
    const P = this.player, dx = this.profsDoor.x - P.pos.x, dz = this.profsDoor.z - P.pos.z, y = P.camYaw;
    this.hud.guide(true, Math.hypot(dx, dz), Math.atan2(dx * Math.cos(y) - dz * Math.sin(y), -dx * Math.sin(y) - dz * Math.cos(y)));
  }
  /** called by Tofi9 once he has given the kit */
  giveKit() { this.inv.add('wooden_sword'); this.inv.add('apple', 5); this.hud.showName(this.inv); this.phase = 'ready'; this.hud.guide(false); }
  startStage(i) {
    this.stage = i; this.stageOn = true; this.enemies.clearAll(); this.phase = 'intro'; this.stageMusic = BOSSES[i].id;   // the boss theme also plays on the two transition screens
    const P = this.player.pos, [x, z] = this.enemies.randomSpot(P.x, P.z, 70, 220); this.enemies.spawnBoss(i, x, z);
    this.hud.transition(`Stage ${i + 1}/${STAGES}`, `Trouvez et battez ${BOSSES[i].name}`, true);
    setTimeout(() => { this.hud.transition('', '', false); if (this.phase === 'intro') this.phase = 'play'; }, 2600);
  }
  /** Where the Dean appears in front of the player: tries the view direction first, then other directions / distances, and keeps the first
   *  spot where the Dean fits, the ground is level, the camera has room and no wall hides him. Returns the unit direction (dx, dz) and the distance. */
  _deanSpot(P) {
    const C = this.campus.collision, base = P.camYaw, g0 = C.groundHeight(P.pos.x, P.pos.z);
    const offs = [0]; for (let k = 1; k <= 12; k++) offs.push(k * 0.26, -k * 0.26);   // 0, ±15°, ±30° … 180°
    let best = null;
    for (const dist of [4, 3.2, 5, 2.6, 6.5]) for (const off of offs) {
      const a = base + off, dx = -Math.sin(a), dz = -Math.cos(a), x = P.pos.x + dx * dist, z = P.pos.z + dz * dist, cx = x - dx * 3.2, cz = z - dz * 3.2;
      let bad = 0;
      if (C.blocked(x, z, 1.0)) bad += 10;
      for (const [ox, oz] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) if (C.blocked(x + ox, z + oz, 0.3)) bad++;
      if (Math.abs(C.groundHeight(x, z) - g0) > 0.4) bad += 5;
      if (C.blocked(cx, cz, 0.5)) bad += 10;
      for (let t = 0; t <= 1.001; t += 0.1) { const sx = cx + (x - cx) * t, sz = cz + (z - cz) * t; if (C.blocked(sx, sz, 0.3)) { bad += 3; break; } }
      if (!best || bad < best.bad) best = { dx, dz, dist, bad };
      if (bad === 0) return best;
    }
    return best;
  }
  ending() {
    this.phase = 'end'; this.stageMusic = null; this.enemies.clearAll(); if (document.exitPointerLock) document.exitPointerLock(); document.getElementById('gDlg').onclick = () => this.endNext && this.endNext();
    const P = this.player, { dx, dz, dist } = this._deanSpot(P);   // clear spot in the open: never inside / behind a building
    const doyen = makePerson({ top: 0x15151c, bottom: 0x15151c, skin: 0xd9b08c, hair: 0xd8d8d8, seated: false, shoes: 0x111111 });
    doyen.scale.setScalar(1.05); const dxp = P.pos.x + dx * dist, dzp = P.pos.z + dz * dist; doyen.position.set(dxp, this.campus.collision.groundHeight(dxp, dzp), dzp); doyen.rotation.y = Math.atan2(-dx, -dz);
    this.scene.add(doyen); this.doyen = doyen;
    const medal = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 36).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffc928, metalness: 0.9, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.4 }));
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.012), new THREE.MeshStandardMaterial({ color: 0xc0262d })); rib.position.y = 0.28; medal.add(disc, rib); medal.visible = false; this.scene.add(medal); this.medal = medal;
    P.camOverride = { pos: new THREE.Vector3(dxp - dx * 3.2 + 0.0, doyen.position.y + 1.65, dzp - dz * 3.2), target: new THREE.Vector3(dxp, doyen.position.y + 1.55, dzp), fov: 45 };
    P.avatar.visible = false; this.hud.transition('', '', false);
    const lines = ['Félicitations, courageux étudiant ! Tu as vaincu tous les monstres qui menaçaient la FST.',
      'Au nom de toute la faculté, je te remercie du fond du cœur.', 'Pour ton courage, je te remets cette médaille d\'or.'];
    let i = 0, ch = 0; const dlg = this.hud.dialog;
    const type = () => { if (this.phase !== 'end') return; ch++; dlg(DEAN_LABEL, lines[i].slice(0, ch), '[K] / clic : continuer'); if (ch < lines[i].length) setTimeout(type, 28); };
    const next = () => { if (this.step === 'fin') return; if (ch < lines[i].length) { ch = lines[i].length; dlg(DEAN_LABEL, lines[i], '[K] / clic : continuer'); return; }
      i++; if (i >= lines.length) { this.finale(); return; } ch = 0; if (i === 2) medal.visible = true; type(); };
    this.endNext = next; type();
    this._medalT = 0;
  }
  finale() {
    this.step = 'fin'; if (document.exitPointerLock) document.exitPointerLock(); this.hud.dialog(null); this.hud.transition('', '', false);
    showEnd({ time: this.playTime, deaths: this.deaths, monsters: this.kills + STAGES, bosses: STAGES, diamonds: this.earned });
  }

  // ---- items ----------------------------------------------------------------------------------------------------------------------
  useItem() {   // right click: eat / drink / reload
    if (this.act || this.cdAtk > 0 && false) return;
    const s = this.inv.current; if (!s) return; const it = ITEMS[s.id];
    if (it.type === 'food') { if (this.hunger >= MAXH && !it.effect) { this.say('Vous n\'avez pas faim.', 1200); return; } this.act = { type: 'eat', t: 0, dur: 2, slot: this.inv.sel, id: s.id }; this._actSnd = audio.sfx('eat', { jitter: 0.02 }); }
    else if (it.type === 'potion') { this.act = { type: 'drink', t: 0, dur: 2, slot: this.inv.sel, id: s.id }; this._actSnd = audio.sfx('drink', { jitter: 0.02 }); }
    else if (it.type === 'gun') { if ((s.mag ?? it.mag) >= it.mag) return; this.act = { type: 'reload', t: 0, dur: 1.5, slot: this.inv.sel, id: s.id }; this._actSnd = audio.sfx('gun_reload', { jitter: 0.02 }); }
    else if (it.type === 'pearl') this.throwPearl();
  }
  _finishAct() {
    const a = this.act, s = this.inv.slots[a.slot]; this.act = null; if (!s || s.id !== a.id) return; const it = ITEMS[s.id];
    if (a.type === 'eat') { this.hunger = Math.min(MAXH, this.hunger + it.hunger); if (it.effect) this.fx[it.effect[0]] = it.effect[1]; this.inv.take(a.slot); }
    else if (a.type === 'drink') { this.fx[it.effect[0]] = it.effect[1]; this.inv.take(a.slot); if (it.effect[0] === 'regeneration') audio.sfx('regen'); }
    else if (a.type === 'reload') s.mag = it.mag;
  }
  attack() {   // left click: use the item as a weapon (aim with the crosshair)
    if (this.cdAtk > 0 || this.act || this.player.dead || this.phase === 'dead' || this.phase === 'end') return;
    const P = this.player, s = this.inv.current, it = s && ITEMS[s.id], mul = this.fx.strength > 0 ? 2 : 1, dir = P.lookDir(), inside = this.worlds.inside;
    const cam = this.camera.position, cdir = new THREE.Vector3(); this.camera.getWorldDirection(cdir);
    if (it && it.type === 'gun') {
      if ((s.mag ?? it.mag) <= 0) { this.say('Chargeur vide — clic droit pour recharger', 1500); this.cdAtk = 0.3; audio.sfx('gun_empty'); return; }
      audio.sfx('gun_shot'); s.mag = (s.mag ?? it.mag) - 1; this.cdAtk = 0.35; this.swing = 0.6; P.facing = P.camYaw;
      const spent = s.mag <= 0 ? this.inv.sel : -1, finish = () => { if (spent >= 0) { this.inv.slots[spent] = null; this.say('Gun vide : elle disparaît', 1500); } };
      if (inside) { finish(); return; }
      const col = this.campus.collision; let range = 90; col.playerY = 0;
      for (let t = 1; t < 90; t += 1) { if (col.blocked(cam.x + cdir.x * t, cam.z + cdir.z * t, 0.05) && cam.y + cdir.y * t < 4) { range = t; break; } } col.playerY = P.pos.y;
      const h = this.enemies.rayHit(cam, cdir, range), end = cam.clone().addScaledVector(cdir, h ? h.t : Math.min(range, 50));
      const hand = P.eye().add(new THREE.Vector3(cdir.z * 0.25, -0.3, -cdir.x * 0.25));
      this.enemies.fxTracer(hand, end);
      if (h) { this.enemies.hurtEnemy(h.e, it.dmg * mul, P.pos); audio.sfx('hit_flesh', { at: h.e, vol: 0.7, ref: 30 }); }
      finish(); return;
    }
    if (it && it.type === 'pearl') return;
    if (it && (it.type === 'food' || it.type === 'potion')) return;
    this.cdAtk = 0.45; this.swing = 1; P.facing = P.camYaw; audio.sfx('sword_swing', { vol: it && it.type === 'sword' ? 1 : 0.5 });
    if (inside || this.phase !== 'play') return;
    const dmg = (it && it.type === 'sword' ? it.dmg : 1) * mul;
    const h = this.enemies.rayHit(cam, cdir, 16);   // the crosshair must be on the target (reach doubled: 5.4 m)
    if (h && Math.hypot(h.e.x - P.pos.x, h.e.z - P.pos.z) <= h.e.r + 5.4) { this.enemies.hurtEnemy(h.e, dmg, P.pos); audio.sfx(it && it.type === 'sword' ? 'sword_hit' : 'hit_flesh', { at: h.e, ref: 30 }); }
  }
  throwPearl() {
    if (this.worlds.inside) { this.say('Impossible de lancer ici.', 1200); return; }
    const P = this.player, o = P.eye(), d = P.lookDir(), s = this.inv.current;
    const mesh = makeModel('ender_pearl'); mesh.scale.setScalar(1.6); mesh.position.copy(o); this.scene.add(mesh);
    this.pearl = { mesh, pos: o.clone().addScaledVector(d, 0.6), vel: d.clone().multiplyScalar(22).add(new THREE.Vector3(0, 2.5, 0)), t: 0 };
    this.inv.take(this.inv.sel); this.cdAtk = 0.5; this.swing = 1; void s; audio.sfx('pearl_throw');
  }
  _updatePearl(dt) {
    const p = this.pearl; if (!p) return; const col = this.campus.collision;
    let land = false, last = p.pos.clone();
    for (let i = 0; i < 3 && !land; i++) {
      const h = dt / 3; p.vel.y -= 16 * h; last.copy(p.pos); p.pos.addScaledVector(p.vel, h);
      const g = col.groundHeight(p.pos.x, p.pos.z); col.playerY = 0;
      if (p.pos.y <= g + 0.1 || (col.blocked(p.pos.x, p.pos.z, 0.1) && p.pos.y < 8)) land = true; col.playerY = this.player.pos.y;
    }
    p.t += dt; p.mesh.position.copy(p.pos); if (Math.random() < 0.6) this.enemies.fxPuff(p.pos.x, p.pos.y, p.pos.z, 0x7a3cff, 0.6);
    if (land || p.t > 6) {
      this.scene.remove(p.mesh); this.pearl = null; audio.sfx('pearl_teleport');
      const [x, z] = col.resolve(last.x, last.z, 0.4);
      this.enemies.fxPuff(this.player.pos.x, this.player.pos.y + 1, this.player.pos.z, 0x7a3cff, 3);
      this.player.teleport(x, z, this.player.camYaw); this.enemies.fxPuff(x, this.player.pos.y + 1, z, 0x7a3cff, 3);
    }
  }

  // ---- frame ------------------------------------------------------------------------------------------------------------------------
  _syncHeld() {
    const s = this.inv.current, id = s ? s.id : null;
    if (id !== this._heldId) {
      this._heldId = id;
      for (const g of [this.fp, this.tp]) while (g.children.length) g.remove(g.children[0]);
      if (id) { const a = makeModel(id), b = makeModel(id); this.fp.add(a); this.tp.add(b); }
    }
    const fpOn = this.player.view === 'first' && !this.player.camOverride;
    this.fp.visible = fpOn; this.tp.visible = this.player.view !== 'first';
    const sw = Math.sin(Math.min(1, this.swing) * Math.PI);
    this.fp.scale.setScalar(0.6); this.fp.rotation.set(-0.5 - sw * 1.1, 0.35, 0.25); this.fp.position.set(0.34, -0.36 + sw * 0.05, -0.6 - sw * 0.15);
    this.tp.rotation.set(0, 0, 0);
    this.player.swingAmt = sw;
    if (this.act && this.act.type !== 'reload') {
      const a = Math.min(1, this.act.t / 0.35), bob = Math.sin(this.act.t * 16) * 0.025, k = this.act.t / this.act.dur;
      this.fp.position.set(0.34 - 0.3 * a, -0.36 + 0.2 * a + bob, -0.6 + 0.15 * a); this.fp.rotation.set(-0.5 + 0.2 * a, 0.35 - 0.35 * a, 0.25 + (this.act.type === 'drink' ? 0.9 * a : 0));
      if (this.act.type === 'eat') this.fp.scale.setScalar(0.6 * (1 - 0.45 * k)); else this.fp.scale.setScalar(0.6);
    }
  }
  update(dt) {
    const P = this.player, inside = this.worlds.inside;
    this.hud.setVisible(!this.worlds.mode); this.hud.root.classList.toggle('cine', this.phase === 'end' || this.phase === 'prologue' || this.phase === 'finale');
    { const hn = document.getElementById('hint'); if (hn) hn.style.visibility = (this.phase === 'end' || this.phase === 'prologue' || this.phase === 'finale') ? 'hidden' : ''; }
    if (!this.paused && !this.clockStop && this.phase !== 'lobby' && this.phase !== 'end' && this.phase !== 'finale') this.playTime += dt;
    this._fxStep(dt); if (this.phase === 'finale') this._finaleUpdate(dt);
    this.enemies.setVisible(!inside);
    if (this.cdAtk > 0) this.cdAtk -= dt; if (this.swing > 0) this.swing = Math.max(0, this.swing - dt * 3.2);
    if (this.mouse[0] && !this.busy && !this.invOpen) this.attack();
    // hunger and regeneration
    if (this.phase === 'play' || this.phase === 'intro' || this.phase === 'trans') {
      this.hungerT += dt; if (this.hungerT >= 30) { this.hungerT = 0; this.hunger = Math.max(0, this.hunger - 1); }
      if (this.hunger >= MAXH && this.health < MAXH) { this.regenT += dt * (this.fx.regeneration > 0 ? 2 : 1); if (this.regenT >= 2.5) { this.regenT = 0; this.heal(1); } } else this.regenT = 0;
    }
    for (const k in this.fx) { if (this.fx[k] > 0) this.fx[k] -= dt; if (this.fx[k] <= 0) delete this.fx[k]; }
    P.speedMul = this.fx.speed > 0 ? 2 : 1;
    const invis = this.fx.invisibility > 0;
    if (invis !== this._invis) { this._invis = invis; P.avatar.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = invis ? 0.18 : 1; o.material.needsUpdate = true; } }); }
    if (this.act) { this.act.t += dt; if (this.act.slot !== this.inv.sel) this.act = null; else if (this.act.t >= this.act.dur) this._finishAct(); }
    if (!this.act && this._actSnd) { this._actSnd.stop(0.12); this._actSnd = null; }
    P.eating = !!this.act && this.act.type !== 'reload';
    audio.music(this.musicFor(), this.phase === 'intro');   // derived from the state every frame (never a stored value that could go stale)
    this._syncHeld(); this._updatePearl(dt);
    // enemies / stage
    if (!inside && (this.phase === 'play' || this.phase === 'intro')) this.enemies.update(dt, { x: P.pos.x, y: P.pos.y, z: P.pos.z }, { invisible: invis });
    else if (!inside) this.enemies.updateProj(0, P.pos);
    // darkness (Nasserdine)
    if (this.darkT > 0) this.darkT -= dt;
    const want = this.darkT > 0 && !inside ? 1 : 0; this.dark += (want - this.dark) * Math.min(1, dt * 2);
    if (this.dark > 0.01 || this._wasDark) {
      this.sun.intensity = this.base.sun * (1 - 0.92 * this.dark); if (!inside) this.hemi.intensity = this.base.hemi * (1 - 0.88 * this.dark); this._wasDark = this.dark > 0.01;
      this.hud.dark(this.dark > 0.5);
      if (!this._wasDark) { this.sun.intensity = this.base.sun; this.hemi.intensity = this.base.hemi; }
    }
    this.hud.boss(!inside && this.enemies.boss && !this.enemies.boss.dead && this.phase !== 'trans' ? this.enemies.boss : null, this.stage, STAGES, this.enemies.boss ? Math.hypot(this.enemies.boss.x - P.pos.x, this.enemies.boss.z - P.pos.z) : 0);
    this._ft = (this._ft || 0) + dt; if (this._ft > 0.05) { this._ft = 0; this.hud.stat(this); if (!inside) this.drawMini(); } this.hud.mini.style.display = inside || this.phase === 'end' || this.phase === 'finale' || !this.hasMap ? 'none' : 'block';
    this._guide(inside); if (this.phase === 'ready' && !inside) this.startStage(0);
    // ending cutscene
    if (this.phase === 'end' && this.medal && this.medal.visible) { this._medalT += dt; const c = this.player.camOverride; this.medal.position.set(c.target.x + (c.pos.x - c.target.x) * 0.2, c.target.y - 0.35 + Math.sin(this._medalT * 2) * 0.03, c.target.z + (c.pos.z - c.target.z) * 0.2); this.medal.rotation.y += dt * 2; }
  }
}
installFinale(Game);
