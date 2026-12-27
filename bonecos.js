// Bonecos prontos: personagens desenhados (4 direções e passos) como alternativa ao boneco montável.
// O visual escolhido viaja junto com o resto do boneco (campo "pre"); quem não tiver o atlas vê o boneco montável.
(() => {
'use strict';
const S = window.SALINHA; if (!S) return;
const { $, el } = S;
let img = null, M = null; const idx = {};
const TALL = 1.45;                                          // altura do corpo, em quadradinhos do mapa
const COL = { down: 0, left: 3, right: 6, up: 9 };          // primeira coluna de cada direção no atlas
// ---------- animação parada: respirar; nos personagens novos também piscar, olhar para o lado e acenar ao chegar ----------
const ANIM = new WeakMap();
function estado(L) { let e = ANIM.get(L); if (!e) { e = { fase: Math.random() * 6.28, pisca: 2600 + Math.random() * 2600, desloc: Math.random() * 9000, visto: null }; ANIM.set(L, e); } return e; }
function respira(L, t) { const e = estado(L); return Math.sin(t / 1000 * 6.283 * 0.3 + e.fase); }
function piscando(L, t) { const e = estado(L), q = (t + e.desloc) % (e.pisca * 2); return (q % e.pisca) < 120 || (q > e.pisca && q < e.pisca + 300 && q % e.pisca > 190 && q % e.pisca < 300 && e.fase > 4.4); }
window.SALINHA_ANIM = { estado };
// ---------- personagens novos (folhas de 24 poses) ----------
// Cada personagem vem num arquivo só dele (pessoa-<id>.webp), baixado quando alguém usa esse personagem; a escolha
// mostra a primeira pose de todos numa folha pequena (pessoas-mini.webp). Antes era um arquivo único de 4,8 MB.
const P = { img: null, mini: null, M: null, idx: {}, vem: null, tiras: new Map() }; window.SALINHA_PESSOAS = P;
function carregaPessoas() {
  if (!P.vem) P.vem = fetch('pessoas.json').then((r) => r.json()).then((j) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { P.M = j; j.ids.forEach((id, n) => { P.idx[id] = n; }); P.mini = im; P.img = true; res(true); try { if (S.look && S.look()) S.look(S.look()); } catch (e) {} };
    im.onerror = () => res(false); im.src = 'pessoas-mini.webp';
  })).catch(() => false);
  return P.vem;
}
function tiraPessoa(id) {
  let e = P.tiras.get(id); if (e) return e.img;
  e = { img: null }; P.tiras.set(id, e);
  const im = new Image(); im.onload = () => { e.img = im; try { if (S.look && S.look() && S.look().pre === id) S.look(S.look()); } catch (x) {} }; im.onerror = () => { P.tiras.delete(id); }; im.src = 'pessoa-' + id + '.webp';
  return null;
}
// Onde fica o assento: no sofá e no banco a almofada é mais alta que a da cadeira, e nas pontas o boneco vai um pouco para
// dentro, para não cobrir o braço do sofá. Devolve quanto subir e quanto ir para o lado.
let _asM = null, _asN = -1, _as = null;
function assento(x, y, dir) {
  const r = { sobe: dir === 'up' ? 0 : 0.12, lado: 0, sofa: false };
  try {
    const m = S.map && S.map(); if (!m || !m.g) return r; const cx = Math.floor(x), cy = Math.round(y - 0.9);
    if ((m.g[cy] || [])[cx] !== 6) return r;                              // 6 = sofá/banco
    r.sofa = true; if (dir === 'down') r.sobe = 0.27;
    const ex = (m.cena && m.cena.extra) || []; if (_asM !== m || _asN !== ex.length) {
      _asM = m; _asN = ex.length; _as = new Map();
      ex.forEach((o) => { if (o.prop || o.tt !== 6) return; const fw = o.fw || 1, x0 = Math.round(o.x - fw / 2); for (let i = 0; i < fw; i++) _as.set((x0 + i) + ',' + o.y, [x0, x0 + fw]); });
    }
    const q = _as.get(cx + ',' + cy); if (q && q[1] - q[0] > 1 && (dir === 'down' || dir === 'up')) { if (cx === q[0]) r.lado = 0.17; else if (cx === q[1] - 1) r.lado = -0.17; }
  } catch (e) {}
  return r;
}
// enquanto o arquivo do personagem chega: a primeira pose, parada
function pessoaParada(c, x, y, id) {
  const Mp = P.M, n = P.idx[id], k = TALL / Mp.body, w = Mp.cw * k, h = Mp.ch * k;
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(P.mini, n * Mp.cw, 0, Mp.cw, Mp.ch, x - w / 2, y + 0.03 - h, w, h);
}
// ---------- personagens exclusivos: só aparecem na escolha da conta dona (a conta é conferida por um resumo do id) ----------
const EXCL = { pmuse: { arq: 'pessoa-muse.webp', nome: 'Muse', dono: 'b68934117de55926d04d5845', img: null, vem: null } };
const MX = { cw: 160, ch: 160, body: 147, pe: 158 };
function exclImg(id) {
  const e = EXCL[id]; if (!e.vem) e.vem = new Promise((res) => { const i = new Image(); i.onload = () => { e.img = i; res(i); try { if (S.look && S.look() && S.look().pre === id) S.look(S.look()); } catch (x) {} }; i.onerror = () => { e.vem = null; res(null); }; i.src = e.arq; });
  return e;
}
// prova no servidor: só a conta dona consegue; quem não tiver prova conferida aparece para os outros com um boneco comum
const CFGb = window.SALINHA_CONFIG || {}; let donoCache = {};
async function rpcB(nome, args, comConta) {
  if (!CFGb.supabaseUrl) return null; let t = null;
  if (comConta) { try { const C = window.SALINHA_CONTA; t = C && C.token ? await C.token() : null; } catch (e) {} if (!t) return null; }
  const r = await fetch(CFGb.supabaseUrl + '/rest/v1/rpc/' + nome, { method: 'POST', headers: { apikey: CFGb.supabaseKey, authorization: 'Bearer ' + (t || CFGb.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify(args) });
  return r.ok ? r.json() : null;
}
const SUBST = new WeakMap(), exclConf = new Map(); let montavelVem = false; let exclPedindo = false, exclConferindo = false, minhaProva = '';
setInterval(async () => {
  try {
    const me = S.me && S.me();
    // eu: dono usando o exclusivo -> pede a prova para este boneco
    if (me && me.look && EXCL[me.look.pre] && !exclPedindo) {
      if (donoCache[me.look.pre] === undefined) donoCache[me.look.pre] = await souDono(me.look.pre);
      const quero = me.id + ':' + me.look.pre;
      if (donoCache[me.look.pre] && minhaProva.indexOf(quero + ':') !== 0) {
        exclPedindo = true; const pv = await rpcB('salinha_exclusivo_prova', { p_pid: String(me.id).slice(0, 80), p_skin: me.look.pre }, true); exclPedindo = false;
        if (typeof pv === 'string' && pv) { minhaProva = quero + ':' + pv; S.meta.excl = me.look.pre + ':' + pv; S.retrack(); }
      }
    }
    // os outros: confere as provas de quem aparece com exclusivo
    if (!S.peers || exclConferindo) return; const itens = [];
    for (const p of S.peers.values()) {
      const L = p.look; if (!L || !EXCL[L.pre]) continue; const m = String((p.meta && p.meta.excl) || ''), i = m.indexOf(':'), skin = m.slice(0, i), prova = m.slice(i + 1);
      const k = p.id + ':' + L.pre + ':' + prova; if (exclConf.has(k)) { L.__exclOk = exclConf.get(k); continue; }
      if (skin === L.pre && /^[0-9a-f]{40,80}$/.test(prova)) itens.push({ pid: String(p.id).slice(0, 80), skin, prova, k }); else L.__exclOk = false;
    }
    if (!itens.length) return; exclConferindo = true;
    const ok = await rpcB('salinha_exclusivo_confere', { p_itens: itens.map((x) => ({ pid: x.pid, skin: x.skin, prova: x.prova })) }, false);
    if (Array.isArray(ok)) { const bons = new Set(ok.map((x) => x.pid + ':' + x.skin)); itens.forEach((x) => exclConf.set(x.k, bons.has(x.pid + ':' + x.skin))); }
  } catch (e) {} finally { exclConferindo = false; }
}, 2500);
function exclLiberado(L) {
  const meu = (S.me && S.me() && S.me().look === L) || (S.look && S.look() === L);
  return meu ? donoCache[L.pre] !== false : !!L.__exclOk;
}
async function souDono(id) {
  try {
    const u = window.SALINHA_CONTA && window.SALINHA_CONTA.uid; if (!u || !window.crypto || !crypto.subtle) return false;
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(u))))].map((b) => b.toString(16).padStart(2, '0')).join('');
    return h.slice(0, 24) === EXCL[id].dono;
  } catch (e) { return false; }
}
// colunas: frente 0-5 (parado, piscando, 4 passos), lado 6-11, costas 12-17, sentado 18-20, acenando 21, olhando 22, olhos fechados 23
function pessoa(c, x, y, L, dir, t, moving, sit, fonte, linha, Mf) {
  const Mp = Mf || P.M, n = fonte ? linha : 0, src = fonte || tiraPessoa(L.pre), e = estado(L), k = TALL / Mp.body, w = Mp.cw * k, h = Mp.ch * k;
  if (!src) return pessoaParada(c, x, y, L.pre);
  const base = dir === 'up' ? 12 : dir === 'down' ? 0 : 6, espelha = dir === 'right';
  if (e.visto == null) e.visto = t;
  let col = base, r = 0, topo = y + 0.03 - h, larg = w, alt = h;
  if (sit) { col = dir === 'up' ? 20 : dir === 'down' ? 18 : 19; const as = assento(x, y, dir); topo -= as.sobe; x += as.lado; }      // sentado: sobe até o assento (antes descia e parecia sentado no chão)
  else if (moving) col = base + 2 + Math.floor(t / 130) % 4;
  else {
    const desde = t - e.visto, ciclo = (t + e.desloc) % 26000;
    if (dir === 'down' && desde > 300 && desde < 2000) col = 21;                 // acena quando chega
    else if (dir === 'down' && ciclo < 1500) col = 22;                           // de vez em quando olha para o lado
    else { if (piscando(L, t) && dir !== 'up') col = base + 1; r = respira(L, t); }
    alt = h * (1 + 0.016 * r); larg = w * (1 - 0.007 * r); topo = y + 0.03 - alt;
  }
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (espelha) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(src, col * Mp.cw, n * Mp.ch, Mp.cw, Mp.ch, -larg / 2, topo, larg, alt); c.restore(); }
  else c.drawImage(src, col * Mp.cw, n * Mp.ch, Mp.cw, Mp.ch, x - larg / 2, topo, larg, alt);
}
// miniatura para a escolha de personagem (mesmo tamanho das antigas, pés no mesmo lugar)
function miniatura(id) {
  const cv = el('canvas'); cv.width = M ? M.cw : 144; cv.height = M ? M.ch : 186; const g = cv.getContext('2d');
  if (EXCL[id]) { const e = exclImg(id), pinta = () => g.drawImage(e.img, 0, 0, MX.cw, MX.ch, (cv.width - MX.cw) / 2, cv.height * (1 - 2 / 124) - MX.pe, MX.cw, MX.ch); if (e.img) pinta(); else e.vem.then((i) => { if (i) pinta(); }); }
  else if (/^p/.test(id) && P.mini) { const n = P.idx[id], Mp = P.M; g.drawImage(P.mini, n * Mp.cw, 0, Mp.cw, Mp.ch, (cv.width - Mp.cw) / 2, cv.height * (1 - 2 / 124) - Mp.pe, Mp.cw, Mp.ch); }
  else if (img && idx[id] != null) g.drawImage(img, 0, idx[id] * M.ch, M.cw, M.ch, 0, 0, M.cw, M.ch);
  return cv;
}
function install() {
  const AV = window.SALINHA_AVATAR; if (!AV || AV.pre) return; AV.pre = true;
  const antigo = AV.draw; let tela = null;
  // O boneco montado peça por peça calcula o tamanho pela escala da tela. Com a tela girada (queda do soquinho) essa conta
  // estourava e ele aparecia gigante. Aqui ele é desenhado em pé numa folha à parte e a folha é que entra girada.
  const base = (c, x, y, L, dir, t, moving, sit) => {
    const T = c.getTransform(); if (Math.abs(T.b) < 1e-4 && Math.abs(T.c) < 1e-4) return antigo(c, x, y, L, dir, t, moving, sit);
    const s = Math.hypot(T.a, T.b), lado = Math.max(8, Math.min(1200, Math.ceil(s * 3)));
    if (!tela) tela = document.createElement('canvas'); if (tela.width !== lado) { tela.width = lado; tela.height = lado; }
    const g = tela.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lado, lado); g.setTransform(s, 0, 0, s, lado / 2, lado * 0.82);
    antigo(g, 0, 0, L, dir, t, moving, sit);
    c.imageSmoothingEnabled = false; c.drawImage(tela, x - lado / 2 / s, y - lado * 0.82 / s, lado / s, lado / s);
  };
  AV.draw = (c, x, y, L, dir, t, moving, sit) => {
    // personagens novos (24 poses): andam com 4 passos, piscam, sentam e acenam com desenho próprio
    if (L && EXCL[L.pre] && !exclLiberado(L)) { let sb2 = SUBST.get(L); if (!sb2) { sb2 = Object.assign({}, L, { pre: 'p07' }); SUBST.set(L, sb2); } L = sb2; }     // exclusivo sem prova: boneco comum
    if (L && EXCL[L.pre]) { const e = exclImg(L.pre); if (e.img) return pessoa(c, x, y, L, dir, t, moving, sit, e.img, 0, MX); }
    else if (L && typeof L.pre === 'string' && /^p/.test(L.pre)) {
      if (P.img && P.idx[L.pre] != null) return pessoa(c, x, y, L, dir, t, moving, sit);
      carregaPessoas();
    }
    // boneco do montador novo (m2.js): mesmas animações dos personagens novos
    if (L && L.pre == null && typeof L.m2 === 'string' && window.SALINHA_M2) {
      const tr = window.SALINHA_M2.tira(L); if (tr) return pessoa(c, x, y, L, dir, t, moving, sit, tr, 0, window.SALINHA_M2.M);
    }
    let i = img && L && L.pre != null ? idx[RESERVADO[L.pre] || L.pre] : undefined, fonte = img;
    // sem boneco pronto: o montável em pixel art (montavel.js), se já carregou
    if (i === undefined && L && L.pre == null && typeof L.m2 !== 'string' && !window.SALINHA_MONTAVEL && !montavelVem) { montavelVem = true; const sm = document.createElement('script'); sm.src = 'montavel.js'; document.head.append(sm); }
    if (i === undefined && L && window.SALINHA_MONTAVEL) { const tr = window.SALINHA_MONTAVEL.tira(L); if (tr) { fonte = tr; i = 0; } }
    if (i === undefined || !M) return base(c, x, y, L, dir, t, moving, sit);
    const k = TALL / M.body, w = M.cw * k, h = M.ch * k, fr = moving ? [1, 0, 2, 0][Math.floor(t / 150) % 4] : 0;
    const col = (COL[dir] || 0) + fr, sx = col * M.cw, sy = i * M.ch;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (sit) {
      // sentado: o tronco desce e as pernas aparecem dobradas (mais curtas e um pouco para a frente), sem cortar o boneco
      const pe = M.ch * (1 - 2 / 124), hip = Math.round(pe - M.body * 0.3), legs = Math.round(pe) - hip, as = assento(x, y, dir), drop = as.sofa && dir === 'down' ? 0.03 : 0.17, lado = dir === 'left' ? -0.07 : dir === 'right' ? 0.07 : 0;
      // de lado só aparece a perna da frente (a de trás some atrás do corpo); de frente e de costas, as duas
      const a0 = dir === 'left' ? 0 : dir === 'right' ? 0.42 : 0, a1 = dir === 'left' ? 0.58 : 1, lw = Math.round(M.cw * (a1 - a0)), lx = Math.round(M.cw * a0);
      x += as.lado;
      if (dir === 'up') {
        // de costas: as pernas ficam na frente do corpo (não aparecem) e o cabelo comprido continua inteiro pelas costas;
        // antes ele era espremido junto com as pernas e sumia atrás do encosto, deixando um corte reto
        const ate = hip + Math.round(legs * 0.7);
        c.drawImage(fonte, sx, sy, M.cw, ate, x - w / 2, y - h + drop, w, ate * k);
      } else {
        c.drawImage(fonte, sx + lx, sy + hip, lw, legs, x - w / 2 + lx * k + lado, y - h + drop + hip * k - 0.01, lw * k, legs * k * 0.55);
        c.drawImage(fonte, sx, sy, M.cw, hip, x - w / 2, y - h + drop, w, hip * k);
      }
      return;
    }
    if (moving) {
      // andando: o corpo sobe um pouquinho no passo do meio (quadro 0), como um passo de verdade
      const sobe = fr === 0 ? 0.022 : 0;
      c.drawImage(fonte, sx, sy, M.cw, M.ch, x - w / 2, y - h + 0.03 - sobe, w, h);
      return;
    }
    // parado: respira devagar (o corpo estica e encolhe de leve, preso nos pés). Piscar só nos personagens novos, que têm o desenho do olho fechado.
    const r = respira(L, t), h2 = h * (1 + 0.016 * r), w2 = w * (1 - 0.007 * r), x0 = x - w2 / 2, y0 = y + 0.03 - h2;
    c.drawImage(fonte, sx, sy, M.cw, M.ch, x0, y0, w2, h2);
  };
  // a prévia da tela de entrada pode ter sido desenhada com o boneco antigo antes de tudo carregar: desenha de novo
  try { if (S.look && S.look()) S.look(S.look()); } catch (e) {}
}
const ready = fetch('bonecos.json').then((r) => r.json()).then((j) => new Promise((res) => {
  const i = new Image();
  i.onload = () => { M = j; j.ids.forEach((id, n) => { idx[id] = n; }); img = i; install(); res(true); };
  i.onerror = () => res(false); i.src = 'bonecos.webp';
})).catch(() => false);

