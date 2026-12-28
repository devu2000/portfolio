/* Presses travel the same route the real request takes. On the site these sparks are drawn from live events. */
export function startWiring(room) {
  const q = (s) => room.querySelector(s), qa = (s) => Array.from(room.querySelectorAll(s)), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const timers = new Set(), wait = (ms) => new Promise((r) => { const id = setTimeout(() => { timers.delete(id); r(); }, calm.matches ? Math.min(ms, 60) : ms); timers.add(id); });
  const sparks = qa('.spark'), told = q('.told'), mcb = q('.mcb'), rows = qa('.reading li'), digits = qa('.digits span'), disc = q('.disc i');
  let count = 417, tripped = false, free = 0, spin = 0, alive = true, raf = 0, busy = false;
  const glow = (m, ms) => { const el = q('[data-m="' + m + '"]'); if (!el) return; el.classList.add('hot'); wait(ms || 700).then(() => el.classList.remove('hot')); };
  function run(id, back) {
    const path = q('#w-' + id), len = path.getTotalLength(), s = sparks[free++ % sparks.length], ms = calm.matches ? 1 : Math.max(240, len * 1.35);
    return new Promise((done) => { const t0 = performance.now(); const step = (t) => { if (!alive) return; const f = Math.min(1, (t - t0) / ms), p = path.getPointAtLength((back ? 1 - f : f) * len); s.setAttribute('cx', p.x); s.setAttribute('cy', p.y); s.style.opacity = f < 1 ? 1 : 0; if (f < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
  }
  const clock = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function write(text) {
    for (let i = rows.length - 1; i > 0; i--) { rows[i].children[0].textContent = rows[i - 1].children[0].textContent; rows[i].children[1].textContent = rows[i - 1].children[1].textContent; }
    rows[0].children[0].textContent = clock(); rows[0].children[1].textContent = text; rows[0].classList.remove('new'); void rows[0].offsetWidth; rows[0].classList.add('new');
    count++; String(count).padStart(5, '0').split('').forEach((c, i) => { digits[i].textContent = c; }); spin = 60;
  }
  const front = async () => { await run('in'); glow('edge'); await run('desk'); glow('desk'); };
  const record = async (tap, text) => { await run(tap); await run('e4'); glow('audit'); await run('r4'); glow('meter'); write(text); };
  const ACTS = {
    async bell() {
      told.textContent = 'You rang. The front desk lets you through to Pintu.'; await front(); await run('d1'); glow('pintu', 2600); await run('m1');
      if (tripped) { told.textContent = 'The breaker is off, so Pintu uses a line Devanshu wrote earlier. The wall never noticed.'; await run('m1', true); }
      else { told.textContent = 'Pintu asks the model, and gets an answer built from the notes he was given.'; await run('out'); await run('out', true); await run('m1', true); }
      run('d1', true); await record('e1', tripped ? 'Bell rung, written line used' : 'Bell rung, answered in 1.2 s');
      told.textContent = 'You got your answer first. The record was written after, so it never slows you down.';
    },
    async letter() { told.textContent = 'Your letter goes straight to the meter. Paper first, everything else later.'; await front(); await run('d2'); glow('letters', 1500); await run('r2'); glow('meter'); run('d2', true); await record('e2', 'Letter received, not read yet'); told.textContent = "If Kafka were down at that moment, the letter would still be safe. That's why it's written first."; },
    async leave() {
      told.textContent = 'One bot writes. The other one is already reaching for the stamp.'; await front(); await run('d3'); glow('leave', 2600);
      if (!tripped) { await run('m3'); await run('out'); await run('out', true); await run('m3', true); }
      run('d3', true); await record('e3', tripped ? 'Leave office shut, no model' : 'Leave refused. Bot 2'); told.textContent = tripped ? 'No model, no leave office. It puts up a sign and stays polite.' : 'Refused. It usually is.';
    },
  };
  const click = async (e) => {
    const b = e.target.closest('[data-go]');
    if (b && !busy) { busy = true; try { await ACTS[b.dataset.go](); } finally { busy = false; } }
    if (e.target.closest('.mcb')) { tripped = !tripped; mcb.classList.toggle('tripped', tripped); mcb.setAttribute('aria-pressed', tripped); mcb.querySelector('em').textContent = tripped ? 'off' : 'on'; told.textContent = tripped ? 'Breaker off. Now ring the bell.' : 'Breaker on. Pintu has his voice back.'; write(tripped ? 'Model breaker tripped' : 'Model breaker reset'); }
  };
  room.addEventListener('click', click);
  let x = 40; const turn = () => { if (!alive) return; spin *= 0.985; x = (x + 0.12 + spin * 0.05) % 120; disc.style.left = (x - 10) + '%'; raf = requestAnimationFrame(turn); }; if (!calm.matches) turn();
  return () => { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); room.removeEventListener('click', click); };
}
