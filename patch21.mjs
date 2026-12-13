// Vigésima primeira rodada: andar mais suave e ganchos para enfeitar o boneco e a plaquinha do nome (adm).
// 1) Passos emendados: o tempo que sobra de um passo entra no próximo, sem a paradinha a cada quadrado.
// 2) Os outros jogadores andam numa velocidade constante, apertam o passo quando ficam para trás e não "piscam" entre um quadrado e outro.
// 3) API.antesBoneco / API.depoisBoneco (desenho em volta do boneco) e API.placa (plaquinha do nome).
const R = String.raw;
export const app = [
[R`    if (k >= 1) { me.rx = me.x; me.ry = me.y; me.step = null; }`,
 R`    if (k >= 1) { me.rx = me.x; me.ry = me.y; me.sobra = now - me.step.t0 - (me.step.ms || STEP_MS); me.step = null; }`],
[R`me.step = { fx: me.x, fy: me.y, t0: now, ms: me.run ? RUN_MS : STEP_MS };`,
 R`me.step = { fx: me.x, fy: me.y, t0: now - Math.max(0, Math.min(me.sobra || 0, 60)), ms: me.run ? RUN_MS : STEP_MS };`],
[R`  me.moving = !!me.step; if (!me.moving) me.run = false;`,
 R`  me.sobra = 0; if (me.step) { const k2 = Math.min(1, (now - me.step.t0) / (me.step.ms || STEP_MS)); me.rx = me.step.fx + (me.x - me.step.fx) * k2; me.ry = me.step.fy + (me.y - me.step.fy) * k2; } me.moving = !!me.step; if (!me.moving) me.run = false;`],
[R`    if (d < 0.01 || d > 4) { p.rx = p.x; p.ry = p.y; p.moving = false; }`,
 R`    if (d < 0.01 || d > 4) { p.rx = p.x; p.ry = p.y; p.moving = !!p.andou && now - p.andou < 170; }`],
[R`    else { const k = Math.min(1, (dt / (p.run ? RUN_MS : STEP_MS)) * 1.1 / d); p.rx += dx * k; p.ry += dy * k; p.moving = true; }`,
 R`    else { const v = (dt / (p.run ? RUN_MS : STEP_MS)) * (d > 1.05 ? Math.min(2.4, 0.7 + d * 0.55) : 0.96), k = Math.min(1, v / d); p.rx += dx * k; p.ry += dy * k; p.moving = true; p.andou = now; }`],
[R`} else drawAvatar(c, fx, fy - jy, p.look, sit ? seatDir(p.x, p.y, tl) : p.dir, p.run ? now * 1.75 : now, p.moving, sit);`,
 R`} else { if (API.antesBoneco) { try { API.antesBoneco(c, p, fx, fy - jy, now, sit); } catch (e) {} } drawAvatar(c, fx, fy - jy, p.look, sit ? seatDir(p.x, p.y, tl) : p.dir, p.run ? now * 1.75 : now, p.moving, sit); if (API.depoisBoneco) { try { API.depoisBoneco(c, p, fx, fy - jy, now, sit); } catch (e) {} } }`],
[R`    pill(c, lb, sx, sy, p.spk ? '#2f8f68' : 'rgba(15,17,26,.78)', '#fff');`,
 R`    let placou = false; if (API.placa) { try { placou = API.placa(c, p, lb, sx, sy, dpr, now, bd); } catch (e) {} }
    if (!placou) pill(c, lb, sx, sy, p.spk ? '#2f8f68' : 'rgba(15,17,26,.78)', '#fff');`]
,
[R`    if (bd) { c.fillStyle = bd; c.beginPath(); c.arc(sx - c.measureText(lb).width / 2 - 12 * dpr, sy - 8.5 * dpr, 4 * dpr, 0, 7); c.fill(); }`,
 R`    if (bd && !placou) { c.fillStyle = bd; c.beginPath(); c.arc(sx - c.measureText(lb).width / 2 - 12 * dpr, sy - 8.5 * dpr, 4 * dpr, 0, 7); c.fill(); }`]
];
