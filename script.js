window.LS_VERSION = 14;
/* LittleSteps – flow: Login → Menu → Lesson → Activity → Practice → Quiz → Feedback → Reward → Progress */
const $ = s => document.querySelector(s), app = $('#app');
const AV = ['🦁', '🐼', '🐰', '🐯', '🐸', '🦄'];
const STEPS = ['Intro', 'Goals', 'Lesson', 'Activity', 'Practice', 'Quiz', 'Feedback', 'Rewards'];
const T = {
  letters: { n: 'Letters', i: '🔤', c: '#2f7de1', say: d => `${d[0]} is for ${d[2]}`,
    d: [['A', '🍎', 'Apple'], ['B', '⚽', 'Ball'], ['C', '🐱', 'Cat'], ['D', '🐶', 'Dog'], ['E', '🥚', 'Egg']] },
  numbers: { n: 'Numbers', i: '🔢', c: '#2fb344', say: d => `${d[0]}. ${d[2]}`,
    d: [['1', '🍎', 'One'], ['2', '🍎🍎', 'Two'], ['3', '🍎🍎🍎', 'Three'], ['4', '🍎🍎🍎🍎', 'Four'], ['5', '🍎🍎🍎🍎🍎', 'Five']] },
  shapes: { n: 'Shapes', i: '🔷', c: '#f5b800', say: d => `This is a ${d[2]}`,
    d: [['Circle', '🟠', 'Circle'], ['Square', '🟩', 'Square'], ['Triangle', '🔺', 'Triangle'], ['Star', '⭐', 'Star'], ['Heart', '❤️', 'Heart']] },
  colors: { n: 'Colors', i: '🎨', c: '#17b8c9', say: d => `This is ${d[2]}`,
    d: [['Red', '🔴', 'Red'], ['Blue', '🔵', 'Blue'], ['Yellow', '🟡', 'Yellow'], ['Green', '🟢', 'Green'], ['Purple', '🟣', 'Purple']] }
};
const GOOD = ['Yay! Great job!', 'Woohoo!', 'Wow, you are so smart!', 'Hooray!', 'Yippee!', 'You did it!'];
const BAD = ['Oopsie! Try again!', 'Uh oh! You can do it!', 'Almost! Try again!'];
let DB = {}; try { DB = JSON.parse(localStorage.getItem('littlesteps') || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem('littlesteps', JSON.stringify(DB)); } catch (e) {} };
let S = {}, sound = true, selAv = AV[0];
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => [...a].sort(() => Math.random() - .5);
const show = h => { app.innerHTML = h; window.scrollTo(0, 0); };
const stars = n => '⭐'.repeat(n) + '☆'.repeat(3 - n);

/* Kid-friendly voice: pick a bright female English voice, high pitch, slightly slow */
function kidVoice() {
  const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang));
  let sv = null; try { sv = localStorage.getItem('ls_voice'); } catch (e) {}
  const mine = v.find(x => x.name == sv); if (mine) return mine;
  for (const r of [/\bana\b/i, /jenny/i, /aria/i, /samantha/i, /zira/i, /google uk english female/i, /google us english/i, /karen/i, /tessa/i, /female/i]) { const f = v.find(x => r.test(x.name)); if (f) return f; }
  return v[0] || null;
}
function nextVoice() {
  const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)); if (!v.length) return toast('No voices found on this device', 'bad');
  const nv = v[(v.indexOf(kidVoice()) + 1) % v.length];
  try { localStorage.setItem('ls_voice', nv.name); } catch (e) {}
  toast('🎤 ' + nv.name.split(' - ')[0].replace('Microsoft ', ''), 'good'); say("Hi! I'm Pip! Let's play and learn!");
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
function toggleFull() { const d = document.documentElement; document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen && d.requestFullscreen().catch(() => {}); }
function say(t) {
  lastSay = t; { const b = $('#bub'); if (b) b.textContent = t; }
  if (!sound || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.voice = kidVoice(); u.lang = 'en-US'; u.rate = 1; u.pitch = 2; speechSynthesis.speak(u);
}
function toggleSound() { sound = !sound; $('#soundBtn').textContent = sound ? '🔊' : '🔇'; if (!sound) speechSynthesis.cancel(); }
function toast(m, cls) {
  const t = $('#toast'); t.textContent = m; t.className = 'show ' + cls;
  clearTimeout(toast.id); toast.id = setTimeout(() => t.className = '', 1400);
}
const cheer = () => { const m = rnd(GOOD); toast('🎉 ' + m, 'good'); say(m); mood(rnd(['🤩', '🥳', '😄'])); sfx('ok'); };
const oops = () => { const m = rnd(BAD); toast('💪 ' + m, 'bad'); say(m); mood('🤗'); sfx('bad'); };
function confetti() {
  const box = $('#confetti');
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('span');
    s.textContent = rnd(['🎉', '⭐', '🎈', '✨', '🌈']);
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 1.2 + 's';
    box.appendChild(s); setTimeout(() => s.remove(), 4500);
  }
}
const totalStars = u => Object.values(DB[u].p).reduce((a, p) => a + p.stars, 0);

/* ---------- 1. LOGIN / PROFILE SELECTION ---------- */
let gmode = 'login';
let gteach = false;
function gateTab(m) {
  gmode = m; const reg = m == 'register';
  $('#tabL').classList.toggle('on', !reg); $('#tabR').classList.toggle('on', reg);
  $('#goBtn').textContent = reg ? '✨ Create account' : '🔑 Log in';
  $('#gtxt').textContent = gteach ? (reg ? 'New teacher account. Ask your school for the teacher code.' : 'Teacher login') : reg ? 'Make your own account. Only you can open it!' : 'Log in to see your stars and stickers!';
  $('#code').hidden = !(gteach && reg); $('#pw').autocomplete = reg ? 'new-password' : 'current-password'; $('#msg').textContent = '';
  $('.gkid').textContent = gteach ? '👩‍🏫' : '🧒'; $('#tBtn').textContent = gteach ? '🧒 I am a student' : '👩‍🏫 Teacher';
}
function gateTeacher() { gteach = !gteach; gateTab(gmode); }
function login() {   // shows the first page (gate); nothing else is reachable until a student logs in
  S = {}; speechSynthesis && speechSynthesis.cancel(); applyTheme('LittleSteps', '#ff7a3d');
  app.hidden = true; $('#gate').hidden = false; $('#un').value = ''; $('#pw').value = ''; $('#pw').type = 'password'; $('#eye').textContent = '👁'; gteach = false; $('#code').value = ''; gateTab('login');
}
function showPw() { const p = $('#pw'), show = p.type == 'password'; p.type = show ? 'text' : 'password'; $('#eye').textContent = show ? '🙈' : '👁'; }
function gateGo() { auth(gmode); }
document.addEventListener('keydown', e => { if (e.key == 'Enter' && !$('#gate').hidden) gateGo(); });
async function auth(act) {
  const name = $('#un').value.trim(), password = $('#pw').value, m = $('#msg');
  const bad = t => { m.textContent = t; say(t); $('#un').classList.add('shake'); setTimeout(() => $('#un').classList.remove('shake'), 500); };
  if (name.length < 3) return bad('Username needs 3 or more letters.');
  if (password.length < 4) return bad('Password needs 4 or more characters.');
  m.textContent = '⏳ One moment...';
  const d = await api(gteach ? 't_' + act : act, { name, password, avatar: rnd(AV), code: $('#code').value });
  if (!d) return bad("Something went wrong saving on this device. Please try again.");
  if (d.error) return bad(d.error == 'taken' ? 'That username is taken. Try another!' : d.error == 'wrong' ? 'Wrong username or password.' : d.error == 'code' ? 'Wrong teacher code.' : d.error == 'invalid' ? 'Username 3–12 letters, password 4 or more.' : 'Server problem: ' + d.error);
  $('#pw').value = ''; gteach ? enterTeacher(d) : enter(d);
}
function enter(d) {
  const name = d.student.name, old = DB[name] || {}, u = DB[name] = { av: d.student.avatar, p: {}, lv: {}, stk: d.stickers || [], seen: old.seen || {} };
  S.user = name; S.sid = d.student.id; CG = d.games || []; setLevels(d.levels || []); CERTS = (d.certs || []).map(c => ({ ...c, student: name }));
  d.results.forEach(r => {
    if (+r.level < 1) { const p = u.p[r.activity] = u.p[r.activity] || { best: 0, stars: 0, tries: 0, last: 0 }; p.stars = Math.max(p.stars, +r.stars); p.best = Math.max(p.best, +r.stars == 3 ? 4 : +r.stars == 2 ? 3 : 2); return; }
    const L = u.lv[r.activity] = u.lv[r.activity] || {}; L[r.level] = Math.max(L[r.level] || 0, +r.stars);
  });
  Object.keys(u.lv).forEach(k => {
    const n = Object.keys(u.lv[k]).length, p = u.p[k] = u.p[k] || { best: 0, stars: 0, tries: 0, last: 0 };
    p.best = Math.max(p.best, Math.min(4, Math.floor(n / 2.5))); p.stars = Math.max(p.stars, Math.ceil(n / 4));
  });
  save(); $('#top').hidden = false;
  if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  menu();
}
function logout() { api('logout'); login(); }

function startTopic(k) { S.t = k; S.step = 0; S.li = 0; flow(); }

/* ---------- 3–9. LEARNING FLOW ---------- */
function mkQs(n) {
  const d = T[S.t].d;
  return shuf(d).slice(0, n).map(x => ({ d: x, o: shuf([x, ...shuf(d.filter(y => y != x)).slice(0, 2)]) }));
}
function next() {
  S.step++; S.ans = null; S.qi = 0;
  if (S.step == 3) { S.set = shuf(T[S.t].d).slice(0, 4); S.chips = shuf(S.set); S.matched = []; S.sel = null; }
  if (S.step == 4) S.qs = mkLevel(S.t, 2).slice(0, 3);
  if (S.step == 5) { S.qs = mkLevel(S.t, 3).slice(0, 4); S.score = 0; }
  if (S.step == 7) saveProgress();
  flow();
}
function flow() {
  const t = T[S.t], d = t.d[S.li], st = S.step;
  const bar = `<div class="steps">${STEPS.map((s, i) => `<span class="step ${i < st ? 'done' : i == st ? 'now' : ''}">${s}</span>`).join('')}</div>`;
  let h = '', speak = '';
  if (st == 0) {
    h = `<div class="mascot">🧒</div><h1>Let's learn ${t.n}!</h1><p>${t.i} Ready for an adventure?</p><button class="btn big" onclick="next()">Let's go! 🚀</button>`;
    speak = `Let's learn ${t.n}!`;
  } else if (st == 1) {
    h = `<h1>Today I will...</h1><ul class="goals"><li>👀 Look at ${t.n.toLowerCase()}</li><li>🎮 Play a matching game</li><li>⭐ Win stars!</li></ul><button class="btn big" onclick="next()">I'm ready! 💪</button>`;
    speak = 'Today I will look, play, and win stars!';
  } else if (st == 2) {
    const last = S.li == t.d.length - 1;
    h = `<div class="big-card" style="--c:${t.c}"><div class="lab">${d[0]}</div><div class="vis">${d[1]}</div><div class="nm">${d[2]}</div></div>
    <div class="row"><button class="btn" onclick="say(T[S.t].say(T[S.t].d[S.li]))">🔊 Hear it</button></div>
    <div class="row"><button class="btn" ${S.li ? '' : 'disabled'} onclick="S.li--;flow()">⬅ Back</button>
    <button class="btn big" onclick="${last ? 'next()' : 'S.li++;flow()'}">${last ? "Let's play! 🎮" : 'Next ➡'}</button></div><p class="center">${S.li + 1} of ${t.d.length}</p>`;
    speak = t.say(d);
  } else if (st == 3) {
    const m = S.matched;
    h = `<h2 class="center">Match each picture to its name!</h2><div class="match">
    <div class="col">${S.chips.map(x => `<div class="chip ${m.includes(x[0]) ? 'gone' : ''} ${S.sel == x[0] ? 'sel' : ''}" tabindex="0" draggable="true" ondragstart="event.dataTransfer.setData('t','${x[0]}')" onclick="selChip('${x[0]}')">${x[1]}</div>`).join('')}</div>
    <div class="col">${S.set.map(x => `<div class="slot ${m.includes(x[0]) ? 'ok' : ''}" tabindex="0" ondragover="event.preventDefault()" ondrop="drop(event,'${x[0]}')" onclick="drop(null,'${x[0]}')">${x[0]} ${m.includes(x[0]) ? x[1] : ''}</div>`).join('')}</div></div>
    <p class="center">Drag a picture to its name, or tap the picture then the name.</p>
    <div class="row"><button class="btn big" ${m.length == S.set.length ? '' : 'disabled'} onclick="next()">Next ➡</button></div>`;
  } else if (st == 4 || st == 5) {
    h = quizHtml(st == 4);
  } else if (st == 6) {
    const sc = S.score, msg = sc == 4 ? ['Superstar!', '🌟'] : sc == 3 ? ['Great work!', '😄'] : sc == 2 ? ['Good try!', '🙂'] : ['Keep practicing, you can do it!', '🤗'];
    h = `<div class="mascot">${msg[1]}</div><h1>${msg[0]}</h1><div class="score">${sc} / 4</div><p>${sc >= 3 ? 'You know ' + t.n.toLowerCase() + ' so well!' : 'Let\'s practice some more next time!'}</p><button class="btn big" onclick="next()">See my rewards 🏆</button>`;
    speak = msg[0];
  } else {
    const s = S.stars;
    h = `<div class="mascot">🏆</div><h1>You earned ${s} star${s > 1 ? 's' : ''}!</h1><div class="stars">${[0, 1, 2].map(i => `<i style="animation-delay:${i * .25}s">${i < s ? '⭐' : '☆'}</i>`).join('')}</div>
    <p class="ok-t">✔ Progress saved for your teacher.</p>
    <div class="row"><button class="btn big" onclick="menu()">🏠 Menu</button><button class="btn" onclick="startTopic(S.t)">🔁 Play again</button><button class="btn" onclick="hub(S.t)">🎮 Levels</button><button class="btn" onclick="progress()">📊 My Progress</button></div>`;
    speak = `Wow! You earned ${s} stars!`;
  }
  view(t.n, t.c, `${bar}<section class="center">${h}</section>`);
  if (st == 7) confetti();
  if (speak) say(speak);
  if (st == 4 || st == 5) { const q = S.qs[S.qi]; if (!S.ans) say(q.s || q.q); }
}

/* Interactive activity */
function selChip(k) { S.sel = k; say(k); flow(); }
function drop(e, k) {
  const c = e ? e.dataTransfer.getData('t') : S.sel;
  if (!c) return toast('👆 Pick a picture first!', 'bad');
  if (c == k) { S.matched.push(k); S.sel = null; flow(); cheer(); } else oops();
}

/* Practice (retry allowed) and Quiz (one try) */
function qnext() { S.qi++; S.ans = null; S.qi >= S.qs.length ? next() : flow(); }

/* Progress update */
function saveProgress() {
  S.stars = Math.max(1, S.score == 4 ? 3 : S.score == 3 ? 2 : 1);
  const p = DB[S.user].p[S.t] || { best: 0, stars: 0, tries: 0, last: 0 };
  p.best = Math.max(p.best, S.score); p.stars = Math.max(p.stars, S.stars); p.tries++; p.last = S.score;
  DB[S.user].p[S.t] = p; save(); if (S.sid) api('save', { student_id: S.sid, activity: S.t, level: 0, stars: S.stars });
}

/* ---------- Student progress ---------- */
function progress() {
  const u = DB[S.user], done = Object.keys(u.p).filter(k => T[k]).length;
  const badges = [['🥉', 'First topic', done >= 1], ['🥈', 'Two topics', done >= 2], ['🥇', 'All topics', done == 4], ['🏆', 'All 3 stars', done == 4 && Object.values(u.p).every(p => p.stars == 3)]];
  view('My Progress & Rewards','#f4745f',`<section><p class="center">Total stars: ⭐ ${totalStars(S.user)}</p>
  ${Object.entries({ ...T, ...MODS }).map(([k, t]) => { const p = u.p[k], pc = p ? (p.best ? p.best * 25 : p.stars * 33) : 0; return `<div class="prog"><div style="font-size:2.4rem">${t.i}</div><div><b>${t.n}</b> ${p ? stars(p.stars) : '– not played yet'}<div class="bar"><b style="width:${pc}%;background:${t.c}"></b></div></div><div>${pc}%</div></div>`; }).join('')}
  ${CERTS.length ? '<h3 class="center">🏅 My certificates</h3><div class="row">' + CERTS.map((c, i) => `<button class="btn big" onclick="certView(CERTS[${i}])">🏅 ${esc(c.title)}</button>`).join('') + '</div>' : ''}<h3 class="center">My stickers (${(u.stk || []).length}/${STK.length})</h3><div class="album">${STK.map(x => `<span class="${(u.stk || []).includes(x) ? '' : 'no'}">${(u.stk || []).includes(x) ? x : '❔'}</span>`).join('')}</div><h3 class="center">My badges</h3><div class="row">${badges.map(b => `<div class="center" style="margin:8px;opacity:${b[2] ? 1 : .25}"><div style="font-size:3rem">${b[0]}</div><small>${b[1]}</small></div>`).join('')}</div>
  <div class="row"><button class="btn big" onclick="menu()">🏠 Back to Menu</button></div></section>`);
}


/* ---------- Screen frame: orange sidebar + coloured title banner ---------- */
function view(t, c, h) {
  $('#gate').hidden = true; app.hidden = false;
  const back = !S.user ? '' : t == 'LittleSteps Menu' ? 'logout()' : 'menu()';
  const th = applyTheme(t, c);
  show(`<div class="screen" style="--c:${c};--d1:'${th[2]}';--d2:'${th[3]}'"><aside class="side">${back ? `<button class="round" onclick="${back}" aria-label="Back">←</button>` : '<span class="round ghosty"></span>'}${S.user ? `<div class="badge">⭐ ${totalStars(S.user)}</div>` : ''}
  <div class="mas"><div class="bub" id="bub">${lastSay || "Hi, I'm Pip!"}</div><div class="kidwrap"><span class="cap">🧢</span><span id="kid" class="kid ${kidFace != '🧒' ? 'hop' : ''}">${kidFace}</span></div><div class="tag">Pip</div><div class="pals"><span>🐻</span><span>🐰</span><span>🐥</span></div></div>
  <div class="ctl"><button class="round sm" id="soundBtn" onclick="toggleSound()" aria-label="Sound">${sound ? '🔊' : '🔇'}</button><button class="round sm" onclick="toggleFull()" aria-label="Full screen">⛶</button><button class="round sm" onclick="nextVoice()" aria-label="Change voice">🎤</button></div></aside>
  <div class="mp"><div class="ttl"><span>✦</span> ${t} <span>✦</span></div><div class="body">${h}</div></div></div>`);
}
const MODS = { puzzles: { n: 'Puzzles', i: '🧩', c: '#8e5be8' }, games: { n: 'Games', i: '🎮', c: '#ff8a3d' }, creativity: { n: 'Creativity', i: '💡', c: '#f06bb5' }, stories: { n: 'Stories', i: '📖', c: '#3cc79a' } };
function award(k, s) {
  const p = DB[S.user].p[k] || { best: 0, stars: 0, tries: 0, last: 0 };
  p.stars = Math.max(p.stars, s); p.tries++; DB[S.user].p[k] = p; save(); toast(`⭐ You earned ${s} star${s > 1 ? 's' : ''}!`, 'good');
}

