// Trigésima nona rodada: cada pessoa escolhe como anda (toque na tela, controle na tela, teclado). A escolha mora em andar.js.
const R = String.raw;
export const app = [
[R`const d = KEYS[e.code]; if (!d) return; e.preventDefault();`, R`const d = KEYS[e.code]; if (!d || (API.anda && !API.anda('teclado'))) return; e.preventDefault();`],
[R`    me.path = findPath(me.x, me.y, tx, ty); me.goal = me.path.length ? me.path[me.path.length - 1] : null;
    closePops();`, R`    if (API.anda && !API.anda('tela')) { closePops(); if (API.toqueDesligado) API.toqueDesligado(); return; }
    me.path = findPath(me.x, me.y, tx, ty); me.goal = me.path.length ? me.path[me.path.length - 1] : null;
    closePops();`],
[R`API.poeEm = (x, y) => {`, R`API.soltaTeclas = () => { held.length = 0; joy = null; joyRun = false; };
API.poeEm = (x, y) => {`],
];
