/* Trainingswissen: Ablauf einer Einheit, Tempobereiche, Prognose, Wettkampftag, Rückblick, Tagesform */

/* Schritte einer geplanten Einheit. min = Minuten, m = Meter, z = Bereich 1 bis 5 */
function steps(i) {
  const d = i.dur, o = [], add = (t, min, z, x = {}) => o.push({ t, min, z, ...x });
  if (i.sport === 'swim') {
    const v = zonen('swim').t, total = Math.max(600, Math.round((d - 4) * 60 / (v * 1.22) * 100 / 50) * 50), sw = (t, m, z, x = {}) => o.push({ t, m, z, min: m / 100 * v * [1.35, 1.25, 1.12, 1, .95][z - 1] / 60, ...x });
    sw('Einschwimmen', i.kind === 'intervall' || i.kind === 'test' ? 300 : 200, 1);
    if (i.kind === 'technik') { for (let k = 1; k <= 8; k++) sw('Technik ' + ['Abschlagen', 'Faust', 'Seitlage', 'Ganze Lage'][(k - 1) % 4], 50, 2, { n: `${k}/8`, pause: 15 }); const r = Math.max(2, Math.round((total - 700) / 100)); for (let k = 1; k <= r; k++) sw('Ruhig, auf langes Gleiten achten', 100, 2, { n: `${k}/${r}`, pause: 20 }); }
    else if (i.kind === 'lang') { const r = Math.max(2, Math.round((total - 300) / 300)); for (let k = 1; k <= r; k++) sw('Gleichmäßig durchschwimmen', 300, 3, { n: `${k}/${r}`, pause: 30 }); }
    else if (i.kind === 'intervall') { const r = Math.max(6, Math.round((total - 500) / 115)); for (let k = 1; k <= r; k++) sw('Zügig', 100, 4, { n: `${k}/${r}`, pause: 15 }); }
    else if (i.kind === 'test') { sw('400 m so schnell wie möglich', 400, 5, { pause: 300 }); sw('200 m so schnell wie möglich', 200, 5); }
    else sw('Locker, Lagen wechseln', Math.max(300, total - 300), 1);
    sw('Ausschwimmen', i.kind === 'intervall' || i.kind === 'test' ? 200 : 100, 1); return o;
  }
  const ride = i.sport === 'bike', warm = ride ? 15 : 10, W = ride ? 'Einrollen' : 'Einlaufen', C = ride ? 'Ausrollen' : 'Auslaufen', E = ride ? 'Locker rollen' : 'Locker traben';
  if (i.kind === 'tempo') { const n = Math.max(1, Math.floor((d - 15) / 12)), p = ride ? 4 : 3; add(W, warm, 1); for (let k = 1; k <= n; k++) { add(ride ? 'Druck, 60 bis 70 Umdrehungen' : 'Zügig', 8, 4, { n: `${k}/${n}` }); if (k < n) add(E, p, 1); } add(C, Math.max(5, d - warm - n * 8 - (n - 1) * p), 1); }
  else if (i.kind === 'intervall') { const n = Math.max(3, Math.floor((d - 25) / 6)), p = ride ? 3 : 2; add(W, 15, 1); for (let k = 1; k <= n; k++) { add(ride ? 'Hart' : 'Schnell', 3, 5, { n: `${k}/${n}` }); if (k < n) add(E, p, 1); } add(C, Math.max(5, d - 15 - n * 3 - (n - 1) * p), 1); }
  else if (i.kind === 'test') { add(W, ride ? 20 : 15, 1); add(ride ? '20 min gleichmäßig schnell' : '5 km gleichmäßig schnell', ride ? 20 : Math.round(zonen('run').t * 5 / 60), 5); add(C, 10, 1); }
  else if (i.kind === 'lang') { add(W, 10, 1); add('Gleichmäßig in der Grundlage', Math.max(10, d - 15), 2); add(C, 5, 1); if (/Direkt danach/.test(i.desc || '')) add('Koppellauf, ganz locker', 10, 1); }
  else { add(W, 5, 1); add(ride ? 'Leichter Gang, hohe Trittfrequenz' : 'Ganz entspannt', Math.max(10, d - 10), 1); add(C, 5, 1); }
  return o;
}

