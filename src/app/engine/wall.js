/* =====================================================================
   HUNG UP TO DRY. Reference behaviour. No libraries.
   hangWall(room) brings the wall to life and returns a function that
   stops it. It only ever changes styles, attributes and text: every
   element is already in the HTML, so the page reads fine without it.

   Parts: wind > cords > papers > switchboard > Pintu > small objects.
   ===================================================================== */
export function hangWall(room) {
  const q = (s, el = room) => el.querySelector(s);
  const qa = (s, el = room) => Array.from(el.querySelectorAll(s));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const undo = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); undo.push(() => el.removeEventListener(ev, fn, opt)); };
  const later = (fn, ms) => { const id = setTimeout(fn, ms); undo.push(() => clearTimeout(id)); return id; };
  const store = {
    get(k) { try { return localStorage.getItem('wall.' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('wall.' + k, v); } catch (e) { /* private window: fine */ } },
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const pinned = q('.pin.live'), pintu = q('.pintu'), eyes = qa('.pupils'), lids = qa('.eyes');
  let off = false, seat = null, step = '', blink = 2.5; // Pintu: off duty? where is he sitting? what did he last say?

  /* ---------- wind ----------------------------------------------------
     fan 0..5 sets a target, wind eases towards it. With reduced motion the
     fan starts at 1 and the air is still until the visitor turns it up. */
  const SPEED = [0, 0.24, 0.52, 0.95, 1.55, 2.3];
  let fan = calm.matches ? 1 : 2, asked = false, wind = 0, time = 0, bladeAngle = 20;
  const target = () => (calm.matches && !asked ? 0 : SPEED[fan]);
  const noise = (s) => Math.sin(s) * 0.5 + Math.sin(s * 1.73 + 1.3) * 0.3 + Math.sin(s * 2.91 + 0.7) * 0.2;
  const gust = (x) => 0.62 + 0.38 * noise(time * (0.5 + wind * 0.5) - x * 0.0016); // rolls left to right along the wall

  /* ---------- cords ---------------------------------------------------
     A string loaded at the pins hangs in straight runs between them (solve).
     On top of that rest shape, a damped wave carries plucks and tugs. */
  const N = 56;
  class Cord {
    constructor(svg, host, papers) {
      this.svg = svg; this.host = host; this.long = svg.classList.contains('main'); /* one string for the whole row, or a short one per paper */ this.papers = papers; this.base = 40; this.live = true; this.past = 0;
      this.paths = qa('path', svg);
      this.rest = new Float32Array(N + 1); this.u = new Float32Array(N + 1); this.v = new Float32Array(N + 1);
      this.measure();
    }
    measure() { this.w = this.host.clientWidth || 1; this.past = this.long ? 220 : 0; this.step = (this.w + this.past * 2) / N; this.solve(); }
    solve() {
      const load = new Float32Array(N + 1).fill(0.05);
      let mass = 0;
      for (const p of this.papers) {
        if (p.down) continue;
        const pins = p.livePins(); mass += p.mass;
        for (const k of pins) {
          const s = clamp((p.left + p.dx + k.x + this.past) / this.step, 1, N - 1.001), i = Math.floor(s), f = s - i, m = p.mass / pins.length;
          load[i] += m * (1 - f); load[i + 1] += m * f;
        }
      }
      const c = new Float32Array(N + 1), d = new Float32Array(N + 1), y = this.rest; // Thomas algorithm: -y[i-1] + 2y[i] - y[i+1] = load
      for (let i = 1; i < N; i++) { const m = 2 - (i > 1 ? c[i - 1] : 0); c[i] = 1 / m; d[i] = (load[i] + (i > 1 ? d[i - 1] : 0)) / m; }
      for (let i = N - 1; i > 0; i--) y[i] = d[i] + c[i] * (i < N - 1 ? y[i + 1] : 0);
      let top = 0; for (let i = 1; i < N; i++) top = Math.max(top, y[i]);
      const dip = Math.min(7 + mass * 6.5, this.long ? 31 : 17) / (top || 1);
      for (let i = 1; i < N; i++) y[i] *= dip;
    }
    tick() {
      const u = this.u, v = this.v;
      for (let i = 1; i < N; i++) v[i] += (u[i - 1] - 2 * u[i] + u[i + 1]) * 0.36 - u[i] * 0.004;
      const gale = wind > 1 ? (wind - 1) * 0.05 : 0;
      for (let i = 1; i < N; i++) { v[i] = v[i] * 0.982 + (gale ? gale * noise(time * 5 - i * 0.55) : 0); u[i] += v[i]; }
      for (const p of this.papers) if (p.pull > 0 && !p.down) for (const k of p.livePins()) this.push((p.left + p.dx + k.x), p.pull, true);
    }
    push(x, amount, hold) {
      const i = Math.round(clamp((x + this.past) / this.step, 2, N - 2));
      for (let j = -2; j <= 2; j++) { const n = i + j; if (n < 1 || n >= N) continue; const f = 1 - Math.abs(j) * 0.16; if (hold) { this.u[n] = amount * f; this.v[n] = 0; } else this.v[n] += amount * f; }
    }
    at(x) { const s = clamp((x + this.past) / this.step, 0, N - 0.001), i = Math.floor(s), f = s - i; return (this.rest[i] + this.u[i]) * (1 - f) + (this.rest[i + 1] + this.u[i + 1]) * f; }
    draw() {
      let d = 'M' + -this.past + ' ' + this.base;
      for (let i = 1; i <= N; i++) d += 'L' + (i * this.step - this.past).toFixed(1) + ' ' + (this.base + this.rest[i] + this.u[i]).toFixed(1);
      for (const p of this.paths) p.setAttribute('d', d);
    }
  }

  /* ---------- papers --------------------------------------------------
     A paper is 1 to 4 nested bands, each hinged to the one above it, so a
     gust travels down the sheet and the text stays real text. */
  class Paper {
    constructor(el, i) {
      this.el = el; this.i = i; this.mass = +el.dataset.mass || 1; this.stiff = +el.dataset.stiff || 0; this.peel = +el.dataset.peel || 0;
      this.sheet = q('.sheet', el); this.bands = qa('.band', el); this.faces = this.bands.map((b) => b.firstElementChild);
      this.lits = this.faces.map((f) => q(':scope > .lit', f));
      this.near = q('.shadow:not(.far)', el); this.far = q('.shadow.far', el);
      this.pins = qa('.pin', el).map((node) => ({ node, x: 0, out: false }));
      this.a = this.bands.map(() => 0); this.v = this.bands.map(() => 0);
      this.phase = i * 2.4; this.dx = 0; this.vx = 0; this.pull = 0; this.turn = 0; this.spin = 0; this.down = false; this.cord = null; this.home = true;
    }
    livePins() { return this.pins.filter((p) => !p.out); }
    measure() {
      this.left = this.el.offsetLeft; this.w = this.el.offsetWidth; this.h = this.el.offsetHeight;
      this.heights = this.faces.map((f) => f.offsetHeight);
      this.give = 0.3 + 0.7 * Math.min(1, 460 / Math.max(1, this.h)); // a big sheet is heavy and barely lifts
      if (!this.peel) this.sheet.style.perspective = Math.round(Math.max(880, this.h * 2.1)) + 'px';
      for (const p of this.pins) p.x = parseFloat(getComputedStyle(p.node).left) || this.w / 2;
    }
    tick(dt) {
      const breeze = wind * gust(this.left + this.dx) * this.give / (1 + this.stiff * 3), beat = (2.1 + wind * 3.1) * Math.sqrt(420 / Math.max(200, this.h));
      for (let i = 0; i < this.a.length; i++) {
        const peel = this.peel && i === this.a.length - 1 ? Math.max(0, wind - 0.9) * this.peel * (0.55 + 0.45 * gust(this.left)) : 0; // Eva's top copy
        const want = peel + (i === 0 ? breeze * 13 + wind * 1.6 * Math.sin(time * beat * 0.6 + this.phase)
          : (wind * (3.6 + i * 1.7) * Math.sin(time * beat - i * 1.25 + this.phase) + breeze * 1.6) / (1 + this.stiff * 3));
        this.v[i] += ((want - this.a[i]) * 62 - this.v[i] * 7.2) * dt; this.a[i] += this.v[i] * dt;
      }
      // hanging angle: level between two pins, a pendulum on one
      const pins = this.livePins(), first = pins[0], lastPin = pins[pins.length - 1];
      let level = 0, stiffness = 210, drag = 20;
      if (pins.length > 1) level = Math.atan2(this.cord.at(this.left + this.dx + lastPin.x) - this.cord.at(this.left + this.dx + first.x), lastPin.x - first.x) * 57.3;
      else if (this.pins.length > 1) { level = Math.atan2(this.w / 2 - first.x, this.h / 2) * 57.3 * 0.4; stiffness = 26; drag = 2.1; }
      else { stiffness = 34; drag = 1.7; level = wind * 2.4 * noise(time * (0.8 + wind * 0.7) + this.phase); }
      this.spin += ((level - this.turn) * stiffness - this.spin * drag - this.vx * (pins.length > 1 ? 0.6 : 5)) * dt;
      this.turn += this.spin * dt; this.vx *= 0.8;
    }
    draw() {
      const pins = this.livePins(), a = pins[0], b = pins[pins.length - 1];
      if (!a) return;
      const px = (a.x + b.x) / 2, y = (this.cord.at(this.left + this.dx + a.x) + this.cord.at(this.left + this.dx + b.x)) / 2;
      this.el.style.transformOrigin = px.toFixed(1) + 'px -18px';
      this.el.style.transform = 'translate(' + this.dx.toFixed(1) + 'px,' + y.toFixed(2) + 'px) rotate(' + clamp(this.turn, -38, 38).toFixed(2) + 'deg)';
      let total = 0, lift = 0, above = 0;
      for (let i = 0; i < this.bands.length; i++) {
        const angle = clamp(this.a[i], i ? -20 : -1.5, this.peel ? 112 : 46); total += angle;
        this.bands[i].style.transform = 'rotateX(' + angle.toFixed(2) + 'deg)';
        lift += Math.sin(total / 57.3) * this.heights[i];
        const shade = clamp(total * 0.0058 + (i ? this.a[i] * 0.006 : 0), 0, 0.3);
        if (this.lits[i]) this.lits[i].style.backgroundImage = 'linear-gradient(rgba(6,40,44,' + above.toFixed(2) + '),rgba(6,40,44,' + shade.toFixed(2) + '))';
        above = shade;
      }
      lift = Math.max(0, lift);
      if (this.near) { this.near.style.opacity = clamp(1 - lift / 130, 0.25, 1).toFixed(2); this.near.style.transform = 'translateY(' + (lift * 0.12).toFixed(1) + 'px)'; }
      if (this.far) { this.far.style.opacity = clamp(lift / 70, 0, 1).toFixed(2); this.far.style.transform = 'translateY(' + (lift * 0.34).toFixed(1) + 'px)'; }
    }
    puff(power) { this.v[0] += power; for (let i = 1; i < this.v.length; i++) this.v[i] += power * 0.6 * (i % 2 ? 1 : -1); }
    drop() { // both pins gone: it slides off the air and lands on the floor of the page
      if (this.down) return; this.down = true; this.pull = 0; this.cord.solve();
      const from = this.el.style.transform, side = this.i % 2 ? 1 : -1;
      const done = () => { this.el.style.visibility = 'hidden'; const f = q('.fallen [data-lift="' + this.i + '"]'); if (f) f.classList.add('here'); };
      if (calm.matches || !this.el.animate) { done(); return; }
      this.el.animate([{ transform: from }, { transform: from + ' translate(' + side * 70 + 'px,190px) rotate(' + side * 16 + 'deg)', offset: 0.35 }, { transform: from + ' translate(' + side * -40 + 'px,470px) rotate(' + side * -13 + 'deg)', offset: 0.68 }, { transform: from + ' translate(' + side * 30 + 'px,980px) rotate(' + side * 20 + 'deg)', opacity: 0 }], { duration: 1500, easing: 'ease-in' }).onfinish = done;
    }
    lift() { this.down = false; this.dx = 0; this.el.style.visibility = ''; const f = q('.fallen [data-lift="' + this.i + '"]'); if (f) f.classList.remove('here'); this.cord.solve(); this.puff(160); }
  }

  const papers = qa('.hang').map((el, i) => new Paper(el, i));
  let cords = [];
  function string() {
    for (const p of papers) { p.el.style.transform = ''; p.measure(); }
    cords = [];
    const add = (svg, host, list) => { if (!list.length) return; const c = new Cord(svg, host, list); list.forEach((p) => { p.cord = c; }); cords.push(c); };
    for (const line of qa('.line')) { // the stylesheet decides which strings show; read it instead of repeating its breakpoints
      const long = q('.cord.main', line);
      if (long && getComputedStyle(long).display !== 'none') { add(long, line, papers.filter((p) => line.contains(p.el))); continue; }
      for (const slot of qa('.slot', line)) { const list = papers.filter((p) => slot.contains(p.el)); list.forEach((p) => { p.dx = 0; }); add(q('.cord.mini', slot), slot, list); }
    }
    const cv = q('.cv'); if (cv) add(q('.cord', cv), cv, papers.filter((p) => cv.contains(p.el)));
    cords.forEach((c) => { c.solve(); watch.observe(c.host); });
  }
  const watch = new IntersectionObserver((seen) => { for (const e of seen) for (const c of cords) if (c.host === e.target) c.live = e.isIntersecting; }, { rootMargin: '160px' });
  undo.push(() => watch.disconnect());

  /* ---------- the loop ------------------------------------------------ */
  let raf = 0, last = 0, spare = 0, sinceLook = 0;
  const STEP = 1 / 120, spinner = q('.blades svg');
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; spare += dt; sinceLook += dt;
    if (sinceLook > 0.045) { look(sinceLook); sinceLook = 0; } // measure first, then write, so the browser lays out once
    while (spare >= STEP) {
      spare -= STEP; time += STEP; wind += (target() - wind) * STEP * 1.7;
      for (const c of cords) if (c.live) { c.tick(); for (const p of c.papers) if (!p.down) p.tick(STEP); }
    }
    for (const c of cords) if (c.live) { c.draw(); for (const p of c.papers) if (!p.down) p.draw(); }
    bladeAngle += dt * wind * 62; if (spinner && wind > 0.01) spinner.style.transform = 'rotate(' + (bladeAngle % 360).toFixed(1) + 'deg)';
  }

  /* ---------- hands: drag along the string, tug down, pluck, waft ------ */
  let held = null, mouse = { x: innerWidth / 2, y: innerHeight * 0.4, t: 0 };
  const NO_DRAG = 'a,button,input,textarea,label,[role="button"]';
  on(room, 'pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('.hang:not(.still)'); if (!el || e.button > 0 || e.target.closest(NO_DRAG)) return;
    const p = papers.find((x) => x.el === el); if (!p || p.down) return;
    held = { p, x: e.clientX, y: e.clientY, dx: p.dx, id: e.pointerId, moved: false }; el.classList.add('held');
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
  });
  on(room, 'pointermove', (e) => {
    const speed = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y), oldY = mouse.y;
    mouse.x = e.clientX; mouse.y = e.clientY;
    room.style.setProperty('--tx', e.clientX + 'px'); room.style.setProperty('--ty', e.clientY + 'px');
    if (held && held.id === e.pointerId) {
      const p = held.p, nx = clamp(held.dx + e.clientX - held.x, -p.left + 8, p.cord.w - p.left - p.w - 8);
      p.vx += (nx - p.dx) * 6; p.dx = nx; p.pull = clamp((e.clientY - held.y) * 0.55, 0, 96); held.moved = held.moved || speed > 3; p.cord.solve();
      if (e.clientY - held.y > 215) { const gone = held; held = null; gone.p.el.classList.remove('held'); rustle(); gone.p.drop(); if (off) tell('dropped'); }
      return;
    }
    if (e.pointerType === 'touch' || calm.matches || speed < 2) return;
    for (const c of cords) {
      if (!c.live) continue;
      const box = c.svg.getBoundingClientRect(), x = e.clientX - box.left, y = box.top + c.base + c.at(x);
      if (x > 0 && x < c.w && (oldY - y) * (e.clientY - y) < 0) { c.push(x, clamp((e.clientY - oldY) * 0.16, -7, 7)); pluck(x / c.w); }
    }
    const over = e.target.closest && e.target.closest('.hang'); const p = over && papers.find((x) => x.el === over);
    if (p && speed > 14) p.puff(clamp(speed * 1.1, 0, 90));
  });
  const letGo = () => { if (!held) return; held.p.el.classList.remove('held'); if (held.p.pull > 12) { rustle(); held.p.puff(120); } held.p.pull = 0; held = null; };
  on(room, 'pointerup', letGo); on(room, 'pointercancel', letGo);

  /* ---------- sound: only ever the answer to a press ------------------- */
  let ear = null;
  const audio = () => { try { ear = ear || new (window.AudioContext || window.webkitAudioContext)(); if (ear.state === 'suspended') ear.resume(); return ear; } catch (e) { return null; } };
  function tone(freq, at, len, vol, type) { const c = audio(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.03); }
  function hiss(len, vol, freq) { const c = audio(); if (!c) return; const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(); }
  const click = () => { hiss(0.03, 0.35, 2400); tone(190, 0, 0.05, 0.12, 'square'); };
  const rustle = () => hiss(0.32, 0.28, 3400);
  const ding = () => { tone(1318, 0, 0.9, 0.12); tone(1046, 0.34, 1.2, 0.12); };
  let lastPluck = 0;
  const pluck = (f) => { if (!ear || time - lastPluck < 0.09) return; lastPluck = time; tone(330 + f * 330, 0, 0.35, 0.035, 'triangle'); };

  const stop = () => { cancelAnimationFrame(raf); undo.forEach((f) => f()); };
  let tidy = 0;
  const again = () => { clearTimeout(tidy); tidy = later(() => { watch.disconnect(); string(); if (off && seat) { seat = seatAt(); pintu.style.transform = place(seat.x, seat.y, seat.s, -6); } }, 120); };
  on(window, 'resize', again);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
  on(document, 'visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  const start = () => { if (!calm.matches) wind = SPEED[fan] * 0.6; last = performance.now(); raf = requestAnimationFrame(frame); };
  if (!q('.board')) { string(); start(); return stop; } // an inner page: wind, strings and papers are all it needs

  /* ---------- switchboard ---------------------------------------------- */
  const knob = q('.knob'), range = q('#fan'), reg = q('.reg'), marks = qa('.reg text'), aside = q('.aside');
  let hush = 0;
  function say(text, ms) { aside.textContent = text; aside.classList.add('show'); clearTimeout(hush); hush = later(() => aside.classList.remove('show'), ms || 3200); }
  function setFan(n, byHand) {
    n = clamp(Math.round(n), 0, 5); if (byHand) asked = true;
    const was = fan; fan = n; range.value = n; range.setAttribute('aria-valuetext', n === 0 ? 'Off. Showing the CV' : 'Speed ' + n);
    const cvName = q('[data-cvname]'); if (cvName) cvName.setAttribute('aria-level', n === 0 ? 1 : 2); // the CV is the whole page when the fan is off
    knob.style.transform = 'rotate(' + (-135 + n * 54) + 'deg)'; marks.forEach((t, i) => t.classList.toggle('on', i === n));
    if (was !== n && byHand) { click(); if (n === 5) say('Hold on to something.'); if (n > was) papers.forEach((p) => { if (p.cord && p.cord.live) p.puff(40 + n * 26); }); }
    if ((was === 0) !== (n === 0) || !room.dataset.fan) { room.dataset.fan = n; string(); if (n === 0) { room.scrollIntoView({ block: 'start' }); papers[papers.length - 1].puff(170); } } else room.dataset.fan = n;
  }
  let turning = false;
  const readDial = (e) => { const b = knob.getBoundingClientRect(); let d = Math.atan2(e.clientX - (b.left + b.width / 2), (b.top + b.height / 2) - e.clientY) * 57.3; d = clamp(d, -160, 160); return (d + 135) / 54; };
  on(reg, 'pointerdown', (e) => { turning = true; try { reg.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } setFan(readDial(e), true); e.preventDefault(); range.focus({ preventScroll: true, focusVisible: false }); });
  on(reg, 'pointermove', (e) => { if (turning) { const n = clamp(Math.round(readDial(e)), 0, 5); if (n !== fan) setFan(n, true); } });
  on(reg, 'pointerup', () => { turning = false; }); on(reg, 'pointercancel', () => { turning = false; });
  on(range, 'input', () => setFan(+range.value, true));

  const light = q('[data-sw="light"]');
  function setLight(lit) {
    light.setAttribute('aria-checked', lit); const go = (v) => { room.dataset.light = v; };
    if (!lit || calm.matches) { go(lit ? 'on' : 'off'); return; }
    go('on'); later(() => go('off'), 70); later(() => go('on'), 260); later(() => go('off'), 330); later(() => go('on'), 620); // a tube light never starts first time
  }
  on(light, 'click', () => { click(); const lit = room.dataset.light === 'off'; setLight(lit); if (!lit) say('Your cursor is a torch now.', 2600); });

  const NOTHING = ['Does nothing. Every house has one.', "That was the neighbour's geyser.", 'Still nothing.', 'The water pump is on. Please remember to switch it off.', 'Somewhere, a very old radio starts up.', "It's best if we don't touch this one."];
  let presses = 0; const none = q('[data-sw="none"]');
  on(none, 'click', () => { click(); none.setAttribute('aria-checked', none.getAttribute('aria-checked') !== 'true'); say(NOTHING[presses % NOTHING.length], 3600); presses++; });

  const screws = qa('.screw'); // four screws, then the cover hangs loose and the wiring page is one click away
  on(q('.board'), 'click', (e) => {
    const s = e.target.closest('.screw'); if (!s || s.classList.contains('out')) return; s.classList.add('out'); s.disabled = true; tone(720, 0, 0.05, 0.05, 'square'); tone(860, 0.07, 0.05, 0.05, 'square');
    const left = screws.filter((x) => !x.classList.contains('out')).length; if (left) say(left === 3 ? 'Oh, you brought a screwdriver.' : left + ' to go.'); else { click(); q('.board').classList.add('loose'); }
  });

  /* ---------- Pintu ----------------------------------------------------
     On duty he is one of the pins. Ring, or press him, and he lets go of his
     corner, hops down and talks. Send him off and he goes back to work. On
     the real site a model picks the next line; the moves stay the same. */
  const talk = q('.talk'), says = q('[data-says]'), opts = qa('[data-opt]', talk);
  const note = papers.find((p) => p.el.contains(pinned));
  const goTo = (s) => { const el = q(s); if (el) el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); };
  const point = (s) => { const el = q(s + ' .sheet'); if (!el) return; el.classList.remove('lookhere'); void el.offsetWidth; el.classList.add('lookhere'); const p = papers.find((x) => x.el === q(s)); if (p) p.puff(190); };
  const LINES = {
    hello: ["You rang. I'm Pintu. I hold the papers up, and I know where everything is.", ['I have 30 seconds', 'short'], ["What's he building?", 'sentinel'], ['What can he do?', 'stack'], ["I'll look around on my own", 'bye']],
    short: ["Then you want the CV. One page, nothing moving, prints on one side.", ['Thanks. Now the rest', 'back'], ["That's all I needed", 'bye']],
    back: ["Fan's back on. Mind the wet ones.", ["What's he building?", 'sentinel'], ['What can he do?', 'stack'], ["I'll look around", 'bye']],
    sentinel: ["This one pays a company's bills. The clever part is the line where it stops and asks a human.", ['Next one', 'wheelie'], ['Enough, thanks', 'bye']],
    wheelie: ["You say where you're going, it reads you the fares. No typing while you look for your other shoe.", ['Next one', 'map'], ['Enough, thanks', 'bye']],
    map: ['A map, except the pins are things people really posted from there.', ['Next one', 'eva'], ['Enough, thanks', 'bye']],
    eva: ['White sheet, facts. Pink sheet, imagination. Turn the fan up and you can read the pink one.', ['Turn it up', 'gale'], ['Can I play with something?', 'leave'], ['Enough, thanks', 'bye']],
    gale: ['There. Now read it before I lose my grip.', ['Turn it down again', 'calm'], ['Leave it on', 'bye']],
    calm: ['Better. My coil was starting to hurt.', ['Can I play with something?', 'leave'], ['Back to work, Pintu', 'bye']],
    leave: ['Give it any excuse and it writes the application. A second bot reads it and says no.', ['How does he build these?', 'stack'], ['Back to work, Pintu', 'bye']],
    stack: ['Full stack, and he means it literally. Angular on top, Java under it, Postgres under that.', ["What's he building?", 'sentinel'], ['How do I reach him?', 'write'], ['Back to work, Pintu', 'bye']],
    write: ['Write on the blue one, fold it, post it. He reads them all.', ['Back to work, Pintu', 'bye']],
    dropped: ["You dropped that. It's on the floor, right at the bottom. No hurry.", ['Hang it back up', 'rehang'], ['Leave it there', 'bye']],
    rehang: ['Good as new. Bit creased.', ["What's he building?", 'sentinel'], ['Back to work, Pintu', 'bye']],
  };
  function tell(id) {
    step = id; const [line, ...choices] = LINES[id]; says.textContent = line;
    opts.forEach((b, i) => { const c = choices[i]; b.parentElement.hidden = !c; if (c) { b.textContent = c[0]; b.dataset.go = c[1]; } });
    if (id === 'short') setFan(0, true); if (id === 'back') setFan(2, true); if (id === 'gale') setFan(4, true); if (id === 'calm') setFan(2, true);
    const to = { sentinel: ['#making', '#p-sentinel'], wheelie: ['#making', '#p-wheelie'], map: ['.making2', '#p-map'], eva: ['.making2', '#p-eva'], leave: ['.making2', '#p-leave'], stack: ['#work', null], write: ['#write', '.letter'] }[id];
    if (to) { if (fan === 0) setFan(2, true); goTo(to[0]); if (to[1]) later(() => point(to[1]), 650); if (id === 'stack') later(() => openLunch(true), 700); }
    if (id === 'rehang') rehang();
    if (seat) { seat = seatAt(); pintu.style.transform = place(seat.x, seat.y, seat.s, -6); } // the chit grows and shrinks; he stays pinned to its corner
    bob();
  }
  const place = (x, y, s, r) => 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (r || 0) + 'deg) scale(' + s + ')';
  const seatAt = () => ({ x: talk.offsetLeft + 14, y: talk.offsetTop - 62, s: 1 }); // offsets ignore the chit's own entrance animation
  const pinAt = () => { const b = pinned.getBoundingClientRect(); return { x: b.left + b.width / 2 - 30, y: b.top + b.height / 2 - 73, s: pinned.clientHeight ? b.height / 146 : 0.5 }; };
  function bob() { if (calm.matches || !off || !pintu.animate) return; const arm = q('.arm', pintu); arm.style.transformOrigin = '41px 122px'; arm.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(24deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(17deg)' }, { transform: 'rotate(0)' }], { duration: 620 }); }
  let leaving = null; // the hop home, kept so that a second ring can call him back in mid-air
  function ring() {
    if (off) { tell('hello'); return; }
    off = true; let a = pinAt();
    if (leaving) { const r = pintu.getBoundingClientRect(); a = { x: r.left + r.width / 2 - 30, y: r.top + r.height / 2 - 73, s: 0.9 }; leaving.cancel(); leaving = null; } talk.classList.add('up'); tell('hello'); const b = seatAt();
    pinned.classList.add('ghost'); const hold = note.pins.find((p) => p.node === pinned); if (hold && note.cord && note.cord.long) hold.out = true; if (note.cord) note.cord.solve();
    pintu.style.visibility = 'visible'; pintu.style.transform = place(b.x, b.y, b.s, -6);
    const near = a.y > -400 && a.y < innerHeight + 200 && fan !== 0, from = near ? a : { x: b.x, y: innerHeight + 40, s: 1 };
    if (!calm.matches && pintu.animate) pintu.animate([{ transform: place(from.x, from.y, from.s, 0), easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: place((from.x + b.x) / 2, Math.min(from.y, b.y) - 90, 1.05, 190), easing: 'cubic-bezier(.6,0,.8,.5)', offset: 0.5 }, { transform: place(b.x, b.y, 1, 354) }], { duration: near ? 760 : 460 });
    seat = b; later(bob, 760);
  }
  function home() {
    if (!off) return; off = false; talk.classList.remove('up'); const b = seat || seatAt(), a = pinAt(); seat = null;
    const settle = () => { pintu.style.visibility = 'hidden'; pinned.classList.remove('ghost'); const hold = note.pins.find((p) => p.node === pinned); if (hold) hold.out = false; if (note.cord) { note.cord.solve(); note.spin *= 0.3; note.cord.push(note.left + note.dx + hold.x, 5); } };
    const near = a.y > -300 && a.y < innerHeight + 100 && fan !== 0;
    if (calm.matches || !pintu.animate) { settle(); return; }
    const to = near ? a : { x: b.x, y: innerHeight + 60, s: 1 };
    leaving = pintu.animate([{ transform: place(b.x, b.y, 1, -6) }, { transform: place((to.x + b.x) / 2, Math.min(to.y, b.y) - 70, 0.9, -170), offset: 0.55 }, { transform: place(to.x, to.y, to.s, -360) }], { duration: 640, easing: 'ease-in-out' });
    leaving.onfinish = () => { leaving = null; settle(); };
  }
  on(q('[data-sw="bell"]'), 'click', (e) => { const b = e.currentTarget; b.classList.add('down'); later(() => b.classList.remove('down'), 200); click(); ding(); ring(); });
  on(pinned, 'click', () => ring()); on(pinned, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring(); } });
  on(talk, 'click', (e) => { const b = e.target.closest('[data-opt]'); if (!b) return; if (b.dataset.go === 'bye') home(); else tell(b.dataset.go); });
  on(talk, 'keydown', (e) => { if (e.key === 'Escape') home(); });

  function look(dt) { // his eyes follow you; that is how you find him
    if (!pinned || !pintu) return;
    const who = off ? pintu : pinned, b = who.getBoundingClientRect(), ax = mouse.x - (b.left + b.width / 2), ay = mouse.y - (b.top + b.height * 0.18), d = Math.hypot(ax, ay) || 1, r = Math.min(3.4, d / 34);
    for (const e of eyes) e.setAttribute('transform', 'translate(' + (ax / d * r).toFixed(2) + ' ' + (ay / d * r).toFixed(2) + ')');
    blink -= dt; const shut = blink < 0.12 && !calm.matches; for (const l of lids) { l.style.transformOrigin = '30px 24px'; l.style.transform = shut ? 'scaleY(.1)' : ''; } if (blink < 0) blink = 2.4 + Math.random() * 3.6;
  }

  /* ---------- date pad: one tear a day ---------------------------------- */
  const FORECAST = [['Kafka', 'you will be read later, in order.'], ['Java', 'someone you let go returns as an Optional.'], ['Angular', 'a change is detected. It was you.'], ['Postgres', 'a good day to vacuum.'], ['Docker', 'it works on your machine. Stay home.'], ['Git', 'avoid force. Today especially.'], ['Spring', 'a bean you forgot is running everything.'], ['CSS', 'centre yourself first.'], ['DNS', "it's you. It was always you."], ['Redis', "you'll remember this for about an hour."], ['JWT', 'something expires tonight. Let it.'], ['npm', 'you go in for one thing and leave with 900.'], ['YAML', 'give people two spaces.'], ['Cron', 'you have been here before. Same time tomorrow.']];
  const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const today = new Date(), yday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1), key = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
  const fill = (a, d) => { const put = (k, v) => { const el = q('[data-' + a + '="' + k + '"]'); if (el) el.textContent = v; }; put('day', DAY[d.getDay()]); put('num', d.getDate()); put('mon', MON[d.getMonth()] + ' ' + d.getFullYear()); };
  fill('d', today); fill('o', yday); q('.leaf.today').classList.toggle('sun', !today.getDay()); const old = q('.leaf.old'); old.classList.toggle('sun', !yday.getDay());
  const luck = FORECAST[Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 864e5) % FORECAST.length)];
  q('[data-d="who"]').textContent = luck[0] + ':'; q('[data-d="what"]').textContent = luck[1];
  if (store.get('torn') === key) old.style.visibility = 'hidden';
  on(old, 'click', () => {
    rustle(); store.set('torn', key); const done = () => { old.style.visibility = 'hidden'; };
    if (calm.matches || !old.animate) { done(); return; }
    old.animate([{ transform: 'none' }, { transform: 'rotate(7deg) translateY(16px)', offset: 0.28 }, { transform: 'translate(-90px,520px) rotate(-64deg)', opacity: 0 }], { duration: 820, easing: 'cubic-bezier(.5,.1,.8,.6)' }).onfinish = done;
  });

  /* ---------- tiffin ---------------------------------------------------- */
  const lunch = q('.lunch'), tiffin = q('.tiffin');
  function openLunch(open) { lunch.classList.toggle('open', open); tiffin.setAttribute('aria-expanded', open); tiffin.setAttribute('aria-label', open ? 'Close the tiffin' : 'Open the tiffin'); }
  on(tiffin, 'click', () => { const open = !lunch.classList.contains('open'); openLunch(open); tone(open ? 880 : 620, 0, 0.22, 0.06, 'triangle'); tone(open ? 1240 : 830, 0.05, 0.3, 0.04, 'triangle'); });

  /* ---------- letter and chit ------------------------------------------- */
  const letter = papers.find((p) => p.el.classList.contains('letter')), out = q('.letter .out');
  on(q('[data-post]'), 'click', () => {
    const from = q('#from'), msg = q('#msg');
    if (!/^\S+@\S+\.\S+$/.test(from.value)) { out.textContent = 'Add your email so I can reply.'; from.focus(); return; }
    if (!msg.value.trim()) { out.textContent = "Write a line first. It's a long way to Pune."; msg.focus(); return; }
    rustle(); letter.puff(260); letter.cord.push(letter.left + letter.w / 2, 7);
    out.textContent = 'This is the design, so nothing was sent. On the site it lands in my inbox.';
  });
  const mine = q('[data-mychit]');
  on(q('[data-chit]'), 'click', () => { const i = q('#chit'), t = i.value.trim(); if (!t) { i.focus(); return; } mine.textContent = t; i.value = ''; const p = papers.find((x) => x.el.contains(mine)); p.puff(240); p.cord.push(p.left + p.dx + p.w / 2, 6); rustle(); });

  /* ---------- floor, nav, tidying up ------------------------------------ */
  function rehang() { for (const p of papers) { if (p.down) p.lift(); else { p.dx = 0; if (p.cord) p.cord.solve(); } } }
  on(q('[data-rehang]'), 'click', () => { rehang(); rustle(); goTo('#top'); });
  qa('[data-lift]').forEach((b) => on(b, 'click', () => { const p = papers[+b.dataset.lift]; p.lift(); rustle(); p.el.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' }); }));
  on(q('.top'), 'click', (e) => { const a = e.target.closest('a'); if (!a) return; if (a.hasAttribute('data-cv')) { e.preventDefault(); setFan(0, true); } else if (fan === 0) { setFan(2, true); } });

  room.dataset.light = 'on'; setFan(fan, false);
  start(); return stop;
}