/* ---------- 2. MAIN MENU (8 tiles) ---------- */
function menu() {
  if (!S.user) return login();
  S.t = null; speechSynthesis && speechSynthesis.cancel();
  const tile = (k, t, fn) => { const p = DB[S.user].p[k]; return `<button class="topic" style="--c:${t.c}" onclick="${fn}"><span>${t.i}</span>${t.n}<small>${p ? stars(p.stars) : 'New!'}</small></button>`; };
  view('LittleSteps Menu', '#ff7a3d', `<h2 class="center">Hi ${DB[S.user].av} ${S.user}! ⭐ ${totalStars(S.user)}</h2>
  <div class="topics">${Object.entries(T).map(([k, t]) => tile(k, t, `hub('${k}')`)).join('')}${Object.entries(MODS).map(([k, t]) => tile(k, t, `hub('${k}')`)).join('')}${CG.filter(g => maxLv('g_' + g.id)).map(g => tile('g_' + g.id, { n: esc(g.title), i: esc(g.icon), c: cgColor(g) }, `hub('g_${g.id}')`)).join('')}</div>
  <div class="row"><button class="btn big" onclick="progress()">📊 My Progress &amp; Rewards</button></div>`);
  say(`Hi ${S.user}! What shall we learn?`);
}

/* ---------- Puzzles: complete the pattern ---------- */
function puzzles() { S.pz = { n: 0 }; puzzle(); }
function puzzle() {
  const z = S.pz, [a, b, c] = shuf(['🍎', '🐱', '⭐', '🔵', '🐶', '🌙']), base = rnd([[a, b], [a, a, b], [a, b, c]]);
  z.ans = base[0]; z.seq = [...base, ...base]; z.o = shuf([a, b, c]);
  view('Puzzles', '#8e5be8', `<h2 class="center">🧩 Pattern ${z.n + 1} of 4: what comes next?</h2><div class="vis center">${z.seq.join(' ')} ❓</div>
  <div class="opts">${z.o.map(o => `<button class="opt" onclick="pzPick('${o}')">${o}</button>`).join('')}</div>`);
  say('What comes next?');
}
function pzPick(o) {
  const z = S.pz; if (o != z.ans) return oops();
  cheer(); z.n++; if (z.n < 4) return puzzle();
  award('puzzles', 3); confetti();
  view('Puzzles', '#8e5be8', `<div class="center"><div class="mascot">🏆</div><h1>Puzzle master!</h1><button class="btn big" onclick="puzzles()">🔁 Play again</button><button class="btn" onclick="menu()">🏠 Menu</button></div>`);
}

/* ---------- Games: memory match ---------- */
function games() { const e = shuf(['🍎', '🐱', '⭐', '🐶', '🚗', '🌈']).slice(0, 6); S.g = { c: shuf([...e, ...e]), o: [], m: [], mv: 0 }; drawGame(); }
function drawGame() {
  const g = S.g, up = i => g.o.includes(i) || g.m.includes(i);
  view('Games', '#ff8a3d', `<h2 class="center">Find the matching pairs! Moves: ${g.mv}</h2><div class="memo">${g.c.map((x, i) => `<button class="card-m ${up(i) ? 'up' : ''} ${g.wd ? 'wd' : ''}" onclick="flip(${i})">${up(i) ? x : '❓'}</button>`).join('')}</div>
  ${g.m.length == 12 ? '<div class="row"><button class="btn big" onclick="games()">🔁 Play again</button></div>' : ''}`);
}
function flip(i) {
  const g = S.g; if (g.o.length == 2 || g.o.includes(i) || g.m.includes(i)) return;
  g.o.push(i);
  if (g.o.length == 2) {
    g.mv++; const [a, b] = g.o;
    if (g.c[a] == g.c[b]) { g.m.push(a, b); g.o = []; cheer(); if (g.m.length == 12) { award('games', g.mv <= 10 ? 3 : g.mv <= 14 ? 2 : 1); confetti(); } }
    else setTimeout(() => { g.o = []; drawGame(); }, 900);
  }
  drawGame();
}

/* ---------- Creativity: drawing board ---------- */
const pen = { c: '#ff4d4d', on: false };
function creativity() {
  view('Creativity', '#f06bb5', `<div class="row">${['#ff4d4d', '#ffa94d', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa', '#000000'].map(c => `<button class="sw" style="background:${c}" onclick="pen.c='${c}'" aria-label="Color"></button>`).join('')}
  <button class="btn" onclick="pen.c='#fff'">🧽 Erase</button><button class="btn" onclick="initCv()">🗑 Clear</button><button class="btn big" onclick="award('creativity',2)">✅ Done</button></div><canvas id="cv" width="900" height="460"></canvas>`);
  initCv();
}
function initCv() {
  const cv = $('#cv'), x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 460); x.lineCap = 'round';
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 900 / r.width, (e.clientY - r.top) * 460 / r.height]; };
  cv.onpointerdown = e => { pen.on = true; x.strokeStyle = pen.c; x.lineWidth = pen.c == '#fff' ? 36 : 12; const p = pos(e); x.beginPath(); x.moveTo(...p); x.lineTo(p[0] + .1, p[1]); x.stroke(); };
  cv.onpointermove = e => { if (pen.on) { x.lineTo(...pos(e)); x.stroke(); } };
  cv.onpointerup = cv.onpointerleave = () => pen.on = false;
}

/* ---------- Stories ---------- */
const ST = [['The Happy Cat', [['🐱', 'A little cat woke up in the morning.'], ['🥛', 'She found a bowl of milk.'], ['😸', 'The cat was very happy!']]],
  ['The Red Apple', [['🌳', 'A tree grew a red apple.'], ['🍎', 'The apple fell down.'], ['🐶', 'A dog said thank you!']]],
  ['Sunny Day', [['☀️', 'The sun came up.'], ['🌈', 'A rainbow appeared.'], ['🎈', 'Everyone played outside!']]]];
function stories() { view('Stories', '#3cc79a', `<h2 class="center">Pick a story!</h2><div class="row">${ST.map((s, i) => `<button class="btn big" onclick="story(${i},0)">📖 ${s[0]}</button>`).join('')}</div>`); say('Pick a story!'); }
function story(i, p) {
  const [t, pg] = ST[i], [e, tx] = pg[p], last = p == pg.length - 1;
  view(t, '#3cc79a', `<div class="big-card" style="--c:#3cc79a"><div class="vis">${e}</div><div class="nm">${tx}</div></div>
  <div class="row"><button class="btn" onclick="say('${tx}')">🔊 Read to me</button></div>
  <div class="row"><button class="btn" onclick="${p ? `story(${i},${p - 1})` : 'stories()'}">⬅ Back</button><button class="btn big" onclick="${last ? `finishStory()` : `story(${i},${p + 1})`}">${last ? 'The End ⭐' : 'Next ➡'}</button></div>`);
  say(tx);
}
function finishStory() { award('stories', 1); confetti(); stories(); }

