// Trigésima rodada: trocas de tela sem "piscada".
// 1) trocar de prédio e sair passam pela tela de espera (conta-chip.js) e a troca de prédio já cai dentro do prédio escolhido;
// 2) a entrada espera os módulos terminarem de carregar: quem entrava antes deles (atualização automática, clique rápido)
//    ficava sem parte dos botões e avisos, porque os módulos não viam o momento da entrada.
const R = String.raw;
export const app = [
[R`a.onclick = () => { closePops(); location.href = location.pathname + '?p=' + m.id; };`,
 R`a.onclick = () => { closePops(); const u = location.pathname + '?p=' + m.id; if (window.SALINHA_TROCA) window.SALINHA_TROCA(u, 'Indo para ' + String(m.nome || 'o prédio').slice(0, 40) + '…', true); else location.href = u; };`],
[R`$('#bOut').onclick = () => { location.href = location.pathname; };`,
 R`$('#bOut').onclick = () => { if (window.SALINHA_TROCA) window.SALINHA_TROCA(location.pathname, 'Saindo do prédio…', false); else location.href = location.pathname; };`],
[R`  if (entered) return; entered = true; $('#enter').disabled = true;`,
 R`  if (entered) return; entered = true; $('#enter').disabled = true;
  if (!window.SALINHA_MODULOS_OK) { const t0 = Date.now(); while (!window.SALINHA_MODULOS_OK && Date.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 60)); }`],
];
