import { TRACKS } from './data.js';
import { HARD, NEW_LEVELS } from './more.js';
import { PROJECTS } from './projects.js';
import { checkProject, run } from './runner.js';
import { initAuth, signIn, signOutUser, isConfigured } from './auth.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const root = $('#root');
const HEARTS = 3;
for (const t of TRACKS) {
  t.levels.forEach((l, i) => l.questions.push(...HARD[t.id][i]));
  t.levels.push(...NEW_LEVELS[t.id]);
  t.levels.forEach((l, i) => l.project = PROJECTS[t.id][i]);
}
const need = l => l.questions.length - 2;
const questions = TRACKS.reduce((n, t) => n + t.levels.reduce((m, l) => m + l.questions.length, 0), 0);
let user = null, state = null, quiz = null;

/* ---------- storage ---------- */
const key = () => `programmingo:${user.uid}`;
function load() {
  const empty = { done: {}, quiz: {}, code: {}, xp: 0, days: [] };
  try { return { ...empty, ...JSON.parse(localStorage.getItem(key())) }; } catch { return empty; }
}
const save = () => { try { localStorage.setItem(key(), JSON.stringify(state)); } catch { /* private mode */ } };
const theme = t => {
  if (t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('programmingo:theme', t); } catch {} }
  return document.documentElement.dataset.theme || 'light';
};
try { theme(localStorage.getItem('programmingo:theme') || 'light'); } catch { theme('light'); }