/* ---------- LEVELS 1–10 for every activity ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), rp = (a, k) => shuf(a).slice(0, k), AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const opts = (a, pool, k) => shuf([a, ...rp(pool.filter(x => x != a), k - 1)]);
const near = (a, k) => { const s = new Set([a]); let g = 0; while (s.size < k && g++ < 60) { const v = a + ri(-4, 4); if (v >= 0) s.add(v); } return shuf([...s]); };
/* ---------- Question banks: many types per activity, no repeats ---------- */
const K = n => Math.min(6, 2 + Math.ceil(n / 2));
const LET = [['A', '🍎'], ['B', '⚽'], ['C', '🐱'], ['D', '🐶'], ['E', '🥚'], ['F', '🐟'], ['G', '🍇'], ['H', '🏠'], ['I', '🍦'], ['J', '🧃'], ['K', '🪁'], ['L', '🍋'], ['M', '🌙'], ['N', '🥜'], ['O', '🐙'], ['P', '🐧'], ['Q', '👑'], ['R', '🌈'], ['S', '⭐'], ['T', '🌳'], ['U', '☂️'], ['V', '🎻'], ['W', '🐋'], ['Y', '🪀'], ['Z', '🦓']];
const WORDS = [['CAT', '🐱'], ['DOG', '🐶'], ['SUN', '☀️'], ['BUS', '🚌'], ['PIG', '🐷'], ['HAT', '🎩'], ['CUP', '☕'], ['BED', '🛏️'], ['FOX', '🦊'], ['BEE', '🐝'], ['BAT', '🦇'], ['COW', '🐮']];
const SH = [['Circle', '🟠'], ['Square', '🟦'], ['Triangle', '🔺'], ['Star', '⭐'], ['Heart', '❤️'], ['Diamond', '🔶'], ['Pentagon', '⬟'], ['Hexagon', '⬢'], ['Oval', '🥚'], ['Crescent', '🌙']];
const PG = [['Triangle', '🔺', 3], ['Square', '🟦', 4], ['Pentagon', '⬟', 5], ['Hexagon', '⬢', 6], ['Octagon', '🛑', 8]];
const OS = [['⚽', 'Circle'], ['🍕', 'Triangle'], ['🎲', 'Square'], ['📱', 'Rectangle'], ['🕐', 'Circle'], ['⛵', 'Triangle'], ['🍪', 'Circle'], ['📺', 'Rectangle'], ['🧀', 'Triangle'], ['🪟', 'Square'], ['🚪', 'Rectangle'], ['🏐', 'Circle']];
const CL = [['Red', '🔴'], ['Blue', '🔵'], ['Yellow', '🟡'], ['Green', '🟢'], ['Purple', '🟣'], ['Orange', '🟠'], ['Brown', '🟤'], ['Black', '⚫'], ['White', '⚪']];
const OB = [['🍌', 'Yellow'], ['🍎', 'Red'], ['🌿', 'Green'], ['🫐', 'Blue'], ['🍊', 'Orange'], ['🍇', 'Purple'], ['🐻', 'Brown'], ['☁️', 'White'], ['🍓', 'Red'], ['🌻', 'Yellow'], ['🐸', 'Green'], ['🦋', 'Blue']];
const MX = [['Red + Yellow', 'Orange'], ['Blue + Yellow', 'Green'], ['Red + Blue', 'Purple'], ['Red + White', 'Pink'], ['Black + White', 'Gray'], ['Blue + White', 'Light Blue'], ['Red + Green', 'Brown']];
const RB = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'];
const NN = [['🍎', 'apples'], ['🐥', 'chicks'], ['⭐', 'stars'], ['🎈', 'balloons'], ['🐟', 'fish'], ['🍓', 'strawberries']];
const CAT = [['🍎', '🍌', '🍇', '🍓', '🍊', '🍉'], ['🐱', '🐶', '🐰', '🐻', '🐼', '🐸'], ['🚗', '🚌', '🚲', '✈️', '🚀', '🚂'], ['⚽', '🏀', '🏈', '🎾', '🏐', '🎱']];
ST.push(['The Little Fish', [['🐟', 'A little fish swam in the sea.'], ['🐙', 'He met a big octopus.'], ['🤝', 'They became best friends!']]], ['The Rocket', [['🚀', 'A rocket flew up high.'], ['🌙', 'It landed on the moon.'], ['👋', 'The astronaut waved hello!']]], ['The Bunny', [['🐰', 'A little bunny woke up.'], ['🥕', 'He found a big carrot.'], ['😋', 'Yum! It was so tasty!']]], ['Rainy Day', [['🌧️', 'It started to rain.'], ['☂️', 'She opened her umbrella.'], ['🐸', 'The frog jumped for joy!']]]);
const SP = () => ST.flatMap(s => s[1]), A26 = AB.split(''), cnt = (l, e) => l.filter(x => x == e).length;
const sy6 = () => rp(['🍎', '🐱', '⭐', '🔵', '🐶', '🌙', '🚗', '🌈', '🍓', '🐸'], 6);
const patQ = (B, m, n) => {
  const sy = sy6(), b = B.map(i => sy[i]), p = m == 1 ? ri(1, b.length - 1) : 0, seq = [...b, ...b, ...b.slice(0, p)]; let a = b[p];
  if (m == 2) { const h = ri(1, seq.length - 2); a = seq[h]; seq[h] = '❓'; return { q: 'Which one is missing?', vis: seq.join(' '), o: opts(a, sy, K(n)), a }; }
  return { q: 'What comes next?', vis: seq.join(' ') + ' ❓', o: opts(a, sy, K(n)), a };
};
const mixQ = (list, pool) => n => { const [m, a] = rnd(list), p = m.split(' + '); if (Math.random() < .5) p.reverse(); return { q: 'What color do you get?', vis: p.join(' + '), o: opts(a, pool, Math.min(K(n) + 1, pool.length)), a }; };
/* Types are ordered easy → hard. Level n uses a sliding window of them, so questions mix and get harder */
const GT = {
  letters: [
    n => { const pl = LET.slice(0, Math.min(25, 6 + n * 2)), d = rnd(pl); return { q: `Which picture starts with “${d[0]}”?`, vis: d[0], o: opts(d[1], pl.map(x => x[1]), K(n)), a: d[1] }; },
    n => { const pl = LET.slice(0, Math.min(25, 6 + n * 2)), d = rnd(pl); return { q: 'Which letter is for this picture?', vis: d[1], o: opts(d[0], pl.map(x => x[0]), K(n)), a: d[0] }; },
    n => { const d = rnd(LET)[0], l = d.toLowerCase(); return { q: `Which small letter matches “${d}”?`, vis: d, o: opts(l, A26.map(x => x.toLowerCase()), K(n)), a: l }; },
    n => { const i = ri(0, 22); return { q: 'What letter comes next?', vis: `${AB[i]} ${AB[i + 1]} ❓`, o: opts(AB[i + 2], A26, K(n)), a: AB[i + 2] }; },
    n => { const i = ri(2, 25); return { q: `What letter comes before “${AB[i]}”?`, vis: `❓ ${AB[i]}`, o: opts(AB[i - 1], A26, K(n)), a: AB[i - 1] }; },
    n => { const i = ri(0, 21); return { q: 'Which letter is missing?', vis: `${AB[i]} ❓ ${AB[i + 2]} ${AB[i + 3]}`, o: opts(AB[i + 1], A26, K(n)), a: AB[i + 1] }; },
    n => { const [w, e] = rnd(WORDS), j = ri(0, 2); return { q: 'Which letter finishes the word?', vis: `${e} ${[...w].map((c, x) => x == j ? '_' : c).join(' ')}`, o: opts(w[j], A26, K(n)), a: w[j] }; },
    n => { const f = Math.random() < .5, l = rp(A26, Math.min(5, 2 + Math.ceil(n / 3))).sort(); return { q: `Which letter comes ${f ? 'FIRST' : 'LAST'} in the alphabet?`, vis: l.join(' '), o: shuf(l), a: f ? l[0] : l[l.length - 1] }; }
  ],
  numbers: [
    n => { const [e, w] = rnd(NN), a = ri(1, Math.min(10, 3 + n)); return { q: `How many ${w}?`, vis: e.repeat(a), o: near(a, K(n)), a }; },
    n => { const s = ri(1, 10 + n); return Math.random() < .5 ? { q: 'What number comes next?', vis: `${s} ${s + 1} ❓`, o: near(s + 2, K(n)), a: s + 2 } : { q: 'What number comes before?', vis: `❓ ${s + 1} ${s + 2}`, o: near(s, K(n)), a: s }; },
    n => { const [A, B] = rp(NN, 2), a = ri(1, 7); let b; do b = ri(1, 7); while (b == a); const m = Math.random() < .5; return { q: m ? 'Which group has MORE?' : 'Which group has FEWER?', vis: `${A[0].repeat(a)}  vs  ${B[0].repeat(b)}`, o: shuf([A[0], B[0]]), a: (a > b) == m ? A[0] : B[0] }; },
    n => { const mx = Math.min(10, 4 + n), x = ri(1, mx - 1), y = ri(1, mx - x); return { q: 'Add them up!', vis: `${x} + ${y} = ❓`, o: near(x + y, K(n)), a: x + y }; },
    n => { const st = n < 7 ? 2 : rnd([2, 5, 10]), s = st * ri(0, 3); return { q: `Count by ${st}s! What comes next?`, vis: `${s} ${s + st} ${s + 2 * st} ❓`, o: near(s + 3 * st, K(n)), a: s + 3 * st }; },
    n => { const s = ri(1, 12), h = ri(0, 3); return { q: 'Which number is missing?', vis: [0, 1, 2, 3].map(i => i == h ? '❓' : s + i).join(' '), o: near(s + h, K(n)), a: s + h }; },
    n => { const x = ri(5, Math.min(20, 6 + n)), y = ri(1, x - 1); return { q: 'Take away!', vis: `${x} − ${y} = ❓`, o: near(x - y, K(n)), a: x - y }; },
    n => { const l = rp([...Array(30).keys()].map(x => x + 1), Math.min(5, 3 + Math.floor(n / 3))), b = Math.random() < .5; return { q: `Which number is the ${b ? 'BIGGEST' : 'SMALLEST'}?`, vis: l.join(' '), o: l, a: b ? Math.max(...l) : Math.min(...l) }; },
    n => { const x = ri(3, 10), y = ri(4, 10); return Math.random() < .5 ? { q: 'Double it!', vis: `${x} + ${x} = ❓`, o: near(2 * x, K(n)), a: 2 * x } : { q: 'Add them up!', vis: `${x + 3} + ${y} = ❓`, o: near(x + 3 + y, K(n)), a: x + 3 + y }; }
  ],
  shapes: [
    n => { const pl = SH.slice(0, Math.min(10, 6 + n)), d = rnd(pl); return { q: `Find the ${d[0]}!`, vis: d[0], o: opts(d[1], pl.map(x => x[1]), Math.min(K(n), pl.length)), a: d[1] }; },
    n => { const pl = SH.slice(0, Math.min(10, 6 + n)), d = rnd(pl); return { q: 'What shape is this?', vis: d[1], o: opts(d[0], pl.map(x => x[0]), Math.min(K(n), pl.length)), a: d[0] }; },
    n => { const [x, y, z] = rp(SH, 3), r = [x[1], x[1], x[1], x[1]]; r[ri(0, 3)] = y[1]; return { q: 'Which shape is different?', vis: r.join(' '), o: shuf([x[1], y[1], z[1]]), a: y[1] }; },
    n => { const [e, a] = rnd(OS); return { q: 'What shape is this object?', vis: e, o: opts(a, ['Circle', 'Square', 'Triangle', 'Rectangle', 'Star', 'Heart'], Math.min(K(n), 5)), a }; },
    n => { const [t, p, q] = rp(SH, 3), m = ri(4, 6 + Math.floor(n / 2)), l = Array.from({ length: m }, () => rnd([t, p, q])[1]); l[ri(0, m - 1)] = t[1]; const a = cnt(l, t[1]); return { q: `How many ${t[0]}s? ${t[1]}`, vis: l.join(' '), o: near(a, K(n)), a }; },
    n => { const d = rnd(PG); return { q: `How many sides does a ${d[0]} have?`, vis: d[1], o: shuf([3, 4, 5, 6, 8]), a: d[2] }; },
    n => { const d = rnd(PG); return { q: `Which shape has ${d[2]} sides?`, vis: '' + d[2], o: shuf(PG.map(x => x[0])), a: d[0] }; },
    n => { const l = rp(PG, 3), b = Math.random() < .5, s = [...l].sort((x, y) => x[2] - y[2]); return { q: `Which shape has the ${b ? 'MOST' : 'FEWEST'} sides?`, vis: l.map(x => x[1]).join(' '), o: l.map(x => x[0]), a: b ? s[2][0] : s[0][0] }; }
  ],
  colors: [
    n => { const pl = CL.slice(0, Math.min(9, 6 + n)), d = rnd(pl); return { q: `Find ${d[0]}!`, vis: d[0], o: opts(d[1], pl.map(x => x[1]), Math.min(K(n), pl.length)), a: d[1] }; },
    n => { const pl = CL.slice(0, Math.min(9, 6 + n)), d = rnd(pl); return { q: 'What color is this?', vis: d[1], o: opts(d[0], pl.map(x => x[0]), Math.min(K(n), pl.length)), a: d[0] }; },
    n => { const d = rnd(OB); return { q: 'What color is this?', vis: d[0], o: opts(d[1], [...new Set(OB.map(x => x[1]).concat(['Pink', 'Black']))], K(n)), a: d[1] }; },
    n => { const t = rnd(OB), o = [t]; for (const x of shuf(OB)) if (o.length < K(n) && !o.some(y => y[1] == x[1])) o.push(x); return { q: `Which one is ${t[1]}?`, vis: t[1], o: shuf(o).map(x => x[0]), a: t[0] }; },
    n => { const i = ri(0, 4); return { q: `In a rainbow, what color comes after ${RB[i]}?`, vis: '🌈', o: opts(RB[i + 1], RB, K(n)), a: RB[i + 1] }; },
    mixQ(MX.slice(0, 3), ['Orange', 'Green', 'Purple', 'Pink', 'Brown']),
    mixQ(MX.slice(3), ['Orange', 'Green', 'Purple', 'Pink', 'Gray', 'Brown', 'Light Blue']),
    n => { const [c, p, q] = rp(CL.slice(0, 6), 3), m = ri(4, 6 + Math.floor(n / 2)), l = Array.from({ length: m }, () => rnd([c, p, q])[1]); l[ri(0, m - 1)] = c[1]; const a = cnt(l, c[1]); return { q: `How many ${c[0]} circles? ${c[1]}`, vis: l.join(' '), o: near(a, K(n)), a }; }
  ],
  puzzles: [
    n => patQ([0, 1], 0, n), n => patQ(rnd([[0, 0, 1], [0, 1, 2]]), 0, n),
    n => { const c = rp(CAT, 2), a = rp(c[0], 3), b = rnd(c[1]), l = shuf([...a, b]); return { q: 'Which one does NOT belong?', vis: l.join(' '), o: l, a: b }; },
    n => patQ([0, 1, 1, 2], 1, n), n => patQ(rnd([[0, 1, 2], [0, 0, 1, 2]]), 2, n),
    n => { const e = rnd(['⭐', '🍎', '🐟']), a = ri(1, 4); return { q: `How many ${e} come next?`, vis: [0, 1, 2].map(i => e.repeat(a + i)).join(' | ') + ' | ❓', o: near(a + 3, K(n)), a: a + 3 }; },
    n => patQ([0, 1, 2, 2, 3], 1, n),
    n => { const s = sy6(), [a, b, c] = s; return { q: 'What comes next?', vis: [a, b, c, c, b, '❓'].join(' '), o: opts(a, s, K(n)), a }; }
  ],
  stories: [
    n => { const P = SP(), d = rnd(P); return { q: 'Which picture matches?', vis: d[1], o: opts(d[0], P.map(x => x[0]), K(n)), a: d[0], s: d[1] }; },
    n => { const P = SP(), d = rnd(P); return { q: 'Listen! Which picture matches?', vis: '🔊 Listen!', o: opts(d[0], P.map(x => x[0]), K(n)), a: d[0], s: d[1] }; },
    n => { const [t, pg] = rnd(ST), f = Math.random() < .5; return { q: `In “${t}”, what happened ${f ? 'FIRST' : 'LAST'}?`, vis: '📖', o: shuf(pg.map(x => x[0])), a: pg[f ? 0 : 2][0] }; },
    n => { const [t, pg] = rnd(ST), j = ri(0, 1); return { q: 'What happens next?', vis: pg[j][1], o: shuf(pg.map(x => x[0])), a: pg[j + 1][0], s: 'What happens next? ' + pg[j][1] }; },
    n => { const [t, pg] = rnd(ST), a = rnd(pg)[0]; return { q: `Which picture is in “${t}”?`, vis: '📚', o: opts(a, ST.filter(s => s[0] != t).flatMap(s => s[1]).map(x => x[0]), K(n)), a }; }
  ]
};
/* Build one level: unique questions, and avoid ones the child saw in recent levels */
function mkLevel(k, n) {
  const G = GT[k], a = Math.ceil(G.length * n / 10), w = shuf(G.slice(Math.max(0, a - (G.length > 12 ? 4 : 3)), a)), len = Math.min(12, 5 + n);
  const sn = DB[S.user].seen = DB[S.user].seen || {}, old = sn[k] || [], cur = [], out = [];
  for (let i = 0; i < len; i++) {
    let q, g = 0;
    do { q = w[i % w.length](n); q.key = `${q.q}|${q.vis}|${q.a}`; } while (g++ < 60 && (cur.includes(q.key) || (g < 30 && old.includes(q.key))));
    cur.push(q.key); out.push(q);
  }
  sn[k] = old.concat(cur).slice(-120); save(); return out;
}
/* Games: tap-the-target and copy-the-colors, plus memory match */
const SC = ['#ff4d4d', '#ffd43b', '#51cf66', '#4dabf7'];
function lose(k, n) {
  view('Try again', '#f4745f', `<div class="center"><div class="mascot">🤗</div><h1>Oh no! Let's try again!</h1><div class="row"><button class="btn big" onclick="playLv('${k}',${n})">🔁 Try again</button><button class="btn" onclick="hub('${k}')">🗺 Levels</button></div></div>`);
  say("Oh no! Let's try again!");
}
function popLv(n, cfg) {
  const p = S.pp = { n, cfg, T: cfg ? cfg.target : rnd(['⭐', '🍎', '🐱', '🎈']), need: cfg ? cfg.need : 4 + n * 2, got: 0, lives: 3, c: -1, tg: false };
  view(cfg ? cfg.title : `Games · Level ${n}`, cfg ? cfg.col : '#ff8a3d', `${pbox(cfg && cfg.prompt, cfg && cfg.story)}<div class="hud"><span id="pl"></span><span>Tap every ${p.T}!</span><span id="pg"></span></div><div class="popg">${[...Array(9).keys()].map(i => `<button class="pc" id="pc${i}" onclick="popTap(${i})" aria-label="Cell"></button>`).join('')}</div><p class="center">Don't tap the wrong ones, and don't miss any ${p.T}!</p>`);
  say(cfg && cfg.prompt ? cfg.prompt : `Tap every ${p.T}!`); popHud(); p.t = setInterval(popStep, cfg ? cfg.ms : Math.max(520, 1500 - n * 100));
}
function popHud() { const p = S.pp, l = Math.max(0, p.lives); $('#pl').textContent = '❤️'.repeat(l) + '🖤'.repeat(3 - l); $('#pg').textContent = `${p.got} / ${p.need}`; }
function popStep() {
  const p = S.pp; if (!$('#pg')) return clearInterval(p.t);
  if (p.c >= 0 && p.tg) { p.lives--; popHud(); if (p.lives <= 0) return popEnd(false); }
  document.querySelectorAll('.pc').forEach(b => b.textContent = '');
  p.c = ri(0, 8); p.tg = Math.random() < .6; $('#pc' + p.c).textContent = p.tg ? p.T : rnd(p.cfg ? p.cfg.decoys : ['🍌', '🐶', '🚗', '🌙', '🍄']);
}
function popTap(i) {
  const p = S.pp; if (i != p.c) return; $('#pc' + i).textContent = p.tg ? '✨' : '💥'; p.c = -1;
  if (S.pp.tg) { p.got++; sfx('ok'); } else { p.lives--; sfx('bad'); }
  popHud(); if (p.lives <= 0) return popEnd(false); if (p.got >= p.need) popEnd(true);
}
function popEnd(w) { const p = S.pp; clearInterval(p.t); w ? (p.cfg ? p.cfg.fin(Math.max(1, p.lives)) : lvDone('games', p.n, Math.max(1, p.lives))) : (p.cfg ? loseC() : lose('games', p.n)); }
function simonLv(n, cfg) {
  S.sm = { n, cfg, seq: Array.from({ length: cfg ? cfg.len : n + 2 }, () => ri(0, 3)), i: 0, show: true };
  view(cfg ? cfg.title : `Games · Level ${n}`, cfg ? cfg.col : '#ff8a3d', `${pbox(cfg && cfg.prompt, cfg && cfg.story)}<h2 class="center" id="sh">👀 Watch the colors!</h2><div class="simon">${SC.map((c, i) => `<button class="sq" id="sq${i}" style="background:${c}" onclick="simonTap(${i})" aria-label="Color">${cfg && cfg.pads ? cfg.pads[i] : ''}</button>`).join('')}</div>`);
  say('Watch the colors, then copy them!'); setTimeout(() => simonPlay(0), 1500);
}
function simonPlay(j) {
  const p = S.sm; if (!$('#sh')) return;
  if (j >= p.seq.length) { p.show = false; $('#sh').textContent = '👆 Your turn!'; return; }
  const b = $('#sq' + p.seq[j]); b.classList.add('lit'); sfx('tap');
  setTimeout(() => { b.classList.remove('lit'); setTimeout(() => simonPlay(j + 1), Math.max(180, 420 - p.n * 20)); }, Math.max(300, 650 - p.n * 40));
}
function simonTap(i) {
  const p = S.sm; if (p.show) return; const b = $('#sq' + i); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 200);
  if (i != p.seq[p.i]) { p.show = true; oops(); return setTimeout(() => p.cfg ? loseC() : lose('games', p.n), 700); }
  if (++p.i >= p.seq.length) { cheer(); p.cfg ? p.cfg.fin(3) : lvDone('games', p.n, 3); } else sfx('ok');
}
const pbox = (p, st) => (st ? `<div class="story">📖 ${esc(st)}</div>` : '') + (p ? `<div class="prompt">${esc(p)}</div>` : '');
const GSET_DEF = { kind: 'mixed', desc: '', color: '#8e5be8', lives: 3, timer: 0, hints: 1, unlock: 1, read: true, streak: true, cheer: '' };
const isCG = k => /^g_\d+$/.test(k);
const gset = k => { const g = CG.find(x => 'g_' + x.id == k); return { ...GSET_DEF, ...((g && g.settings) || {}) }; };
const lvOf = k => { const u = DB[S.user]; u.lv = u.lv || {}; return u.lv[k] = u.lv[k] || {}; };
function hub(k) {
  const M = meta(k), L = lvOf(k), gs = isCG(k) ? gset(k) : null;
  view(M.n, M.c, `<h2 class="center">${M.i} Choose a level</h2>${isCG(k) && gset(k).desc ? `<p class="center">${esc(gset(k).desc)}</p>` : ''}<div class="lvls">${Array.from({ length: maxLv(k) }, (_, i) => i + 1).map(n => { const ok = n == 1 || (gs && gs.unlock == 0) || (L[n - 1] || 0) >= (gs ? Math.max(1, gs.unlock) : 1); return `<button class="lv" style="--c:${M.c}" ${ok ? '' : 'disabled'} onclick="playLv('${k}',${n})">${ok ? n : '🔒'}<small>${ok ? (L[n] ? stars(L[n]) : '☆☆☆') : ''}</small></button>`; }).join('')}</div>
  <p class="center">${gs && gs.unlock == 0 ? 'Every level is open. Pick any!' : gs && gs.unlock > 1 ? `Win a level with ${gs.unlock} stars to unlock the next one!` : 'Win a level to unlock the next one. Levels get harder!'}</p><div class="row">${T[k] ? `<button class="btn" onclick="startTopic('${k}')">📚 Learn first</button>` : MODS[k] ? `<button class="btn" onclick="${k}()">🎮 Free play</button>` : ''}</div>`);
  say('Choose a level!');
}
function playLv(k, n) {
  if (LV[k] && LV[k][n]) return playContent(k, n, LV[k][n]);
  if (k == 'games') return [memLv, popLv, simonLv][(n - 1) % 3](n);
  if (k == 'creativity') return creaLv(n);
  S.lv = { k, n, i: 0, lives: 3, qs: mkLevel(k, n) }; lvQ();
}
function lvQ(noSay) {
  const l = S.lv, q = l.qs[l.i], M = meta(l.k); clearInterval(l.t); l.left = q.left != null ? q.left : l.set ? l.set.timer : l.n >= 2 ? Math.max(6, 24 - l.n * 2) : 0; const mx = l.max || 3;
  const tx = o => String(o).length > 2 && /[a-z]/i.test(o);
  view(`${M.n} · Level ${l.n}`, M.c, `<div class="hud"><span>${'❤️'.repeat(l.lives)}${'🖤'.repeat(Math.max(0, mx - l.lives))}</span><span>Question ${l.i + 1} / ${l.qs.length}${l.set && l.set.streak && l.streak > 1 ? ' · 🔥 ' + l.streak : ''}</span><span id="tm">${l.left ? '⏱ ' + l.left + 's' : '⏱ no timer'}</span></div>
  ${q.story ? `<div class="story">📖 ${esc(q.story)}</div>` : ''}<div class="prompt">${esc(q.q)} <button class="btn small" onclick="sayQ()">🔊</button>${l.set && l.hints > 0 ? ` <button class="btn small" onclick="lvHint()">💡 Hint (${l.hints})</button>` : ''}</div><div class="vis center ${/[a-z]{3}/i.test(q.vis) ? 'tx' : ''}">${q.vis}</div>
  <div class="opts">${q.o.map((o, i) => `<button class="opt ${tx(o) ? 'txt' : ''}" ${(q.dead || []).includes(i) ? 'disabled style="opacity:.25"' : ''} onclick="lvPick(${i})">${o}</button>`).join('')}</div>`);
  if (!noSay) sayQ();
  if (l.left) l.t = setInterval(() => {
    const e = $('#tm'); if (!e) return clearInterval(l.t);
    if (--l.left <= 0) { clearInterval(l.t); l.lives--; toast("⏰ Time's up!", 'bad'); return lvNext(); }
    e.textContent = '⏱ ' + l.left + 's';
  }, 1000);
}
function sayQ() { const l = S.lv, q = l.qs[l.i]; if (l.set && !l.set.read) return; say(q.s || q.q); }
function lvHint() {
  const l = S.lv, q = l.qs[l.i]; q.dead = q.dead || []; const w = q.o.map((o, i) => i).filter(i => q.o[i] != q.a && !q.dead.includes(i));
  if (!l.hints || w.length < 2) return toast('💡 No more hints for this question', 'bad');
  q.dead.push(rnd(w)); l.hints--; q.left = l.left; lvQ(true);
}
function lvPick(i) {
  const l = S.lv, q = l.qs[l.i]; clearInterval(l.t);
  if (q.o[i] == q.a) { cheer(); l.streak = (l.streak || 0) + 1; if (l.set && l.set.streak && l.streak % 3 == 0) toast('🔥 ' + l.streak + ' in a row! Amazing!', 'good'); } else { l.streak = 0; l.lives--; mood('🤗'); sfx('bad'); toast('💪 It was ' + q.a, 'bad'); say('It was ' + q.a); }
  lvNext();
}
function lvNext() { const l = S.lv; if (l.lives <= 0) return lvEnd(false); l.i++; l.i >= l.qs.length ? lvEnd(true) : lvQ(); }
function lvEnd(win) {
  const l = S.lv; clearInterval(l.t);
  if (win) { const st = l.max ? (l.lives >= l.max ? 3 : l.lives * 2 >= l.max ? 2 : 1) : Math.max(1, l.lives); return l.fin ? l.fin(st) : lvDone(l.k, l.n, st); }
  view('Try again', '#f4745f', `<div class="center"><div class="mascot">🤗</div><h1>Oh no! Let's try again!</h1><div class="row"><button class="btn big" onclick="playLv('${l.k}',${l.n})">🔁 Try again</button><button class="btn" onclick="hub('${l.k}')">🗺 Levels</button></div></div>`);
  say("Oh no! Let's try again!");
}
function lvDone(k, n, st) {
  const L = lvOf(k), p = DB[S.user].p[k] || (DB[S.user].p[k] = { best: 0, stars: 0, tries: 0, last: 0 }), M = meta(k);
  const ns = L[n] ? '' : newSticker(); L[n] = Math.max(L[n] || 0, st); const d = Object.keys(L).length;
  if (S.sid) api('save', { student_id: S.sid, activity: k, level: n, stars: st, sticker: ns }); p.tries++; p.best = Math.max(p.best, Math.min(4, Math.floor(d / 2.5))); p.stars = Math.max(p.stars, Math.ceil(d / 4)); save(); confetti();
  view(`${M.n} · Level ${n}`, M.c, `<div class="center"><div class="mascot">${n == maxLv(k) ? '👑' : '🏆'}</div><h1>${n == maxLv(k) ? 'You finished every level!' : 'Level ' + n + ' complete!'}</h1><div class="stars">${stars(st)}</div>${isCG(k) && gset(k).cheer ? `<p class="center prompt">${esc(gset(k).cheer)}</p>` : ''}${ns ? `<div class="sticker">🎁 New sticker! <b>${ns}</b></div>` : ''}
  <div class="row">${n < maxLv(k) ? `<button class="btn big" onclick="playLv('${k}',${n + 1})">Next level ➡</button>` : ''}<button class="btn" onclick="hub('${k}')">🗺 Levels</button><button class="btn" onclick="menu()">🏠 Menu</button></div></div>`);
  say(n == maxLv(k) ? 'Wow! You finished every level!' : `Level ${n} complete!`);
}
/* Games: memory match – more pairs each level (3 pairs → 12 pairs) */
function memLv(n) {
  const p = Math.min(12, 2 + n), e = rp(['🍎', '🐱', '⭐', '🐶', '🚗', '🌈', '🐸', '🍓', '🎈', '🐟', '🍩', '🌻'], p);
  S.g = { n, p, c: shuf([...e, ...e]), o: [], m: [], mv: 0 }; drawMem();
}
function drawMem() {
  const g = S.g, up = i => g.o.includes(i) || g.m.includes(i), big = g.c.length > 16;
  view(g.title || `Games · Level ${g.n}`, g.col || '#ff8a3d', `${pbox(g.prompt, g.story)}<h2 class="center">Find all ${g.p} pairs! Moves: ${g.mv}</h2><div class="memo ${big ? 'sm' : ''}" style="grid-template-columns:repeat(${big ? 6 : 4},1fr);max-width:${big ? 860 : 640}px">${g.c.map((x, i) => `<button class="card-m ${up(i) ? 'up' : ''}" onclick="flipMem(${i})">${up(i) ? x : '❓'}</button>`).join('')}</div>`);
}
function flipMem(i) {
  const g = S.g; if (g.o.length == 2 || g.o.includes(i) || g.m.includes(i)) return; g.o.push(i);
  if (g.o.length == 2) {
    g.mv++; const [a, b] = g.o;
    if (g.c[a] == g.c[b]) { g.m.push(a, b); g.o = []; if (g.m.length == g.c.length) { const st = g.mv <= g.p * 1.5 ? 3 : g.mv <= g.p * 2.2 ? 2 : 1; return g.fin ? g.fin(st) : lvDone('games', g.n, st); } cheer(); }
    else setTimeout(() => { g.o = []; drawMem(); }, 900);
  }
  drawMem();
}
/* Creativity: draw using more colors and strokes each level */
function creaLv(n) {
  const rc = Math.min(7, n), sk = 2 + n * 2, th = ['a sun', 'a house', 'a flower', 'a fish', 'a rainbow', 'a car', 'a cat', 'a tree', 'a rocket', 'your family'][n - 1];
  pen.used = new Set(); pen.n = 0; pen.c = '#ff4d4d';
  view(`Creativity · Level ${n}`, '#f06bb5', `<h2 class="center">Draw ${th}! Use ${rc} color${rc > 1 ? 's' : ''} and ${sk} strokes.</h2><div class="row">${['#ff4d4d', '#ffa94d', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa', '#000000'].map(c => `<button class="sw" style="background:${c}" onclick="pen.c='${c}'" aria-label="Color"></button>`).join('')}<button class="btn" onclick="pen.c='#fff'">🧽 Erase</button><button class="btn" onclick="creaLv(${n})">🗑 Clear</button><button class="btn big" onclick="creaCheck(${n},${rc},${sk})">✅ Check</button></div><div class="center" id="cp">Colors 0 / ${rc} · Strokes 0 / ${sk}</div><canvas id="cv" width="900" height="460"></canvas>`);
  initCv(); const od = $('#cv').onpointerdown;
  $('#cv').onpointerdown = e => { od(e); if (pen.c != '#fff') { pen.used.add(pen.c); pen.n++; $('#cp').textContent = `Colors ${Math.min(pen.used.size, rc)} / ${rc} · Strokes ${Math.min(pen.n, sk)} / ${sk}`; } };
  say(`Draw ${th}!`);
}
function creaCheck(n, rc, sk) {
  if (pen.used.size < rc) return toast(`🎨 Use ${rc - pen.used.size} more color${rc - pen.used.size > 1 ? 's' : ''}!`, 'bad');
  if (pen.n < sk) return toast(`✏️ Draw ${sk - pen.n} more strokes!`, 'bad');
  lvDone('creativity', n, Math.min(3, 1 + (pen.n >= sk * 2) + (pen.used.size > rc)));
}

