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
// mostra a primeira pose de todos numa folha pequena (pessoas-mini2.webp, em grade). Antes era um arquivo único de 4,8 MB.
const P = { img: null, mini: null, M: null, idx: {}, vem: null, tiras: new Map() }; window.SALINHA_PESSOAS = P;
function carregaPessoas() {
  if (!P.vem) P.vem = fetch('pessoas2.json').then((r) => r.json()).then((j) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { P.M = j; j.ids.forEach((id, n) => { P.idx[id] = n; }); P.mini = im; P.img = true; res(true); try { if (S.look && S.look()) S.look(S.look()); } catch (e) {} };
    im.onerror = () => res(false); im.src = j.mini;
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
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(P.mini, n % Mp.col * Mp.cw, Math.floor(n / Mp.col) * Mp.ch, Mp.cw, Mp.ch, x - w / 2, y + 0.03 - h, w, h);
}
// ---------- personagens exclusivos: só aparecem na escolha da conta dona (a conta é conferida por um resumo do id) ----------
const EXCL = { pmuse: { arq: 'pessoa-muse.webp', nome: 'Muse', dono: 'b68934117de55926d04d5845', fixo: true, img: null, vem: null } };
const MX = { cw: 160, ch: 160, body: 147, pe: 158 };
function exclImg(id) {
  const e = EXCL[id]; if (!e.vem) e.vem = new Promise((res) => { const i = new Image(); i.onload = () => { e.img = i; res(i); try { if (S.look && S.look() && S.look().pre === id) S.look(S.look()); } catch (x) {} }; i.onerror = () => { e.vem = null; res(null); }; i.src = e.arq; });
  return e;
}
// personagem fixo: a conta dona usa sempre este e não troca (entrada, cartão e montador ficam sem as opções de boneco)
let fixoId = '', fixoDe = null;
const cssFixo = el('style'); cssFixo.textContent = 'body.bn-fixo #lobby .tabs,body.bn-fixo #lobby .opts,body.bn-fixo #rnd,body.bn-fixo #pcard .meuBoneco .prontos,body.bn-fixo #pcard .meuBoneco .swl,body.bn-fixo #pcard .meuBoneco .m2bt,body.bn-fixo #pcard .meuBoneco .m2bt+button.ghost,body.bn-fixo #pcard .meuBoneco .bn-filtro{display:none!important}.bn-nota{margin:0;padding:11px 13px;border-radius:12px;background:rgba(255,255,255,.06);color:#c3c8da;font:700 13.5px/1.45 Nunito,system-ui,sans-serif}body:not(.bn-fixo) .bn-nota{display:none}';
document.head.append(cssFixo);
const notaFixo = () => el('p', 'bn-nota', 'Este personagem é exclusivo desta conta e fica sempre com ela.');
async function travaFixo() {
  try {
    const u = (window.SALINHA_CONTA && window.SALINHA_CONTA.uid) || '';
    if (u !== fixoDe) { fixoDe = u; fixoId = ''; if (u) for (const id of Object.keys(EXCL)) if (EXCL[id].fixo && await souDono(id)) { fixoId = id; break; } document.body.classList.toggle('bn-fixo', !!fixoId); }
    if (!fixoId) return; exclImg(fixoId);
    const me = S.me && S.me(), L = me ? me.look : S.look && S.look();
    if (L && L.pre !== fixoId) { const N = Object.assign({}, L, { pre: fixoId }); if (me) me.look = N; if (S.look) S.look(N); S.store.set('look', N); if (me && S.retrack) S.retrack(); }
    const op = document.querySelector('#lobby .opts'); if (op && !document.querySelector('#lobby .bn-nota')) op.after(notaFixo());
  } catch (e) {}
}
setInterval(travaFixo, 1000); setTimeout(travaFixo, 300);
window.SALINHA_BONECO_FIXO = () => fixoId;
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
  if (sit && dir === 'up') { const f = 0.84; c.drawImage(src, col * Mp.cw, n * Mp.ch, Mp.cw, Mp.ch * f, x - larg / 2, topo, larg, alt * f); return; }      // de costas: os pés não passam por baixo do encosto
  if (espelha) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(src, col * Mp.cw, n * Mp.ch, Mp.cw, Mp.ch, -larg / 2, topo, larg, alt); c.restore(); }
  else c.drawImage(src, col * Mp.cw, n * Mp.ch, Mp.cw, Mp.ch, x - larg / 2, topo, larg, alt);
}
// o adm tem o desenho dele nas mesmas 24 poses (foto.js chama aqui); enquanto o arquivo não chega, devolve false e vale o adm.webp
P.adm = (c, x, y, L, dir, t, moving, sit, v) => { const src = tiraPessoa('adm' + v); if (!src) return false; pessoa(c, x, y, L, dir, t, moving, sit, src, 0, MX); return true; };
// miniatura para a escolha de personagem (mesmo tamanho das antigas, pés no mesmo lugar)
function miniatura(id) {
  const cv = el('canvas'); cv.width = M ? M.cw : 144; cv.height = M ? M.ch : 186; const g = cv.getContext('2d');
  if (EXCL[id]) { const e = exclImg(id), pinta = () => g.drawImage(e.img, 0, 0, MX.cw, MX.ch, (cv.width - MX.cw) / 2, cv.height * (1 - 2 / 124) - MX.pe, MX.cw, MX.ch); if (e.img) pinta(); else e.vem.then((i) => { if (i) pinta(); }); }
  else if (/^p/.test(id) && P.mini) { const n = P.idx[id], Mp = P.M; g.drawImage(P.mini, n % Mp.col * Mp.cw, Math.floor(n / Mp.col) * Mp.ch, Mp.cw, Mp.ch, (cv.width - Mp.cw) / 2, cv.height * (1 - 2 / 124) - Mp.pe, Mp.cw, Mp.ch); }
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
// Fora da escolha (o desenho continua existindo: quem já usa um destes segue com ele até trocar).
// a*, b*: primeira versão, traço antigo. n*, pn*: Natal. p35, p36, p38, p40: sobravam cadeirantes; ficam uma mulher (p39) e um homem (p34).
const SAIU = (id) => /^(a\d|b\d|n\d|pn\d)/.test(id) || /^p(35|36|38|40)$/.test(id);
// Grupo de cada personagem, só para o filtro da escolha. Quem não estiver aqui aparece nos dois.
const GRUPO = {}; 'p02 p03 p04 p07 p11 p12 p14 p15 p19 p20 p22 p23 p32 p34 p37 c3 c5 c7'.split(' ').forEach((k) => { GRUPO[k] = 'm'; });
'p01 p05 p06 p08 p09 p10 p13 p16 p17 p18 p21 p24 p25 p26 p27 p28 p29 p30 p31 p33 p39 p45 p46 p47 p48 c0 c2 c4 c6 c8 d0'.split(' ').forEach((k) => { GRUPO[k] = 'f'; });
const GRUPOS = [['m', 'Masculinos'], ['f', 'Femininos'], ['x', 'Bichos e fantasia'], ['todos', 'Ver todos']], grupo = () => { const g = S.store.get('generoBoneco', null); return GRUPOS.some((q) => q[0] === g) ? g : null; };
const grupoDe = (id) => GRUPO[id] || (P.M && P.M.grupos && P.M.grupos[id]);
const noGrupo = (id, g) => { const q = grupoDe(id); return !g || g === 'todos' || (q ? q === g : g !== 'x'); };
function ordem() {
  const novos = P.M ? P.M.ids.slice() : [], velhos = M ? M.ids.filter((id) => !RESERVADO[id]) : [];
  return novos.concat(velhos).filter((id) => !SAIU(id)).map((id, n) => [id, n]);
}
// três botões que filtram uma grade de personagens; a escolha fica guardada e dá para trocar quando quiser
function filtro(g) {
  const f = el('div', 'gbF'); f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Quais personagens mostrar');
  const pinta = () => { const v = grupo() || 'todos'; [...f.children].forEach((q) => { const on = q.dataset.g === v; q.classList.toggle('on', on); q.setAttribute('aria-pressed', on ? 'true' : 'false'); }); [...g.querySelectorAll('.pb')].forEach((q) => { q.hidden = !noGrupo(q.dataset.id, v); }); };
  GRUPOS.forEach(([k, n]) => { const q = el('button', null, n); q.type = 'button'; q.dataset.g = k; q.onclick = () => { S.store.set('generoBoneco', k); document.dispatchEvent(new Event('salinha-grupo')); }; f.append(q); });
  const ouve = () => { if (!f.isConnected && f._visto) { document.removeEventListener('salinha-grupo', ouve); return; } f._visto = f.isConnected; pinta(); }; document.addEventListener('salinha-grupo', ouve); setTimeout(ouve, 0);
  new MutationObserver(pinta).observe(g, { childList: true }); pinta(); return f;
}
const veste = (id) => { const me = S.me && S.me(), L = Object.assign({}, (me && me.look) || S.look(), { pre: id }); if (me) me.look = L; if (S.look) S.look(L); S.store.set('look', L); if (me && S.retrack) S.retrack(); };
// Uma vez só, depois de entrar: que personagens a pessoa quer ver. Ninguém precisa dizer o próprio gênero: "Ver todos" vale igual.
function telaGrupo() {
  if ($('#gbTela') || grupo() || !P.M || !P.mini) return; const me = S.me && S.me(); if (!me) return;
  const T = el('div'), cx = el('div', 'cx'), h = el('h3', null, 'Escolha seu personagem'), tx = el('p', null, 'Que personagens você quer ver primeiro? Dá para trocar depois clicando no seu boneco.'), ops = el('div', 'ops'); T.id = 'gbTela'; T.setAttribute('role', 'dialog'); T.setAttribute('aria-modal', 'true'); T.setAttribute('aria-labelledby', 'gbT'); h.id = 'gbT';
  const fecha = () => { T.remove(); removeEventListener('keydown', tecla, true); }, tecla = (e) => { if (e.key === 'Escape') { if (!grupo()) S.store.set('generoBoneco', 'todos'); fecha(); } if (e.key !== 'Tab') e.stopPropagation(); };
  const AMOSTRA = { m: ['p62', 'p07', 'p55'], f: ['p58', 'p13', 'p66'], x: ['p103', 'p107', 'p96'], todos: ['p78', 'p101', 'p60'] };
  GRUPOS.forEach(([k, n]) => {
    const b = el('button', 'op'), fila = el('div', 'fila'); b.type = 'button'; AMOSTRA[k].forEach((id) => fila.append(miniatura(id))); b.append(fila, el('b', null, n));
    b.onclick = () => {
      S.store.set('generoBoneco', k); document.dispatchEvent(new Event('salinha-grupo')); ops.remove(); T.classList.add('dois'); tx.textContent = 'Toque em um para usar, ou continue com o seu.';
      const g = el('div', 'prontos'), pe = el('div', 'pe'), ok = el('button', 'ok', 'Continuar com o meu'); ok.type = 'button'; ok.onclick = fecha;
      const marca = () => [...g.children].forEach((q) => q.classList.toggle('on', q.dataset.id === (S.me().look && S.me().look.pre)));
      ordem().forEach(([id]) => { const q = el('button', 'pb'); q.type = 'button'; q.dataset.id = id; q.title = (P.M.nomes && P.idx[id] != null && P.M.nomes[P.idx[id]]) || 'Usar este personagem'; q.setAttribute('aria-label', q.title); q.append(miniatura(id)); q.onclick = () => { veste(id); marca(); ok.textContent = 'Pronto'; }; g.append(q); });
      pe.append(ok); cx.append(filtro(g), g, pe); marca(); ok.focus();
    }; ops.append(b);
  });
  cx.append(h, tx, ops); T.append(cx); document.body.append(T); addEventListener('keydown', tecla, true); ops.querySelector('button').focus();
}
// espera a foto obrigatória, o tutorial e qualquer outra tela por cima sumirem de vez antes de aparecer
S.on('enter', () => {
  if (grupo()) return; let calmo = 0; const t0 = Date.now(), iv = setInterval(() => {
    if (grupo() || $('#gbTela') || Date.now() - t0 > 36e5) { clearInterval(iv); return; } if (Date.now() - t0 < 7000) return;
    const G = $('#game'), ocupado = !G || G.hidden || document.hidden || $('#fjTela, #ttCaixa, #eqDaily, #pcard:not([hidden]), #mapa, .pop:not([hidden])') || (window.SALINHA_JOGOS && window.SALINHA_JOGOS.aberto && window.SALINHA_JOGOS.aberto());
    calmo = ocupado ? 0 : calmo + 1; if (calmo >= 4) telaGrupo();
  }, 1000);
});
const css = el('style');
css.textContent = '.pb[hidden]{display:none}.gbF{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;grid-column:1/-1}.gbF button{flex:1 1 auto;white-space:nowrap;min-height:38px;border:0;border-radius:11px;background:rgba(255,255,255,.08);color:inherit;font:800 13.5px Nunito,system-ui,sans-serif;cursor:pointer;padding:0 8px}.gbF button:hover{background:rgba(255,255,255,.15)}.gbF button.on{background:#f2b84b;color:#231a05}'
  + '#gbTela{position:fixed;inset:0;z-index:110;display:grid;place-items:center;padding:14px;background:rgba(8,9,14,.78);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}#gbTela .cx{width:min(620px,100%);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;box-sizing:border-box;padding:22px;border-radius:22px;background:#1b2036;border:1px solid rgba(255,255,255,.14);box-shadow:0 26px 60px rgba(0,0,0,.6)}#gbTela h3{margin:0;font:800 24px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif;text-transform:none}#gbTela p{margin:6px 0 16px;color:#cfd3e4;font-weight:700;font-size:15px;line-height:1.4}'
  + '#gbTela .ops{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}#gbTela .op{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 4px 14px;border:2px solid rgba(255,255,255,.12);border-radius:16px;background:rgba(255,255,255,.05);color:inherit;cursor:pointer}#gbTela .op:hover,#gbTela .op:focus-visible{border-color:#f2b84b;background:rgba(242,184,75,.14);outline:0}#gbTela .op b{font:900 16px Nunito,system-ui,sans-serif}#gbTela .fila{display:flex;justify-content:center;width:100%}#gbTela .fila canvas{width:46%;height:auto;margin:0 -9%}'
  + '#gbTela .prontos{overflow-y:auto;min-height:0;padding:3px;grid-template-columns:repeat(auto-fill,minmax(74px,1fr))}#gbTela .pe{padding-top:14px}#gbTela .ok{width:100%;height:48px;border:0;border-radius:13px;background:#f2b84b;color:#231a05;font:900 16px Nunito,system-ui,sans-serif;cursor:pointer}@media (max-width:520px){#gbTela .cx{padding:16px}#gbTela .ops{grid-template-columns:1fr}#gbTela .op{flex-direction:row;padding:6px 12px;gap:12px}#gbTela .fila{width:138px}}'
  + '.prontos{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:8px}.prontos[hidden]{display:none}.prontos p{grid-column:1/-1;margin:0 0 2px;color:var(--mute);font-size:13px}'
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
  ordem().forEach(([id, n]) => {
    const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = (P.M && P.M.nomes && P.idx[id] != null ? P.M.nomes[P.idx[id]] : 'Usar este boneco');
    t.append(cv); t.onclick = () => { const L = Object.assign({}, S.look(), { pre: id }); S.look(L); S.store.set('look', L); mark(); }; g.append(t);
  });
  // mexeu nas peças do boneco montável ou sorteou: sai do boneco pronto
  const off = (e) => { if (!g.contains(e.target) && S.look().pre != null) { delete S.look().pre; mark(); } };
  opts.addEventListener('click', (e) => { if (e.target.closest('.sw')) off(e); }, true);
  opts.addEventListener('input', off, true);
  const rnd = $('#rnd'); if (rnd) rnd.addEventListener('click', () => setTimeout(mark, 0));
  g.firstElementChild.after(filtro(g)); tabs.append(b); opts.append(g); mark(); show();
  Object.keys(EXCL).forEach((id) => souDono(id).then((ok) => {
    if (!ok || g.querySelector('.pb[data-id="' + id + '"]')) return;
    const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = EXCL[id].nome + ' (só seu)';
    t.append(cv); t.onclick = () => { const L = Object.assign({}, S.look(), { pre: id }); S.look(L); S.store.set('look', L); mark(); }; (g.querySelector('.gbF') || g.firstElementChild).after(t);
    if (!S.store.get('excl_' + id, 0)) { S.store.set('excl_' + id, 1); const L = Object.assign({}, S.look(), { pre: id }); S.look(L); S.store.set('look', L); }
    mark();
  }));
}, 40));