/* Angezeigte Strecke und Beschreibung passen beim Schwimmen immer zum Ablauf */
const distI = i => i.sport === 'swim' ? steps(i).reduce((t, s) => t + (s.m || 0), 0) / 1000 : i.dist;
const descI = i => i.sport === 'swim' && i.kind === 'intervall' ? i.desc.replace(/\d+ × 100 m/, steps(i).filter(s => s.n).length + ' × 100 m') : i.desc;

/* Tempobereiche aus Tests, sonst aus den besten Trainings geschätzt, sonst nach Erfahrung */
const riegel = (t, d, D) => t * (D / d) ** 1.06;
function zonen(s) {
  const T = S.st.tests || {}, l = bySport(s).filter(x => x.dist > 0 && x.dur > 0 && x.date > addDays(today(), -120)), sp = P.SPEED[S.st.level]?.[s] || P.SPEED.einsteiger[s]; let t, src = 'level';
  if (s === 'run') { const e = l.filter(x => x.dist >= 3).map(x => riegel(x.dur, x.dist, 10) / 10); if (T.run) { t = T.run.t; src = 'test'; } else if (e.length) { t = Math.min(...e) * 1.01; src = 'training'; } else t = 3600 / sp * .86; }
  if (s === 'swim') { const e = l.filter(x => x.dist >= .4).map(x => x.dur / x.dist / 10); if (T.swim) { t = T.swim.t; src = 'test'; } else if (e.length) { t = Math.min(...e) * .96; src = 'training'; } else t = 360 / sp * .95; }
  if (s === 'bike') { const e = l.filter(x => x.dist >= 10).map(x => x.dist / (x.dur / 3600)); if (T.bike) { t = T.bike.t; src = 'test'; } else if (e.length) { t = Math.max(...e) * 1.06; src = 'training'; } else t = sp * 1.12; }
  const f = s === 'run' ? [[1.42, 1.28], [1.3, 1.18], [1.15, 1.07], [1.05, .99], [.97, .91]] : s === 'swim' ? [[1.35, 1.22], [1.24, 1.14], [1.12, 1.05], [1.04, .99], [.98, .92]] : [[.66, .76], [.74, .84], [.84, .92], [.92, 1], [1, 1.1]];
  return { t, src, z: f.map(([a, b]) => [t * a, t * b]) };
}
const ZN = ['Ganz locker', 'Grundlage', 'Zügig', 'Schwelle', 'Hart'];
const zoneT = (s, z) => { const [a, b] = zonen(s).z[z - 1]; return s === 'bike' ? `${Math.round(a)} bis ${Math.round(b)} km/h` : `${ms(a)} bis ${ms(b)} ${s === 'swim' ? '/100 m' : '/km'}`; };
const SRC = { test: 'aus deinem Test', training: 'geschätzt aus deinen Trainings', level: 'geschätzt nach deiner Erfahrung' };

/* Was wäre heute drin? Geschätzte Zeit in Sekunden für eine Strecke in km, aus Schwellen, echten Trainings und Wettkämpfen */
const erg = () => (S.st.tagebuch || []).concat(P.races(S.st).filter(r => r.erg).map(r => ({ ...r.erg, date: r.date, dist: r.dist || GOALS[r.goal]?.dist || {} })));
function jetztZ(s, d) {
  const z = zonen(s).t, est = s === 'run' ? riegel(z * 10, 10, d) * (d > 30 ? 1.05 : d > 15 ? 1.02 : 1) : s === 'swim' ? riegel(z * 15, 1.5, d) : 3600 * (d / z) ** 1.06;
  const real = bySport(s).filter(x => x.dist >= d * .98 && x.dur > 0 && x.date > addDays(today(), -365)).map(x => x.dur * d / x.dist).concat(erg().filter(e => e[s] && e.dist?.[s] >= d * .98 && e.date > addDays(today(), -365)).map(e => e[s] * d / e.dist[s]));
  return Math.round(Math.min(est, ...real));
}

