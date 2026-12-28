/* The visitor plays the human in the loop. Rules are plain code; nothing here needs a model. */
import { hangWall } from './wall.js';
export function startSentinel(room) {
  const stop = hangWall(room), q = (s) => room.querySelector(s), rows = Array.from(room.querySelectorAll('.book tbody tr')), told = q('.slide p'), you = q('.you'), rules = Array.from(room.querySelectorAll('.sheetlet ol li'));
  const inr = (n) => { const s = String(n); return s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3); };
  const BILLS = [{ name: 'CLOUD BILL', amount: 8400, known: true }, { name: 'NEW CHAIR', amount: 6900, known: true }, { name: 'V. MYSTERY LLP', amount: 96000, known: false }, { name: 'OFFSITE GOA', amount: 74500, known: true }];
  let balance = 318450, next = 3, held = null; const paid = new Set(['CLOUD BILL']);
  const now = new Date(), stamp = String(now.getDate()).padStart(2, '0') + '-' + String(now.getMonth() + 1).padStart(2, '0');
  function decide(b) {
    if (paid.has(b.name)) return [2, 'STOPPED', 'Paid once this month already. Rule 2 stops it and tells you why.'];
    if (!b.known) return [3, 'ask', 'Nobody has paid this vendor before. Rule 3: over to you.'];
    if (balance - b.amount < 300000) return [4, 'ask', 'This would leave ' + inr(balance - b.amount) + ', under the floor. Rule 4: over to you.'];
    if (b.amount < 10000) return [1, 'PAID', 'Known vendor, small amount. Rule 1 pays it and nobody gets a ping.'];
    return [4, 'ask', 'Bigger than its pocket money. It would rather ask.'];
  }
  function print(b, verdict) {
    if (next === rows.length) { for (let i = 0; i < rows.length - 1; i++) for (let c = 0; c < 5; c++) { const from = rows[i + 1].cells[c], to = rows[i].cells[c]; to.textContent = from.textContent; to.dataset.v = from.dataset.v || ''; } next--; }
    const r = rows[next++]; [stamp, b.name, inr(b.amount), inr(balance), verdict].forEach((t, i) => { r.cells[i].textContent = t; }); r.classList.remove('fresh'); void r.offsetWidth; r.classList.add('fresh'); return r;
  }
  const click = (e) => {
    const bill = e.target.closest('[data-bill]'), say = e.target.closest('[data-say]');
    if (bill && !held) {
      const b = BILLS[+bill.dataset.bill], [rule, verdict, why] = decide(b); rules.forEach((li, i) => li.classList.toggle('hit', i === rule - 1)); told.textContent = why;
      if (verdict === 'PAID') { balance -= b.amount; paid.add(b.name); }
      const row = print(b, verdict === 'ask' ? 'WAITING' : verdict); if (verdict === 'ask') { held = { b, row }; you.classList.add('up'); }
    } else if (say && held) {
      const yes = say.dataset.say === 'yes'; if (yes) { balance -= held.b.amount; paid.add(held.b.name); held.row.cells[3].textContent = inr(balance); }
      held.row.cells[4].textContent = yes ? 'YOU SAID YES' : 'YOU SAID NO'; told.textContent = yes ? 'Paid, with your name next to it. That line stays forever.' : 'Not paid. Your no is on the record, so nobody asks again tomorrow.'; held = null; you.classList.remove('up');
    } else if (bill) told.textContent = 'One at a time. That last one is still waiting for you.';
  };
  room.addEventListener('click', click); return () => { room.removeEventListener('click', click); stop(); };
}
