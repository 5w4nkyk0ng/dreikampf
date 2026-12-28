/* Ohne Claude: dieselbe Datenbank-Schnittstelle, aber alles bleibt in diesem Browser */
const MEIN = window.MEIN || {}, CLAUDE = !!(window.claude || window.MEIN);
const lokalDb = () => {
  const K = 'dreikampf/', hoerer = [], neu = new Set(); let t = 0;
  const lies = p => { try { return JSON.parse(localStorage.getItem(K + p)); } catch { return null; } };
  const snap = p => { const d = lies(p); return { id: p.slice(p.indexOf('/') + 1), exists: d != null, data: () => d }; };
  const alle = n => ({ docs: Object.keys(localStorage).filter(k => k.startsWith(K + n + '/')).map(k => snap(k.slice(K.length))) });
  // gesammelt melden: mitten in einer Schreibfolge wäre der Stand unvollständig
  const melde = p => { neu.add(p); clearTimeout(t); t = setTimeout(() => { const l = [...neu]; neu.clear(); hoerer.filter(h => l.some(x => x === h.p || x.startsWith(h.p + '/'))).forEach(h => h.f()); }, 50); };
  const setze = (p, d) => { try { localStorage.setItem(K + p, JSON.stringify(d)); } catch { throw { code: 'quota_exceeded' }; } melde(p); };
  const misch = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? misch(o[k], b[k]) : b[k]; return o; };
  const horch = (p, lade, f) => { const h = { p, f: () => f(lade(p)) }; hoerer.push(h); queueMicrotask(h.f); };
  window.addEventListener('storage', e => { if (e.key === null) location.reload(); else if (e.key.startsWith(K)) melde(e.key.slice(K.length)); });
  navigator.storage?.persist?.().catch(() => { });
  return {
    collection: n => ({ onSnapshot: f => horch(n, alle, f) }),
    doc: p => ({ onSnapshot: f => horch(p, snap, f), get: async () => snap(p), set: async d => setze(p, d), update: async d => setze(p, misch(lies(p), d)), delete: async () => { localStorage.removeItem(K + p); melde(p); } })
  };
};
const lokalDl = { async save({ filename, data }) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data])); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); } };
