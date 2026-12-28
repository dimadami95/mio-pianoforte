{
const $ = i => document.getElementById(i), INK = '#211a30', COL = { r: '#e0286a', l: '#1273cf' }, LIGHT = { r: '#ff9dc0', l: '#8cc6ff' };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- progressi: sul telefono, e sull'account quando c'è ---------- */
const S = { stars: {}, names: true, hand: true, voice: true, speed: 1, last: null, mic: true, guide: true, name: '' };
try { Object.assign(S, JSON.parse(localStorage.getItem('mio-pianoforte') || '{}')); } catch (e) {}
// Canzoni importate da file MIDI
const addSong = x => { x = validSong(x); if (x && !SONGS.some(y => y.id === x.id)) SONGS.push(x); return x; };
S.mine = Array.isArray(S.mine) ? S.mine : []; S.gone = S.gone || []; if (!S.slow) { S.speed = .5; S.slow = 1; } S.mine.forEach(addSong);
// Database interno (IndexedDB): resta sul dispositivo, nessun server.
let base = null;
const store = m => base.transaction('dati', m).objectStore('dati');
function save() { const t = JSON.stringify(S); try { localStorage.setItem('mio-pianoforte', t); } catch (e) {} if (base) try { store('readwrite').put(t, 'tutto'); } catch (e) {} }
try {
  const o = indexedDB.open('mio-pianoforte', 1);
  o.onupgradeneeded = () => o.result.createObjectStore('dati');
  o.onsuccess = () => {
    base = o.result; const q = store('readonly').get('tutto');
    q.onsuccess = () => {
      try {
        const v = q.result ? JSON.parse(q.result) : null, fresh = !localStorage.getItem('mio-pianoforte');
        if (v) {
          if (fresh) for (const k of ['names', 'hand', 'voice', 'speed', 'mic', 'guide', 'name']) if (k in v && (k !== 'speed' || v.slow)) S[k] = v[k];
          for (const k in v.stars) S.stars[k] = Math.max(S.stars[k] || 0, +v.stars[k] || 0);
          S.gone = [...new Set([...S.gone, ...(v.gone || [])])];
          for (const x of v.mine || []) if (!S.gone.includes(x.id) && !S.mine.some(y => y.id === x.id)) { const y = addSong(x); if (y) S.mine.push(y); }
        }
      } catch (e) {}
      save(); if ($('play').hidden && !midi) show();
    };
  };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
} catch (e) {}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const star = (n, id) => '<span class="stars" aria-label="' + n + ' stelle su 3">' + [1, 2, 3].map(i => `<svg class="star ${i <= n ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.800 9.200l7.100-.9z"/></svg>`).join('') + '</span>';
const cat = `<svg class="cat" viewBox="0 0 140 150" aria-hidden="true"><path class="tail" d="M108 122c26 4 26-22 18-34" fill="none" stroke="#e98a3e" stroke-width="11" stroke-linecap="round"/><path d="M34 150c-6-34 10-58 36-58s44 24 38 58z" fill="#ffb469"/><path d="M36 128l12 3M35 140l12 2M106 128l-12 3M107 140l-12 2" stroke="#e98a3e" stroke-width="5" stroke-linecap="round"/><path d="M55 150c-3-22 3-36 15-36s18 14 15 36z" fill="#fff4e6"/><path d="M28 60L25 16l27 18h36l27-18-3 44c2 24-16 40-42 40S26 84 28 60z" fill="#ffb469"/><path d="M32 28l2 16 11-7zM108 28l-2 16-11-7z" fill="#f2789f"/><path d="M70 35v11M59 36l2 8M81 36l-2 8M29 60l8 2M111 60l-8 2" stroke="#e98a3e" stroke-width="5" stroke-linecap="round"/><ellipse cx="70" cy="82" rx="19" ry="12" fill="#fff4e6"/><ellipse cx="51" cy="61" rx="11" ry="12" fill="#fff"/><ellipse cx="89" cy="61" rx="11" ry="12" fill="#fff"/><circle cx="53" cy="63" r="6.500" fill="#211a30"/><circle cx="87" cy="63" r="6.500" fill="#211a30"/><circle cx="55" cy="60" r="2" fill="#fff"/><circle cx="89" cy="60" r="2" fill="#fff"/><g class="lids" fill="#ffb469"><rect x="39" y="48" width="24" height="26"/><rect x="77" y="48" width="24" height="26"/></g><path d="M65 76h10l-5 6z" fill="#e0286a"/><path d="M70 82c-1 6-9 6-11 2M70 82c1 6 9 6 11 2M30 76l-20-4M30 83l-20 4M110 76l20-4M110 83l20 4" fill="none" stroke="#211a30" stroke-width="2.500" stroke-linecap="round"/><path d="M42 98c18 9 38 9 56 0l2 11c-20 9-40 9-60 0z" fill="#fff" stroke="#211a30" stroke-width="2"/><path d="M52 102v8M62 104v9M78 104v9M88 102v8" stroke="#211a30" stroke-width="4"/></svg>`;
const BACK = '<button class="back" id="back" aria-label="Indietro"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>';

/* ---------- suono ---------- */
let mic = null; // microfono, vedi sotto
let ac, out, vol; const bufs = {}, live = new Map();
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
function audio() {
  if (!ac) {
    session(S.mic ? 'play-and-record' : 'playback'); const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); out = ac.createDynamicsCompressor(); vol = ac.createGain(); vol.gain.value = 1.1; out.connect(vol); vol.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  if (mic && mic.ac.state !== 'running') mic.ac.resume().catch(() => {});
}
addEventListener('pointerdown', audio, true); addEventListener('pointerup', audio, true);
function note(m, vol = .8, dur = 0) {
  if (!ac) return;
  if (!bufs[m]) { const w = pianoWave(m, 32000); bufs[m] = ac.createBuffer(1, w.length, 32000); bufs[m].copyToChannel(w, 0); }
  off(m); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[m]; g.gain.value = vol; s.connect(g); g.connect(out); s.start();
  const v = { s, g }; live.set(m, v); if (dur) setTimeout(() => live.get(m) === v && off(m), dur * 1000);
}
// Note suonate dal telefono: il microfono deve sapere quali sono, per non scambiarle per la pianola.
const mine = new Map(); let mineAt = -9999;
function auto(m, v, d) { note(m, v, d); mineAt = performance.now(); mine.set(m, mineAt + d * 1000 + 350); }
function off(m) { const v = live.get(m); if (!v) return; live.delete(m); v.g.gain.setTargetAtTime(0, ac.currentTime, .07); v.s.stop(ac.currentTime + .5); }
function click(hi) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = hi ? 2600 : 2000; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .06); }
let talking = false, talkN = 0;
function speak(txt, then) {
  const n = ++talkN; let fired = false; const end = () => { if (n === talkN && !fired) { fired = true; talking = false; then && then(); } };
  try { speechSynthesis.cancel(); } catch (e) {}
  if (!S.voice || !window.speechSynthesis) return void setTimeout(end, 500);
  const u = new SpeechSynthesisUtterance(txt); u.lang = 'it-IT'; u.rate = .95; const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('it')); if (v) u.voice = v;
  let on = false; u.onstart = () => { if (n === talkN) on = talking = true; }; u.onend = u.onerror = end; speechSynthesis.speak(u);
  setTimeout(() => { if (!on) end(); }, 1500); setTimeout(end, 2500 + txt.length * 90);
}
const hush = () => { talkN++; talking = false; try { speechSynthesis.cancel(); } catch (e) {} };

