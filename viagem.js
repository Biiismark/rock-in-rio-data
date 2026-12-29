// Viagem do prédio: o dono leva todo mundo para outro mapa (praia, restaurante, lan house) com um toque, e traz de volta.
// O servidor guarda para onde o prédio foi (salinha_viagem); quem entra durante a viagem já cai no destino.
// Para trocar de mapa a página recarrega; a animação cobre a troca e a entrada é refeita sozinha, sem passar pela tela inicial.
(() => {
'use strict';
const S = window.SALINHA; if (!S || window.SALINHA_VIAGEM) return; window.SALINHA_VIAGEM = true;
const CFG = window.SALINHA_CONFIG || {}, AV = window.SALINHA_AVATAR, { $, el } = S;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey);
const pid = () => (S.predioId && S.predioId()) || new URLSearchParams(location.search).get('p') || '';
const DEST = {
  praia: { nome: 'Praia', art: 'a', indo: 'Partiu, praia', cor: '#178fb8' },
  restaurante: { nome: 'Restaurante', art: 'o', indo: 'Bora jantar fora', cor: '#a8482a' },
  lanhouse: { nome: 'Lan house', art: 'a', indo: 'Partiu, lan house', cor: '#3a2a78' },
  cobertura: { nome: 'Cobertura', art: 'a', indo: 'Bora para a cobertura', cor: '#2b2a5c' },
  parque: { nome: 'Parque', art: 'o', indo: 'Partiu, parque', cor: '#2f6b3c' },
  casa: { nome: 'casa', art: '', indo: 'Voltando para casa', cor: '#2c3554' },
};
const nomeMapa = (id) => { const m = (S.MAPS || []).find((q) => q.id === id); return m ? m.name : id; };
const casa = () => (S.predio && S.predio() && S.predio().mapa) || '';
const emViagem = () => (S.predio && S.predio() && S.predio().viagem) || null;
const destinos = () => Object.keys(DEST).filter((k) => k !== 'casa' && k !== casa() && k !== (S.map() && S.map().id) && (S.MAPS || []).some((m) => m.id === k));
const semMov = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

const css = el('style'); css.textContent =
  '#bViagem{background:linear-gradient(160deg,#2aa7d1,#1b7fb0)!important;color:#fff!important}#bViagem.on{background:linear-gradient(160deg,#f2b84b,#e0902a)!important;color:#2a1c05!important}' +
  '#viagemPop{max-width:340px}#viagemPop h3{margin-bottom:4px}#viagemPop p{margin:0 14px 10px;font:600 12.5px/1.45 Nunito,system-ui,sans-serif;opacity:.78}' +
  '#viagemPop .dest{display:flex;flex-direction:column;gap:8px;padding:0 10px 10px}#viagemPop .dest button{display:flex;align-items:center;gap:11px;text-align:left;padding:8px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.05);color:inherit;font:inherit;cursor:pointer}' +
  '#viagemPop .dest button:hover{background:rgba(255,255,255,.1)}#viagemPop .dest canvas{width:86px;height:56px;border-radius:9px;object-fit:cover;flex:none;image-rendering:pixelated;background:#0003}' +
  '#viagemPop .dest strong{display:block;font:800 14.5px Nunito,system-ui,sans-serif}#viagemPop .dest span{font:600 12px Nunito,system-ui,sans-serif;opacity:.72}' +
  '#viagemPop .dest button.volta{background:linear-gradient(160deg,#f2b84b,#e0902a);color:#2a1c05;border-color:transparent;justify-content:center;text-align:center;padding:12px;font:800 14.5px Nunito,system-ui,sans-serif}' +
  '#viagemPop .linha{display:flex;gap:8px;margin:6px 10px 10px}#viagemPop .linha button{flex:1;padding:11px;border-radius:12px;border:0;font:800 14px Nunito,system-ui,sans-serif;cursor:pointer}' +
  '#viagemPop .linha .vai{background:linear-gradient(160deg,#2aa7d1,#1b7fb0);color:#fff}#viagemPop .linha .nao{background:rgba(255,255,255,.1);color:inherit}' +
  '#viagemTela{position:fixed;inset:0;z-index:99998;overflow:hidden;background:#0b0d16;opacity:0;transition:opacity .28s}#viagemTela.on{opacity:1}' +
  '#viagemTela canvas{position:absolute;inset:0;width:100%;height:100%;}' +
'#viagemTela .txt{position:absolute;left:0;right:0;top:5%;text-align:center;color:#fff;padding:0 16px;transition:opacity .35s}#viagemTela.perto .txt{opacity:0}' +
  '#viagemTela .txt b{display:block;font:800 clamp(30px,5.6vw,60px)/1.05 "Bricolage Grotesque",Nunito,system-ui,sans-serif;letter-spacing:-.01em;text-shadow:0 4px 0 #1b1530,0 0 26px rgba(12,10,40,.8);transform:translateY(14px);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .4s}' +
  '#viagemTela .txt i{display:inline-block;margin-top:10px;padding:5px 14px;border-radius:999px;background:rgba(18,15,44,.72);font:800 clamp(13px,1.7vw,17px) Nunito,system-ui,sans-serif;font-style:normal;opacity:0;transition:opacity .5s .25s}' +
  '#viagemTela.on .txt b{transform:none;opacity:1}#viagemTela.on:not(.perto) .txt i{opacity:1}';
document.head.append(css);

/* ---------- a cena: todo mundo do prédio andando junto, à noite, com fogos no céu, até o cartão-postal do destino ----------
   O cartão é o próprio mapa de lá; a câmera entra nele e a página troca por trás dessa mesma imagem. */
const carrega = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const FOCO = { sede: [29, 22], praia: [32, 22], restaurante: [17, 13], lanhouse: [16, 11], cobertura: [25, 12], parque: [28, 18] };
const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), lerp = (a, b, t) => a + (b - a) * t;
let fogosImg = null;
function cartao(k) {      // o pedaço mais bonito do mapa de destino
  try {
    const m = (S.MAPS || []).find((q) => q.id === (k === 'casa' ? casa() : k)); if (!m || !S.renderMap) return null;
    const px = m.w > 45 ? 26 : 34, t = S.renderMap(m, px), f = FOCO[m.id] || [m.w / 2, m.h / 2], w = Math.min(28, m.w), h = Math.min(w * 0.625, m.h), x = Math.max(0, Math.min(m.w - w, f[0] - w / 2)), y = Math.max(0, Math.min(m.h - h, f[1] - h / 2));
    const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(t, x * t.width / m.w, y * t.height / m.h, w * t.width / m.w, h * t.height / m.h, 0, 0, c.width, c.height); return c;
  } catch (e) { console.warn('viagem', e); return null; }
}
function gentes() {      // quem vai junto (você na frente), no máximo 11
  const v = []; try { const me = S.me(); if (me && !me.ghost) v.push(me); S.peers.forEach((p) => { if (p && p.known !== false && !p.ghost && v.length < 11) v.push(p); }); } catch (e) {} return v;
}
function cenario(W, H, U) {      // o que não muda: céu com a cidade, gramado e caminho
  const C = window.SALINHA_CENA.edicao, G = H * 0.77, o = { G };
  try { o.ceu = C.cidade(Math.max(20, Math.ceil(W * 1.12 / (G - U * 0.9) * 7)), 7, 16); } catch (e) { console.warn('viagem ceu', e); }
  try {
    const AT = C.AT(), im = C.img(), faixa = document.createElement('canvas'), T = Math.round(U); faixa.width = T * (Math.ceil(W / T / 2) * 2 + 4); faixa.height = Math.ceil(H - G + U * 1.4); const g = faixa.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const enche = (k, y0, y1, l) => { const r = AT[k]; for (let y = y0; y < y1; y += l) for (let x = 0; x < faixa.width; x += l) { const h = Math.min(l, y1 - y); g.drawImage(im, r[0] + 1, r[1] + 1, r[2] - 2, (r[3] - 2) * h / l, x, y, l + 0.5, h + 0.5); } };
    enche('grass', 0, faixa.height, T * 2); enche('tx_areia', U * 0.75, U * 2.3, T * 4); g.fillStyle = 'rgba(70,46,20,.35)'; g.fillRect(0, U * 0.75, faixa.width, U * 0.05); g.fillRect(0, U * 2.25, faixa.width, U * 0.05); g.fillStyle = 'rgba(18,16,58,.34)'; g.fillRect(0, 0, faixa.width, faixa.height); o.faixa = faixa; o.passo = T * 4;
  } catch (e) { console.warn('viagem chao', e); }
  return o;
}
const FILA = [['arvore_ipe', 2.5], ['post', 0.55], ['arvore_carvalho', 2.6], ['bush', 1.1], ['arvore_cerejeira', 2.5], ['post', 0.55], ['flowers', 1.8]];
function cena(g, W, H, U, Z, card, quem, t, ms) {      // t: 0..1
  const G = Z.G, C = window.SALINHA_CENA.edicao, anda = Math.min(1, t / 0.66), des = U * 9 * suave(anda);
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#14163a'; g.fillRect(0, 0, W, H);
  if (Z.ceu) { const h = G - U * 0.9, w = h * Z.ceu.width / Z.ceu.height; const l = Math.max(w, W * 1.12), a = l * Z.ceu.height / Z.ceu.width; g.drawImage(Z.ceu, -(l - W) * (0.2 + 0.5 * t), G - U * 0.9 - a, l, a + 2); }
  if (fogosImg) for (let i = 0; i < 7; i++) {
    const q = (ms - i * 330) / 1250, n = Math.floor(q), f = q - n; if (q < 0) continue; const r = ((i * 37 + n * 61) % 100) / 100, r2 = ((i * 53 + n * 29) % 100) / 100, l = Math.min(H * 0.42, W * 0.5) * (0.65 + 0.5 * r2), x = W * (0.02 + 0.96 * ((i / 7 + r * 0.3) % 1)), y = H * (0.02 + 0.2 * r2);
    g.drawImage(fogosImg, Math.min(7, Math.floor(f * 8)) * 300, (i + n) % 2 * 340, 300, 340, x - l / 2, y, l, l * 340 / 300);
  }
  if (C && C.peca) for (let i = 0; i < Math.ceil(W / U / 1.9) + 8; i++) { const [k, w] = FILA[i % FILA.length], n = FILA.length * Math.ceil((W / U / 1.9 + 8) / FILA.length), larg = n * U * 1.9, x = (((i * U * 1.9 - des * 0.8) % larg) + larg) % larg - U * 3; if (x < W + U * 3) { g.save(); g.imageSmoothingEnabled = true; g.translate(x, G); g.scale(U, U); if (k === 'post') { const l = g.createRadialGradient(0, -1.4, 0, 0, -1.4, 1.5); l.addColorStop(0, 'rgba(255,220,140,.5)'); l.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = l; g.fillRect(-1.5, -2.9, 3, 3); } C.peca(g, k, 0, 0.28, w); g.restore(); } }
  if (Z.faixa) g.drawImage(Z.faixa, -(des % Z.passo), G - U * 0.02); else { g.fillStyle = '#3d6b3f'; g.fillRect(0, G, W, H - G); }
  // o cartão-postal entra pela direita, fica no meio e a câmera entra nele
  const cw = Math.min(W * 0.66, H * 0.53 / 0.625), ch = cw * 0.625, chega = suave((t - 0.36) / 0.3), z = suave((t - 0.74) / 0.26), cx0 = lerp(W + cw * 0.7, W / 2, chega), cy0 = G - U * 0.35 - ch / 2, cheio = Math.max(W / cw, H / ch) * 1.02, e = Math.pow(cheio, z), cx = lerp(cx0, W / 2, z), cy = lerp(cy0, H / 2, z), b = Math.max(4, U * 0.13);
  const pessoas = () => {
    if (!AV || !AV.draw) return; const n = quem.length, V = S.visualAdm, PS = window.SALINHA_PESSOAS, vem = suave(t / 0.3), meio = W * 0.5 - U * 0.2, para = t > 0.68;
    quem.map((p, i) => ({ p, i, tras: i % 2, dx: (i % 2 ? -0.5 : 0) - Math.floor(i / 2) * 1.05 + (Math.ceil(n / 2) - 1) * 0.52 })).sort((a, c) => c.tras - a.tras || c.i - a.i).forEach(({ p, i, tras, dx }) => {
      const x = lerp(-U * (1.5 + i * 0.6), meio + dx * U * Math.min(1.15, W / U / (n * 0.62 + 2)), vem), y = G + U * (tras ? 1.25 : 1.85), v = V && V(p); g.save(); g.setTransform(U, 0, 0, U, x, y); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 0, 0.36, 0.1, 0, 0, 7); g.fill();
      const dir = para ? 'up' : 'right', tt = ms + i * 137; try { if (!(v && PS && PS.adm && PS.adm(g, 0, 0, p.look || {}, dir, tt, !para, false, v))) AV.draw(g, 0, 0, p.look, dir, tt, !para, false); } catch (x2) {} g.restore();
    });
  };
  if (z <= 0) pessoas();
  if (card && chega > 0) {
    const w = cw * e, h = ch * e, bb = b * e, bal = (1 - chega) * 0.05; g.save(); g.translate(cx, cy); g.rotate(bal);
    if (z < 0.5) { g.fillStyle = '#5b3a24'; [-0.34, 0.34].forEach((q) => g.fillRect(q * w - bb * 0.6, h / 2, bb * 1.2, U * 0.95 * e)); }
    g.fillStyle = '#1b1530'; g.fillRect(-w / 2 - bb * 1.7, -h / 2 - bb * 1.7, w + bb * 3.4, h + bb * 3.4); g.fillStyle = '#f2b84b'; g.fillRect(-w / 2 - bb * 1.3, -h / 2 - bb * 1.3, w + bb * 2.6, h + bb * 2.6); g.fillStyle = '#ffe6a3'; g.fillRect(-w / 2 - bb * 1.3, -h / 2 - bb * 1.3, w + bb * 2.6, bb * 0.35); g.fillStyle = '#fff8e8'; g.fillRect(-w / 2 - bb * 0.7, -h / 2 - bb * 0.7, w + bb * 1.4, h + bb * 1.4);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(card, -w / 2, -h / 2, w, h); g.restore();
  }
  if (z <= 0 && card && chega > 0) pessoas();
  if (z > 0 && z < 1) { g.globalAlpha = 1 - z; const q = e; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); pessoas(); g.restore(); g.globalAlpha = 1; }
}
function som() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = new A(); if (a.state === 'suspended') a.resume();
    [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.36]].forEach(([f, t]) => { const o = a.createOscillator(), gn = a.createGain(), t0 = a.currentTime + t; o.type = 'triangle'; o.frequency.value = f; gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3); o.connect(gn); gn.connect(a.destination); o.start(t0); o.stop(t0 + 0.32); });
    setTimeout(() => { try { a.close(); } catch (e) {} }, 1500);
  } catch (e) {}
}

