// Vigésima nona rodada: conexão e chamada.
// 1) quem deixa a Salinha numa aba em segundo plano caía do prédio sem perceber (o navegador atrasa os relógios da aba e a
//    ligação com o servidor de tempo real expirava): agora o "estou aqui" roda fora da aba (worker), quem volta para a aba
//    entra de novo na hora, e ninguém fica chamando os outros enquanto está sem conexão;
// 2) compartilhar a tela não refaz mais a ligação inteira: a imagem entra na ligação que já existe (antes caía o som por uns segundos);
// 3) volume por pessoa (o módulo chamada.js decide o valor); 4) alcance da voz um pouco maior para quem não é adm;
// 5) porta do prédio: quem está na tela de entrada vê quantas pessoas estão lá dentro.
const R = String.raw;
export const app = [
// alcance da voz fora das salas: de 3,6 para 4,6 quadradinhos para ligar, de 4,8 para 6 para desligar (o do adm continua em 9 e 12: foto.js)
[R`const STEP_MS = 118, R_IN = 3.6, R_OUT = 4.8;`,
 R`const STEP_MS = 118, R_IN = 4.6, R_OUT = 6;`],
// o "estou aqui" da ligação com o servidor roda num worker: a aba em segundo plano não derruba mais a pessoa do prédio
[R`realtime: { params: { eventsPerSecond: 30 } } }) : null;`,
 R`realtime: { worker: true, params: { eventsPerSecond: 30 } } }) : null;`],
// a sala pode ser refeita (refaz) sem recarregar a página; ao reentrar vale o cartão de agora (e quem está invisível continua invisível)
[R`    const client = sb;
    const ch = client.channel('salinha:' + roomKey, { config: { broadcast: { self: false, ack: false }, presence: { key: meta.id } } });
    ch.on('presence', { event: 'sync' }, () => { h.roster(Object.values(ch.presenceState()).map((a) => a[0]).filter(Boolean)); });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => h.msg(payload));
    ch.subscribe((status) => { if (status === 'SUBSCRIBED') { ch.track(meta); h.status(true); } else h.status(false); });
    return { meta: (m) => ch.track(m), visivel: (on, m2) => { try { on ? ch.track(m2 || meta) : ch.untrack(); } catch (e) {} }, send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }), close:`,
 R`    const client = sb; let ch = null, visto = true;
    const junta = () => {
      const c = ch = client.channel('salinha:' + roomKey, { config: { broadcast: { self: false, ack: false }, presence: { key: meta.id } } });
      c.on('presence', { event: 'sync' }, () => { if (c === ch) h.roster(Object.values(c.presenceState()).map((a) => a[0]).filter(Boolean)); });
      c.on('broadcast', { event: 'm' }, ({ payload }) => { if (c === ch) h.msg(payload); });
      c.subscribe((status) => { if (c !== ch) return; if (status === 'SUBSCRIBED') { if (visto) c.track(meta); h.status(true); } else h.status(false); });
    };
    junta();
    return { meta: (m) => { meta = m; return ch.track(m); }, visivel: (on, m2) => { visto = !!on; try { if (on) { meta = m2 || meta; ch.track(meta); } else ch.untrack(); } catch (e) {} }, send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }),
      refaz: () => { const v = ch; ch = null; try { client.removeChannel(v); } catch (e) {} h.status(false); try { client.realtime.connect(); } catch (e) {} junta(); }, close:`],
// quem volta para a aba (ou acorda o computador) e está sem conexão entra de novo na sala na hora
[R`    status: (ok) => { if (ok && !netOk) { netOk = true; sendState(); } else if (!ok && netOk) { netOk = false; toast('Conexão caiu. Reconectando…'); } }
  });`,
 R`    status: (ok) => { if (ok && !netOk) { netOk = true; sendState(); } else if (!ok && netOk) { netOk = false; toast('Conexão caiu. Reconectando…'); } }
  });
  let religouEm = Date.now(); const religa = () => { if (!net || !net.refaz || netOk || document.hidden || navigator.onLine === false) return; const t = Date.now(); if (t - religouEm < 6000) return; religouEm = t; net.refaz(); };
  document.addEventListener('visibilitychange', () => setTimeout(religa, 1500)); addEventListener('online', () => setTimeout(religa, 800)); setInterval(religa, 20000);`],
// sem conexão ninguém chama ninguém (antes a aba ficava horas "ligando" para quem nem recebia o chamado)
[R`      p.farSince = 0;
      if (!p.pc && me.id < p.id && now - (p.lastTry || 0) > 1500) { p.lastTry = now; callPeer(p); }
    } else if (p.pc) {
      if (!p.farSince) p.farSince = now;
      if (now - p.farSince > 900) dropPC(p, true);
    }`,
 R`      p.farSince = 0; if (p.parado) acorda(p);
      if (!p.pc && me.id < p.id && netOk && now - (p.lastTry || 0) > 1500) { p.lastTry = now; callPeer(p); }
    } else if (p.pc) {
      if (!p.farSince) p.farSince = now;
      if (!p.parado && now - p.farSince > 900) { if (p.linked) estaciona(p); else dropPC(p, true); }
      else if (p.parado && now - p.farSince > 20000) dropPC(p, true);
    }`],
// quem sai do alcance e volta logo (andando para lá e para cá) não refaz a ligação: ela fica em espera por 20 s, sem som nem imagem
// indo para nenhum dos lados, e volta na hora. Antes cada ida e volta derrubava e refazia tudo, travando os dois.
[R`function manageLinks() {`,
 R`function estaciona(p) {
  p.parado = true;
  try { if (p.aSender) p.aSender.replaceTrack(null).catch(() => {}); if (p.vSender) p.vSender.replaceTrack(null).catch(() => {}); } catch (e) {}
  if (p.tile) { p.tile.t.hidden = true; p.tile.t.classList.remove('big'); p.tile.a.dataset.longe = '1'; p.tile.a.muted = true; }
  setVol(p);
}
function acorda(p) {
  p.parado = false; p.rxAt = performance.now(); p.rxBytes = 0;
  try { if (p.aSender) p.aSender.replaceTrack(micTrack || null).catch(() => {}); const v = curVideo(); if (p.vSender) p.vSender.replaceTrack(v).catch(() => {}); p.sentV = !!v; } catch (e) {}
  if (p.tile) { p.tile.t.hidden = false; p.tile.a.dataset.longe = ''; if (!window.SALINHA_SOM) p.tile.a.muted = false; else window.SALINHA_SOM(); syncTile(p); }
}
function manageLinks() {`],
[R`  const a = p.tile && p.tile.a; if (!a || volOk === false) return;
  let v = 1;`,
 R`  const a = p.tile && p.tile.a; if (!a) return;
  if (p.parado) { try { a.volume = 0; } catch (e) {} if (API.somDe) { try { API.somDe(p, a, 0); } catch (e) {} } return; }
  if (volOk === false) return;
  let v = 1;`],
[R`    if (!p.pc) continue;
    if (!p.linked) { sampleIce(p); continue; }`,
 R`    if (!p.pc || p.parado) continue;
    if (!p.linked) { sampleIce(p); continue; }`],
[R`const pc = p.pc; p.pc = null; p.linked = false; p.scrOn = false; p.aSender = p.vSender = null;`,
 R`const pc = p.pc; p.pc = null; p.linked = false; p.scrOn = false; p.parado = false; p.aSender = p.vSender = null;`],
[R`mic: !!micTrack, ua: navigator.userAgent.slice(0, 160) };`,
 R`mic: !!micTrack, ua: navigator.userAgent.slice(0, 160), rede: netOk ? 1 : 0, oc: document.hidden ? 1 : 0 };`],
// volume por pessoa: o módulo chamada.js devolve o volume final (0 quando a pessoa está silenciada só para mim)
[R`  a.volume = v;
  if (volOk === null) volOk = Math.abs(a.volume - v) < 0.01; // iOS ignora volume`,
 R`  if (volOk === null) { a.volume = v; volOk = Math.abs(a.volume - v) < 0.01; } // iOS ignora volume
  let ev = v; if (API.somDe) { try { ev = API.somDe(p, a, v); } catch (e) {} }
  a.volume = clamp(ev, 0, 1);`],
// compartilhar a tela (ou ligar a câmera) usa a ligação que já existe; só refaz se, em 2,5 s, nada tiver saído
[R`  for (const p of peers.values()) if (p.pc) { if (t && !p.sentV) callPeer(p); else if (p.vSender) p.vSender.replaceTrack(t).catch(() => {}); }`,
 R`  for (const p of peers.values()) if (p.pc && !p.parado) {
    if (p.vSender && p.linked) { const pc = p.pc; p.vSender.replaceTrack(t).then(() => { if (t) { p.sentV = true; confereVideo(p, pc, t); } }).catch(() => { if (t && p.pc === pc) callPeer(p); }); }
    else if (t && !p.sentV) callPeer(p); else if (p.vSender) p.vSender.replaceTrack(t).catch(() => {});
  }`],
[R`function makeTile(name, lk, self) {`,
 R`function confereVideo(p, pc, t) {
  setTimeout(async () => {
    if (p.pc !== pc || curVideo() !== t) return; let b = 0;
    try { (await pc.getStats()).forEach((r) => { if (r.type === 'outbound-rtp' && (r.kind || r.mediaType) === 'video') b += r.bytesSent || 0; }); } catch (e) { return; }
    if (!b && p.pc === pc && curVideo() === t) callPeer(p);
  }, 2500);
}
function makeTile(name, lk, self) {`],
// a tela compartilhada pede nitidez (texto legível) em vez de movimento suave
[R`scrTrack = s.getVideoTracks()[0]; scrTrack.onended = () => { scrTrack = null; pushVideo(); }; }`,
 R`scrTrack = s.getVideoTracks()[0]; try { scrTrack.contentHint = 'detail'; } catch (e) {} scrTrack.onended = () => { scrTrack = null; pushVideo(); }; }`],
// porta do prédio: quem está na tela de entrada vê quantas pessoas estão lá dentro (a quantidade e o visual dos bonecos, sem nomes)
[R`/* ---------------- Rede: Supabase Realtime ou abas locais ---------------- */`,
 R`/* ---------------- Porta do prédio: quantas pessoas estão lá dentro ---------------- */
let portaCh = null, portaBc = null, portaOk = false; const portaVe = new Set();
function portaAbre() {
  if (portaCh || portaBc || !bid) return;
  const avisa = (l) => portaVe.forEach((f) => { try { f(l); } catch (e) {} });
  if (online) {
    portaCh = sb.channel('porta:' + bid, { config: { presence: { key: uid() } } });
    portaCh.on('presence', { event: 'sync' }, () => avisa(Object.values(portaCh.presenceState()).map((a) => a[0]).filter(Boolean)));
    portaCh.subscribe((st) => { portaOk = st === 'SUBSCRIBED'; if (portaOk && me && !me.ghost && !$('#game').hidden) portaCh.track({ l: me.look }); });
  } else {
    const vistos = new Map(); portaBc = new BroadcastChannel('porta:' + bid);
    portaBc.onmessage = (e) => {
      const m = e.data || {};
      if (m.t === 'q') { if (me && !me.ghost && !$('#game').hidden) portaBc.postMessage({ t: 'a', id: me.id, l: me.look }); }
      else if (m.t === 'a' && m.id) vistos.set(m.id, { l: m.l, t: Date.now() }); else if (m.t === 'x') vistos.delete(m.id);
    };
    const roda = () => { if (me) return; const t = Date.now(); vistos.forEach((v, k) => { if (t - v.t > 7000) vistos.delete(k); }); avisa([...vistos.values()]); portaBc.postMessage({ t: 'q' }); };
    setInterval(roda, 2500); setTimeout(roda, 150); setTimeout(roda, 700);
  }
}
API.porta = {
  espia(f) { portaVe.add(f); portaAbre(); },
  marca(on) { try { if (portaCh) { if (portaOk) { on ? portaCh.track({ l: me.look }) : portaCh.untrack(); } } else if (portaBc && !on && me) portaBc.postMessage({ t: 'x', id: me.id }); } catch (e) {} }
};

/* ---------------- Rede: Supabase Realtime ou abas locais ---------------- */`],
[R`$('#lobby').hidden = true; $('#game').hidden = false; $('#banner').hidden = online;`,
 R`$('#lobby').hidden = true; $('#game').hidden = false; $('#banner').hidden = online; try { portaAbre(); API.porta.marca(true); } catch (e) {}`],
[R`    if (net) net.visivel(false); syncSelf();
  } else { if (net) net.visivel(true, myMeta()); sendState(); syncSelf(); }`,
 R`    if (net) net.visivel(false); API.porta.marca(false); syncSelf();
  } else { if (net) net.visivel(true, myMeta()); API.porta.marca(true); sendState(); syncSelf(); }`],
[R`API.ghost = () => !!(me && me.ghost);`,
 R`API.ghost = () => !!(me && me.ghost); API.redeOk = () => netOk;`],
];