// Personagens reservados: têm o mesmo rosto dos bonecos de adm, então saíram da escolha de todo mundo.
// Quem já usava um deles aparece (e fica) com o substituto.
const RESERVADO = { b0: 'b10', c1: 'c5' };
function ordem() {
  const d = new Date(), natal = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  const eNatal = (id) => id[0] === 'n' || /^pn/.test(id);
  const novos = P.M ? P.M.ids.slice() : [], velhos = M ? M.ids.filter((id) => !RESERVADO[id]) : [];
  const fila = novos.concat(velhos).map((id, n) => [id, n]);
  return fila.sort((a, b) => (natal ? eNatal(b[0]) - eNatal(a[0]) : eNatal(a[0]) - eNatal(b[0])) || a[1] - b[1]);
}
const css = el('style');
css.textContent = '.prontos{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:8px}.prontos[hidden]{display:none}.prontos p{grid-column:1/-1;margin:0 0 2px;color:var(--mute);font-size:13px}'
  + '.pb{background:rgba(255,255,255,.06);border:2px solid transparent;border-radius:14px;padding:4px 2px 2px;cursor:pointer;transition:transform .15s,border-color .15s,background .2s}.pb:hover{transform:translateY(-2px);background:rgba(255,255,255,.1)}'
  + '#lobby .stage #avPrev{image-rendering:auto}'
  + '.prontos.mini{grid-template-columns:repeat(auto-fill,minmax(50px,1fr));gap:6px;max-height:150px;overflow-y:auto;padding:3px;margin:6px 0 14px}.meuBoneco .swl{margin-top:2px}'
  + '#game #aviso{top:118px;width:max-content;max-width:min(580px,calc(100vw - 24px));padding:16px 14px 16px 76px;border-radius:22px;background:linear-gradient(160deg,rgba(36,40,62,.97),rgba(20,22,31,.97));color:#f3f1ea;border:2px solid #f2b84b;box-shadow:0 0 0 6px rgba(242,184,75,.16),0 0 60px rgba(242,184,75,.38),0 24px 50px rgba(0,0,0,.55);font-size:18px;font-weight:700;line-height:1.35;gap:10px;flex-wrap:wrap;animation:avisoCai .6s cubic-bezier(.2,1.4,.4,1) both,avisoPulsa 1.6s ease-in-out .6s 3}'
  + '#game #aviso::before{content:"";position:absolute;left:15px;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:14px;background:#f2b84b url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23231a05%22 stroke-width=%222.2%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11%22/%3E%3C/svg%3E") center/27px no-repeat;animation:avisoToca .5s ease-in-out .5s 6}'
  + '#game #aviso span{flex:1 1 220px}#game #aviso small{font-size:12.5px;opacity:1;color:#f2b84b;font-weight:900;margin-bottom:3px}#game #aviso button{background:#f2b84b;color:#231a05;border-radius:12px;padding:10px 14px;box-shadow:0 4px 0 #b97f1c}#game #aviso button.x{background:transparent;color:#9aa0b8;box-shadow:none;padding:8px}'
  + '#avisoLuz{position:absolute;inset:0;z-index:19;pointer-events:none;background:radial-gradient(ellipse at 50% 0,rgba(242,184,75,.34),rgba(242,184,75,0) 62%);animation:avisoLuz 2s ease-out both}'
  + '@keyframes avisoCai{from{opacity:0;transform:translate(-50%,-70px) scale(.9)}to{opacity:1;transform:translate(-50%,0)}}@keyframes avisoPulsa{50%{box-shadow:0 0 0 13px rgba(242,184,75,.1),0 0 95px rgba(242,184,75,.6),0 24px 50px rgba(0,0,0,.55)}}@keyframes avisoToca{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}@keyframes avisoLuz{from{opacity:1}to{opacity:0}}@media (max-width:760px){#game #aviso{top:92px;font-size:16px;padding-left:70px}}'
  + '#canto{position:absolute;right:12px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px;z-index:9} #canto button{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#f3f1ea;background:rgba(22,25,36,.82);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 16px rgba(0,0,0,.3);transition:transform .12s,background .15s} #canto button:hover{background:rgba(50,56,85,.92);transform:translateY(-1px)} #canto button:active{transform:scale(.94)} #canto svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round} #bPulo{display:none!important} #joy.corre i{background:linear-gradient(160deg,#f7c661,#f2a23c)} #game:has(.pop:not([hidden])) #canto,#game:has(#mapa) #canto{opacity:0;pointer-events:none} @media (pointer:coarse){#canto #bPulo{display:grid!important;width:52px;height:52px;border-radius:50%;background:rgba(242,184,75,.92);color:#231a05;border-color:transparent}#canto{right:10px;top:auto;bottom:230px;transform:none}}'
  + '.pb.on{border-color:var(--acc);background:rgba(242,184,75,.16);box-shadow:0 0 0 3px rgba(242,184,75,.2)}.pb canvas{width:100%;height:auto;display:block}';
