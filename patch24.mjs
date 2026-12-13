// Vigésima quarta rodada: área livre no alto da tela. Quando os vídeos da chamada estão lá em cima,
// a câmera centraliza o boneco no espaço que sobra embaixo deles e deixa o mapa descer além da borda,
// para os vídeos não taparem as salas de cima. O tamanho ocupado vem de window.SALINHA_TOPO (topo.js), em px de tela.
const R = String.raw;
export const app = [
[R`  const vw = cw / S, vh = chh / S;
  if (me.moving && !dragging)`,
 R`  const vw = cw / S, vh = chh / S, topo = Math.min(vh * 0.36, (window.SALINHA_TOPO || 0) * (cw / (cv.clientWidth || cw)) / S);
  if (me.moving && !dragging)`],
// dentro de uma sala, a parede de cima dela fica logo abaixo dos vídeos (sem deixar o boneco ir para trás da barra de baixo);
// o ajuste entra aos poucos, para a câmera não dar tranco ao cruzar a porta
[R`  if (me.moving && !dragging) { pan.x *= 0.86;`,
 R`  let camAlvo = 0;
  if (topo > 0.05 && map.h > vh) { const zc = zoneOf(Math.round(me.rx), Math.round(me.ry)); if (zc) { const basec = me.ry + 0.5 - topo / 2, pe = 100 * (cw / (cv.clientWidth || cw)) / S + 0.9; camAlvo = Math.min(0, Math.max(zc.y - 1 + vh / 2 - topo - basec, me.ry + 0.5 - vh / 2 + pe - basec)); } }
  render.aj = (render.aj || 0) + (camAlvo - (render.aj || 0)) * 0.1; if (Math.abs(render.aj) < 0.004) render.aj = 0;
  if (me.moving && !dragging) { pan.x *= 0.86;`],
[R`clamp(me.ry + 0.5, vh / 2 - 1, map.h - vh / 2 + 2);`,
 R`clamp(me.ry + 0.5 - topo / 2 + render.aj, vh / 2 - 1 - topo, map.h - vh / 2 + 2);`],
[R`clamp(by + pan.y, vh / 2 - 1, map.h - vh / 2 + 2);`,
 R`clamp(by + pan.y, vh / 2 - 1 - topo, map.h - vh / 2 + 2);`],
];
