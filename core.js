/* Daten, Auswahl, Speichern, Plan, Import. Alle Skripte teilen sich denselben Geltungsbereich. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { iso, parse, addDays, diffDays, monday, weekNo, hm, GOALS, DEF } = P;
const today = () => iso(new Date());
const nf = (n, d = 1) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
const num = (v, big) => { let t = String(v ?? '').trim().replace(/\s/g, ''); if (t.includes(',') || big && /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); const n = parseFloat(t); return isFinite(n) ? n : 0; };
const FULL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], wd = d => WD[(parse(d).getDay() + 6) % 7];
const dm = d => { const x = parse(d); return x.getDate() + '.' + (x.getMonth() + 1) + '.'; };
const dur = min => { min = Math.round(min); const h = Math.floor(min / 60); return h ? h + ':' + String(min % 60).padStart(2, '0') + ' h' : min + ' min'; };
const ms = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const IC = {
  woche: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  statistik: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',
  run: '<circle cx="15" cy="4.2" r="1.9"/><path d="M6 10l4-3 4 1.5-2.5 5.5 3.5 2.5V22M11.5 14L9 18l-5 .5M14 8.5l2 3 3.5.5"/>',
  bike: '<circle cx="5.5" cy="16.5" r="4"/><circle cx="18.5" cy="16.5" r="4"/><path d="M5.5 16.5L9 9h7l2.5 7.5M9 9l3.5 7.5L16 9M16 9l-1-3h3M7.5 7H10"/>',
  swim: '<circle cx="17.5" cy="8" r="2"/><path d="M3 13l7-6 5.500 6M2 17c2 0 2-1.500 4-1.500S8 17 10 17s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 4-1.500M2 21c2 0 2-1.500 4-1.500S8 21 10 21s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 4-1.500"/>',
  gesund: '<path d="M12 20.500S3.500 15.500 3.500 9.500A4.500 4.500 0 0 1 12 7.500a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/><path d="M7 12h2.500l1.500-2.500 2 4.500 1.200-2H17"/>',
  helfer: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.700"/><circle cx="8" cy="17" r="2.700"/>',
  race: '<path d="M5 22V3M5 4h13l-3 4 3 4H5"/>', plus: '<path d="M12 4v16M4 12h16"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', check: '<path d="M4 12.500l5.500 5.500L20 6.500"/>',
  l: '<path d="M15 5l-7 7 7 7"/>', r: '<path d="M9 5l7 7-7 7"/>', neu: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>', wunsch: '<path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/>',
  pokal: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H3.500c0 3.500 1.500 5 4 5M17 5h3.500c0 3.500-1.500 5-4 5M12 14v4M8 21c0-2 1.500-3 4-3s4 1 4 3z"/>', ziel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  ort: '<path d="M12 21.500s7-6.200 7-11.500a7 7 0 0 0-14 0c0 5.300 7 11.500 7 11.500z"/><circle cx="12" cy="10" r="2.500"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', uhr: '<rect x="6" y="6" width="12" height="12" rx="4"/><path d="M9 6l.6-3.500h4.800L15 6M9 18l.6 3.500h4.800L15 18M12 9.500V12l1.500 1"/>', farbe: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>', sperre: '<circle cx="12" cy="12" r="9"/><path d="M5.800 5.800l12.400 12.400"/>', schule: '<path d="M12 4L2 9l10 5 10-5zM6 11.500V17c2 2 4 3 6 3s4-1 6-3v-5.500M22 9v6"/>', zeit: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  senden: '<path d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/>', stopp: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>', bild: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="10" r="1.500"/><path d="M4 17l5-4.500 3.500 3 3.500-4 4 4.500"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', test: '<path d="M4 19a9 9 0 1 1 16 0M12 15l4-6"/><circle cx="12" cy="15.500" r="1.500"/>', umzug: '<path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/>', haus: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>', koffer: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M9 8V5h6v3M3 13h18"/>', berg: '<path d="M2 19l7-12 4.500 7 2.500-4 6 9z"/>', mond: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>', mehr: '<circle cx="5" cy="12" r="1.500" fill="currentColor"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/><circle cx="19" cy="12" r="1.500" fill="currentColor"/>', funke: '<path d="M12 3c.7 5 3.300 7.800 9 9-5.700 1.200-8.300 4-9 9-.7-5-3.300-7.800-9-9 5.700-1.200 8.300-4 9-9z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const SP = {
  run: { name: 'Laufen', one: 'Lauf', places: ['Draußen', 'Bahn', 'Laufband'] },
  bike: { name: 'Radfahren', one: 'Radfahrt', places: ['Straße', 'Gelände', 'Rolle (Indoor)'] },
  swim: { name: 'Schwimmen', one: 'Schwimmen', places: ['Halle 25 m', 'Halle 50 m', 'Freibad', 'Freigewässer'] }
};
const distS = (s, km) => s === 'swim' ? nf(km * 1000, 0) + ' m' : nf(km, 1) + ' km';
const paceV = s => !s.dist || !s.dur ? 0 : s.sport === 'bike' ? s.dist / (s.dur / 3600) : s.dur / s.dist / (s.sport === 'swim' ? 10 : 1);
const paceF = (sp, v) => !v ? '–' : sp === 'bike' ? nf(v) + ' km/h' : ms(v) + (sp === 'swim' ? ' /100 m' : ' /km');
const paceS = (sp, v) => sp === 'bike' ? nf(v) : ms(v);
const HE = {
  sleep: ['Schlaf', 'h', v => ms(v * 60), 'Stunden'], rhr: ['Ruhepuls', 'bpm', v => nf(v, 0), 'Schläge pro Minute'], hrv: ['HRV', 'ms', v => nf(v, 0), 'Millisekunden'], steps: ['Schritte', '', v => nf(v, 0), 'Schritte am Tag'],
  stress: ['Stress', '', v => nf(v, 0), 'Wert von 0 bis 100'], battery: ['Body Battery', '', v => nf(v, 0), 'Höchstwert des Tages'], vo2: ['VO₂max', '', v => nf(v), 'ml/kg/min'], weight: ['Gewicht', 'kg', v => nf(v), 'Kilogramm']
};
const HUE = { neutral: ['Neutral', '#b9c0c7'], blau: ['Blau', '#3d97f5'], tuerkis: ['Türkis', '#27b8ac'], gruen: ['Grün', '#3fb868'], orange: ['Orange', '#f2743a'], rot: ['Rot', '#ee5460'], violett: ['Violett', '#8f79f2'] };

const COL = { swim: 0, bike: 0, run: 0 }; for (const k in COL) COL[k] = ['var(--t4)', 'var(--t5)', 'var(--t3)', 'var(--fg)'];
/* Zustand */
const S = { view: '', week: monday(today()), st: { ...DEF }, stSaved: false, own: {}, imp: {}, plans: {}, health: {}, cal: null, school: null, blocks: [], fresh: new Set(), wishes: [], chat: [], merk: [], ready: false, off: false };
/* Entfernte Termine bleiben weg, auch nach dem nächsten Kalender-Abgleich. S.cal liefert nur, was angezeigt werden soll. */
const tn = t => String(t || '').trim().toLowerCase(), wegKey = e => String(e.start).slice(0, 10) + '|' + tn(e.title);
{ let all = null, w0, a0, out = null; Object.defineProperty(S, 'cal', { set: v => all = v, get() { const w = S.st.weg; if (all !== a0 || w !== w0) { a0 = all; w0 = w; const x = new Set(w || []); const raus = e => x.has(wegKey(e)) || x.has('*|' + tn(e.title)), E = all?.events || []; out = all && x.size ? { ...all, events: E.filter(e => !raus(e)), offen: new Set(E.filter(e => !e.allDay && raus(e)).map(e => iso(new Date(e.start)))) } : all; } return out; } }); }
/* Kalendereinträge, die zu einem Wettkampf gehören, auch die Erinnerung an die Anmeldung */
const zuRennen = r => { const allg = /^(triathlon|marathon|halbmarathon|sprint|lauf|wettkampf|cup|distanz|mein|stadt)$/, w = tn(r.name + ' ' + (r.ort || '').split(',').pop()).split(/[^a-zäöüß]+/).filter(x => x.length > 3 && !allg.test(x)); return (S.cal?.events || []).filter(e => !e.kind && /triathlon|marathon|lauf|wettkampf|rennen|anmeld|meldeschluss/i.test(e.title || '') && (e.allDay && e.start === r.date || tn(e.title).split(/[^a-zäöüß]+/).some(x => w.includes(x)))); };
let ov = null, D = {}, from = null, db = null, sampleApi = null, mcp = null, dl = null, undo = null;
const sessions = () => S._s ||= (() => { const m = {}; for (const d of Object.values(S.imp)) for (const x of d.items || []) if (x?.id) m[x.id] = x; for (const [id, x] of Object.entries(S.own)) m[id] = { ...x, id }; return Object.values(m).filter(x => !x.deleted && SP[x.sport] && x.date).sort((a, b) => b.date < a.date ? -1 : b.date > a.date ? 1 : 0); })();
const healthDays = () => { const o = {}; for (const m of Object.values(S.health)) Object.assign(o, m.days || {}); return o; };
const hist = k => Object.entries(healthDays()).filter(([, v]) => v?.[k] > 0).map(([d, v]) => ({ d, v: Number(v[k]) })).sort((a, b) => a.d < b.d ? -1 : 1);
const bySport = s => sessions().filter(x => x.sport === s);
const plan = w => S.plans[w];
const doneMap = date => { const pool = sessions().filter(s => s.date === date), m = {}; for (const i of plan(monday(date))?.items || []) if (i.date === date) { const k = pool.findIndex(s => s.sport === i.sport); if (k >= 0) m[i.id] = pool.splice(k, 1)[0]; } return { m, extra: pool }; };
const sumW = (w, f = () => true) => sessions().filter(s => s.date >= w && s.date < addDays(w, 7) && f(s));
const hrs = l => l.reduce((t, s) => t + (s.dur || 0), 0) / 3600, kms = l => l.reduce((t, s) => t + (s.dist || 0), 0);