/* ---------- progress ---------- */
const doneCount = t => state.done[t.id] || 0;
const unlocked = (t, i) => i <= doneCount(t);
const quizDone = (t, i) => i < doneCount(t) || Boolean(state.quiz[`${t.id}/${i}`]);
const total = TRACKS.reduce((n, t) => n + t.levels.length, 0);
const completed = () => TRACKS.reduce((n, t) => n + doneCount(t), 0);
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function streak() {
  const d = new Date(), has = () => state.days.includes(dayKey(d));
  if (!has()) d.setDate(d.getDate() - 1);
  let n = 0;
  while (has()) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- art ---------- */
const logo = `<span class="logo"><img src="favicon.svg" alt="" width="34" height="34"><b>programmingo<i>.</i></b></span>`;
const PIXELS = 'M20 40h20v20H20zM0 60h20v20H0zM20 80h20v20H20zM120 40h20v20h-20zM140 60h20v20h-20zM120 80h20v20h-20zM90 20h10v30H90zM80 50h10v40H80zM70 90h10v30H70z';
const art = () => `<svg class="art" viewBox="0 0 160 140" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" shape-rendering="crispEdges"><path d="${PIXELS}"/><path class="plus" d="M145 10h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/></svg>`;
const hero = (title, text, hue = 'a', extra = '') =>
  `<section class="hero hue-${hue}">${art()}<div><h1>${title}</h1><p>${text}</p>${extra}</div></section>`;
const band = () => `<div class="band" aria-hidden="true"><div>${'&lt;/&gt; python + javascript { } html # java ; '.repeat(6)}</div></div>`;

/* ---------- sign-in gate ---------- */
const gIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 11v3.6h5.1c-.5 2.2-2.4 3.5-5.1 3.5a6.1 6.1 0 010-12.200c1.500 0 2.900.6 4 1.5l2.700-2.700A10 10 0 1012 22c5.800 0 9.600-4 9.600-9.700 0-.400 0-.900-.1-1.300z"/></svg>';
const ghIcon = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 00-2.5 15.6c.4.1.55-.17.55-.38v-1.5c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.96 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.5 7.500 0 014 0c1.530-1.03 2.2-.82 2.2-.82.44 1.100.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.08-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 008 0z"/></svg>';

function gate() {
  root.innerHTML = `<main class="gate">
    <section class="hero hue-a">${art()}<header>${logo}</header>
      <div><h1>Hello,<br>world.</h1><p>Python, JavaScript, HTML &amp; CSS and Java — from zero, level by level.</p></div>${band()}</section>
    <section class="panel">
      <h2>Create your free account</h2>
      <p>Sign up or log in to start learning. Your levels unlock as you pass each challenge.</p>
      <button class="btn dark" data-signin="google">${gIcon} Continue with Google</button>
      <button class="btn" data-signin="github">${ghIcon} Continue with GitHub</button>
      <p class="error" role="alert">${isConfigured() ? '' : 'Sign-in is not set up yet. The site owner needs to add the Firebase keys (see README).'}</p>
      <ul class="facts"><li><b>${TRACKS.length}</b>languages</li><li><b>${total}</b>levels</li><li><b>${questions}</b>challenges</li><li><b>${total}</b>projects</li></ul>
      <p class="credit">Created by <b>Khobizi Ibtessam</b></p>
    </section></main>`;
}

/* ---------- shell ---------- */
function shell(view, active) {
  if (!$('.shell')) {
    root.innerHTML = `<div class="shell">
      <header class="topbar">${logo}<button class="btn small" data-menu aria-expanded="false">Menu</button></header>
      <aside class="side">
        <a href="#/home">${logo}</a>
        <input type="search" id="search" placeholder="Search lessons" aria-label="Search lessons">
        <div id="results"></div>
        <nav aria-label="Main"></nav>
        <div class="seg"><button data-theme-set="light">☀ Light</button><button data-theme-set="dark">☾ Dark</button></div>
        <button class="link" data-signout>Sign out</button>
        <p class="credit">Created by <b>Khobizi Ibtessam</b></p>
      </aside>
      <main class="view" tabindex="-1"></main></div>`;
  }
  const item = (href, id, label, hue, count = '') =>
    `<a class="nav ${active === id ? 'on' : ''}" href="${href}"><i class="thumb hue-${hue}"></i>${label}<small>${count}</small></a>`;
  $('.side nav').innerHTML = item('#/home', 'home', 'Home', 'a')
    + TRACKS.map(t => item(`#/track/${t.id}`, t.id, t.name, t.hue, `${doneCount(t)}/${t.levels.length}`)).join('')
    + item('#/awards', 'awards', 'Achievements', 'b') + item('#/profile', 'profile', 'Profile', 'c');
  document.querySelectorAll('[data-theme-set]').forEach(b => b.classList.toggle('on', b.dataset.themeSet === theme()));
  $('.view').innerHTML = view;
  $('.shell').classList.remove('open');
  $('[data-menu]').setAttribute('aria-expanded', 'false');
}

/* ---------- pages ---------- */
const stats = () => `<div class="grid three">
  <div class="card stat"><small>Total XP</small><b>${state.xp}</b></div>
  <div class="card stat red"><small>Day streak</small><b>${streak()}</b></div>
  <div class="card stat"><small>Levels passed</small><b>${completed()}/${total}</b></div></div>`;

const pages = {
  home: () => shell(hero(`Hello, ${esc((user.displayName || 'coder').split(' ')[0])}`, 'Pick a language and pass challenges to unlock the next level.') + stats() +
    `<h2>Languages</h2><div class="grid two">${TRACKS.map(t => `<a class="card track hue-${t.hue}" href="#/track/${t.id}">
      <h3>${t.name}</h3><p>${t.tag}</p><progress max="${t.levels.length}" value="${doneCount(t)}" aria-label="${t.name} progress"></progress>
      <small>${doneCount(t)} of ${t.levels.length} levels</small></a>`).join('')}</div>`, 'home'),

  track: t => shell(hero(t.name, `${t.tag}. Pass the challenges, then build the mini project to open the next level.`, t.hue) +
    `<ol class="path">${t.levels.map((l, i) => {
      const open = unlocked(t, i), done = i < doneCount(t);
      const inner = `<span class="node">${done ? '✓' : open ? i + 1 : '🔒'}</span><span><b>Level ${i + 1}: ${l.title}</b><small>${done ? 'Passed — practise again' : open ? (quizDone(t, i) ? 'Challenges passed — build the project' : 'Ready to start') : 'Locked — pass the level before'}</small></span>`;
      return `<li class="${done ? 'done' : open ? 'current' : 'locked'}">${open ? `<a href="#/level/${t.id}/${i}">${inner}</a>` : `<div aria-disabled="true">${inner}</div>`}</li>`;
    }).join('')}</ol>`, t.id),

  level: (t, i) => {
    const l = t.levels[i];
    shell(hero(l.title, `${t.name} · Level ${i + 1}`, t.hue) +
      `<div class="card lesson">${l.text.map(p => `<p>${esc(p)}</p>`).join('')}<pre><code>${esc(l.code)}</code></pre>
      <p><small>Step 1: ${l.questions.length} challenges (3 hard) · ${HEARTS} hearts · pass with ${need(l)} correct<br>Step 2: mini project — ${esc(l.project.title)}</small></p>
      <p class="row"><a class="btn red" href="#/quiz/${t.id}/${i}">Start challenges</a>
      ${quizDone(t, i) ? `<a class="btn" href="#/project/${t.id}/${i}">Open mini project</a>` : '<span class="btn off">🔒 Mini project</span>'}</p></div>`, t.id);
  },

  awards: () => {
    const list = [['Hello, world', 'Pass your first level', completed() >= 1], ['On a roll', 'Reach a 3-day streak', streak() >= 3],
      ['Polyglot', 'Pass a level in two languages', TRACKS.filter(t => doneCount(t)).length >= 2],
      ['Shipped it', 'Finish a whole language', TRACKS.some(t => doneCount(t) === t.levels.length)],
      ['Full stack', 'Pass every level', completed() === total]];
    shell(hero('Achievements', 'Every level you pass ships something new.', 'b') +
      `<div class="grid two">${list.map(([n, d, ok]) => `<div class="card award ${ok ? 'got' : ''}"><span>${ok ? '★' : '🔒'}</span><h3>${n}</h3><p>${d}</p></div>`).join('')}</div>`, 'awards');
  },

  profile: () => shell(hero('Profile', 'Your account and progress.', 'c') +
    `<div class="card who">${user.photoURL ? `<img src="${esc(user.photoURL)}" alt="" referrerpolicy="no-referrer">` : ''}
    <div><h3>${esc(user.displayName || 'Coder')}</h3><p>${esc(user.email || '')}</p></div></div>${stats()}
    <p><button class="btn" data-signout>Sign out</button></p>`, 'profile'),
};

/* ---------- quiz ---------- */
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function startQuiz(t, i) {
  quiz = { t, i, n: 0, right: 0, hearts: HEARTS, list: [false, true].flatMap(h => shuffle(t.levels[i].questions.filter(q => Boolean(q.hard) === h))) };
  question();
}
function question() {
  const q = quiz.list[quiz.n];
  quiz.answered = false; quiz.pick = null; quiz.order = [];
  if (q.t === 'mc') quiz.options = shuffle(q.o);
  if (q.t === 'order') {
    do quiz.pool = shuffle(q.lines.map((text, id) => ({ text, id })));
    while (quiz.pool.every((x, k) => x.text === q.lines[k]));
  }
  drawQuestion();
}
function drawQuestion() {
  const q = quiz.list[quiz.n];
  const body = q.t === 'mc'
    ? `<div class="options">${quiz.options.map((o, k) => `<button class="option ${quiz.pick === k ? 'on' : ''}" data-pick="${k}" aria-pressed="${quiz.pick === k}">${esc(o)}</button>`).join('')}</div>`
    : q.t === 'type'
      ? `<input id="answer" class="answer" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" aria-label="Your answer">`
      : `<p><small>Tap the lines in the right order. Tap a chosen line to remove it.</small></p>
        <div class="lines chosen">${quiz.order.map(id => `<button data-unline="${id}">${esc(q.lines[id])}</button>`).join('')}</div>
        <div class="lines">${quiz.pool.filter(x => !quiz.order.includes(x.id)).map(x => `<button data-line="${x.id}">${esc(x.text)}</button>`).join('')}</div>`;
  shell(`<div class="quiz"><div class="quizbar"><a href="#/level/${quiz.t.id}/${quiz.i}" aria-label="Quit challenge">✕</a>
    <progress max="${quiz.list.length}" value="${quiz.n}" aria-label="Question progress"></progress><span aria-label="${quiz.hearts} hearts left">${'♥'.repeat(quiz.hearts) || '♡'}</span></div>
    <div class="card">${q.hard ? '<span class="badge">Hard</span>' : ''}<h2>${esc(q.q)}</h2>${q.code ? `<pre><code>${esc(q.code)}</code></pre>` : ''}${body}
    <div id="feedback" role="status"></div><button class="btn red" data-check>Check</button></div></div>`, quiz.t.id);
  $('#answer')?.focus();
}
function check() {
  if (quiz.answered) return next();
  const q = quiz.list[quiz.n];
  let ok;
  if (q.t === 'mc') { if (quiz.pick === null) return; ok = quiz.options[quiz.pick] === q.o[0]; }
  else if (q.t === 'type') { const v = $('#answer').value.trim(); if (!v) return; ok = v === q.a; }
  else { if (quiz.order.length !== q.lines.length) return; ok = quiz.order.every((id, k) => q.lines[id] === q.lines[k]); }
  quiz.answered = true;
  ok ? quiz.right++ : quiz.hearts--;
  const solution = q.t === 'mc' ? q.o[0] : q.t === 'type' ? q.a : q.lines.join('\n');
  $('#feedback').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? 'Correct!' : 'Not quite.'}</b> ${esc(q.why)}${ok ? '' : `<pre>${esc(solution)}</pre>`}</div>`;
  document.querySelectorAll('.quiz [data-pick], .quiz [data-line], .quiz [data-unline], #answer').forEach(e => e.disabled = true);
  // keep focus off the disabled controls so Enter continues
  const b = $('[data-check]'); b.textContent = 'Continue'; b.focus();
}
function next() {
  quiz.n++;
  if (quiz.hearts > 0 && quiz.n < quiz.list.length) return question();
  finish();
}
function finish() {
  const { t, i, right, list } = quiz, l = t.levels[i], passed = quiz.hearts > 0 && right >= need(l);
  if (passed) {
    if (!quizDone(t, i)) { state.quiz[`${t.id}/${i}`] = true; state.xp += right * 10; }
    markDay();
  }
  shell(hero(passed ? 'Challenges passed!' : 'Almost there',
    passed ? `${right}/${list.length} correct. Now build the mini project to finish the level.` : `${right} correct. You need ${need(l)} of ${list.length} — review the lesson and try again.`, t.hue,
    `<p class="row"><a class="btn red" href="#/${passed ? 'project' : 'level'}/${t.id}/${i}">${passed ? 'Build mini project' : 'Review lesson'}</a></p>`), t.id);
  quiz = null;
}
function markDay() {
  if (!state.days.includes(dayKey())) state.days.push(dayKey());
  save();
}

/* ---------- mini project ---------- */
let proj = null;
function projectPage(t, i) {
  const p = t.levels[i].project;
  proj = { t, i, p };
  const code = state.code[`${t.id}/${i}`] ?? p.starter;
  shell(`<div class="card project"><span class="badge">Mini project</span><h2>${esc(p.title)}</h2><p>${esc(p.brief)}</p>
    ${t.id === 'java' ? '<p><small>Java cannot run in the browser yet: this check reads the structure of your code. Run it on your computer to be sure it works.</small></p>' : ''}
    <textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your code">${esc(code)}</textarea>
    <p class="row">${t.id === 'java' ? '' : '<button class="btn" data-run>▶ Run</button>'}<button class="btn red" data-submit>Submit</button><a class="btn" href="#/level/${t.id}/${i}">Back to lesson</a></p>
    <div id="result" role="status"></div></div>`, t.id);
}
const preview = code => { const f = document.createElement('iframe'); f.sandbox = ''; f.title = 'Preview'; f.srcdoc = code; return f; };
async function runProject(submit) {
  const current = proj, { t, i, p } = current, code = $('#code').value, box = $('#result');
  const buttons = [...document.querySelectorAll('[data-run], [data-submit]')];
  buttons.forEach(b => b.disabled = true);
  box.textContent = t.id === 'python' ? 'Running… the first Python run takes a moment to load.' : 'Running…';
  let r;
  if (!submit) r = t.id === 'web' ? {} : await run(t.id, code, []);
  else r = await checkProject(t.id, p, code);
  if (proj !== current || !box.isConnected) return;
  buttons.forEach(b => b.disabled = false);
  const passed = submit && r.results.every(x => x.ok);
  if (passed && i === doneCount(t)) { state.done[t.id] = i + 1; state.xp += 50; markDay(); }
  const more = i + 1 < t.levels.length;
  box.innerHTML = (r.error ? `<div class="feedback no">${esc(r.error)}</div>` : '')
    + (t.id === 'web' || t.id === 'java' ? '' : `<pre>${esc(r.out || '(no output)')}</pre>`)
    + (submit ? `<ul class="checks">${r.results.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '✕'} ${esc(x.label)}</li>`).join('')}</ul>` : '')
    + (passed ? `<div class="feedback ok"><b>Level complete!</b> ${more ? `<a class="btn red" href="#/level/${t.id}/${i + 1}">Next level</a>` : `You finished ${t.name}.`}</div>` : '');
  if (t.id === 'web') box.prepend(preview(code));
  if (passed) $('.side nav a.on small').textContent = `${doneCount(t)}/${t.levels.length}`;
}

