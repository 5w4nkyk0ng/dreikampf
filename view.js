/* Dreikampf: Ansichten */
const PROG = { title: 'Dreikampf', ki: 'der Helfer', kiTitel: 'Helfer' };
const NAV = [['ziele', 'Ziele', 'ziel'], ['statistik', 'Statistik', 'statistik'], ['run', 'Lauf', 'run'], ['bike', 'Rad', 'bike'], ['swim', 'Schwimmen', 'swim'], ['gesund', 'Gesundheit', 'gesund'], ['helfer', CLAUDE ? 'Helfer' : 'Mehr', 'helfer']];
const V = {
  ziele: () => zieleView(),
  woche() {
    const w = S.week, p = plan(w), l = sumW(w), soll = (p?.items || []).reduce((t, i) => t + i.dur, 0) / 60, e = addDays(w, 6), m = (w <= today() && e >= today() ? today() : w).slice(0, 7);
    return `<div class="week">` +
      nextCard('n') + card('p', 'chart:hours', rings(['swim', 'bike', 'run'].map(k => [k, hrs(l.filter(x => x.sport === k)), (p?.items || []).filter(i => i.sport === k).reduce((t, i) => t + i.dur, 0) / 60]), `<b>${nf(hrs(l))}</b> ${soll ? 'von ' + nf(soll) + ' h' : 'Stunden'}`), 'Trainierte Stunden dieser Woche') +
      card('m', 'month:' + m, `<div class="lab">${mon(m + '-01')}</div>${monthGrid(m)}`, 'Monat öffnen') + calendar(w) + '</div>';
  },
  statistik() {
    const w = monday(today()), now = sumW(w), prev = hrs(sumW(addDays(w, -7))), all = sessions(), y = all.filter(s => s.date.slice(0, 4) === today().slice(0, 4)), f = P.form(all, today(), 84), L = f[f.length - 1], m = all.filter(s => s.date > addDays(today(), -28));
    const run = serie(), rw = now.length || parse(today()).getDay() !== 1 ? w : addDays(w, -7);
    return `<div class="bento stat">` +
      card('a', 'fokus', fokusCard()) +
      card('b flat', 'rueck:' + rw, `<div class="lab">Diese Woche</div><div class="big">${nf(hrs(now))}<small>h</small></div><div class="sub opt">Letzte Woche ${nf(prev)} h</div>`) +
      card('e', 'chart:hours', `<div class="lab">4 Wochen</div>${split(['swim', 'bike', 'run'].map(s => [s, hrs(m.filter(x => x.sport === s))]), v => nf(v, v < 10 ? 1 : 0) + ' h')}`) +
      card('c', 'chart:hours', `<div class="lab">Stunden pro Woche</div>` + (all.length ? plot(bars(weeksData(10, hrs), v => nf(v) + ' h'), '', 'Stunden pro Woche') : empty('Hier wächst dein Wochenverlauf, sobald du Einheiten einträgst.'))) +
      card('d', 'chart:form', `<div class="lab">Fitness</div>` + (all.length > 2 ? plot(line([f.map(x => ({ v: x.f })), f.map(x => ({ v: x.t }))], v => nf(v, 0), { zero: 1, labels: ['vor 12 Wo.', 'heute'] }), '', 'Fitnessverlauf') + `<div class="sub opt">${L.t > L.f * 1.5 ? 'Gönn dir Erholung.' : L.t < L.f ? 'Du bist gut erholt.' : 'Gute Belastung.'}</div>` : empty('Ab drei Einheiten siehst du hier deine Form.'))) +
      card('f', 'chart:hours', `<div class="lab">${today().slice(0, 4)}</div><div class="stack"><div><b>${y.length}</b><span>Einheiten</span></div><div><b>${nf(hrs(y), 0)}</b><span>Stunden</span></div><div><b>${nf(kms(y), 0)}</b><span>Kilometer</span></div></div>`) +
      card('g flat', 'rueck:' + rw, `<div class="lab">Serie</div><div class="big">${run}<small>${run === 1 ? 'Woche' : 'Wochen'}</small></div><div class="sub opt">am Stück trainiert</div>`) + '</div>';
  },
  ...VS,
  helfer: () => `<div class="bento help ${CLAUDE ? '' : 'frei'}">` + setCards(CLAUDE) + '</div>'
};
