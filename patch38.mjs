// Trigésima oitava rodada: avisa onde a câmera está a cada quadro (o vídeo do YouTube fica grudado na tela da TV do mapa).
const R = String.raw;
export const app = [
[R`cam.ox = ox; cam.oy = oy;`, R`cam.ox = ox; cam.oy = oy; if (API.naCamera) API.naCamera(ox, oy, S, cw / (cv.clientWidth || cw));`],
];