/* ---------- router ---------- */
function route() {
  if (!user) return gate();
  const [page = 'home', id, n] = location.hash.replace(/^#\/?/, '').split('/');
  const t = TRACKS.find(x => x.id === id), i = Number(n);
  quiz = null; proj = null;
  if (['track', 'level', 'quiz', 'project'].includes(page)) {
    if (!t) return pages.home();
    if (page === 'track') pages.track(t);
    else if (!Number.isInteger(i) || !t.levels[i] || !unlocked(t, i)) return location.replace(`#/track/${t.id}`);
    else if (page === 'project' && !quizDone(t, i)) return location.replace(`#/level/${t.id}/${i}`);
    else ({ level: pages.level, quiz: startQuiz, project: projectPage })[page](t, i);
  } else (pages[page] || pages.home)();
  window.scrollTo(0, 0);
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('button');
  if (!el) return;
  const d = el.dataset;
  if (d.signin) {
    el.disabled = true;
    try { await signIn(d.signin); }
    catch (err) {
      const msg = err.code === 'auth/account-exists-with-different-credential' ? 'This email already uses the other sign-in button. Please use that one.'
        : err.code === 'auth/popup-closed-by-user' ? 'Sign-in window closed. Try again.'
        : err.code === 'auth/popup-blocked' ? 'Your browser blocked the popup. Allow popups and try again.' : err.message;
      const box = $('.error'); if (box) box.textContent = msg;
    }
    el.disabled = false;
  } else if (d.signout !== undefined) { await signOutUser(); }
  else if (d.themeSet) { theme(d.themeSet); document.querySelectorAll('[data-theme-set]').forEach(b => b.classList.toggle('on', b === el)); }
  else if (d.menu !== undefined) { el.setAttribute('aria-expanded', $('.shell').classList.toggle('open')); }
  else if (quiz && d.pick !== undefined) { quiz.pick = +d.pick; drawQuestion(); }
  else if (quiz && d.line !== undefined) { quiz.order.push(+d.line); drawQuestion(); }
  else if (quiz && d.unline !== undefined) { quiz.order = quiz.order.filter(x => x !== +d.unline); drawQuestion(); }
  else if (quiz && d.check !== undefined) check();
  else if (proj && (d.run !== undefined || d.submit !== undefined)) runProject(d.submit !== undefined);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'answer' && quiz) { e.preventDefault(); check(); } });