/* Wettkämpfe */
const races = () => P.races(S.st), nextRace = () => races().find(r => r.date >= today()) || null;
const distOf = r => r.dist || GOALS[r.goal]?.dist || GOALS.olympisch.dist;
/* Realistische Wettkampftempi aus den Schwellen, oder das selbst gewählte Zieltempo */
const teile = r => ['swim', 'bike', 'run'].filter(k => distOf(r)[k]);
const zielTempo = r => { const d = distOf(r); if (!d.swim && d.run) return { swim: 120, bike: 25, run: Math.round(jetztZ('run', d.run) / d.run / 5) * 5 }; return { swim: Math.round(zonen('swim').t * (d.swim > 2.5 ? 1.12 : 1.07)), bike: Math.round(zonen('bike').t * (d.bike > 60 ? .84 : d.bike > 30 ? .9 : .94) * 2) / 2, run: Math.round(riegel(zonen('run').t * 10, 10, d.run) / d.run * (d.run > 15 ? 1.1 : 1.06) / 5) * 5 }; };
function prognose(r, z = r.ziel || zielTempo(r)) {
  const d = distOf(r), sw = z.swim * (d.swim || 0) * 10, bk = (d.bike || 0) / z.bike * 3600, rn = z.run * d.run, t1 = !d.bike ? 0 : d.bike > 60 ? 300 : 210, t2 = !d.bike ? 0 : d.bike > 60 ? 180 : 120;
  return { swim: sw, t1, bike: bk, t2, run: rn, total: sw + t1 + bk + t2 + rn };
}
const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600); return (h ? h + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); };
const paceFor = (s, sec, km) => s === 'bike' ? nf(km / (sec / 3600)) + ' km/h' : ms(s === 'swim' ? sec / km / 10 : sec / km) + (s === 'swim' ? ' /100 m' : ' /km');
/* Wie weit bist du? Längste Einheit der letzten 8 Wochen im Verhältnis zur Strecke */
const bereit = r => Object.fromEntries(teile(r).map(s => { const m = Math.max(0, ...bySport(s).filter(x => x.date > addDays(today(), -56)).map(x => x.dist || 0)), d = distOf(r)[s]; return [s, { m, d, p: Math.min(1, m / d) }]; }));
const nurLauf = r => !distOf(r).swim;
function lauftag(r) {
  const s = P.mins(r.start) ?? 600, p = prognose(r), at = x => hm(Math.max(0, Math.round(x))), f = r.fahrt ?? 60, a = s - 75, z = p.run / distOf(r).run;
  return [[at(a - f - 90), 'Aufstehen, frühstücken', 'Leicht und vertraut, etwa 3 Stunden vor dem Start'], [at(a - f), 'Losfahren', `Etwa ${f} min Fahrt eingeplant`], [at(a), 'Ankommen, umziehen', 'Startnummer vorn, Toilette früh einplanen'], [at(s - 25), 'Kurz locker traben', 'Nur 5 bis 10 min, dann in den Startblock'], [at(s), 'Start', `Bewusst langsam, nicht schneller als ${ms(z)} /km`], [at(s + z * 10 / 60), 'Kilometer 10', 'Ab hier regelmäßig trinken und Energie nehmen'], [at(s + p.run / 120), 'Halbzeit', 'Du solltest dich noch gut unterhalten können'], [at(s + z * 30 / 60), 'Kilometer 30', 'Jetzt wird es schwer. Kleine Schritte, Verpflegung mitnehmen'], [at(s + p.run / 60), 'Ziel', 'Nach etwa ' + hms(p.run)]];
}
function raceday(r) {
  if (nurLauf(r)) return lauftag(r);
  const s = P.mins(r.start) ?? 600, p = prognose(r), at = x => hm(Math.max(0, Math.round(x))), f = r.fahrt ?? 60, a = s - 105, L = [[at(a - f - 75), 'Aufstehen, frühstücken', 'Leicht und vertraut, nichts Neues ausprobieren'], [at(a - f), 'Losfahren', `Etwa ${f} min Fahrt eingeplant`], [at(a), 'Ankommen, Startunterlagen holen', 'Nummern aufs Rad, den Helm und den Körper'], [at(s - 75), 'Rad in die Wechselzone', 'Reifen prüfen, leichten Gang einlegen, Weg merken'], [at(s - 45), 'Einlaufen und dehnen', '10 min locker, zwei kurze Steigerungen'], [at(s - 20), 'Neo an, kurz ins Wasser', 'Brille sitzt, Atmung ruhig'], [at(s), 'Start', 'Die ersten 200 m bewusst ruhig']];
  let t = s + p.swim / 60; L.push([at(t), 'Aus dem Wasser', 'Etwa ' + hms(p.swim) + ', ' + paceFor('swim', p.swim, distOf(r).swim)]); t += p.t1 / 60; L.push([at(t), 'Aufs Rad', 'Erst nach der Linie aufsteigen. Früh trinken']); t += p.bike / 60; L.push([at(t), 'Vom Rad', 'Etwa ' + hms(p.bike) + ', ' + paceFor('bike', p.bike, distOf(r).bike)]); t += p.t2 / 60; L.push([at(t), 'Loslaufen', 'Den ersten Kilometer absichtlich langsam']); t += p.run / 60; L.push([at(t), 'Ziel', 'Nach etwa ' + hms(p.total)]); return L;
}
const packen = r => nurLauf(r) ? { Laufen: ['Eingelaufene Laufschuhe', 'Laufkleidung, schon getestet', 'Uhr geladen', 'Startnummer und Nadeln', 'Gels oder Riegel, schon getestet', 'Vaseline gegen Scheuern', 'Kappe'], Papiere: ['Ausweis', 'Anmeldebestätigung', 'Bargeld'], Danach: ['Trockene Kleidung', 'Essen und Trinken', 'Warme Jacke', 'Lockere Schuhe'] } : PACK;
const PACK = { Schwimmen: ['Neoprenanzug', 'Schwimmbrille', 'Ersatzbrille', 'Badekappe', 'Vaseline gegen Scheuern', 'Handtuch'], Rad: ['Rad', 'Helm', 'Startnummernband', 'Radschuhe oder Laufschuhe', 'Zwei volle Flaschen', 'Schlauch, Pumpe, Heber', 'Sonnenbrille'], Laufen: ['Laufschuhe mit Schnellverschluss', 'Kappe', 'Uhr geladen'], Papiere: ['Ausweis', 'Startpass oder Tageslizenz', 'Anmeldebestätigung', 'Bargeld'], Danach: ['Trockene Kleidung', 'Essen und Trinken', 'Tüte für nasse Sachen'] };

