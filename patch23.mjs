// Vigésima terceira rodada: modo invisível para os adm (ficar fora do mapa, da lista e da lotação).
// Invisível: sai da presença (ninguém vê nem é avisado), microfone e câmera desligados e nenhuma chamada se forma.
// Ao aparecer de novo, entra como qualquer pessoa, sem aviso. Quem controla quando aparece é o adm.
const R = String.raw;
export const app = [
// expõe ligar/desligar a presença no canal (online e no modo demonstração)
[R`return { meta: (m) => ch.track(m), send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }), close:`,
 R`return { meta: (m) => ch.track(m), visivel: (on, m2) => { try { on ? ch.track(m2 || meta) : ch.untrack(); } catch (e) {} }, send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }), close:`],
[R`return { meta: (m) => { meta = m; bc.postMessage({ k: '_hi', meta }); }, send: (p) => bc.postMessage(p), close:`,
 R`return { meta: (m) => { meta = m; bc.postMessage({ k: '_hi', meta }); }, visivel: (on, m2) => { if (on) { meta = m2 || meta; bc.postMessage({ k: '_hi', meta }); } else bc.postMessage({ k: '_bye', id: meta.id }); }, send: (p) => bc.postMessage(p), close:`],
// invisível: não anuncia posição nem fala
[R`  lastSt = performance.now();
  send({ k: 'st',`,
 R`  if (me && me.ghost) return;
  lastSt = performance.now();
  send({ k: 'st',`],
// invisível: nenhuma chamada por proximidade
[R`function shouldLink(p, linked) {
  if (API.podeFalar && !API.podeFalar(p)) return false;`,
 R`function shouldLink(p, linked) {
  if (me && me.ghost) return false;
  if (API.podeFalar && !API.podeFalar(p)) return false;`],
// controle do modo invisível, exposto aos módulos
[R`Object.assign(API, { peers, MAPS, online, sys, send, closePops, renderMap, goTo, goToZone, zoneOf: (x, y) => zoneOf(x, y), me: () => me, map: () => map, dono: () => dono, retrack: () => { if (net) net.meta(myMeta()); } });`,
 R`Object.assign(API, { peers, MAPS, online, sys, send, closePops, renderMap, goTo, goToZone, zoneOf: (x, y) => zoneOf(x, y), me: () => me, map: () => map, dono: () => dono, retrack: () => { if (net) net.meta(myMeta()); } });
API.ghost = () => !!(me && me.ghost);
API.invisivel = (on) => {
  if (!me) return false; me.ghost = !!on;
  if (me.ghost) {
    if (micOn && micTrack) { micOn = false; micTrack.enabled = false; }
    if (camTrack) { camTrack.stop(); camTrack = null; }
    if (scrTrack) { scrTrack.stop(); scrTrack = null; }
    for (const p of [...peers.values()]) if (p.pc) dropPC(p, true);
    if (net) net.visivel(false); syncSelf();
  } else { if (net) net.visivel(true, myMeta()); sendState(); syncSelf(); }
  return me.ghost;
};`]
];