/* ---------- Cute extras: Pip the mascot, sound effects, stickers ---------- */
let lastSay = '', kidFace = '🧒', AC;
function mood(m) {
  kidFace = m; const k = $('#kid'); if (k) { k.textContent = m; k.classList.remove('hop'); void k.offsetWidth; k.classList.add('hop'); }
  clearTimeout(mood.t); mood.t = setTimeout(() => { kidFace = '🧒'; const e = $('#kid'); if (e) e.textContent = '🧒'; }, 1800);
}
function sfx(t) {
  if (!sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    ({ ok: [[523, 0], [659, .1], [784, .2]], bad: [[330, 0], [262, .15]], tap: [[640, 0]] })[t].forEach(([f, d]) => {
      const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + d; o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.15, n); g.gain.exponentialRampToValueAtTime(.001, n + .18); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + .2);
    });
  } catch (e) {}
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) sfx('tap'); });
const STK = ['🦄', '🐳', '🦋', '🐙', '🦖', '🚀', '🍭', '🐝', '🦊', '🌈', '🐼', '🍦', '🐢', '🎈', '🦁'];
function newSticker() {
  const u = DB[S.user]; u.stk = u.stk || []; const f = STK.filter(x => !u.stk.includes(x));
  if (!f.length) return ''; const s = rnd(f); u.stk.push(s); return s;
}

/* ---------- A different cute background for every page ---------- */
const TH = {
  login: ['linear-gradient(#ffd6e8,#fff4c9 55%,#c9f2ff)', '🌈,☁️,🦋,⭐,🎈,🐥,🌷', '🏫', '🎒'],
  '#ff7a3d': ['linear-gradient(#aee4ff,#e9f8ff 55%,#c9f2a8)', '☁️,🦋,🎈,⭐,🐝,🌈,🐥', '🌳', '🏡'],
  '#2f7de1': ['linear-gradient(#a5d3ff,#e3f1ff)', '✏️,📚,🔤,🍎,🖍️,📏,✨', '🅰️', '📚'],
  '#2fb344': ['linear-gradient(#b8f2c0,#f0ffe9)', '🔢,🐞,🌼,🍀,🦋,🐛,🌻', '🐞', '🌼'],
  '#f5b800': ['linear-gradient(#fff0a6,#fff9dc)', '🔶,🔺,⭐,🟦,🟢,💛,✨', '⭐', '🔺'],
  '#17b8c9': ['linear-gradient(#b4f1f8,#fdf0ff)', '🎨,🌈,💧,🖌️,🫧,💜,🧡', '🌈', '🎨'],
  '#8e5be8': ['linear-gradient(#d9c8ff,#f5eeff)', '🧩,🔮,🌟,🦄,🪄,💫,🫧', '🦄', '🧩'],
  '#ff8a3d': ['linear-gradient(#ffd8b0,#fff3e3)', '🎮,🎈,🎪,🏆,🎯,🎲,🪁', '🎮', '🏆'],
  '#f06bb5': ['linear-gradient(#ffc9e6,#fff0f8)', '🖍️,✨,🌸,🎀,🦋,🍭,💖', '🎨', '🌸'],
  '#3cc79a': ['linear-gradient(#b8f5df,#e7fff6)', '📖,🌙,⭐,🦉,🧚,🐇,🍄', '🦉', '📖'],
  '#f4745f': ['linear-gradient(#ffe1a8,#fff6e0)', '🏆,🌟,🎖️,🥇,🎁,🎉,⭐', '🏆', '🎁'],
  '#2e3c7e': ['linear-gradient(#cdd4ff,#eef0ff)', '📊,📋,✏️,⭐,🍎', '📊', '👩‍🏫'],
  lose: ['linear-gradient(#d6e4ff,#f3f6ff)', '☁️,🌈,💪,⭐,🤗,🌤️', '🌈', '💪']
};
function applyTheme(t, c) {
  const th = TH[t == 'LittleSteps' ? 'login' : t == 'Try again' ? 'lose' : c] || TH['#ff7a3d'];
  document.body.style.backgroundImage = th[0];
  const bg = $('.bg'), em = th[1].split(',');
  if (bg && bg.dataset.k != th[0]) {
    bg.dataset.k = th[0];
    bg.innerHTML = Array.from({ length: 11 }, (_, i) => `<span style="${i % 3 == 2 ? `left:${(i * 17) % 90}%;top:100%;animation-name:rise` : `top:${(i * 9 + 5) % 85}%`};--d:${50 + i * 7}s;--l:-${i * 9}s;--s:${2.2 + (i % 4) * .8}rem">${em[i % em.length]}</span>`).join('');
  }
  return th;
}
document.addEventListener('click', e => {
  for (let i = 0; i < 5; i++) {
    const s = document.createElement('span'); s.className = 'spark'; s.textContent = rnd(['✨', '⭐', '💖', '🌟']);
    s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--x:${ri(-60, 60)}px;--y:${ri(-70, -10)}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 800);
  }
});

/* ---------- Saving (NO database): everything is stored in this browser with localStorage ----------
   Same actions the old api.php had, so the rest of the app works unchanged.
   Data is saved automatically every time something changes (login, stars, stickers, games, certificates...). */
const TEACHER_CODE = 'teacher';          // ← change this: the secret code teachers type when creating a teacher account
const STORE_KEY = 'ls_store_v1';
let LSDB = { n: 1, students: [], results: [], games: [], levels: [], certs: [], events: [], teachers: [] };
try { const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (s && s.students) LSDB = Object.assign(LSDB, s); } catch (e) { console.warn('Could not read saved data', e); }
const lsPersist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(LSDB)); } catch (e) { console.warn('Could not save', e); } };
const nowStr = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
const pwHash = s => { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return String(h); };
const newId = () => LSDB.n++;
let SESSION = { teacher: null };
const byName = n => LSDB.students.find(s => s.name.toLowerCase() == String(n).toLowerCase());
const logEv = (sid, event, o = {}) => LSDB.events.push({ id: newId(), student_id: sid, event, activity: o.activity || null, level: o.level || 0, stars: o.stars || 0, detail: o.detail || '', created_at: nowStr() });
const stStats = id => { const rs = LSDB.results.filter(r => r.student_id == id); return { stars: rs.reduce((a, r) => a + r.stars, 0), levels: rs.filter(r => r.level >= 1).length }; };
const validName = n => /^.{3,12}$/.test(n);