/* Tagesform: kurzer Check, der die heutige Einheit anpassen kann */
const FORM = [['schlaf', 'Schlaf'], ['beine', 'Beine'], ['laune', 'Lust']];
const formOf = d => healthDays()[d]?.form || null;
const formScore = f => f ? ((f.schlaf || 3) + (f.beine || 3) + (f.laune || 3)) / 3 : null;

/* Wochenrückblick in Worten und Zahlen */
function rueck(w) {
  const l = sumW(w), p = plan(w)?.items.filter(i => i.sport !== 'race') || [], done = p.filter(i => l.some(s => s.date === i.date && s.sport === i.sport)).length, h = hrs(l), v = hrs(sumW(addDays(w, -7))), soll = p.reduce((t, i) => t + i.dur, 0) / 60, long = l.slice().sort((a, b) => b.dur - a.dur)[0], q = p.length ? done / p.length : null, T = [];
  if (!l.length) T.push(p.length ? 'In dieser Woche steht noch nichts drin. Fang mit der nächsten kurzen Einheit an, nicht mit Nachholen.' : 'Keine Trainings und kein Plan in dieser Woche.');
  else { T.push(`${nf(h)} Stunden in ${l.length} ${l.length === 1 ? 'Einheit' : 'Einheiten'}${soll ? `, geplant waren ${nf(soll)}` : ''}.`); if (q != null) T.push(q >= .85 ? 'Fast alles geschafft. Genau diese Regelmäßigkeit bringt dich voran.' : q >= .5 ? 'Mehr als die Hälfte steht. Hol Verpasstes nicht nach, mach einfach mit der nächsten Einheit weiter.' : 'Es kam viel dazwischen. Plane nächste Woche lieber etwas kleiner und schaff es ganz.'); if (v > .5 && h > v * 1.3) T.push('Das war deutlich mehr als in der Woche davor. Achte jetzt auf Schlaf und lockere Tage.'); if (long) T.push(`Längste Einheit: ${SP[long.sport].name}, ${dur(long.dur / 60)}.`); }
  return { h, soll, done, n: p.length, q, text: T.join(' ') };
}
/* Serie: Wochen am Stück mit mindestens zwei Einheiten */
const serie = () => { let n = 0, w = monday(today()); if (sumW(w).length < 2) w = addDays(w, -7); for (; sumW(w).length >= 2; w = addDays(w, -7)) n++; return n; };

