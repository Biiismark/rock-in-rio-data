// Trigésima sexta rodada: rostos no minimapa, etiqueta de status em cima do boneco e ligação privada (conversa.js / rosto.js).
const R = String.raw;
export const app = [
[R`    for (const p of list) { c.fillStyle = p === me ? '#f2b84b' : '#fff'; c.beginPath(); c.arc(mm.x`, R`    if (API.miniMapa) { try { API.miniMapa(c, mm, list, me, map, dpr, now); } catch (e) {} } else for (const p of list) { c.fillStyle = p === me ? '#f2b84b' : '#fff'; c.beginPath(); c.arc(mm.x`],
[R`    if (p.bubble && now < p.bubble.until) {
      const t = p.bubble.text.length > 42`, R`    if (API.etiqueta && !(p.bubble && now < p.bubble.until)) { const et = API.etiqueta(p); if (et) pill(c, et[0], sx, sy - 20 * dpr, et[1], et[2]); }
    if (p.bubble && now < p.bubble.until && !(API.emojiGrande && API.emojiGrande(c, p, sx, sy, dpr, now))) {
      const t = p.bubble.text.length > 42`],
[R`  if (me && me.ghost) return false;
  if (API.podeFalar`, R`  if (me && me.ghost) return false;
  if (API.privada) { const v = API.privada(p); if (v === true) return true; if (v === false) return false; }
  if (API.podeFalar`],
[R`  if (!zoneOf(me.x, me.y)) { const ex = API.raioExtra ? API.raioExtra(p) || 1 : 1, d`, R`  if (!zoneOf(me.x, me.y) && !(API.privada && API.privada(p) === true)) { const ex = API.raioExtra ? API.raioExtra(p) || 1 : 1, d`],
[R`{ if (m.to === me.id && p) handleSig(p, m); }`, R`{ if (m.to === me.id && p && !(m.t === 'offer' && API.privada && API.privada(p) === false)) handleSig(p, m); }`],
];