// Dentro do mapa: clicar no próprio boneco deixa trocar o nome e o personagem; no cartão dos outros entra o soquinho.
// (os arquivos chegam em qualquer ordem: se este rodar antes de o cartão existir, o perfil.js chama S.cartaoBoneco depois)
const noCartao = (p) => {
  const pop = $('#pcard'), head = pop && pop.querySelector('.ph2'); if (!head || pop.dataset.bn) return; pop.dataset.bn = 1;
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
  const box = el('div', 'meuBoneco'), lab = el('label', 'f', 'Nome'), inp = el('input'); let espera = 0; box.append(notaFixo());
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
    box.append(el('div', 'swl', 'Personagem'), filtro(g), g); pinta();
    Object.keys(EXCL).forEach((id) => souDono(id).then((ok) => {
      if (!ok) return; const t = el('button', 'pb'), cv = miniatura(id); t.type = 'button'; t.dataset.id = id; t.title = EXCL[id].nome + ' (só seu)'; t.append(cv);
      t.onclick = () => { const L = Object.assign({}, me.look, { pre: id }); me.look = L; if (S.look) S.look(L); S.store.set('look', L); pinta(); S.retrack(); };
      g.prepend(t); pinta();
    }));
  }
  head.after(box);
};
S.on('person', (p) => { noCartao(p); }); S.cartaoBoneco = noCartao;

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
