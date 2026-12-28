/* Rechenkern: Datum, Trainingsplan, Statistik. Ohne Seite testbar. */
(function (root) {
  const DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
  const monday = s => addDays(s, -((parse(s).getDay() + 6) % 7));
  const weekNo = s => { const d = parse(addDays(monday(s), 3)); const j = new Date(d.getFullYear(), 0, 4, 12); return 1 + Math.round((parse(monday(iso(d))) - parse(monday(iso(j)))) / DAY / 7); };
  const hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);

  const GOALS = {
    fitness: { name: 'Fitness', dist: null, cap: { swim: 50, bike: 120, run: 75 } },
    sprint: { name: 'Sprint', dist: { swim: .75, bike: 20, run: 5 }, cap: { swim: 50, bike: 100, run: 70 } },
    olympisch: { name: 'Olympisch', dist: { swim: 1.5, bike: 40, run: 10 }, cap: { swim: 65, bike: 160, run: 95 } },
    mittel: { name: 'Mitteldistanz', dist: { swim: 1.9, bike: 90, run: 21.1 }, cap: { swim: 75, bike: 240, run: 125 } },
    lang: { name: 'Langdistanz (Ironman)', dist: { swim: 3.8, bike: 180, run: 42.2 }, cap: { swim: 90, bike: 330, run: 150 } },
    marathon: { name: 'Marathon', dist: { run: 42.195 }, cap: { swim: 50, bike: 110, run: 150 } }
  };
  const DEF = {
    goal: 'olympisch', race: '', level: 'einsteiger', hours: 5,
    freq: { swim: 2, bike: 2, run: 3 }, days: [60, 60, 60, 60, 60, 150, 150], pref: 'abends',
    accent: 'orange', theme: 'dunkel', radius: 16, line: 2, size: 1, glow: 1, school: [null, null, null, null, null], over: {}, motion: 'lebendig', zeit: {}, weg: [], wunsch: {}, tagebuch: [], fokus: null, fokusAuto: true, ironman: null, races: null, tests: {}, check: {}, stil: 'freundlich', look: 'ton', hue: root.MEIN ? 'blau' : 'neutral', pool: null, ort: null, ride: { days: [4, 6], at: 735, until: 'licht' }
  };
  // Tempo-Annahmen in km/h, bis eigene Einheiten vorliegen
  const SPEED = { einsteiger: { swim: 2.4, bike: 23, run: 8.6 }, geuebt: { swim: 2.9, bike: 27, run: 10.4 }, erfahren: { swim: 3.4, bike: 31, run: 12.2 } };
  const MIN = { swim: 30, bike: 40, run: 25 };

  const TYPES = {
    run: {
      lang: ['Langer Lauf', 1.6, 4, 'Ruhig und gleichmäßig. Du solltest dich die ganze Zeit unterhalten können. Lieber zu langsam als zu schnell.', 'Baut deine Grundausdauer auf und gewöhnt Muskeln und Sehnen an längere Belastung.'],
      tempo: ['Tempolauf', .95, 7, '10 min locker einlaufen. Dann {n} × 8 min zügig mit je 3 min Trab dazwischen. Zum Schluss locker auslaufen.', 'Hebt das Tempo, das du lange halten kannst.'],
      intervall: ['Intervalle', .9, 8, '15 min einlaufen. Dann {m} × 3 min schnell mit je 2 min Trabpause. Zum Schluss locker auslaufen.', 'Steigert deine Sauerstoffaufnahme und dein Spitzentempo.'],
      locker: ['Lockerer Lauf', .9, 3, 'Ganz entspannt laufen. Wenn du magst, am Ende 4 kurze Steigerungen über etwa 80 m.', 'Sammelt Ausdauer, ohne dich müde zu machen. Bleib wirklich locker.'],
      test: ['Lauftest 5 km', .95, 9, '15 min einlaufen mit drei kurzen Steigerungen. Dann 5 km so schnell, wie du sie gleichmäßig schaffst. 10 min auslaufen. Trag die Zeit danach unter Tests ein.', 'Zeigt, wie fit du bist, und stellt deine Trainingstempi neu ein.']
    },
    bike: {
      lang: ['Lange Ausfahrt', 1.7, 4, 'Gleichmäßig im Grundlagentempo mit flotter Trittfrequenz (85 bis 95). Ab 75 min regelmäßig essen und trinken.', 'Wichtigste Einheit der Woche: Das Rad macht im Triathlon die meiste Zeit aus.'],
      tempo: ['Kraftblöcke', .95, 7, '15 min einrollen. Dann {n} × 8 min mit Druck und niedriger Trittfrequenz (60 bis 70), je 4 min locker. Ausrollen.', 'Gibt dir Druck auf dem Pedal für Gegenwind und Hügel.'],
      intervall: ['Intervalle', .9, 8, '15 min einrollen. Dann {m} × 3 min hart mit je 3 min locker. Ausrollen.', 'Steigert deine Sauerstoffaufnahme, ohne die Gelenke zu belasten.'],
      locker: ['Lockere Fahrt', .9, 3, 'Leichter Gang, hohe Trittfrequenz, niedrige Anstrengung.', 'Bringt Ausdauer bei wenig Ermüdung.'],
      test: ['Radtest 20 min', .95, 9, '20 min einrollen. Dann 20 min so schnell, wie du es gleichmäßig durchhältst, auf flacher Strecke ohne Ampeln. Ausrollen. Trag Strecke und Zeit danach unter Tests ein.', 'Zeigt deine Dauerleistung und stellt deine Trainingstempi neu ein.']
    },
    swim: {
      technik: ['Technik', .95, 4, '200 m einschwimmen. 8 × 50 m Technik (Abschlagen, Faust, Seitlage). Danach ruhige 100er mit 20 s Pause.', 'Im Wasser bringt saubere Technik mehr Tempo als Kraft.'],
      lang: ['Ausdauer', 1.15, 5, '200 m einschwimmen. Dann lange Blöcke von 300 bis 400 m im gleichmäßigen Tempo mit 30 s Pause.', 'Macht dich sicher über die ganze Wettkampfstrecke.'],
      intervall: ['Intervalle', 1, 7, '300 m einschwimmen. Dann {k} × 100 m zügig mit 15 s Pause. 200 m ausschwimmen.', 'Macht dich schneller und hilft beim Start im Feld.'],
      locker: ['Locker', .9, 3, 'Ruhig schwimmen, Lagen wechseln, auf langes Gleiten achten.', 'Hält das Wassergefühl, ohne dich zu ermüden.'],
      test: ['Schwimmtest 400 und 200', 1, 8, '300 m einschwimmen. 400 m so schnell wie möglich, 5 min locker schwimmen oder ausruhen, dann 200 m so schnell wie möglich. 200 m ausschwimmen. Trag beide Zeiten unter Tests ein.', 'Aus beiden Zeiten wird dein Schwellentempo berechnet.']
    }
  };

  /* Sonne am eingestellten Ort, Minuten ab Mitternacht Ortszeit. Ohne Angabe gilt die Mitte Deutschlands. */
  const MEIN = root.MEIN || {}, ORT0 = MEIN.ort || { lat: 51.3, lon: 9.5 };
  let LAT = ORT0.lat, LON = ORT0.lon, sunCache = {};
  const ort = o => { o = Number.isFinite(o?.lat) && Number.isFinite(o?.lon) ? o : ORT0; if (o.lat !== LAT || o.lon !== LON) { LAT = o.lat; LON = o.lon; sunCache = {}; } };
  function sun(date) {
    if (sunCache[date]) return sunCache[date]; const d = parse(date), n = Math.round((d - new Date(d.getFullYear(), 0, 1, 12)) / DAY) + 1, R = Math.PI / 180, g = 2 * Math.PI / 365 * (n - 1);
    const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    const noon = 720 - 4 * LON - eq - d.getTimezoneOffset(), half = z => { const c = (Math.cos(z * R) - Math.sin(LAT * R) * Math.sin(dec)) / (Math.cos(LAT * R) * Math.cos(dec)); return 4 / R * Math.acos(Math.min(1, Math.max(-1, c))); }, a = half(90.833), b = half(96);
    return sunCache[date] = { rise: Math.round(noon - a), set: Math.round(noon + a), dawn: Math.round(noon - b), dusk: Math.round(noon + b) };
  }
  /* Übliche Badzeiten als Startwert, jeder trägt die seines Bades ein */
  const POOL = MEIN.bad || { week: [...Array(5).fill('6:30-21:00'), '10:00-18:00', '10:00-18:00'], holiday: '10:00-18:00', days: {} };
  const spans = t => String(t || '').split(/[,;]+/).map(x => { const m = /^\s*(\d{1,2})(?:[:.](\d\d))?\s*(?:-|–|bis)\s*(\d{1,2})(?:[:.](\d\d))?\s*$/.exec(x); return m ? [+m[1] * 60 + +(m[2] || 0), +m[3] * 60 + +(m[4] || 0)] : null; }).filter(x => x && x[1] > x[0] && x[1] <= 1440);
  const poolOpen = (date, st, hol) => spans(POOL.days[date] ?? (hol ? POOL.holiday : (st.pool || POOL.week)[(parse(date).getDay() + 6) % 7]));
  const isSet = (cal, date, f) => (cal?.events || []).some(e => e.allDay && f(e) && e.start <= date && e.end >= date);
  /* Was an einem Tag gilt: schulfrei, Zeitbudget, Lieblingszeit, erlaubte Fenster je Sportart */
  function info(date, st, cal, school) {
    const i = (parse(date).getDay() + 6) % 7, we = i > 4, hol = isSet(cal, date, e => e.kind === 'feiertag'), hasSchool = !!schoolDay(date, st, cal, school), free = !we && !hasSchool && (hol || isSet(cal, date, noSchool) || !!school || (st.school || []).some(Boolean)), s = sun(date);
    const R = st.ride, fix = R?.days?.length && (R.until === 'licht' ? s.set < DARK : !R.until || date < R.until) ? R : null; // feste Radtage, solange es früh dunkel wird
    const art = we ? 'we' : free ? 'frei' : 'schule', z = st.zeit?.[art] || {}, stdPref = we || free ? 630 : st.pref === 'morgens' ? 390 : st.pref === 'mittags' ? 720 : 1080;
    return { date, i, we, hol, free, art, sun: s, fix: !!fix, prefs: fix ? { bike: fix.at ?? 735 } : {}, ...(!free && !st.days[i] && cal?.offen?.has(date) ? { auf: true } : {}), cap: free ? (z.min ?? Math.max(st.days[i], 100)) : st.days[i] || (cal?.offen?.has(date) ? 60 : 0), /* Tag ohne Zeitbudget, an dem ein Termin gestrichen wurde: bis zu einer Stunde */ pref: z.lieb ?? stdPref, day: [z.von ?? (we ? 480 : 360), z.bis ?? (we ? 1200 : 1260)],
      win: { run: [[s.dawn, s.dusk + 5]], bike: fix && !fix.days.includes(i) ? [] : [[s.rise, s.set - 15]], swim: poolOpen(date, st, hol).map(([a, b]) => [a + 10, b - 15]) } };
  }
  const DARK = 1110; // Sonnenuntergang vor 18:30 Uhr
  const cut = (A, B) => A.flatMap(([a, b]) => B.map(([c, d]) => [Math.max(a, c), Math.min(b, d)])).filter(([a, b]) => b - a >= 20);

  /* Alle Wettkämpfe, nach Datum. Ältere Daten kennen nur einen. */
  const races = st => (st.races?.length ? st.races : st.race ? [{ id: 'r0', name: 'Wettkampf', date: st.race, goal: st.goal, prio: 'A' }] : []).filter(r => r.date).slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const mainRace = (week, st) => { const a = races(st).filter(r => r.prio !== 'B'); return a.find(r => addDays(monday(r.date), 6) >= week) || a[a.length - 1] || null; };
  const phaseFor = (week, st) => {
    const l = races(st), last = l.filter(r => r.prio !== 'B' && monday(r.date) < week).pop(), next = l.find(r => r.prio !== 'B' && addDays(monday(r.date), 6) >= week), since = last ? diffDays(monday(last.date), week) : 999, minor = l.some(r => r.prio === 'B' && monday(r.date) === week);
    if (since <= 7) return { id: 'erholung', name: 'Erholung', f: .5 };
    if (last && !next) return since <= 14 ? { id: 'erholung', name: 'Erholung', f: .6 } : { id: 'grundlage', name: 'Grundlage', f: .8 };
    const ph = phaseOf(week, next?.date || ''); return minor ? { ...ph, name: ph.name + ', Testwettkampf', f: ph.f * .75, minor: true } : ph;
  };
  const phaseOf = (week, race) => {
    if (!race) return { id: 'grundlage', name: 'Grundlage', f: 1 };
    const w = Math.floor(diffDays(week, monday(race)) / 7);
    if (w < 0) return { id: 'erholung', name: 'Erholung', f: .5 };
    if (w === 0) return { id: 'wettkampf', name: 'Wettkampfwoche', f: .4 };
    if (w <= 2) return { id: 'taper', name: 'Zuspitzen', f: w === 1 ? .6 : .75 };
    if (w <= 6) return { id: 'form', name: 'Formaufbau', f: 1.1 };
    if (w <= 14) return { id: 'aufbau', name: 'Aufbau', f: 1.05 };
    return { id: 'grundlage', name: 'Grundlage', f: .95 };
  };

  const kinds = (sport, n, phase, level, k = 0) => {
    const test = k % 4 === 3 && ['grundlage', 'aufbau', 'form'].includes(phase) && ['swim', 'run', 'bike'][Math.floor(k / 4) % 3] === sport; // in Entlastungswochen abwechselnd ein Test
    const calm = level === 'einsteiger' && phase === 'grundlage', easy = ['erholung', 'wettkampf'].includes(phase);
    const hard = phase === 'form' || phase === 'taper' ? 'intervall' : 'tempo';
    let l;
    if (sport === 'swim') l = [['technik', 'lang', 'intervall'], ['lang', 'technik', 'intervall'], ['technik', 'intervall', 'lang'], ['technik', 'lang', 'locker']][k % 4].concat(['technik', 'lang', 'locker', 'technik']);
    else if (sport === 'run') l = ['lang', calm ? 'locker' : hard, 'locker', phase === 'aufbau' && level !== 'einsteiger' ? 'intervall' : 'locker', 'locker', 'locker', 'locker'];
    else l = ['lang', calm ? 'locker' : hard, 'locker', calm ? 'locker' : 'intervall', 'locker', 'locker', 'locker'];
    if (easy) l = l.map(k => k === 'technik' ? k : 'locker');
    l = l.slice(0, n); if (test && n > 1) l[sport === 'swim' ? 0 : 1] = 'test';
    return l;
  };

  const loadWeeks = (sessions, week, n) => {
    const out = []; for (let i = n; i >= 1; i--) { const a = addDays(week, -7 * i), b = addDays(a, 7); out.push(sessions.filter(s => s.date >= a && s.date < b).reduce((t, s) => t + (s.dur || 0), 0) / 3600); } return out;
  };
  const speedOf = (sessions, sport, level) => {
    const l = sessions.filter(s => s.sport === sport && s.dist > 0 && s.dur > 0).slice(0, 8);
    if (l.length < 2) return SPEED[level]?.[sport] || SPEED.einsteiger[sport];
    return l.reduce((t, s) => t + s.dist, 0) / (l.reduce((t, s) => t + s.dur, 0) / 3600);
  };

  /* Umfang: drei Wochen steigern, eine entlasten, insgesamt höchstens 35 % mehr als am Anfang */
  const weekHours = (week, st, sessions, opt = {}) => {
    const ph = phaseFor(week, st), now = opt.this || week, k = Math.max(0, Math.round(diffDays(opt.start || week, week) / 7)), calmPh = ['taper', 'wettkampf', 'erholung'].includes(ph.id);
    let h = st.hours * ph.f * Math.min(1.3, 1 + .022 * k) * (calmPh ? 1 : [1, 1.05, 1.1, .75][k % 4]);
    const last = loadWeeks(sessions, now, 3), avg = last.reduce((a, b) => a + b, 0) / 3, ahead = Math.max(0, diffDays(now, week) / 7);
    if (last.every(x => x > 0)) h = Math.min(h, Math.max(avg * 1.12 ** (ahead + 1), st.hours * .6)); // nicht viel mehr als zuletzt wirklich trainiert
    return { h, ph, k };
  };

  /* busy: [{date, a, b}] in Minuten ab Mitternacht */
  const LANGLAUF = [0, 60, 110, 150, 150, 120, 140, 130, 110, 125, 120, 110, 90, 100, 95, 80, 90, 85, 80]; // Minuten, Index: Wochen bis zum Marathon
  function build(week, st, busy, sessions, from, fixed = [], opt = {}) {
    if (opt.now) busy = plus(busy, { date: from, a: 0, b: opt.now }); // heute nichts mehr in die Vergangenheit legen
    const D = busy.days || Object.fromEntries([...Array(7)].map((_, i) => { const d = addDays(week, i); return [d, info(d, st, null, null)]; })), lose = [...Array(7)].map((_, i) => D[addDays(week, i)]).filter(x => x.free && !busy.some(b => b.date === x.date && b.k === 'ganz')).length;
    let { h, ph, k } = weekHours(week, st, sessions, opt); const quietPh = ['erholung', 'wettkampf', 'taper'].includes(ph.id), goal = GOALS[mainRace(week, st)?.goal || st.goal] || GOALS.olympisch, inWeek = races(st).filter(x => x.date >= week && x.date <= addDays(week, 6)), lauf = mainRace(week, st)?.goal === 'marathon' && mainRace(week, st).date >= week && ph.id !== 'erholung' && diffDays(week, mainRace(week, st).date) < 60, share = lauf ? { swim: .13, bike: .24, run: .63 } : { swim: .2, bike: .45, run: .35 }, freq = { ...st.freq };
    // Marathon in Sicht: der lange Lauf wächst behutsam mit, auch während der Triathlon-Vorbereitung. Danach zehn Tage lauffrei.
    const mar = races(st).filter(r => r.goal === 'marathon'), wm = Math.min(99, ...mar.map(r => Math.round(diffDays(week, monday(r.date)) / 7)).filter(n => n >= 0)); const nachM = mar.some(r => { const n = diffDays(r.date, week); return n > 0 && n < 8; }); if (nachM) freq.run = 0;
    // Schwachstelle: etwas mehr und leichter in dieser Sportart, dafür etwas weniger in der stärksten. Laufen nur sanft, sonst steigt das Verletzungsrisiko.
    const fk = st.fokus && st.fokusAuto !== false && week >= st.fokus.von && week <= st.fokus.bis && !quietPh && !lauf ? st.fokus : null, fs = fk?.typ === 'sport' && freq[fk.sport] > 0 ? fk.sport : null; let extra = false;
    if (fk?.typ === 'ruhe') h *= .8;
    if (fs) { const g = fk.stark && freq[fk.stark] > 0 && fk.stark !== fs ? fk.stark : ['bike', 'swim', 'run'].find(x => x !== fs && freq[x] > 0), d = fs === 'run' ? .03 : .06; share[fs] += d; if (g) share[g] -= d; if (fs !== 'run' && freq[fs] < 4) { freq[fs]++; extra = true; if (g && freq[g] > 2) freq[g]--; } }
    if (lose && !quietPh) { h *= 1 + Math.min(.2, lose * .05); const more = (Object.values(D).some(x => x.fix) ? ['swim'] : ['bike', 'swim']).filter(s => freq[s] > 0 && freq[s] < 5); for (const s of more.slice(0, lose > 2 ? 2 : 1)) freq[s]++; } // schulfrei: etwas öfter
    h = Math.min(h, st.hours * 1.35);
    const rideDays = Object.values(D).filter(x => x.win.bike.length).length; if (Object.values(D).some(x => x.fix)) freq.bike = Math.min(freq.bike, rideDays);
    let list = [];
    const active = ['swim', 'bike', 'run'].filter(s => freq[s] > 0), sum = active.reduce((t, s) => t + share[s], 0) || 1;
    for (const sport of active) {
      const ks = kinds(sport, freq[sport], ph.minor ? 'wettkampf' : ph.id, st.level, k).map((x, n, a) => fs !== sport ? x : extra && n === a.length - 1 ? sport === 'swim' ? 'technik' : 'locker' : x === 'intervall' && sport !== 'swim' ? 'tempo' : x), w = ks.reduce((t, k) => t + TYPES[sport][k][1], 0), min = h * 60 * share[sport] / sum;
      ks.forEach(k => { if (lauf && sport === 'run' && k !== 'lang') k = 'locker'; if (lauf && sport !== 'run' && k === 'intervall') k = 'locker'; const d = Math.round(Math.min(goal.cap[sport], Math.max(MIN[sport], min * TYPES[sport][k][1] / w)) / 5) * 5; list.push({ sport, kind: k, dur: lauf && sport === 'run' && k !== 'lang' ? Math.min(d, ph.id === 'wettkampf' ? 25 : 45) : nachM ? Math.min(d, 45) : d }); });
    }
    const langM = !['erholung', 'wettkampf'].includes(ph.id) && !ph.minor && LANGLAUF[wm], ll = langM && list.find(l => l.sport === 'run' && l.kind === 'lang'); if (ll) { ll.dur = lauf ? langM : Math.max(ll.dur, ph.id === 'taper' ? Math.min(100, langM) : langM); ll.mar = true; }
    const total = list.length;
    // Schon Erledigtes und fest Verschobenes nicht noch einmal einplanen
    const have = sessions.filter(s => s.date >= week && s.date < from && active.includes(s.sport)).map(s => ({ sport: s.sport, dur: s.dur / 60 })).concat(fixed.filter(f => f.date >= from).map(f => ({ sport: f.sport, dur: f.dur, kind: f.kind })), opt.gone || []);
    for (const x of have) { const c = list.filter(l => l.sport === x.sport).sort((a, b) => (a.kind === x.kind ? -999 : Math.abs(a.dur - x.dur)) - (b.kind === x.kind ? -999 : Math.abs(b.dur - x.dur)))[0]; if (c) list.splice(list.indexOf(c), 1); }

    const days = [...Array(7)].map((_, i) => {
      const date = addDays(week, i), t = D[date], we = i > 4, ruh = races(st).some(x => { const n = diffDays(x.date, date); return n > 0 && n <= ({ sprint: 1, olympisch: 1, mittel: 3, lang: 6, marathon: 4 }[x.goal] || 1); }), open = t.cap > 0 && !ruh && date >= from && !inWeek.some(x => x.date === date);
      let win = [t.day];
      for (const e of busy.filter(e => e.date === date)) win = win.flatMap(([a, b]) => { const x = e.a - 45, y = e.b + 30; return y <= a || x >= b ? [[a, b]] : [[a, x], [y, b]].filter(([p, q]) => q - p >= 20); });
      return { i, date, we, t, cap: open ? t.cap : 0, win, items: [] };
    });
    const place = (d, dur, sport) => { const pf = d.t.prefs[sport] ?? d.t.pref; let best = null; for (const [a, b] of cut(d.win, d.t.win[sport])) if (b - a >= dur) { let s = Math.ceil(Math.min(Math.max(pf, a), b - dur) / 5) * 5; if (s + dur > b) s = Math.max(a, Math.floor((b - dur) / 5) * 5); const v = Math.abs(s - pf); if (s + dur <= b && (!best || v < best.v)) best = { s, v }; } return best; };
    const occupy = (d, s, dur) => { d.win = d.win.flatMap(([a, b]) => s >= b || s + dur <= a ? [[a, b]] : [[a, s - 90], [s + dur + 90, b]].filter(([p, q]) => q - p >= 20)); };
    for (const f of fixed) { const d = days.find(d => d.date === f.date); if (d) { d.items.push(f); d.cap = Math.max(0, d.cap - f.dur); if (f.at != null) occupy(d, f.at, f.dur); } }
    for (const x of inWeek) { const n = diffDays(week, x.date), eve = days[n - 1]; days[n].items.push({ id: 'race' + (x.id || ''), race: x.id, date: x.date, sport: 'race', kind: 'race', title: x.name || 'Wettkampf', dur: 0, rpe: 10, desc: (GOALS[x.goal] || goal).name + '. Viel Erfolg.' }); if (eve) eve.cap = Math.min(eve.cap, 30); }

    // Einen Ruhetag freihalten, wenn genug Tage offen sind
    const open = days.filter(d => d.cap > 0 && !d.items.length);
    if (open.length === 7 && list.length <= 12) { const free = d => d.win.reduce((t, [a, b]) => t + b - a, 0); open.filter(d => !d.we).sort((a, b) => a.cap - b.cap || a.t.win.swim.length - b.t.win.swim.length || free(a) - free(b))[0].cap = 0; }

    const hard = k => ['tempo', 'intervall', 'test'].includes(k), prio = x => (x.mar ? 5000 : 0) + (x.sport === 'bike' && days.some(d => d.t.fix) ? 2000 : 0) + (x.kind === 'lang' && x.sport !== 'swim' ? 1000 : hard(x.kind) ? 500 : 0) + (x.vor || 0) + x.dur;
    list.filter(x => x.sport === fs).sort((a, b) => b.dur - a.dur).forEach((x, n) => x.vor = !n ? 1500 : n === 1 && fs !== 'run' ? 700 : 0); // in knappen Wochen fällt der Schwerpunkt zuletzt weg
    list.sort((a, b) => prio(b) - prio(a));
    const miss = [], speeds = {}, base = Math.min(6, days.filter(d => d.t.cap > 0).length) || 1, usable = days.filter(d => (d.cap > 0 && d.win.length) || d.items.length).length;
    // Fallen Tage weg, fallen auch Einheiten weg. Nichts wird auf die übrigen Tage gestapelt.
    let quota = usable < base ? Math.max(1, Math.round(total * usable / base)) - fixed.filter(f => f.date >= from).length : 99;
    for (const s of active) speeds[s] = speedOf(sessions, s, st.level);
    for (const x of list) {
      let best = null;
      if (quota > 0) for (const d of days) {
        if (d.items.length > 1 || d.items.some(i => i.sport === x.sport)) continue;
        const room = Math.max(0, ...cut(d.win, d.t.win[x.sport]).map(([a, b]) => b - a)), dur = Math.floor(Math.min(x.dur, d.cap, room) / 5) * 5;
        if (dur < Math.min(MIN[x.sport], x.dur) || dur < x.dur * .5) continue;
        const p = place(d, dur, x.sport); if (!p) continue;
        const near = [days[d.i - 1], days[d.i + 1]].filter(Boolean).flatMap(n => n.items);
        let v = -d.items.length * 45 - (1 - dur / x.dur) * 140 - p.v / 25 - d.items.reduce((t, i) => t + i.dur, 0) / 6;
        if (d.items.some(i => i.sport === x.sport)) v -= 120;
        v -= near.filter(i => i.sport === x.sport).length * (x.sport === 'run' ? 22 : 12);
        if (x.sport === 'run' && near.some(i => i.mar)) v -= 90; // nach dem langen Marathonlauf ein Tag ohne Laufen
        if (hard(x.kind)) v -= near.filter(i => hard(i.kind)).length * 48 + d.items.filter(i => hard(i.kind)).length * 50;
        if (x.kind === 'lang' && x.sport !== 'swim') v += d.we ? (x.sport === 'bike' && d.t.fix ? 45 : 25) : d.t.free ? 12 : 0;
        if (x.sport !== 'swim' && d.t.win.swim.length) v -= 6; // Tage mit offenem Bad eher fürs Schwimmen lassen
        if (d.t.fix && x.sport !== 'bike' && d.t.win.bike.length) v -= 30; // Radtage möglichst frei fürs Rad lassen
        if (!best || v > best.v) best = { v, d, dur, s: p.s };
      }
      if (!best) { miss.push(x); continue; }
      quota--;
      const t = TYPES[x.sport][x.kind], { d, dur, s } = best;
      let desc = t[3].replace('{n}', Math.max(1, Math.floor((dur - 15) / 12))).replace('{m}', Math.max(3, Math.floor((dur - 25) / 6))).replace('{k}', Math.max(6, Math.floor((dur - 15) / 3)));
      if (x.sport === 'bike' && x.kind === 'lang' && ['aufbau', 'form'].includes(ph.id) && st.goal !== 'fitness' && !lauf) desc += ' Direkt danach 10 bis 15 min locker laufen, damit sich die Beine an den Wechsel gewöhnen.';
      d.items.push({ id: 'p' + d.i + x.sport[0] + x.kind[0] + Math.random().toString(36).slice(2, 6), date: d.date, ...(x.mar ? { mar: true } : {}), sport: x.sport, kind: x.kind, title: t[0], rpe: t[2], why: t[4], ...(fs === x.sport ? { fk: true } : {}), dur, at: s, dist: Math.round(speeds[x.sport] * dur / 60 * (x.sport === 'swim' ? 20 : 2)) / (x.sport === 'swim' ? 20 : 2), desc });
      d.cap -= dur; occupy(d, s, dur);
    }
    return { week, phase: ph.name, hours: Math.round(h * 10) / 10, items: days.flatMap(d => d.items.sort((a, b) => (a.at ?? 0) - (b.at ?? 0))), miss: miss.map(m => ({ sport: m.sport, title: TYPES[m.sport][m.kind][0], dur: m.dur })) };
  }

  /* Alles, was Training verhindert: Termine, ganze Tage, eigene Sperrzeiten, Schule */
  const isOff = e => /ferien|feiertag/i.test(e.title || '') || e.kind === 'feiertag' || e.kind === 'tag';
  const noSchool = e => /ferien|schulfrei/i.test(e.title || '') || e.kind === 'feiertag';
  const evKey = e => e.start + '|' + (e.title || '');
  const isFree = (e, st) => st.over?.[evKey(e)] ?? st.over?.['*|' + (e.title || '')] ?? (e.allDay ? isOff(e) || /anmeld|meldeschluss|erinner|\bfrist/i.test(e.title || '') : false); // Erinnerungen sperren keinen Tag
  const mins = s => { const m = /^(\d{1,2}):(\d\d)$/.exec(s || ''); return m && +m[1] < 25 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
  function schoolDay(date, st, cal, school) {
    if (school?.days && date >= school.from && date <= school.to) return school.days[date] || null;
    const i = (parse(date).getDay() + 6) % 7, t = i < 5 ? st.school?.[i] : null;
    if (!t || (cal?.events || []).some(e => e.allDay && noSchool(e) && e.start <= date && e.end >= date)) return null;
    return t;
  }
  function busyWeek(week, st, cal, blocks, school, all) { // all: auch erlaubte Termine, nur zur Anzeige
    const end = addDays(week, 6), out = [], full = (d, title) => out.push({ date: d, a: 0, b: 1440, k: 'ganz', title });
    for (const e of cal?.events || []) {
      if (e.allDay) { if (!isFree(e, st)) for (let d = e.start > week ? e.start : week; d <= end && d <= e.end; d = addDays(d, 1)) full(d, e.title || 'Ganztägig'); continue; }
      const a = new Date(e.start), b = new Date(e.end); if (isNaN(a) || isNaN(b) || b <= a) continue;
      const free = isFree(e, st); if (free && !all) continue;
      const da = iso(a), db = iso(b);
      for (let d = da > week ? da : week; d <= end && d <= db; d = addDays(d, 1)) { const s = d === da ? a.getHours() * 60 + a.getMinutes() : 0, t = d === db ? b.getHours() * 60 + b.getMinutes() : 1440; if (t > s) out.push({ date: d, a: s, b: t, k: 'termin', title: e.title || 'Termin', key: evKey(e), free }); }
    }
    for (const x of blocks || []) for (let d = x.from > week ? x.from : week; d <= end && d <= x.to; d = addDays(d, 1)) { if (x.days?.length && !x.days.includes((parse(d).getDay() + 6) % 7)) continue; if (x.a == null) full(d, x.note || 'Gesperrt'); else out.push({ date: d, a: x.a, b: x.b, k: 'sperre', title: x.note || 'Gesperrt', key: 'b:' + x.id }); }
    for (let i = 0; i < 7; i++) { const d = addDays(week, i), t = schoolDay(d, st, cal, school); if (t) out.push({ date: d, a: st.pref === 'morgens' ? t[0] : 0, s: t[0], b: t[1], k: 'schule', title: 'Schule' }); }
    out.days = Object.fromEntries([...Array(7)].map((_, i) => { const d = addDays(week, i); return [d, info(d, st, cal, school)]; }));
    return out;
  }
  const plus = (busy, ...x) => { const o = busy.concat(...x); o.days = busy.days; return o; };
  const sigOf = busy => { let h = 5381; for (const c of JSON.stringify([busy.map(b => [b.date, b.a, b.b]).sort(), Object.values(busy.days || {}).filter(d => d.free || d.hol || d.auf).map(d => d.auf ? d.date + '+' : d.date)])) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const clash = (i, busy) => busy.some(b => b.date === i.date && (b.k === 'ganz' || i.at == null || (i.at < b.b + 10 && i.at + i.dur > b.a - 10)) && (i.at != null || b.k === 'ganz'));
  /* Was eine Woche fürs Training wert ist: Schlüsseleinheiten zählen mehr, jede Sportart soll vorkommen */
  const worth = items => { const l = items.filter(i => i.sport !== 'race'); return l.reduce((t, i) => t + i.dur * (i.kind === 'lang' ? 1.6 : ['tempo', 'intervall', 'technik', 'test'].includes(i.kind) ? 1.4 : 1), 0) + 45 * new Set(l.map(i => i.sport)).size; };
  /* Ändert sich etwas, gibt es zwei Vorschläge: nur Betroffenes verschieben, oder den Rest der Woche neu ordnen. Der bessere gewinnt, im Zweifel der ruhigere. */
  function adapt(p, st, busy, sessions, today, now, opt = {}) {
    const past = p.items.filter(i => i.date < today), rest = p.items.filter(i => i.date >= today && i.sport !== 'race'), from = p.week > today ? p.week : today;
    const done = i => sessions.some(s => s.date === i.date && s.sport === i.sport), locked = i => i.force || done(i) || (i.date === today && i.at != null && i.at < now);
    const gone = (p.gone || []).concat(past.filter(i => !done(i)).map(i => ({ sport: i.sport, dur: i.dur, kind: i.kind }))), run = keep => build(p.week, st, busy, sessions, from, keep, { ...opt, now: p.week > today ? 0 : now, gone });
    const a = run(rest.filter(i => locked(i) || !clash(i, busy))), b = opt.calm ? a : run(rest.filter(i => locked(i) || (i.fixed && !clash(i, busy)))), n = worth(b.items) > worth(a.items) + 25 ? b : a;
    // gleiche Einheit behält ihre Kennung, damit sie im Kalender an den neuen Platz gleitet
    const free = rest.filter(i => !n.items.some(x => x.id === i.id)); for (const x of n.items) if (!rest.some(i => i.id === x.id)) { const k = free.findIndex(i => i.sport === x.sport && i.kind === x.kind); if (k >= 0) x.id = free.splice(k, 1)[0].id; }
    const old = new Map(rest.map(i => [i.id, i])); n.moved = n.items.filter(x => old.has(x.id) && (old.get(x.id).date !== x.date || old.get(x.id).at !== x.at)).length; n.added = n.items.filter(x => x.sport !== 'race' && !old.has(x.id)).length; n.lost = rest.filter(i => !n.items.some(x => x.id === i.id)).length;
    n.items = past.concat(n.items); n.gone = p.gone || []; return n;
  }
  /* Freie Uhrzeit an einem Tag suchen */
  function slot(date, dur, st, busy, items, sport) {
    const t = busy.days?.[date] || info(date, st, null, null), W = cut([t.day], sport ? t.win[sport] : [[0, 1440]]), pf = t.prefs[sport] ?? t.pref; let best = null;
    const all = busy.filter(b => b.date === date).map(b => [b.a - 45, b.b + 30]).concat(items.filter(i => i.date === date && i.at != null).map(i => [i.at - 60, i.at + i.dur + 60]));
    for (const [a, b] of W) for (let m = Math.ceil(a / 5) * 5; m + dur <= b; m += 5) if (!all.some(([x, y]) => m < y && m + dur > x) && (best == null || Math.abs(m - pf) < Math.abs(best - pf))) best = m;
    return best;
  }
  /* Wöchentliche Termine auffächern */
  const expand = cal => cal && { ...cal, events: (cal.events || []).flatMap(e => { if (!e.weekly) return [e]; const out = [], a = new Date(e.start), len = new Date(e.end) - a, skip = new Set(e.except || []); for (let n = 0; n < 60; n++) { const d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 7 * n, a.getHours(), a.getMinutes()), day = iso(d); if (day > e.until) break; if (skip.has(day)) continue; const z = new Date(+d + len), f = x => iso(x) + 'T' + pad(x.getHours()) + ':' + pad(x.getMinutes()) + ':00'; out.push({ start: f(d), end: f(z), title: e.title }); } return out; }) };

  const load = s => (s.dur || 0) / 60 * (s.rpe || (s.hr ? Math.min(9, Math.max(2, (s.hr - 90) / 10)) : 4));
  const form = (sessions, today, n) => {
    const by = {}; let first = today; for (const s of sessions) { by[s.date] = (by[s.date] || 0) + load(s); if (s.date < first) first = s.date; }
    const start = addDays(today, -n + 1), out = []; let f = 0, t = 0;
    for (let d = first < start ? first : start; d <= today; d = addDays(d, 1)) { const l = by[d] || 0; f += (l - f) / 42; t += (l - t) / 7; if (d >= start) out.push({ d, f, t }); }
    return out;
  };

  const text = (sport, kind, dur) => TYPES[sport][kind][3].replace('{n}', Math.max(1, Math.floor((dur - 15) / 12))).replace('{m}', Math.max(3, Math.floor((dur - 25) / 6))).replace('{k}', Math.max(6, Math.floor((dur - 15) / 3)));
  const make = (sport, kind, date, at, dur, st, sessions) => { const k = TYPES[sport][kind] ? kind : sport === 'swim' ? 'technik' : 'locker', t = TYPES[sport][k], v = speedOf(sessions, sport, st.level), g = sport === 'swim' ? 20 : 2; return { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date, sport, kind: k, title: t[0], rpe: t[2], why: t[4], dur, at, dist: Math.round(v * dur / 60 * g) / g, desc: text(sport, k, dur), fixed: true }; };
  /* Andere Plätze für eine Einheit in derselben Woche, beste zuerst */
  function spots(item, p, st, busy, today, now) {
    const rest = p.items.filter(i => i.id !== item.id), out = [], hard = k => ['tempo', 'intervall'].includes(k);
    for (let n = 0; n < 7; n++) {
      const date = addDays(p.week, n), on = rest.filter(i => i.date === date); const T = busy.days?.[date] || info(date, st, null, null); if (date < today || !T.cap || on.length > 1 || on.some(i => i.sport === 'race') || busy.some(b => b.date === date && b.k === 'ganz')) continue;
      const bz = plus(busy, date === today ? { date, a: 0, b: now } : [], date === item.date && item.at != null ? { date, a: item.at - 30, b: item.at + item.dur + 30 } : []), at = slot(date, item.dur, st, bz, rest, item.sport); if (at == null) continue;
      const near = rest.filter(i => Math.abs(diffDays(date, i.date)) === 1), used = on.reduce((t, i) => t + i.dur, 0);
      out.push({ date, at, v: -on.length * 40 - on.filter(i => i.sport === item.sport).length * 80 - near.filter(i => i.sport === item.sport).length * 15 - (hard(item.kind) ? near.filter(i => hard(i.kind)).length * 25 : 0) - Math.max(0, used + item.dur - T.cap) / 2 - Math.abs(diffDays(item.date, date)) * 3 });
    }
    return out.sort((a, b) => b.v - a.v);
  }
  /* Einheit auf einen festen Platz legen, der Rest weicht aus */
  function put(p, id, ch, st, busy, sessions, today, now, opt) {
    const n = JSON.parse(JSON.stringify(p)), i = n.items.find(x => x.id === id); if (!i) return null; const d0 = i.dur; Object.assign(i, ch, { fixed: true });
    if (i.dur !== d0) { const run = i.desc.indexOf(' Direkt danach'); i.dist = Math.round((i.dist || 0) * i.dur / d0 * 20) / 20; i.desc = text(i.sport, i.kind, i.dur) + (run > 0 ? i.desc.slice(run) : ''); }
    const hit = clash(i, busy); i.force = true; const q = adapt(n, st, plus(busy, { date: i.date, a: i.at - 20, b: i.at + i.dur + 20, k: 'neu' }), sessions, today, now, { ...opt, calm: true }); q.items.find(x => x.id === id).force = hit; q.items.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at ?? 0) - (b.at ?? 0)); return q;
  }

  root.P = { make, races, mainRace, phaseFor, noSchool, text, SPEED, iso, parse, addDays, diffDays, monday, weekNo, hm, GOALS, DEF, TYPES, phaseOf, weekHours, build, busyWeek, schoolDay, isFree, isOff, evKey, sigOf, clash, adapt, slot, spots, sun, ort, info, expand, spans, POOL, poolOpen, V: 11, put, mins, speedOf, load, form };
})(typeof window === 'undefined' ? globalThis : window);
