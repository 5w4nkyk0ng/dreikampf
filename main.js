/* Start */
let rt; const NEED = 10, later = () => { S._s = null; clearTimeout(rt); rt = setTimeout(() => { if (S.ready) { auto(); PROG.pruef?.(); render(); if (ov && !D.busy && !document.activeElement?.closest?.('#ov input,#ov textarea') && ['day', 'hist', 'month'].includes(ov.split(':')[0])) draw(); } }, 60); };
async function boot() {
  look(); const got = new Set(), need = NEED; let slow = setTimeout(() => { if (!S.ready) { S.ready = true; render(); toast('Deine Daten sind gerade nicht erreichbar'); } }, 12000);
  const ok = (k, s) => { got.add(k); if (s && !s.metadata?.fromCache) S.fresh.add(k); if (got.size >= need && !S.ready) { clearTimeout(slow); S.ready = true; } later(); };
  const use = n => Promise.resolve(window.claude?.use?.(n)).catch(() => null);
  if (CLAUDE) { use('sample').then(x => sampleApi = x); use('mcp').then(x => mcp = x); use('downloads').then(x => dl = x); } else dl = lokalDl;
  db = CLAUDE ? await use('db') : lokalDb(); if (!db) { clearTimeout(slow); S.ready = true; render(); toast('Melde dich bei Claude an, damit deine Daten gespeichert werden'); return; }
  const bad = () => toast('Verbindung verloren. Öffne die App neu.');
  const col = (n, key, f = x => x) => db.collection(n).onSnapshot(s => { const o = {}; s.docs.forEach(d => o[d.id] = d.data()); S[key] = f(o); ok(n, s); }, bad);
  db.doc('config/settings').onSnapshot(s => { if (s.exists) { S.st = { ...DEF, ...s.data() }; S.stSaved = true; if (ov !== 'design') look(); } ok('config', s); }, bad);
  db.doc('calendar/busy').onSnapshot(s => { S.calRaw = s.exists ? s.data() : null; S.cal = s.exists ? P.expand(s.data()) : null; ok('cal', s); }, bad);
  db.doc('calendar/school').onSnapshot(s => { S.school = s.exists ? s.data() : null; ok('school', s); }, bad);
  db.doc('config/chat').onSnapshot(s => { const d = s.exists ? s.data() : null; if (d && d.by !== KI.tab && !KI.on) { S.chat = clean(d.m || []); S.merk = clean(d.merk || []); kiPaint(); } ok('chat', s); }, bad);
  col('blocks', 'blocks', o => Object.entries(o).map(([id, b]) => ({ ...b, id })));
  col('sessions', 'own'); col('imports', 'imp'); col('plan', 'plans'); col('health', 'health');
  col('wishes', 'wishes', o => Object.entries(o).map(([id, w]) => ({ ...w, id })).sort((a, b) => b.at - a.at));
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ view: S.view, week: S.week, ov, from, D: { ...D, busy: 0 }, kt: KI.el?.querySelector('textarea').value || '', z: PROG.merke?.() }));
const start = d => { S.view ||= NAV[0][0]; if (d?.z) PROG.merke?.(d.z); if (d?.kt) { const t = setInterval(() => { const a = KI.el?.querySelector('textarea'); if (a) { clearInterval(t); a.value ||= d.kt; } }, 200); setTimeout(() => clearInterval(t), 9000); } if (d?.view) { S.view = d.view; S.week = d.week || S.week; } boot(); if (d?.ov) { const t = setInterval(() => { if (!S.ready) return; clearInterval(t); open(d.ov); D = { ...D, ...d.D }; from = d.from; draw(); }, 80); } };
hot?.ready ? hot.ready(start) : start(hot?.data);
if (!CLAUDE && location.protocol !== 'file:') navigator.serviceWorker?.register('sw.js').catch(() => { });
/* Jede Minute: Jetzt-Linie, neuer Tag, vorbeigezogene Einheiten */
let day0 = today(); setInterval(() => { if (!S.ready || document.hidden) return; const t = today(); if (t !== day0) { if (S.week === monday(day0)) S.week = monday(t); day0 = t; auto(); } if (!ov && !sw && !document.querySelector('.card.on')) render(); }, 60000);
