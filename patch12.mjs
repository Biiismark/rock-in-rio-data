// Décima segunda rodada: o nome trocado dentro do mapa chega aos outros; soquinho de brincadeira (tecla F ou pelo
// cartão da pessoa): quem dá avança um pouco, quem leva cai, vê estrelinhas e levanta.
const R = String.raw;
export const app = [
// ---- nome novo de quem já estava na sala ----
[R`if (m.look) old.look = m.look; continue; }`,
 R`if (m.look) old.look = m.look; const nn = String(m.name || '').slice(0, 18); if (nn && nn !== old.name) { old.name = nn; const q = old.tile && old.tile.t && old.tile.t.querySelector('.nm'); if (q) q.textContent = nn; } continue; }`],
// ---- soquinho: só em quem está colado (até 1,25 quadradinho), com intervalo entre um e outro ----
[R`API.zoom = zoomBy; API.jump = pular;`,
 R`API.zoom = zoomBy; API.jump = pular;
function marcaSoco(quem, alvo, t) {
  const dx = alvo.rx - quem.rx, dy = alvo.ry - quem.ry, n = Math.hypot(dx, dy) || 1; if (n > 2.2) return false;
  quem.punch = t; quem.punchDx = dx / n; quem.punchDy = dy / n; alvo.hit = t + 170; alvo.hitDir = dx >= 0 ? 1 : -1; return true;
}
function socar(alvo) {
  if (!me || !map || $('#game').hidden) return false; const t = performance.now();
  if (!alvo) { let best = 1.25; for (const q of peers.values()) { if (!q.known) continue; const d = Math.hypot(q.rx - me.rx, q.ry - me.ry); if (d < best) { best = d; alvo = q; } } }
  if (!alvo || alvo === me || Math.hypot(alvo.rx - me.rx, alvo.ry - me.ry) > 1.25 || (me.punch && t - me.punch < 2500)) return false;
  const dx = alvo.rx - me.rx, dy = alvo.ry - me.ry; me.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  marcaSoco(me, alvo, t); send({ k: 'soco', to: alvo.id }); sendState(); return true;
}
API.punch = socar;`],
[R`  else if (m.k === 'jump') { if (p) p.jump = performance.now(); }`,
 R`  else if (m.k === 'jump') { if (p) p.jump = performance.now(); }
  else if (m.k === 'soco') { const alvo = m.to === me.id ? me : peers.get(m.to); if (p && alvo && alvo !== p) marcaSoco(p, alvo, performance.now()); }`],
[R`    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pular(); return; }`,
 R`    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pular(); return; }
    if (e.code === 'KeyF') { if (!e.repeat) socar(); return; }`],
// ---- desenho: avanço de quem dá o soco, queda e estrelinhas de quem leva ----
[R`    drawAvatar(c, fx, fy - jy, p.look, sit ? seatDir(p.x, p.y, tl) : p.dir, p.run ? now * 1.75 : now, p.moving, sit);`,
 R`    const ht = p.hit ? (now - p.hit) / 1000 : 9, pt = p.punch ? (now - p.punch) / 330 : 9;
    const cai = ht < 0 ? 0 : ht < 0.2 ? ht / 0.2 : ht < 1.15 ? 1 : ht < 1.5 ? 1 - (ht - 1.15) / 0.35 : 0, av = pt < 1 ? Math.sin(pt * Math.PI) * 0.34 : 0;
    if (cai > 0 || av > 0) {
      const lado = p.hitDir || 1;
      c.save(); c.translate(fx + av * (p.punchDx || 0), fy - jy + av * (p.punchDy || 0) * 0.6); c.rotate(cai * 1.5 * lado);
      drawAvatar(c, 0, 0, p.look, cai > 0 ? 'down' : p.dir, now, false, false); c.restore();
      if (pt < 1) {                                       // bracinho com luva esticando até o outro, e a estrela da pancada
        const k = Math.sin(pt * Math.PI), ux = p.punchDx || 0, uy = (p.punchDy || 0) * 0.6, bx = fx + av * ux, by = fy - jy + av * uy - 0.6, hx = bx + ux * (0.16 + 0.52 * k), hy = by + uy * (0.16 + 0.52 * k);
        c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + ux * 0.1, by + uy * 0.1); c.lineTo(hx, hy); c.strokeStyle = '#1c2030'; c.lineWidth = 0.19; c.stroke(); c.strokeStyle = '#f3f1ea'; c.lineWidth = 0.11; c.stroke();
        c.fillStyle = '#1c2030'; c.beginPath(); c.arc(hx, hy, 0.165, 0, 7); c.fill(); c.fillStyle = '#e5484d'; c.beginPath(); c.arc(hx, hy, 0.13, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(hx - 0.04, hy - 0.05, 0.04, 0, 7); c.fill();
        if (pt > 0.4 && pt < 0.95) {
          const e = (pt - 0.4) / 0.55, sx = hx + ux * 0.2, sy = hy + uy * 0.2, R = 0.16 + e * 0.2; c.globalAlpha = 1 - e * e; c.fillStyle = '#ffd766'; c.strokeStyle = '#1c2030'; c.lineWidth = 0.035; c.beginPath();
          for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + 0.3, r = i % 2 ? R * 0.5 : R; c[i ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
          c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1;
        }
      }
      if (cai > 0.9) { c.fillStyle = '#ffd766'; for (let i = 0; i < 3; i++) { const a = now / 180 + i * 2.094; c.beginPath(); c.arc(fx + lado * 1.05 + Math.cos(a) * 0.24, fy - 0.42 + Math.sin(a) * 0.09, 0.055, 0, 7); c.fill(); } }
    } else drawAvatar(c, fx, fy - jy, p.look, sit ? seatDir(p.x, p.y, tl) : p.dir, p.run ? now * 1.75 : now, p.moving, sit);`],
// ---- nomes das salas: quando o cenário novo está ligado, ele desenha as placas nas portas (não em cima dos móveis) ----
[R`for (const z of map.zones) c.fillText(z.name.toUpperCase(), ox + (z.x + z.w / 2) * S, oy + (z.y + 0.5) * S);`,
 R`if (!(window.SALINHA_CENA && window.SALINHA_CENA.placas && window.SALINHA_CENA.on())) for (const z of map.zones) c.fillText(z.name.toUpperCase(), ox + (z.x + z.w / 2) * S, oy + (z.y + 0.5) * S);`],
];