/* ---------- a partida: animação, guarda o bilhete e recarrega ---------- */
let partindo = false;
function partida(k, quem) {
  if (partindo || !DEST[k]) return; partindo = true; window.SALINHA_PARTINDO = true;
  const d = DEST[k], nomeD = k === 'casa' ? nomeMapa(casa()) : d.nome, nomeP = (S.predio && S.predio() && S.predio().nome) || '';
  const titulo = d.indo, chegando = k === 'casa' ? 'Chegando em casa' : 'Chegando n' + d.art + ' ' + d.nome;
  try { S.closePops(); } catch (e) {}
  const tela = el('div'); tela.id = 'viagemTela'; tela.setAttribute('role', 'status'); tela.setAttribute('aria-live', 'polite');
  const cv = el('canvas'), txt = el('div', 'txt');
  txt.append(el('b', null, titulo), el('i', null, (quem ? quem + ' está levando todo mundo' + (k === 'casa' ? ' de volta' : '') : 'Todo mundo junto') + (k === 'casa' && nomeD ? ' · ' + nomeD : '') + (nomeP ? ' · ' + nomeP : '')));
  tela.append(cv, txt); document.body.append(tela);
  const g = cv.getContext('2d'), turma = gentes(), parado = semMov(), dur = parado ? 1100 : 3900; let acabou = false, card = null;
  const vai = () => {
    if (acabou) return; acabou = true; let foto = '';
    try { if (card) { const f = document.createElement('canvas'), l = 640; f.width = l; f.height = Math.round(l * card.height / card.width); const q = f.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(card, 0, 0, f.width, f.height); foto = f.toDataURL('image/jpeg', 0.72); } } catch (e) {}
    const guarda = (im) => sessionStorage.setItem('salinha.viagem', JSON.stringify({ p: pid(), t: Date.now(), cor: d.cor, txt: chegando, sub: nomeP, k, s: window.__salinhaSenha || '', im }));
    try { guarda(foto); } catch (e) { try { guarda(''); } catch (e2) {} }
    location.reload();
  };
  const roda = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1, 1600 / innerWidth), W = cv.width = Math.round(innerWidth * dpr), H = cv.height = Math.round(innerHeight * dpr), U = Math.min(H * 0.105, W * 0.17); cv.style.imageRendering = 'auto';
    const Z = cenario(W, H, U); card = cartao(k); const pinta = (t, ms) => { try { cena(g, W, H, U, Z, card, turma, t, ms); } catch (e) { console.warn('viagem', e); } };
    pinta(parado ? 0.7 : 0, parado ? 1500 : 0); requestAnimationFrame(() => { tela.classList.add('on'); setTimeout(() => { window.SALINHA_PARTINDO = 2; }, 320);
      const t0 = performance.now(), quadro = (agora) => { const t = Math.min(1, (agora - t0) / dur); if (!parado) pinta(t, agora - t0); if (t > 0.74 || parado && t > 0.6) tela.classList.add('perto'); if (t < 1) requestAnimationFrame(quadro); else setTimeout(vai, 60); }; requestAnimationFrame(quadro); });
  };
  const kit = new Promise((r) => { try { if (!window.SALINHA_CENA.edicao.pedeKit(r)) r(); } catch (e) { r(); } });
  Promise.race([Promise.all([kit, carrega('viagem-fogos.webp').then((i) => { fogosImg = i; })]), new Promise((r) => setTimeout(r, 1800))]).then(roda, roda);
  setTimeout(vai, dur + 5200);      // se a aba estiver em segundo plano (sem quadros de animação), vai assim mesmo
  som();
}

