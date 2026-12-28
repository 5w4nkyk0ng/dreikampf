/* Bewegung: Federn, fließende Kategorie-Schiene, Übergänge, Haptik */
(function (root) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let quiet = false;
  const off = () => quiet || calm.matches || !Element.prototype.animate;

  const SOFT = 'cubic-bezier(.22,1,.36,1)', BOUNCE = SOFT, OUT = SOFT;
  document.documentElement.style.setProperty('--spring', SOFT); document.documentElement.style.setProperty('--bounce', BOUNCE);
  const an = (el, k, o) => { if (!off() && el) try { return el.animate(k, { fill: 'backwards', ...o }); } catch { } };

  /* Haptik: Android über vibrate, ältere iPhones über den Schalter-Kniff */
  let tap;
  function buzz(kind = 'tap') {
    if (quiet) return; try {
      if ('vibrate' in navigator) { navigator.vibrate(kind === 'ok' ? [12, 60, 20] : kind === 'tick' ? 6 : 11); return; }
      if (!tap) { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; l.setAttribute('aria-hidden', 'true'); l.style.display = 'none'; l.append(i); document.body.append(l); tap = l; }
      tap.click(); if (kind === 'ok') setTimeout(() => tap.click(), 110);
    } catch { }
  }

  /* Schiene: eine weiße Ebene liegt über der schwarzen und wird durch vier gefederte Kanten freigelegt */
  function rail(nav, items, pick) {
    const PAD = 8, html = t => items.map(([id, n, ico]) => `<${t} data-v="${id}" class="b"${t === 'button' ? ` type="button" aria-label="${n}"` : ''}>${ico}<span>${n}</span></${t}>`).join('');
    nav.innerHTML = `<div class="lay">${html('button')}</div><div class="inv" aria-hidden="true">${html('div')}</div>`;
    const lay = nav.firstElementChild, inv = nav.lastElementChild, B = [...lay.children], I = [...inv.children];
    let cur = -1, E = null, V = [0, 0, 0, 0], raf = 0, last = 0, until = 0, press = 0, pr = 0, pull = 0, drag = null, skip = false;
    const target = () => { const b = B[cur], h = nav.clientWidth > nav.clientHeight; return { r: [b.offsetLeft + PAD, b.offsetTop + PAD, b.offsetLeft + b.offsetWidth + PAD, b.offsetTop + b.offsetHeight + PAD], h }; };
    const show = (e, sq, h) => { const W = nav.clientWidth + 2 * PAD, H = nav.clientHeight + 2 * PAD, g = pr * 5; const [l, t, r, b] = [e[0] - g + (h ? 0 : sq), e[1] - g + (h ? sq : 0), e[2] + g - (h ? 0 : sq), e[3] + g - (h ? sq : 0)], rad = Math.min((b - t) / 2, (r - l) / 2, parseFloat(getComputedStyle(nav).getPropertyValue('--nr')) || 27); inv.style.clipPath = `inset(${t}px ${W - r}px ${H - b}px ${l}px round ${rad}px)`; };
    function frame(now) {
      const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; const { r, h } = target(), a = h ? 0 : 1, z = a + 2, T = [...r]; T[a] += pull; T[z] += pull;
      const dir = T[a] + T[z] - E[a] - E[z]; let move = 0;
      for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const lead = (i === z && dir > 0) || (i === a && dir < 0), k = i % 2 !== a % 2 ? 420 : lead ? 560 : 250, c = i % 2 !== a % 2 ? 41 : lead ? 47 : 32; V[i] += ((T[i] - E[i]) * k - V[i] * c) * dt / 2; E[i] += V[i] * dt / 2; }
      for (let i = 0; i < 4; i++) move = Math.max(move, Math.abs(T[i] - E[i]), Math.abs(V[i]) / 30); pr += (press - pr) * Math.min(1, dt * 16);
      show(E, Math.min(9, Math.abs(V[a] + V[z]) / 2 * .0052), h);
      if (move > .25 || Math.abs(press - pr) > .02 || now < until) raf = requestAnimationFrame(frame); else { raf = 0; E = r.slice(); V = [0, 0, 0, 0]; pr = press; show(E, 0, h); }
    }
    const go = () => { until = performance.now() + 450; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const snap = () => { if (cur < 0) return; const { r, h } = target(); cancelAnimationFrame(raf); raf = 0; E = r; V = [0, 0, 0, 0]; show(E, 0, h); };
    function set(id) { const n = B.findIndex(b => b.dataset.v === id); if (n < 0 || n === cur) return; const first = cur < 0; cur = n; B.forEach((b, i) => { b.toggleAttribute('data-on', i === n); I[i].toggleAttribute('data-on', i === n); i === n ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }); if (first || off()) { snap(); requestAnimationFrame(snap); setTimeout(snap, 400); } else { go(); an(I[n].querySelector('span'), [{ opacity: 0, scale: .7 }, { opacity: 1, scale: 1 }], { duration: 420, delay: 90, easing: BOUNCE }); an(I[n].querySelector('svg'), [{ scale: .6 }, { scale: 1 }], { duration: 480, easing: BOUNCE }); } }
    const near = e => { const h = nav.clientWidth > nav.clientHeight; let m = null, d = 1e9; for (const b of B) { const r = b.getBoundingClientRect(), x = h ? e.clientX - (r.left + r.right) / 2 : e.clientY - (r.top + r.bottom) / 2, v = Math.max(0, Math.abs(x) - (h ? r.width : r.height) / 2); if (v < d) { d = v; m = [b.dataset.v, x]; } } return m; };
    nav.addEventListener('pointerdown', e => { if (e.button) return; skip = false; drag = { x: e.clientX, y: e.clientY, on: false }; press = 1; go(); });
    nav.addEventListener('pointermove', e => { if (!drag) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; drag.on = true; try { nav.setPointerCapture(e.pointerId); } catch { } } const [id, x] = near(e); if (B[cur].dataset.v !== id) { set(id); buzz('tick'); } pull = Math.max(-14, Math.min(14, x * .35)); go(); });
    const end = e => { if (!drag) return; const d = drag; drag = null; press = 0; pull = 0; go(); if (d.on) { skip = true; pick(B[cur].dataset.v); } };
    nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end); addEventListener('pointerup', () => { if (drag) end(); });
    nav.addEventListener('click', e => { if (skip) { skip = false; return; } const b = e.target.closest('button'); if (b) { buzz(); pick(b.dataset.v); } });
    new ResizeObserver(() => { if (!raf) snap(); }).observe(nav);
    return { set, snap };
  }

  /* Übergänge */
  const rects = (box, sel) => [...box.querySelectorAll(sel)].map(e => ({ e, k: e.dataset.fl, r: e.getBoundingClientRect() }));
  function morph(old, box) { // alte Widgets fließen in die Plätze der neuen
    if (off()) return; const now = rects(box, '.card'); now.forEach(({ e, r }, i) => { const o = old[i]?.r, d = i * 22; if (o && o.width && r.width) an(e, [{ transformOrigin: '0 0', transform: `translate(${o.left - r.left}px,${o.top - r.top}px) scale(${o.width / r.width},${o.height / r.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 640, delay: d * .5, easing: SOFT }); else an(e, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 90 + d, easing: SOFT }); an(e.firstElementChild, [{ opacity: 0 }, { opacity: 0, offset: .25 }, { opacity: 1 }], { duration: 420, delay: d }); });
    an(box.querySelector('.whead'), [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 120, easing: SOFT });
  }
  function flip(old, box) { // gleiche Einheit, neuer Platz: hingleiten
    if (off()) return; const m = new Map(old.filter(o => o.k).map(o => [o.k, o.r])); if (!m.size) return;
    rects(box, '[data-fl]').forEach(({ e, k, r }) => { const o = m.get(k); if (!o) an(e, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 160, easing: BOUNCE }); else if (Math.abs(o.left - r.left) + Math.abs(o.top - r.top) > 2) { e.style.zIndex = 5; an(e, [{ transform: `translate(${o.left - r.left}px,${o.top - r.top}px) scale(1.12)` }, { transform: 'none' }], { duration: 820, delay: 120, easing: SOFT })?.finished.then(() => e.style.zIndex = '', () => { }); } });
  }
  const slide = (box, dir, from = 0) => { an(box.querySelector('.cal,.agd,.tagv'), [{ transform: `translateX(${dir * 46 + from}%)`.replace('%', 'px'), opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: SOFT }); box.querySelectorAll('.ses,.te').forEach((e, i) => an(e, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 70 + i * 28, easing: BOUNCE })); an(box.querySelector('.whead b'), [{ opacity: 0, transform: `translateX(${dir * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SOFT }); };
  let et; const enter = box => { if (off()) return; box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter'); clearTimeout(et); et = setTimeout(() => box.classList.remove('enter'), 1500); box.querySelectorAll('.big').forEach(count); };
  function count(el) { const n = el.firstChild, t = n?.nodeType === 3 ? n.data : ''; if (!/^\d{1,3}(\.\d{3})*(,\d+)?$/.test(t)) return; const v = parseFloat(t.replace(/\./g, '').replace(',', '.')), d = (t.split(',')[1] || '').length, s = performance.now(); if (!v) return; const f = now => { if (!n.isConnected) return; const k = Math.min(1, (now - s) / 750), e = 1 - (1 - k) ** 4; n.data = k < 1 ? (v * e).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }) : t; if (k < 1) requestAnimationFrame(f); }; n.data = (0).toLocaleString('de-DE', { minimumFractionDigits: d }); requestAnimationFrame(f); }
  const rise = (box, wait = 0) => [...box.querySelectorAll(':scope>header,:scope>.body>*,:scope>.acts')].forEach((e, i) => an(e, [{ opacity: 0, transform: 'translateY(26px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: wait + i * 32, easing: SOFT }));
  const pop = (el, s = 1.12) => an(el, [{ scale: s }, { scale: 1 }], { duration: 520, easing: BOUNCE });
  const grow = (el, a, b, open) => an(el, [{ clipPath: a }, { clipPath: b }], open ? { duration: 600, easing: SOFT } : { duration: 360, easing: 'cubic-bezier(.45,0,.1,1)' });

  function confetti(cols) { if (off() || !cols) return; const box = document.createElement('div'); box.className = 'konf'; box.setAttribute('aria-hidden', 'true'); document.querySelector('main').append(box); const w = box.clientWidth, h = box.clientHeight; for (let i = 0; i < 46; i++) { const e = document.createElement('i'), a = Math.random() * Math.PI * 2, v = .25 + Math.random() * .75, x = Math.cos(a) * v * w * .6, y = -Math.abs(Math.sin(a)) * v * h * .55; e.style.cssText = `background:${cols[i % cols.length]};width:${8 + Math.random() * 9}px;height:${8 + Math.random() * 14}px;border-radius:${i % 3 ? 3 : 50}px`; box.append(e); an(e, [{ transform: 'translate(0,0) rotate(0) scale(.2)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `translate(${x * 1.25}px,${h * .55}px) rotate(${Math.random() * 1100}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: OUT, fill: 'both' }); } setTimeout(() => box.remove(), 2400); }

  /* Licht folgt dem Finger, der weiße Kreis wächst aus dem Berührpunkt */
  const at = e => { const c = e.target.closest?.('.card,.bz,.hd,.btn'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--px', e.clientX - r.left + 'px'); c.style.setProperty('--py', e.clientY - r.top + 'px'); };
  document.addEventListener('pointerdown', at, { passive: true }); let mv = 0, me; document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; me = e; mv ||= requestAnimationFrame(() => { mv = 0; at(me); }); }, { passive: true });

  root.M = { off, buzz, rail, rects, morph, flip, slide, enter, rise, pop, grow, an, confetti, SOFT, BOUNCE, OUT, quiet: v => { quiet = v; document.documentElement.classList.toggle('ruhig', v); } };
})(window);