const ACTIONS = {
  logout: () => { SESSION.teacher = null; return { ok: true }; },
  /* ----- students ----- */
  register: d => {
    const name = String(d.name || '').trim(), pw = String(d.password || '');
    if (!validName(name) || pw.length < 4) return { error: 'invalid' };
    if (byName(name)) return { error: 'taken' };
    const s = { id: newId(), name, avatar: d.avatar || '🙂', pw: pwHash(pw), stickers: [], created_at: nowStr(), last_active: nowStr(), deleted_at: null };
    LSDB.students.push(s); logEv(s.id, 'joined'); return studentPack(s);
  },
  login: d => {
    const s = byName(String(d.name || '').trim());
    if (!s || s.deleted_at || s.pw !== pwHash(d.password)) return { error: 'wrong' };
    s.last_active = nowStr(); logEv(s.id, 'login'); return studentPack(s);
  },
  save: d => {
    const s = LSDB.students.find(x => x.id == d.student_id); if (!s || s.deleted_at) return { error: 'student' };
    const level = +d.level || 0, stars = +d.stars || 0;
    let r = LSDB.results.find(x => x.student_id == s.id && x.activity == d.activity && x.level == level), ev;
    if (!r) { LSDB.results.push({ student_id: s.id, activity: d.activity, level, stars }); ev = 'first'; }
    else if (stars > r.stars) { r.stars = stars; ev = 'better'; } else ev = 'again';
    if (d.sticker && !s.stickers.includes(d.sticker)) s.stickers.push(d.sticker);
    s.last_active = nowStr(); logEv(s.id, ev, { activity: d.activity, level, stars }); return { ok: true };
  },
  /* ----- teachers ----- */
  t_register: d => {
    const name = String(d.name || '').trim(), pw = String(d.password || '');
    if (!validName(name) || pw.length < 4) return { error: 'invalid' };
    if (d.code !== TEACHER_CODE) return { error: 'code' };
    if (LSDB.teachers.some(t => t.name.toLowerCase() == name.toLowerCase())) return { error: 'taken' };
    LSDB.teachers.push({ id: newId(), name, pw: pwHash(pw) }); SESSION.teacher = name; return { teacher: name };
  },
  t_login: d => {
    const t = LSDB.teachers.find(x => x.name.toLowerCase() == String(d.name || '').trim().toLowerCase());
    if (!t || t.pw !== pwHash(d.password)) return { error: 'wrong' };
    SESSION.teacher = t.name; return { teacher: t.name };
  },
  report: () => {
    const rows = [];
    LSDB.students.filter(s => !s.deleted_at).forEach(s => {
      const acts = [...new Set(LSDB.results.filter(r => r.student_id == s.id).map(r => r.activity))];
      if (!acts.length) rows.push({ name: s.name, avatar: s.avatar, activity: null, levels_done: 0, stars: 0 });
      acts.forEach(a => { const rs = LSDB.results.filter(r => r.student_id == s.id && r.activity == a); rows.push({ name: s.name, avatar: s.avatar, activity: a, levels_done: rs.filter(r => r.level >= 1).length, stars: rs.reduce((x, r) => x + r.stars, 0) }); });
    });
    return rows;
  },
  ranking: () => LSDB.students.filter(s => !s.deleted_at).map(s => ({ name: s.name, avatar: s.avatar, ...stStats(s.id) })).sort((a, b) => b.stars - a.stars || b.levels - a.levels || a.name.localeCompare(b.name)),
  students_manage: () => LSDB.students.map(s => ({ id: s.id, name: s.name, avatar: s.avatar, created_at: s.created_at, last_active: s.last_active, deleted_at: s.deleted_at, ...stStats(s.id) })),
  history: d => LSDB.events.filter(e => !d || !d.student || e.student_id == d.student).slice(-150).reverse().map(e => { const s = LSDB.students.find(x => x.id == e.student_id) || {}; return { ...e, name: s.name || '?', avatar: s.avatar || '🙂', deleted_at: s.deleted_at || null }; }),
  student_update: d => {
    const s = LSDB.students.find(x => x.id == d.id); if (!s) return { error: 'Student not found' };
    const name = String(d.name || '').trim(); if (!validName(name)) return { error: 'Username must be 3–12 characters.' };
    const o = byName(name); if (o && o.id != s.id) return { error: 'That username is already taken.' };
    const ch = []; if (name != s.name) { ch.push('name'); s.name = name; } if (d.avatar && d.avatar != s.avatar) { ch.push('picture'); s.avatar = d.avatar; }
    if (d.password) { if (String(d.password).length < 4) return { error: 'Password needs 4 or more characters.' }; s.pw = pwHash(d.password); ch.push('password'); }
    if (ch.length) logEv(s.id, 'edited', { detail: ch.join(', ') }); return { ok: true };
  },
  student_delete: d => { const s = LSDB.students.find(x => x.id == d.id); if (s) { s.deleted_at = nowStr(); logEv(s.id, 'deleted'); } return { ok: true }; },
  student_restore: d => { const s = LSDB.students.find(x => x.id == d.id); if (s) { s.deleted_at = null; logEv(s.id, 'restored'); } return { ok: true }; },
  student_purge: d => { ['results', 'certs', 'events'].forEach(k => LSDB[k] = LSDB[k].filter(x => x.student_id != d.id)); LSDB.students = LSDB.students.filter(s => s.id != d.id); return { ok: true }; },
  /* ----- certificates ----- */
  certs: () => LSDB.certs.slice().reverse().map(c => ({ ...c, student: (LSDB.students.find(s => s.id == c.student_id) || {}).name || '?' })),
  cert_give: d => {
    const s = byName(d.student); if (!s) return { error: 'Student not found' };
    const c = { id: newId(), student_id: s.id, title: d.title, message: d.message, teacher: d.teacher, created_at: nowStr() };
    LSDB.certs.push(c); logEv(s.id, 'certificate', { detail: d.title }); return { cert: { ...c, student: s.name } };
  },
  cert_delete: d => { LSDB.certs = LSDB.certs.filter(c => c.id != d.id); return { ok: true }; },
  /* ----- games & levels made by the teacher ----- */
  games: () => LSDB.games,
  game_save: d => { const g = { id: newId(), title: d.title, icon: d.icon, settings: d.settings || {} }; LSDB.games.push(g); return { ok: true, id: g.id, settings: g.settings }; },
  game_update: d => { const g = LSDB.games.find(x => x.id == d.id); if (!g) return { error: 'Game not found' }; Object.assign(g, { title: d.title, icon: d.icon, settings: d.settings || {} }); return { ok: true, settings: g.settings }; },
  game_delete: d => { const k = 'g_' + d.id; LSDB.games = LSDB.games.filter(g => g.id != d.id); LSDB.levels = LSDB.levels.filter(l => l.game != k); LSDB.results = LSDB.results.filter(r => r.activity != k); return { ok: true }; },
  levels: () => LSDB.levels,
  level_save: d => { const l = LSDB.levels.find(x => x.game == d.game && x.level == d.level); if (l) l.content = d.content; else LSDB.levels.push({ game: d.game, level: +d.level, content: d.content }); return { ok: true }; },
  level_delete: d => { LSDB.levels = LSDB.levels.filter(l => !(l.game == d.game && l.level == d.level)); return { ok: true }; }
};
const TEACHER_ONLY = ['report', 'ranking', 'students_manage', 'history', 'student_update', 'student_delete', 'student_restore', 'student_purge', 'certs', 'cert_give', 'cert_delete', 'games', 'game_save', 'game_update', 'game_delete', 'levels', 'level_save', 'level_delete'];
function studentPack(s) {
  return { student: { id: s.id, name: s.name, avatar: s.avatar }, stickers: s.stickers, games: LSDB.games, levels: LSDB.levels,
    certs: LSDB.certs.filter(c => c.student_id == s.id).reverse(), results: LSDB.results.filter(r => r.student_id == s.id).map(r => ({ activity: r.activity, level: r.level, stars: r.stars })) };
}
/* Same name and shape as before, so every other function keeps working. Students can read games/levels; teacher actions need a teacher login. */
const api = async (action, data) => {
  const f = ACTIONS[action]; if (!f) return { error: 'Unknown action: ' + action };
  if (TEACHER_ONLY.includes(action) && !SESSION.teacher && !['games', 'levels'].includes(action)) return { error: 'auth' };
  try { const r = f(data || {}); lsPersist(); return r; } catch (e) { console.warn('Save error', e); return { error: String(e.message || e) }; }
};
/* ---------- Teacher: login, dashboard, ranking, games, certificates ---------- */
let CG = [], CERTS = [], TNAME = '', TR = [], TC = [], CSEL = '', SM = [], HSEL = 0, EDS = null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const cgColor = g => (g.settings && g.settings.color) || ['#8e5be8', '#f06bb5', '#17b8c9', '#ff8a3d', '#3cc79a'][g.id % 5];
function enterTeacher(d) { TNAME = d.teacher; lastSay = 'Hello, teacher! 👩‍🏫'; tdash('students'); }
function tlogout() { api('logout'); login(); }
async function tget(a, body) {
  const r = await api(a, body);
  if (r && r.error == 'auth') { toast('Please log in again', 'bad'); login(); return null; }
  return Array.isArray(r) ? r : [];
}
async function tdash(tab) {
  const nav = `<div class="tabs tnav">${[['students', '📊 Students'], ['rank', '🏆 Ranking'], ['games', '🎮 Games'], ['certs', '🏅 Certificates'], ['manage', '👥 Manage'], ['history', '🕒 Activity']].map(([k, l]) => `<button class="tab ${k == tab ? 'on' : ''}" onclick="tdash('${k}')">${l}</button>`).join('')}<button class="tab" onclick="tlogout()">🚪 Logout</button></div>`;
  const rows = await tget({ students: 'report', rank: 'ranking', games: 'games', certs: 'certs', manage: 'students_manage', history: 'history' }[tab], tab == 'history' ? { student: HSEL } : undefined); if (rows === null) return;
  let b = '';
  if (tab == 'students') b = tStudents(rows);
  else if (tab == 'rank') b = tRank(TR = rows);
  else if (tab == 'manage') b = tManage(SM = rows);
  else if (tab == 'history') { const m = await tget('students_manage'); if (m === null) return; SM = m; b = tHistory(rows); }
  else if (tab == 'games') { const lv = await tget('levels'); if (lv === null) return; CG = rows; setLevels(lv); EP = {}; ED = {}; b = studioHome(); }
  else { const st = await tget('report'); if (st === null) return; b = tCerts(TC = rows, [...new Set(st.map(r => r.name))]); }
  view('Teacher Dashboard', '#2e3c7e', `<section class="tdash"><p class="center">👩‍🏫 Welcome, ${esc(TNAME)}!</p>${nav}${b}</section>`);
  if (tab == 'games') epDrawAll();
}
function tStudents(rows) {
  const keys = [...Object.keys(T), ...Object.keys(MODS)], st = {}, nm = k => meta(k);
  rows.forEach(r => { const o = st[r.name] = st[r.name] || { av: r.avatar, a: {}, s: 0 }; if (r.activity) { o.a[r.activity] = +r.levels_done; o.s += +r.stars; } });
  const names = Object.keys(st); if (!names.length) return '<p class="center">No students yet.</p>';
  return `<p class="center">Levels finished out of 10</p><div style="overflow-x:auto"><table><tr><th>Student</th>${keys.map(k => `<th>${nm(k).i}</th>`).join('')}<th>Stars</th><th>Needs practice</th></tr>${names.map(n => { const o = st[n], weak = keys.filter(k => (o.a[k] || 0) < 5).map(k => nm(k).n); return `<tr><td>${o.av} ${esc(n)}</td>${keys.map(k => `<td>${o.a[k] || 0}/10</td>`).join('')}<td>${o.s}</td><td class="flag">${weak.slice(0, 3).join(', ') || '<span class="ok-t">None 🎉</span>'}</td></tr>`; }).join('')}</table></div>`;
}
function tRank(rows) {
  if (!rows.length) return '<p class="center">No scores yet. Students appear here after they play.</p>';
  const med = ['🥇', '🥈', '🥉'];
  return `<div class="podium">${rows.slice(0, 3).map((r, i) => `<div class="pod p${i}"><div class="pm">${med[i]}</div><div class="pa2">${r.avatar}</div><b>${esc(r.name)}</b><div>⭐ ${r.stars}</div></div>`).join('')}</div>
  <table><tr><th>#</th><th>Student</th><th>⭐ Stars</th><th>Levels</th><th>Certificate</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.avatar} ${esc(r.name)}</td><td>${r.stars}</td><td>${r.levels}</td><td><button class="btn small" onclick="certForm(${i})">🏅 Give</button></td></tr>`).join('')}</table>`;
}
async function delGame(id) { if (confirm('Delete this game and its scores?')) { await api('game_delete', { id }); tdash('games'); } }
function certForm(i) { CSEL = TR[i].name; tdash('certs'); }
function tCerts(certs, names) {
  return `<h3>🏅 Give a certificate</h3><div class="gform"><select id="cs">${names.map(n => `<option ${n == CSEL ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
  <input id="ct" maxlength="50" value="Certificate of Excellence"><textarea id="cm" maxlength="250" rows="3">For outstanding performance and a great attitude in learning with LittleSteps. Keep shining!</textarea>
  <input id="cn" maxlength="30" value="${esc(TNAME)}" placeholder="Teacher name"><div class="row"><button class="btn big go" onclick="makeCert()">🏅 Generate certificate</button></div><div id="cmsg" class="msg"></div></div>
  <h3>Certificates given</h3>${certs.length ? `<table><tr><th>Student</th><th>Title</th><th>Date</th><th></th></tr>${certs.map((c, i) => `<tr><td>${esc(c.student)}</td><td>${esc(c.title)}</td><td>${esc(String(c.created_at).slice(0, 10))}</td><td><button class="btn small" onclick="certView(TC[${i}],1)">👁 View</button> <button class="btn small" onclick="delCert(${+c.id})">🗑</button></td></tr>`).join('')}</table>` : '<p>None yet.</p>'}`;
}
async function makeCert() {
  const s = $('#cs').value; if (!s) return $('#cmsg').textContent = 'There are no students yet.';
  const r = await api('cert_give', { student: s, title: $('#ct').value.trim() || 'Certificate of Excellence', message: $('#cm').value.trim(), teacher: $('#cn').value.trim() || TNAME });
  if (r && r.cert) { CSEL = ''; certView(r.cert, 1); toast('🏅 Certificate saved for ' + s, 'good'); } else $('#cmsg').textContent = 'Could not save: ' + (r ? r.error : 'server not reachable');
}
async function delCert(id) { if (confirm('Delete this certificate?')) { await api('cert_delete', { id }); tdash('certs'); } }
function certView(c, teach) {
  view('Certificate', '#f5b800', `<div class="cert"><div class="cr1">🏆</div><h1>${esc(c.title)}</h1><p>is proudly given to</p><div class="cname">${esc(c.student)}</div><p class="cmsg">${esc(c.message)}</p>
  <div class="csig"><div><b>${esc(c.teacher)}</b><small>Teacher</small></div><div><b>${esc(String(c.created_at).slice(0, 10))}</b><small>Date</small></div></div><div class="cdeco">🌟 🎈 🏅 🎈 🌟</div></div>
  <div class="row noprint"><button class="btn big go" onclick="window.print()">🖨 Print / Save as PDF</button><button class="btn ghost" onclick="${teach ? "tdash('certs')" : 'progress()'}">⬅ Back</button></div>`);
}
/* Games made by the teacher, played by students */
/* ---------- Game Studio: teachers edit the levels of every game, or add new games ---------- */
let LV = {}, EP = {}, ED = {};
const setLevels = rows => { LV = {}; rows.forEach(r => { (LV[r.game] = LV[r.game] || {})[r.level] = r.content; }); };
const maxLv = k => Math.max((T[k] || MODS[k]) ? 10 : 0, ...Object.keys(LV[k] || {}).map(Number));
const meta = k => T[k] || MODS[k] || (() => { const g = CG.find(x => 'g_' + x.id == k); return g ? { n: esc(g.title), i: esc(g.icon), c: cgColor(g) } : { n: k, i: '🎮', c: '#8e5be8' }; })();
const EMO = {
  '🐶 Animals': '🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐢 🐟 🐙 🦋 🐝 🐞 🐘 🦒 🐴 🦄 🐬 🐊',
  '🍎 Food': '🍎 🍌 🍇 🍓 🍊 🍉 🍒 🍍 🥕 🌽 🍞 🧀 🍕 🍔 🍦 🍩 🍪 🥚 🥛 🍭',
  '🚗 Things': '🚗 🚌 🚲 ✈️ 🚀 🚂 ⛵ 🏠 ⚽ 🏀 🎈 🎁 🎸 📚 ✏️ ⏰ 👑 🎩 ☂️ 🔑',
  '⭐ Shapes': '⭐ ❤️ 🔺 🟦 🟠 🔶 ⬟ 🛑 🔴 🔵 🟡 🟢 🟣 🟤 ⚫ ⚪ 🟥 🟩 🟨 🟧',
  '🌈 Nature': '🌈 ☀️ 🌙 ⛅ ☁️ 🌧️ ⚡ 🔥 💧 🌳 🌸 🌻 🌷 🍄 🌵 🍀 🍁 ❄️ 🌊 🪐',
  '🙂 People': '😀 😍 🤩 😎 🥳 😴 🤗 😮 🧒 👧 👦 👩‍🏫 👨‍🚀 🦸 🧚 🤖 👻 🎅 ✋ 👍',
  '🔤 Letters': '🅰️ 🅱️ 🅾️ 🅿️ ℹ️ Ⓜ️ 🔤 🔠 🔡 📝 📚 ✏️ 📖 🔖 🗣️ 👂',
  '🔢 Numbers': '0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 ➕ ➖ ✖️ ➗ 💯',
  '📖 Story': '🏰 🐉 🧙 🧚 🦸 👑 🗡️ 🛡️ 🏝️ 🚢 🌲 🏠 🌙 ☀️ 🌧️ ❤️ 😢 😊 😠 😨 🎁 🔑 🗺️ 🐺',
  '⏱ Sequence': '🥚 🐣 🐥 🐔 🌱 🌿 🌸 🍎 🌅 🌞 🌙 ⭐ 🛌 🍳 🚌 🌰 🌳 🐛 🦋',
  '🔗 Pairs': '🐝 🍯 🐶 🦴 🐱 🐟 🐵 🍌 🐰 🥕 🧦 👟 ☂️ 🌧️ 🔑 🚪 🦷 ✏️ 📓',
  '🧺 Groups': '🍎 🥕 🐶 🐱 🚗 🚲 ☀️ 🌙 🍌 🐟 ✈️ 🐦 🧀 🥦 👕 🧢'
};
/* Which emoji tabs a game offers (the first tab opens first) – depends on the game's topic and on the level's game type */
const KINDS = { mixed: '🎲 Mixed fun', letters: '🔤 Letters & words', numbers: '🔢 Numbers & counting', shapes: '🔷 Shapes & colors', nature: '🌈 Nature & animals', stories: '📖 Stories & feelings', life: '🏠 Daily life', puzzles: '🧩 Puzzles & logic' };
const KCATS = {
  letters: ['🔤 Letters', '🐶 Animals', '🍎 Food', '🚗 Things', '🙂 People'], numbers: ['🔢 Numbers', '🍎 Food', '🐶 Animals', '⭐ Shapes', '🚗 Things'],
  shapes: ['⭐ Shapes', '🚗 Things', '🍎 Food', '🌈 Nature'], nature: ['🌈 Nature', '🐶 Animals', '🍎 Food', '🙂 People', '🚗 Things'],
  stories: ['📖 Story', '🐶 Animals', '🙂 People', '🌈 Nature', '🚗 Things', '🍎 Food'], life: ['🚗 Things', '🍎 Food', '🙂 People', '🐶 Animals', '🌈 Nature'],
  puzzles: ['⭐ Shapes', '🐶 Animals', '🍎 Food', '🚗 Things', '🔢 Numbers'], mixed: null
};
const BKIND = { letters: 'letters', numbers: 'numbers', shapes: 'shapes', colors: 'shapes', puzzles: 'puzzles', games: 'mixed', creativity: 'nature', stories: 'stories' };
const MCATS = { order: ['⏱ Sequence'], match: ['🔗 Pairs'], sort: ['🧺 Groups'], draw: ['🌈 Nature', '🐶 Animals', '🍎 Food', '🚗 Things', '🙂 People'] };
const gameKind = k => BKIND[k] || (isCG(k) ? gset(k).kind : 'mixed');
function epCats(id) {
  if (id == 'gicon') return Object.keys(EMO);
  const m = ($('#lm') || {}).value, k = ED && ED.k, base = KCATS[gameKind(k || '')] || Object.keys(EMO), ex = MCATS[m] || [];
  return m == 'draw' ? ex : [...ex, ...base.filter(x => !ex.includes(x))];
}
const epHtml = (id, max, label) => { EP[id] = EP[id] || []; return `<label class="tl">${label} <small>(${max == 1 ? 'pick 1' : 'up to ' + max})</small></label><div class="ep" id="ep_${id}" data-max="${max}"></div>`; };
function epDraw(id) {
  const box = $('#ep_' + id), tabs = epCats(id), tab = tabs.includes(box.dataset.tab) ? box.dataset.tab : tabs[0];
  box.innerHTML = `<div class="eps">${EP[id].length ? EP[id].map((e, i) => `<button class="ec" onclick="epDel('${id}',${i})" aria-label="Remove">${e}</button>`).join('') : '<span class="hint">Tap pictures below ⬇</span>'}</div><div class="eptabs">${tabs.map((t, i) => `<button class="${t == tab ? 'on' : ''}" onclick="epTab('${id}',${i})">${t.split(' ')[0]}</button>`).join('')}</div><div class="epg">${EMO[tab].split(' ').map(e => `<button onclick="epAdd('${id}','${e}')">${e}</button>`).join('')}</div>`;
}
const epDrawAll = () => document.querySelectorAll('.ep').forEach(b => epDraw(b.id.slice(3)));
function epTab(id, i) { $('#ep_' + id).dataset.tab = epCats(id)[i]; epDraw(id); }
function epDel(id, i) { EP[id].splice(i, 1); epDraw(id); }
function epAdd(id, e) {
  const max = +$('#ep_' + id).dataset.max, a = EP[id];
  if (max == 1) EP[id] = [e]; else if (a.includes(e)) EP[id] = a.filter(x => x != e); else if (a.length < max) a.push(e); else toast('Most you can pick: ' + max, 'bad');
  epDraw(id);
}
const MECH = { find: '🔍 Find the picture', count: '🔢 Count the pictures', odd: '🧩 Odd one out', pattern: '🔁 Pattern puzzle', memory: '🃏 Memory match', pop: '🎯 Tap the target', simon: '🎶 Copy the pads', match: '🔗 Match pairs', order: '1️⃣ Put in order', draw: '🖍️ Drawing challenge', sort: '🧺 Sort into baskets (NEW)', ask: '📖 Story question (NEW)' };
const PH = {
  find: ['Find the {}!', 'Which animal says moo?', 'Find the {} on the farm!'], count: ['How many {} can you count?', 'Count the {}!', 'How many {} do you see?'],
  odd: ['Which one is different?', 'Which one does not belong?', 'Find the odd one out!'], pattern: ['What comes next?', 'Complete the pattern!', 'What comes next in the pattern?'],
  memory: ['Find all the matching pairs!', 'Flip the cards and match them!', 'Can you find every pair?'], pop: ['Tap only the {}!', 'Catch every {} you can!', 'Tap the {} and avoid the others!'],
  simon: ['Watch the pads, then copy them!', 'Remember the order and tap it back!', 'Copy the pattern you see!'], match: ['Match each friend with its partner!', 'Which picture goes with which?', 'Drag each picture to its partner!'],
  order: ['Put the pictures in the right order!', 'What happens first, next and last?', 'Tap the pictures in order!'], draw: ['Draw a sunny day!', 'Draw your favorite animal!', 'Draw what you see in your mind!'],
  sort: ['Which basket does it go in?', 'Sort the pictures into the right basket!', 'Which things live on the farm?'], ask: ['Who helped the little fish?', 'What did the bunny find?', 'Who is the story about?']
};
/* Example questions: first by the game's topic, then by the level's game type (so a Letters level suggests letter questions) */
const EXQ = {
  letters: {
    _: ['Which picture starts with “D”?', 'Which letter is for this picture?', 'What letter comes next?'],
    find: ['Which picture starts with “D”?', 'Find the picture that starts with “B”!', 'Which one starts with the letter “M”?'], count: ['How many words start with “A”?', 'Count the {} that start with “S”!', 'How many letters can you count?'],
    odd: ['Which picture does NOT start with “C”?', 'Which letter is different?', 'Find the odd letter!'], pattern: ['What letter comes next? A B ❓', 'Which letter is missing? A ❓ C', 'Finish the alphabet pattern!'],
    memory: ['Match each letter with its twin!', 'Find the two matching letters!', 'Can you find every pair of letters?'], pop: ['Tap every {} that starts with “B”!', 'Tap only the letter “A”!', 'Catch the pictures that start with “S”!'],
    simon: ['Watch the pictures, then copy the order!', 'Remember the letters and tap them back!', 'Copy the letter pattern!'], match: ['Match each letter with its picture!', 'Which picture goes with the letter “D”?', 'Match the big letter with the small letter!'],
    order: ['Put the letters in ABC order!', 'Which letter comes first, next and last?', 'Tap the letters in alphabet order!'], draw: ['Draw something that starts with “B”!', 'Draw the letter “A” and a picture for it!', 'Draw your name letter!'],
    sort: ['Which pictures start with “B”? Which start with “C”?', 'Sort the pictures by their first letter!', 'Which basket is for the letter “D”?'], ask: ['Which picture starts with “D”?', 'What does the word “cat” begin with?', 'Which picture ends the word?']
  },
  numbers: {
    _: ['How many can you count?', 'What number comes next?', 'Add them up!'],
    find: ['Find the group with 3 pictures!', 'Which group has more?', 'Find the number 5!'], count: ['How many {} do you see?', 'Count the {} and tap the number!', 'How many {} are there?'],
    odd: ['Which group has a different number?', 'Which number is different?', 'Find the odd one out!'], pattern: ['What number comes next? 1 2 ❓', 'Count by 2s: 2 4 ❓', 'Which number is missing? 3 ❓ 5'],
    memory: ['Match each number with its picture group!', 'Find the two matching numbers!', 'Can you find every pair?'], pop: ['Tap every {} to count to 8!', 'Catch 8 {}!', 'Tap the {} and count them!'],
    simon: ['Watch the pads, then copy the order!', 'Remember the numbers and tap them back!', 'Copy the number pattern!'], match: ['Match each number with its picture group!', 'Which sum goes with which answer?', 'Match 3 with three apples!'],
    order: ['Put the numbers in order from smallest to biggest!', 'Which number comes first, next and last?', 'Tap 1, 2, 3 in the right order!'], draw: ['Draw 5 apples!', 'Draw 3 stars and 2 hearts!', 'Draw a number and that many dots!'],
    sort: ['Which numbers are big? Which are small?', 'Sort the numbers into EVEN and ODD!', 'Which things are 1? Which are many?'], ask: ['If you have 2 apples and get 1 more, how many?', 'How many fingers are on one hand?', 'Which group has more?']
  },
  shapes: {
    _: ['Which shape is this?', 'Find the circle!', 'How many sides does it have?'],
    find: ['Find the triangle!', 'Which shape is a circle?', 'Find the shape with 4 sides!'], count: ['How many circles can you count?', 'How many {} do you see?', 'Count the triangles!'],
    odd: ['Which shape is different?', 'Which shape is NOT a circle?', 'Find the odd shape!'], pattern: ['What shape comes next?', 'Complete the shape pattern!', '🔺 🟦 🔺 🟦 ❓ – what comes next?'],
    memory: ['Match the same shapes!', 'Find the two matching shapes!', 'Can you find every pair of shapes?'], pop: ['Tap every {}!', 'Catch all the circles!', 'Tap only the triangles!'],
    simon: ['Watch the shapes, then copy the order!', 'Remember the shapes and tap them back!', 'Copy the shape pattern!'], match: ['Match each shape with its name!', 'Which object has this shape?', 'Match the 🍕 with its shape!'],
    order: ['Put the shapes from fewest to most sides!', 'Which shape comes first, next and last?', 'Tap the shapes in order!'], draw: ['Draw a house using a square and a triangle!', 'Draw 3 circles!', 'Draw a robot out of shapes!'],
    sort: ['Which things are round? Which have corners?', 'Sort the shapes into circles and squares!', 'Which basket is for triangles?'], ask: ['Which shape has 3 sides?', 'What shape is a pizza slice?', 'Which shape has no corners?']
  },
  colors: {
    _: ['What color is this?', 'Find the color red!', 'Which color do you get?'],
    find: ['Find the color red!', 'Which one is yellow?', 'Which picture is blue?'], count: ['How many red circles can you count?', 'How many {} do you see?', 'Count the green ones!'],
    odd: ['Which color is different?', 'Which one is NOT red?', 'Find the odd color!'], pattern: ['What color comes next in the rainbow?', '🔴 🔵 🔴 🔵 ❓ – what comes next?', 'Complete the color pattern!'],
    memory: ['Match the same colors!', 'Find the two matching colors!', 'Can you find every pair of colors?'], pop: ['Tap every {}!', 'Tap only the red ones!', 'Catch all the blue things!'],
    simon: ['Watch the colors, then copy them!', 'Remember the colors and tap them back!', 'Copy the color pattern!'], match: ['Match each fruit with its color!', 'Which color is the banana?', 'Match each thing with its color!'],
    order: ['Put the rainbow colors in order!', 'Which color comes first, next and last?', 'Tap the colors in order!'], draw: ['Draw a rainbow with 3 colors!', 'Draw a sun using yellow and orange!', 'Draw a flower with 4 colors!'],
    sort: ['Which things are red? Which are yellow?', 'Sort the pictures by color!', 'Which basket is for blue things?'], ask: ['What color do you get when you mix red and yellow?', 'What color is the sky?', 'Which color is a banana?']
  },
  puzzles: {
    _: ['What comes next?', 'Which one does NOT belong?', 'Which one is missing?'],
    find: ['Find the missing piece!', 'Which picture comes next?', 'Find the one that matches!'], count: ['How many {} are hiding?', 'How many {} come next?', 'Count the {} in the pattern!'],
    odd: ['Which one does NOT belong?', 'Which one is different?', 'Find the odd one out!'], pattern: ['What comes next?', 'Which one is missing?', '🍎 🐱 🍎 🐱 ❓ – what comes next?'],
    memory: ['Find all the matching pairs!', 'Flip the cards and remember!', 'Can you find every pair?'], pop: ['Tap every {}, but not the others!', 'Catch the one that fits the pattern!', 'Tap only the {}!'],
    simon: ['Watch the pattern, then copy it!', 'Remember the order and tap it back!', 'Can you repeat the whole pattern?'], match: ['Which pieces go together?', 'Match each pair!', 'Find the partner of each picture!'],
    order: ['Put the pictures in the right order!', 'What goes first, next and last?', 'Fix the sequence!'], draw: ['Draw the next shape in the pattern!', 'Draw a pattern with 2 colors!', 'Make your own pattern!'],
    sort: ['Which belong together?', 'Sort the pictures into two groups!', 'Which things go in the same basket?'], ask: ['Which one does NOT belong?', 'What comes next?', 'Which piece is missing?']
  },
  games: {
    _: ['Find the matching pairs!', 'Tap only the target!', 'Watch, then copy the pads!'],
    find: ['Find the picture that matches!', 'Which one is the same?', 'Can you find the 🍎?'], count: ['How many {} can you count?', 'Count them as fast as you can!', 'How many {} do you see?'],
    odd: ['Which one is different?', 'Spot the odd one out!', 'Which one does not belong?'], pattern: ['What comes next?', 'Complete the pattern!', 'Which one is missing?'],
    memory: ['Find all the matching pairs!', 'Flip the cards and match them!', 'Can you remember where each one is?'], pop: ['Tap every {} you see!', 'Catch the {} and avoid the others!', 'Tap only the target!'],
    simon: ['Watch the pads, then copy the order!', 'Remember the colors and tap them back!', 'How long can you copy the pattern?'], match: ['Match each friend with its partner!', 'Drag each picture to its partner!', 'Which two go together?'],
    order: ['Put the pictures in the right order!', 'What goes first, next and last?', 'Tap them in order!'], draw: ['Draw your favorite game!', 'Draw a happy face!', 'Draw a playground!'],
    sort: ['Which basket does it go in?', 'Sort the toys and the food!', 'Which things are toys?'], ask: ['Which one is a toy?', 'Which one can you play with?', 'What do you need to play ball?']
  },
  creativity: {
    _: ['Draw something you love!', 'Draw a sunny day!', 'Use your colors to make a picture!'],
    find: ['Find the picture of a sun!', 'Which one is used for drawing?', 'Find the paintbrush!'], count: ['How many {} are in the picture?', 'Count the colors!', 'How many {} do you see?'],
    odd: ['Which one is NOT used for art?', 'Which one is different?', 'Find the odd one out!'], pattern: ['What color comes next?', 'Continue the pattern!', 'Which one is missing?'],
    memory: ['Match the art tools!', 'Find all the matching pairs!', 'Can you find every pair?'], pop: ['Tap every {} paint drop!', 'Catch the {} and avoid the others!', 'Tap only the {}!'],
    simon: ['Watch the colors, then copy them!', 'Repeat the color song!', 'Copy the colors in order!'], match: ['Match each tool with what it makes!', 'Which color goes with which picture?', 'Match each picture with its partner!'],
    order: ['Put the steps of drawing in order!', 'What do you do first, next and last?', 'Tap the pictures in order!'], draw: ['Draw a rainbow using 3 colors!', 'Draw your family!', 'Draw your favorite animal!'],
    sort: ['Which things are warm colors? Which are cool?', 'Sort the art tools and the toys!', 'Which belong in the art box?'], ask: ['What do we use to paint?', 'Which color is made from red and yellow?', 'What can you draw with?']
  },
  stories: {
    _: ['What happened first in the story?', 'Who is the story about?', 'What happens next?'],
    find: ['Who is in the story?', 'Find the animal from the story!', 'Which picture is in the story?'], count: ['How many {} were in the story?', 'Count the {} the bunny found!', 'How many friends were there?'],
    odd: ['Which one is NOT in the story?', 'Which character is different?', 'Find the one that does not belong!'], pattern: ['What happens next in the story?', 'Finish the story pattern!', 'Which picture comes next?'],
    memory: ['Match each character with its friend!', 'Find all the story pairs!', 'Can you find every pair?'], pop: ['Tap every {} from the story!', 'Catch the {} and avoid the others!', 'Tap only the story hero!'],
    simon: ['Watch the story pictures, then copy the order!', 'Remember what happened and tap it back!', 'Copy the story order!'], match: ['Match each character with where it lives!', 'Which picture goes with which sentence?', 'Match each hero with its friend!'],
    order: ['What happened first, next and last?', 'Put the story pictures in order!', 'Tap the story in the right order!'], draw: ['Draw your favorite part of the story!', 'Draw the main character!', 'Draw how the story ends!'],
    sort: ['Which characters are good? Which are tricky?', 'Which are animals? Which are people?', 'Sort the story pictures into day and night!'], ask: ['Who helped the little fish?', 'What did the bunny find?', 'How did the story end?']
  },
  nature: {
    _: ['Which animal lives in the sea?', 'What do plants need to grow?', 'Which one is a baby animal?'],
    find: ['Find the animal that says “moo”!', 'Which one lives in the sea?', 'Find the flower!'], count: ['How many {} can you count?', 'How many {} are in the garden?', 'Count the {}!'],
    odd: ['Which animal can NOT fly?', 'Which one is NOT an animal?', 'Find the odd one out!'], pattern: ['What comes next: 🌱 🌿 ❓', 'Complete the nature pattern!', 'Which one is missing?'],
    memory: ['Match the animals!', 'Find all the matching pairs!', 'Can you find every pair?'], pop: ['Tap every {}!', 'Catch the butterflies!', 'Tap only the {}!'],
    simon: ['Watch the animals, then copy the order!', 'Remember the animals and tap them back!', 'Copy the animal pattern!'], match: ['Match each baby with its parent!', 'Match each animal with its home!', 'Match each animal with its food!'],
    order: ['Put the plant growing in order! 🌱', 'What happens first, next and last?', 'Tap the pictures in order!'], draw: ['Draw a flower!', 'Draw your favorite animal!', 'Draw a sunny day!'],
    sort: ['Which live on land? Which live in water?', 'Sort the animals and the plants!', 'Which animals can fly?'], ask: ['Which animal lives in the sea?', 'What do bees make?', 'What does a cow give us?']
  },
  life: {
    _: ['What do we use to brush our teeth?', 'What do we wear when it rains?', 'Which one do we eat?'],
    find: ['Find what we wear on our feet!', 'Which one do we eat for breakfast?', 'Find the thing we use to write!'], count: ['How many {} are on the table?', 'Count the {}!', 'How many {} do you see?'],
    odd: ['Which one is NOT food?', 'Which one do we NOT wear?', 'Find the odd one out!'], pattern: ['What do we do next after waking up?', 'Finish the daily pattern!', 'Which one is missing?'],
    memory: ['Match the things we use every day!', 'Find all the matching pairs!', 'Can you find every pair?'], pop: ['Tap every {}!', 'Catch the healthy food!', 'Tap only the {}!'],
    simon: ['Watch the pictures, then copy the order!', 'Remember the morning steps!', 'Copy the order!'], match: ['Match each thing with where we use it!', 'Which clothes go with which weather?', 'Match each tool with its job!'],
    order: ['What do we do first in the morning?', 'Put the daily routine in order!', 'Tap the steps in order!'], draw: ['Draw your house!', 'Draw your favorite food!', 'Draw your family!'],
    sort: ['Which are food? Which are clothes?', 'Sort the things for school and for home!', 'Which are healthy foods?'], ask: ['What do we use to brush our teeth?', 'What do we wear when it rains?', 'Where do we sleep?']
  },
  mixed: {}
};
const EXKEY = k => EXQ[k] ? k : EXQ[BKIND[k]] ? BKIND[k] : EXQ[gameKind(k || '')] ? gameKind(k || '') : 'mixed';
const exFor = (m, k) => { const t = EXQ[EXKEY(k || '')] || {}; return t[m] || (t._ && PH[m] && t._.length ? [PH[m][0], ...t._.slice(0, 2)] : null) || PH[m]; };
const promptHtml = (m, k) => {
  const ex = exFor(m, k), story = gameKind(k || '') == 'stories';
  return `<div class="pf"><label class="tl">❓ Question or instructions for the child <small>(${m == 'ask' ? 'required' : 'optional'}${['find', 'count', 'pop'].includes(m) ? ' · {} becomes the picture' : ''})</small></label><textarea id="f_prompt" maxlength="200" rows="2" placeholder="Example: ${esc(ex[0])}"></textarea><small class="hint">More ideas: ${ex.slice(1).map(x => '“' + esc(x) + '”').join(' · ')}</small>${story ? `<label class="tl">📖 Story or reading text <small>(optional – shown above the question and read aloud)</small></label><textarea id="f_story" maxlength="400" rows="3" placeholder="Example: A little fish swam in the sea. He met a big octopus."></textarea>` : ''}</div>`;
};
const num = (id, l, a, b, d) => `<label class="tl">${l}</label><input id="f_${id}" type="number" min="${a}" max="${b}" value="${d}">`;
const LF = {
  find: () => epHtml('pool', 12, 'Pictures the child must find (3 or more)'),
  count: () => epHtml('pool', 6, 'Pictures to count') + num('max', 'Count up to (3 to 20)', 3, 20, 8),
  odd: () => epHtml('pool', 10, 'Pictures to mix (3 or more)'),
  pattern: () => epHtml('pool', 6, 'Pictures for the patterns (3 or more)') + num('plen', 'Pattern length (2 to 4)', 2, 4, 2),
  memory: () => epHtml('pool', 12, 'Pictures for the cards (3 or more)'),
  pop: () => epHtml('target', 1, 'Target to tap') + epHtml('decoys', 6, 'Wrong pictures (decoys)') + num('need', 'How many to catch (3 to 30)', 3, 30, 8) + '<label class="tl">Speed</label><select id="f_ms"><option value="1400">Slow</option><option value="1000" selected>Medium</option><option value="650">Fast</option></select>',
  simon: () => epHtml('pads', 4, 'Four pictures for the pads') + num('len', 'Sequence length (2 to 14)', 2, 14, 4) + '<label class="tl">Speed</label><select id="f_speed"><option value="2">Slow</option><option value="5" selected>Medium</option><option value="9">Fast</option></select>',
  match: () => epHtml('pairs', 16, 'Pairs: pick 2 pictures for each pair (3 to 8 pairs)') + '<small>Example: 🐶 then 🦴 is one pair, 🐝 then 🍯 is the next.</small>',
  order: () => epHtml('seq', 8, 'Pictures in the CORRECT order (3 to 8)') + '<small>Example: 🥚 🐣 🐥 🐔</small>',
  sort: () => `<label class="tl">Basket 1 name</label><input id="f_la" maxlength="20" placeholder="Example: Animals">` + epHtml('sa', 1, 'Basket 1 picture') + epHtml('ia', 6, 'Things that belong in basket 1 (1 to 6)') + `<label class="tl">Basket 2 name</label><input id="f_lb" maxlength="20" placeholder="Example: Food">` + epHtml('sb', 1, 'Basket 2 picture') + epHtml('ib', 6, 'Things that belong in basket 2 (1 to 6)'),
  ask: () => epHtml('answer', 1, 'The CORRECT picture') + epHtml('wrong', 5, 'WRONG pictures (1 to 5)'),
  draw: () => epHtml('theme', 1, 'What should the child draw?') + num('colors', 'Colors to use (1 to 7)', 1, 7, 3) + num('strokes', 'Strokes to draw (3 to 40)', 3, 40, 10)
};
function levelContent(m) {
  const g = id => EP[id] || [], v = (id, a, b) => Math.min(b, Math.max(a, +($('#f_' + id) || {}).value || a)), P = g('pool');
  if (['find', 'odd', 'pattern', 'memory'].includes(m)) { if (P.length < 3) return 'Pick at least 3 pictures.'; return m == 'memory' ? { mech: m, items: P } : m == 'pattern' ? { mech: m, pool: P, plen: v('plen', 2, 4) } : { mech: m, pool: P }; }
  if (m == 'count') return P.length ? { mech: m, pool: P, max: v('max', 3, 20) } : 'Pick at least 1 picture.';
  if (m == 'pop') return !g('target').length || !g('decoys').length ? 'Pick a target and at least 1 decoy.' : { mech: m, target: g('target')[0], decoys: g('decoys'), need: v('need', 3, 30), ms: +$('#f_ms').value };
  if (m == 'simon') return g('pads').length != 4 ? 'Pick exactly 4 pictures for the pads.' : { mech: m, pads: g('pads'), len: v('len', 2, 14), speed: +$('#f_speed').value };
  if (m == 'match') { const a = g('pairs'); return a.length < 6 || a.length % 2 ? 'Pick 3 to 8 pairs (2 pictures per pair).' : { mech: m, pairs: a.filter((_, i) => i % 2 == 0).map((x, i) => ({ a: x, b: a[i * 2 + 1] })) }; }
  if (m == 'order') return g('seq').length < 3 ? 'Pick at least 3 pictures in order.' : { mech: m, seq: g('seq') };
  if (m == 'sort') {
    const A = g('ia'), B = g('ib'), la = ($('#f_la').value || '').trim(), lb = ($('#f_lb').value || '').trim();
    if (!g('sa').length || !g('sb').length) return 'Pick a picture for each basket.'; if (!la || !lb) return 'Give each basket a name.';
    if (!A.length || !B.length || A.length + B.length < 3) return 'Pick things for both baskets (3 or more in total).'; if (A.some(x => B.includes(x))) return 'The same picture is in both baskets.';
    return { mech: m, a: { e: g('sa')[0], l: la, items: A }, b: { e: g('sb')[0], l: lb, items: B } };
  }
  if (m == 'ask') return !($('#f_prompt').value || '').trim() ? 'Please write the question.' : !g('answer').length ? 'Pick the correct picture.' : !g('wrong').length ? 'Pick at least 1 wrong picture.' : g('wrong').includes(g('answer')[0]) ? 'The correct picture is also in the wrong ones.' : { mech: m, answer: g('answer')[0], wrong: g('wrong') };
  return g('theme').length ? { mech: m, theme: g('theme')[0], colors: v('colors', 1, 7), strokes: v('strokes', 3, 40) } : 'Pick what to draw.';
}
function studioHome() {
  const cnt = k => Object.keys(LV[k] || {}).length, card = (k, m, tag, del) => `<div class="grow"><span class="gi">${m.i}</span><b>${m.n}</b><span>${tag}</span><button class="btn small" onclick="studio('${k}')">✏️ Edit levels</button>${del ? `<button class="btn small" onclick="gameEdit(${del})">⚙️</button><button class="btn small" onclick="delGame(${del})">🗑</button>` : ''}</div>`;
  return `<h3>🎮 Edit the games</h3><p>Pick a game, then change what is inside any level, or add new levels.</p>${[...Object.keys(T), ...Object.keys(MODS)].map(k => card(k, meta(k), `${maxLv(k)} levels · ${cnt(k)} changed`)).join('')}
  <h3>🆕 Games you added</h3>${CG.length ? CG.map(g => card('g_' + g.id, meta('g_' + g.id), `${maxLv('g_' + g.id)} levels`, g.id)).join('') : '<p>No new games yet.</p>'}
  <div class="gform"><b>➕ Add a new game</b>${gsForm(null)}<div class="row"><button class="btn big go" onclick="newGame()">Create game</button></div><div id="gmsg" class="msg"></div></div>`;
}
/* Options a teacher sets for a game: topic (decides which emoji are offered), color, lives, timer, hints, unlock rule, celebration */
const GCOL = ['#8e5be8', '#f06bb5', '#17b8c9', '#ff8a3d', '#3cc79a'];
function gsForm(g) {
  const s = { ...GSET_DEF, ...((g && g.settings) || {}) }; EP.gicon = g ? [g.icon] : []; const sel = (id, v, o) => `<select id="gs_${id}">${o.map(([x, l]) => `<option value="${x}" ${x == v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `<input id="gt" maxlength="30" placeholder="Game name (example: Animal Fun)" value="${esc(g ? g.title : '')}">
  <label class="tl">🏷️ Topic <small>(decides which pictures are offered when you build levels)</small></label>${sel('kind', s.kind, Object.entries(KINDS))}
  <input id="gs_desc" maxlength="120" placeholder="Short welcome message for the children (optional)" value="${esc(s.desc)}">
  <label class="tl">🎨 Game color</label><div class="row" id="gs_cols">${GCOL.map(c => `<button type="button" class="sw ${c == s.color ? 'selc' : ''}" data-c="${c}" style="background:${c}" onclick="gsColor('${c}')" aria-label="Color"></button>`).join('')}</div>
  ${epHtml('gicon', 1, 'Game picture')}
  <label class="tl">🎯 Make it exciting</label>
  <div class="gs-grid"><div><small>❤️ Lives per level</small>${sel('lives', s.lives, [1, 2, 3, 4, 5].map(x => [x, x + (x == 1 ? ' life' : ' lives')]))}</div>
  <div><small>⏱ Timer per question</small>${sel('timer', s.timer, [[0, 'No timer'], [10, '10 seconds'], [20, '20 seconds'], [30, '30 seconds'], [60, '60 seconds']])}</div>
  <div><small>💡 Hints per level</small>${sel('hints', s.hints, [[0, 'No hints'], [1, '1 hint'], [2, '2 hints'], [3, '3 hints']])}</div>
  <div><small>🔓 Unlock next level</small>${sel('unlock', s.unlock, [[1, 'After winning'], [2, 'With 2+ stars'], [3, 'With 3 stars'], [0, 'All levels open']])}</div></div>
  <label><input type="checkbox" id="gs_streak" ${s.streak ? 'checked' : ''}> 🔥 Show a streak counter and cheer for 3 right answers in a row</label><br>
  <label><input type="checkbox" id="gs_read" ${s.read ? 'checked' : ''}> 🔊 Read questions and stories aloud</label>
  <input id="gs_cheer" maxlength="80" placeholder="Your own message when a child wins a level (example: You are a star, Ana!)" value="${esc(s.cheer)}">`;
}
function gsColor(c) { document.querySelectorAll('#gs_cols .sw').forEach(b => b.classList.toggle('selc', b.dataset.c == c)); }
function gsRead() {
  const v = id => $('#gs_' + id).value, col = document.querySelector('#gs_cols .selc');
  return { kind: v('kind'), desc: v('desc').trim(), color: col ? col.dataset.c : '#8e5be8', lives: +v('lives'), timer: +v('timer'), hints: +v('hints'), unlock: +v('unlock'), streak: $('#gs_streak').checked, read: $('#gs_read').checked, cheer: v('cheer').trim() };
}
async function newGame() {
  const title = $('#gt').value.trim(), icon = (EP.gicon || [])[0] || '🎲'; if (!title) return $('#gmsg').textContent = 'Please type a game name.';
  const r = await api('game_save', { title, icon, settings: gsRead() });
  if (r && r.ok) { CG.push({ id: r.id, title, icon, settings: r.settings }); toast('🎮 Game created! Add its levels.', 'good'); studio('g_' + r.id); } else $('#gmsg').textContent = 'Could not save: ' + (r ? r.error : 'server not reachable');
}
function gameEdit(id) {
  const g = CG.find(x => x.id == id); EP = {}; ED = { k: 'g_' + id };
  view('Teacher Dashboard', '#2e3c7e', `<section class="tdash"><button class="btn ghost" onclick="studio('g_${id}')">⬅ Levels</button><h2 class="center">⚙️ Game settings</h2><div class="gform">${gsForm(g)}<div class="row"><button class="btn big go" onclick="gameUpdate(${id})">💾 Save settings</button></div><div id="gmsg" class="msg"></div></div></section>`);
  epDrawAll();
}
async function gameUpdate(id) {
  const title = $('#gt').value.trim(), icon = (EP.gicon || [])[0] || '🎲'; if (!title) return $('#gmsg').textContent = 'Please type a game name.';
  const r = await api('game_update', { id, title, icon, settings: gsRead() }), g = CG.find(x => x.id == id);
  if (r && r.ok) { Object.assign(g, { title, icon, settings: r.settings }); toast('💾 Settings saved!', 'good'); studio('g_' + id); } else $('#gmsg').textContent = 'Could not save: ' + (r ? r.error : 'server not reachable');
}
function studio(k) {
  const M = meta(k), n = maxLv(k), built = !!(T[k] || MODS[k]); EP = {};
  const rows = Array.from({ length: n }, (_, i) => i + 1).map(l => { const c = (LV[k] || {})[l], back = built && l <= 10;
    return `<div class="grow"><span class="gi">${l}</span><b>Level ${l}</b><span>${c ? '✏️ ' + MECH[c.mech] : '⚙️ Automatic questions'}</span><button class="btn small" onclick="lvlEdit('${k}',${l})">✏️ Edit</button>${c && (l == n || back) ? `<button class="btn small" onclick="lvDel('${k}',${l})">${back ? '↩ Reset' : '🗑'}</button>` : ''}</div>`; }).join('');
  view('Teacher Dashboard', '#2e3c7e', `<section class="tdash"><button class="btn ghost" onclick="tdash('games')">⬅ All games</button><h2 class="center">${M.i} ${M.n}</h2>${isCG(k) ? `<div class="row"><button class="btn small" onclick="gameEdit(${k.slice(2)})">⚙️ Game settings</button></div>` : ''}${rows || '<p class="center">No levels yet. Add the first one!</p>'}<div class="row"><button class="btn big go" onclick="lvlEdit('${k}',${n + 1})">➕ Add level ${n + 1}</button></div></section>`);
}
function lvlEdit(k, n) {
  const c = (LV[k] || {})[n], M = meta(k); ED = { k, n, c, m: c && c.mech };
  view('Teacher Dashboard', '#2e3c7e', `<section class="tdash"><button class="btn ghost" onclick="studio('${k}')">⬅ ${M.n} levels</button><h2 class="center">${M.i} ${M.n} · Level ${n}</h2><div class="gform"><label class="tl">Game for this level</label><select id="lm" onchange="lvForm()">${Object.entries(MECH).map(([m, l]) => `<option value="${m}" ${c && c.mech == m ? 'selected' : ''}>${l}</option>`).join('')}</select><div id="lf"></div><div class="row"><button class="btn big go" onclick="lvSave()">💾 Save level ${n}</button></div><div id="gmsg" class="msg"></div></div></section>`);
  lvForm(true);
}
function lvForm(first) {
  const m = $('#lm').value, c = first && ED.c && ED.c.mech == m ? ED.c : null, keep = {}; ['prompt', 'story'].forEach(f => { const e = $('#f_' + f); if (e) keep[f] = e.value; });
  EP = {}; $('#lf').innerHTML = promptHtml(m, ED.k) + LF[m]();
  if (first && ED.c) { keep.prompt = ED.c.prompt || ''; keep.story = ED.c.story || ''; }
  ['prompt', 'story'].forEach(f => { const e = $('#f_' + f); if (e) e.value = keep[f] || ''; });
  if (c) {
    EP.sa = c.a ? [c.a.e] : []; EP.sb = c.b ? [c.b.e] : []; EP.ia = c.a ? c.a.items : []; EP.ib = c.b ? c.b.items : []; EP.answer = c.answer ? [c.answer] : []; EP.wrong = c.wrong || [];
    if (c.a) { $('#f_la').value = c.a.l; $('#f_lb').value = c.b.l; }
    EP.pool = c.pool || c.items || []; EP.target = c.target ? [c.target] : []; EP.decoys = c.decoys || []; EP.pads = c.pads || []; EP.pairs = (c.pairs || []).flatMap(p => [p.a, p.b]); EP.seq = c.seq || []; EP.theme = c.theme ? [c.theme] : [];
    ['max', 'plen', 'need', 'ms', 'len', 'speed', 'colors', 'strokes'].forEach(f => { const e = $('#f_' + f); if (e && c[f] != null) e.value = c[f]; });
  }
  epDrawAll();
}
async function lvSave() {
  const c = levelContent($('#lm').value), msg = $('#gmsg'); if (typeof c == 'string') return msg.textContent = c;
  const pr = $('#f_prompt').value.trim(), sy = ($('#f_story') || { value: '' }).value.trim(); if (pr) c.prompt = pr; if (sy) c.story = sy;
  const r = await api('level_save', { game: ED.k, level: ED.n, content: c });
  if (r && r.ok) { (LV[ED.k] = LV[ED.k] || {})[ED.n] = c; toast('💾 Level saved!', 'good'); studio(ED.k); } else msg.textContent = 'Could not save: ' + (r ? r.error : 'server not reachable');
}
async function lvDel(k, n) {
  if (!confirm((T[k] || MODS[k]) ? 'Reset this level to the automatic questions?' : 'Delete this level?')) return;
  await api('level_delete', { game: k, level: n }); if (LV[k]) delete LV[k][n]; studio(k);
}
/* ---------- Playing edited and new levels (all use emoji content) ---------- */
function genQs(c) {
  const L = genQs0(c), ps = c.prompt, st = c.story;
  return L.map(q => { const o = { ...q }; if (ps) o.q = ps.replace(/\{\}/g, q.e || ''); if (st) { o.story = st; o.s = st + ' ' + o.q; } return o; });
}
function genQs0(c) {
  if (c.mech == 'ask') return [{ q: c.prompt, vis: '📖', o: shuf([c.answer, ...c.wrong]), a: c.answer }];
  const P = c.pool, k = Math.min(4, P.length), u = a => [...new Map(a.map(q => [q.vis, q])).values()];
  if (c.mech == 'find') return shuf(P).map(e => ({ e, q: `Find the ${e}!`, vis: e, o: opts(e, P, k), a: e })).slice(0, 12);
  if (c.mech == 'count') return shuf(P.flatMap(e => Array.from({ length: c.max }, (_, i) => [e, i + 1]))).slice(0, 8).map(([e, a]) => ({ e, q: `How many ${e}?`, vis: e.repeat(a), o: near(a, 4), a }));
  if (c.mech == 'odd') return u(Array.from({ length: 30 }, () => { const [x, y] = rp(P, 2), r = [x, x, x, x]; r[ri(0, 3)] = y; return { q: 'Which one is different?', vis: r.join(' '), o: shuf([x, y]), a: y }; })).slice(0, 8);
  return u(Array.from({ length: 30 }, () => { const b = rp(P, c.plen), a = b[0]; return { q: 'What comes next?', vis: [...b, ...b].join(' ') + ' ❓', o: opts(a, P, k), a }; })).slice(0, 8);
}
function playContent(k, n, c) {
  const M = meta(k), fin = st => lvDone(k, n, st), b = { title: `${M.n} · Level ${n}`, col: M.c, fin, prompt: c.prompt && c.prompt.replace(/\{\}/g, c.target || ''), story: c.story }; S.again = () => playLv(k, n); S.hubk = k;
  if (['find', 'count', 'odd', 'pattern', 'ask'].includes(c.mech)) { const st = isCG(k) ? gset(k) : null; S.lv = { k, n, i: 0, lives: st ? st.lives : 3, max: st ? st.lives : 3, set: st, hints: st ? st.hints : 0, streak: 0, qs: genQs(c) }; return lvQ(); }
  ({
    memory: () => { S.g = { n, p: c.items.length, c: shuf([...c.items, ...c.items]), o: [], m: [], mv: 0, ...b }; drawMem(); },
    pop: () => popLv(n, { target: c.target, decoys: c.decoys, need: c.need, ms: c.ms, ...b }),
    simon: () => simonLv(c.speed, { len: c.len, pads: c.pads, ...b }),
    sort: () => { S.so = { c, items: shuf([...c.a.items.map(e => ({ e, s: 'a' })), ...c.b.items.map(e => ({ e, s: 'b' }))]), i: 0, err: 0, ...b }; drawSort(); },
    match: () => { S.mg = { g: { title: b.title, col: b.col, prompt: c.prompt, story: c.story }, fin, P: c.pairs, chips: shuf(c.pairs), done: [], sel: null, err: 0 }; drawMatch(); },
    order: () => { S.od = { seq: c.seq, tray: shuf(c.seq.map((e, i) => ({ e, i }))), next: 0, err: 0, ...b }; drawOrder(); },
    draw: () => drawStart(c, b)
  })[c.mech]();
}
function loseC() { view('Try again', '#f4745f', `<div class="center"><div class="mascot">🤗</div><h1>Oh no! Let's try again!</h1><div class="row"><button class="btn big" onclick="S.again()">🔁 Try again</button><button class="btn" onclick="hub(S.hubk)">🗺 Levels</button></div></div>`); say("Oh no! Let's try again!"); }
function drawSort() {
  const o = S.so, it = o.items[o.i], c = o.c;
  view(o.title, o.col, `${pbox(o.prompt, o.story)}<h2 class="center">Which basket? (${o.i + 1} / ${o.items.length})</h2><div class="vis center">${it.e}</div><div class="baskets">${['a', 'b'].map(x => `<button class="basket" onclick="sortTap('${x}')"><span class="bk">${c[x].e}</span><span>🧺</span><b>${esc(c[x].l)}</b></button>`).join('')}</div>`);
  say(o.prompt ? o.prompt : 'Which basket?');
}
function sortTap(x) {
  const o = S.so; if (x == o.items[o.i].s) { o.i++; if (o.i >= o.items.length) return o.fin(o.err == 0 ? 3 : o.err <= 2 ? 2 : 1); cheer(); } else { o.err++; oops(); }
  drawSort();
}
function drawMatch() {
  const m = S.mg, d = x => m.done.includes(x.a);
  view(m.g.title, m.g.col, `${pbox(m.g.prompt, m.g.story)}<h2 class="center">Match each pair!</h2><div class="match"><div class="col">${m.chips.map((x, i) => `<div class="chip ${d(x) ? 'gone' : ''} ${m.sel === i ? 'sel' : ''}" tabindex="0" draggable="true" ondragstart="event.dataTransfer.setData('t','${i}')" onclick="mgSel(${i})">${x.a}</div>`).join('')}</div><div class="col">${m.P.map((x, j) => `<div class="slot ${d(x) ? 'ok' : ''}" tabindex="0" ondragover="event.preventDefault()" ondrop="mgDrop(event,${j})" onclick="mgDrop(null,${j})">${x.b} ${d(x) ? x.a : ''}</div>`).join('')}</div></div><p class="center">Drag a picture to its partner, or tap one and then the other.</p>`);
}
function mgSel(i) { S.mg.sel = i; drawMatch(); }
function mgDrop(e, j) {
  const m = S.mg, c = e ? +e.dataTransfer.getData('t') : m.sel; if (c === null || isNaN(c)) return toast('👆 Pick a picture first!', 'bad');
  m.sel = null;
  if (m.chips[c].a == m.P[j].a) { m.done.push(m.P[j].a); if (m.done.length == m.P.length) return m.fin(m.err == 0 ? 3 : m.err <= 2 ? 2 : 1); cheer(); } else { m.err++; oops(); }
  drawMatch();
}
function drawOrder() {
  const o = S.od; view(o.title, o.col, `${pbox(o.prompt, o.story)}<h2 class="center">Tap them in the right order!</h2><div class="vis center">${o.seq.map((e, i) => i < o.next ? e : '⬜').join(' ')}</div><div class="opts">${o.tray.map(x => `<button class="opt ${x.i < o.next ? 'right' : ''}" ${x.i < o.next ? 'disabled' : ''} onclick="odTap(${x.i})">${x.e}</button>`).join('')}</div>`);
}
function odTap(i) {
  const o = S.od; if (i == o.next) { o.next++; if (o.next == o.seq.length) return o.fin(o.err == 0 ? 3 : o.err <= 2 ? 2 : 1); cheer(); } else { o.err++; oops(); }
  drawOrder();
}
function drawStart(c, b) {
  S.dw = { c, b }; pen.used = new Set(); pen.n = 0; pen.c = '#ff4d4d';
  view(b.title, b.col, `${pbox(b.prompt, b.story)}<h2 class="center">Draw ${c.theme}! Use ${c.colors} color${c.colors > 1 ? 's' : ''} and ${c.strokes} strokes.</h2><div class="row">${['#ff4d4d', '#ffa94d', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa', '#000000'].map(k => `<button class="sw" style="background:${k}" onclick="pen.c='${k}'" aria-label="Color"></button>`).join('')}<button class="btn" onclick="pen.c='#fff'">🧽 Erase</button><button class="btn" onclick="drawStart(S.dw.c,S.dw.b)">🗑 Clear</button><button class="btn big go" onclick="drawCheck()">✅ Done</button></div><div class="center" id="cp">Colors 0 / ${c.colors} · Strokes 0 / ${c.strokes}</div><canvas id="cv" width="900" height="460"></canvas>`);
  initCv(); const od = $('#cv').onpointerdown;
  $('#cv').onpointerdown = e => { od(e); if (pen.c != '#fff') { pen.used.add(pen.c); pen.n++; $('#cp').textContent = `Colors ${Math.min(pen.used.size, c.colors)} / ${c.colors} · Strokes ${Math.min(pen.n, c.strokes)} / ${c.strokes}`; } };
  say('Draw it!');
}
function drawCheck() {
  const { c, b } = S.dw;
  if (pen.used.size < c.colors) return toast(`🎨 Use ${c.colors - pen.used.size} more color(s)!`, 'bad');
  if (pen.n < c.strokes) return toast(`✏️ Draw ${c.strokes - pen.n} more strokes!`, 'bad');
  b.fin(Math.min(3, 1 + (pen.n >= c.strokes * 2) + (pen.used.size > c.colors)));
}
/* ---------- Elementary-level question types (used at the higher levels) ---------- */
const VOW = 'AEIOU'.split(''), CON = A26.filter(x => !VOW.includes(x)), N40 = Array.from({ length: 40 }, (_, i) => i + 1);
const RH = [['cat', 'hat'], ['dog', 'log'], ['sun', 'fun'], ['bee', 'tree'], ['star', 'car'], ['cake', 'lake'], ['ball', 'wall'], ['moon', 'spoon'], ['bed', 'red'], ['fish', 'dish']];
const PL = [['cat', 'cats'], ['box', 'boxes'], ['child', 'children'], ['mouse', 'mice'], ['foot', 'feet'], ['dog', 'dogs'], ['bus', 'buses'], ['tooth', 'teeth'], ['man', 'men'], ['book', 'books']];
const OP = [['hot', 'cold'], ['big', 'small'], ['up', 'down'], ['happy', 'sad'], ['fast', 'slow'], ['day', 'night'], ['open', 'close'], ['full', 'empty'], ['tall', 'short'], ['wet', 'dry'], ['old', 'new'], ['hard', 'soft']];
const SEN = [['The dog ___ loudly.', 'barks', 'bark', 'barking'], ['Two cats ___ sleeping.', 'are', 'is', 'am'], ['I ___ happy today.', 'am', 'is', 'are'], ['She ___ to school.', 'goes', 'go', 'going'], ['Yesterday I ___ a cake.', 'ate', 'eat', 'eating'], ['The sun ___ hot.', 'is', 'are', 'am'], ['We ___ in the park.', 'play', 'plays', 'playing'], ['He has ___ apple.', 'an', 'a', 'the'], ['There ___ three boys.', 'are', 'is', 'am'], ['A bird can ___.', 'fly', 'flies', 'flew']];
const SYN = [['big', 'large'], ['happy', 'glad'], ['small', 'tiny'], ['fast', 'quick'], ['smart', 'clever'], ['begin', 'start'], ['loud', 'noisy'], ['sleepy', 'tired']];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CK = ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'], CK2 = ['🕜', '🕝', '🕞', '🕟', '🕠', '🕡', '🕢', '🕣', '🕤', '🕥', '🕦', '🕧'], TM = [];
for (let h = 1; h <= 12; h++) TM.push([CK[h - 1], h + ':00'], [CK2[h - 1], h + ':30']);
const S3 = [['🎲', 'Cube'], ['🎁', 'Cube'], ['⚽', 'Sphere'], ['🏀', 'Sphere'], ['🍦', 'Cone'], ['🎉', 'Cone'], ['🥫', 'Cylinder'], ['🔋', 'Cylinder']];
const FC = [['cube', 'faces', 6], ['cube', 'corners', 8], ['cube', 'edges', 12], ['triangle', 'corners', 3], ['square', 'corners', 4], ['rectangle', 'sides', 4], ['hexagon', 'corners', 6], ['pentagon', 'corners', 5], ['triangle', 'sides', 3]];
const PR = [['4 equal sides', 'Square'], ['3 sides', 'Triangle'], ['no corners and no sides', 'Circle'], ['5 sides', 'Pentagon'], ['6 sides', 'Hexagon'], ['2 long and 2 short sides', 'Rectangle']];
const MK = [['Orange', 'Red', 'Yellow'], ['Green', 'Blue', 'Yellow'], ['Purple', 'Red', 'Blue']];
const SPL = [['Yellow', 'Yelow', 'Yelloe'], ['Purple', 'Purpel', 'Perple'], ['Orange', 'Orenge', 'Oringe'], ['Green', 'Gren', 'Grean'], ['Brown', 'Browm', 'Braun'], ['Black', 'Blak', 'Blcak'], ['White', 'Whyte', 'Wite']];
const AN = [['Bird', 'fly', 'Fish', 'swim'], ['Dog', 'bark', 'Cat', 'meow'], ['Day', 'sun', 'Night', 'moon'], ['Hand', 'glove', 'Foot', 'sock'], ['Eye', 'see', 'Ear', 'hear'], ['Bee', 'honey', 'Cow', 'milk']];
const RC = [
  ['Ana has a red kite. She flies it in the park with her dog Bantay.', [['What color is the kite?', 'Red', 'Blue', 'Green'], ['Where does Ana fly it?', 'In the park', 'At school', 'At the beach'], ['Who is Bantay?', 'Her dog', 'Her brother', 'Her cat']]],
  ['Mia wakes up at 6 o\'clock. She eats rice and egg. Then she walks to school.', [['What does Mia eat?', 'Rice and egg', 'Pizza', 'Cake'], ['How does Mia go to school?', 'She walks', 'She rides a bus', 'She flies'], ['What time does Mia wake up?', '6 o\'clock', '8 o\'clock', '10 o\'clock']]],
  ['Ben planted a seed. He gave it water every day. After one week, a green plant grew.', [['What did Ben plant?', 'A seed', 'A shoe', 'A fish'], ['What did Ben give the seed?', 'Water', 'Candy', 'Milk'], ['What grew after one week?', 'A green plant', 'A red car', 'A big dog']]],
  ['The rain stopped. A rainbow came out. The children clapped and smiled.', [['What came out after the rain?', 'A rainbow', 'The moon', 'A bird'], ['What did the children do?', 'Clapped and smiled', 'Slept', 'Cried']]],
  ['Lola is a small yellow duck. She loves to swim in the pond. Her friend Toto is a frog.', [['What kind of animal is Lola?', 'A duck', 'A cat', 'A pig'], ['Where does Lola swim?', 'In the pond', 'In the sky', 'In a box'], ['Who is Toto?', 'A frog', 'A bear', 'A fish']]],
  ['On Sunday, Dad cooked adobo. We ate together at home. It was yummy!', [['Who cooked?', 'Dad', 'Mom', 'Grandma'], ['What did Dad cook?', 'Adobo', 'Soup', 'Cake'], ['How was the food?', 'Yummy', 'Cold', 'Sour']]]
];
const par = ev => N40.filter(x => x % 2 == (ev ? 0 : 1));
GT.letters.push(
  n => { const t = Math.random() < .5, v = rnd(VOW), c = rp(CON, 3); return t ? { q: 'Which letter is a VOWEL?', vis: '🅰️', o: shuf([v, ...c]), a: v } : { q: 'Which letter is NOT a vowel?', vis: 'A E I O U', o: shuf([c[0], ...rp(VOW, 3)]), a: c[0] }; },
  n => { const [w, r] = rnd(RH); return { q: `Which word rhymes with “${w}”?`, vis: '🎵', o: opts(r, RH.map(x => x[1]), K(n)), a: r }; },
  n => { const [w, p] = rnd(PL); return { q: `One ${w}, two ❓`, vis: '2️⃣', o: opts(p, [p, w + 's', w + 'es', w + 'ies', w + 'en'], 4), a: p }; },
  n => { const [w, o] = rnd(OP); return { q: `What is the opposite of “${w}”?`, vis: '↔️', o: opts(o, OP.map(x => x[1]), K(n)), a: o }; },
  n => { const [w, e] = rnd(WORDS); return { q: 'Unscramble the word!', vis: `${e}  ${shuf([...w]).join(' ')}`, o: opts(w, WORDS.map(x => x[0]), K(n)), a: w }; },
  n => { const [s, a, b, c] = rnd(SEN); return { q: 'Pick the right word!', vis: s, o: shuf([a, b, c]), a }; }
);
GT.numbers.push(
  n => { const x = ri(11, 99), t = Math.random() < .5, a = t ? Math.floor(x / 10) : x % 10; return { q: `How many ${t ? 'tens' : 'ones'} are in ${x}?`, vis: '' + x, o: near(a, 5), a }; },
  n => { const ev = Math.random() < .5, l = shuf([rnd(par(ev)), ...rp(par(!ev), 3)]); return { q: `Which number is ${ev ? 'EVEN' : 'ODD'}?`, vis: '🔢', o: l, a: l.find(x => x % 2 == (ev ? 0 : 1)) }; },
  n => { const x = ri(10, 60), y = ri(10, 99 - x); return { q: 'Add!', vis: `${x} + ${y} = ❓`, o: near(x + y, 5), a: x + y }; },
  n => { const x = ri(30, 99), y = ri(10, x - 5); return { q: 'Subtract!', vis: `${x} − ${y} = ❓`, o: near(x - y, 5), a: x - y }; },
  n => { const a = rnd([2, 3, 4, 5, 10]), b = ri(2, 10); return { q: 'Multiply!', vis: `${a} × ${b} = ❓`, o: near(a * b, 5), a: a * b }; },
  n => { const k = ri(2, 5), e = ri(2, 6), [s, w] = rnd(NN); return { q: `Share ${k * e} ${w} equally among ${k} friends. How many each?`, vis: s.repeat(Math.min(k * e, 12)), o: near(e, 5), a: e }; },
  n => { const x = ri(10, 99), y = Math.random() < .15 ? x : ri(10, 99); return { q: 'Which sign goes in the box?', vis: `${x}  ❓  ${y}`, o: ['>', '<', '='], a: x > y ? '>' : x < y ? '<' : '=' }; },
  n => { const [e, a] = rnd(TM); return { q: 'What time is it?', vis: e, o: opts(a, TM.map(x => x[1]), 5), a }; },
  n => { const c = Array.from({ length: ri(2, 4) }, () => rnd([1, 5, 10, 20])), t = c.reduce((p, q) => p + q, 0); return { q: 'How much money is this?', vis: c.map(x => '🪙₱' + x).join(' + '), o: near(t, 5).map(x => '₱' + x), a: '₱' + t }; },
  n => { const [e, w] = rnd(NN), x = ri(8, 30), y = ri(2, 7), add = Math.random() < .5, nm = rnd(['Ana', 'Ben', 'Mia', 'Leo', 'Zoe']), a = add ? x + y : x - y; return { q: add ? `${nm} has ${x} ${w}. A friend gives ${y} more. How many now?` : `${nm} has ${x} ${w} and gives away ${y}. How many are left?`, vis: e, o: near(a, 5), a }; },
  n => { const h = ri(1, 15); return { q: `What is half of ${2 * h}?`, vis: '½', o: near(h, 5), a: h }; },
  n => { const x = ri(3, 20), y = ri(3, 20); return { q: 'Find the missing number!', vis: `${x} + ❓ = ${x + y}`, o: near(y, 5), a: y }; }
);
GT.shapes.push(
  n => { const [e, a] = rnd(S3); return { q: 'What 3D shape is this object?', vis: e, o: opts(a, ['Cube', 'Sphere', 'Cone', 'Cylinder'], 4), a }; },
  n => { const [s, w, a] = rnd(FC); return { q: `How many ${w} does a ${s} have?`, vis: '📐', o: near(a, 5), a }; },
  n => { const [p, a] = rnd(PR); return { q: `Which shape has ${p}?`, vis: '🔍', o: opts(a, PR.map(x => x[1]), 4), a }; },
  n => { const [A, B] = rp(PG, 2); return { q: `A ${A[0]} and a ${B[0]}. How many sides in all?`, vis: A[1] + ' ' + B[1], o: near(A[2] + B[2], 5), a: A[2] + B[2] }; }
);
GT.colors.push(
  n => { const p = ['Red', 'Blue', 'Yellow'], s = ['Green', 'Orange', 'Purple', 'Pink']; if (Math.random() < .5) { const a = rnd(p); return { q: 'Which is a PRIMARY color?', vis: '🎨', o: shuf([a, ...rp(s, 3)]), a }; } const a = rnd(s); return { q: 'Which is NOT a primary color?', vis: '🎨', o: shuf([a, ...p]), a }; },
  n => { const [r, a, b] = rnd(MK), f = Math.random() < .5, x = f ? b : a; return { q: `${r} is made from ${f ? a : b} and ❓`, vis: '🧪', o: opts(x, ['Red', 'Blue', 'Yellow', 'White', 'Black'], 4), a: x }; },
  n => { const w = ['Red', 'Orange', 'Yellow'], x = rnd([...w, 'Blue', 'Green', 'Purple']); return { q: `Is ${x} a WARM or COOL color?`, vis: '🌡️', o: ['Warm', 'Cool'], a: w.includes(x) ? 'Warm' : 'Cool' }; },
  n => { const [w, a, b] = rnd(SPL); return { q: 'Which word is spelled correctly?', vis: CL.find(x => x[0] == w)[1], o: shuf([w, a, b]), a: w }; },
  n => { const [c, d] = rp(CL.slice(0, 6), 2), x = ri(3, 7); let y; do y = ri(2, 7); while (y == x); return { q: 'Which color has MORE?', vis: shuf([...Array(x).fill(c[1]), ...Array(y).fill(d[1])]).join(' '), o: shuf([c[1], d[1]]), a: x > y ? c[1] : d[1] }; }
);
GT.puzzles.push(
  n => { const st = rnd([2, 3, 4, 5, 10]), s = ri(1, 20), d = Math.random() < .3 ? -st : st, b = d < 0 ? s + st * 4 : s; return { q: 'What number comes next?', vis: [0, 1, 2].map(i => b + d * i).join(' ') + ' ❓', o: near(b + d * 3, 5), a: b + d * 3 }; },
  n => { const s = rnd([1, 2, 3, 5]); return { q: 'Each number is double the last. What comes next?', vis: [s, s * 2, s * 4].join(' ') + ' ❓', o: near(s * 8, 5), a: s * 8 }; },
  n => { const [a, b, c, d] = rnd(AN); return { q: `${a} is to ${b} as ${c} is to ❓`, vis: '🧠', o: opts(d, AN.map(x => x[3]), 4), a: d }; },
  n => { const m = rp([5, 10, 15, 20, 25, 30, 35, 40], 3); let o; do o = ri(6, 44); while (o % 5 == 0); const l = shuf([...m, o]); return { q: 'Which number does NOT belong?', vis: l.join(' '), o: l, a: o }; },
  n => { const i = ri(0, 9); return { q: `If A = 1, B = 2, C = 3 … what number is ${A26[i + 3]}?`, vis: '🔤', o: near(i + 4, 5), a: i + 4 }; },
  n => { const [e] = rnd(NN), v = ri(2, 9), c = ri(2, 4); return { q: `Each ${e} is the same number. What is one ${e}?`, vis: Array(c).fill(e).join(' + ') + ` = ${v * c}`, o: near(v, 5), a: v }; },
  n => { if (Math.random() < .5) { const i = ri(0, 6), a = DAYS[(i + 1) % 7]; return { q: `What day comes after ${DAYS[i]}?`, vis: '📅', o: opts(a, DAYS, 4), a }; } const i = ri(0, 11), a = MON[(i + 1) % 12]; return { q: `Which month comes after ${MON[i]}?`, vis: '🗓️', o: opts(a, MON, 4), a }; }
);
GT.stories.push(
  n => { const [t, qs] = rnd(RC), [q, a, b, c] = rnd(qs); return { q, vis: t, o: shuf([a, b, c]), a, s: t + ' ' + q }; },
  n => { const [w, s] = rnd(SYN); return { q: `Which word means the same as “${w}”?`, vis: '💬', o: opts(s, SYN.map(x => x[1]), 4), a: s }; }
);
/* Lesson practice/quiz now use the same question engine (no more "What is apple?" loops) */
function quizHtml(pr) {
  const q = S.qs[S.qi], locked = S.ans && (S.ans.ok || !pr), tx = o => String(o).length > 2 && /[a-z]/i.test(o);
  return `<h2>${pr ? '✏️ Practice' : '🎯 Quiz'} ${S.qi + 1} / ${S.qs.length}</h2><div class="prompt">${q.q} <button class="btn small" onclick="say(S.qs[S.qi].s||S.qs[S.qi].q)">🔊</button></div><div class="vis center ${/[a-z]{3}/i.test(q.vis) ? 'tx' : ''}">${q.vis}</div>
  <div class="opts">${q.o.map((o, i) => { const cls = S.ans && i == S.ans.i ? (S.ans.ok ? 'right' : 'wrong') : (locked && o == q.a ? 'right' : ''); return `<button class="opt ${tx(o) ? 'txt' : ''} ${cls}" ${locked ? 'disabled' : ''} onclick="pick(${i})">${o}</button>`; }).join('')}</div>
  ${locked ? `<button class="btn big" onclick="qnext()">${S.qi == S.qs.length - 1 ? 'Finish ✅' : 'Next ➡'}</button>` : ''}`;
}
function pick(i) { const q = S.qs[S.qi], ok = q.o[i] == q.a; S.ans = { i, ok }; if (ok && S.step == 5) S.score++; flow(); ok ? cheer() : (S.step == 5 ? toast(`It was ${q.a}`, 'bad') : oops()); }

login(); api('logout');   // every page load starts logged out


/* ---------- Teacher: manage students (edit, delete, restore) and activity history ---------- */
const ago = d => { if (!d) return 'never'; const t = new Date(String(d).replace(' ', 'T')), m = Math.round((Date.now() - t) / 60000); return isNaN(m) ? String(d).slice(0, 16) : m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : m < 43200 ? Math.round(m / 1440) + ' days ago' : String(d).slice(0, 10); };
function tManage(rows) {
  const on = rows.filter(r => !r.deleted_at), off = rows.filter(r => r.deleted_at);
  const edit = EDS ? (() => { const r = rows.find(x => x.id == EDS); if (!r) return ''; return `<div class="gform"><b>✏️ Edit ${esc(r.name)}</b><input id="se_n" maxlength="12" value="${esc(r.name)}" placeholder="Username (3–12 letters)">
    <label class="tl">Picture</label><div class="row" id="se_av">${[...new Set([r.avatar, ...AV])].map(a => `<button type="button" class="av sm ${a == r.avatar ? 'on' : ''}" onclick="seAv(this)">${a}</button>`).join('')}</div>
    <input id="se_p" type="password" maxlength="40" placeholder="New password (leave empty to keep the old one)">
    <div class="row"><button class="btn big go" onclick="stSave(${r.id})">💾 Save</button><button class="btn ghost" onclick="EDS=null;tdash('manage')">Cancel</button></div><div id="semsg" class="msg"></div></div>`; })() : '';
  return `${edit}<h3>👥 Students (${on.length})</h3>${on.length ? `<div style="overflow-x:auto"><table><tr><th>Student</th><th>Joined</th><th>Last active</th><th>⭐</th><th>Levels</th><th>Actions</th></tr>${on.map(r => `<tr><td>${esc(r.avatar)} ${esc(r.name)}</td><td>${esc(String(r.created_at).slice(0, 10))}</td><td>${ago(r.last_active)}</td><td>${r.stars}</td><td>${r.levels}</td>
  <td><button class="btn small" onclick="EDS=${r.id};tdash('manage')">✏️ Edit</button> <button class="btn small" onclick="HSEL=${r.id};tdash('history')">🕒 History</button> <button class="btn small" onclick="stDel(${r.id})">🗑 Delete</button></td></tr>`).join('')}</table></div>` : '<p>No students yet.</p>'}
  <h3>🗑 Deleted students (${off.length})</h3><p class="center">Their stars, stickers and history are kept, so you can restore them any time.</p>${off.length ? `<div style="overflow-x:auto"><table><tr><th>Student</th><th>Deleted</th><th>⭐</th><th>Levels</th><th></th></tr>${off.map(r => `<tr><td>${esc(r.avatar)} ${esc(r.name)}</td><td>${ago(r.deleted_at)}</td><td>${r.stars}</td><td>${r.levels}</td>
  <td><button class="btn small go" onclick="stRestore(${r.id})">♻️ Restore</button> <button class="btn small" onclick="stPurge(${r.id})">❌ Delete forever</button></td></tr>`).join('')}</table></div>` : '<p class="center">Nothing here.</p>'}`;
}
function seAv(b) { document.querySelectorAll('#se_av .av').forEach(x => x.classList.toggle('on', x == b)); }
async function stSave(id) {
  const av = document.querySelector('#se_av .av.on'), r = await api('student_update', { id, name: $('#se_n').value, avatar: av ? av.textContent : '🙂', password: $('#se_p').value });
  if (r && r.ok) { EDS = null; toast('💾 Student updated', 'good'); tdash('manage'); } else $('#semsg').textContent = r ? r.error : 'Server not reachable';
}
async function stDel(id) { const r = SM.find(x => x.id == id); if (confirm(`Delete ${r.name}? They can no longer log in, but you can restore them from the Deleted list.`)) { await api('student_delete', { id }); toast('🗑 Moved to Deleted students'); tdash('manage'); } }
async function stRestore(id) { await api('student_restore', { id }); toast('♻️ Student restored', 'good'); tdash('manage'); }
async function stPurge(id) { const r = SM.find(x => x.id == id); if (confirm(`Delete ${r.name} FOREVER with all stars and history? This cannot be undone.`)) { await api('student_purge', { id }); tdash('manage'); } }
function evText(r) {
  const g = r.activity ? meta(r.activity) : null, where = g ? `${g.i} ${esc(g.n)} · Level ${r.level}` : '', st = r.stars ? ' · ' + '⭐'.repeat(Math.min(3, r.stars)) : '';
  return ({ joined: '👋 Joined LittleSteps', login: '🔑 Logged in', first: `🎉 Finished ${where} for the first time${st}`, better: `📈 Improved ${where}${st}`, again: `🔁 Played ${where} again${st}`,
    certificate: `🏅 Received the certificate “${esc(r.detail)}”`, edited: `✏️ Teacher edited the record (${esc(r.detail)})`, deleted: '🗑 Record deleted by the teacher', restored: '♻️ Record restored by the teacher' })[r.event] || esc(r.event);
}
function tHistory(rows) {
  const names = SM.filter(r => !r.deleted_at);
  return `<h3>🕒 Recent activity</h3><div class="row"><select id="hs" onchange="HSEL=+this.value;tdash('history')"><option value="0">All students</option>${SM.map(r => `<option value="${r.id}" ${r.id == HSEL ? 'selected' : ''}>${esc(r.name)}${r.deleted_at ? ' (deleted)' : ''}</option>`).join('')}</select></div>
  ${rows.length ? `<div style="overflow-x:auto"><table><tr><th>When</th>${HSEL ? '' : '<th>Student</th>'}<th>What happened</th></tr>${rows.map(r => `<tr><td title="${esc(r.created_at)}">${ago(r.created_at)}<br><small>${esc(String(r.created_at).slice(0, 16))}</small></td>${HSEL ? '' : `<td>${esc(r.avatar)} ${esc(r.name)}${r.deleted_at ? ' 🗑' : ''}</td>`}<td>${evText(r)}</td></tr>`).join('')}</table></div>` : '<p class="center">No activity yet. It appears here when students play.</p>'}<p class="center"><small>Shows the latest 150 events.</small></p>`;
}