/* ---------- a chegada: refaz a entrada sozinho e abre a cena ---------- */
function bilhete() { try { const v = JSON.parse(sessionStorage.getItem('salinha.viagem') || 'null'); return v && Date.now() - v.t < 45000 && v.p && v.p === new URLSearchParams(location.search).get('p') ? v : null; } catch (e) { return null; } }
function rasga() { try { sessionStorage.removeItem('salinha.viagem'); } catch (e) {} }
function chegada() {
  const v = bilhete(); if (!v) { rasga(); const c0 = $('#viagemCapa'); if (c0) c0.remove(); return; }
  const capa = $('#viagemCapa'); let n = 0, clicou = false;
  const desiste = () => { rasga(); if (capa) capa.remove(); };
  const iv = setInterval(() => {
    n++; const jogo = $('#game'), b = $('#enter');
    if (jogo && !jogo.hidden) { clearInterval(iv); return; }
    if (!clicou && b && !b.disabled && n > 2 && S.predio && S.predio()) { const sp = $('#bpass'); if (sp && v.s) sp.value = v.s; clicou = true; b.click(); }
    else if (clicou && b && !b.disabled && n > 20) { clearInterval(iv); desiste(); }      // a entrada falhou (senha trocada, portaria...): a pessoa entra pela tela normal
    if (n > 110) { clearInterval(iv); desiste(); }
  }, 150);
  S.on('enter', () => {
    clearInterval(iv); rasga(); if (!capa) return;
    const nome = nomeMapa(S.map().id);      // o texto sai do mapa em que a pessoa caiu de verdade, não do bilhete
    if (capa.firstChild) capa.firstChild.textContent = (emViagem() ? 'Chegamos: ' : 'De volta: ') + nome;
    const abre = () => {
      // a imagem do destino chega mais perto e se desfaz em cima do mapa de verdade (só transform e opacidade: a placa de vídeo faz sozinha)
      const dur = semMov() ? 1 : 560; capa.style.willChange = 'transform,opacity'; capa.style.transition = 'transform ' + dur + 'ms cubic-bezier(.4,0,.2,1),opacity ' + dur + 'ms ease'; capa.style.pointerEvents = 'none';
      requestAnimationFrame(() => requestAnimationFrame(() => { capa.style.transform = 'scale(1.14)'; capa.style.opacity = '0'; })); setTimeout(() => capa.remove(), dur + 200);
    };
    // espera o mapa novo ficar desenhado e o navegador folgar, para a cortina abrir lisa
    const t0 = performance.now(); let bons = 0, ant = t0; const ve = (n) => { bons = n - ant < 40 ? bons + 1 : 0; ant = n; if ((bons > 8 && n - t0 > 350) || n - t0 > 2200) abre(); else requestAnimationFrame(ve); }; requestAnimationFrame(ve); setTimeout(() => { if (document.hidden) abre(); }, 2500);
  });
}
chegada();