/* Anmeldung: auf = öffnet am, bis = Meldeschluss */
const anmeldung = r => { if (r.gemeldet) return 'Du bist angemeldet.'; const t = today(); return r.auf && r.auf > t ? `Anmeldung öffnet am ${dm(r.auf)}${r.auf.slice(0, 4)}.` : r.bis ? r.bis >= t ? `Anmeldung bis ${dm(r.bis)}${r.bis.slice(0, 4)}.` : 'Der Meldeschluss ist vorbei.' : ''; };
/* Was heute zu wissen ist, als kurze Sätze. Ohne KI, also sofort da */
function briefing(d = today()) {
  const n = new Date(), h = n.getHours(), T = [], w = monday(d), its = (plan(w)?.items || []).filter(i => i.date === d), dn = doneMap(d), y = addDays(d, -1), yi = (plan(monday(y))?.items || []).filter(i => i.date === y && i.sport !== 'race'), ym = doneMap(y), f = formOf(d), r = nextRace(), left = r ? diffDays(d, r.date) : 999;
  T.push(h < 5 ? 'Noch wach?' : h < 11 ? 'Guten Morgen.' : h < 18 ? 'Hallo.' : 'Guten Abend.');
  if (!S.stSaved) return T.concat('Ich bin dein Coach. Sag mir zuerst, für welchen Triathlon du trainierst und wie viel Zeit du hast, dann baue ich deinen Plan.');
  if (left === 0 && nurLauf(r)) return ['Heute ist dein Tag.', `**${r.name}**${r.start ? ', Start um ' + r.start + ' Uhr' : ''}. Lauf die erste Hälfte bewusst langsam und trink an jeder Station.`];
  if (left === 0) return ['Heute ist dein Tag.', `**${r.name}**${r.start ? ', Start um ' + r.start + ' Uhr' : ''}. Die ersten 200 Meter ruhig, auf dem Rad früh trinken, den ersten Laufkilometer bewusst langsam. Du bist bereit.`];
  if (yi.length) { const k = yi.filter(i => ym.m[i.id]), mi = yi.filter(i => !ym.m[i.id]); if (k.length && !mi.length) T.push(`Gestern sauber durchgezogen: ${k.map(i => i.title).join(' und ')}.`); else if (mi.length && sessions().length) T.push(`${mi[0].title} fiel gestern aus. Nicht schlimm, das holen wir nicht nach.`); }
  const open = its.filter(i => i.sport !== 'race' && !dn.m[i.id]), dt = its.filter(i => dn.m[i.id]);
  if (open.length) { const i = open[0], v = (i.at ?? 0) < h * 60 + n.getMinutes(); T.push(`${dt.length ? 'Jetzt noch' : 'Heute'}: **${i.title}**, ${dur(i.dur)}${i.at != null && !v ? ' um ' + hm(i.at) + ' Uhr' : ''}${open[1] ? `, und ${open[1].at != null ? 'um ' + hm(open[1].at) + ' Uhr ' : ''}**${open[1].title}**` : ''}.`); const L = P.sun(d); if (i.sport === 'bike') T.push(`Es wird um ${hm(L.set)} Uhr dunkel.`); else if (i.kind === 'locker') T.push('Bleib so ruhig, dass du reden kannst.'); else if (i.kind === 'lang' && i.dur >= 75) T.push('Nimm etwas zu trinken mit.'); else if (['tempo', 'intervall'].includes(i.kind)) T.push('Das ist die harte Einheit der Woche, danach ist Ruhe.'); }
  else if (dt.length || dn.extra.length) T.push('Dein Training für heute ist geschafft.'); else if (left === 1) T.push(`Morgen ist **${r.name}**. Heute nur noch packen, essen, früh schlafen.`); else { const x = nextItem(); T.push('Heute ist Ruhetag.' + (x ? ` Weiter geht es ${dayName(x.date) === 'Morgen' ? 'morgen' : 'am ' + FULL[(parse(x.date).getDay() + 6) % 7]} mit **${x.title}**.` : '')); }
  const ev = busyOf(w).filter(b => b.date === d && ['termin', 'sperre'].includes(b.k) && b.b > h * 60).sort((a, b) => a.a - b.a)[0]; if (ev && open.length) T.push(`Um ${hm(ev.a)} Uhr steht „${ev.title}“ an.`);
  if (formScore(f) != null && formScore(f) <= 2.3) T.push('Du bist heute platt, deshalb halten wir es locker.');
  for (const x of races().filter(x => x.date >= d && !x.gemeldet)) { if (x.auf && diffDays(d, x.auf) >= 0 && diffDays(d, x.auf) <= 5) T.push(`${x.auf === d ? 'Heute' : 'Am ' + dm(x.auf)} öffnet die Anmeldung für **${x.name}**.`); else if (x.bis && diffDays(d, x.bis) >= 0 && diffDays(d, x.bis) <= 21) T.push(`Die Anmeldung für **${x.name}** schließt am ${dm(x.bis)}`); }
  if (left > 1 && left <= 14) T.push(`Noch ${left} ${left === 1 ? 'Tag' : 'Tage'} bis ${r.name}. Jetzt wirst du nicht mehr fitter, nur noch frischer.`);
  else if (parse(d).getDay() === 1 && sumW(addDays(w, -7)).length) T.push('In der letzten Woche: ' + rueck(addDays(w, -7)).text.split('. ').slice(0, 1).join('. ').replace(/\.?$/, '.'));
  return T;
}
/* Rückmeldung nach dem Training */
function feedback(x) {
  const T = [], l = bySport(x.sport).filter(y => y.id !== x.id && paceV(y) && y.date <= x.date).slice(0, 6), v = paceV(x), i = (plan(monday(x.date))?.items || []).find(i => i.date === x.date && i.sport === x.sport), z = zonen(x.sport);
  T.push(`Gespeichert: ${SP[x.sport].name}, ${x.dist ? distS(x.sport, x.dist) + ' in ' : ''}${dur(x.dur / 60)}${v ? ' (' + paceF(x.sport, v) + ')' : ''}.`);
  if (i) { const q = x.dur / 60 / i.dur; if (q >= .85 && q <= 1.2) T.push('Genau wie geplant.'); else if (q > 1.2) T.push('Länger als geplant. Lass es morgen dafür ruhiger angehen.'); else T.push('Kürzer als geplant, aber es zählt.'); if (i.kind === 'locker' && x.rpe >= 6) T.push('Für eine lockere Einheit war das ziemlich hart. Lauf beim nächsten Mal bewusst langsamer.'.replace('Lauf', x.sport === 'run' ? 'Lauf' : x.sport === 'bike' ? 'Fahr' : 'Schwimm')); }
  if (l.length > 1 && v) { const a = l.reduce((t, y) => t + paceV(y), 0) / l.length, d = x.sport === 'bike' ? v / a - 1 : a / v - 1; if (d > .03) T.push('Schneller als dein Schnitt der letzten Einheiten.'); if (x.dist > Math.max(...bySport(x.sport).filter(y => y.id !== x.id).map(y => y.dist || 0))) T.push('Und deine bisher weiteste Strecke.'); }
  const s = rueck(monday(x.date)); if (s.n) T.push(`Diese Woche: ${nf(s.h)} von ${nf(s.soll)} Stunden.`); return T.join(' ');
}