document.head.append(css);

// Na entrada: uma aba "Prontos" antes das abas de montar o boneco
S.on('lobby', () => setTimeout(async () => {
  install(); await carregaPessoas(); if (!(await ready)) return; install();
  const tabs = document.querySelector('#lobby .tabs'), opts = document.querySelector('#lobby .opts');
  if (!tabs || !opts || !S.look || tabs.querySelector('.tp')) return;
  const b = el('button', 'tp', 'Prontos'), g = el('div', 'grp prontos'); b.type = 'button'; b.style.order = -1;
  const show = () => { [...tabs.children].forEach((q) => q.classList.toggle('on', q === b)); [...opts.children].forEach((q) => { q.hidden = q !== g; }); };
  const mark = () => { const p = S.look().pre; [...g.querySelectorAll('.pb')].forEach((q) => q.classList.toggle('on', q.dataset.id === p)); };
  b.onclick = show;
  g.append(el('p', null, 'Escolha um boneco pronto, ou monte o seu nas outras abas.'));
  // na época de Natal os personagens natalinos aparecem primeiro
  ordem().forEach(([id, n]) => {
    const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = (P.M && P.M.nomes && P.idx[id] != null ? P.M.nomes[P.idx[id]] : 'Usar este boneco');
    t.append(cv); t.onclick = () => { const L = Object.assign({}, S.look(), { pre: id }); S.look(L); S.store.set('look', L); mark(); }; g.append(t);
  });
  // mexeu nas peças do boneco montável ou sorteou: sai do boneco pronto
  const off = (e) => { if (!g.contains(e.target) && S.look().pre != null) { delete S.look().pre; mark(); } };
  opts.addEventListener('click', (e) => { if (e.target.closest('.sw')) off(e); }, true);
  opts.addEventListener('input', off, true);
  const rnd = $('#rnd'); if (rnd) rnd.addEventListener('click', () => setTimeout(mark, 0));
  tabs.append(b); opts.append(g); mark(); show();
  Object.keys(EXCL).forEach((id) => souDono(id).then((ok) => {
    if (!ok || g.querySelector('.pb[data-id="' + id + '"]')) return;
    const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = EXCL[id].nome + ' (só seu)';
    t.append(cv); t.onclick = () => { const L = Object.assign({}, S.look(), { pre: id }); S.look(L); S.store.set('look', L); mark(); }; g.firstElementChild.after(t);
    if (!S.store.get('excl_' + id, 0)) { S.store.set('excl_' + id, 1); const L = Object.assign({}, S.look(), { pre: id }); S.look(L); S.store.set('look', L); }
    mark();
  }));
}, 40));