/* ---------- o botão do dono ---------- */
const souAdm = () => !!window.SALINHA_EU_ADM || !!(window.SALINHA_MODERACAO && window.SALINHA_MODERACAO.souAdm && window.SALINHA_MODERACAO.souAdm());      // só mostra o botão; quem confere é o servidor
const posso = () => !!(S.dono && S.dono()) || souAdm();
async function pede(destino) {
  if (!online) { try { const v = S.store.get('viagemDemo', {}) || {}; if (destino) v[pid()] = destino; else delete v[pid()]; S.store.set('viagemDemo', v); } catch (e) {} return { ok: true }; }
  const token = (S.store.get('donos', {}) || {})[pid()] || null;
  let jwt = null; if (souAdm()) try { jwt = window.SALINHA_CONTA && (await window.SALINHA_CONTA.token()); } catch (e) {}
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_viagem', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (jwt || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify({ p_id: pid(), p_token: token, p_destino: destino || null }) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}
let ocupado = false;
async function leva(k) {
  if (ocupado || partindo) return; ocupado = true;
  try {
    const r = await pede(k === 'casa' ? null : k);
    if (!r || !r.ok) { S.toast(r && r.erro === 'dono' ? 'Só o dono do prédio pode levar todo mundo.' : 'Não consegui começar a viagem. Tente de novo.', 4500); ocupado = false; return; }
    try { S.send({ k: 'viagem', d: k }); S.send({ k: 'reload' }); } catch (e) {}      // o segundo aviso é para quem está com a versão antiga aberta: recarrega e já cai no destino
    partida(k, (S.me() && S.me().name) || '');
  } catch (e) { console.warn('viagem', e); S.toast('Sem conexão com o servidor. A viagem não começou.', 4500); ocupado = false; }
}
function miniatura(id) {
  const m = (S.MAPS || []).find((q) => q.id === id), c = el('canvas'); c.width = 86; c.height = 56;
  const poe = (th) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const e = Math.max(86 / th.width, 56 / th.height), w = th.width * e, h = th.height * e; g.drawImage(th, (86 - w) / 2, (56 - h) / 2, w, h); };
  try { if (m && S.mini) S.mini(m, poe); else if (m) poe(m.thumb || S.renderMap(m, 6)); } catch (e) {}
  return c;
}
function botao() {
  if (!posso() || $('#bViagem') || !$('#bar')) return;
  if (!destinos().length && !emViagem()) return;
  const b = el('button'); b.id = 'bViagem'; b.type = 'button'; b.title = 'Levar todo mundo para outro lugar'; b.setAttribute('aria-label', 'Viagem do prédio');
  b.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 8h16v11H4zM9 8V5h6v3M9 12v3M15 12v3'/></svg>";      // mala de viagem, no traço dos outros botões
  b.append(el('small', null, emViagem() ? 'Voltar' : 'Viagem')); if (emViagem()) b.classList.add('on');
  const pp = el('div', 'pop'); pp.id = 'viagemPop'; pp.hidden = true; $('#game').append(pp);
  const lista = () => {
    pp.innerHTML = ''; const n = 1 + (S.peers ? [...S.peers.values()].filter((p) => p && p.known !== false).length : 0);
    pp.append(el('h3', null, emViagem() ? 'Vocês estão em viagem' : 'Viagem do prédio'), el('p', null, emViagem() ? 'O prédio está n' + (DEST[emViagem()] ? DEST[emViagem()].art + ' ' + DEST[emViagem()].nome : 'um passeio') + '. Quem entrar agora cai aqui também.' : 'Leve todo mundo que está no prédio para outro lugar, de uma vez. Depois é só voltar.'));
    const ds = el('div', 'dest'); pp.append(ds);
    if (emViagem()) { const v = el('button', 'volta', 'Voltar todo mundo para casa (' + nomeMapa(casa()) + ')'); v.type = 'button'; v.onclick = () => confirma('casa', n); ds.append(v); }
    destinos().forEach((k) => { const a = el('button'); a.type = 'button'; const t = el('div'); t.append(el('strong', null, DEST[k].nome), el('span', null, 'Levar ' + (n > 1 ? 'as ' + n + ' pessoas' : 'você') + ' para lá')); a.append(miniatura(k), t); a.onclick = () => confirma(k, n); ds.append(a); });
  };
  const confirma = (k, n) => {
    pp.innerHTML = ''; const nome = k === 'casa' ? nomeMapa(casa()) : DEST[k].nome; try { window.SALINHA_CENA.edicao.pedeKit(() => {}); carrega('viagem-fogos.webp'); } catch (e) {}
    pp.append(el('h3', null, k === 'casa' ? 'Voltar para casa?' : 'Ir para ' + nome + '?'), el('p', null, (n > 1 ? 'As ' + n + ' pessoas do prédio vão juntas. ' : '') + 'As chamadas caem por alguns segundos e voltam na chegada.'));
    const l = el('div', 'linha'), s = el('button', 'vai', k === 'casa' ? 'Voltar agora' : 'Levar todo mundo'), c = el('button', 'nao', 'Cancelar'); s.type = c.type = 'button';
    s.onclick = () => { s.disabled = true; s.textContent = 'Saindo…'; leva(k); }; c.onclick = lista; l.append(s, c); pp.append(l);
  };
  b.onclick = () => { const era = pp.hidden; S.closePops(); if (era) { lista(); pp.hidden = false; } };
  const ref = $('#bLink'); if (ref && ref.parentNode === $('#bar')) $('#bar').insertBefore(b, ref); else $('#bar').append(b);
}
document.addEventListener('salinha-adm', () => { const g = $('#game'); if (g && !g.hidden) botao(); });
S.on('msg', (m, p) => { if (m && m.k === 'viagem' && DEST[m.d]) partida(m.d, p && p.name ? String(p.name).slice(0, 18) : 'O dono'); });
S.on('enter', () => {
  setTimeout(botao, 600); setTimeout(botao, 3000); setTimeout(botao, 8000);
  const v = emViagem(); if (v && DEST[v]) setTimeout(() => { try { S.sys('O prédio está em viagem: ' + DEST[v].nome + '. ' + (posso() ? 'Use o botão Voltar para trazer todo mundo de volta.' : 'O dono traz todo mundo de volta quando quiser.')); } catch (e) {} }, 1600);
});
})();