/* Speichern: eine Schreibaktion nach der anderen */
let q = Promise.resolve();
const write = (f, still) => { if (!still) KI.rev++; const p = q.then(async () => { if (!db) throw { code: 'off' }; try { return await f(); } catch (e) { if (!['unavailable', 'resource_exhausted'].includes(e?.code)) throw e; await new Promise(r => setTimeout(r, e.code === 'unavailable' ? 900 : 2500)); return f(); } }); q = p.catch(() => { }); return p.catch(e => { toast(e?.code === 'quota_exceeded' ? 'Speicher voll. Lösche alte Einheiten.' : 'Nicht gespeichert. Prüfe die Verbindung.'); throw e; }); };
const clean = o => JSON.parse(JSON.stringify(o));
const saveSet = ch => { S.st = { ...S.st, ...ch }; S.stSaved = true; look(); const d = clean(S.st); return write(() => db.doc('config/settings').set(d)); };
const savePlan = p => { S.plans[p.week] = p; const d = clean(p); return write(() => db.doc('plan/' + p.week).set(d)); };
const saveHealth = (date, ch) => { const id = date.slice(0, 7), cur = clean(S.health[id] || { days: {} }); cur.days[date] = { ...cur.days[date], ...ch }; S.health[id] = cur; return write(async () => { const r = db.doc('health/' + id), s = await r.get(); await (s.exists ? r.update({ days: { [date]: ch } }) : r.set({ days: { [date]: ch } })); }); };
const weeksData = (n, f) => { const w = monday(today()); return [...Array(n)].map((_, i) => { const a = addDays(w, -7 * (n - 1 - i)); return { l: 'KW ' + weekNo(a), v: f(sumW(a)) }; }); };
const busyOf = w => P.busyWeek(w, S.st, S.cal, S.blocks, S.school);
const nextItem = s => Object.values(S.plans).flatMap(p => p.items).filter(i => (!s || i.sport === s) && i.date >= today() && i.sport !== 'race' && !doneMap(i.date).m[i.id]).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0))[0];
const dayName = d => d === today() ? 'Heute' : d === addDays(today(), 1) ? 'Morgen' : wd(d) + ' ' + dm(d);
const mon = d => parse(d).toLocaleDateString('de-DE', { month: 'long' });
const best = s => { const l = bySport(s), mx = (f, a = l) => a.reduce((m, x) => f(x) > (m ? f(m) : 0) ? x : m, null), min = s === 'swim' ? .4 : s === 'run' ? 3 : 10; return { far: mx(x => x.dist), long: mx(x => x.dur), fast: mx(x => x.dist / x.dur, l.filter(x => x.dist >= min && x.dur)) }; };
const itemOf = id => Object.values(S.plans).flatMap(p => p.items).find(i => i.id === id);
const spotsOf = i => { const w = monday(i.date); return P.spots(i, plan(w), S.st, busyOf(w), today(), nowMin()); };
const hint = i => { const L = P.sun(i.date); if (i.sport === 'swim') { const o = P.poolOpen(i.date, S.st, P.info(i.date, S.st, S.cal, S.school).hol); return o.length ? 'Hallenbad offen: ' + o.map(([a, b]) => hm(a) + ' bis ' + hm(b)).join(' und ') + ' Uhr.' : 'Das Hallenbad hat an dem Tag zu.'; } return i.sport === 'bike' ? `Hell von ${hm(L.rise)} bis ${hm(L.set)} Uhr.` : `Sonnenuntergang ${hm(L.set)}, dunkel ab ${hm(L.dusk)} Uhr.`; };
const on1 = (p, d, id) => { const l = p.items.filter(x => x.date === d && x.id !== id); return l.length ? 'nach oder vor ' + SP[l[0].sport].name : 'sonst frei'; };
/* Plan */
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + 20; };
const WEEKS = 20, weeksAhead = () => Math.min(45, Math.max(WEEKS, ...P.races(S.st).map(r => Math.ceil(diffDays(monday(today()), r.date) / 7) + 2))), horizon = () => { const w = monday(today()); return [...new Set([...Array(weeksAhead())].map((_, i) => addDays(w, 7 * i)).concat(Object.keys(S.plans)))].filter(x => addDays(x, 6) >= today()).sort(); };
const optOf = () => ({ this: monday(today()), start: Object.keys(S.plans).sort()[0] || monday(today()) });
function makePlan(w, halten) { // halten: gelöschte Einheiten bleiben gelöscht
  const weg = halten && plan(w)?.gone || [];
  const t = today(), f = w > t ? w : t, old = plan(w)?.items || [], busy = busyOf(w), past = old.filter(i => i.date < f), dm0 = doneMap(t).m, fixed = old.filter(i => i.sport !== 'race' && i.date >= f && (i.date === t && (dm0[i.id] || i.at != null && i.at < nowMin()) || i.fixed && (i.force || !P.clash(i, busy))));
  if (plan(w) && plan(w).v !== P.V) for (const i of fixed.slice()) if (i.sport === 'bike' && busy.days[i.date].fix && !i.force) { const at = P.slot(i.date, i.dur, S.st, busy, fixed.filter(x => x !== i), 'bike'); if (at == null) fixed.splice(fixed.indexOf(i), 1); else fixed[fixed.indexOf(i)] = { ...i, at }; }
  const p = P.build(w, S.st, busy, sessions(), f, fixed, { ...optOf(), gone: weg, now: w > t ? 0 : nowMin() }); p.items = past.concat(p.items); p.gone = weg; p.at = Date.now(); p.sig = P.sigOf(busy); p.v = P.V;
  // gleiche Einheit behält ihre Kennung: erst gleicher Tag, dann gleiche Art
  const free = old.filter(i => i.date >= f && i.sport !== 'race' && !p.items.some(x => x.id === i.id)), take = (x, g) => { const k = free.findIndex(i => i.sport === x.sport && g(i)); if (k < 0) return false; x.id = free.splice(k, 1)[0].id; return true; }, neu = p.items.filter(x => x.sport !== 'race' && x.date >= f && !old.some(i => i.id === x.id));
  neu.filter(x => !take(x, i => i.date === x.date)).filter(x => !take(x, i => i.kind === x.kind)).forEach(x => take(x, () => true)); return p;
}
const same = (a, b) => { const f = p => JSON.stringify([p.items, p.phase, p.sig, p.v]); return a && b && f(a) === f(b); };
/* Was ist nach einer Änderung dazugekommen? Zählt pro Woche nur echten Zuwachs */
const stand = () => Object.fromEntries(horizon().map(w => [w, (plan(w)?.items || []).filter(i => i.sport !== 'race' && i.date >= today())]));
function neuSeit(v) { const o = []; for (const w of horizon()) { const a = v[w] || [], b = (plan(w)?.items || []).filter(i => i.sport !== 'race' && i.date >= today()), n = b.length - a.length; if (n > 0) o.push(...b.filter(i => !a.some(x => x.id === i.id)).slice(0, n)); } return o; }
const neuText = l => !l.length ? 'Keine neue Einheit nötig, dein Plan passt schon' : l.length > 3 ? `${l.length} neue Einheiten eingeplant` : 'Neu eingeplant: ' + l.map(i => `${i.title}, ${dayName(i.date)}${i.at != null ? ' ' + hm(i.at) : ''}`).join(' und ');
const missT = p => !p.miss.length ? '' : p.miss.length === 1 ? 'Eine Einheit entfällt, sie passt nicht in deine Zeit.' : p.miss.length + ' Einheiten entfallen, sie passen nicht in deine Zeit.';
function replan(still) { for (const x of horizon()) { const p = makePlan(x, true); if (!same(p, plan(x))) savePlan(p).catch(() => { }); } if (!still) render(); }
/* Läuft bei jeder Änderung an Terminen, Schule oder Sperrzeiten und füllt die nächsten 20 Wochen auf */
function auto(still) {
  if (!S.ready || !S.stSaved || S.fresh.size < NEED) return; let moved = 0, n = 0, fresh = 0, plusN = 0, lost = 0;
  for (const x of horizon()) {
    const p = plan(x), busy = busyOf(x), sig = P.sigOf(busy); if (p?.sig === sig && p.v === P.V) continue;
    let q; if (!p || p.v !== P.V) { q = makePlan(x); fresh++; } else { q = P.adapt(p, S.st, busy, sessions(), today(), nowMin(), optOf()); moved += q.moved; plusN += q.added; lost += q.lost; delete q.moved; delete q.added; delete q.lost; q.at = Date.now(); q.sig = sig; q.v = P.V; n++; } savePlan(q).catch(() => { });
  }
  if (still) return n + fresh; if (fresh > 2) toast('Dein Plan steht bis ' + dm(addDays(horizon().pop(), 6))); else if (n) { const t = [[moved, 'verlegt'], [plusN, 'dazu'], [lost, 'entfallen']].filter(x => x[0]).map(x => x.join(' ')); toast(t.length ? 'Plan angepasst: ' + t.join(', ') : 'Plan passt weiter zu deinen Terminen'); } return n;
}