document.addEventListener('input', e => {
  if (e.target.id === 'code' && proj) { state.code[`${proj.t.id}/${proj.i}`] = e.target.value; save(); }
  if (e.target.id !== 'search') return;
  const s = e.target.value.trim().toLowerCase();
  const hits = !s ? [] : TRACKS.flatMap(t => t.levels.map((l, i) => ({ t, l, i })))
    .filter(({ t, l }) => `${t.name} ${l.title} ${l.text.join(' ')}`.toLowerCase().includes(s)).slice(0, 6);
  $('#results').innerHTML = hits.map(({ t, l, i }) => `<a href="#/${unlocked(t, i) ? `level/${t.id}/${i}` : `track/${t.id}`}">${unlocked(t, i) ? '' : '🔒 '}${t.name}: ${l.title}</a>`).join('') || (s ? '<small>No lessons found</small>' : '');
});
// Tab inserts spaces in the editor; Escape leaves it.
document.addEventListener('keydown', e => {
  if (e.target.id !== 'code') return;
  if (e.key === 'Escape') e.target.blur();
  if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); e.target.setRangeText('    ', e.target.selectionStart, e.target.selectionEnd, 'end'); e.target.dispatchEvent(new Event('input', { bubbles: true })); }
});
window.addEventListener('hashchange', route);

initAuth(u => { user = u; state = u ? load() : null; root.innerHTML = ''; route(); })
  .catch(() => { user = null; gate(); $('.error').textContent = 'Could not reach the sign-in service. Check your connection and reload.'; });
