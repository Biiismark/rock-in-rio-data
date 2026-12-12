// Décima nona rodada: mapa pequeno (Praia, Restaurante, Lan house) sempre enche a tela.
// O zoom mínimo passa a ser o menor que ainda cobre a tela inteira, então não aparecem as bordas pretas ao afastar.
const R = String.raw;
export const app = [
[R`  S = (zoomN == null ? S0 : ZOOMS[clamp(zoomN, 0, ZOOMS.length - 1)]) || S0;`,
 R`  S = (zoomN == null ? S0 : ZOOMS[clamp(zoomN, 0, ZOOMS.length - 1)]) || S0;
  if (map && map.w && map.h) { const cobre = Math.max(cv.width / map.w, cv.height / map.h); if (S < cobre) S = ZOOMS.find((z) => z >= cobre) || ZOOMS[ZOOMS.length - 1]; }`]
];
