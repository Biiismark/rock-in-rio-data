// Trigésima terceira rodada: volta no mesmo lugar depois de recarregar, caminho que respeita a sala, conversa com hora, link,
// reação e histórico neste navegador, e retorno claro ao compartilhar a tela.
const R = String.raw;
export const app = [
// ---- só é sala fechada o que tem parede em volta. Área aberta (fliperama da lan house, praia, mesas do restaurante) não escurece o
// resto do mapa e não prende a conversa: vale o raio de aproximação. areaOf continua dizendo em que lugar a pessoa está. ----
[R`const zoneOf = (x, y) => map.zones.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) || null;`,
 R`const areaOf = (x, y) => map.zones.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) || null, paredesZ = new WeakMap();
function fechada(z) {
  const v = paredesZ.get(z), t = Date.now(); if (v && v.g === map.g && t - v.t < 3000) return v.f; let n = 0, w = 0;
  const ve = (x, y) => { const q = (map.g[y] || [])[x]; n++; if (q === undefined || q === WALL || (q >= WINDOW && q <= PICTURE)) w++; };
  for (let x = z.x; x < z.x + z.w; x++) { ve(x, z.y - 1); ve(x, z.y + z.h); } for (let y = z.y; y < z.y + z.h; y++) { ve(z.x - 1, y); ve(z.x + z.w, y); }
  const f = w / n >= 0.75; paredesZ.set(z, { g: map.g, t, f }); return f;
}
const zoneOf = (x, y) => { const z = areaOf(x, y); return z && fechada(z) ? z : null; };`],
[R`if (walk(nx, ny) && !zoneOf(nx, ny)) return [nx, ny];`, R`if (walk(nx, ny) && !areaOf(nx, ny)) return [nx, ny];`],
[R`if (walk(nx, ny) && !zoneOf(nx, ny)) { p.x = nx;`, R`if (walk(nx, ny) && !areaOf(nx, ny)) { p.x = nx;`],
[R`const z = p === me || p.known ? zoneOf(p.x, p.y) : null; if (z) row`, R`const z = p === me || p.known ? areaOf(p.x, p.y) : null; if (z) row`],
[R`zoneOf: (x, y) => zoneOf(x, y), me:`, R`zoneOf: (x, y) => zoneOf(x, y), areaOf: (x, y) => areaOf(x, y), me:`],
// o escurecido das salas entra e sai de leve, sem piscar na porta
[R`  if (mz) {
    c.fillStyle = 'rgba(12,14,24,.5)';
    c.fillRect(0, 0, map.w, mz.y); c.fillRect(0, mz.y + mz.h, map.w, map.h - mz.y - mz.h);
    c.fillRect(0, mz.y, mz.x, mz.h); c.fillRect(mz.x + mz.w, mz.y, map.w - mz.x - mz.w, mz.h);
  } else {`,
 R`  if (mz && render.dz !== mz) { render.dz = mz; render.da = Math.min(render.da || 0, 0.2); }
  render.da = clamp((render.da || 0) + (mz ? 0.07 : -0.09), 0, 1); const dz = render.dz;
  if (dz && render.da > 0) {
    c.fillStyle = 'rgba(12,14,24,' + (0.5 * render.da).toFixed(3) + ')';
    c.fillRect(0, 0, map.w, dz.y); c.fillRect(0, dz.y + dz.h, map.w, map.h - dz.y - dz.h);
    c.fillRect(0, dz.y, dz.x, dz.h); c.fillRect(dz.x + dz.w, dz.y, map.w - dz.x - dz.w, dz.h);
  }
  if (!mz) {`],
// ---- troca de mapa sem travar: as miniaturas dos 7 mapas eram desenhadas todas de uma vez a cada entrada; agora só as que aparecem, uma por vez ----
[R`    const th = renderMap(m, 8); m.thumb = th;`, R`    const th = mini(m); if (!pidLink) mini(m, null, true);`],
[R`  MAPS.forEach((m) => {
    const b = el('button', 'off');`, R`  const pidLink = new URLSearchParams(location.search).get('p');
  MAPS.forEach((m) => {
    const b = el('button', 'off');`],
[R`const th = MAPS.find((m) => m.id === mapId).thumb;`, R`const th = mini(MAPS.find((m) => m.id === mapId), null, !sessionStorage.getItem('salinha.viagem'));`],
[R`function renderMap(m, px) {`, R`const filaMini = []; let miniT = 0; const nasceu = Date.now();
function mini(m, cb, pede) {
  if (!m.thumb) { m.thumb = document.createElement('canvas'); m.thumb.width = m.w * 8; m.thumb.height = m.h * 8; }
  if (cb && m.miniOk) { cb(m.thumb); return m.thumb; }
  if ((cb || pede) && !m.miniOk) { filaMini.push([m, cb]); if (!miniT) miniT = setTimeout(rodaMini, 30); }
  return m.thumb;
}
function pintaMini(m) { if (m.miniOk) return; const t = renderMap(m, 8); m.thumb.getContext('2d').drawImage(t, 0, 0, m.thumb.width, m.thumb.height); m.miniOk = true; }
function rodaMini() {
  miniT = 0; const C = window.SALINHA_CENA; if (!(C && C.on && C.on()) && Date.now() - nasceu < 7000) { miniT = setTimeout(rodaMini, 120); return; }
  const q = filaMini.shift(); if (!q) return; try { pintaMini(q[0]); if (q[1]) q[1](q[0].thumb); } catch (e) { console.warn('miniatura', e); }
  if (filaMini.length) miniT = setTimeout(rodaMini, 40);
}
function renderMap(m, px) {`],
[R`predioId: () => bid, peers, MAPS, online, sys, send, closePops, renderMap, goTo,`, R`predioId: () => bid, peers, MAPS, online, sys, send, closePops, renderMap, mini, goTo,`],
[R`  selfTile = makeTile(name, look, true);`, R`  if (map.w > 40) mini(map, null, true);
  selfTile = makeTile(name, look, true);`],
// com a animação da viagem cobrindo a tela, o prédio por baixo não precisa ser desenhado
[R`updateMe(now); updatePeers(now, dt); render(now);`, R`updateMe(now); updatePeers(now, dt); if (window.SALINHA_PARTINDO !== 2) render(now);`],
// ---- recarregou: volta onde estava (mesma aba, mesmo prédio e mapa, até 10 minutos) ----
[R`  const [sx, sy] = freeNear(map.spawn[0], map.spawn[1]);`,
 R`  let ps = null; try { ps = JSON.parse(sessionStorage.getItem('salinha.pos') || 'null'); } catch (e) {}
  const [sx, sy] = ps && ps.b === bid && ps.m === map.id && Date.now() - ps.t < 6e5 && walk(ps.x, ps.y) ? [ps.x, ps.y] : freeNear(map.spawn[0], map.spawn[1]);
  const guardaPos = () => { try { if (me && !$('#game').hidden) sessionStorage.setItem('salinha.pos', JSON.stringify({ b: bid, m: map.id, x: me.x, y: me.y, t: Date.now() })); } catch (e) {} };
  setInterval(guardaPos, 1500); addEventListener('pagehide', guardaPos); const gelo = loadIce();`],
[R`  await Promise.race([loadIce(), new Promise((r) => setTimeout(r, 2500))]);`, R`  await Promise.race([gelo, new Promise((r) => setTimeout(r, 1500))]);`],
// ---- caminho: se o destino é dentro de uma sala e a casa está ocupada, para na casa livre mais perto DENTRO da sala ----
[R`  prev[q[0]] = q[0]; let best = q[0], bd = 1e9;`, R`  prev[q[0]] = q[0]; let best = q[0], bd = 1e9; const tz = areaOf(tx, ty);`],
[R`d = Math.abs(cx - tx) + Math.abs(cy - ty);
    if (d < bd)`, R`d = Math.abs(cx - tx) + Math.abs(cy - ty) + (tz && areaOf(cx, cy) !== tz ? 60 : 0);
    if (d < bd)`],
// ---- ir para uma sala: para num quadradinho livre do meio dela, nunca em cima de mesa, cadeira ou de outra pessoa ----
[R`function goToZone(z) {
  me.path = findPath(me.x, me.y, Math.floor(z.x + z.w / 2), Math.floor(z.y + z.h / 2));`,
 R`function pousa(z) {
  const cx = z.x + (z.w - 1) / 2, cy = z.y + (z.h - 1) / 2, gente = new Set([...peers.values()].filter((p) => p.known).map((p) => p.x + ',' + p.y)); let b = null, bd = 1e9;
  for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) { if (!walk(x, y) || (map.g[y][x] !== 0 && map.g[y][x] !== 7) || gente.has(x + ',' + y)) continue; const d = Math.abs(x - cx) + Math.abs(y - cy); if (d < bd) { bd = d; b = [x, y]; } }
  return b || [Math.floor(z.x + z.w / 2), Math.floor(z.y + z.h / 2)];
}
// elevador: chega na hora. Se não existe caminho até lá (sala trancada), não vai.
API.levaPara = (z) => {
  const [x, y] = pousa(z), c = findPath(me.x, me.y, x, y), f = c.length ? c[c.length - 1] : [me.x, me.y]; if (f[0] !== x || f[1] !== y) return false;
  me.x = me.rx = x; me.y = me.ry = y; me.path = me.goal = me.step = null; me.dir = 'down'; sendState(); return true;
};
function goToZone(z) {
  const [px, py] = pousa(z); me.path = findPath(me.x, me.y, px, py);`],
[R`    me.path = findPath(me.x, me.y, tx, ty); me.goal = me.path.length ? me.path[me.path.length - 1] : null;
    closePops();`, R`    if (!(mm && px >= mm.x && px <= mm.x + mm.w && py >= mm.y && py <= mm.y + mm.h) && emit('toque', { x: (px - cam.ox) / S, y: (py - cam.oy) / S })) return;
    me.path = findPath(me.x, me.y, tx, ty); me.goal = me.path.length ? me.path[me.path.length - 1] : null;
    closePops();`],
// ---- conversa ----
[R`function addChat(name, text, mine) {
  const p = el('p', mine ? 'me' : null); p.append(el('b', null, name + ' '), text);
  const box = $('#msgs');`,
 R`const chatChave = () => 'chat.' + (bid || 'demo'), chatHora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
let chatN = 0, chatAntes = '';
const chatId = () => (me ? me.id : 'x') + '.' + Date.now().toString(36) + (chatN++).toString(36);
function comLinks(text) {
  return String(text).split(/(https?:\/\/[^\s<>"']+)/g).map((s, i) => { if (i % 2 === 0) return s; const fim = (s.match(/[.,!?;:)\]]+$/) || [''])[0], u = fim ? s.slice(0, -fim.length) : s; let ok = null; try { ok = new URL(u); } catch (e) {} if (!ok) return s; const a = el('a', null, u); a.href = ok.href; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow'; const q = el('span'); q.append(a, fim); return q; });
}
function chatDia(t) { const d = new Date(t).toDateString(); if (d === chatAntes) return; const hoje = d === new Date().toDateString(); if (chatAntes || !hoje) $('#msgs').append(el('p', 'sys', hoje ? 'Hoje' : new Date(t).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }))); chatAntes = d; }
function chatReage(id, e, n) { const q = [...$('#msgs').children].find((x) => x.dataset.id === id); if (!q) return; let r = q.querySelector('.reac'); if (!r) { r = el('span', 'reac'); q.append(r); } let b = [...r.children].find((x) => x.dataset.e === e); if (!b) { b = el('i'); b.dataset.e = e; b.dataset.q = '[]'; r.append(b); } const l = JSON.parse(b.dataset.q), k = l.indexOf(n); if (k >= 0) l.splice(k, 1); else if (l.length < 60) l.push(n); if (!l.length) { b.remove(); return; } b.dataset.q = JSON.stringify(l); b.textContent = e + ' ' + l.length; b.title = l.join(', '); }
const REACS = ['👍', '❤️', '😂', '🎉', '👀', '✅'];
function addChat(name, text, mine, o) {
  o = o || {}; const t = o.t || Date.now(), p = el('p', mine ? 'me' : null); chatDia(t); p.dataset.id = o.id || chatId();
  p.append(el('b', null, name + ' '), ...comLinks(text)); const h = el('small', 'hora', chatHora(t)); h.title = new Date(t).toLocaleString('pt-BR'); p.append(h);
  const mais = el('button', 'rg', '☺'); mais.type = 'button'; mais.title = 'Reagir'; mais.setAttribute('aria-label', 'Reagir'); p.append(mais);
  mais.onclick = () => { const v = p.querySelector('.rgs'); if (v) { v.remove(); return; } const m = el('span', 'rgs'); REACS.forEach((e) => { const b = el('button', null, e); b.type = 'button'; b.onclick = () => { m.remove(); send({ k: 'chreac', id: p.dataset.id, e }); chatReage(p.dataset.id, e, me.name); }; m.append(b); }); p.append(m); };
  if (!o.velha) { const l = (store.get(chatChave(), []) || []).filter((x) => x && Date.now() - x.t < 3 * 864e5).slice(-149); l.push({ n: String(name).slice(0, 18), x: String(text).slice(0, 300), t, m: mine ? 1 : 0 }); store.set(chatChave(), l); }
  const box = $('#msgs');`],
[R`  if (!mine && $('#chat').hidden) { unread++;`, R`  if (!o.velha && !mine && $('#chat').hidden) { unread++;`],
[R`function sys(text) {`, R`function chatVelho() {
  const st = el('style'); st.textContent = '#msgs p{position:relative}#msgs p a{color:inherit;font-weight:800;text-decoration:underline;overflow-wrap:anywhere}#msgs .hora{margin-left:8px;opacity:.6;font-size:11px;font-weight:700;white-space:nowrap}#msgs .rg{position:absolute;right:4px;top:-9px;width:26px;height:22px;border:0;border-radius:9px;background:#2c3352;color:#f3f1ea;font-size:14px;line-height:1;opacity:0;cursor:pointer}#msgs p:hover .rg,#msgs .rg:focus-visible{opacity:1}@media (pointer:coarse){#msgs .rg{opacity:.55}}#msgs .rgs{display:flex;gap:2px;margin-top:5px}#msgs .rgs button{border:0;background:rgba(255,255,255,.12);border-radius:8px;padding:3px 6px;font-size:16px;cursor:pointer}#msgs .reac{display:flex;gap:4px;margin-top:4px}#msgs .reac i{font-style:normal;font-size:12.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,.14)}'; document.head.append(st);
  const l = (store.get(chatChave(), []) || []).filter((x) => x && typeof x.x === 'string' && Date.now() - x.t < 3 * 864e5); if (!l.length) return; l.forEach((x) => addChat(String(x.n || 'Alguém'), x.x, !!x.m, { t: x.t, velha: true }));
  $('#msgs').append(el('p', 'sys', 'Acima: a conversa que este navegador guardou (3 dias).'));
}
function sys(text) {`],
[R`addChat(p ? p.name : 'Alguém', text, false);`, R`addChat(p ? p.name : 'Alguém', text, false, { id: String(m.i || '').slice(0, 60) || null });`],
[R`  else if (m.k === 'aviso') showAviso(`, R`  else if (m.k === 'chreac') { if (p && REACS.includes(m.e)) chatReage(String(m.id || ''), m.e, p.name); }
  else if (m.k === 'aviso') showAviso(`],
[R`inp.value = ''; send({ k: 'chat', x: text }); addChat(me.name, text, true);`, R`inp.value = ''; const cid = chatId(); send({ k: 'chat', x: text, i: cid }); addChat(me.name, text, true, { id: cid });`],
[R`  refreshPeople(); sys('Você entrou em ' + predio.nome);`, R`  try { chatVelho(); } catch (e) {}
  refreshPeople(); sys('Você entrou em ' + predio.nome);`],
// ---- compartilhar a tela: sempre diz o que aconteceu, e um selo fica na tela enquanto durar ----
[R`    catch (e) { try { s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }); } catch (e2) { return; } }`,
 R`    catch (e) {
      if (e && e.name === 'NotAllowedError') { toast('A tela não foi compartilhada: nenhuma janela foi escolhida ou o navegador bloqueou. Toque em Tela para tentar de novo.', 6500); return; }
      try { s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }); } catch (e2) { toast('Não consegui compartilhar a tela neste navegador' + (e2 && e2.name === 'NotAllowedError' ? ': nenhuma janela foi escolhida.' : '. No computador, use o Chrome ou o Edge.'), 6500); return; }
    }`],
[R`function pushVideo() {
  const t = curVideo();`,
 R`let seloT = 0;
function seloTela() {
  let b = $('#telaSelo'); if (!scrTrack) { clearInterval(seloT); seloT = 0; if (b) { b.remove(); toast('Você parou de compartilhar a tela.', 3000); } return; }
  if (!b) { b = el('div'); b.id = 'telaSelo'; b.setAttribute('role', 'status'); b.style.cssText = 'position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:30;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 14px;border-radius:12px;background:#c62f2f;color:#fff;font:800 13.5px Nunito,system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.4)'; const x = el('button', null, 'Parar'); x.type = 'button'; x.style.cssText = 'border:0;border-radius:8px;padding:6px 12px;background:#fff;color:#8f1d1d;font:900 13px Nunito,system-ui,sans-serif;cursor:pointer'; x.onclick = () => { if (scrTrack) toggleScreen(); }; b.append(el('span'), x); $('#game').append(b); }
  let n = 0; for (const p of peers.values()) if (p.linked && !p.parado) n++; const tx = n ? 'Você está mostrando a tela para ' + n + (n === 1 ? ' pessoa' : ' pessoas') : 'Tela compartilhada, mas ninguém está perto para ver'; if (b.firstChild.textContent !== tx) b.firstChild.textContent = tx; if (!seloT) seloT = setInterval(seloTela, 1000);
}
function pushVideo() {
  seloTela(); const t = curVideo();`],
];