const LIM = { hours: [1, 25], radius: [0, 44], line: [1, 6], size: [.85, 1.3], glow: [0, 2] }, ENUM = { goal: Object.keys(GOALS), level: ['einsteiger', 'geuebt', 'erfahren'], pref: ['morgens', 'mittags', 'abends'], hue: Object.keys(HUE), theme: ['dunkel', 'hell'], motion: ['lebendig', 'ruhig'], look: ['ton', 'schwarz'], stil: ['freundlich', 'direkt', 'motivierend'] };
function valid(c) {
  const o = {}; if (!c || typeof c !== 'object') return o;
  for (const k in LIM) if (typeof c[k] === 'number') o[k] = Math.min(LIM[k][1], Math.max(LIM[k][0], c[k]));
  for (const k in ENUM) if (ENUM[k].includes(c[k])) o[k] = c[k];
  if (c.race === '' || /^\d{4}-\d\d-\d\d$/.test(c.race)) o.race = c.race;
  if (c.freq && typeof c.freq === 'object') { o.freq = { ...S.st.freq }; for (const s in SP) if (Number.isFinite(c.freq[s])) o.freq[s] = Math.min(7, Math.max(0, Math.round(c.freq[s]))); }
  if (Array.isArray(c.days) && c.days.length === 7 && c.days.every(Number.isFinite)) o.days = c.days.map(x => Math.min(360, Math.max(0, Math.round(x / 15) * 15)));
  if (c.ride && Array.isArray(c.ride.days) && c.ride.days.every(d => Number.isInteger(d) && d >= 0 && d < 7)) o.ride = { days: [...new Set(c.ride.days)].sort(), at: Number.isFinite(c.ride.at) ? Math.min(1200, Math.max(360, c.ride.at)) : 735, until: /^(licht|\d{4}-\d\d-\d\d)$/.test(c.ride.until) ? c.ride.until : '' };
  if (Array.isArray(c.pool) && c.pool.length === 7 && c.pool.every(x => typeof x === 'string' && (!x.trim() || P.spans(x).length === x.split(/[,;]+/).length))) o.pool = c.pool;
  if (Array.isArray(c.school) && c.school.length === 5) o.school = c.school.map(t => Array.isArray(t) && t.length === 2 && t.every(Number.isFinite) && t[0] >= 0 && t[1] > t[0] && t[1] <= 1440 ? t : null);
  return o;
}
const mkBlock = x => { const ok = d => /^\d{4}-\d\d-\d\d$/.test(d || ''); if (!x || !ok(x.von)) return null; const to = ok(x.bis) && x.bis >= x.von ? x.bis : x.von; if (diffDays(x.von, to) > 370) return null; let a = P.mins(x.ab), b = P.mins(x.ende); if (a == null && b == null) a = b = null; else { a ??= 0; b ??= 1440; if (b <= a) return null; } const days = Array.isArray(x.tage) ? x.tage.filter(d => Number.isInteger(d) && d >= 0 && d < 7) : []; return { id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), from: x.von, to, a, b, days: days.length ? days : null, note: String(x.grund || '').slice(0, 60) }; };
const addBlock = b => { S.blocks = S.blocks.filter(x => x.id !== b.id).concat(b); const { id, ...d } = b; return write(() => db.doc('blocks/' + id).set(clean(d))); };
const dropBlock = id => { S.blocks = S.blocks.filter(x => x.id !== id); return write(() => db.doc('blocks/' + id).delete()); };
/* Import */
const sportOf = t => { t = String(t || '').toLowerCase(); return /swim|schwimm/.test(t) ? 'swim' : /ride|bike|cycl|rad|biking|velo/.test(t) ? 'bike' : /run|lauf|laufen|jog/.test(t) && !/ski/.test(t) ? 'run' : null; };
const secs = v => { if (typeof v === 'number') return v; const p = String(v || '').split(':').map(x => parseFloat(x.replace(',', '.')) || 0); return p.length > 1 ? p.reduce((t, x) => t * 60 + x, 0) : num(v); };
const isoOf = v => { const s = String(v || ''), m = s.match(/^(\d{4}-\d\d-\d\d)(?!T.*Z)/) || s.match(/^(\d{4}-\d\d-\d\d)$/); if (m) return m[1]; const d = new Date(s); return isNaN(d) ? '' : iso(d); };
const uniq = l => { const all = sessions(), ids = new Set(all.map(x => x.id)); return l.filter(x => x && x.sport && x.date && x.dur > 0 && !ids.has(x.id) && !all.some(a => a.date === x.date && a.sport === x.sport && Math.abs(a.dur - x.dur) < Math.max(90, x.dur * .06))); };
const csv = t => { const f = t.split(/\r?\n/)[0], sep = (f.match(/;/g) || []).length > (f.match(/,/g) || []).length ? ';' : ','; const rows = []; let r = [], c = '', qd = false; for (let i = 0; i < t.length; i++) { const x = t[i]; if (qd) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else qd = false; } else c += x; } else if (x === '"') qd = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c.replace(/\r$/, '')); rows.push(r); r = []; c = ''; } else c += x; } if (c || r.length) { r.push(c); rows.push(r); } return rows; };
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
function fromCsv(t) {
  const [h, ...rows] = csv(t.replace(/^\uFEFF/, '')); if (!h) return []; const H = h.map(x => x.trim().toLowerCase()), col = (...n) => { for (const x of n) { const i = H.indexOf(x); if (i >= 0) return i; } return -1; };
  const strava = H.includes('activity id'), T = col('activity type', 'aktivitätstyp', 'aktivitätsart'), Da = col('date', 'datum', 'activity date', 'datum der aktivität'), Di = col('distance', 'distanz'), Ti = col('moving time', 'time', 'zeit', 'verstrichene zeit', 'elapsed time', 'bewegungszeit'), Hr = col('avg hr', 'ø herzfrequenz', 'ø hf', 'average heart rate', 'durchschnittliche herzfrequenz');
  if (T < 0 || Da < 0 || Ti < 0) return []; const comma = rows.some(r => /^\d+,\d{2}$/.test(r[Di] || ''));
  const dz = v => { let s = String(v || '').trim(); if (comma) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, ''); return parseFloat(s) || 0; };
  return rows.map(r => { const sport = sportOf(r[T]); if (!sport) return null; let d = dz(r[Di]); if (sport === 'swim' && d > 40) d /= 1000; const date = isoOf(r[Da]); return { id: (strava ? 's' : 'g') + hash(r[Da] + r[T]), sport, date, dist: Math.round(d * 1000) / 1000, dur: Math.round(secs(r[Ti])), hr: Hr >= 0 ? Math.round(num(r[Hr])) || null : null, src: strava ? 'strava' : 'garmin', place: /indoor|virtual|laufband|treadmill|hallen|becken|lap|pool/i.test(r[T]) ? 'Indoor' : /freiwasser|open.water/i.test(r[T]) ? 'Freigewässer' : '' }; });
}
function fromXml(t) {
  const x = new DOMParser().parseFromString(t, 'text/xml'), tag = (e, n) => [...e.getElementsByTagNameNS('*', n)], txt = (e, n) => tag(e, n)[0]?.textContent;
  if (tag(x, 'TrainingCenterDatabase').length) return tag(x, 'Activity').map(a => { const id = txt(a, 'Id'), laps = tag(a, 'Lap'), own = (l, n) => +([...l.children].find(c => c.localName === n)?.textContent || 0), sp = a.getAttribute('Sport'), dist = laps.reduce((s, l) => s + own(l, 'DistanceMeters'), 0) / 1000, d = laps.reduce((s, l) => s + own(l, 'TotalTimeSeconds'), 0), v = dist / (d / 3600 || 1); return { id: 'g' + hash(id), sport: sportOf(sp) || (v < 6 ? 'swim' : v < 18 ? 'run' : 'bike'), date: iso(new Date(id)), dist: Math.round(dist * 1000) / 1000, dur: Math.round(d), src: 'garmin' }; });
  return tag(x, 'trk').map(k => { const p = tag(k, 'trkpt').map(e => [+e.getAttribute('lat') * Math.PI / 180, +e.getAttribute('lon') * Math.PI / 180, new Date(txt(e, 'time'))]); if (p.length < 2 || isNaN(p[0][2])) return null; let d = 0; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], h = Math.sin((b[0] - a[0]) / 2) ** 2 + Math.cos(a[0]) * Math.cos(b[0]) * Math.sin((b[1] - a[1]) / 2) ** 2; d += 12742 * Math.asin(Math.sqrt(h)); } const s = (p[p.length - 1][2] - p[0][2]) / 1000, v = d / (s / 3600); return { id: 'g' + hash(p[0][2].toISOString()), sport: sportOf(txt(k, 'type')) || (v < 5 ? 'swim' : v < 18 ? 'run' : 'bike'), date: iso(p[0][2]), dist: Math.round(d * 1000) / 1000, dur: Math.round(s), src: 'garmin' }; });
}
async function readFiles(fs) { if (fs.length === 1 && /\.json$/i.test(fs[0].name)) return umzugLesen(await fs[0].text()); let l = []; for (const f of fs) { const t = await f.text(); l = l.concat(/\.csv$/i.test(f.name) ? fromCsv(t) : fromXml(t)); } const u = uniq(l); if (!ov) return; D.preview = u.length ? u.sort((a, b) => a.date < b.date ? 1 : -1) : null; D.msg = u.length ? '' : l.filter(Boolean).length ? 'Alle Einheiten aus der Datei sind schon da.' : 'In der Datei habe ich keine Läufe, Radfahrten oder Schwimmeinheiten gefunden.'; draw(); }
async function takePreview() { const l = D.preview || [], by = {}; for (const x of l) (by[x.date.slice(0, 7)] ||= []).push(clean(x)); D.preview = null; for (const m in by) { const cur = S.imp[m]?.items || [], ids = new Set(by[m].map(x => x.id)); S.imp[m] = { items: cur.filter(x => !ids.has(x.id)).concat(by[m]) }; await write(() => db.doc('imports/' + m).set(clean(S.imp[m]))); } S._s = null; close(); toast(l.length === 1 ? 'Eine Einheit übernommen' : l.length + ' Einheiten übernommen'); }
const findList = o => { let b = null; const go = (x, n) => { if (!x || n > 6 || typeof x !== 'object') return; if (Array.isArray(x)) { if (x.length && x.some(y => y && typeof y === 'object' && Object.keys(y).some(k => /sport|type/i.test(k)) && Object.keys(y).some(k => /dist|time|duration/i.test(k)))) { if (!b || x.length > b.length) b = x; return; } x.forEach(y => go(y, n + 1)); } else Object.values(x).forEach(y => go(y, n + 1)); }; go(o, 0); return b; };
function normStrava(a) {
  const g = (...k) => { for (const x of k) { const v = x.split('.').reduce((o, p) => o?.[p], a); if (v != null && v !== '') return v; } }, sport = sportOf(g('sport_type', 'sportType', 'type', 'sport', 'activity_type')); if (!sport) return null;
  let d = g('distance', 'distance_m', 'distance_meters', 'distanceMeters', 'summary.distance'), t = g('moving_time', 'movingTime', 'moving_time_seconds', 'elapsed_time', 'elapsedTime', 'duration', 'summary.moving_time'), km = g('distance_km', 'distanceKm'), date = isoOf(g('start_date_local', 'startDateLocal', 'start_local', 'start_date', 'startDate', 'date', 'start_time'));
  if (d && typeof d === 'object') d = d.value; if (t && typeof t === 'object') t = t.value;
  const dist = km != null ? num(km) : typeof d === 'string' && /km/i.test(d) ? num(d) : num(d) / 1000, sec = secs(t); return { id: 's' + (g('id', 'activity_id', 'activityId') ?? hash(date + sport + sec)), sport, date, dist: Math.round(dist * 1000) / 1000, dur: Math.round(sec), hr: Math.round(num(g('average_heartrate', 'averageHeartrate', 'avg_hr'))) || null, src: 'strava', t: (m => m ? +m[1] * 60 + +m[2] : null)(/T(\d\d):(\d\d)/.exec(String(g('start_date_local', 'startDateLocal', 'start_local') || ''))), note: String(g('name', 'title') || '').slice(0, 120), place: g('trainer') === true ? 'Indoor' : '' };
}
const MERR = { server_not_connected: 'Strava ist noch nicht mit deinem Claude-Konto verbunden. Öffne in Claude die Einstellungen, dann Konnektoren, und verbinde Strava.', needs_reauth: 'Die Strava-Anmeldung ist abgelaufen. Verbinde Strava in den Claude-Einstellungen unter Konnektoren neu.', approval_required: 'Claude braucht deine Zustimmung. Tippe noch einmal und erlaube den Zugriff.', not_in_manifest: 'Der Zugriff auf Strava wurde für diese App nicht erlaubt.', consent_required: 'Der Zugriff auf Strava wurde für diese App nicht erlaubt.', rate_limited: 'Zu viele Anfragen. Versuch es in ein paar Minuten wieder.', server_unavailable: 'Strava antwortet gerade nicht. Versuch es gleich noch einmal.' };
async function strava() {
  if (D.busy) return; D.busy = 1; D.msg = ''; draw(); const d = D;
  try { if (!mcp) throw { code: 'server_not_connected' }; const r = await mcp.callTool('Strava', 'list_activities', {}, { cache: false }); const src = [r.structuredContent, r.payload, ...(r.content || []).map(c => { try { return JSON.parse(c.text); } catch { return null; } })]; let l = null; for (const s of src) if ((l = findList(s))) break; const u = uniq((l || []).map(normStrava)).filter(x => x.dist > 0 || x.dur > 0); d.preview = u.length ? u : null; d.msg = u.length ? '' : l ? 'Alles schon da. Keine neuen Einheiten in Strava.' : 'Strava hat geantwortet, aber ich konnte keine Einheiten lesen. Sag Claude im Chat Bescheid.'; }
  catch (e) { d.msg = MERR[e?.code] || 'Strava konnte nicht geladen werden. Versuch es später noch einmal.'; }
  d.busy = 0; if (D === d) draw();
}
async function ics() { const f = (d, m) => d.replace(/-/g, '') + 'T' + hm(m).replace(':', '') + '00', e = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), its = plan(S.week).items.filter(i => i.at != null && i.dur); const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + PROG.title + '//DE', ...its.flatMap(i => ['BEGIN:VEVENT', 'UID:' + i.id + i.date + '@training', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + f(i.date, i.at), 'DTEND:' + f(i.date, i.at + i.dur), 'SUMMARY:' + e(SP[i.sport].name + ': ' + i.title), 'DESCRIPTION:' + e(i.desc), 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n'); try { await dl.save({ filename: PROG.title + '-KW' + weekNo(S.week) + '.ics', data: t }); } catch { toast('Datei wurde nicht gespeichert'); } }