import * as THREE from 'three';
import { U } from '../architecture/units.js';

const WALK = 4.0, RUN = 8.0, JUMP = 6.0, GRAV = 20, STEP_UP = 0.55;

/** Third-person character: camera-relative ZQSD (AZERTY), Shift to run, Space to jump, slides along walls, climbs steps. */
export class Player {
  constructor(collision, bounds) {
    this.c = collision;
    this.bounds = bounds;
    this.pos = new THREE.Vector3();
    this.vy = 0;
    this.grounded = true;
    this.camYaw = 0;          // 0 = looking north (-z)
    this.camPitch = 0.28;     // >0: camera above looking down, <0: looking up at the sky (free, +-1.5 rad)
    this.view = 'third';      // 'third' | 'first' (V)
    this.sens = 1; this.invertY = false; this.baseFov = 55; this.bobScale = 1; this.keymap = { forward: 'z', back: 's', left: 'q', right: 'd', run: 'shift', jump: ' ' };
    this.speedMul = 1; this.shake = 0; this.dead = false;
    this.camDist = 6.2;
    this.ceilingFn = null;
    this.camOverride = null;
    this.ceilingY = Infinity;   // interiors: the follow camera must stay under the ceiling
    this.facing = 0;
    this.keys = new Set();
    this.speed = 0;
    this.phase = 0;
    this.avatar = this._makeAvatar();
    this.avatar.visible = false;
    this._cam = new THREE.Vector3();
    this._camInit = false;
  }

  _makeAvatar() {
    const g = new THREE.Group();
    const mat = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const jacket = mat(0x2f6fd0), jacketD = mat(0x24569f), skin = mat(0xe0b48c, 0.6), trousers = mat(0x2a2f3a), hair = mat(0x2a1d14, 0.9), shoe = mat(0xf0f0ee, 0.5), sole = mat(0x3a3a3a), bag = mat(0xb3402f), dark = mat(0x111111, 0.4), white = mat(0xffffff, 0.3);
    const add = (parent, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; parent.add(o); return o; };
    const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
    const sph = (r) => new THREE.SphereGeometry(r, 14, 10);
    const grp = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };

    this.body = grp(g, 0, 0.95, 0);                       // pelvis pivot: everything above leans / bobs with it
    this.upper = grp(this.body, 0, 0, 0);
    add(this.upper, cap(0.2, 0.3), jacket, 0, 0.3, 0, 1.12, 1, 0.78);                 // torso
    add(this.upper, new THREE.CylinderGeometry(0.215, 0.2, 0.08, 14), jacketD, 0, 0.02, 0, 1.12, 1, 0.8);   // hem
    add(this.upper, new THREE.CylinderGeometry(0.1, 0.12, 0.1, 12), jacketD, 0, 0.66, 0);                  // collar
    add(this.upper, cap(0.055, 0.06), skin, 0, 0.72, 0);                                                    // neck
    this.head = grp(this.upper, 0, 0.9, 0);
    add(this.head, sph(0.16), skin, 0, 0, 0, 0.92, 1.05, 0.98);
    add(this.head, new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hair, 0, 0.02, 0.01, 0.95, 1.05, 1.0);   // hair cap
    add(this.head, sph(0.04), skin, 0, -0.01, -0.16, 1, 0.9, 0.8);                                         // nose
    for (const sx of [-1, 1]) {
      add(this.head, sph(0.03), white, sx * 0.065, 0.025, -0.145, 1, 1, 0.5); add(this.head, sph(0.017), dark, sx * 0.065, 0.025, -0.165);   // eyes
      add(this.head, new THREE.BoxGeometry(0.07, 0.014, 0.014), hair, sx * 0.065, 0.08, -0.15);                                              // brows
      add(this.head, sph(0.035), skin, sx * 0.155, 0, 0, 0.5, 1, 1);                                                                          // ears
    }
    add(this.head, new THREE.BoxGeometry(0.07, 0.012, 0.012), mat(0x9a4a3a), 0, -0.07, -0.15);              // mouth
    add(this.upper, new THREE.BoxGeometry(0.34, 0.42, 0.14), bag, 0, 0.32, 0.22);                           // backpack (on the back = +z)
    add(this.upper, new THREE.BoxGeometry(0.28, 0.16, 0.05), mat(0x8e3123), 0, 0.2, 0.3);
    for (const sx of [-1, 1]) add(this.upper, new THREE.BoxGeometry(0.05, 0.4, 0.04), mat(0x222222), sx * 0.12, 0.38, 0.1);   // straps

