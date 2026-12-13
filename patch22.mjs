// Vigésima segunda rodada: andar mais rápido e alcance de voz maior para os adm.
// 1) Passo de 150 ms para 118 ms (anda uns 27% mais rápido) e corrida de 85 ms para 68 ms.
// 2) API.raioExtra(p): multiplica o alcance de voz da conversa por proximidade (foto.js usa para os adm);
//    vale dos dois lados (quem fala com um adm também o ouve de mais longe), no volume e no círculo em volta do boneco.
const R = String.raw;
export const app = [
[R`const STEP_MS = 150, R_IN = 3.6, R_OUT = 4.8;`,
 R`const STEP_MS = 118, R_IN = 3.6, R_OUT = 4.8;`],
[R`const pan = { x: 0, y: 0 }, ZOOMS = [32, 48, 64, 96, 144], RUN_MS = 85;`,
 R`const pan = { x: 0, y: 0 }, ZOOMS = [32, 48, 64, 96, 144], RUN_MS = 68;`],
[R`  return Math.hypot(me.x - p.x, me.y - p.y) <= (linked ? R_OUT : R_IN);`,
 R`  const ex = API.raioExtra ? API.raioExtra(p) || 1 : 1; return Math.hypot(me.x - p.x, me.y - p.y) <= (linked ? R_OUT : R_IN) * ex;`],
[R`  if (!zoneOf(me.x, me.y)) { const d = Math.hypot(me.rx - p.rx, me.ry - p.ry); v = clamp(1 - (d - 2) / (R_OUT - 2) * 0.85, 0.15, 1); }`,
 R`  if (!zoneOf(me.x, me.y)) { const ex = API.raioExtra ? API.raioExtra(p) || 1 : 1, d = Math.hypot(me.rx - p.rx, me.ry - p.ry); v = clamp(1 - (d - 2) / (R_OUT * ex - 2) * 0.85, 0.15, 1); }`],
[R`    const gx = me.rx + 0.5, gy = me.ry + 0.5, cor = conv ? '95,211,156' : '255,255,255', gr = c.createRadialGradient(gx, gy, R_IN * 0.78, gx, gy, R_IN);`,
 R`    const RI = R_IN * (API.raioExtra ? API.raioExtra(null) || 1 : 1), gx = me.rx + 0.5, gy = me.ry + 0.5, cor = conv ? '95,211,156' : '255,255,255', gr = c.createRadialGradient(gx, gy, RI * 0.78, gx, gy, RI);`],
[R`    c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, R_IN, 0, 7); c.fill();`,
 R`    c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, RI, 0, 7); c.fill();`],
[R`    c.strokeStyle = 'rgba(' + cor + ',' + (0.5 * ringA).toFixed(3) + ')'; c.lineWidth = 0.04; c.beginPath(); c.arc(gx, gy, R_IN, 0, 7); c.stroke();`,
 R`    c.strokeStyle = 'rgba(' + cor + ',' + (0.5 * ringA).toFixed(3) + ')'; c.lineWidth = 0.04; c.beginPath(); c.arc(gx, gy, RI, 0, 7); c.stroke();`]
];