// Dentro do mapa: clicar no próprio boneco deixa trocar o nome e o personagem; no cartão dos outros entra o soquinho.
S.on('person', (p) => {
  const pop = $('#pcard'), head = pop && pop.querySelector('.ph2'); if (!head) return;
  const me = S.me();
  if (p !== me) {
    if (!S.punch) return;
    const b = el('button', 'ghost', 'Dar um soquinho'); b.type = 'button';
    b.onclick = () => {
      if (Math.hypot(p.rx - me.rx, p.ry - me.ry) > 1.25) { S.toast('Chegue bem pertinho, coladinho, para dar o soquinho.'); return; }
      if (S.punch(p)) pop.remove(); else S.toast('Espere um pouquinho antes do próximo.');
    };
    pop.insertBefore(b, pop.lastElementChild); return;
  }
  const box = el('div', 'meuBoneco'), lab = el('label', 'f', 'Nome'), inp = el('input'); let espera = 0;
  inp.maxLength = 18; inp.value = me.name; inp.autocomplete = 'off'; lab.style.marginBottom = '12px'; lab.append(inp); box.append(lab);
  inp.oninput = () => {
    const v = inp.value.replace(/\s+/g, ' ').trim().slice(0, 18); if (!v) return;
    me.name = v; S.store.set('name', v); const st = head.querySelector('strong'); if (st) st.textContent = v + ' (você)';
    clearTimeout(espera); espera = setTimeout(() => S.retrack(), 600);
  };
  if (img && M) {
    const g = el('div', 'prontos mini'), cv0 = head.querySelector('canvas');
    const pinta = () => {
      [...g.children].forEach((q) => q.classList.toggle('on', q.dataset.id === (me.look && me.look.pre)));
      if (cv0) { cv0.width = 192; cv0.height = 240; const c = cv0.getContext('2d'); c.setTransform(96, 0, 0, 96, 96, 212); window.SALINHA_AVATAR.draw(c, 0, 0, me.look, 'down', 0, false); }
    };
    ordem().forEach(([id, n]) => {
      const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = (P.M && P.M.nomes && P.idx[id] != null ? P.M.nomes[P.idx[id]] : 'Usar este boneco'); t.append(cv);
      t.onclick = () => { const L = Object.assign({}, me.look, { pre: id }); me.look = L; if (S.look) S.look(L); S.store.set('look', L); pinta(); S.retrack(); };
      g.append(t);
    });
    box.append(el('div', 'swl', 'Personagem'), g); pinta();
    Object.keys(EXCL).forEach((id) => souDono(id).then((ok) => {
      if (!ok) return; const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = EXCL[id].nome + ' (só seu)'; t.append(cv);
      t.onclick = () => { const L = Object.assign({}, me.look, { pre: id }); me.look = L; if (S.look) S.look(L); S.store.set('look', L); pinta(); S.retrack(); };
      g.prepend(t); pinta();
    }));
  }
  head.after(box);
});