    const limb = (side, hipY, hipX) => {
      const hip = grp(this.body, side * hipX, hipY, 0), knee = grp(hip, 0, -0.45, 0);
      add(hip, cap(0.092, 0.28), trousers, 0, -0.22, 0);
      add(knee, cap(0.08, 0.3), trousers, 0, -0.22, 0);
      const foot = grp(knee, 0, -0.46, 0);
      add(foot, new THREE.BoxGeometry(0.15, 0.09, 0.3), shoe, 0, 0.04, -0.05); add(foot, new THREE.BoxGeometry(0.155, 0.035, 0.31), sole, 0, -0.005, -0.05);
      return { hip, knee, foot };
    };
    this.legL = limb(-1, 0, 0.11); this.legR = limb(1, 0, 0.11);
    const arm = (side) => {
      const sh = grp(this.upper, side * 0.3, 0.55, 0), el = grp(sh, 0, -0.29, 0);
      add(sh, sph(0.075), jacket, 0, 0, 0);
      add(sh, cap(0.065, 0.2), jacket, 0, -0.14, 0);
      add(el, cap(0.058, 0.2), jacket, 0, -0.13, 0);
      add(el, sph(0.055), skin, 0, -0.3, 0);
      return { sh, el };
    };
    this.armL = arm(-1); this.armR = arm(1);
    return g;
  }

  teleport(x, z, yaw = 0) {
    this.pos.set(x, this.c.groundHeight(x, z), z);
    this.vy = 0; this.vx = 0; this.vz = 0; this.grounded = true; this.camYaw = yaw; this.facing = yaw; this._camInit = false;
    this.avatar.position.copy(this.pos); this.avatar.rotation.y = yaw;
  }

  /** mouse deltas are accumulated and applied in full once per frame (constant sensitivity); bogus spikes are dropped */
  look(dx, dy) {
    if (Math.abs(dx) > 300 || Math.abs(dy) > 300) return;   // pointer-lock glitch (cursor warp): ignore
    this._lx = (this._lx || 0) + dx; this._ly = (this._ly || 0) + dy;
  }
  _applyLook() {
    const ax = Math.max(-160, Math.min(160, this._lx || 0)), ay = Math.max(-160, Math.min(160, this._ly || 0));
    this._lx = 0; this._ly = 0;
    this.camYaw -= ax * 0.0016 * this.sens;
    this.camPitch = Math.max(-1.5, Math.min(1.5, this.camPitch + ay * 0.0016 * this.sens * (this.invertY ? -1 : 1)));
  }
  /** unit vector the player looks along (camera direction) */
  lookDir(out = new THREE.Vector3()) {
    const lp = -this.camPitch, c = Math.cos(lp);
    return out.set(-Math.sin(this.camYaw) * c, Math.sin(lp), -Math.cos(this.camYaw) * c);
  }
  eye(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + 1.62, this.pos.z); }

  update(dt, camera) {
    if (this.camOverride) {   // first-person activity (board, PC): the camera is driven from outside, the avatar stays put
      const o = this.camOverride;
      if (Math.abs(camera.fov - o.fov) > 0.01) { camera.fov = o.fov; camera.updateProjectionMatrix(); }
      camera.position.copy(o.pos); camera.lookAt(o.target);
      return;
    }
    this._applyLook();
    const k = this.keys;
    const km = this.keymap, run = k.has(km.run);
    const fwd = (k.has(km.forward) || k.has('arrowup') ? 1 : 0) - (k.has(km.back) || k.has('arrowdown') ? 1 : 0);
    const str = (k.has(km.right) ? 1 : 0) - (k.has(km.left) ? 1 : 0);
    if (this.dead) { k.clear(); }

    // momentum: ramp up quickly, glide a little after the keys are released (smooth braking)
    this.vx = this.vx || 0; this.vz = this.vz || 0;
    let tx = 0, tz = 0;
    if (fwd || str) {
      const sp = (run ? RUN : WALK) * this.speedMul;
      const fx = -Math.sin(this.camYaw), fz = -Math.cos(this.camYaw), rx = Math.cos(this.camYaw), rz = -Math.sin(this.camYaw);
      let dx = fx * fwd + rx * str, dz = fz * fwd + rz * str;
      const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      tx = dx * sp; tz = dz * sp;
      this.facing = lerpAngle(this.facing, Math.atan2(-dx, -dz), Math.min(1, dt * 12));
    }
    const kk = (tx || tz) ? 11 : 4.2, f = 1 - Math.exp(-kk * dt);
    this.vx += (tx - this.vx) * f; this.vz += (tz - this.vz) * f;
    if (!(tx || tz) && Math.hypot(this.vx, this.vz) < 0.15) { this.vx = 0; this.vz = 0; }
    const spd = Math.hypot(this.vx, this.vz);
    let moving = false;
    if (spd > 0.05) {
      const total = spd * dt, steps = Math.max(1, Math.ceil(total / 0.2));
      for (let i = 0; i < steps; i++) this._tryMove(this.pos.x + (this.vx * dt) / steps, this.pos.z + (this.vz * dt) / steps);
      moving = spd > 0.4;
    }
    this.speed = spd;

    if (k.has(km.jump) && this.grounded) { this.vy = JUMP; this.grounded = false; }
    this.vy -= GRAV * dt;
    this.pos.y += this.vy * dt;
    const gh = this.c.groundHeight(this.pos.x, this.pos.z);
    if (this.pos.y <= gh) { this.pos.y = gh; this.vy = 0; this.grounded = true; } else if (this.pos.y > gh + 0.05) this.grounded = false;

    // animation: blended idle / walk / run / jump, knees and elbows bend, body bobs and leans into the run
    const running = moving && run;
    this.avatar.visible = this.view !== 'first';
    this.mv = (this.mv || 0) + ((moving ? 1 : 0) - (this.mv || 0)) * Math.min(1, dt * 10);
    this.rb = (this.rb || 0) + ((running ? 1 : 0) - (this.rb || 0)) * Math.min(1, dt * 6);
    this.air = (this.air || 0) + ((this.grounded ? 0 : 1) - (this.air || 0)) * Math.min(1, dt * 12);
    this.phase += dt * (moving ? this.speed * 1.3 : 0);
    if (this.onStep) {   // footsteps: one per stride while on the ground
      if (moving && this.grounded) { this._sd = (this._sd || 0) + this.speed * dt; const stride = running ? 2.3 : 1.65; if (this._sd >= stride) { this._sd = 0; this.onStep(running); } } else if (!moving) this._sd = (this._sd || 0) * 0.5 + 0.8;
    }
    this.idle = (this.idle || 0) + dt;
    const p = this.phase, mv = this.mv * (1 - this.air), rb = this.rb, A = 0.55 + 0.4 * rb;
    const leg = (L, ph, sgn) => {
      const hip = Math.sin(ph) * A, knee = -Math.max(0, Math.cos(ph)) * (0.9 + 0.7 * rb);
      L.hip.rotation.x = hip * mv + (-0.55 * sgn) * this.air;
      L.knee.rotation.x = knee * mv + (sgn > 0 ? -0.9 : -0.2) * this.air;
      L.foot.rotation.x = -knee * 0.35 * mv;
    };
    leg(this.legL, p, 1); leg(this.legR, p + Math.PI, -1);
    const armSwing = (a, ph, sgn) => {
      a.sh.rotation.x = -Math.sin(ph) * (0.5 + 0.5 * rb) * mv + (-2.1) * this.air * (sgn > 0 ? 1 : 0.8) + Math.sin(this.idle * 1.6 + sgn) * 0.03 * (1 - mv);
      a.el.rotation.x = (0.25 + 0.95 * rb + Math.max(0, Math.sin(ph)) * 0.3) * mv + 0.12 * (1 - mv) + 0.6 * this.air;
      a.sh.rotation.z = sgn * (0.06 + 0.35 * this.air);
    };
    armSwing(this.armL, p, -1); armSwing(this.armR, p + Math.PI, 1);
    this.eat = (this.eat || 0) + ((this.eating ? 1 : 0) - (this.eat || 0)) * Math.min(1, dt * 9);
    if (this.eat > 0.01) { this.armR.sh.rotation.x += this.eat * 1.15; this.armR.sh.rotation.z -= this.eat * 0.25; this.armR.el.rotation.x = Math.max(this.armR.el.rotation.x, this.eat * (1.75 + Math.sin(this.idle * 16) * 0.18)); this.head.rotation.x += Math.sin(this.idle * 16) * 0.06 * this.eat; }
    if (this.swingAmt) { this.armR.sh.rotation.x += this.swingAmt * 2.1; this.armR.el.rotation.x = Math.max(this.armR.el.rotation.x, 0.3); }
    const bob = Math.abs(Math.sin(p)) * (0.035 + 0.04 * rb) * mv, breathe = Math.sin(this.idle * 2.2) * 0.006 * (1 - mv);
    this.body.position.y = 0.95 + bob + breathe - 0.0;
    this.body.position.y -= (0.04 + 0.05 * rb) * mv * 0.5;
    this.upper.rotation.x = -(0.04 + 0.2 * rb) * mv - 0.1 * this.air;
    this.upper.rotation.y = Math.sin(p) * 0.12 * mv;
    this.head.rotation.x = (0.04 + 0.18 * rb) * mv;
    this.head.rotation.y = -Math.sin(p) * 0.06 * mv;
    this.avatar.position.copy(this.pos);
    this.avatar.rotation.y = this.facing;
    // wider field of view when running
    const wantFov = this.baseFov + 6 * rb;
    if (!this._fov) this._fov = this.baseFov;
    this._fov += (wantFov - this._fov) * Math.min(1, dt * 5);
    this._bob = (this._bob || 0) + dt * (moving ? this.speed * 1.55 : 0);
    const bm = this.mv * (1 - this.air) * (1 + 0.6 * rb) * this.bobScale;                       // view bobbing amount
    this._bobAmt = bm;
    camera.fov = this._fov; camera.updateProjectionMatrix();   // view bobbing sways the camera only: the FOV never pulses

    // camera: free look (yaw/pitch). First person = eyes; third person = behind the player along the view direction, kept out of walls
    const dir = this.lookDir(this._dir || (this._dir = new THREE.Vector3()));
    let cam;
    if (this.view === 'first') {
      cam = this.eye(this._eye || (this._eye = new THREE.Vector3()));
      const cy = this.ceilingFn ? this.ceilingFn(cam.x, cam.z) : this.ceilingY;
      if (cy < 1e6) cam.y = Math.min(cam.y, cy - 0.15);
      this._camInit = false;
      camera.position.copy(cam);
    } else {
      const head = new THREE.Vector3(this.pos.x, this.pos.y + 1.6, this.pos.z);
      const OFF = 0.7;   // camera pushed to the right so the character sits left of the aim crosshair
      const want = new THREE.Vector3(head.x - dir.x * this.camDist + Math.cos(this.camYaw) * OFF, head.y - dir.y * this.camDist, head.z - dir.z * this.camDist - Math.sin(this.camYaw) * OFF);
      let t = 1;
      for (let i = 1; i <= 14; i++) {
        const f = i / 14, x = head.x + (want.x - head.x) * f, z = head.z + (want.z - head.z) * f, y = head.y + (want.y - head.y) * f;
        if (this.c.blocked(x, z, 0.25) && y < 12) { t = Math.max(0.12, (i - 1.5) / 14); break; }
      }
      const target = new THREE.Vector3(head.x + (want.x - head.x) * t, head.y + (want.y - head.y) * t, head.z + (want.z - head.z) * t);
      target.y = Math.max(target.y, this.c.groundHeight(target.x, target.z) + 0.4);
      const cy = this.ceilingFn ? this.ceilingFn(target.x, target.z) : this.ceilingY;
      if (cy < 1e6) target.y = Math.min(target.y, cy - 0.25);
      this._cam.copy(target); this._camInit = true;
      camera.position.copy(this._cam);
    }
    if (this._bobAmt > 0.001) {   // view bobbing: vertical step bounce + gentle sway and roll
      const bm = this._bobAmt, ph = this._bob, f = this.view === 'first' ? 1 : 0.45;
      camera.position.y += Math.abs(Math.sin(ph)) * 0.07 * bm * f - 0.03 * bm * f;
      camera.position.x += Math.cos(this.camYaw) * Math.sin(ph) * 0.035 * bm * f; camera.position.z -= Math.sin(this.camYaw) * Math.sin(ph) * 0.035 * bm * f;
    }
    if (this.shake > 0.001) { camera.position.x += (Math.random() - 0.5) * this.shake; camera.position.y += (Math.random() - 0.5) * this.shake; camera.position.z += (Math.random() - 0.5) * this.shake; this.shake *= Math.max(0, 1 - dt * 4); }
    camera.lookAt(camera.position.x + dir.x, camera.position.y + dir.y, camera.position.z + dir.z);
    if (this._bobAmt > 0.001) camera.rotateZ(Math.sin(this._bob) * 0.006 * this._bobAmt);
  }

  _tryMove(nx, nz) {
    this.c.playerY = this.pos.y;
    const R = U.avatarR, b = this.bounds;
    nx = Math.max(b.x0, Math.min(b.x1, nx)); nz = Math.max(b.z0, Math.min(b.z1, nz));
    const [rx, rz] = this.c.resolve(nx, nz, R);
    const gh = this.c.groundHeight(rx, rz);
    if (gh - this.pos.y > STEP_UP) return false;   // too tall to step onto
    this.pos.x = rx; this.pos.z = rz;
    return true;
  }
}

function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
