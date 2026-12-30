// Trigésima oitava rodada: avisa onde a câmera está a cada quadro (o vídeo do YouTube fica grudado na tela da TV do mapa).
const R = String.raw;
export const app = [
[R`cam.ox = ox; cam.oy = oy;`, R`cam.ox = ox; cam.oy = oy; if (API.naCamera) API.naCamera(ox, oy, S, cw / (cv.clientWidth || cw));`],
[R`function goToZone(z) {`, R`API.poeEm = (x, y) => { if (!me || !walk(x, y)) return false; me.x = me.rx = x; me.y = me.ry = y; me.path = me.goal = me.step = null; me.dir = 'down'; sendState(); return true; };
function goToZone(z) {`],
];