// Aviso do dono do prédio: chega com som de sino e um clarão no topo da tela.
function sino() {
  try {
    const A = window.AudioContext || window.webkitAudioContext, a = sino.a || (sino.a = new A()); if (a.state === 'suspended') a.resume();
    [[784, 0], [1047, 0.16], [1319, 0.32]].forEach(([f, t]) => {
      const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t; o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.6);
    });
  } catch (e) {}
}
// quem tinha um personagem reservado guardado passa para o substituto (uma vez, e fica salvo)
function trocaReservado() {
  try { const me = S.me && S.me(), L = (me && me.look) || (S.look && S.look()); if (!L || !RESERVADO[L.pre]) return;
    const N = Object.assign({}, L, { pre: RESERVADO[L.pre] }); if (me) me.look = N; if (S.look) S.look(N); if (S.store) S.store.set('look', N); if (S.retrack) S.retrack(); } catch (e) {}
}
S.on('enter', () => { setTimeout(trocaReservado, 300); carregaPessoas();
  Object.keys(EXCL).forEach((id) => souDono(id).then((ok) => {
    if (!ok || S.store.get('excl_' + id, 0)) return; S.store.set('excl_' + id, 1);
    const me = S.me && S.me(); if (!me) return; const L = Object.assign({}, me.look, { pre: id }); me.look = L; if (S.look) S.look(L); S.store.set('look', L); if (S.retrack) S.retrack();
  }));
  const game = $('#game');
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.id !== 'aviso') return;
    sino(); const luz = el('div'); luz.id = 'avisoLuz'; game.append(luz); setTimeout(() => luz.remove(), 2100);
    const sm = n.querySelector('small'), nome = sm ? sm.textContent.replace(/^Aviso de /, '') : '';      // mostra o cargo de quem chamou (ex.: CEO)
    const quem = [S.me(), ...S.peers.values()].find((q) => q && q.name === nome), pf = quem && (quem === S.me() ? S.store.get('perfil', null) : quem.meta && quem.meta.perfil);
    if (sm && pf && pf.cargo) sm.textContent = 'Aviso de ' + nome + ' · ' + String(pf.cargo).slice(0, 40);
  }))).observe(game, { childList: true });
  if (!S.store.get('dicaBoneco', 0)) { S.store.set('dicaBoneco', 1); setTimeout(() => S.toast('Dica: clique no seu boneco para trocar o nome e o personagem. A tecla F dá um soquinho em quem estiver do lado.', 7000), 12000); }
});

// sala de jogos e música do lounge moram em outro arquivo
{ const sj = document.createElement('script'); sj.src = 'jogos.js'; document.head.append(sj); }
// montador novo (peça por peça, com cor para cada peça)
{ const sm = document.createElement('script'); sm.src = 'm2.js'; document.head.append(sm); }
// presença no servidor e moderação da equipe
{ const so = document.createElement('script'); so.src = 'moderacao.js'; document.head.append(so); }
})();
