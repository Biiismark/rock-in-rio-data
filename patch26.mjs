// Vigésima sexta rodada: adm não leva soco. Vale nos dois lados: quem tenta socar um adm não sai do lugar (e vê um aviso),
// e o aparelho de cada um ignora soco que chegue contra um adm, mesmo vindo de uma versão antiga do jogo.
const R = String.raw;
export const app = [
[R`function marcaSoco(quem, alvo, t) {
  const dx = alvo.rx - quem.rx,`,
 R`function marcaSoco(quem, alvo, t) {
  if (API.ehAdm && API.ehAdm(alvo)) return false;
  const dx = alvo.rx - quem.rx,`],
[R`  if (!alvo) { let best = 1.25; for (const q of peers.values()) { if (!q.known) continue; const d = Math.hypot(q.rx - me.rx, q.ry - me.ry); if (d < best) { best = d; alvo = q; } } }`,
 R`  if (!alvo) { let best = 1.25; for (const q of peers.values()) { if (!q.known || (API.ehAdm && API.ehAdm(q))) continue; const d = Math.hypot(q.rx - me.rx, q.ry - me.ry); if (d < best) { best = d; alvo = q; } } }
  if (alvo && alvo !== me && API.ehAdm && API.ehAdm(alvo)) { if (API.toast) API.toast('Adm não leva soco.'); return false; }`],
];
