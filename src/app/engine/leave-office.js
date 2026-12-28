/* A stand-in for the real thing: the letter follows a template here. On the site a model writes it,
   and each whistle is a real event arriving over the stream. */
import { hangWall } from './wall.js';
export function startLeave(room) {
  const stop = hangWall(room), q = (s) => room.querySelector(s), qa = (s) => Array.from(room.querySelectorAll(s)), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const why = q('#why'), page = q('[data-letter]'), verdict = q('[data-verdict]'), because = q('[data-because]'), told = q('[data-told]'), stove = q('.stove'), tally = qa('.tally i'), evs = qa('[data-ev]'), cook = q('[data-cook]');
  const EXCUSES = ['my goldfish has a viva tomorrow and I am the external examiner', 'the lift and I are not on speaking terms', 'I told everyone I was abroad and now I have to stay in', 'my neighbour is learning the tabla and I am learning patience', 'the milk was wearing a different expiry date than the one I agreed to'];
  const TO = {
    boss: ['The Manager', "I shall therefore miss the stand-up, where I usually say \u201cno blockers\u201d.", 'My laptop will stay online and look busy.'],
    principal: ['The Principal', 'I shall therefore be unable to attend school.', 'My homework is complete and was last seen near the dog.'],
    gym: ['The Trainer', 'I shall therefore be unable to attend leg day.', 'I would like it noted that I am also sad about this.'],
  };
  const VERDICTS = [['Refused', 'Very moving. So are the deadlines. Come in.'], ['Refused', 'We had this one on Tuesday.'], ['Refused', 'Attach two photocopies and a passport photo of the reason.'], ['Granted', 'Granted. Nobody could invent something this bad.'], ['Refused', 'Bring it with you.']];
  let lent = 0, runs = 0, alive = true, typing = 0; const timers = new Set();
  const wait = (ms) => new Promise((r) => { const id = setTimeout(() => { timers.delete(id); if (alive) r(); }, calm.matches ? ms * 0.35 : ms); timers.add(id); });
  q('[data-to="boss"]').checked = true;
  const write = (reason, to) => { const [who, miss, last] = TO[to]; return 'To,\n' + who + '\n\nSubject: Leave for one day\n\nRespected Sir or Madam,\n\nWith due respect I beg to state that ' + reason.replace(/[.\s]+$/, '') + '. ' + miss + '\n\nKindly grant me leave for one day. ' + last + '\n\nYours obediently,\nA visitor'; };
  async function type(text) { const me = ++typing; if (calm.matches) { page.textContent = text; return; } for (let i = 1; i <= text.length && me === typing && alive; i += 3) { page.textContent = text.slice(0, i); await wait(16); } if (me === typing) page.textContent = text; }
  async function whistle(n, line) { stove.classList.remove('blow'); void stove.offsetWidth; stove.classList.add('blow'); tally[n].classList.add('on'); evs[n].classList.add('on'); told.textContent = line; await wait(520); stove.classList.remove('blow'); }
  async function start() {
    if (!why.value.trim()) why.value = EXCUSES[lent++ % EXCUSES.length];
    cook.disabled = true; verdict.classList.remove('hit'); because.textContent = ''; tally.forEach((t) => t.classList.remove('on')); evs.forEach((e) => e.classList.remove('on')); page.textContent = ''; stove.classList.add('cooking'); told.textContent = 'On the stove';
    await wait(900); await whistle(0, 'One. The writer has your excuse.'); await type(write(why.value.trim(), (q('[name="to"]:checked') || { value: 'boss' }).value));
    await whistle(1, 'Two. The officer is putting on his glasses.'); await wait(1500);
    const [v, r] = VERDICTS[runs++ % VERDICTS.length]; await whistle(2, 'Three. Stamped.'); verdict.textContent = v; verdict.style.setProperty('--stamp', v === 'Granted' ? '#1f6d3a' : '#b3261c'); because.style.setProperty('--stamp', v === 'Granted' ? '#1f6d3a' : '#b3261c'); verdict.classList.add('hit'); await wait(260); because.textContent = r;
    stove.classList.remove('cooking'); cook.disabled = false;
  }
  const click = (e) => { if (e.target.closest('[data-cook]')) start(); if (e.target.closest('[data-excuse]')) why.value = EXCUSES[lent++ % EXCUSES.length]; };
  room.addEventListener('click', click); return () => { alive = false; timers.forEach(clearTimeout); room.removeEventListener('click', click); stop(); };
}