/* ---------- schermate ---------- */
// Il nome resta sul dispositivo
const cleanName = t => String(t || '').replace(/[^\p{L}\p{N} '’-]/gu, '').replace(/'/g, '’').trim().slice(0, 20);
let tab = 'path', song = null;
const stageKey = i => 't' + i, got = (id, i) => S.stars[id + '/' + i] || 0;
const songSteps = s => {
  const o = [], seen = {};
  const base = { bpm: s.bpm, m: s.m, grid: s.grid }, has = x => /[A-G]/.test(x);
  s.p.forEach((p, i) => {
    if (seen[p.r + p.l]) return; seen[p.r + p.l] = 1; const from = o.length, nm = 'Pezzetto ' + (i + 1), say = i ? 'Avanti con un altro pezzetto.' : s.tip;
    o.push({ ...base, k: 'learn', h: 'r', nm: nm + ', mano destra', r: p.r, l: p.l, say }, { ...base, k: 'learn', h: 'l', nm: nm + ', mano sinistra', r: p.r, l: p.l, say: 'Lo stesso pezzetto, ora la sinistra.' }, { ...base, k: 'learn', h: 'b', nm: nm + ', due mani', r: p.r, l: p.l, say: 'Insieme, lentamente. Ti aspetto io.' });
    if (!has(p.l)) o.length = from + 1;
  });
  const r = s.p.map(p => p.r).join(' '), l = s.p.map(p => p.l).join(' ');
  o.push({ ...base, k: 'learn', h: 'r', nm: 'Tutta, mano destra', r, l, say: 'Tutta la canzone con la destra.' }, { ...base, k: 'learn', h: 'b', nm: 'Tutta, due mani', r, l, say: 'Tutta la canzone, con due mani!' }, { ...base, k: 'tempo', h: 'r', nm: 'Concerto, mano destra', r, l, say: 'Suona sulla tua pianola insieme alla canzone. Tu fai la destra.' }, { ...base, k: 'tempo', h: 'b', nm: 'Gran concerto a due mani', r, l, say: 'Il gran concerto. Respira e parti dopo i colpi.' });
  return o;
};
const doneOf = (id, n) => { let d = 0; for (let i = 0; i < n; i++) if (got(id, i)) d++; return d; };
const firstOpen = (id, n) => { for (let i = 0; i < n; i++) if (!got(id, i)) return i; return 0; };
function show() {
  const H = $('home'); $('nav').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === tab)); const y = H.scrollTop;
  if (song) { songView(H); return; }
  if (tab === 'path') {
    const total = Object.values(S.stars).reduce((a, b) => a + b, 0), nx = STAGES.findIndex((s, i) => doneOf(stageKey(i), s.c.length) < s.c.length), n = nx < 0 ? 7 : nx, st = STAGES[n];
    const at = [1, 2, 4, 5, 6];
    H.innerHTML = `<div class="in"><div class="hero"><div>${cleanName(S.name) ? `<h1>Ciao ${cleanName(S.name)}!</h1>` : '<h1>Ciao! Come ti chiami?</h1><form class="form" id="nf" style="margin:0;width:100%"><input id="nome" maxlength="20" aria-label="Il tuo nome" autocomplete="off" placeholder="Il tuo nome"><button class="cta alt">Salva il nome</button></form>'}<p>${total ? 'Hai già ' + total + ' stelle.' : 'Sono Biscroma. Suoniamo?'}</p><button class="cta" id="cont">${doneOf(stageKey(n), st.c.length) ? 'Continua' : 'Inizia'}: ${st.n}</button></div>${cat}</div>
<div class="piano">${STAGES.map((s, i) => { const d = doneOf(stageKey(i), s.c.length); return `<button class="wk ${i === n ? 'next' : ''}" data-stage="${i}"><span style="flex:1"><b class="f">${s.n}${i === 7 ? ' alto' : ''}</b><small>${s.t}</small><span class="bar" style="display:block" role="img" aria-label="${d} di ${s.c.length}"><i style="width:${d / s.c.length * 100}%"></i></span></span></button>`; }).join('')}
${GAMES.map((g, i) => `<button class="bk" data-game="${g.id}" style="top:${at[i] * 103 - 32.5}px"><b>${g.t}</b><small>${g.d}</small></button>`).join('')}</div></div>`;
    $('cont').onclick = () => openStage(n);
    if ($('nf')) $('nf').onsubmit = e => { e.preventDefault(); S.name = cleanName($('nome').value); if (S.name) { save(); show(); } };
    H.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => openStage(+b.dataset.stage));
    H.querySelectorAll('[data-game]').forEach(b => b.onclick = () => { const g = GAMES.find(x => x.id === b.dataset.game); run({ id: g.id, t: g.t, cards: gameCards(g.id), game: 1 }, 0); });
  } else if (tab === 'songs') {
    H.innerHTML = `<div class="in wide"><h1>Canzoni</h1><div class="pop"><div><h2>La tua canzone preferita</h2><p>Scegli il file MIDI di una canzone di oggi: l’app la divide in pezzetti e ti insegna le due mani.</p></div><button class="cta" id="imp">Aggiungi canzone</button></div>${['', 'Per cominciare', 'Un passo in più', 'Da grande pianista', 'Pop: accordi e brani originali', 'Le mie canzoni'].map((n, lv) => ({ n, lv })).sort((a, b) => (a.lv === 5 ? .5 : a.lv === 4 ? .7 : a.lv) - (b.lv === 5 ? .5 : b.lv === 4 ? .7 : b.lv)).map(({ n, lv }) => !lv || !SONGS.some(s => s.lv === lv) ? '' : `<h2 style="margin-top:14px">${n}</h2><div class="songs">${SONGS.filter(s => s.lv === lv).map(s => { const c = songSteps(s).length, d = doneOf(s.id, c); return `<button class="row" data-song="${s.id}"><span><b class="f">${s.t}</b><small>${s.by}</small></span><small>${d ? d + ' di ' + c : ''}</small></button>`; }).join('')}</div>`).join('')}</div>`;
    $('imp').onclick = () => { midi = null; importView(H); };
    H.querySelectorAll('[data-song]').forEach(b => b.onclick = () => { song = b.dataset.song; H.scrollTop = 0; show(); });
  } else {
    const o = [['voice', 'Voce', 'Biscroma legge le istruzioni'], ['names', 'Nomi delle note', 'Do, Re, Mi sui tasti e sulle note'], ['hand', 'Mano animata', 'Fa vedere quale dito usare'], ['guide', 'Canzone intera in “A tempo”', 'Il telefono suona anche la sua parte. Se la spegni, suona solo l’altra mano e il microfono dà le stelle'], ['mic', 'Microfono automatico', 'Si accende da solo quando apri una lezione']];
    H.innerHTML = `<div class="in"><h1>Opzioni</h1><div class="songs">${o.map(([k, a, b]) => `<button class="opt" role="switch" aria-checked="${S[k]}" data-k="${k}"><span><b class="f">${a}</b><small>${b}</small></span><i class="sw"></i></button>`).join('')}</div>
${S.name ? '<button class="cta alt" id="cn" style="margin-bottom:22px">Cambia nome</button>' : ''}<h2>Con la pianola</h2><div class="txt"><p>Appoggia il telefono sul leggio, girato in orizzontale. In “Impara” l’app sente la pianola col microfono, ti aspetta e suona l’altra mano insieme a te.</p><p>In “A tempo” il telefono suona tutta la canzone e tu la suoni sopra. Funziona anche senza microfono.</p><p>Tieni la pianola un po’ più forte del telefono.</p><p>Con due mani insieme il microfono può sbagliare. Se si blocca, tocca il tasto giusto sullo schermo.</p><p>Il microfono serve solo a riconoscere le note, sul momento. Niente viene registrato o inviato.</p></div>
<h2>Come esercitarsi</h2><div class="txt"><p>Dieci minuti al giorno valgono più di un’ora la domenica. Prima una mano, poi l’altra, poi insieme. Se ti sbagli sempre nello stesso punto, abbassa la velocità: 50, 35 o 25%.</p></div>
<h2>Colori</h2><div class="txt"><p><b style="color:#8a0836">Rosso: mano destra.</b> <b style="color:#083f78">Blu: mano sinistra.</b> I numeri da 1 a 5 sono le dita, dal pollice al mignolo.</p></div><h2>Dati</h2><div class="txt"><p>Stelle e canzoni aggiunte restano solo su questo dispositivo. L’app non usa intelligenza artificiale e, dopo la prima apertura, funziona anche senza internet.</p></div></div>`;
    if ($('cn')) $('cn').onclick = () => { S.name = ''; save(); tab = 'path'; show(); };
    H.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { S[b.dataset.k] = !S[b.dataset.k]; save(); show(); });
  }
  H.scrollTop = y;
}
const openStage = i => { const s = STAGES[i]; run({ id: stageKey(i), t: s.n + ', ' + s.t.toLowerCase(), cards: s.c, stage: i }, firstOpen(stageKey(i), s.c.length)); };
/* ---------- importazione MIDI ---------- */
let midi = null;
function importView(H, err) {
  H.scrollTop = 0; const M = midi, opt = (sel, x, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${x.name} (${x.n.length} note)</option>`;
  H.innerHTML = `<div class="in"><div class="top">${BACK}<h1 style="font-size:30px">Aggiungi canzone</h1></div>
${err ? '<p class="err" role="alert"></p>' : ''}<label class="cta ${M ? 'alt' : ''}">${M ? 'Scegli un altro file' : 'Scegli il file MIDI'}<input id="file" type="file" class="vh"></label>
${M ? `<div class="form"><label>Titolo<input id="mt" maxlength="40"></label><label>Melodia, mano destra<select id="mr">${M.tracks.map((x, i) => opt(M.mel, x, i)).join('')}</select></label><label>Mano sinistra<select id="ml"><option value="-1">Basso automatico, facile</option>${M.tracks.map((x, i) => opt(-9, x, i)).join('')}</select></label><label>Difficoltà<select id="md"><option value="1">Facile: ritmo semplice, più tasti bianchi</option><option value="0">Fedele: tonalità e ritmo originali</option></select></label><button class="cta" id="mk">Crea la canzone</button></div>` : ''}
<div class="txt" style="margin-top:18px"><h2>Cos’è un file MIDI</h2><p>È uno spartito per computer: finisce con .mid. Si compra dai negozi di basi musicali, oppure lo salvano programmi come MuseScore e GarageBand per Mac con un convertitore. Un MP3 o un link di YouTube non vanno bene.</p><p>Salvalo in File sull’iPhone o iPad, poi sceglilo da qui. L’app tiene una nota per mano e le prime 48 battute. Le dita sono un suggerimento calcolato: se sono scomode, cambiale.</p></div></div>`;
  if (err) H.querySelector('.err').textContent = err; if (M) $('mt').value = M.title;
  $('back').onclick = () => { midi = null; show(); };
  $('file').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { if (f.size > 3e6) throw Error('è troppo grande'); const x = readMidi(await f.arrayBuffer()); x.title = f.name.replace(/\.[^.]*$/, '').replace(/[_-]+/g, ' '); x.mel = guessMelody(x.tracks); midi = x; importView(H); } catch (er) { midi = null; importView(H, 'Non riesco a leggere questo file: serve un file .mid valido.'); } };
  if (M) $('mk').onclick = () => { let x = null; try { x = validSong(songFromMidi(M, +$('mr').value, +$('ml').value, $('md').value === '1', $('mt').value)); } catch (er) {} if (!x) return importView(H, 'Da questa traccia non riesco a creare la canzone. Prova un’altra melodia.'); addSong(x); S.mine.push(x); save(); midi = null; song = x.id; H.scrollTop = 0; show(); };
}
function songView(H) {
  const s = SONGS.find(x => x.id === song), st = songSteps(s), n = firstOpen(s.id, st.length), all = { id: s.id, t: s.t, cards: st };
  H.innerHTML = `<div class="in"><div class="top">${BACK}<div><h1 style="font-size:30px">${s.t}</h1><p>${s.by}</p></div></div><p style="margin-bottom:14px">${s.tip}</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="cta" id="cont">${doneOf(s.id, st.length) ? 'Continua' : 'Impara passo passo'}</button><button class="cta alt" id="hear">Ascolta tutta</button></div>
<div class="songs" style="margin-top:16px">${st.map((c, i) => `<button class="row ${i === n ? 'next' : ''}" data-i="${i}"><i class="dot ${c.h}" style="font-style:normal">${i + 1}</i><span>${c.nm}</span>${star(got(s.id, i))}</button>`).join('')}</div>${s.lv === 5 ? '<button class="cta alt" id="del">Togli questa canzone</button>' : ''}</div>`;
  if (s.lv === 5) $('del').onclick = e => { if (e.target.dataset.ok) { S.mine = S.mine.filter(x => x.id !== s.id); S.gone.push(s.id); SONGS.splice(SONGS.indexOf(s), 1); song = null; save(); show(); } else { e.target.dataset.ok = 1; e.target.textContent = 'Sicuro? Tocca ancora per toglierla'; } };
  $('back').onclick = () => { song = null; H.scrollTop = 0; show(); };
  $('cont').onclick = () => run(all, n);
  $('hear').onclick = () => run({ id: null, t: s.t, cards: [{ ...st[st.length - 1], k: 'listen', say: 'Ascolta e guarda le mani.' }] }, 0);
  H.querySelectorAll('[data-i]').forEach(b => b.onclick = () => run(all, +b.dataset.i));
}
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.tab; song = null; $('home').scrollTop = 0; show(); } };

/* ---------- lezione ---------- */
let L = null, ci = 0, G = null, lock = null;
async function awake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} }
function run(list, i) { L = list; ci = i; $('play').hidden = false; $('done').hidden = true; awake(); card(); }
function quit() { hush(); G && stopAll(); G = null; micOff(); try { lock && lock.release(); } catch (e) {} lock = null; $('play').hidden = true; show(); }
$('quit').onclick = quit;
function stopAll() { (G.timers || []).forEach(clearTimeout); for (const m of [...live.keys()]) off(m); }
function card() {
  const c = L.cards[ci]; $('done').hidden = true; $('ptitle').textContent = L.t; $('dots').firstChild.style.width = (ci + 1) / L.cards.length * 100 + '%';
  $('say').innerHTML = cat + '<span></span>'; $('say').lastChild.textContent = c.say;
  start(c.k); if (S.mic && !mic && !noMic && c.k !== 'info' && c.k !== 'listen') micOn(0); const g = G; speak(c.say, () => { if (G === g) g.hold = false, g.ask === 'ear' && replay(); });
}
function start(mode) {
  const c = L.cards[ci]; if (G) stopAll();
  const R = parse(c.r, 'r'), Lh = parse(c.l, 'l'), h = c.h || (R.notes.length && Lh.notes.length ? 'b' : R.notes.length ? 'r' : 'l');
  const all = [...R.notes, ...Lh.notes].map(n => ({ ...n })).sort((a, b) => a.t - b.t || a.m - b.m), mine = n => h === 'b' || n.h === h;
  const ev = []; for (const n of all) if (mine(n)) { const e = ev[ev.length - 1]; e && e.t === n.t ? e.n.push(n) : ev.push({ t: n.t, n: [n] }); }
  const both = h === 'b', vis = all.filter(n => mine(n) || (mode !== 'learn' && c.h));
  let lo, hi; if (c.range) [lo, hi] = c.range.map(midi); else { lo = Math.min(...vis.map(n => n.m)); hi = Math.max(...vis.map(n => n.m)); }
  while (blk(lo)) lo--; while (blk(hi)) hi++;
  if (!c.range) { const min = clamp(Math.floor(innerWidth / 85) - 1, 7, 14); while (wi(hi) - wi(lo) < min) { hi = up(hi, 1); if (wi(hi) - wi(lo) < min) lo = up(lo, -1); } }
  const ask = mode === 'listen' || mode === 'info' ? null : c.ask;
  G = { c, mode, h, ev, vis, all, lo, hi, ask, bars: c.grid ? Array.from({ length: Math.round(Math.max(R.len, Lh.len) / c.m) }, (_, i) => (i + 1) * c.m) : R.bars.length ? R.bars : Lh.bars, len: Math.max(R.len, Lh.len), idx: 0, now: mode === 'learn' ? -1 : mode === 'tempo' ? -(c.m || 4) : -.6, wrong: 0, clean: 0, evWrong: 0, hold: mode !== 'learn', loops: 0, played: new Set(), timers: [], down: new Map(), fx: [], hands: {}, beat: -99, bpm: c.h ? c.bpm || 84 : (c.bpm || 84) * 1.4, // le lezioni sono già scritte lente
    lastOn: 0 };
  if (mode === 'learn') G.hold = false;
  $('seg').hidden = c.k === 'info' || !!c.ask || !!L.game || L.id === null;
  $('seg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  $('spd').hidden = !!c.ask; $('spd').textContent = Math.round(S.speed * 100) + '%';
  $('go').textContent = c.ask === 'ear' ? 'Riascolta' : L.id === null ? 'Ripeti' : c.k === 'info' ? 'Ho capito' : 'Salta'; $('go').style.marginLeft = c.k === 'info' || c.ask || L.game || L.id === null ? 'auto' : '';
}
$('seg').onclick = e => { const b = e.target.closest('button'); if (b) { hush(); start(b.dataset.m); G.hold = false; } };
$('spd').onclick = () => { const v = [1, .75, .5, .35, .25]; S.speed = v[(v.indexOf(S.speed) + 1) % v.length]; $('spd').textContent = Math.round(S.speed * 100) + '%'; save(); };
$('voice').onclick = () => { const v = S.voice; S.voice = true; speak(L.cards[ci].say); S.voice = v; };
$('go').onclick = () => {
  if (G.ask === 'ear') return replay(); if (L.id === null) { start('listen'); G.hold = false; return; }
  if (G.c.k === 'info') { S.stars[L.id + '/' + ci] = 3; save(); }
  next();
};
function next() { hush(); if (ci + 1 < L.cards.length) { ci++; card(); } else ending(); }
function replay() { G.timers.forEach(clearTimeout); G.timers = G.ev.map((e, i) => setTimeout(() => { e.n.forEach(n => note(n.m, .8, .6)); }, i * 620)); G.mute = performance.now() + G.ev.length * 620 + 400; }
function result(score) {
  const n = score >= .9 ? 3 : score >= .65 ? 2 : 1, k = L.id + '/' + ci; if (L.id) { S.stars[k] = Math.max(S.stars[k] || 0, n); save(); }
  const msg = n === 3 ? pick(['Perfetta!', 'Bravissima!', 'Che concerto!']) : n === 2 ? pick(['Molto bene!', 'Ci sei quasi!']) : pick(['Buon inizio!', 'Riproviamo piano piano.']);
  $('done').innerHTML = cat + star(n) + `<h1>${msg}</h1>${n < 3 ? '<p>Rifalla più lenta: le stelle arrivano da sole.</p>' : ''}<div class="g"><button class="cta alt" id="again">Ancora</button><button class="cta" id="fwd">Avanti</button></div>`;
  $('done').hidden = false; [60, 64, 67, 72].slice(0, n + 1).forEach((m, i) => setTimeout(() => note(m + 12, .4, .5), i * 110));
  $('again').onclick = () => { if (L.game) L.cards = gameCards(L.id); if (ci >= L.cards.length) ci = 0; const md = G.mode; $('done').hidden = true; start(md); G.hold = false; if (G.ask === 'ear') replay(); };
  $('fwd').onclick = next; if (S.voice) speak(msg);
}
function selfRate() { // il telefono suonava la stessa melodia: le stelle le decide lei
  $('done').innerHTML = cat + '<h1>Com’è andata?</h1><p>Dillo tu: sei riuscita a stare dietro alla canzone?</p><div class="g"><button class="cta alt" data-v=".3">Da rifare</button><button class="cta alt" data-v=".7">Quasi</button><button class="cta" data-v="1">Bene!</button></div>';
  $('done').hidden = false; $('done').querySelectorAll('[data-v]').forEach(b => b.onclick = () => result(+b.dataset.v));
}
function ending() {
  const s = L.stage != null && SONGS.find(x => x.id === STAGES[L.stage].song);
  $('done').innerHTML = cat + `<h1>${s ? 'Tappa finita!' : L.game ? 'Gioco finito!' : 'Canzone imparata!'}</h1>${s ? `<p>Ora sei pronta per una canzone vera.</p><div class="g"><button class="cta alt" id="hm">Percorso</button><button class="cta" id="sg">${s.t}</button></div>` : `<div class="g"><button class="cta alt" id="hm">Esci</button>${L.game ? '<button class="cta" id="re">Gioca ancora</button>' : ''}</div>`}`;
  $('done').hidden = false; if (G) stopAll(); G = null;
  $('hm').onclick = quit; if (s) $('sg').onclick = () => { tab = 'songs'; song = s.id; quit(); $('home').scrollTop = 0; }; if (L.game) $('re').onclick = () => { L.cards = gameCards(L.id); ci = 0; card(); };
}

/* ---------- giudizio ---------- */
const guided = () => G.mode === 'tempo' && S.guide && !G.c.any;
const spb = () => 60 / (G.bpm * S.speed);
function hit(n) { n.ok = true; const k = keyRect(n.m); if (k) G.fx.push({ x: k.x + k.w / 2, t0: performance.now(), h: n.h }); $('say').classList.remove('hop'); void $('say').offsetWidth; $('say').classList.add('hop'); }
function judge(m, soft) {
  if (!G || !$('done').hidden || G.over) return;
  if (G.mode === 'learn') {
    const e = G.ev[G.idx]; if (!e) return;
    const n = e.n.find(n => !n.ok && (G.c.pc ? (n.m - m) % 12 === 0 : n.m === m));
    if (n) {
      hit(n); if (e.n.every(x => x.ok)) { if (!G.evWrong) G.clean++; G.evWrong = 0; G.idx++; G.lastDone = performance.now(); if (G.idx >= G.ev.length) { G.over = 1; const g = G; G.timers.push(setTimeout(() => G === g && result(g.clean / g.ev.length), 900)); } }
    } else if (!e.n.some(x => x.m === m) && !soft) { G.evWrong++; G.shake = performance.now(); }
  } else if (G.mode === 'tempo') {
    const w = .28 / spb(), at = G.now - (soft ? .1 / spb() : 0); let b = null, bd = w;
    for (const e of G.ev) for (const n of e.n) if (!n.ok && (G.c.any || n.m === m) && Math.abs(n.t - at) < bd) { b = n; bd = Math.abs(n.t - at); }
    if (b) hit(b); else if (!soft && G.now > -.3) G.wrong++;
  }
}

/* ---------- microfono ---------- */
const micSay = t => { $('micmsg').textContent = t; $('micmsg').hidden = false; clearTimeout(micSay.t); micSay.t = setTimeout(() => $('micmsg').hidden = true, 6000); };
function micClose() { if (!mic) return; const m = mic; mic = null; m.st.getTracks().forEach(t => { t.onended = null; t.stop(); }); try { m.src.disconnect(); m.ac.close().catch(() => {}); } catch (e) {} }
function micOff() { micClose(); if (vol) vol.gain.value = 1.1; $('mic').classList.remove('on'); $('mic').setAttribute('aria-pressed', false); }
let noMic = false, asking = false;
$('mic').onclick = () => { if (mic) { S.mic = false; save(); return micOff(); } S.mic = true; save(); micOn(0); };
// Il microfono ha un motore audio tutto suo, creato dopo il permesso: su iPad quello già aperto può restare muto.
async function micOn(tries) {
  if (asking) return; asking = true;
  try {
    if (!navigator.mediaDevices) throw 0; session('play-and-record');
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if ($('play').hidden) { asking = false; return st.getTracks().forEach(t => t.stop()); }
    const A = window.AudioContext || window.webkitAudioContext, c = new A(); if (c.state !== 'running') c.resume().catch(() => {});
    const src = c.createMediaStreamSource(st), an = c.createAnalyser(), sp = c.createAnalyser(), zero = c.createGain(); an.fftSize = 4096; sp.fftSize = 8192; sp.smoothingTimeConstant = 0; zero.gain.value = 0;
    src.connect(an); src.connect(sp); an.connect(zero); sp.connect(zero); zero.connect(c.destination);
    mic = { st, ac: c, src, an, sp, b: new Float32Array(4096), s: new Float32Array(4096), env: [], on: 0, cand: -1, n: 0, tries: +tries || 0, alive: performance.now() };
    c.onstatechange = () => { if (mic && mic.ac === c && c.state !== 'running') c.resume().catch(() => {}); };
    st.getTracks().forEach(t => t.onended = () => { if (mic && mic.st === st) micAgain(); });
    audio(); $('mic').classList.add('on'); $('mic').setAttribute('aria-pressed', true); if (vol) vol.gain.value = 1.8; if (!mic.tries) micSay('Ti ascolto! Suona sulla tua pianola.');
  } catch (e) { micOff(); micSay('Qui il microfono non è disponibile. Apri l’app con Safari e dai il permesso; con “A tempo” puoi suonare lo stesso insieme alla canzone.'); noMic = true; }
  asking = false;
}
function micAgain() { const n = mic ? mic.tries + 1 : 1; micClose(); if (n <= 3) return void micOn(n); micOff(); noMic = true; micSay('Il microfono è acceso ma non sento niente. Tocca il microfono per riprovare, o chiudi e riapri l’app.'); }
function listenMic(t) {
  if (!mic || t - (mic.last || 0) < 35) return; mic.last = t;
  mic.an.getFloatTimeDomainData(mic.b); let e = 0; for (let i = 3072; i < 4096; i++) e += mic.b[i] ** 2; e = Math.sqrt(e / 1024); mic.lvl = e;
  if (e > 1e-7) { mic.alive = t; mic.tries = 0; } else if (t - mic.alive > 2500) return micAgain(); // silenzio assoluto = microfono muto: riparti
  if (!G || (G.mode !== 'learn' && G.mode !== 'tempo') || t < (G.mute || 0) || guided()) return;
  const old = Math.min(...mic.env.slice(-2), 9); mic.env.push(e); if (mic.env.length > 9) mic.env.shift();
  if (e < .0025) { mic.cand = -1; return; }
  if (e > old * 1.4 && t - mic.on > 160 && t - mineAt > 170) mic.on = t; // il colpo del telefono non conta
  for (const [m, x] of mine) if (x < t) mine.delete(m);
  const want = G.mode === 'learn' ? (G.ev[G.idx] ? G.ev[G.idx].n.filter(n => !n.ok) : []) : G.ev.flatMap(e => e.n).filter(n => !n.ok && Math.abs(n.t - G.now) < .3 / spb()); if (!want.length) return;
  const fresh = mic.on > (G.lastDone || 0) + 100; // serve un colpo nuovo, così una nota ripetuta non vale due volte
  if (G.mode === 'learn' && G.ev[G.idx].n.length > 1 || G.mode === 'tempo' && want.length > 1) {
    if (fresh && t - mic.on >= 90) peaks(want, t); return;
  }
  const p = pitch(mic.b, mic.ac.sampleRate), good = p && p.clear >= .85, m = good ? Math.round(hzToMidi(p.hz)) : -1;
  if (!good || (mine.has(m) && !want.some(n => n.m === m))) { mic.cand = -1; byPeak(want, t, fresh, -1); return; }
  if (m === mic.cand) mic.n++; else { mic.cand = m; mic.n = 1; }
  const ok = want.some(n => n.m === m || (G.c.pc && (n.m - m) % 12 === 0) || G.c.any);
  if (!ok && byPeak(want, t, fresh, m)) return; // prima i picchi: due note che vibrano insieme confondono l'altezza
  if (mic.n < (talking ? 3 : 2)) return;
  if (ok) { if (fresh || !G.lastPitch || G.lastPitch !== m) heard(m, t); return; }
  if (!talking && !mine.has(m) && fresh && mic.n === 5 && p.clear > .97 && m !== G.lastPitch && (m - want[0].m) % 12) { G.down.set(m, t + 250); judge(m); }
}
// Più note insieme: cerca nello spettro i picchi delle note attese.
function peaks(want, t, drop = 34) {
  mic.sp.getFloatFrequencyData(mic.s); const bin = mic.ac.sampleRate / 8192, top = Math.max(...mic.s.subarray(8, 700)); let any = false;
  const pk = f => { const c = f / bin; let p = -200, s = -200; for (let i = Math.round(c * .985); i <= Math.round(c * 1.015); i++) p = Math.max(p, mic.s[i]); for (const q of [.945, 1.058]) s = Math.max(s, mic.s[Math.round(c * q)]); return p > top - drop && p > s + 5; };
  for (const n of want) { const f = 440 * 2 ** ((n.m - 69) / 12); if (pk(f) || (n.m < 55 && pk(2 * f) && pk(3 * f))) { heard(n.m, t); any = true; } }
  return any;
}
// Altre note vibrano ancora: accetta la nota attesa se è tra i picchi forti e non è un'armonica di ciò che già suona.
function byPeak(want, t, fresh, m) {
  const now = t - mineAt < 350, loud = [...mine.keys()], src = [...(now ? loud : []), ...(m > 0 ? [m] : []), ...(G.lastPitch ? [G.lastPitch] : [])];
  want = want.filter(n => !src.some(x => [0, 12, 19, 24, 28, 31, 34, 36].includes(n.m - x))); if (!want.length) return false;
  // quanto è cresciuta la nota attesa nell'ultimo istante? Un salto netto è un tasto appena premuto
  mic.sp.getFloatFrequencyData(mic.s); const c = 440 * 2 ** ((want[0].m - 69) / 12) / (mic.ac.sampleRate / 8192); let v = -200; for (let i = Math.round(c * .985); i <= Math.round(c * 1.015); i++) v = Math.max(v, mic.s[i]);
  if (mic.hm !== want[0].m) { mic.hm = want[0].m; mic.h = []; } mic.h.push([t, v]); mic.h = mic.h.filter(x => t - x[0] < 350);
  const before = mic.h.filter(x => t - x[0] > 90), risen = want.length === 1 && before.length && v - Math.min(...before.map(x => x[1])) > 14;
  const echo = loud.some(x => [0, 12, 19, 24, 28, 31, 34, 36].includes(want[0].m - x)); // può essere il telefono: serve il salto netto
  if (!risen && (echo || !fresh || t - mic.on < 90 || t - mic.on > 600)) return false;
  return peaks(want, t, 22);
}
function heard(m, t) { G.lastPitch = m; G.down.set(m, t + 250); judge(m, true); G.lastDone = t; }

/* ---------- geometria ---------- */
const WI = [0, .5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6];
function wi(m) { return Math.floor(m / 12) * 7 + WI[m % 12]; }
function blk(m) { return WI[m % 12] % 1 > 0; }
function up(m, d) { do m += d; while (blk(m)); return m; }
let W = 0, Hh = 0, geo = {};
function keyRect(m) {
  const w = W / (wi(G.hi) - wi(G.lo) + 1), x = (wi(m) - wi(G.lo)) * w; if (m < G.lo - 1 || m > G.hi + 1) return null;
  return blk(m) ? { x: x + w * .2, w: w * .6, y: geo.ky, h: geo.kh * .58, b: 1 } : { x, w, y: geo.ky, h: geo.kh };
}
const cv = $('cv'), g = cv.getContext('2d');
const ro = new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 3); W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * d; cv.height = Hh * d; g.setTransform(d, 0, 0, d, 0, 0); }); ro.observe($('stage'));
const ptr = new Map();
function keyAt(e) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (y < geo.ky) return null; let w = null; for (let m = G.lo; m <= G.hi; m++) { const k = keyRect(m); if (k && x >= k.x && x < k.x + k.w) { if (k.b && y < k.y + k.h) return m; if (!k.b) w = m; } } return w; }
cv.addEventListener('pointerdown', e => { if (!G) return; const m = keyAt(e); if (m == null) return; e.preventDefault(); ptr.set(e.pointerId, m); G.down.set(m, Infinity); note(m); judge(m); });
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, e => { const m = ptr.get(e.pointerId); if (m == null) return; ptr.delete(e.pointerId); if (G) G.down.delete(m); off(m); });
addEventListener('touchmove', e => { if (e.target === cv) e.preventDefault(); }, { passive: false });

/* ---------- disegno ---------- */
const txt = (s, x, y, size, col, al = 'center', f = '600 ' + size + 'px Fredoka,sans-serif') => { g.font = f; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const rr = (x, y, w, h, r) => { g.beginPath(); r = Math.max(0, Math.min(r, w / 2, h / 2)); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
let clefOk = false; try { document.fonts.load('40px "Noto Music"', '𝄞𝄢').then(f => clefOk = f.length > 0).catch(() => {}); } catch (e) {}
function clef(ch, x, yRef, sp, up, dn) { // posiziona il simbolo sulla riga giusta misurandolo
  if (!clefOk) return txt(ch === '𝄞' ? 'Sol' : 'Fa', x, yRef, sp * 1.5, INK, 'left');
  g.font = '100px "Noto Music"'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = INK; const b = g.measureText(ch), k = (up + dn) * sp / (b.actualBoundingBoxAscent + b.actualBoundingBoxDescent);
  g.save(); g.translate(x, yRef + dn * sp - b.actualBoundingBoxDescent * k); g.scale(k, k); g.fillText(ch, 0, 0); g.restore();
}
const LI = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], step = m => Math.floor(m / 12) * 7 + LI[m % 12];
function staff(h0, big) {
  const ns = G.vis, hs = ['r', 'l'].filter(h => ns.some(n => n.h === h)), n = hs.length, H = h0 / n, sp = Math.min(H / 9.5, big ? 22 : 17), cx = sp * 5, x0 = cx + (big ? (W - cx) / 2 : Math.max(34, W * .1)), ppb = Math.max(sp * 5, 46);
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, h0);
  hs.forEach((h, i) => {
    const mid = H * i + H / 2 + (h === 'r' ? -sp * .3 : 0), bot = mid + 2 * sp, base = step(h === 'r' ? 64 : 43), Y = m => bot - (step(m) - base) * sp / 2;
    g.strokeStyle = '#8f879f'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, bot - k * sp); g.lineTo(W, bot - k * sp); g.stroke(); }
    if (!big) for (const b of G.bars) { const x = x0 + (b - G.now) * ppb - sp * 1.3; if (x > cx && x < W) { g.beginPath(); g.moveTo(x, bot - 4 * sp); g.lineTo(x, bot); g.stroke(); } }
    const cur = G.ev[G.idx], list = big ? (cur ? cur.n : []) : ns;
    for (const q of list) {
      if (q.h !== h) continue; const x = big ? x0 : x0 + (q.t - G.now) * ppb; if (x < cx - sp || x > W + 20) continue;
      const y = Y(q.m), hot = big || (G.mode === 'learn' ? cur && cur.n.includes(q) : G.now >= q.t && G.now < q.t + q.d), d = big ? 1 : q.d; g.globalAlpha = q.ok && !hot ? .3 : 1; const col = hot ? COL[h] : INK;
      g.strokeStyle = INK; g.lineWidth = 1.3; const s = step(q.m) - base; for (let k = -2; k >= s; k -= 2) led(x, bot - k * sp / 2, sp); for (let k = 10; k <= s; k += 2) led(x, bot - k * sp / 2, sp);
      g.fillStyle = g.strokeStyle = col; g.lineWidth = Math.max(1.6, sp * .2); g.beginPath(); g.ellipse(x, y, sp * .64, sp * .46, -.35, 0, 7); d >= 2 ? g.stroke() : g.fill();
      if (d < 4) { const u = s < 4 ? 1 : -1, xs = x + u * sp * .6, ye = y - u * sp * 3.1; g.beginPath(); g.moveTo(xs, y); g.lineTo(xs, ye); if (d < 1) { g.quadraticCurveTo(xs + sp * .2, ye + u * sp * .9, xs + sp, ye + u * sp * 1.5); } g.stroke(); }
      if (d === 1.5 || d === 3) { g.beginPath(); g.arc(x + sp * 1.1, y - (s % 2 ? 0 : sp * .3), sp * .17, 0, 7); g.fill(); }
      if (blk(q.m)) txt('♯', x - sp * 1.35, y, sp * 1.9, col); g.globalAlpha = 1;
    }
    g.fillStyle = '#fff'; g.fillRect(0, H * i, cx - sp * .8, H); g.strokeStyle = '#8f879f'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, bot - k * sp); g.lineTo(cx, bot - k * sp); g.stroke(); }
    h === 'r' ? clef('𝄞', sp * .8, bot - sp, sp, 4.39, 2.63) : clef('𝄢', sp * .8, bot - 3 * sp, sp, 1.05, 2.54);
  });
}
function led(x, y, sp) { g.beginPath(); g.moveTo(x - sp * 1.05, y); g.lineTo(x + sp * 1.05, y); g.stroke(); }

// Posizione delle dita: le note che arrivano fissano le dita, le altre si mettono in mezzo.
function handTarget(h) {
  const up = G.vis.filter(n => n.h === h && n.f && (G.mode === 'learn' ? !n.ok : n.t + n.d * .9 > G.now)); if (!up.length) return null;
  const dir = h === 'r' ? 1 : -1, a = {}; let k = 0;
  for (const n of up) { if (k++ > 7) break; const w = wi(n.m); if (a[n.f] != null) { if (a[n.f] === w) continue; break; } if (Object.keys(a).some(f => (w - a[f]) * dir * (n.f - f) <= 0 || Math.abs(w - a[f]) > Math.abs(n.f - f) + 2.6)) break; a[n.f] = w; }
  const fs = Object.keys(a).map(Number), o = []; for (let f = 1; f <= 5; f++) { if (a[f] != null) { o[f] = a[f]; continue; } const lo = Math.max(...fs.filter(x => x < f)), hi = Math.min(...fs.filter(x => x > f)); o[f] = isFinite(lo) && isFinite(hi) ? a[lo] + (a[hi] - a[lo]) * (f - lo) / (hi - lo) : isFinite(lo) ? a[lo] + (f - lo) * dir : a[hi] - (hi - f) * dir; }
  return { o, act: up.filter(n => n.t <= up[0].t + .01) };
}
function hand(h, dt, t) {
  const T = handTarget(h); if (!T && !G.hands[h]) return; const s = G.hands[h] || (G.hands[h] = { x: T.o.slice(), y: [0, 0, 0, 0, 0, 0] }), w = W / (wi(G.hi) - wi(G.lo) + 1), q = still ? 1 : 1 - Math.exp(-dt * 14);
  const isDown = {}; if (T) for (let f = 1; f <= 5; f++) s.x[f] += (T.o[f] - s.x[f]) * q;
  const act = T ? T.act : []; for (const n of act) isDown[n.f] = G.mode === 'learn' ? (still ? 1 : .5 + .5 * Math.sin(t / 170)) : G.now >= n.t ? 1 : 0;
  const px = f => (s.x[f] - wi(G.lo) + .5) * w, fw = clamp(Math.min(w * .56, geo.kh * .19), 9, 50), palm = (px(2) + px(4)) / 2, by = Hh + geo.kh * .22, skin = '#f3bd9b', edge = '#b8704f';
  g.lineCap = 'round'; g.lineJoin = 'round'; const tip = [];
  for (let f = 1; f <= 5; f++) { const n = act.find(n => n.f === f), b = n && blk(n.m), y = geo.ky + geo.kh * ((b ? .5 : [0, .9, .84, .82, .84, .88][f])); s.y[f] += (y - s.y[f]) * (s.y[f] ? q : 1); tip[f] = [px(f), s.y[f] + (isDown[f] || 0) * 6]; }
  for (const [wd, col] of [[fw + 3, edge], [fw, skin]]) for (let f = 1; f <= 5; f++) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(...tip[f]); g.quadraticCurveTo(tip[f][0], (tip[f][1] + by) / 2, palm + (tip[f][0] - palm) * .55, by); g.stroke(); }
  for (let f = 1; f <= 5; f++) { const on = act.some(n => n.f === f), r = fw * .46; g.beginPath(); g.arc(tip[f][0], tip[f][1], r, 0, 7); g.fillStyle = on ? COL[h] : '#fff'; g.fill(); txt(f, tip[f][0], tip[f][1] + .5, Math.max(9, r * 1.35), on ? '#fff' : INK); }
}
function passo() { // avvisa quando il pollice passa sotto o un dito scavalca
  if (G.ask) return ''; const e = G.mode === 'learn' ? G.idx : G.ev.findIndex(e => e.t > G.now) - 0; for (const h of ['r', 'l']) {
    const ns = G.vis.filter(n => n.h === h && n.f), tn = G.ev[e] && G.ev[e].t, i = ns.findIndex(n => n.t === tn), a = ns[i - 1], b = ns[i]; if (!a || !b || a.t === b.t || a.f === b.f || a.t + a.d < b.t) continue; const d = (b.m - a.m) * (h === 'r' ? 1 : -1);
    if (b.f === 1 && a.f > 1 && d > 0) return 'Il pollice passa sotto!'; if (a.f === 1 && b.f > 1 && d < 0) return 'Il dito ' + b.f + ' scavalca il pollice!';
  } return '';
}
let prev = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (t - prev) / 1000); prev = t; if (!G || !W || $('play').hidden) return;
  listenMic(t); const busy = !$('done').hidden;
  // tempo
  const cur = G.ev[G.idx];
  if (!busy) {
    if (G.mode === 'learn') { const to = cur ? cur.t : G.len; const acc = G.h !== 'b' && G.now > -.05 && G.all.some(n => n.h !== G.h && !G.played.has(n) && n.t < to); // l'altra mano va a tempo, senza rincorrere
      G.now = Math.min(to, G.now + (acc ? dt / spb() : Math.max(dt / spb(), (to - G.now) * dt * 4))); if (Math.abs(to - G.now) < .01) G.now = to;
      if (!G.ask) for (const n of G.all) if (!G.played.has(n) && n.t <= Math.max(G.now, G.idx ? G.ev[G.idx - 1].t : -9) && (!cur || n.t < cur.t)) { G.played.add(n); if (G.h !== 'b' && n.h !== G.h && n.t >= (G.idx ? G.ev[G.idx - 1].t : -9) - .01) auto(n.m, .6, n.d * spb()); } }
    else if (!G.hold && !(G.mode === 'info' && talking)) {
      G.now += dt / spb(); const b = Math.floor(G.now); if (G.mode === 'tempo' && b !== G.beat && G.now < G.len) { G.beat = b; const m = G.c.m || 4; click(((b % m) + m) % m === 0); }
      for (const n of G.all) if (!G.played.has(n) && G.now >= n.t) { G.played.add(n); const own = G.h === 'b' || n.h === G.h; if (G.mode === 'listen' ? own || G.c.h : G.mode === 'info' ? !G.loops : guided() || !own) auto(n.m, G.mode === 'tempo' && !own ? .6 : .8, n.d * spb() * .95); }
      if (G.now > G.len + .8) {
        if (G.mode === 'info') { G.now = -.6; G.loops++; G.played.clear(); }
        else if (G.mode === 'tempo' && !G.over) { G.over = 1; const a = G.ev.flatMap(e => e.n); guided() && !a.some(n => n.ok) ? selfRate() : result((a.filter(n => n.ok).length - G.wrong * .4) / a.length); }
      }
    }
  }
  // misure
  const two = G.vis.some(n => n.h === 'r') && G.vis.some(n => n.h === 'l'), sh = Math.round(clamp(Hh * (two ? .32 : .22), two ? 110 : 76, two ? 290 : 180)), reads = G.ask === 'staff';
  geo.kh = clamp(Hh * .34, 100, 300); geo.ky = Hh - geo.kh; const st = reads ? geo.ky : G.ask ? 0 : sh, fallH = geo.ky - st;
  g.fillStyle = INK; g.fillRect(0, 0, W, Hh);
  // note che scendono
  const learning = G.mode === 'learn', help = !G.ask || G.evWrong >= 2 || (G.ask === 'ear' && G.idx === 0);
  if (!G.ask) {
    const ppb = Math.max(fallH / 4, 34); g.save(); g.beginPath(); g.rect(0, st, W, fallH); g.clip();
    for (let m = G.lo; m <= G.hi; m++) if (m % 12 === 0 || m % 12 === 5) { const k = keyRect(m); g.fillStyle = '#ffffff14'; g.fillRect(k.x - .5, st, 1, fallH); }
    for (const b of G.bars) { g.fillStyle = '#ffffff22'; g.fillRect(0, geo.ky - (b - G.now) * ppb, W, 1); }
    for (const n of G.vis) {
      const y1 = geo.ky - (n.t - G.now) * ppb, h = n.d * ppb - 3; if (y1 < st || y1 - h > geo.ky || (learning && n.ok)) continue; const k = keyRect(n.m), own = G.h === 'b' || n.h === G.h; g.globalAlpha = own ? 1 : .35;
      const w = Math.min(k.w - 2, 76), x = k.x + (k.w - w) / 2; rr(x, y1 - h, w, h, 9); g.fillStyle = n.ok ? '#ffcf33' : COL[n.h]; g.fill(); const c = n.ok ? INK : '#fff', s = clamp(w * .5, 10, W > 700 && Hh > 500 ? 26 : 20);
      if (h > 14 && n.f) txt(n.f, x + w / 2, y1 - Math.min(h / 2, s * .85), s, c); if (S.names && h > s * 2.4 && w > 17) txt(NAMES[n.m % 12], x + w / 2, y1 - s * 2, clamp(w * .36, 9, 14), c); g.globalAlpha = 1;
    }
    g.restore(); staff(sh, false);
    if (G.mode === 'tempo' && G.now < 0) txt(Math.min(G.c.m || 4, Math.floor(G.now + (G.c.m || 4)) + 1), W / 2, st + fallH / 2, Math.min(90, fallH * .7), '#ffcf33');
    const ps = passo(); if (ps && fallH > 40) { g.font = '600 16px Fredoka,sans-serif'; const w = g.measureText(ps).width + 26; rr(W / 2 - w / 2, st + 8, w, 32, 16); g.fillStyle = '#ffcf33'; g.fill(); txt(ps, W / 2, st + 24.5, 16, INK); }
  } else if (reads) { staff(geo.ky, true); }
  else if (cur) { if (G.ask === 'name') txt(NAMES[cur.n[0].m % 12], W / 2, fallH / 2, Math.min(110, fallH * .6), '#fff'); else G.ev.forEach((e, i) => { g.beginPath(); g.arc(W / 2 + (i - (G.ev.length - 1) / 2) * 44, fallH / 2, 15, 0, 7); g.fillStyle = i < G.idx ? '#ffcf33' : '#4a3f63'; g.fill(); }); }
  if (G.ask) { txt(Math.min(G.idx + 1, G.ev.length) + ' di ' + G.ev.length, W - 14, 18, 15, reads ? INK : '#fff', 'right'); }
  if (mic) { rr(12, st + 10, 8 + clamp((mic.lvl || 0) * 600, 0, 70), 8, 4); g.fillStyle = '#ff7aa8'; g.fill(); }
  // tastiera
  const hot = new Map(); if (learning) { if (cur && help) cur.n.forEach(n => { if (!n.ok) hot.set(n.m, n.h); }); } else for (const n of G.vis) if (G.now >= n.t && G.now < n.t + n.d * .92) hot.set(n.m, n.h);
  for (const [m, x] of G.down) if (x < t) G.down.delete(m);
  const sx = G.shake && t - G.shake < 260 && !still ? Math.sin((t - G.shake) / 18) * 4 : 0, pulse = still ? 1 : .6 + .4 * Math.sin(t / 170); g.save(); g.translate(sx, 0);
  for (const b of [0, 1]) for (let m = G.lo; m <= G.hi; m++) if (blk(m) == b) {
    const k = keyRect(m), h = hot.get(m), dn = G.down.has(m); rr(k.x + (b ? 0 : 1), k.y - 8, k.w - (b ? 0 : 2), k.h + (b ? 8 : 4), b ? 4 : 7); g.fillStyle = b ? '#17111f' : '#fff'; g.fill();
    if (dn) { g.fillStyle = '#ffcf33'; g.fill(); } if (h && !dn) { g.globalAlpha = learning ? pulse : 1; g.fillStyle = LIGHT[h]; g.fill(); g.globalAlpha = 1; } if (b && !dn && !h) { g.fillStyle = '#3b3150'; g.fillRect(k.x + k.w * .2, k.y, k.w * .6, k.h * .86); }
    if (!b && S.names && !G.ask && k.w > 15) txt(NAMES[m % 12], k.x + k.w / 2, k.y + k.h * .65, clamp(k.w * .42, 9, geo.kh < 130 ? 12 : geo.kh > 230 ? 21 : 15), INK);
  }
  g.fillStyle = '#e0286a'; g.fillRect(-9, geo.ky - 8, W + 18, 5);
  if (S.hand && !G.c.noHand && !G.ask) { g.save(); g.beginPath(); g.rect(0, geo.ky, W, geo.kh); g.clip(); for (const h of ['l', 'r']) if (G.h === 'b' || G.h === h || (!learning && G.c.h)) hand(h, dt, t); g.restore(); }
  g.restore();
  // scintille
  G.fx = G.fx.filter(f => t - f.t0 < 500); if (!still) for (const f of G.fx) { const p = (t - f.t0) / 500; g.globalAlpha = 1 - p; g.fillStyle = '#ffcf33'; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * .13); g.beginPath(); g.arc(f.x + Math.cos(a) * p * 60, geo.ky - 8 + Math.sin(a) * p * 70, 4 * (1 - p) + 1, 0, 7); g.fill(); } g.globalAlpha = 1; }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); micOff(); } else if (L && !$('play').hidden) awake(); });
show(); requestAnimationFrame(frame);
}
