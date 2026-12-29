// Cenário com os sprites do pacote: troca o desenho dos móveis por imagens, enche as salas
// e redesenha a parte alta dos objetos por cima dos bonecos (quem passa atrás fica atrás).
(() => {
'use strict';
const S = window.SALINHA; if (!S || !S.MAPS) return;
const FLOOR = 0, WALL = 1, DESK = 2, CHAIR = 3, TABLE = 4, PLANT = 5, SOFA = 6, RUG = 7, COUNTER = 8, SHELF = 9, WINDOW = 10, BOARD = 11, TV = 12, PICTURE = 13, COOLER = 14, PRINTER = 15, CABINET = 16, LAMP = 17, PUFF = 18, MAT = 19, VENDING = 20;
const PLANTS = ['plant_F', 'plant_B', 'pl1', 'plant_F', 'pl4', 'plant_B', 'pl5', 'pl8', 'pl2'];
const LET = { up: 'B', down: 'F', left: 'L', right: 'R' };
const hash = (x, y) => (Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663)) >>> 0;
const pick = (a, x, y) => a[hash(x, y) % a.length];
const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
let img = null, AT = null, TW = {}, D = 64, ok = false;
// Kit 2 (móveis novos): fica em páginas separadas (kit2-N.webp). O desenho de cada peça aponta a página no 5º número.
// A página só é baixada quando alguma peça dela aparece num mapa (ou na vitrine do editor); ao chegar, a cena é refeita.
const PG = [];
const IM = (r) => (r[4] == null ? img : PG[r[4]] && PG[r[4]].img);
function pedePg(i, fim) {
  const p = PG[i]; if (!p) return; if (p.img) { if (fim) fim(); return; } if (fim) (p.fila || (p.fila = [])).push(fim); if (p.pedido) return; p.pedido = 1;
  const im = new Image();
  im.onload = () => {
    p.img = im; _encChave = '';
    try { S.MAPS.forEach((m) => { ['_objs', '_objsK'].forEach((k) => { delete m[k]; }); }); const m = S.map && S.map(); if (m) refaz(m); else { baseCache = null; cur = null; } } catch (e) { try { baseCache = null; cur = null; } catch (e2) {} }
    (p.fila || []).forEach((f) => { try { f(); } catch (e) {} }); p.fila = null;
  };
  im.onerror = () => { p.pedido = 0; p.fila = null; };
  im.src = p.src;
}
// tapetes do kit 2: cada estampa vem em alguns formatos (tap_geo_1, tap_geo_2...). Para a área marcada entra o formato mais parecido.
const tapKit = (k) => /^tap_[a-z]+$/.test(String(k)) && AT && !!AT[k + '_1'];
function tapete2(c, f) {
  const alvo = f.w / f.h; let mel = null;
  for (let i = 1; i < 9; i++) {
    const r = AT[f.k + '_' + i]; if (!r) break;
    [0, 1].forEach((gira) => {      // cada formato também pode entrar deitado; pesa a proporção e o quanto teria de ser ampliado
      const nw = (gira ? r[3] : r[2]) / D, nh = (gira ? r[2] : r[3]) / D, ea = Math.abs(Math.log(nw / nh / alvo)), e = ea + 0.8 * Math.abs(Math.log(Math.sqrt(f.w * f.h / (nw * nh)))) + (gira ? 0.3 : 0);
      if (!mel || e < mel.e) mel = { r, e, ea, gira, nw, nh };
    });
  }
  if (!mel) return; const im = IM(mel.r); if (!im) { pedePg(mel.r[4]); return; }
  let w = f.w - 0.12, h = f.h - 0.12; const a = mel.nw / mel.nh;
  if (mel.ea > 0.22) { if (w / h > a) w = h * a; else h = w / a; }                 // formato bem diferente da área: entra inteiro, sem esticar
  const amp = Math.max(w / mel.nw, h / mel.nh); if (amp > 1.75) { w *= 1.75 / amp; h *= 1.75 / amp; }   // não amplia demais: os pixels do tapete ficariam maiores que os do resto
  const r = mel.r;
  c.save(); c.translate(f.x + f.w / 2, f.y + f.h / 2); if (mel.gira) { c.rotate(Math.PI / 2); c.drawImage(im, r[0], r[1], r[2], r[3], -h / 2, -w / 2, h, w); } else c.drawImage(im, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h); c.restore();
}
// Folha do Ano Novo (arte própria, desenhada em código): onde fica cada peça e onde estão as lâmpadas que piscam
const AN_ARTE = {"ano":2027,"s":{"an_2027":[0,0,738,528],"an_baloes_a":[742,0,144,252],"an_baloes_b":[0,532,144,252],"an_baloes_c":[148,532,144,252],"an_mesa":[296,532,222,216],"an_2027p":[522,532,252,174],"an_fogos":[778,532,132,162],"an_capacho":[0,788,168,102],"an_relogio":[172,788,96,96],"an_balde":[272,788,72,90],"an_roseta_a":[348,788,90,90],"an_roseta_b":[442,788,90,90],"an_estrela":[536,788,84,84],"an_roseta_c":[624,788,78,78],"an_chapeu":[706,788,60,66],"an_faixa":[0,894,270,66],"an_tacas":[274,894,60,54],"an_corneta":[338,894,72,42]},"tw":{"an_2027":[[0.13,0.485,5],[0.164,0.443,5],[0.21,0.445,5],[0.242,0.491,5],[0.246,0.553,5],[0.224,0.608,5],[0.199,0.661,5],[0.174,0.713,5],[0.149,0.765,5],[0.13,0.812,5],[0.175,0.812,5],[0.22,0.812,5],[0.451,0.657,5],[0.447,0.72,5],[0.433,0.78,5],[0.395,0.812,5],[0.353,0.796,5],[0.332,0.739,5],[0.326,0.677,5],[0.325,0.614,5],[0.327,0.55,5],[0.338,0.486,5],[0.369,0.441,5],[0.414,0.444,5],[0.441,0.496,5],[0.45,0.559,5],[0.536,0.485,5],[0.571,0.443,5],[0.616,0.445,5],[0.649,0.491,5],[0.652,0.553,5],[0.631,0.608,5],[0.606,0.661,5],[0.58,0.713,5],[0.555,0.765,5],[0.537,0.812,5],[0.581,0.812,5],[0.626,0.812,5],[0.754,0.438,5],[0.799,0.438,5],[0.843,0.438,5],[0.848,0.484,5],[0.835,0.544,5],[0.822,0.604,5],[0.809,0.665,5],[0.796,0.725,5],[0.783,0.785,5]]}};
// Enfeites de época, ligados sozinhos pela data (ou com ?natal=1 / ?ano=1 / ?natal=0 no endereço):
//   Natal: de 1º a 26 de dezembro. Ano Novo: de 27 de dezembro a 10 de janeiro, com o ano que chega.
// A arte do Ano Novo traz o número do ano (anonovo.webp): num ano sem arte própria, o Natal segue até 6 de janeiro, como antes.
const EPOCA = (() => {
  const q = /[?&](natal|ano)=([01])/.exec(location.search); if (q) return q[2] === '1' ? q[1] : '';
  const d = new Date(), M = d.getMonth(), D0 = d.getDate(), arte = (M === 11 ? d.getFullYear() + 1 : d.getFullYear()) === AN_ARTE.ano;
  if (M === 11) return D0 >= 27 && arte ? 'ano' : 'natal'; if (M === 0 && arte && D0 <= 10) return 'ano'; return M === 0 && D0 <= 6 ? 'natal' : '';
})(), NATAL = EPOCA === 'natal', ANO = EPOCA === 'ano';
const DE_NATAL = /^(cane|npole|snowman|reindeer|sleigh|santachair|nutcracker|poinsettia|gifts?1?|nativity|xtree\w*|dtree|advent|xmat|xr_\w+|natal_\w+)$/;      // peças que o dono pôs pelo editor e que só fazem sentido no Natal
const LEVE = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);      // celular e tablet: menos brilho por quadro
const calmoA = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
const CORES = ['#ff5a5a', '#ffd34d', '#5aa9ff', '#7dff8a', '#ff8ad1', '#ffe39a', '#ffffff', '#d6e2ff'];

/* ---------- carga do atlas ---------- */
const ready = new Promise((res) => {
  const t = setTimeout(res, 6000), done = () => { clearTimeout(t); res(); };
  const kit = fetch('kit3.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all([fetch('atlas.json').then((r) => r.json()), kit]).then(([j, k2]) => {
    const i = new Image();
    i.onload = () => { AT = j.s; if (k2 && k2.s && k2.d === j.d) { (k2.pg || []).forEach((src) => PG.push({ src, img: null, pedido: 0 })); Object.keys(k2.s).forEach((k) => { if (!AT[k] || k2.s[k][4] === k2.troca) AT[k] = k2.s[k]; }); } TW = j.tw || {}; if (ANO) { const n = PG.length; PG.push({ src: 'anonovo.webp', img: null, pedido: 0 }); Object.keys(AN_ARTE.s).forEach((k) => { if (!AT[k]) AT[k] = AN_ARTE.s[k].concat(n); }); Object.assign(TW, AN_ARTE.tw); if (k2 && k2.tw) Object.assign(TW, k2.tw); } NV = j.n || {}; D = j.d; img = i; const abre = () => { if (ok) return; ok = true; done(); try { const gm = document.querySelector('#game'); if (gm && !gm.hidden) window.dispatchEvent(new Event('resize')); } catch (e) {} }; if (k2 && k2.troca != null && PG[k2.troca]) { pedePg(k2.troca, abre); setTimeout(abre, 5000); } else abre(); };
    i.onerror = done; i.src = 'atlas.webp';
  }).catch(done);
});

/* ---------- edição dos mapas (vale para todo mundo, porque muda onde dá para andar e sentar) ---------- */
function editor(m, c0) {
  const g = m.g, c = c0 || (m.cena = { extra: [], floor: [], wall: [], hang: [], glow: [], skip: new Set(), objs: null });
  return {
    clear(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = FLOOR; },
    fill(x, y, w, h, t) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = t; },
    // objeto extra: ocupa fw quadradinhos a partir de x, na linha y (e fh linhas para cima)
    put(k, x, y, fw, fh, t, o) {
      fw = fw || 1; fh = fh || 1;
      for (let j = y - fh + 1; j <= y; j++) for (let i = x; i < x + fw; i++) { g[j][i] = t == null ? CABINET : t; c.skip.add(i + ',' + j); }
      c.extra.push(Object.assign({ k, x: x + fw / 2, y, fh, fw, tt: t == null ? CABINET : t }, t === SOFA || t === CHAIR ? { nofg: 1 } : null, o));
      if (t === CHAIR || (t === SOFA && /^(sofa_|n_sofa3_|wbench_|mbench_|banco_mostarda|natal_banco)/.test(k))) { const d = dirDoDesenho((o && o.spr) || k); if (d) { c.dirs = c.dirs || {}; for (let j = y - fh + 1; j <= y; j++) for (let i = x; i < x + fw; i++) c.dirs[i + ',' + j] = d; } }   // quem senta olha para onde a cadeira aponta
    },
    floor(k, x, y, w, h, o) { c.floor.push(Object.assign({ k, x, y, w, h }, o)); },
    wall(k, x, y, o) { c.wall.push(Object.assign({ k, x: x + 0.5, y }, o)); },
    hang() {},          // os lustres pendurados saíram do mapa: pareciam flutuar
    glow(x, y, r, cor) { c.glow.push(cor ? [x, y, r, cor] : [x, y, r]); },
    // chão desenhado aqui mesmo, em pixel art (areia, mar, deck, tacos, xadrez, carpete)
    chao(k, x, y, w, h, o) { (c.chao || (c.chao = [])).push(Object.assign({ k, x, y, w, h }, o)); },
    // paleta do cômodo: cor dos sofás, cadeiras de escritório, pufes, poltronas do auditório e tapetes (lista = mistura)
    estilo(x, y, w, h, o) { (c.estilos || (c.estilos = [])).push(Object.assign({ x, y, w, h }, o)); },
    bloq(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { g[j][i] = CABINET; c.skip.add(i + ',' + j); } },
    senta(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { g[j][i] = CHAIR; c.skip.add(i + ',' + j); } },
    prop(k, x, b, w, z) { c.extra.push({ k, x, y: Math.floor(b), b, prop: 1, w, z }); },   // z: empurra a ordem de desenho (coisa em cima da mesa, desenhada depois dela)
    arvore(x, y, w) { this.put('xtree_s', x, y, 1, 1, CABINET, { xmas: 1, w: w || 1.0, dy: 0.04 }); }
  };
}
function sede(m) {
  const E = editor(m);
  const sofaL = (x, y) => { E.clear(x, y, 3, 2); E.put('sofaL', x, y + 1, 3, 2, SOFA, { w: 3.0, dy: 0.2 }); [x, x + 1].forEach((i) => { m.g[y + 1][i] = FLOOR; m.cena.skip.delete(i + ',' + (y + 1)); }); };
  // ---- identidade de cada cômodo (ver a skill de design das salas): chão, paleta e tipo de mesa ----
  E.chao('cimento', 0, 0, 66, 44, { cor: '#d3cabb' });                        // circulação neutra (cimento claro), para os cômodos se destacarem
  E.chao('marmore', 14, 16, 31, 13, { cor: '#ece4d4' });                      // praça central: granilite claro
  // Escritório 1, produto/tecnologia: carpete azul-ardósia em placas, mesas brancas com computador, cadeiras grafite
  E.chao('carpete', 1, 1, 15, 10, { cor: '#7f889c', grade: 1 }); E.estilo(1, 1, 15, 10, { cadeira: 'grafite', tapete: 'grafite', mesa: ['duplo'] });
  // Escritório 2, criativo: madeira clara, notebooks em mesa de madeira, cadeiras mostarda, tapete listrado
  E.chao('madeira', 17, 1, 15, 10, { cor: '#dcc39b' }); E.estilo(17, 1, 15, 10, { cadeira: 'grafite', tapete: 'creme', mesa: ['mesaL'] });
  // Sala de jogos: carpete escuro com pontinhos neon, cada mesa de jogo no seu tapete
  E.chao('carpete', 33, 1, 16, 10, { cor: '#5b5f9e', neon: 1 });   // carpete de fliperama: violeta médio com pontinhos coloridos (o preto pesava a sala)
  E.estilo(33, 2, 4, 3, { tapete: 'grafite', pufe: 'mostarda' }); E.estilo(36, 5, 5, 4, { tapete: 'vinho' }); E.estilo(43, 4, 4, 3, { tapete: 'navy' }); E.estilo(33, 1, 16, 10, { pufe: 'mostarda', sofa: 'terracota' });
  E.glow(38.5, 6.2, 2.6, '#ffd27a'); E.glow(45, 5.0, 1.8, '#ffd27a'); E.glow(34.6, 2.4, 1.8, '#4fd8ff'); E.glow(45.5, 1.8, 2.6, '#b26bff'); E.glow(45.5, 9.2, 1.6, '#ff8fd0'); E.glow(48.3, 5.5, 1.4, '#4fd8ff');
  // Recepção: granilite claro, sofás terracota e tapete creme
  E.chao('marmore', 50, 1, 7, 10, { cor: '#efe8db' }); E.estilo(50, 1, 7, 10, { sofa: 'terracota', tapete: 'creme' });
  // Escritório 3, diretoria: espinha de peixe escura, cadeiras vinho, tapete marinho
  E.chao('madeira', 58, 1, 7, 10, { cor: '#8f5f3e' }); E.estilo(58, 1, 7, 6, { tapete: 'navy' }); E.estilo(58, 7, 3, 4, { tapete: 'vinho', sofa: 'creme' });   // diretoria: sala de CEO, com uma mesa só
  // Reuniões: A em carpete verde-escuro com tapete creme; B em madeira média com tapete vinho
  E.chao('carpete', 1, 17, 11, 5, { cor: '#4c6656' }); E.estilo(1, 17, 11, 5, { tapete: 'creme' });
  E.chao('madeira', 1, 23, 11, 6, { cor: '#b98b5e' }); E.estilo(1, 23, 11, 6, { tapete: 'vinho' });
  // Auditório: carpete azul-noite e poltronas vinho, como um teatro
  E.chao('madeira', 47, 17, 18, 12, { cor: '#9a6b47' }); E.estilo(47, 17, 18, 12, { audModelo: 'aud_B~vinho' });
  // Praça: um conjunto de sofás verde-musgo e outro creme (os tapetes seguem o da época)
  E.estilo(16, 18, 6, 5, { tapete: 'creme', sofa: 'musgo' }); E.estilo(36, 18, 6, 5, { tapete: 'musgo', sofa: 'creme' }); E.estilo(24, 19, 10, 5, { tapete: 'vinho' });   // os tapetes primeiro (vale o primeiro que contém o ponto)
  E.estilo(14, 16, 15, 13, { sofa: 'musgo', pufe: 'mostarda' }); E.estilo(29, 16, 16, 13, { sofa: 'creme', pufe: 'terracota' });
  // Café: ladrilho de barro com rejunte claro
  E.chao('madeira', 1, 34, 20, 9, { cor: '#a87650' }); E.estilo(1, 34, 20, 9, { banqueta: 'banq_F' });
  [4, 8, 13, 17].forEach((x) => { E.fill(x, 42, 1, 1, TABLE); E.fill(x - 1, 42, 1, 1, CHAIR); E.fill(x + 1, 42, 1, 1, CHAIR); });   // mais uma fileira de mesinhas no café
  // Lounge: espinha de peixe dourada, uma fileira de sofás mostarda e outra petróleo, tapete creme
  E.chao('madeira', 22, 34, 21, 9, { cor: '#c4935c' });
  E.estilo(34, 35, 8, 3, { sofa: 'petroleo', pufe: 'mostarda' }); E.estilo(22, 36, 6, 3, { sofa: 'vinho' }); E.estilo(37, 40, 5, 3, { sofa: 'mostarda' });   // cada canto do lounge com uma cor: TV petróleo, leitura vinho, cantinho mostarda
  E.estilo(22, 34, 21, 9, { sofa: 'musgo', tapete: 'creme', pufe: 'mostarda' });
  // Escritório 4, operações: cimento queimado, cadeiras petróleo, tapete grafite
  E.chao('cimento', 44, 34, 11, 9, { cor: '#bcc0c6' }); E.estilo(44, 34, 11, 9, { cadeira: 'petroleo', tapete: 'grafite', mesa: ['deskpc'] });
  // Banheiros: ladrilho miúdo, um azul-claro e outro verde-água
  E.chao('ladrilho', 56, 34, 4, 9, { cor: '#d5e6ee', q: 5, rejunte: '#b4c8d2' }); E.chao('ladrilho', 61, 34, 4, 9, { cor: '#d3ebe0', q: 5, rejunte: '#aecbbd' });
  // Escritórios de cima (os dois grandes)
  [0, 16].forEach((x0, i) => {
    E.put(['server', 'locker'][i], x0 + 2, 1);
    E.put('shelf_F', x0 + 14, 1);
    E.put('bins', x0 + 13, 10, 2); E.put(['shred', 'purifier'][i], x0 + 2, 10);
    E.floor(['rteal', 'rcoral'][i], x0 + 5, 5, 6, 2, { nine: 1 });
    E.wall(['relogio2', 'clock'][i], x0 + 1, 0); E.wall(['q_azul', 'moodboard'][i], x0 + 14, 0);
  });
  // Sala de jogos, em cantos: videogame (alto à esquerda), sinuca no centro, pebolim e fliperamas à direita,
  // xadrez embaixo à esquerda, sofá de descanso embaixo à direita, bar encostado na parede da direita
  E.clear(33, 1, 16, 10);
  E.put('estante_jogos', 33, 1); E.put('tv_F', 34, 1, 2, 1, null, { x: 35.0 }); E.fill(36, 1, 1, 1, PLANT);
  E.floor('rteal', 33, 2, 4, 3, { nine: 1 }); E.put('gch_B', 34, 3, 1, 1, CHAIR, { spr: 'gch_B~azul' }); E.put('gch_B', 35, 3, 1, 1, CHAIR); E.put('poltrona_pend', 33, 4, 1, 1, CHAIR, { nofg: 1 });
  // parede: neons e pôsteres de jogo, alvo de dardos, troféus e o retrato do dono no "hall da fama"
  E.wall('neon_raio', 33, 0); E.wall('dardos2', 39, 0); E.wall('prat_trofeus', 40, 0, { x: 40.9 }); E.wall('retrato', 42, 0, { x: 42.3 }); E.wall('neon_ctrl', 45, 0, { x: 45.5 }); E.wall('poster_a', 47, 0, { x: 47.6 });
  // fileira de fliperamas lado a lado, com a jukebox na ponta
  E.put('jukebox2', 43, 1); [44, 45, 46, 47].forEach((x) => E.put('arcade', x, 1));
  E.floor('rcoral', 36, 5, 5, 4, { nine: 1 }); E.put('pool', 37, 7, 3, 2);
  E.floor('rteal', 43.2, 4.2, 3.6, 2.6, { nine: 1 }); E.put('foos', 44, 5, 2);
  E.put('carrinho_bar', 48, 4); E.fill(48, 6, 1, 1, VENDING); E.fill(48, 7, 1, 1, COOLER);
  E.put('chess', 34, 9, 2, 1, null, { spr: 'xadrez2' }); E.fill(33, 10, 1, 1, PLANT); E.put('violao2', 36, 10);
  sofaL(44, 9); E.put('mesa_centro', 44, 10, 2, 1, TABLE); E.fill(48, 10, 1, 1, PLANT); E.fill(42, 10, 1, 1, PLANT); E.fill(37, 10, 1, 1, PLANT);
  // Recepção: elevador, balcão com atendente, sala de espera
  E.put('elev_F', 50, 1, 2); E.put('cabideiro', 55, 1); E.put('guarda_chuva', 54, 1);
  E.clear(51, 4, 5, 1); E.put('recep_F', 52, 4, 3, 1, COUNTER, { w: 2.5 }); E.clear(52, 3, 3, 1); E.put('ochair_F', 54, 3, 1, 1, CHAIR, { nofg: 1 }); E.put('figueira', 51, 4); E.put('aquario2', 55, 4); E.put('mesa_flores', 56, 7);
  E.wall('wmap', 53, 0, { x: 53.5 }); E.wall('clock', 56, 0);
  E.floor('rcoral', 50, 7, 3, 3, { nine: 1 });
  // Escritório 1: verde nas pontas das fileiras e um aparador na parede de baixo, para a sala não parecer só uma grade de mesas
  E.put('figueira', 15, 6); E.put('pl5', 1, 6); E.put('cred', 3, 10, 2);
  // Escritório pequeno (4 lugares)
  E.clear(58, 1, 7, 10);
  E.put('lareira2', 58, 1, 2); E.put('shelf_F', 60, 1); E.put('shelf_F', 61, 1); E.put('shelf_F', 62, 1); E.put('barcart', 63, 1); E.put('figueira', 64, 1);
  E.wall('q_montanha', 58, 0, { x: 59 }); E.wall('prat_trofeus', 63, 0, { x: 63.6 });
  E.floor('rteal', 59.1, 2.7, 4.8, 3.6, { nine: 1 });
  // cadeira e mesa no mesmo eixo (61,5): antes a cadeira ficava desenhada entre dois tiles e o boneco sentava meio tile ao lado dela
  E.put('couro_F', 61, 3, 1, 1, CHAIR, { nofg: 1 }); E.put('classica_F', 61, 4, 2, 1, TABLE, { x: 61.5 });
  E.put('bordo_B', 60, 5, 1, 1, CHAIR); E.put('bordo_B', 62, 5, 1, 1, CHAIR);
  E.put('aquario2', 64, 4); E.put('cred', 63, 8, 2); E.put('lamp_F', 64, 6);
  E.floor('rcoral', 58, 7.6, 2.4, 2.6, { nine: 1 }); E.fill(58, 8, 2, 1, SOFA); E.put('mesa_centro', 58, 9, 2, 1, TABLE); E.put('mesa_flores', 58, 6);
  E.glow(59, 1.6, 1.5, 'fogo'); E.glow(61.5, 4, 2.2, '#ffd9a0');
  // Corredor de cima: bancos, plantas e utilidades encostados na parede
  [[2, 12], [27, 12], [34, 12], [58, 12]].forEach(([x, y]) => E.put('wbench_F', x, y, 2, 1, SOFA));
  E.put('umb', 5, 12); E.put('pl4', 12, 12); E.put('cooler_F', 19, 12); E.put('vend_F', 18, 12); E.put('coat_F', 37, 12); E.put('pl8', 44, 12); E.put('aqua', 54, 12, 2);
  E.wall('exting_F', 10, 11); E.wall('exting_F', 42, 11);
  // Reuniões
  E.floor('rteal', 2, 18, 9, 4, { nine: 1 }); E.put('pl2', 1, 17); E.put('cred', 10, 17, 2); E.put('flip2', 1, 21); E.hang(6, 19);
  E.floor('rcoral', 2, 24, 9, 4, { nine: 1 }); E.put('flip2', 1, 23); E.put('cred', 5, 28, 2); E.put('pl6', 11, 28); E.hang(6, 25);
  // Praça: recepção, jardim com fonte e bichos
  E.clear(27, 17, 5, 1); E.put('balcao_cafe2', 28, 17, 2, 1, COUNTER); E.put('estante_plantas', 27, 17); E.put('estante_plantas', 31, 17);
  E.put('figueira', 25, 17); E.put('figueira', 33, 17);
  E.clear(24, 17, 1, 1); E.clear(34, 17, 1, 1);   // pontas livres (antes: abajur + quebra-nozes + figueira + estante, tudo colado)
  // praça interna (fica dentro do escritório, não é rua): duas salas de estar iguais nas laterais, mesinhas de café
  // no meio, alinhadas com o quiosque, e embaixo a árvore grande (fora do Natal, a fonte) entre vasos. Tudo espelhado no eixo x = 29.
  E.clear(16, 18, 7, 5); E.clear(36, 18, 7, 5); E.clear(25, 19, 9, 5); E.clear(19, 24, 1, 1); E.clear(39, 24, 1, 1); E.clear(17, 26, 3, 1); E.clear(39, 26, 3, 1);
  [[16, 'creme'], [36, 'musgo']].forEach(([x0]) => { E.floor('rteal', x0, 18, 6, 5, { nine: 1 }); E.fill(x0 + 1, 18, 4, 1, SOFA); E.fill(x0 + 1, 22, 4, 1, SOFA); m.cena.vira = m.cena.vira || {}; for (let i = 1; i <= 4; i++) m.cena.vira[(x0 + i) + ',22'] = 'up'; E.put('mesa_centro', x0 + 2, 20, 2, 1, TABLE, { w: 1.7 }); });
  E.floor('rcoral', 23.55, 19.1, 11.9, 2.8, { tapete: 1, mesas: [25.5, 29.5, 33.5] });   // tapete desenhado no tamanho da área (o coral antigo era esticado e borrado)   // duas mesinhas de café com cadeiras de verdade (dá para sentar), espelhadas no eixo x = 29
  [25, 29, 33].forEach((x) => { E.fill(x, 20, 1, 1, TABLE); E.fill(x - 1, 20, 1, 1, CHAIR); E.fill(x + 1, 20, 1, 1, CHAIR); });
  // embaixo, o jardim de neve (fora do Natal, grama com fonte), como era antes
  if (ANO) E.floor('an_piso', 20, 26, 19, 3, { pista: 1 }); else E.floor(NATAL ? 'snowtex' : 'grass', 20, 26, 19, 3, { tile: 1 });
  if (NATAL) E.put('xtree', 28, 28, 3, 2, CABINET, { xmas: 1, w: 2.9, dy: 0.04 }); else { if (ANO) E.put('an_2027', 26, 28, 7, 2, CABINET, { xmas: 1, w: 7.1, dy: 0.0 }); else E.put('fountain', 28, 28, 3, 2); }   // no Natal a árvore grande fica no lugar da fonte
  E.put('tree', 21, 28); E.put('tree', 37, 28); E.put('bush', 23, 28); E.put('bush', 35, 28); if (!ANO) { E.put('flowers', 25, 28, 2); E.put('flowers', 32, 28, 2); }
  E.put('wbench_F', 25, 26, 2, 1, SOFA); E.put('wbench_F', 32, 26, 2, 1, SOFA);
  E.put('post', 23, 26); E.put('post', 35, 26); E.glow(23.5, 24.8, 1.6); E.glow(35.5, 24.8, 1.6);
  // Auditório refeito: palco em cima, plateia olhando para o palco
  E.clear(47, 17, 18, 12); E.fill(57, 16, 7, 1, WALL);
  // palco largo com telão e duas telas laterais; luz de parede ao longo do fundo
  E.wall('lights', 53, 16, { w: 1.9 }); E.wall('lights', 58, 16, { x: 59, w: 1.9 });
  [48, 50, 61, 63].forEach((x) => E.wall('luminaria_par', x, 16));
  E.floor('stage', 51, 17, 10, 2.7, { palco: 1 });   // palco desenhado no tamanho exato (a arte antiga esticava 3x e ficava borrada)
  E.put('screen', 55, 17, 2, 1, null, { w: 2.7 }); E.put('tela_grafico2', 53, 17, 1, 1, null, { w: 1.7 }); E.put('tela_grafico2', 58, 17, 1, 1, null, { w: 1.7 }); E.put('podium', 52, 18); E.put('mic', 59, 18);
  E.put('caixa_som', 49, 17); E.put('caixa_som', 62, 17);
  E.glow(53.5, 17.4, 1.8, '#fff1c4'); E.glow(58.5, 17.4, 1.8, '#fff1c4'); E.glow(55.9, 18.2, 2.4, '#fff1c4');
  // plateia em dois blocos com corredor central e corredores laterais
  [20, 22, 24, 26].forEach((y) => { E.fill(49, y, 6, 1, CHAIR); E.fill(57, y, 6, 1, CHAIR); });
  E.floor('runner', 55, 20, 2, 7, { rot: 1 });
  [20.5, 24.5].forEach((y) => { E.glow(47.6, y, 1.3, '#ffcf8a'); E.glow(64.4, y, 1.3, '#ffcf8a'); });
  E.put('figueira', 64, 23); E.fill(47, 17, 1, 1, PLANT); E.fill(64, 17, 1, 1, PLANT); E.fill(47, 28, 1, 1, PLANT);
  // fundo: mesa de som no meio e cafezinho no canto
  E.put('balc_cafe3', 62, 28, 2); E.fill(64, 28, 1, 1, COOLER); E.put('bistro2', 50, 28);
  // Corredor de baixo
  E.put('mbench_F', 5, 30, 2, 1, SOFA); E.put('pl5', 8, 30); E.put('coat_F', 3, 30); E.put('ccart_F', 10, 30); E.put('mbench_F', 57, 30, 2, 1, SOFA); E.put('planter', 48, 30, 2);
  // Café
  E.put('lixeira2', 1, 34); E.put('geladeira2', 12, 34); E.put('figueira', 13, 34); E.put('estante_plantas', 14, 34); E.put('barcart', 1, 42);
  E.clear(2, 34, 8, 1); E.put('balc_cafe3', 2, 34, 2); E.put('balc_micro2', 4, 34, 2); E.put('balc_pia2', 6, 34, 2); E.put('prat_lanches2', 8, 34, 2);
  E.put('bar_balcao', 2, 36, 8, 1, COUNTER, { w: 8 });
  [3, 5, 7].forEach((x) => E.fill(x, 37, 1, 1, CHAIR));
  // mesas do café com cara de uso: xícara (com vapor) e, em algumas, um copo para viagem ou biscoitos, no meio do tampo
  [[13, 37], [17, 37], [4, 40], [8, 40], [13, 40], [17, 40], [4, 42], [8, 42], [13, 42], [17, 42]].forEach(([x, y], i) => { E.prop('mug', x + 0.4, y + 0.3, 0.22, 0.3); if (i % 3 === 0) E.prop('copo_viagem', x + 0.62, y + 0.31, 0.16, 0.3); else if (i % 3 === 1) E.prop('cookies', x + 0.6, y + 0.38, 0.26, 0.3); });
  E.wall('armario_sup', 3, 33, { x: 4 }); E.wall('armario_sup', 7, 33, { x: 7.6 }); E.wall('q_cafe', 15, 33, { x: 15.5 });
  // Lounge em cantos de conversa (nada de fileira de sala de espera): lareira com duas poltronas, TV com sofá de frente,
  // ilha central com dois sofás frente a frente, canto de leitura, e o sofá em L com a poltrona pendente
  E.clear(22, 34, 21, 9); { const vira = (m.cena.vira = m.cena.vira || {}), sof = (x, y, n, d) => { E.fill(x, y, n, 1, SOFA); for (let i = 0; i < n; i++) vira[(x + i) + ',' + y] = d; };
    E.put('pl7', 22, 34); E.put('juke', 29, 34); E.put('guitar', 31, 34); E.put('tv_F', 37, 34, 2); E.put('vitrola', 40, 34); E.put('figueira', 42, 34);
    if (!NATAL) { E.put('shelf_F', 24, 34); E.put('shelf_F', 25, 34); }
    E.floor('rcoral', 22.6, 36.5, 4.8, 2.2, { nine: 1 }); sof(23, 37, 1, 'right'); E.put('mesa_centro', 24, 37, 2, 1, TABLE, { w: 1.3 }); sof(26, 37, 1, 'left');
    E.floor('rteal', 35.4, 35.6, 5.2, 2.3, { nine: 1 }); sof(36, 37, 4, 'up'); E.fill(35, 36, 1, 1, PUFF); E.fill(40, 36, 1, 1, PUFF);
    E.floor('rteal', 27.5, 37.6, 7, 3.3, { nine: 1 }); sof(29, 38, 4, 'down'); sof(28, 39, 1, 'right'); E.put('mesa_centro', 30, 39, 2, 1, TABLE); sof(33, 39, 1, 'left'); sof(29, 40, 4, 'up');
    sofaL(23, 41); E.put('egg', 26, 42, 1, 1, CHAIR, { nofg: 1 }); E.put('estante_plantas', 22, 42);
    E.put('shelf_F', 41, 42); E.put('shelf_F', 42, 42); sof(38, 41, 1, 'down'); E.put('lamp_F', 39, 41); sof(40, 41, 1, 'down'); E.put('pl9', 36, 42);
    E.fill(22, 39, 1, 1, LAMP); E.fill(42, 38, 1, 1, LAMP); E.glow(39.5, 40.6, 1.3, '#ffd9a0');
    E.wall('mount', 28, 33); E.wall('neon', 34, 33); }
  // Escritório de baixo
  E.put('server', 53, 34); E.put('shelf_F', 54, 34); E.put('bins', 45, 42, 2); E.put('cart', 53, 42);
  E.floor('rcoral', 47, 38, 4, 2, { nine: 1 }); E.wall('clock', 52, 33); E.wall('trophy', 54, 33);
  // Banheiros: pia com espelho e luminária, cabide com toalhas, tapete redondo, flores, plantas e duas cabines com vaso (dá para sentar)
  [[56, 59, 'espelho_corda', 'estante_plantas'], [61, 64, 'mirror', 'figueira']].forEach(([x0, x1, espelho, verde]) => {
    E.put('cabideiro', x0 + 1, 34); E.put('sinkc_F', x0 + 2, 34, 2); E.wall(espelho, x0 + 2, 33, { x: x0 + 3 }); E.wall('luminaria_par', x0 + 1, 33, { x: x0 + 1.75 });
    E.floor('tapR_azul', x0 + 0.75, 36.7, 2.5, 2.46); E.put('mesa_flores', x1, 36); E.put(verde, x0, 39); E.put('pl3', x1, 39);
    E.put('toilet_F', x0 + 1, 42, 1, 1, CHAIR, { nofg: 1, dy: 0.1 }); E.put('toilet_F', x1, 42, 1, 1, CHAIR, { nofg: 1, dy: 0.1 });
    E.put('lixeira2', x0, 42); E.glow(x0 + 3, 34.2, 1.5, '#fff3d6');
  });
  if (NATAL) {
    // jardim: presentes na árvore grande, boneco de neve, rena com trenó e bengalas doces
    [[28.25, 28.97, 'gifts', 1.0], [30.8, 28.98, 'gifts', 0.9], [29.55, 29.06, 'gift1', 0.5]].forEach(([x, b, k, w]) => E.prop(k, x, b, w));
    E.put('snowman', 26, 27); E.put('npole', 24, 27); E.put('reindeer', 32, 27); E.put('sleigh', 33, 27, 2); E.put('cane', 20, 26); E.put('cane', 38, 26);
    // uma árvore pequena com presente em cada sala, brancas no palco e no lounge
    [[12, 1], [28, 1], [41, 1], [64, 10], [11, 21], [1, 26], [16, 34], [51, 34]].forEach(([x, y]) => { E.arvore(x, y); E.prop('gift1', x + 0.92, y + 0.97, 0.34); });
    [[50, 18], [61, 18], [33, 34]].forEach(([x, y]) => E.put('xtree_w', x, y, 1, 1, CABINET, { xmas: 1 }));
    E.clear(55, 10, 2, 1); E.put('xtree', 55, 10, 1, 1, CABINET, { xmas: 1, w: 1.45, x: 55.9 }); E.prop('gifts', 55.0, 10.97, 0.7); E.prop('gift1', 56.75, 10.98, 0.36);
    [6, 9, 22, 25, 38, 41, 51, 54, 60, 63].forEach((x) => E.put('poinsettia', x, 10));
    // recepção com quebra-nozes e presépio; lareira com a poltrona do Papai Noel no lounge; chocolate quente no café
    E.put('nutcracker', 24, 17); E.put('nutcracker', 34, 17);
    E.floor('xr_white', 24.08, 34.95, 1.66, 1.6, {}); E.put('fireplace', 24, 34, 2); E.put('santachair', 26, 34, 1, 1, SOFA); E.glow(25, 34.55, 1.5);
    E.put('choco', 19, 38); E.wall('advent', 13, 33);
    m.cena.snow = { x: 20, y: 26, w: 19, h: 3 };
  }
  if (ANO) {
    // Ano Novo: balões no jardim e nas salas (três arranjos, para não repetir), mesa do brinde na recepção e fogos discretos na praça
    const bal = (k, x, y, w) => E.put('an_baloes_' + k, x, y, 1, 1, CABINET, { w: w || 1.12, dy: 0.05 });
    E.put('n_fogos', 24, 28, 1, 1, CABINET, { dy: 0.04, w: 1.25 }); E.put('n_presentes', 34, 28, 1, 1, CABINET, { dy: 0.04, w: 1.4 });
    bal('c', 24, 17); bal('c', 34, 17);
    [[12, 1, 'a'], [28, 1, 'b'], [41, 1, 'c'], [64, 10, 'a'], [11, 21, 'b'], [1, 26, 'c'], [16, 34, 'b'], [51, 34, 'a'], [50, 18, 'a'], [61, 18, 'b'], [33, 34, 'c']].forEach(([x, y, k]) => bal(k, x, y));
    E.clear(55, 10, 2, 1); E.put('n_torre', 55, 10, 2, 1, CABINET, { w: 1.7 });
    m.cena.fogos = [[29.5, 22.6]]; m.cena.papel = { x: 23, y: 26, w: 13, h: 3 };
    E.glow(29.5, 27.0, 3.6, '#ffd98a'); m.cena.varais = [[23.5, 35.5, 24.35, 2]];
  }
}
// Ano Novo nos outros mapas: o letreiro pequeno num canto livre (nos mapas abertos, lugar escolhido a dedo), balões e brinde
const ANO_LUGAR = { praia: [['an_2027', 27, 35, 7, 2, 7.1], ['n_fogos', 25, 35, 1, 1, 1.25], ['n_presentes', 35, 35, 1, 1, 1.4]], restaurante: [['n_torre', 10, 21, 2, 1, 1.7], ['an_baloes_a', 9, 21, 1, 1, 1.12], ['an_baloes_b', 12, 21, 1, 1, 1.12]], lanhouse: [['n_torre', 11, 18, 2, 1, 1.7], ['an_baloes_a', 19, 18, 1, 1, 1.12]], cobertura: [['an_2027', 21, 26, 7, 2, 7.1], ['n_ampulheta', 19, 26, 1, 1, 1.2], ['n_torre', 29, 26, 2, 1, 1.6]], parque: [['an_2027', 24, 33, 7, 2, 7.1], ['n_relogio', 22, 33, 1, 1, 0.95], ['n_presentes', 32, 33, 1, 1, 1.5]] };
function anoNovo(m) {
  const g = m.g, L = ANO_LUGAR[m.id];
  if (!L) { natalAuto(m, 1); return; }
  const E = editor(m, m.cena); L.forEach(([k, x, y, fw, fh, w]) => { for (let j = y - fh + 1; j <= y; j++) for (let i = x; i < x + fw; i++) if ((g[j] || [])[i] !== FLOOR) return; E.put(k, x, y, fw, fh, CABINET, { w, dy: 0.05, xmas: k === 'an_2027' ? 1 : undefined }); });
  if (m.id === 'cobertura') m.cena.fogos = [[10, 5], [24, 4], [38, 5]]; if (m.id === 'parque') { m.cena.fogos = [[14, 6], [40, 6]]; E.glow(27.5, 32, 3.6, '#ffd98a'); }
  if (m.id === 'praia') { m.cena.fogos = [[26, 8], [40, 6.5], [30.5, 29]]; E.glow(30.5, 34, 3.6, '#ffd98a'); }
}
// Nos outros mapas: uma árvore de Natal num canto livre, perto do meio
function natalAuto(m, ano) {
  const g = m.g, at = (x, y) => (g[y] || [])[x]; let best = null;
  for (let y = 1; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) {
    if (at(x, y) !== FLOOR || at(x, y - 1) !== WALL || at(x - 1, y) !== FLOOR || at(x + 1, y) !== FLOOR || at(x, y + 1) !== FLOOR || at(x - 1, y + 1) !== FLOOR || at(x + 1, y + 1) !== FLOOR) continue;
    let ok2 = true; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const v = at(x + i, y + j); if (v === MAT || v === CHAIR || v === SOFA) ok2 = false; }
    if (!ok2 || at(x - 1, y - 1) !== WALL || at(x + 1, y - 1) !== WALL) continue;
    const d = Math.abs(x - m.w / 2) + Math.abs(y - m.h / 2) * 0.5; if (!best || d < best[0]) best = [d, x, y];
  }
  if (best) { const c = m.cena, x = best[1], y = best[2]; g[y][x] = CABINET; c.skip.add(x + ',' + y); if (ano) { c.extra.push({ k: 'n_torre', x: x + 0.5, y, fh: 1, w: 1.35, dy: 0.05 }); return; } c.extra.push({ k: 'xtree', x: x + 0.5, y, fh: 1, xmas: 1, w: 1.5, dy: 0.04 }); c.extra.push({ k: 'gifts', x: x + 1.25, y, b: y + 0.98, prop: 1, w: 0.75 }); c.extra.push({ k: 'gift1', x: x - 0.2, y, b: y + 0.99, prop: 1, w: 0.4 }); }
}
function desks(m) {
  const g = m.g, c = m.cena; c.off = new Set(); c.fillr = new Set();
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (g[y][x] !== DESK || g[y][x - 1] === DESK || c.skip.has(x + ',' + y)) continue;
    let n = 1; while (g[y][x + n] === DESK && !c.skip.has((x + n) + ',' + y)) n++;
    for (let i = 1; i < n; i += 2) {
      c.off.add((x + i) + ',' + y); if (n % 2 === 0 && i === n - 1) c.fillr.add((x + i) + ',' + y);
      [y - 1, y + 1].forEach((j) => { if ((g[j] || [])[x + i] === CHAIR) g[j][x + i] = FLOOR; });
    }
  }
}
function faces(m) {
  const g = m.g, c = m.cena, at = (x, y) => (g[y] || [])[x], soft = (x, y) => { const v = at(x, y); return v === RUG || v === TABLE || v === PUFF; };
  c.face = {};
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (g[y][x] !== SOFA || c.face[x + ',' + y]) continue;
    if (c.skip.has(x + ',' + y)) { c.face[x + ',' + y] = (c.vira && c.vira[x + ',' + y]) || (c.dirs && c.dirs[x + ',' + y]) || 'down'; continue; }
    if (c.vira && c.vira[x + ',' + y]) { c.face[x + ',' + y] = c.vira[x + ',' + y]; continue; }   // direção escolhida à mão
    let n = 1; while (at(x + n, y) === SOFA && !c.skip.has((x + n) + ',' + y)) n++;
    let dn = 0, up = 0, lf = 0, rt = 0;
    for (let i = 0; i < n; i++) { if (soft(x + i, y + 1)) dn++; if (soft(x + i, y - 1)) up++; }
    if (soft(x - 1, y)) lf++; if (soft(x + n, y)) rt++;
    let d = null;
    if (n > 1) d = dn > up ? 'down' : up > dn ? 'up' : null;
    else d = rt && !lf ? 'right' : lf && !rt ? 'left' : dn > up ? 'down' : up > dn ? 'up' : null;
    if (!d) d = at(x, y - 1) === WALL ? 'down' : at(x, y + 1) === WALL ? 'up' : 'down';
    for (let i = 0; i < n; i++) c.face[(x + i) + ',' + y] = d;
  }
}
// Planta solta no meio do chão (sem parede nem móvel do lado) sai: ficava parecendo jogada
function arrumaPlantas(m) {
  const g = m.g, at = (x, y) => (g[y] || [])[x], firme = (v) => v === WALL || v === DESK || v === COUNTER || v === SOFA || (v >= SHELF && v <= LAMP) || v === VENDING;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (g[y][x] !== PLANT) continue; let n = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && firme(at(x + i, y + j))) n++;
    if (n <= 1) g[y][x] = FLOOR;
  }
}
/* ---------- chão desenhado aqui (16 pontos por quadradinho, por cima do desenho de base) ---------- */
const hs = (x, y, k) => (Math.imul(x + 17 * (k || 1), 73856093) ^ Math.imul(y + 31, 19349663) ^ Math.imul(k || 7, 83492791)) >>> 0;
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, f) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * f));
const luz = (a, f) => a.map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
function pintaChao(cv, m) {
  const c = cv.getContext('2d'), T = Math.round(cv.width / m.w), W = cv.width, H = cv.height;
  const im = c.getImageData(0, 0, W, H), d = im.data, fora = !!m.cena.fora, g = m.g;
  const put = (x, y, col) => { const i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
  const parede = (tx, ty) => { const v = (g[ty] || [])[tx]; return v === WALL || (v >= WINDOW && v <= PICTURE); };
  const mar = m.cena.chao.find((r) => r.k === 'mar'), praia = mar ? mar.y + mar.h : -1;
  for (const r of m.cena.chao) {
    const base = r.cor ? hexRgb(r.cor) : null;
    for (let py = r.y * T; py < (r.y + r.h) * T; py++) for (let px = r.x * T; px < (r.x + r.w) * T; px++) {
      const tx = Math.floor(px / T), ty = Math.floor(py / T); if (!fora && parede(tx, ty)) continue;
      const n = hs(px, py, 3) % 100, lx = px % T, ly = py % T;
      let col;
      if (r.k === 'areia') {
        const v = 1 + ((hs(px >> 3, py >> 3, 9) % 7) - 3) * 0.008;
        col = n < 7 ? [247, 228, 186] : n < 14 ? [224, 193, 136] : n === 99 && hs(px, py, 5) % 9 === 0 ? [244, 196, 186] : [236, 211, 157];
        col = luz(col, v);
        if (praia >= 0 && py >= praia * T && py < praia * T + T * 1.1) col = mix(luz(col, 0.84), col, (py - praia * T) / (T * 1.1));   // areia molhada
      } else if (r.k === 'mar') {
        const fundo = (r.y + r.h) * T - py, f = Math.min(1, fundo / (T * 4.5));
        col = mix([104, 206, 224], [34, 116, 182], f);
        const onda = (py % 7 === 0) && ((px + Math.floor(py / 7) * 11) % 29 < 7);
        if (onda) col = mix(col, [190, 238, 246], 0.6 - f * 0.3);
        if (n < 2) col = luz(col, 1.08);
        const esp = 2 + (hs(px >> 2, 0, 4) % 3);
        if (fundo <= esp) col = [244, 250, 250]; else if (fundo <= esp + 2) col = mix(col, [220, 244, 248], 0.55);
      } else if (r.k === 'cidade') {                        // céu da noite com prédios acesos ao fundo (vista da cobertura)
        const H0 = r.h * T, yy = py - r.y * T, xx = px - r.x * T, f = yy / H0;
        col = mix([20, 22, 58], [96, 62, 118], Math.min(1, Math.floor(f * 9) / 9)); if (hs(xx >> 1, yy >> 1, 21) % 230 === 0 && f < 0.6) col = [236, 232, 255];
        const lx0 = xx - (r.w * T - 5 * T), ly0 = yy - 1.3 * T, dl = lx0 * lx0 + ly0 * ly0, R0 = T * 0.62; if (dl < R0 * R0) col = [250, 240, 205]; else if (dl < R0 * R0 * 1.9) col = mix(col, [250, 240, 205], 0.16);
        for (let pl = 0; pl < 2; pl++) {
          const L0 = T * (pl ? 1.6 : 1.15), n0 = Math.floor((xx + pl * T * 0.7) / L0), dx = (xx + pl * T * 0.7) - n0 * L0, alt = H0 * (pl ? 0.2 + (hs(n0, 5, 31) % 100) / 260 : 0.42 + (hs(n0, 9, 32) % 100) / 300), topo = H0 - alt;
          if (yy < topo) { if (hs(n0, 2, 33) % 4 === 0 && Math.abs(dx - L0 / 2) < 1 && yy > topo - T * 0.4) col = pl ? [22, 22, 48] : [40, 36, 78]; continue; }
          col = pl ? [26, 26, 54] : [46, 42, 86]; if (dx < 1.5) col = luz(col, 0.7); if (yy < topo + 2) col = luz(col, 1.35);
          const q = pl ? 6 : 5, jx = Math.floor(dx / q), jy = Math.floor((yy - topo) / (q + 2)), ax = Math.floor(dx) % q, ay = Math.floor(yy - topo) % (q + 2);
          if (ax > 1 && ax < 4 + pl && ay > 2 && ay < 6 + pl && dx > 3 && dx < L0 - 3) { const v = hs(n0 * 7 + jx, jy, 34 + pl) % 10; col = v < 4 ? [255, 214, 128] : v === 4 ? [128, 222, 240] : luz(col, 0.78); }
        }
      } else if (r.k === 'deck') {
        const tab = Math.floor(py / 4), off = (hs(tab, 0, 6) % 24), jun = (px + off) % 24;
        const tons = [[184, 136, 86], [172, 124, 76], [194, 146, 94]];
        col = tons[hs(Math.floor((px + off) / 24), tab, 2) % 3];
        if (py % 4 === 3) col = [116, 78, 46]; else if (jun === 0) col = [128, 88, 52]; else if (py % 4 === 0) col = luz(col, 1.08);
        if (jun === 3 && py % 4 === 1) col = [96, 70, 50];
        if (n < 6 && py % 4 !== 3) col = luz(col, 0.94);
      } else if (r.k === 'parquet') {
        const tab = Math.floor(py / 5), off = hs(tab, 1, 6) % 40, jun = (px + off) % 40;
        const tons = [[168, 104, 62], [178, 112, 68], [160, 98, 58]];
        col = tons[hs(Math.floor((px + off) / 40), tab, 2) % 3];
        if (py % 5 === 4) col = [122, 72, 42]; else if (jun === 0) col = [132, 80, 48]; else if (py % 5 === 0) col = luz(col, 1.05);
        if (n < 4 && py % 5 !== 4) col = luz(col, 0.95);
      } else if (r.k === 'xadrez') {
        const q = ((px >> 3) + (py >> 3)) % 2 === 0;
        col = q ? [236, 230, 214] : [52, 50, 60];
        if (px % 8 === 0 || py % 8 === 0) col = q ? [214, 206, 188] : [40, 38, 46];
        else if (n < 4) col = luz(col, q ? 0.97 : 1.15);
      } else if (r.k === 'carpete') {
        col = base || [38, 40, 58];
        if (n < 12) col = luz(col, 0.9); else if (n < 16) col = luz(col, 1.08);
        else if (n === 99 && r.neon) { const q = hs(px, py, 8) % 12; if (q === 0) col = [255, 92, 186]; else if (q === 1) col = [70, 220, 255]; else if (q === 2) col = [255, 214, 90]; }
        if ((lx === 0 || ly === 0) && r.grade) col = luz(col, 0.9);
      } else if (r.k === 'madeira') {                       // tábuas compridas, na cor pedida (carvalho claro por padrão)
        const b0 = base || [214, 178, 128], tab = Math.floor(py / 4), off = hs(tab, 3, 6) % 48, jun = (px + off) % 48;
        col = luz(b0, [1, 0.95, 1.04, 0.98][hs(Math.floor((px + off) / 48), tab, 2) % 4]);
        if (py % 4 === 3) col = luz(b0, 0.78); else if (jun === 0) col = luz(b0, 0.82); else if (py % 4 === 0) col = luz(col, 1.04);
        if (n < 5 && py % 4 !== 3) col = luz(col, 0.96); else if (n === 98) col = luz(col, 0.88);
      } else if (r.k === 'espinha') {                       // espinha de peixe: tacos em diagonal alternada
        const b0 = base || [176, 122, 76], u = px + py, v = px - py, bloco = Math.floor(px / 4) + Math.floor(py / 4), lado = bloco % 2 === 0;
        const k1 = lado ? Math.floor(u / 3) : Math.floor((v + 4096) / 3), lim = lado ? u % 3 === 0 : (v + 4096) % 3 === 0;
        col = luz(b0, [1, 0.94, 1.05][hs(k1, bloco >> 1, 4) % 3]);
        if (lim) col = luz(b0, 0.8); else if (n < 4) col = luz(col, 0.95);
      } else if (r.k === 'cimento') {                       // cimento queimado: manchas suaves e juntas largas
        const b0 = base || [190, 192, 196], mancha = ((hs(px >> 3, py >> 3, 12) % 9) - 4) * 0.012 + ((hs(px >> 1, py >> 1, 13) % 5) - 2) * 0.006;
        col = luz(b0, 1 + mancha);
        if ((px % 64 === 0) || (py % 64 === 0)) col = luz(b0, 0.86);
        if (n === 97) col = luz(col, 1.06);
      } else if (r.k === 'marmore') {                       // granilite/mármore claro com pedrinhas coloridas
        const b0 = base || [234, 228, 216];
        col = luz(b0, 1 + ((hs(px >> 2, py >> 2, 14) % 5) - 2) * 0.008);
        const q = hs(px, py, 15) % 100;
        if (q < 3) col = [184, 168, 150]; else if (q === 3) col = [150, 160, 170]; else if (q === 4) col = [205, 160, 140];
        if ((px % 48 === 0) || (py % 48 === 0)) col = luz(b0, 0.93);
      } else if (r.k === 'ladrilho') {                      // ladrilho quadrado com rejunte (tamanho em pontos: r.q)
        const b0 = base || [214, 120, 84], Q = r.q || 8, cel = hs(Math.floor(px / Q), Math.floor(py / Q), 16) % 3;
        col = luz(b0, [1, 0.96, 1.04][cel]);
        if (px % Q === 0 || py % Q === 0) col = r.rejunte ? hexRgb(r.rejunte) : luz(b0, 0.8);
        else if (n < 5) col = luz(col, 0.97);
      } else continue;
      put(px, py, col);
    }
  }
  c.putImageData(im, 0, 0);
}
// o mar mexe: a própria textura da água desliza em duas camadas (os reflexos ondulam), a espuma vai e vem
// na areia, brilhos piscam e o barquinho e as boias balançam
function mexeMar(c, m, t, x0, y0, x1, y1) {
  const r = m.cena.mar, R = AT && AT[r.tx || 'tx_mar'];
  if (R && img) {
    const s = R[2] / D, fim = r.y + r.h + 0.1;
    // a câmera mostra um pouco além da borda de cima (e de baixo): ali continua o mar (e a areia), em vez de faixa preta
    const fora = (k, ya, yb) => { const Q = AT[k]; if (!Q || yb < y0 - 1 || ya > y1 + 1) return; const q = Q[2] / D; c.save(); c.beginPath(); c.rect(x0 - 1, ya, x1 - x0 + 3, yb - ya); c.clip(); for (let y = ya - (((ya % q) + q) % q); y < yb; y += q) for (let x = Math.floor((x0 - 1) / q) * q; x < x1 + 1; x += q) c.drawImage(img, Q[0], Q[1], Q[2], Q[3], x, y, q + 0.02, q + 0.02); c.restore(); };
    fora(r.tx || 'tx_mar', r.y - 4, r.y); if (r.baixo) fora(r.baixo, m.h, m.h + 4);
    const camada = (dx, dy, alfa) => {
      // faixas com transparência caindo perto da beira, para não aparecer emenda com a espuma parada
      [[r.y - 4, fim - 0.8, 1], [fim - 0.8, fim - 0.35, 0.55], [fim - 0.35, fim, 0.25]].forEach(([ya, yb, f]) => {
        if (yb < y0 - 1 || ya > y1 + 1) return;
        c.save(); c.beginPath(); c.rect(Math.max(r.x, x0 - 1), ya, Math.min(r.w, x1 - x0 + 3), yb - ya); if (r.furo) { const [fx, fy0, fw, fh0] = r.furo, fy = Math.max(fy0, ya), fb = Math.min(fy0 + fh0, yb); if (fb > fy) { c.moveTo(fx, fy); c.lineTo(fx, fb); c.lineTo(fx + fw, fb); c.lineTo(fx + fw, fy); c.closePath(); } } c.clip('evenodd'); c.globalAlpha = alfa * f;
        const ox = ((dx % s) + s) % s - s, oy = ((dy % s) + s) % s - s;
        for (let y = r.y + oy; y < yb; y += s) { if (y + s < ya) continue; for (let x = r.x + ox; x < r.x + r.w; x += s) { if (x + s < x0 - 1 || x > x1 + 1) continue; c.drawImage(img, R[0], R[1], R[2], R[3], x, y, s + 0.02, s + 0.02); } }
        c.restore();
      });
    };
    camada(t * 0.00011, t * 0.00004, 0.55);
    camada(-t * 0.00007, t * 0.00009 + 1.7, 0.3);
  }
  for (let ty = Math.max(r.y, y0); ty < Math.min(r.y + r.h, y1 + 1); ty++) for (let tx = Math.max(r.x, x0); tx < Math.min(r.x + r.w, x1 + 1); tx++) {
    const sd = hs(tx, ty, 11), k = Math.floor(t / 700 + (sd % 97) / 97 * 5);
    if ((k + sd) % 7 !== 0) continue;
    if (r.furo && tx >= r.furo[0] - 0.5 && tx < r.furo[0] + r.furo[2] && ty >= r.furo[1] - 0.5) continue;
    const a = 0.5 + 0.4 * Math.sin((t / 700 + (sd % 97) / 97 * 5) % 1 * Math.PI);
    c.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; const px = tx + (sd % 10) / 16, py = ty + ((sd >> 5) % 12) / 16;
    c.fillRect(px, py, 3 / 16, 1 / 32); c.fillRect(px + 1 / 16, py - 1 / 32, 1 / 16, 3 / 32);
  }
  // espuma que sobe na areia e volta (onda lenta + ondinha curta)
  const yb = r.praia || (r.y + r.h + 2), sobe = Math.sin(t / 2600);
  if (yb > y0 - 2 && yb < y1 + 2) {
    for (const [dy, al, gr] of [[0, 0.5, 0.11], [0.16, 0.22, 0.06]]) {
      c.beginPath(); const xa = Math.max(r.x, x0 - 1), xb = Math.min(r.x + r.w, x1 + 2);
      for (let x = xa; x <= xb; x += 0.25) c.lineTo(x, yb + dy + 0.22 * sobe + 0.06 * Math.sin(x * 1.7 + t / 900) + 0.03 * Math.sin(x * 4.1 - t / 600));
      for (let x = xb; x >= xa; x -= 0.25) c.lineTo(x, yb + dy + gr + 0.22 * sobe + 0.06 * Math.sin(x * 1.7 + t / 900) + 0.03 * Math.sin(x * 4.1 - t / 600));
      c.closePath(); c.save(); if (r.furo) { c.beginPath(); c.rect(xa - 1, yb - 1, xb - xa + 2, 2); c.rect(r.furo[0] + r.furo[2], yb - 1, -r.furo[2], 2); c.clip('evenodd'); c.beginPath(); for (let x = xa; x <= xb; x += 0.25) c.lineTo(x, yb + dy + 0.22 * sobe + 0.06 * Math.sin(x * 1.7 + t / 900) + 0.03 * Math.sin(x * 4.1 - t / 600)); for (let x = xb; x >= xa; x -= 0.25) c.lineTo(x, yb + dy + gr + 0.22 * sobe + 0.06 * Math.sin(x * 1.7 + t / 900) + 0.03 * Math.sin(x * 4.1 - t / 600)); c.closePath(); }
      c.fillStyle = 'rgba(255,255,255,' + (al * (0.75 + 0.25 * sobe)).toFixed(2) + ')'; c.fill(); c.restore();
    }
  }
  // o que boia
  (r.boia || []).forEach((o, i) => {
    const q = rect(o); if (!q || q.l > x1 + 1 || q.l + q.w < x0 - 1) return;
    const bob = 0.05 * Math.sin(t / 900 + i * 1.9), ang = 0.035 * Math.sin(t / 1300 + i);
    c.save(); c.translate(o.x, q.t + q.h); c.rotate(ang); c.translate(0, bob);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(0, -0.04, q.w * 0.55, 0.07, 0, 0, 7); c.fill();
    c.drawImage(IM(q.r), q.r[0], q.r[1], q.r[2], q.r[3], -q.w / 2, -q.h, q.w, q.h); c.restore();
  });
}

/* ---------- mapas novos ---------- */
const NOVOS = {
  praia(m) {
    const E = editor(m), c = m.cena; c.fora = 1;
    // chão: areia, mar (10 linhas), a beira (espuma + areia molhada) e o calçadão de tábuas embaixo
    E.chao('tx', 0, 0, 66, 44, { tx: 'tx_areia' }); E.chao('tx', 0, 0, 66, 10, { tx: 'tx_mar' }); E.chao('tx', 0, 8.75, 66, 4, { tx: 'tx_beira', linha: 1 });
    E.chao('tx', 0, 39, 66, 5, { tx: 'tx_deck' });
    E.bloq(1, 1, 64, 10);
    // píer de madeira entrando no mar (dá para andar até a ponta)
    E.chao('tx', 31, 2, 3, 9.6, { tx: 'tx_deck', s: 3 });
    for (let y = 2; y <= 10; y++) for (let x = 31; x <= 33; x++) { m.g[y][x] = FLOOR; c.skip.delete(x + ',' + y); }
    E.put('wbench_F', 31, 2, 2, 1, SOFA, { x: 32.5 }); E.put('post', 31, 6, 1, 1, CABINET, { x: 31.2 }); E.put('post', 33, 6, 1, 1, CABINET, { x: 33.8 }); E.glow(31.2, 5, 1.4); E.glow(33.8, 5, 1.4);
    c.mar = { x: 0, y: 0, w: 66, h: 9, praia: 11.05, tx: 'tx_mar', baixo: 'tx_areia', furo: [30.9, 1.9, 3.2, 9.3],
      boia: [{ k: 'barco', x: 24.5, b: 6.6, w: 1.3 }, { k: 'barco', x: 46.5, b: 4.6, w: 1.3 }, { k: 'boia', x: 14.5, b: 5.2, w: 0.5 }, { k: 'boia', x: 53.5, b: 3.2, w: 0.45 }, { k: 'boia', x: 39.5, b: 7.8, w: 0.45 }] };
    // pedras no mar e nas pontas da praia
    E.prop('pedra_c', 1.6, 10.9, 1.9); E.prop('pedra_a', 0.8, 9.8, 1.0); E.prop('pedra_c', 64.4, 10.85, 1.8); E.prop('pedra_a', 65.2, 9.6, 0.9);
    E.prop('pedra_c', 9.5, 4.2, 1.6); E.prop('pedra_a', 10.6, 4.6, 0.8); E.prop('pedra_c', 58.5, 6.6, 1.5);
    for (let y = 12; y < 39; y += 3) { const k = (y / 3) % 2 ? 'pedra_a' : 'bush'; E.prop(k, 0.5, y + 1, k === 'bush' ? 1.1 : 0.85); E.prop((y / 3) % 2 ? 'bush' : 'pedra_a', 65.5, y + 2, (y / 3) % 2 ? 1.1 : 0.85); }
    E.put('pedra_a', 1, 11); E.put('pedra_c', 63, 11, 2);
    // coqueiros espalhados
    const cq = { sombra: 0.4 };
    [[2, 15, 'coqueiro'], [2, 27, 'coqueiro2'], [63, 15, 'coqueiro2'], [63, 23, 'coqueiro'], [9, 27, 'coqueiro'], [30, 31, 'coqueiro2'], [42, 34, 'coqueiro'], [59, 34, 'coqueiro2'],
     [22, 36, 'coqueiro'], [36, 36, 'coqueiro2'], [50, 15, 'coqueiro'], [57, 19, 'coqueiro2'], [25, 25, 'coqueiro'], [6, 35, 'coqueiro2'], [62, 30, 'coqueiro']].forEach(([x, y, k]) => E.put(k, x, y, 1, 1, CABINET, cq));
    // rede entre dois coqueiros
    E.put('coqueiro2', 12, 33, 1, 1, CABINET, cq); E.put('coqueiro', 16, 33, 1, 1, CABINET, cq); E.put('rede', 13, 33, 3, 1, CHAIR, { nofg: 1 });
    // pranchas, castelos e bolas
    E.put('prancha_a', 11, 12); E.put('prancha_b', 12, 12, 1, 1, CABINET, { x: 12.3 }); E.put('prancha_a', 13, 12, 1, 1, CABINET, { x: 13.4 });
    E.put('castelo', 22, 12); E.put('castelo', 44, 13); E.prop('bola', 33.4, 26.1, 0.5); E.prop('bola', 41.5, 22.0, 0.5);
    const toalha = (k, x, y) => { const w = 0.92, h = 1.17; E.floor(k, x + 0.04, y + 1 - h / 2, w, h); E.senta(x, y, 1, 2); c.dirs = c.dirs || {}; c.dirs[x + ',' + y] = c.dirs[x + ',' + (y + 1)] = 'down'; };
    const espre = (k, x, y) => { E.put(k, x, y, 1, 2, CHAIR, { nofg: 1 }); m.g[y - 1][x] = FLOOR; };
    // guarda-sol azul
    E.put('gsol_b', 18, 15, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 });
    espre('espre_a', 17, 16); espre('espre_a', 19, 16); toalha('toalha_a', 20, 15); E.put('isopor', 21, 17);
    // guarda-sol vermelho
    E.put('gsol_r', 27, 15, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 });
    espre('espre_b', 26, 16); espre('espre_b', 28, 16); toalha('toalha_c', 29, 15); E.prop('bola', 25.4, 18.05, 0.5);
    // mais um guarda-sol solto, com toalhas
    E.put('gsol_b', 39, 15, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 }); toalha('toalha_c', 38, 15); toalha('toalha_a', 40, 15);
    // quiosque (as banquetas já vêm no desenho)
    E.put('quiosque', 5, 20, 4, 3, COUNTER); E.senta(5, 20, 4, 1); E.put('isopor', 4, 21, 1, 1, CABINET, { x: 3.9 }); E.put('placa_mad', 10, 21);
    // vôlei: quadra riscada na areia e a rede no meio
    c.linhas = [[37, 20, 10, 7], [37, 23.5, 10, 0]];
    E.put('rede_volei', 37, 23, 10, 1, FLOOR, { dy: -0.4 });
    // fogueira com troncos em volta (quem senta olha para o fogo)
    E.put('fogueira', 54, 26, 1, 1, TABLE, { nofg: 1 }); E.glow(54.5, 26.3, 2.6, 'fogo');
    E.put('tronco', 54, 25, 1, 1, CHAIR, { nofg: 1 }); E.put('tronco', 54, 27, 1, 1, CHAIR, { nofg: 1 });
    E.put('tronco_v', 53, 26, 1, 1, CHAIR, { nofg: 1 }); E.put('tronco_v', 55, 26, 1, 1, CHAIR, { nofg: 1 });
    // bar de coco: o segundo quiosque, com guarda-sol do lado
    E.put('quiosque', 48, 34, 4, 3, COUNTER); E.senta(48, 34, 4, 1); E.put('isopor', 46, 35);
    E.put('gsol_r', 53, 33, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 }); toalha('toalha_a', 52, 33); toalha('toalha_c', 54, 33);
    // mais gente pode se espalhar: guarda-sóis soltos, pranchas e castelos pelo meio da areia
    E.put('gsol_r', 18, 25, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 }); toalha('toalha_a', 17, 25); toalha('toalha_c', 19, 25);
    E.put('gsol_b', 35, 31, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 }); espre('espre_a', 34, 32); espre('espre_b', 36, 32);
    E.put('gsol_b', 58, 26, 1, 1, FLOOR, { dy: 0.02, w: 2.5, sombra: 0.6 }); toalha('toalha_c', 59, 26);
    E.put('prancha_b', 55, 12); E.put('prancha_a', 56, 12, 1, 1, CABINET, { x: 56.3 }); E.put('castelo', 12, 25); E.put('castelo', 47, 27); E.put('isopor', 20, 27); E.prop('bola', 29.5, 35.1, 0.5);
    // calçadão: bancos, postes, vasos e a cerca viva no fim
    [8, 20, 44, 56].forEach((x) => E.put('wbench_F', x, 40, 2, 1, SOFA));
    [14, 26, 38, 50].forEach((x) => { E.put('post', x, 40); E.glow(x + 0.5, 38.9, 1.6); });
    [2, 31, 35, 63].forEach((x) => E.put('palm_vaso', x, 40)); E.put('placa_mad', 33, 38);
    for (let x = 0; x < 66; x += 2) E.prop('cerca_viva', x + 1, 44.02, 2.05);
  },
  // Cobertura: festa no alto do prédio, com a cidade acesa atrás. Pista e DJ no meio, piscina à esquerda, bar à direita.
  cobertura(m) {
    const E = editor(m), c = m.cena; c.fora = 1; c.semNatal = 1; const d = (x, y, o) => { c.dirs = c.dirs || {}; c.dirs[x + ',' + y] = o; };
    E.chao('cidade', 0, 0, 50, 6); E.chao('ladrilho', 0, 6, 50, 26, { cor: '#6d7391', q: 16, rejunte: '#5b617d' });
    E.bloq(1, 1, 48, 5); for (let x = 0; x < 50; x += 2) { E.prop('cerca_viva', x + 1, 6.75, 2.05); E.prop('cerca_viva', x + 1, 32.02, 2.05); } E.bloq(1, 6, 48, 1);
    for (let y = 6.2; y < 31; y += 0.5) { E.prop('cerca_viva', 0.4, y + 1, 1.1); E.prop('cerca_viva', 49.6, y + 1, 1.1); }
    // piscina com borda clara e espreguiçadeiras
    E.chao('deck', 1, 7, 16, 11); E.chao('marmore', 3.6, 8.6, 9.8, 5.3, { cor: '#eef0ee' }); E.chao('tx', 4, 9, 9, 4.5, { tx: 'tx_mar' }); E.bloq(4, 9, 9, 5); E.prop('boia', 6.4, 11.2, 0.62); E.prop('bola', 10.4, 12.3, 0.46); E.prop('boia', 11.6, 10.6, 0.5);
    [3, 7, 11].forEach((x, i) => { E.put(i % 2 ? 'espre_b' : 'espre_a', x, 17, 1, 2, CHAIR, { nofg: 1 }); m.g[16][x] = FLOOR; }); E.put(  'gsol_b', 5, 16, 1, 1, FLOOR, { dy: 0.02, w: 2.3, sombra: 0.6 }); E.put('gsol_r', 9, 16, 1, 1, FLOOR, { dy: 0.02, w: 2.3, sombra: 0.6 });
    [1, 15].forEach((x) => E.put('palm_vaso', x, 8)); E.put('n_espada', 1, 17); E.put('n_espada', 15, 17);
    // DJ e pista de dança
    E.floor('an_piso', 19, 10, 12, 7, { pista: 1 }); E.put('n_dj', 23, 9, 4, 1, CABINET, { w: 3.7 }); E.put('caixa_som', 21, 9); E.put('caixa_som', 28, 9); E.put('n_espada', 20, 8); E.put('telao_tripe_F', 29, 9, 2, 1, CABINET, { w: 3.1, x: 30.4 });
    E.glow(25, 9, 3.4, '#ffd98a'); E.glow(21, 13.4, 2.4, '#ff5fd2'); E.glow(29, 13.4, 2.4, '#59e0ff');
    // bar
    E.chao('madeira', 33, 7, 16, 9, { cor: '#8a5a3c' }); E.put('bar_balcao', 36, 11, 8, 1, COUNTER, { w: 8 }); E.put('adega', 36, 8); E.put('geladeira_r', 37, 8); E.put('balc_cafe', 39, 8, 2); E.put('adega', 42, 8); E.put('prat_lanche', 43, 8, 2);
    [37, 39, 41, 43].forEach((x) => { E.put('bstool', x, 12, 1, 1, CHAIR); d(x, 12, 'up'); }); E.put('n_mesa_alta', 46, 13, 1, 1, TABLE, { w: 0.95 }); E.put('n_mesa_alta', 34, 14, 1, 1, TABLE, { w: 0.95 }); E.put('n_carrinho', 47, 9, 1, 1, CABINET, { w: 1.7, x: 47.4 }); E.glow(40, 10.4, 3.4, '#ffcf8a');
    [[45, 13, 'right'], [47, 13, 'left'], [33, 14, 'right'], [35, 14, 'left']].forEach(([x, y, o]) => { E.put('banq_F', x, y, 1, 1, CHAIR); d(x, y, o); });
    // lounges: dois cantos de sofá, cada um com a sua cor
    E.chao('madeira', 33, 18, 16, 12, { cor: '#a9825c' });
    E.floor('n_tap_navy', 35, 20.4, 5, 3.6); E.put('n_sofa3_F', 36, 20, 3, 1, SOFA); E.put('n_sofa3_B', 36, 24, 3, 1, SOFA); E.put('n_mesinha', 37, 22, 1, 1, TABLE, { w: 1.4 }); E.put('armch_R', 34, 22, 1, 1, CHAIR, { spr: 'armch_R~mostarda' }); E.put('armch_L', 40, 22, 1, 1, CHAIR, { spr: 'armch_L~mostarda' }); E.glow(37.5, 22, 2.8, '#ffd9a0');
    E.floor('n_tap_lilas', 43, 21.6, 4, 2.9); E.put('sofa_F', 44, 21, 2, 1, SOFA, { spr: 'sofa_F~rosa' }); E.put('n_mesinha', 44, 23, 2, 1, TABLE, { w: 1.4 }); E.put('puff', 43, 23, 1, 1, PUFF, { nofg: 1, spr: 'puff~rosa' }); E.put('puff', 46, 23, 1, 1, PUFF, { nofg: 1 }); E.glow(45, 22.4, 2.4, '#ffb3e6');
    E.put('n_luminaria', 34, 20); E.put('n_luminaria', 47, 21); E.put('plant_F', 41, 20); E.put('pl1', 48, 26); E.put('n_espada', 33, 26);
    // cantinho das fotos e show
    E.put('n_cabine', 44, 28, 2, 1, CABINET, { w: 2.2 }); E.put('n_arco', 37, 28, 3, 1, FLOOR, { w: 2.9, dy: 0.02, sombra: 0.4 }); E.glow(38.5, 27, 2.4, '#ffe2a8');
    E.chao('madeira', 1, 20, 16, 11, { cor: '#7a5a48' }); E.put('n_palco', 6, 23, 5, 2, CABINET, { w: 4.8 }); E.put('caixa_som', 4, 23); E.put('caixa_som', 12, 23); E.glow(8.5, 21.4, 3.4, '#ffd98a');
    [25, 27, 29].forEach((y) => [4, 5, 6, 10, 11, 12].forEach((x) => { E.put('n_dobravel', x, y, 1, 1, CHAIR, { spr: 'audB' }); d(x, y, 'up'); })); E.floor('runner', 7, 25, 3, 5, { rot: 1 });
    E.put('plant_B', 1, 21); E.put('pl1', 15, 21); E.put('n_espada', 1, 30); E.put('n_espada', 15, 30);
    // passagem do meio
    [18, 31].forEach((x) => { E.put('post', x, 19); E.glow(x + 0.5, 17.8, 1.7); E.put('post', x, 29); E.glow(x + 0.5, 27.8, 1.7); }); E.put('mbench_F', 20, 21, 2, 1, SOFA); E.put('mbench_F', 28, 21, 2, 1, SOFA);
  },
  // Parque: gramado, lago com ponte, coreto, piquenique, café ao ar livre e jardim
  parque(m) {
    const E = editor(m), c = m.cena; c.fora = 1; c.semNatal = 1; const d = (x, y, o) => { c.dirs = c.dirs || {}; c.dirs[x + ',' + y] = o; };
    E.chao('tx', 0, 0, 56, 38, { tx: 'grass' }); const areia = (x, y, w, h) => E.chao('tx', x, y, w, h, { tx: 'tx_areia' });
    // caminhos em cruz com a praça da fonte no meio
    areia(26, 1, 4, 36); areia(1, 17, 54, 3.4); areia(22.5, 14, 11, 10); areia(38, 8, 3, 9.2); areia(12, 20, 3, 8); areia(42, 20, 3, 5);
    E.put(ANO ? 'n_fonte' : 'fountain', 26, 19, 4, 2, CABINET, { w: 3.6 }); E.glow(28, 18, 2.6, '#bfe9ff');
    [[23, 15, 'F'], [31, 15, 'F']].forEach(([x, y]) => E.put('wbench_F', x, y, 2, 1, SOFA)); [23, 31].forEach((x) => E.put('wbench_B', x, 22, 2, 1, SOFA));
    // coreto com bancos para assistir
    E.chao('tx', 4, 3, 18, 12, { tx: 'tx_deck' }); E.put('n_palco', 10, 6, 5, 2, CABINET, { w: 5 }); E.put('caixa_som', 8, 6); E.put('caixa_som', 16, 6); E.glow(12.5, 5, 3.4, '#ffd98a');
    [9, 11, 13].forEach((y) => [6, 9, 14, 17].forEach((x) => E.put('wbench_B', x, y, 2, 1, SOFA)));
    // lago com ponte de madeira
    areia(34.3, 24.3, 18.4, 10); E.chao('tx', 35, 25, 17, 8.5, { tx: 'tx_mar' }); E.bloq(35, 25, 17, 9); E.chao('tx', 42, 23.6, 3, 11, { tx: 'tx_deck', s: 3 }); for (let y = 25; y < 34; y++) for (let x = 42; x < 45; x++) { m.g[y][x] = FLOOR; c.skip.delete(x + ',' + y); }
    [[35.4, 25.8, 1.1, 'pedra_a'], [36.6, 25.4, .7, 'pedra_a'], [51.4, 25.8, 1.3, 'pedra_c'], [35.5, 33.9, 1.4, 'pedra_c'], [51.3, 33.9, 1.5, 'pedra_c'], [50, 34, .8, 'pedra_a'], [41.4, 34, .8, 'pedra_a'], [45.6, 25.5, .8, 'pedra_a']].forEach(([x, y, w, k]) => E.prop(k, x, y, w)); E.prop('barco', 38.6, 30.4, 1.4); E.prop('barco', 48.4, 28.4, 1.4); E.put('wbench_F', 38, 23, 2, 1, SOFA); E.put('wbench_F', 47, 23, 2, 1, SOFA);
    // piquenique: três toalhas na sombra das árvores
    [[4, 25, 'n_tap_listra'], [9, 28, 'n_tap_estrela'], [4, 32, 'n_tap_folha']].forEach(([x, y, k], i) => { E.floor(k, x, y, 4, 2.8); E.senta(x + 1, y + 1, 2, 1); E.prop(['cookies', 'pizza', 'fruit'][i], x + 0.7, y + 1.0, 0.5); E.prop(['mug', 'copo_viagem', 'cake'][i], x + 3.4, y + 1.0, 0.26); });
    // café do parque: quiosque, carrinho e mesinhas
    E.chao('tx', 41, 3, 13, 11, { tx: 'tx_tacos' }); E.put('quiosque', 43, 7, 4, 3, COUNTER); E.senta(43, 7, 4, 1); E.put('n_carrinho', 50, 5, 2, 1, CABINET, { w: 2 });
    [[43, 11], [47, 11], [51, 9], [51, 12]].forEach(([x, y]) => { E.put('rtable_F', x, y, 1, 1, TABLE, { w: 1.05 }); E.put('n_cafe_F', x - 1, y, 1, 1, CHAIR); d(x - 1, y, 'right'); E.put('n_cafe_F', x + 1, y, 1, 1, CHAIR); d(x + 1, y, 'left'); E.prop('mug', x + 0.4, y + 0.42, 0.22, 0.3); });
    // jardim das flores, com o arco e as cadeiras de balanço
    E.put('n_arco_flores', 18, 29, 3, 1, FLOOR, { w: 3.1, dy: 0.02 }); [[16, 26], [21, 26], [16, 32], [21, 32]].forEach(([x, y]) => E.put('flowers', x, y, 2)); [18, 20].forEach((x) => { E.put('rchair_F', x, 32, 1, 1, CHAIR); d(x, 32, 'down'); });
    // árvores e postes
    [[2, 9, 'arvore_ipe'], [2, 14, 'arvore_carvalho'], [22, 5, 'arvore_cerejeira'], [32, 5, 'arvore_ipe'], [35, 8, 'arvore_carvalho'], [33, 12, 'arvore_cerejeira'], [2, 24, 'arvore_carvalho'], [9, 25, 'arvore_ipe'], [2, 30, 'arvore_cerejeira'], [10, 34, 'arvore_carvalho'], [14, 34, 'arvore_ipe'], [33, 27, 'arvore_cerejeira'], [53, 24, 'arvore_ipe'], [53, 16, 'arvore_cerejeira'], [36, 15, 'arvore_ipe'], [22, 11, 'arvore_ipe'], [53, 34, 'arvore_carvalho'], [36, 35, 'arvore_ipe'], [48, 35, 'arvore_cerejeira']].forEach(([x, y, k]) => E.put(k, x, y, 1, 1, CABINET, { w: 2.7, sombra: 0.4 }));
    [[25, 5], [30, 5], [25, 11], [30, 11], [25, 28], [30, 28], [8, 16], [16, 16], [40, 21], [48, 16], [8, 21], [18, 21]].forEach(([x, y]) => { E.put('post', x, y); E.glow(x + 0.5, y - 1.2, 1.7); });
    [[24, 8], [31, 8], [24, 26], [31, 26], [5, 22], [16, 23], [36, 22], [51, 22]].forEach(([x, y]) => E.put('bush', x, y));
    for (let x = 0; x < 56; x += 2) { E.prop('cerca_viva', x + 1, 1.35, 2.05); E.prop('cerca_viva', x + 1, 38.02, 2.05); } for (let y = 1; y < 37; y += 0.5) { E.prop('cerca_viva', 0.4, y + 1.2, 1.1); E.prop('cerca_viva', 55.6, y + 1.2, 1.1); }
  },
  restaurante(m) {
    const E = editor(m), c = m.cena; c.comida = 1;
    E.chao('tx', 1, 9, 32, 14, { tx: 'tx_tacos' }); E.chao('tx', 16, 23, 2, 1, { tx: 'tx_tacos' }); E.chao('tx', 11, 1, 13, 8, { tx: 'tx_xadrez' }); E.chao('tx', 10, 4, 1, 1, { tx: 'tx_xadrez' }); E.chao('tx', 25, 1, 8, 7, { tx: 'tx_azulejo' }); E.chao('tx', 28, 8, 1, 1, { tx: 'tx_azulejo' });
    // mesas para quatro (toalha xadrez) e para dois (toalha branca com vela): as cadeiras já vêm no desenho
    [1, 9, 17, 25].forEach((x0) => { E.put('mesa4set', x0 + 3, 12, 1, 1, TABLE, { nofg: 1, dy: -1.2 }); E.senta(x0 + 3, 11, 1, 1); E.senta(x0 + 3, 13, 1, 1); E.senta(x0 + 2, 12, 1, 1); E.senta(x0 + 4, 12, 1, 1); });
    [1, 7, 12, 17, 22].forEach((x0) => { E.put('mesa2set', x0 + 2, 17, 1, 1, TABLE, { nofg: 1, dy: -0.22 }); E.senta(x0 + 1, 17, 1, 1); E.senta(x0 + 3, 17, 1, 1); });
    [[4.5, 12.4], [12.5, 12.4], [20.5, 12.4], [28.5, 12.4], [3.5, 17.3], [9.5, 17.3], [14.5, 17.3], [19.5, 17.3], [24.5, 17.3]].forEach(([x, y]) => E.glow(x, y, 2.2));
    // reservado: adega e carrinho de sobremesas
    E.put('adega', 9, 1); E.put('carrinho', 1, 7);
    // bar: balcão comprido (com copos e caixa), café, geladeira, adega, garrafas iluminadas e lousa do cardápio
    E.put('bar_balcao', 13, 4, 8, 1, COUNTER);
    E.put('balc_cafe', 12, 1, 2); E.put('geladeira_r', 15, 1); E.put('adega', 23, 1); E.put('prat_lanche', 21, 1, 2);
    E.wall('garrafas', 18, 0, { x: 18.5 }); E.wall('lousa', 13, 0, { x: 13.5 }); E.wall('neon', 16, 0);
    // cozinha
    E.put('geladeira_r', 25, 1); E.put('fogao', 26, 1, 2); E.put('balc_pia', 29, 1, 2); E.put('balc_micro', 31, 1, 2);
    E.put('prat_lanche', 25, 7, 2); E.put('trash_F', 32, 7); E.wall('lousa', 25, 8, { x: 25.6 });
    // piano (o banquinho já vem no desenho) e a jukebox (dá para pôr música)
    E.put('piano', 28, 19, 1, 2, COUNTER, { x: 28.5 }); E.senta(28, 19, 1, 1); E.bloq(29, 18, 1, 2); E.put('juke', 31, 18);
    // entrada
    E.put('recep_r', 14, 21); E.put('coat_r', 19, 21); E.put('umb', 20, 21);
    // vasos de planta do restaurante no lugar das plantas comuns
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.g[y][x] === PLANT && !c.skip.has(x + ',' + y)) E.put('vaso_r', x, y, 1, 1, PLANT);
  },
  lanhouse(m) {
    const E = editor(m), c = m.cena; c.gamer = 1; c.semNatal = 1;
    // cada time com a sua cor: Azul (carpete azul-noite, luz ciano, cadeiras azuis) e Vermelho (carpete vinho, luz rosa, cadeiras vermelhas)
    E.chao('carpete', 1, 1, 15, 8, { cor: '#17213d', neon: 1, grade: 1 }); E.chao('carpete', 17, 1, 14, 8, { cor: '#2c1522', neon: 1, grade: 1 }); E.chao('tx', 1, 10, 30, 9, { tx: 'tx_lan3' });
    E.estilo(1, 1, 15, 9, { cadeira: 'azul' }); [[7, 9], [8, 9], [23, 9], [24, 9], [15, 19], [16, 19]].forEach(([x, y]) => E.chao('tx', x, y, 1, 1, { tx: 'tx_lan3' }));
    // PCs gamer: um a cada dois lugares, com cadeira gamer na frente (dá para jogar sentado)
    [[2, 2], [2, 6], [18, 2], [18, 6]].forEach(([x0, y]) => {
      for (let i = 0; i < 10; i += 2) { E.put('pcg_F', x0 + i, y, 1, 1, DESK, x0 < 16 ? { x: x0 + i + 0.5, spr: 'pcg_F~ciano' } : { x: x0 + i + 0.5 }); c.skip.add((x0 + i + 1) + ',' + y); m.g[y + 1][x0 + i + 1] = FLOOR; }
    });
    E.wall('neon_raio', 3, 0, { x: 3.5 }); E.wall('poster_a', 8, 0); E.wall('neon_ctrl', 13, 0);
    E.wall('neon_ctrl', 19, 0); E.wall('poster_b', 24, 0); E.wall('neon_raio', 28, 0, { x: 28.5 });
    E.glow(3.5, 1.2, 2.4, '#2ee6ff'); E.glow(13.5, 1.2, 2.2, '#4f8cff'); E.glow(19.5, 1.2, 2.2, '#ff4f7a'); E.glow(28.5, 1.2, 2.4, '#ff3fb0');
    E.wall('neon_game', 15, 9, { x: 16, w: 1.8 }); E.glow(16, 10.4, 2.8, '#2ee6ff'); E.wall('poster_a', 11, 9); E.wall('poster_b', 20, 9);
    // fliperama: quatro máquinas, sinuca e pebolim
    E.put('arcade', 11, 12); E.put('arcade', 13, 12); E.put('arcade', 18, 12); E.put('arcade', 20, 12);
    E.put('pool', 14, 15, 3, 2); E.put('foos', 19, 15, 2); E.put('pufe_lan', 11, 15, 1, 1, PUFF, { nofg: 1 });
    // videogame no sofá
    E.put('console', 26, 12, 2); E.put('speaker_lan', 24, 12); E.put('speaker_lan', 29, 12);
    // sofá de costas: o encosto cobre quem senta, virado para a TV
    E.put('sofa_B~vinho', 25, 15, 2, 1, SOFA); E.put('sofa_B~vinho', 27, 15, 2, 1, SOFA); c.vira = { '25,15': 'up', '26,15': 'up', '27,15': 'up', '28,15': 'up' };   // de costas, de frente para o videogame
    E.put('pufe_lan', 24, 15, 1, 1, PUFF, { nofg: 1 }); E.put('pufe_lan', 29, 15, 1, 1, PUFF, { nofg: 1 }); E.put('egg', 30, 16); E.glow(27, 12.6, 2.4, '#8fb8ff');
    // balcão de lanches
    E.put('frigobar', 1, 12); E.put('vend_F', 6, 12); E.put('lanches_lan', 7, 12, 2, 1, CABINET, { x: 7.9 }); E.put('balcao_lan', 2, 13, 3, 1, COUNTER);
  }
};
// na tela de escolher o mapa, as miniaturas são refeitas com a arte quando ela termina de carregar
ready.then(() => {
  if (S.mini) return;                                     // app novo: as miniaturas já esperam a arte e são desenhadas uma por vez
  try {
    document.querySelectorAll('#offices button[data-id]').forEach((b) => {
      const m = S.MAPS.find((q) => q.id === b.dataset.id), old = b.querySelector('canvas'); if (!m || !old || !S.renderMap) return;
      const th = S.renderMap(m, 8); if (!th) return; th.className = old.className; th.style.cssText = old.style.cssText; old.replaceWith(th); m.thumb = th;
    });
  } catch (e) {}
});

/* ---------- modo editor: o que os adm mudam no mapa fica guardado no servidor e vale para todos os prédios ---------- */
// A edição é uma lista de passos (apagar, colocar, piso, cores, marca...) refeita por cima do mapa original sempre que o mapa é montado.
const G0 = new Map(); S.MAPS.forEach((m) => G0.set(m.id, m.g.map((r) => r.slice())));
let ED = {}; try { ED = JSON.parse(localStorage.getItem('salinha.mapaEd') || '{}') || {}; } catch (e) { ED = {}; }
const TIPO = { bloqueia: CABINET, senta: CHAIR, mesa: TABLE, sofa: SOFA, livre: FLOOR, balcao: COUNTER, planta: PLANT };
const paredeT = (v) => v === WALL || (v >= WINDOW && v <= PICTURE);
const num = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
const corOk = (v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null);
const nomeOk = (v) => (typeof v === 'string' && /^[a-z0-9_~-]{1,40}$/i.test(v) ? v : null);
function opcoesOk(o) {   // só o que é seguro passar adiante para o desenho
  const r = {}; if (!o || typeof o !== 'object') return r;
  ['x', 'w', 'dy', 'sombra'].forEach((k) => { if (o[k] != null && Number.isFinite(Number(o[k]))) r[k] = num(o[k], -200, 400, 0); });
  ['nofg', 'nine', 'rot', 'grade', 'neon', 'tile'].forEach((k) => { if (o[k]) r[k] = 1; });
  if (nomeOk(o.spr)) r.spr = o.spr; if (corOk(o.cor)) r.cor = o.cor; if (corOk(o.rejunte)) r.rejunte = o.rejunte; if (o.q != null) r.q = num(o.q, 2, 24, 8);
  ['sofa', 'cadeira', 'pufe', 'tapete', 'aud'].forEach((k) => { if (nomeOk(o[k])) r[k] = o[k]; });
  ['modelo', 'audModelo', 'banqueta', 'mesinha'].forEach((k) => { if (nomeOk(o[k])) r[k] = o[k]; });
  return r;
}
// o que está em cima de um quadradinho (de cima para baixo): enfeite da marca, móvel, luz, item de parede, tapete, piso
function acha(m, x, y) {
  const c = m.cena, g = m.g, v = (g[y] || [])[x];
  const mc = (c.marca || []).slice().reverse().find((q) => x >= q.x && x < q.x + (q.w || 1) && y >= q.y && y < q.y + (q.h || 1)); if (mc) return { tipo: 'marca', o: mc };
  const ex = c.extra.slice().reverse().find((o) => {
    if (o.prop) return Math.floor(o.x) === x && o.y === y;
    const fw = o.fw || 1, fh = o.fh || 1, x0 = Math.round(o.x - fw / 2); return x >= x0 && x < x0 + fw && y <= o.y && y > o.y - fh;
  });
  if (ex) return { tipo: 'extra', o: ex };
  if (v != null && v !== FLOOR && v !== WALL && v !== RUG && v !== MAT && v !== WINDOW) return { tipo: 'tile', t: v };
  const gl = c.glow.find((q) => Math.floor(q[0]) === x && Math.floor(q[1]) === y); if (gl) return { tipo: 'luz', o: gl };
  const wl = c.wall.slice().reverse().find((o) => Math.round(o.y) === y && Math.abs(o.x - (x + 0.5)) < 0.75); if (wl) return { tipo: 'parede', o: wl };
  if (v === RUG) return { tipo: 'tapeteG' };
  const fl = c.floor.slice().reverse().find((f) => x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h); if (fl) return { tipo: 'tapete', o: fl };
  return null;
}
function apaga(m, x, y) {
  const c = m.cena, g = m.g, a = acha(m, x, y); if (!a) return null;
  const tira = (arr, o) => { const i = arr.indexOf(o); if (i >= 0) arr.splice(i, 1); };
  if (a.tipo === 'marca') { tira(c.marca, a.o); if (a.o.bloq) for (let j = a.o.y; j < a.o.y + (a.o.h || 1); j++) for (let i = a.o.x; i < a.o.x + (a.o.w || 1); i++) if (g[j]) g[j][i] = FLOOR; }
  else if (a.tipo === 'extra') {
    tira(c.extra, a.o);
    if (!a.o.prop) { const fw = a.o.fw || 1, fh = a.o.fh || 1, x0 = Math.round(a.o.x - fw / 2); for (let j = a.o.y - fh + 1; j <= a.o.y; j++) for (let i = x0; i < x0 + fw; i++) if (g[j] && c.skip.has(i + ',' + j)) { c.skip.delete(i + ',' + j); if (!paredeT(g[j][i])) g[j][i] = FLOOR; } }
  }
  else if (a.tipo === 'tile') g[y][x] = paredeT(a.t) ? WALL : FLOOR;
  else if (a.tipo === 'luz') tira(c.glow, a.o);
  else if (a.tipo === 'parede') tira(c.wall, a.o);
  else if (a.tipo === 'tapeteG') { const st = [[x, y]]; while (st.length) { const [i, j] = st.pop(); if ((g[j] || [])[i] !== RUG) continue; g[j][i] = FLOOR; st.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); } }
  else if (a.tipo === 'tapete') tira(c.floor, a.o);
  return a.tipo;
}
function aplicaPasso(m, E, p) {
  if (!p || typeof p !== 'object') return;
  const c = m.cena, g = m.g, x = Math.floor(num(p.x, 0, m.w - 1, 0)), y = Math.floor(num(p.y, 0, m.h - 1, 0));
  const dentro = (fw, fh) => { for (let j = y - fh + 1; j <= y; j++) for (let i = x; i < x + fw; i++) { const v = (g[j] || [])[i]; if (v == null || paredeT(v)) return false; } return true; };
  const area = () => ({ w: Math.max(1, Math.min(m.w - x, Math.floor(num(p.w, 1, m.w, 1)))), h: Math.max(1, Math.min(m.h - y, Math.floor(num(p.h, 1, m.h, 1)))) });
  if (p.op === 'del') { if (!NATAL && m.id === 'sede' && ((c.puloN && c.puloN.has(x + ',' + y)) || (y === 26 && (x === 20 || x === 38)))) return; apaga(m, x, y); }      // apagou um enfeite de Natal: fora do Natal não há o que apagar (antes sumia o gramado do jardim)
  else if (!NATAL && (p.op === 'put' || p.op === 'wall') && DE_NATAL.test(String(p.k))) { (c.puloN = c.puloN || new Set(['20,26', '38,26'])).add(x + ',' + y); return; }      // bengala doce e outros enfeites de Natal guardados na edição só aparecem no Natal
  else if (p.op === 'put' && nomeOk(p.k)) { const fw = Math.floor(num(p.fw, 1, 8, 1)), fh = Math.floor(num(p.fh, 1, 4, 1)); if (dentro(fw, fh)) E.put(p.k, x, y, fw, fh, p.t === 'mesmo' ? g[y][x] : TIPO[p.t] != null ? TIPO[p.t] : CABINET, opcoesOk(p.o)); }   // 'mesmo': enfeite em cima de uma mesa, que continua sendo mesa
  else if (p.op === 'tile' && Number.isInteger(p.t) && p.t > 0 && p.t <= 20 && !paredeT(p.t) && g[y] && !paredeT(g[y][x])) g[y][x] = p.t;
  else if (p.op === 'wall' && nomeOk(p.k)) { if (g[y] && paredeT(g[y][x])) E.wall(p.k, x, y, opcoesOk(p.o)); }
  else if (p.op === 'rug' && nomeOk(p.k)) { const a = area(); E.floor(p.k, x, y, a.w, a.h, Object.assign({ nine: 1 }, opcoesOk(p.o))); }
  else if (p.op === 'chao' && /^(madeira|carpete|cimento|marmore|ladrilho|parquet|xadrez|deck|areia)$/.test(p.k)) { const a = area(); E.chao(p.k, x, y, a.w, a.h, opcoesOk(p.o)); }
  else if (p.op === 'estilo') { const a = area(); (c.estilos || (c.estilos = [])).unshift(Object.assign({ x, y, w: a.w, h: a.h }, opcoesOk(p.o))); }
  else if (p.op === 'vira' && /^(down|up|left|right)$/.test(p.d)) {
    const ex = c.extra.slice().reverse().find((o) => { if (o.prop) return false; const fw = o.fw || 1, fh = o.fh || 1, x0 = Math.round(o.x - fw / 2); return x >= x0 && x < x0 + fw && y <= o.y && y > o.y - fh; });
    if (ex) { const v = ladosDe(ex.spr || ex.k), n = v && v.r[p.d]; if (n) { ex.k = n.split('~')[0]; if (n.includes('~')) ex.spr = n; else delete ex.spr; c.vira = c.vira || {}; const fw = ex.fw || 1, x0 = Math.round(ex.x - fw / 2); for (let i = 0; i < fw; i++) { c.vira[(x0 + i) + ',' + ex.y] = p.d; if (c.dirs) delete c.dirs[(x0 + i) + ',' + ex.y]; } } }
    else if (g[y] && (g[y][x] === SOFA || g[y][x] === CHAIR)) { c.vira = c.vira || {}; let a = x, b = x; if (g[y][x] === SOFA) { while (g[y][a - 1] === SOFA) a--; while (g[y][b + 1] === SOFA) b++; } for (let i = a; i <= b; i++) c.vira[i + ',' + y] = p.d; }
  }
  else if (p.op === 'ordem') { const z = Math.round(num(p.z, -3, 3, 0)); c.zT = c.zT || {}; if (!z) delete c.zT[x + ',' + y]; else c.zT[x + ',' + y] = z; }
  else if (p.op === 'tam') { const f = num(p.f, 0.4, 2.5, 1); c.tamT = c.tamT || {}; if (Math.abs(f - 1) < 0.01) delete c.tamT[x + ',' + y]; else c.tamT[x + ',' + y] = f; }
  else if (p.op === 'luz') E.glow(num(p.x, 0, m.w, x), num(p.y, 0, m.h, y), num(p.r, 0.5, 6, 1.6), corOk(p.cor) || undefined);
  else if (p.op === 'marca' && /^(quadro|letreiro|tapete|totem|adesivo)$/.test(p.tipo)) {
    const a = area(), parede = p.tipo === 'quadro' || p.tipo === 'letreiro';
    if (parede ? !(g[y] && paredeT(g[y][x])) : !dentro(1, 1)) return;
    const o = { tipo: p.tipo, x, y, w: parede ? Math.min(a.w, 6) : a.w, h: parede ? 1 : a.h }; if (p.tipo === 'totem') { o.w = 1; o.h = 1; o.bloq = 1; g[y][x] = CABINET; }
    (c.marca || (c.marca = [])).push(o);
  }
}
// virar um móvel: os desenhos têm lados (_F frente, _B costas, _L e _R de lado); aqui, quais lados existem para um desenho
const SUF_DIR = { down: 'F', up: 'B', left: 'L', right: 'R' }, DIR_SUF = { F: 'down', B: 'up', L: 'left', R: 'right' };
function ladosDe(k) {
  const pp = String(k).split('~'), mm = /^(.*)_([FBLR])$/.exec(pp[0]); if (!mm) return null; const r = {};
  ['down', 'left', 'up', 'right'].forEach((d) => { const n = mm[1] + '_' + SUF_DIR[d]; if (pp[1] && AT[n + '~' + pp[1]]) r[d] = n + '~' + pp[1]; else if (AT[n]) r[d] = n; });
  return { atual: DIR_SUF[mm[2]], r };
}
// o que dá para virar neste quadradinho: o lado de agora e os lados possíveis
function alvoVira(m, x, y) {
  const c = m.cena, g = m.g; if (!c) return null;
  const ex = c.extra.slice().reverse().find((o) => { if (o.prop) return false; const fw = o.fw || 1, fh = o.fh || 1, x0 = Math.round(o.x - fw / 2); return x >= x0 && x < x0 + fw && y <= o.y && y > o.y - fh; });
  if (ex) { const v = ladosDe(ex.spr || ex.k), pode = v ? Object.keys(v.r) : []; return pode.length > 1 ? { x, y, k: ex.k, atual: v.atual, pode } : null; }
  const t = (g[y] || [])[x]; if (t !== SOFA && t !== CHAIR) return null;
  const larg = t === SOFA && (g[y][x - 1] === SOFA || g[y][x + 1] === SOFA);
  return { x, y, k: t === SOFA ? 'sofa' : 'cadeira', atual: seat(m, x, y, t) || 'down', pode: larg ? ['down', 'up'] : ['down', 'left', 'up', 'right'] };
}
// o que dá para aumentar ou diminuir neste quadradinho: o objeto (móvel ou item de parede) e o fator de agora
function alvoTam(m, x, y) {
  const c = m.cena; if (!c) return null; const sc = scene(m);
  const cobre = (o) => { if (o.prop) return false; const fw = o.fw || 1, fh = o.fh || 1, x0 = Math.floor(o.x - fw / 2 + 0.499); return x >= x0 && x < x0 + fw && y <= o.y && y > o.y - fh; };
  const o = sc.objs.slice().reverse().find(cobre) || (sc.wall || []).slice().reverse().find((q) => Math.round(q.y) === y && Math.abs(q.x - (x + 0.5)) < 0.75);
  if (!o) return null; const ch = chaveTam(o).split(',');
  return { x: +ch[0], y: +ch[1], k: String(o.spr || o.k), f: (c.tamT && c.tamT[ch.join(',')]) || 1, z: (c.zT && c.zT[ch.join(',')]) || 0 };
}
// Arrumação de fábrica (feita pelos agentes de design com os móveis do kit), no mesmo formato dos passos do editor.
// Vale para os mapas sem edição própria do dono; entra depois do mapa-base e antes das edições salvas.
/*FABRICA-INI*/
const FABRICA = {"escritorio":[{"op":"del","x":3,"y":2},{"op":"del","x":4,"y":2},{"op":"del","x":5,"y":2},{"op":"del","x":6,"y":2},{"op":"del","x":7,"y":2},{"op":"del","x":8,"y":2},{"op":"del","x":3,"y":5},{"op":"del","x":4,"y":5},{"op":"del","x":5,"y":5},{"op":"del","x":6,"y":5},{"op":"del","x":7,"y":5},{"op":"del","x":8,"y":5},{"op":"rug","k":"rteal~navy","x":2,"y":2,"w":8,"h":4},{"op":"put","k":"cad_ergo_F","x":3,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_B","x":3,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_F","x":4,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_B","x":4,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_branca_F","x":5,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_branca_B","x":5,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_branca_F","x":6,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_branca_B","x":6,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_F","x":7,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_B","x":7,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_F","x":8,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_B","x":8,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_branca_R","x":2,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_branca_L","x":9,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"arvore_ficus","x":1,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"arm_aparador_F","x":9,"y":1,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"planta_espada","x":1,"y":6,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"luz_tripe","x":10,"y":6,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"wall","k":"painel_video","x":3,"y":0},{"op":"wall","k":"painel_slide","x":8,"y":0},{"op":"del","x":27,"y":2},{"op":"del","x":28,"y":2},{"op":"del","x":29,"y":2},{"op":"del","x":30,"y":2},{"op":"del","x":31,"y":2},{"op":"del","x":32,"y":2},{"op":"del","x":27,"y":5},{"op":"del","x":28,"y":5},{"op":"del","x":29,"y":5},{"op":"del","x":30,"y":5},{"op":"del","x":31,"y":5},{"op":"del","x":32,"y":5},{"op":"del","x":27,"y":3},{"op":"del","x":28,"y":3},{"op":"del","x":29,"y":3},{"op":"del","x":30,"y":3},{"op":"del","x":31,"y":3},{"op":"del","x":32,"y":3},{"op":"del","x":27,"y":4},{"op":"del","x":28,"y":4},{"op":"del","x":29,"y":4},{"op":"del","x":30,"y":4},{"op":"del","x":31,"y":4},{"op":"del","x":32,"y":4},{"op":"put","k":"planta_samambaia","x":25,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"mesa_pc_F","x":26,"y":1,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_ergo_B","x":26,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_pc_F","x":29,"y":1,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_ergo_B","x":29,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_pc_F","x":32,"y":1,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_ergo_B","x":32,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"planta_espada","x":28,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planta_espada","x":31,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planta_zamioculca","x":34,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"mesa_pc_R","x":34,"y":4,"fw":1,"fh":2,"t":"mesa","o":{}},{"op":"put","k":"cad_ergo_R","x":33,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_pc_R","x":34,"y":6,"fw":1,"fh":2,"t":"mesa","o":{}},{"op":"put","k":"cad_ergo_R","x":33,"y":6,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"rug","k":"tap_creme","x":25,"y":5,"w":3,"h":2},{"op":"put","k":"sofa_chester_R","x":25,"y":6,"fw":1,"fh":2,"t":"sofa","o":{}},{"op":"put","k":"arm_estante_nichos_F","x":27,"y":6,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"luz_coluna","x":30,"y":6,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_metal_F","x":31,"y":6,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"del","x":13,"y":1},{"op":"del","x":14,"y":1},{"op":"del","x":15,"y":1},{"op":"del","x":16,"y":1},{"op":"del","x":17,"y":1},{"op":"del","x":18,"y":1},{"op":"del","x":19,"y":1},{"op":"del","x":20,"y":1},{"op":"del","x":21,"y":1},{"op":"del","x":22,"y":1},{"op":"put","k":"arvore_limoeiro","x":12,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"coz_gelad_inox_F","x":13,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_pia_F","x":14,"y":1,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_micro_F","x":16,"y":1,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_cafe_F","x":18,"y":1,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_maq_bebidas_F","x":20,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_bebedouro_inox_F","x":21,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_maq_lanches_F","x":22,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"planta_jiboia","x":23,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"wall","k":"luz_varal","x":17,"y":0},{"op":"put","k":"coz_ilha_F","x":17,"y":3,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"banqueta_gira_R","x":13,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_bistro3","x":14,"y":5,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"banqueta_gira_L","x":15,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"rug","k":"tap_juta","x":20,"y":4,"w":3,"h":3},{"op":"put","k":"cad_palha_R","x":20,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_lateral","x":21,"y":5,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_palha_L","x":22,"y":5,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":4,"y":12},{"op":"put","k":"cad_ergo_B","x":4,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":6,"y":12},{"op":"put","k":"cad_ergo_B","x":6,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":8,"y":12},{"op":"put","k":"cad_ergo_B","x":8,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":12,"y":12},{"op":"put","k":"cad_ergo_B","x":12,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":14,"y":12},{"op":"put","k":"cad_ergo_B","x":14,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":16,"y":12},{"op":"put","k":"cad_ergo_B","x":16,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":4,"y":17},{"op":"put","k":"cad_ergo_B","x":4,"y":17,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":6,"y":17},{"op":"put","k":"cad_ergo_B","x":6,"y":17,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":8,"y":17},{"op":"put","k":"cad_ergo_B","x":8,"y":17,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":12,"y":17},{"op":"put","k":"cad_ergo_B","x":12,"y":17,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":14,"y":17},{"op":"put","k":"cad_ergo_B","x":14,"y":17,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"del","x":16,"y":17},{"op":"put","k":"cad_ergo_B","x":16,"y":17,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"rug","k":"rcoral~grafite","x":3,"y":11,"w":7,"h":2},{"op":"rug","k":"rcoral~grafite","x":11,"y":11,"w":7,"h":2},{"op":"rug","k":"rcoral~navy","x":3,"y":16,"w":7,"h":2},{"op":"rug","k":"rcoral~navy","x":11,"y":16,"w":7,"h":2},{"op":"put","k":"arm_estante_baixa_F","x":10,"y":11,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arvore_ficus","x":10,"y":16,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"wall","k":"painel_kanban","x":2,"y":7},{"op":"wall","k":"painel_linha","x":10,"y":7},{"op":"put","k":"arvore_palmeira","x":1,"y":14,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"del","x":3,"y":22},{"op":"del","x":4,"y":22},{"op":"del","x":5,"y":22},{"op":"del","x":6,"y":22},{"op":"del","x":7,"y":22},{"op":"del","x":8,"y":22},{"op":"del","x":9,"y":22},{"op":"del","x":10,"y":22},{"op":"put","k":"arm_estante_madeira_F","x":2,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_nichos_F","x":3,"y":22,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_alta_F","x":5,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_baixa_F","x":6,"y":22,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"rug","k":"tap_classico","x":3,"y":19,"w":3,"h":3},{"op":"put","k":"cad_balanco_R","x":3,"y":20,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_lateral","x":4,"y":20,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_balanco_L","x":5,"y":20,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"luz_tripe","x":8,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"copier_F","x":13,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_arquivo_F","x":14,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"bins","x":15,"y":22,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"del","x":25,"y":13},{"op":"del","x":26,"y":13},{"op":"del","x":27,"y":13},{"op":"del","x":28,"y":13},{"op":"del","x":29,"y":13},{"op":"del","x":30,"y":13},{"op":"del","x":31,"y":13},{"op":"del","x":25,"y":19},{"op":"del","x":26,"y":19},{"op":"del","x":27,"y":19},{"op":"del","x":28,"y":19},{"op":"del","x":29,"y":19},{"op":"del","x":30,"y":19},{"op":"del","x":31,"y":19},{"op":"del","x":27,"y":16},{"op":"del","x":28,"y":16},{"op":"del","x":29,"y":16},{"op":"del","x":24,"y":14},{"op":"rug","k":"tap_geo","x":26,"y":14,"w":5,"h":5},{"op":"put","k":"sofa_curvo_F","x":27,"y":14,"fw":3,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"sofa_ld_cinza_R","x":25,"y":17,"fw":2,"fh":2,"t":"sofa","o":{}},{"op":"put","k":"sofa_le_cinza_L","x":30,"y":17,"fw":2,"fh":2,"t":"sofa","o":{}},{"op":"put","k":"mesa_vidro_F","x":27,"y":16,"fw":3,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"puff~mostarda","x":27,"y":18,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"puff~mostarda","x":28,"y":18,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"puff~mostarda","x":29,"y":18,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"arvore_palmeira","x":24,"y":13,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"luz_arco","x":30,"y":14,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"planta_costela","x":32,"y":19,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"mesa_lateral","x":26,"y":14,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"arvore_pata","x":28,"y":13,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"del","x":34,"y":9},{"op":"put","k":"arvore_ficus","x":34,"y":8,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"rug","k":"rcoral~creme","x":30,"y":9,"w":5,"h":3},{"op":"put","k":"mtable_F","x":31,"y":10,"fw":3,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_visita_F","x":31,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_B","x":31,"y":11,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_F","x":32,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_B","x":32,"y":11,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_F","x":33,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_B","x":33,"y":11,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"wall","k":"painel_pizza","x":27,"y":7},{"op":"wall","k":"painel_calendario","x":32,"y":7},{"op":"put","k":"rtable_F","x":27,"y":10,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_amarela_F","x":27,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_B","x":27,"y":11,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_R","x":26,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_L","x":28,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"rug","k":"tap_azul","x":26,"y":9,"w":3,"h":3},{"op":"put","k":"arvore_bananeira","x":20,"y":14,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planta_ficus_lira","x":21,"y":14,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planta_costela","x":20,"y":15,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"arvore_oliveira","x":21,"y":15,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"rug","k":"tap_grafite","x":19,"y":19,"w":4,"h":2},{"op":"put","k":"mesa_canto_F","x":19,"y":19,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_branca_B","x":19,"y":20,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_canto_F","x":21,"y":19,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_branca_B","x":21,"y":20,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"arm_locker_F","x":27,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_cabideiro_F","x":28,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_locker_F","x":29,"y":22,"fw":1,"fh":1,"t":"bloqueia","o":{}}],"estudio":[{"op":"del","x":3,"y":1},{"op":"del","x":3,"y":4},{"op":"del","x":4,"y":1},{"op":"del","x":4,"y":4},{"op":"del","x":5,"y":1},{"op":"del","x":5,"y":4},{"op":"del","x":6,"y":1},{"op":"del","x":6,"y":4},{"op":"del","x":7,"y":1},{"op":"del","x":7,"y":4},{"op":"rug","k":"rteal~grafite","x":2,"y":2,"w":7,"h":3},{"op":"put","k":"arm_aparador_F","x":1,"y":1,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"tv_rodinhas_F","x":5,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"planta_ficus_lira","x":9,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"cad_jantar_B","x":3,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_B","x":4,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_B","x":5,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_B","x":6,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_B","x":7,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_R","x":2,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_R","x":2,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_L","x":8,"y":2,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_L","x":8,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"wall","k":"clock","x":3,"y":0},{"op":"wall","k":"painel_calendario","x":7,"y":0},{"op":"del","x":12,"y":1},{"op":"del","x":24,"y":1},{"op":"del","x":14,"y":1},{"op":"del","x":15,"y":1},{"op":"del","x":16,"y":1},{"op":"del","x":17,"y":1},{"op":"del","x":18,"y":1},{"op":"del","x":19,"y":1},{"op":"del","x":20,"y":1},{"op":"rug","k":"tap_creme","x":14,"y":2,"w":4,"h":2},{"op":"put","k":"planta_costela","x":12,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"arm_estante_madeira_F","x":13,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"luz_tripe","x":14,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"telao_tripe_F","x":15,"y":1,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"luz_tripe","x":17,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_nichos_F","x":18,"y":1,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_metal_F","x":20,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arvore_ficus","x":24,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"cad_diretor_L","x":19,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_diretor_L","x":19,"y":4,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"wall","k":"poster_a","x":11,"y":0},{"op":"wall","k":"moodboard","x":21,"y":0},{"op":"wall","k":"luz_neon_raio","x":23,"y":0},{"op":"del","x":13,"y":7},{"op":"del","x":13,"y":10},{"op":"del","x":14,"y":7},{"op":"del","x":14,"y":10},{"op":"del","x":15,"y":7},{"op":"del","x":15,"y":10},{"op":"del","x":16,"y":7},{"op":"del","x":16,"y":10},{"op":"del","x":17,"y":7},{"op":"del","x":17,"y":10},{"op":"del","x":18,"y":7},{"op":"del","x":18,"y":10},{"op":"rug","k":"rcoral~grafite","x":12,"y":7,"w":8,"h":4},{"op":"put","k":"cad_amarela_F","x":13,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":13,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_F","x":14,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_B","x":14,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_F","x":15,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":15,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_F","x":16,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_B","x":16,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_F","x":17,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":17,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_F","x":18,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_amarela_B","x":18,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"flip2","x":20,"y":8,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_carrinho_F","x":20,"y":9,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"del","x":18,"y":12},{"op":"del","x":19,"y":12},{"op":"del","x":20,"y":12},{"op":"del","x":21,"y":12},{"op":"del","x":22,"y":12},{"op":"del","x":23,"y":12},{"op":"del","x":23,"y":13},{"op":"del","x":23,"y":14},{"op":"del","x":23,"y":15},{"op":"del","x":20,"y":14},{"op":"del","x":18,"y":13},{"op":"rug","k":"rteal~navy","x":18,"y":12,"w":6,"h":4},{"op":"put","k":"luz_arco","x":18,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"sofa_ld_cinza_F","x":19,"y":12,"fw":3,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"mesa_lateral","x":22,"y":12,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"vitrola","x":23,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"sofa_curvo_R","x":18,"y":14,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"mesa_vidro_F","x":20,"y":14,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"sofa_curvo_L","x":23,"y":14,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"banco_mostarda_F","x":20,"y":15,"fw":2,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"violao2","x":24,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"planta_jiboia","x":24,"y":7,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"cad_balanco_L","x":24,"y":8,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"rug","k":"tap_geo","x":9,"y":13,"w":4,"h":3},{"op":"put","k":"cad_ergo_F","x":10,"y":13,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_F","x":11,"y":13,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"som_torre","x":9,"y":14,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"mesa_simples_F","x":10,"y":14,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"som_mic_pedestal","x":12,"y":14,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"som_mic_podcast","x":10,"y":14,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"som_mixer","x":11,"y":14,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"cad_ergo_B","x":10,"y":15,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_ergo_B","x":11,"y":15,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"arm_locker_F","x":1,"y":7,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"planta_espada","x":3,"y":7,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"wall","k":"painel_kanban","x":2,"y":6},{"op":"del","x":1,"y":16},{"op":"del","x":24,"y":16},{"op":"put","k":"arvore_pata","x":1,"y":16,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planta_zamioculca","x":24,"y":16,"fw":1,"fh":1,"t":"planta","o":{}}],"cafe":[{"op":"del","x":1,"y":1},{"op":"del","x":9,"y":1},{"op":"del","x":10,"y":1},{"op":"del","x":11,"y":1},{"op":"del","x":12,"y":1},{"op":"del","x":13,"y":1},{"op":"del","x":14,"y":1},{"op":"del","x":15,"y":1},{"op":"del","x":16,"y":1},{"op":"del","x":17,"y":1},{"op":"del","x":18,"y":1},{"op":"del","x":19,"y":1},{"op":"del","x":20,"y":1},{"op":"del","x":28,"y":1},{"op":"del","x":9,"y":3},{"op":"del","x":10,"y":3},{"op":"del","x":11,"y":3},{"op":"del","x":12,"y":3},{"op":"del","x":13,"y":3},{"op":"del","x":14,"y":3},{"op":"del","x":15,"y":3},{"op":"del","x":16,"y":3},{"op":"del","x":17,"y":3},{"op":"del","x":18,"y":3},{"op":"del","x":19,"y":3},{"op":"del","x":20,"y":3},{"op":"del","x":4,"y":6},{"op":"del","x":5,"y":6},{"op":"del","x":14,"y":6},{"op":"del","x":15,"y":6},{"op":"del","x":24,"y":6},{"op":"del","x":25,"y":6},{"op":"del","x":3,"y":7},{"op":"del","x":4,"y":7},{"op":"del","x":5,"y":7},{"op":"del","x":6,"y":7},{"op":"del","x":13,"y":7},{"op":"del","x":14,"y":7},{"op":"del","x":15,"y":7},{"op":"del","x":16,"y":7},{"op":"del","x":23,"y":7},{"op":"del","x":24,"y":7},{"op":"del","x":25,"y":7},{"op":"del","x":26,"y":7},{"op":"del","x":3,"y":8},{"op":"del","x":4,"y":8},{"op":"del","x":5,"y":8},{"op":"del","x":6,"y":8},{"op":"del","x":13,"y":8},{"op":"del","x":14,"y":8},{"op":"del","x":15,"y":8},{"op":"del","x":16,"y":8},{"op":"del","x":23,"y":8},{"op":"del","x":24,"y":8},{"op":"del","x":25,"y":8},{"op":"del","x":26,"y":8},{"op":"del","x":4,"y":9},{"op":"del","x":5,"y":9},{"op":"del","x":14,"y":9},{"op":"del","x":15,"y":9},{"op":"del","x":24,"y":9},{"op":"del","x":25,"y":9},{"op":"del","x":10,"y":11},{"op":"del","x":11,"y":11},{"op":"del","x":18,"y":11},{"op":"del","x":19,"y":11},{"op":"del","x":4,"y":13},{"op":"del","x":5,"y":13},{"op":"del","x":14,"y":13},{"op":"del","x":15,"y":13},{"op":"del","x":24,"y":13},{"op":"del","x":25,"y":13},{"op":"del","x":3,"y":14},{"op":"del","x":4,"y":14},{"op":"del","x":5,"y":14},{"op":"del","x":6,"y":14},{"op":"del","x":13,"y":14},{"op":"del","x":14,"y":14},{"op":"del","x":15,"y":14},{"op":"del","x":16,"y":14},{"op":"del","x":23,"y":14},{"op":"del","x":24,"y":14},{"op":"del","x":25,"y":14},{"op":"del","x":26,"y":14},{"op":"del","x":3,"y":15},{"op":"del","x":4,"y":15},{"op":"del","x":5,"y":15},{"op":"del","x":6,"y":15},{"op":"del","x":13,"y":15},{"op":"del","x":14,"y":15},{"op":"del","x":15,"y":15},{"op":"del","x":16,"y":15},{"op":"del","x":23,"y":15},{"op":"del","x":24,"y":15},{"op":"del","x":25,"y":15},{"op":"del","x":26,"y":15},{"op":"del","x":4,"y":16},{"op":"del","x":5,"y":16},{"op":"del","x":14,"y":16},{"op":"del","x":15,"y":16},{"op":"del","x":24,"y":16},{"op":"del","x":25,"y":16},{"op":"del","x":1,"y":18},{"op":"del","x":28,"y":18},{"op":"put","k":"planta_ficus_lira","x":1,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planta_zamioculca","x":28,"y":1,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"arvore_bananeira","x":1,"y":18,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"arvore_limoeiro","x":28,"y":18,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"arm_estante_madeira_F","x":9,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_pia_F","x":10,"y":1,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_micro_F","x":12,"y":1,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_maq_cafe_F","x":16,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_gelad_retro_F","x":17,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"prat_lanches2","x":18,"y":1,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"arm_estante_madeira_F","x":20,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_ilha_F","x":11,"y":3,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"balcao_cafe2","x":13,"y":3,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_cafe_F","x":15,"y":3,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_ilha_F","x":17,"y":3,"fw":2,"fh":1,"t":"balcao","o":{}},{"op":"put","k":"coz_carrinho_cafe_F","x":14,"y":1,"fw":2,"fh":1,"t":"bloqueia","o":{}},{"op":"rug","k":"tap_passadeira","x":12,"y":4,"w":6,"h":1},{"op":"wall","k":"q_cafe","x":14,"y":0},{"op":"wall","k":"luz_pendente_vime","x":15,"y":0},{"op":"wall","k":"luz_varal","x":5,"y":0},{"op":"wall","k":"luz_varal","x":24,"y":0},{"op":"wall","k":"luz_arandela","x":8,"y":0},{"op":"wall","k":"luz_arandela","x":21,"y":0},{"op":"rug","k":"rcoral~vinho","x":3,"y":6,"w":4,"h":4},{"op":"put","k":"cad_palha_F","x":3,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":3,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_F","x":4,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":4,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_F","x":5,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_B","x":5,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_F","x":6,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_B","x":6,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_simples_F","x":3,"y":8,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"mesa_simples_F","x":5,"y":8,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"plantinha_ervas","x":4,"y":8,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"plantinha_violeta","x":5,"y":8,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"rug","k":"rteal~musgo","x":13,"y":6,"w":4,"h":4},{"op":"put","k":"banco_mostarda_F","x":14,"y":7,"fw":2,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"cad_palha_R","x":13,"y":8,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_simples_F","x":14,"y":8,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_palha_L","x":16,"y":8,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"banco_mostarda_F","x":14,"y":9,"fw":2,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"plantinha_lirio","x":15,"y":8,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"rug","k":"rcoral~vinho","x":23,"y":6,"w":4,"h":4},{"op":"put","k":"banqueta_gira_F","x":24,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"banqueta_gira_F","x":25,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"banqueta_gira_R","x":23,"y":8,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_simples_F","x":24,"y":8,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"banqueta_gira_L","x":26,"y":8,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"banqueta_gira_B","x":24,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"banqueta_gira_B","x":25,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"plantinha_suculenta","x":24,"y":8,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"rug","k":"rteal~creme","x":3,"y":13,"w":4,"h":4},{"op":"put","k":"sofa_chester_F","x":4,"y":13,"fw":2,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"sofa_chester_R","x":3,"y":14,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"mesa_centro","x":4,"y":14,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"sofa_chester_L","x":6,"y":14,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"sofa_chester_B","x":4,"y":15,"fw":2,"fh":1,"t":"sofa","o":{}},{"op":"rug","k":"rteal~navy","x":13,"y":13,"w":4,"h":4},{"op":"put","k":"sofa_ld_couro_F","x":13,"y":13,"fw":3,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"luz_arco","x":16,"y":13,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"mesa_vidro_F","x":14,"y":14,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"sofa_curvo_L","x":16,"y":15,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"sofa_curvo_B","x":13,"y":16,"fw":3,"fh":1,"t":"sofa","o":{}},{"op":"rug","k":"rcoral~creme","x":23,"y":13,"w":4,"h":4},{"op":"put","k":"cad_visita_F","x":23,"y":13,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_B","x":23,"y":15,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_F","x":24,"y":13,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_visita_B","x":24,"y":15,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_F","x":25,"y":13,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":25,"y":15,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_F","x":26,"y":13,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_B","x":26,"y":15,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_simples_F","x":23,"y":14,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"mesa_simples_F","x":25,"y":14,"fw":2,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"pc_notebook_F","x":23,"y":14,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"plantinha_cacto","x":24,"y":14,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"luz_articulada","x":25,"y":14,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"pc_notebook_B","x":26,"y":14,"fw":1,"fh":1,"t":"mesmo","o":{"dy":0.72,"sombra":0.01}},{"op":"put","k":"cad_jantar_F","x":10,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_bistro3","x":10,"y":8,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_jantar_B","x":10,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_jantar_F","x":19,"y":7,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_bistro3","x":19,"y":8,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_jantar_B","x":19,"y":9,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"planter","x":9,"y":14,"fw":2,"fh":1,"t":"planta","o":{}},{"op":"put","k":"planter","x":19,"y":14,"fw":2,"fh":1,"t":"planta","o":{}},{"op":"put","k":"luz_tripe","x":1,"y":9,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"cad_balanco_R","x":1,"y":10,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_lateral","x":1,"y":11,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_balanco_R","x":1,"y":12,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"sofa_couro3_L","x":28,"y":10,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"mesa_lateral","x":28,"y":11,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"sofa_couro3_L","x":28,"y":12,"fw":1,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"planta_espada","x":28,"y":13,"fw":1,"fh":1,"t":"planta","o":{}},{"op":"put","k":"cad_palha_R","x":5,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_bistro3","x":6,"y":3,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_palha_L","x":7,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"cad_palha_R","x":22,"y":3,"fw":1,"fh":1,"t":"senta","o":{}},{"op":"put","k":"mesa_bistro3","x":23,"y":3,"fw":1,"fh":1,"t":"mesa","o":{}},{"op":"put","k":"cad_palha_L","x":24,"y":3,"fw":1,"fh":1,"t":"senta","o":{}}],"lanhouse":[{"op":"del","x":11,"y":12},{"op":"put","k":"arcade","x":11,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{"spr":"jogo_fliper_neon_F","w":1.25}},{"op":"del","x":13,"y":12},{"op":"put","k":"arcade","x":13,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{"spr":"jogo_fliper_branco_F","w":1.3}},{"op":"del","x":18,"y":12},{"op":"put","k":"arcade","x":18,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{"spr":"jogo_fliper_branco_F","w":1.3}},{"op":"del","x":20,"y":12},{"op":"put","k":"arcade","x":20,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{"spr":"jogo_fliper_neon_F","w":1.25}},{"op":"put","k":"juke","x":15,"y":12,"fw":2,"fh":1,"t":"bloqueia","o":{"spr":"jogo_jukebox_preta_F","w":1.3}},{"op":"del","x":14,"y":8},{"op":"put","k":"coz_bebedouro_inox_F","x":14,"y":8,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"del","x":17,"y":8},{"op":"put","k":"coz_bebedouro_inox_F","x":17,"y":8,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"del","x":6,"y":12},{"op":"put","k":"coz_maq_bebidas_F","x":6,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"del","x":7,"y":12},{"op":"put","k":"coz_maq_lanches_F","x":7,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{}},{"op":"put","k":"coz_maq_cafe_F","x":8,"y":12,"fw":1,"fh":1,"t":"bloqueia","o":{}}],"restaurante":[{"op":"del","x":31,"y":18},{"op":"put","k":"juke","x":31,"y":18,"fw":1,"fh":1,"t":"bloqueia","o":{"spr":"jogo_jukebox_madeira_F","w":1.2}},{"op":"del","x":15,"y":1},{"op":"put","k":"coz_gelad_retro_F","x":15,"y":1,"fw":1,"fh":1,"t":"bloqueia","o":{"w":1.1}},{"op":"put","k":"som_mic_pedestal","x":27,"y":19,"fw":1,"fh":1,"t":"bloqueia","o":{"w":0.6}},{"op":"put","k":"sofa_couro3_B","x":3,"y":22,"fw":3,"fh":1,"t":"sofa","o":{}},{"op":"put","k":"mesa_lateral","x":6,"y":22,"fw":1,"fh":1,"t":"mesa","o":{}}]};
/*FABRICA-FIM*/
function aplicaEd(m, lista) {
  const L = (FABRICA[m.id] || []).concat(lista || (ED[m.id] && ED[m.id].d) || []); if (!L.length) return;
  const E = editor(m, m.cena); m.cena.marca = m.cena.marca || [];
  L.forEach((p) => { try { aplicaPasso(m, E, p); } catch (e) {} });
}
// Coisa larga ocupava só 1 quadradinho: dava para andar por cima da raiz da árvore, do tronco do coqueiro e através da rede
// de vôlei. Aqui os quadradinhos que o pé do desenho cobre ficam fechados, desde que isso não feche a passagem de ninguém.
const LARGOS = { tree: [-1, 1], coqueiro: [-1, 1], coqueiro2: [-1], rede_volei: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4], an_2027p: [-1, 1], bistro2: [-1, 1], classica_F: [-1] };
function firmaBases(m) {
  const g = m.g, c = m.cena, anda = (v) => v === FLOOR || v === RUG || v === MAT || v === CHAIR || v === SOFA || v === PUFF, sp = m.spawn; if (!sp) return;
  const conta = () => { const vis = new Uint8Array(m.w * m.h), q = [sp[1] * m.w + sp[0]]; vis[q[0]] = 1; let n = 0; while (q.length) { const k = q.pop(), x = k % m.w, y = (k / m.w) | 0; n++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { const a = x + i, b = y + j, z = b * m.w + a; if (a < 0 || b < 0 || a >= m.w || b >= m.h || vis[z] || !anda(g[b][a])) return; vis[z] = 1; q.push(z); }); } return n; };
  let n = conta();
  c.extra.forEach((o) => { const L = !o.prop && (o.fw || 1) === 1 + (o.k === 'classica_F') && LARGOS[o.k]; if (!L) return; L.forEach((d) => { const x = Math.floor(o.x) + d, y = o.y; if (!g[y] || (g[y][x] !== FLOOR && g[y][x] !== RUG)) return; const v = g[y][x]; g[y][x] = CABINET; const n2 = conta(); if (n2 !== n - 1) { g[y][x] = v; return; } n = n2; c.skip.add(x + ',' + y); }); });
}
function monta(m, lista) {
  try { arrumaPlantas(m); } catch (e) {}
  try { if (m.id === 'sede') sede(m); else if (NOVOS[m.id]) NOVOS[m.id](m); else { editor(m); if (NATAL) natalAuto(m); } if (ANO && m.id !== 'sede') anoNovo(m); } catch (e) { console.warn('cenario', m.id, e); editor(m); }
  try { aplicaEd(m, lista); } catch (e) { console.warn('edicao', m.id, e); }
  try { firmaBases(m); } catch (e) { console.warn('bases', m.id, e); }
  desks(m); faces(m);
}
// monta o mapa de novo do zero (depois de uma edição): volta a grade original, refaz tudo e joga fora o que estava guardado
function remonta(m, lista) {
  const g0 = G0.get(m.id); if (!g0) return; g0.forEach((r, j) => { for (let i = 0; i < r.length; i++) m.g[j][i] = r[i]; });
  monta(m, lista);
  ['_portas', '_placas', '_jan', '_jg', '_jgN', '_objs', '_objsK', '_cartazes'].forEach((k) => { delete m[k]; });
  try { refaz(m); } catch (e) { baseCache = null; cur = null; }
}
S.MAPS.forEach((m) => monta(m));
// busca a versão mais nova das edições (a guardada neste aparelho já entrou acima, sem esperar a rede)
(function buscaEd() {
  const CFG = window.SALINHA_CONFIG || {}; if (!CFG.supabaseUrl || !CFG.supabaseKey) return;
  fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_mapa_edicoes', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: '{}' })
    .then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d || typeof d !== 'object') return;
      const mudou = S.MAPS.filter((m) => JSON.stringify((d[m.id] || {}).d || []) !== JSON.stringify((ED[m.id] || {}).d || []));
      ED = d; try { localStorage.setItem('salinha.mapaEd', JSON.stringify(d)); } catch (e) {}
      mudou.forEach((m) => { if (!(window.SALINHA_EDITOR && window.SALINHA_EDITOR.aberto && window.SALINHA_EDITOR.aberto(m.id))) remonta(m); });
    }).catch(() => {});
})();

/* ---------- para onde vira quem senta ---------- */
// para onde aponta uma cadeira pelo nome do desenho (_F de frente, _B de costas, _L/_R de lado)
function dirDoDesenho(k) { const b = String(k || '').split('~')[0]; return /_F$/.test(b) ? 'down' : /_B$/.test(b) ? 'up' : /_L$/.test(b) ? 'left' : /_R$/.test(b) ? 'right' : null; }
function seat(m, x, y, t) {
  if (t === SOFA) return (m.cena && m.cena.face[x + ',' + y]) || 'down';
  const vv = m.cena && m.cena.vira && m.cena.vira[x + ',' + y]; if (vv) return vv;                     // virado à mão (editor de mapa)
  const dd = m.cena && m.cena.dirs && m.cena.dirs[x + ',' + y]; if (dd) return dd;
  const at = (a, b) => (m.g[b] || [])[a], f = (a, b) => { const v = at(a, b); return v === DESK || v === TABLE || v === COUNTER; };
  if (f(x, y - 1)) return 'up'; if (f(x, y + 1)) return 'down'; if (f(x - 1, y)) return 'left'; if (f(x + 1, y)) return 'right';
  const z = m.zones.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  return z && /^Audit/.test(z.name) ? 'up' : 'down';
}
function chairKey(m, x, y) {
  const at = (a, b) => (m.g[b] || [])[a], near = (t) => at(x, y - 1) === t || at(x, y + 1) === t || at(x - 1, y) === t || at(x + 1, y) === t, d = seat(m, x, y, CHAIR);
  if (near(COUNTER)) return m.cena && m.cena.comida ? 'rstool' : 'bstool';
  if (near(DESK)) return (m.cena && m.cena.gamer ? 'gch_' : 'ochair_') + LET[d];
  if (near(TABLE)) return m.cena && m.cena.comida && (d === 'down' || d === 'up') ? 'rchair_' + LET[d] : 'dchair_' + LET[d];
  return d === 'up' ? 'audB' : 'dchair_F';
}

/* ---------- cor de cada móvel conforme a paleta do cômodo (variações "<sprite>~<cor>" no atlas) ---------- */
function tinge(m, k, x, y) {
  const es = m.cena && m.cena.estilos; if (!es || !AT) return k;
  const b = k.split('~')[0], campo = /^(sofa_|armch_)/.test(b) ? 'sofa' : /^(ochair_|gch_)/.test(b) ? 'cadeira' : b === 'audB' ? 'aud' : b === 'puff' ? 'pufe' : (b === 'rteal' || b === 'rcoral') ? 'tapete' : null;
  if (!campo) return k;
  const e = es.find((q) => q[campo] && x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (!e) return k;      // vale a primeira área que define essa cor
  let cor = e[campo]; if (!cor) return k; if (Array.isArray(cor)) cor = pick(cor, Math.floor(x), Math.floor(y));
  if (cor === 'base') return b;
  return AT[b + '~' + cor] ? b + '~' + cor : k;
}
const estiloEm = (c, x, y) => { const L = (c.estilos || []).filter((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); return L.length ? Object.assign({}, ...L.slice().reverse()) : undefined; };
/* ---------- lista do que desenhar em cada mapa ---------- */
function scene(m) {
  const c = m.cena; if (c.objs) return c;
  const g = m.g, at = (x, y) => (g[y] || [])[x], objs = c.extra.slice(), wall = c.wall.slice(), floor = [], tables = [], seen = new Set();
  const key = (x, y) => x + ',' + y, free = (x, y) => !c.skip.has(key(x, y)) && !seen.has(key(x, y));
  const add = (k, x, y, o) => objs.push(Object.assign({ k, x, y }, o));
  const cafe = !!m.theme && m.theme.wallTop === '#553a2c';
  const zone = (x, y) => m.zones.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  // tapetes: cada mancha de tapete (com os móveis encostados nela) vira um tapete só
  const rg = (x, y) => { const v = at(x, y); return v === RUG || ((v === SOFA || v === TABLE || v === PUFF) && (at(x, y - 1) === RUG || at(x, y + 1) === RUG || at(x - 1, y) === RUG || at(x + 1, y) === RUG)); };
  const rs = new Set();
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!rg(x, y) || rs.has(key(x, y))) continue;
    let x0 = x, x1 = x, y0 = y, y1 = y; const st = [[x, y]]; rs.add(key(x, y));
    while (st.length) {
      const [a, b] = st.pop(); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { if (rg(a + i, b + j) && !rs.has(key(a + i, b + j))) { rs.add(key(a + i, b + j)); st.push([a + i, b + j]); } });
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    floor.push(w === 1 || h === 1 ? { k: 'runner', x: x0, y: y0, w, h, rot: w === 1 } : { k: h <= 4 ? pick(['rteal', 'rcoral'], x0, y0) : 'rteal', natalK: pick(['xr_red', 'xr_green', 'xr_plaid'], x0, y0), x: x0, y: y0, w, h, nine: 1 });
  }
  c.floor.forEach((f) => floor.push(f));
  const temTapete = (f) => (c.estilos || []).some((q) => q.tapete && f.x >= q.x && f.x < q.x + q.w && f.y >= q.y && f.y < q.y + q.h);
  if (NATAL && !c.semNatal) floor.forEach((f) => { if ((f.k === 'rteal' || f.k === 'rcoral') && temTapete(f)) { f.k = tinge(m, f.k, f.x, f.y); return; } f.k = f.natalK || { rteal: 'xr_green', rcoral: 'xr_red', runner: 'xr_runner' }[f.k] || f.k; });
  else floor.forEach((f) => { f.k = ANO && f.k === 'runner' ? 'xr_runner' : tinge(m, f.k, f.x, f.y); });      // a passadeira vermelha do auditório fica também no Ano Novo
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = g[y][x]; if (!free(x, y)) continue;
    const run = () => { let n = 1; while (at(x + n, y) === t && free(x + n, y)) n++; for (let i = 0; i < n; i++) seen.add(key(x + i, y)); return n; };
    if (t === DESK) {
      if (!c.off.has(key(x, y))) { const e = (c.estilos || []).find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h && q.mesa); let dk = pick((e && e.mesa) || ['deskpc', 'deskpc', 'desklap'], x, y) + (at(x, y - 1) === CHAIR && at(x, y + 1) !== CHAIR ? '_B' : '_F'); if (!AT[dk]) dk = /_B$/.test(dk) ? 'deskpc_B' : 'deskpc_F'; add(dk, x + 0.5, y);
        const hv = hash(x * 7 + 3, y * 13 + 5) % 10;
        if (hv < 6 && /^desk(pc|lap)_F$/.test(dk)) { const pr = ['succ', 'mug', 'books', 'papers', 'succ', 'penc'][hash(x + 11, y + 2) % 6]; add(pr, x + (hv % 2 ? 0.2 : 0.8), y, { b: y + 0.42, prop: 1, w: pr === 'books' || pr === 'papers' ? 0.3 : 0.22 }); } }
      else if (c.fillr.has(key(x, y))) add(pick(['file2', 'pl3', 'file4'], x, y), x + 0.62, y);
    }
    else if (t === CHAIR) {
      let ck = chairKey(m, x, y); const e = estiloEm(c, x, y);
      if (e && e.modelo && /^ochair_/.test(ck) && AT[e.modelo + ck.slice(6)]) ck = e.modelo + ck.slice(6);                 // outro modelo de cadeira de trabalho (mesh, couro)
      else if (e && e.audModelo && ck === 'audB' && AT[e.audModelo]) ck = e.audModelo;                                      // poltrona de auditório nova
      else if (e && e.banqueta && /^(bstool|rstool)$/.test(ck) && AT[e.banqueta]) ck = e.banqueta;                          // banqueta do balcão
      else ck = tinge(m, ck, x, y);
      add(ck, x + 0.5, y, { dy: 0.12, nofg: 1 });   // assento nunca na camada da frente fixa: o encosto só cobre quem está sentado nele (ver encosto())
    }
    else if (t === PLANT) add(pick(PLANTS, x, y), x + 0.5, y);
    else if (t === PUFF) add(tinge(m, 'puff', x, y), x + 0.5, y, { dy: 0.14, nofg: 1 });
    else if (t === MAT) {   // capacho na porta: o de Natal só na entrada principal (porta do lugar onde se nasce); nas outras, capachos lisos de cores diferentes
      const n = run(), sp = m.spawn || [], perto = sp.length && Math.abs(x + n / 2 - sp[0]) < 4 && Math.abs(y - sp[1]) < 8;
      const k = NATAL && perto ? 'xmat' : ANO && perto ? 'an_capacho' : pick(['capacho_a', 'capacho_b', 'capacho_c', 'capacho_d'], x, y), r = AT[k];
      if (r) { const h = 0.8, w = Math.min(n - 0.12, h * r[2] / r[3]); floor.push({ k, x: x + n / 2 - w / 2, y: y + 0.1, w, h }); }
    }   // capacho na proporção do desenho, centrado na porta
    else if (t === COOLER) add('cooler_F', x + 0.5, y);
    else if (t === PRINTER) add('copier_F', x + 0.5, y);
    else if (t === CABINET) add(pick(['file4', 'locker', 'file2', 'shelf_F'], x, y), x + 0.5, y);
    else if (t === VENDING) add('vend_F', x + 0.5, y);
    else if (t === LAMP) { add('lamp_F', x + 0.5, y); c.glow.push([x + 0.5, y - 0.1, 1.4]); }
    else if (t === SOFA) {
      const d = c.face[key(x, y)] || 'down', n = run(), o = { nofg: 1 }; let i = 0;
      if (n > 1) while (n - i >= 2) { add(tinge(m, 'sofa_' + (d === 'up' ? 'B' : 'F'), x + i, y), x + i + 1, y, o); i += 2; }
      if (i < n) add(tinge(m, 'armch_' + LET[d], x + i, y), x + i + 0.5, y, o);
    } else if (t === COUNTER) {
      const n = run(), z = zone(x, y);
      if (cafe || n >= 6 || (z && /Caf/.test(z.name))) {
        let stools = false; for (let i = 0; i < n; i++) if (at(x + i, y + 1) === CHAIR) stools = true;    // quem senta fica do lado de cá: mostra o lado liso do balcão
        let i = 0; while (n - i >= 2) { add('sinkc_' + (stools ? 'B' : 'F'), x + i + 1, y); i += 2; }
        if (i < n) add('fridge', x + i + 0.5, y);
      } else if (n >= 3) {
        const l = Math.floor((n - 3) / 2); add('recep_F', x + n / 2, y);
        for (let i = 0; i < n; i++) if (i < l || i >= l + 3) add('plant_F', x + i + 0.5, y, { w: 0.6 });
      } else if (n === 2) add('recep_F', x + 1, y, { w: 1.95 }); else add('rtable_F', x + 0.5, y);
    } else if (t === SHELF) {
      const n = run(); let i = 0;
      while (i < n) { add(cafe && i % 2 ? 'rack_F' : 'shelf_F', x + i + 0.5, y, { w: 1.02 }); i++; }
    } else if (t === BOARD) { const n = run(); wall.push({ k: 'cork', x: x + n / 2, y }); }
    else if (t === TV) {
      const n = run(); wall.push({ k: 'chart', x: x + n / 2, y });
      if (n >= 5) { wall.push({ k: 'wmap', x: x + 1, y }); wall.push({ k: 'clock', x: x + n - 1, y }); }
    } else if (t === PICTURE) { seen.add(key(x, y)); wall.push({ k: pick(NATAL ? ['xpaint', 'mount', 'xpaint', 'geo'] : ['mount', 'geo', 'wmap', 'mirror'], x, y), x: x + 0.5, y }); }
    else if (t === TABLE) {
      let w = 1, h = 1; while (at(x + w, y) === TABLE && free(x + w, y)) w++;
      for (;;) { let all = true; for (let i = 0; i < w; i++) if (at(x + i, y + h) !== TABLE || !free(x + i, y + h)) all = false; if (!all) break; h++; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) seen.add(key(x + i, y + j));
      if (w === 1 && h === 1) {
        const ch = at(x - 1, y) === CHAIR || at(x + 1, y) === CHAIR || at(x, y - 1) === CHAIR || at(x, y + 1) === CHAIR;
        const e1 = estiloEm(c, x, y); add(e1 && e1.mesinha && AT[e1.mesinha] ? e1.mesinha : 'rtable_F', x + 0.5, y, e1 && e1.mesinha && AT[e1.mesinha] ? null : { w: (at(x - 1, y) === SOFA || at(x + 1, y) === SOFA) ? 0.8 : ch ? 1.15 : 1.1 });   // entre duas poltronas a mesinha é menor, para não encostar nelas   // mesinha redonda na proporção das cadeiras e dos sofás
      } else if (w === 2 && h === 2) {
        add('rtable_F', x + 1, y + 1, { w: 1.9, fh: 2 }); add(pick(ANO ? ['an_balde', 'an_tacas'] : NATAL ? ['dtree', 'panettone', 'ghouse', 'candle'] : ['succ', 'cake', 'fruit', 'mug'], x, y), x + 1, y, { b: y + 0.95, prop: 1 });
      } else {
        tables.push({ x, y, w, h });
        const top = y + 0.04 + h - 0.5, big = (k) => (AT[k] ? AT[k][2] / D * 1.5 : null);   // frente do tampo; enfeites da mesa 50% maiores para dar para ver
        if (w >= 3) {
          // mesa grande: um "lugar" arrumado na frente de cada cadeira (perto da borda de quem senta) e um centro de mesa no meio
          const lugarN = [['laptop'], ['papers', 'penc'], ['tablet', 'copo_viagem'], ['papers', 'mug'], ['laptop', 'mug'], ['books'], ['tablet'], ['papers', 'copo_viagem']];
          const lugarX = ANO ? [['laptop'], ['an_tacas'], ['papers', 'penc'], ['an_chapeu'], ['tablet'], ['laptop', 'mug'], ['an_corneta'], ['papers', 'mug']] : NATAL ? [['laptop'], ['papers', 'penc'], ['tablet', 'choc'], ['papers', 'mug'], ['laptop', 'mug'], ['books'], ['card'], ['papers', 'copo_viagem']] : lugarN;
          const lugarC = [['pizza'], ['cake', 'mug'], ['fruit'], ['pizza', 'mug'], ['cake']];
          const zr = m.id === 'sede' && zone(x, y), farta = !!(zr && /^Reuni.o [AB]$/.test(zr.name));      // Reunião A e B: mesa completa, um lugar arrumado na frente de cada cadeira (o dono prefere assim)
          const lugares = c.comida ? lugarC : farta && ANO ? lugarN.slice(0, 5).concat([['an_tacas'], ['books'], ['papers', 'copo_viagem']]) : lugarX;
          const poe = (lista, cx, b, s) => lista.forEach((k, n) => add(k, cx + (lista.length > 1 ? (n ? 0.2 : -0.12) * s : 0), y, { b: b + (n ? 0.05 : 0), prop: 1 }));
          for (let i = 0; i < w; i++) {
            const cx = x + i + 0.5;
            // escritório: um item só, em lugares alternados (em cima nos pares, embaixo nos ímpares), para a mesa não ficar entulhada
            const so = (l) => (c.comida || farta ? l : [l[0]]), cima = c.comida || farta || i % 2 === 0, baixo = c.comida || farta || i % 2 === 1;
            if (cima && at(x + i, y - 1) === CHAIR) poe(so(pick(lugares, x + i, y)), cx, y + 0.42, 1);
            if (baixo && h > 1 && at(x + i, y + h) === CHAIR) poe(so(pick(lugares, x + i + 7, y + 3)), cx, top - 0.04, -1);
          }
          if (h > 1) {   // centro de mesa: no meio, e nas mesas compridas mais dois nas pontas
            const meio = top - (h - 1) * 0.5 - 0.22, cent = c.comida ? ['fruteira', 'chaleira'] : ANO ? ['an_balde', 'phone'] : NATAL ? ['dtree', 'phone', 'succ', 'candle'] : ['succ', 'fruteira', 'phone'];
            if (w >= 5 && farta) { add(NATAL ? 'dtree' : ANO ? 'an_balde' : 'phone', x + w / 2, y, { b: meio, prop: 1, w: ANO ? 0.52 : undefined }); add(NATAL || ANO ? 'phone' : cent[1], x + w * 0.22, y, { b: meio, prop: 1 }); add(NATAL ? 'candle' : 'succ', x + w * 0.78, y, { b: meio, prop: 1 }); }
            else if (w >= 5 && c.comida) { add('fruteira', x + w / 2, y, { b: meio, prop: 1 }); add(cent[1], x + w * 0.22, y, { b: meio, prop: 1 }); add(cent[0], x + w * 0.78, y, { b: meio, prop: 1 }); }
            else if (w >= 5) { add(ANO ? 'an_balde' : NATAL ? 'dtree' : 'succ', x + w * 0.3, y, { b: meio, prop: 1 }); add('phone', x + w * 0.7, y, { b: meio, prop: 1 }); }   // dois centros de mesa, sem amontoar
            else add(cent[0], x + w / 2, y, { b: meio, prop: 1 });
          }
        }
        else add(pick(ANO ? ['an_tacas', 'an_balde', 'succ', 'an_chapeu'] : NATAL ? ['dtree', 'cookies', 'panettone', 'candle', 'globe'] : ['succ', 'mug', 'books', 'cake', 'fruit'], x, y), x + w / 2, y, { b: top - 0.08, prop: 1 });
        objs.forEach((o) => { if (o.prop && o.y === y && o.x > x && o.x < x + w && o.w == null) { o.w = o.k === 'an_balde' ? 0.55 : big(o.k); o.grande = 1; } });
      }
    }
  }
  // itens em cima das mesas: um tamanho só para cada coisa, na proporção da mesa e um do outro (nas mesas de reunião, um pouco maiores para dar para ver)
  objs.forEach((o) => { if (o.prop && TAM_MESA[o.k]) o.w = TAM_MESA[o.k] * 1.35 * (o.grande ? 1.15 : 1); });   // todos 35% maiores, mantendo a proporção entre eles
  // ordem de desenho: de trás para a frente pela linha do chão; o editor pode empurrar um objeto para a frente ou para trás (c.zT)
  objs.forEach((o) => { o.bot = (o.b != null ? o.b + 0.6 + (o.z || 0) : o.y + 1) + (c.zT && !o.prop ? (c.zT[chaveTam(o)] || 0) * 0.3 : 0) + (!o.prop && o.dy > 0.5 ? 0.02 : 0); });   // o que foi posto em cima de uma mesa (dy alto) é desenhado depois dela
  objs.sort((a, b) => a.bot - b.bot || a.x - b.x);
  // mapa "limpo" para o desenho de base: só piso, paredes, janelas e capachos
  const g2 = g.map((r) => r.map((t) => t === WALL || t === WINDOW || t === MAT ? t : t === BOARD || t === TV || t === PICTURE ? WALL : FLOOR));
  c.objs = objs; c.walls = wall; c.floors = floor; c.tables = tables;
  c.strip = { id: m.id, w: m.w, h: m.h, g: g2, theme: m.theme, zones: m.zones };
  return c;
}

/* ---------- desenho ---------- */
const TAM_MESA = { mug: 0.22, penc: 0.2, succ: 0.24, papers: 0.32, books: 0.32, phone: 0.45, card: 0.26, plush: 0.32, globe: 0.28, gman: 0.24, candle: 0.26, dtree: 0.34,
  ghouse: 0.42, panettone: 0.36, cookies: 0.42, cake: 0.45, fruit: 0.42, pizza: 0.5, turkey: 0.6, toast: 0.42, choc: 0.24, sgift: 0.28, bowl: 0.38, gift1: 0.32, laptop: 0.42, tablet: 0.28, copo_viagem: 0.17, fruteira: 0.42, chaleira: 0.3, fone: 0.3 };
// correção de tamanho de alguns desenhos, para ficarem na proporção certa entre si e com o boneco (corpo = 1,45 quadradinho)
const ESCALA = { dchair_F: 1.22, dchair_B: 1.22, dchair_L: 1.22, dchair_R: 1.22, cabideiro: 1.4, purifier: 1.35, file4: 1.2, server: 1.45, mic: 1.35, lamp_F: 1.15,
  foos: 0.78, prancha_a: 1.45, prancha_b: 1.45, banq_F: 1.25, banq_B: 1.25, bstool: 1.25, geladeira2: 1.1, geladeira_r: 1.1, vend_F: 1.08, locker: 1.15,
  sofa_lan: 0.82, bistro2: 1.2, xadrez2: 1.18, mesa_xicaras: 1.3, aud_B: 1.15, coqueiro: 1.25, coqueiro2: 1.25 };
let LIM_W = 0;
// tamanho mudado pelo editor de mapa: fator por quadradinho de origem do objeto (m.cena.tamT), aplicado na hora de desenhar
let TAM_T = null;
const chaveTam = (o) => Math.floor(o.x - (o.fw || 1) / 2 + 0.499) + ',' + Math.round(o.y);
const RECUO = { dchair_R: -0.2, dchair_L: 0.2, rchair_R: -0.2, rchair_L: 0.2 };
function rect(o) {
  const r = AT[o.spr || o.k] || AT[o.k]; if (!r) return null;   // o.spr: outra cor do mesmo objeto (o tipo, para jogar, continua o.k)
  if (r[4] != null && !IM(r)) { pedePg(r[4]); return null; }
  const base = String(o.spr || o.k).split('~')[0], w = (o.w || r[2] / D) * (ESCALA[base] || 1) * ((TAM_T && !o.prop && TAM_T[chaveTam(o)]) || 1), h = w * r[3] / r[2], b = o.b != null ? o.b : o.y + 1 - (o.dy == null ? 0.07 : o.dy);
  let l = o.x - w / 2 + (RECUO[base] || 0), t = b - h;                                   // nada cortado pela beirada do mapa: o que passa um pouco volta para dentro
  if (t < 0 && t > -0.5) t = 0; if (l < 0 && l > -0.5) l = 0; else if (LIM_W && l + w > LIM_W && l + w < LIM_W + 0.5) l = LIM_W - w;
  return { r, l, t, w, h };
}
function sprite(c, o) { const q = rect(o); if (q) c.drawImage(IM(q.r), q.r[0], q.r[1], q.r[2], q.r[3], q.l, q.t, q.w, q.h); }
// Tapete de qualquer tamanho sem distorcer: cantos no tamanho original, bordas e miolo repetidos (não esticados)
// e, no tapete de flocos, os flocos pequenos carimbados de novo com o mesmo espaçamento do desenho.
let NV = {};
function ladrilha(c, sx, sy, sw, sh, x, y, w, h, uw, uh) {
  if (w <= 0 || h <= 0) return;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const nx = Math.max(1, Math.round(w / uw)), ny = Math.max(1, Math.round(h / uh)), tw = w / nx, th = h / ny;   // cópias inteiras, com ajuste mínimo
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) c.drawImage(img, sx, sy, sw, sh, x + i * tw - 0.004, y + j * th - 0.004, tw + 0.008, th + 0.008);
  c.restore();
}
function nine(c, r, x, y, w, h, k) {
  const meta = NV[k] || {}, C = meta.c || Math.round(Math.min(r[2], r[3]) * 0.24), q = Math.min(1, (w / 2.2) / (C / D), (h / 2.2) / (C / D)), dc = C / D * q;
  const sw = r[2] - 2 * C, sh = r[3] - 2 * C, uw = sw / D * q, uh = sh / D * q;
  if (meta.mio) {                                                                                       // miolo liso + o enfeite do meio uma vez só
    const L = meta.liso, M = meta.mio, mw = M[2] / D * q, mh = M[3] / D * q;
    c.drawImage(img, r[0] + L[0], r[1] + L[1], 2, 2, x + dc - 0.004, y + dc - 0.004, w - 2 * dc + 0.008, h - 2 * dc + 0.008);
    if (mw < w - 2 * dc && mh < h - 2 * dc) c.drawImage(img, r[0] + M[0], r[1] + M[1], M[2], M[3], x + w / 2 - mw / 2, y + h / 2 - mh / 2, mw, mh);
  } else ladrilha(c, r[0] + C, r[1] + C, sw, sh, x + dc, y + dc, w - 2 * dc, h - 2 * dc, uw, uh);           // miolo
  ladrilha(c, r[0] + C, r[1], sw, C, x + dc, y, w - 2 * dc, dc, uw, dc);                                       // borda de cima
  ladrilha(c, r[0] + C, r[1] + r[3] - C, sw, C, x + dc, y + h - dc, w - 2 * dc, dc, uw, dc);                   // de baixo
  ladrilha(c, r[0], r[1] + C, C, sh, x, y + dc, dc, h - 2 * dc, dc, uh);                                       // esquerda
  ladrilha(c, r[0] + r[2] - C, r[1] + C, C, sh, x + w - dc, y + dc, dc, h - 2 * dc, dc, uh);                   // direita
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => c.drawImage(img, r[0] + i * (r[2] - C), r[1] + j * (r[3] - C), C, C, x + i * (w - dc) - 0.004, y + j * (h - dc) - 0.004, dc + 0.008, dc + 0.008));
  const st = meta.st && AT[meta.st];
  if (st) {
    const sw2 = st[2] / D * q, sh2 = st[3] / D * q, ins = meta.in / D * q, sp = meta.sp / D * q;
    const carimba = (cx, cy) => c.drawImage(img, st[0], st[1], st[2], st[3], cx - sw2 / 2, cy - sh2 / 2, sw2, sh2);
    const fila = (a0, len, f) => { const n = Math.max(1, Math.round(len / sp)); for (let i = 0; i < n; i++) f(a0 + (i + 0.5) * len / n); };
    fila(x + dc, w - 2 * dc, (cx) => { carimba(cx, y + ins); carimba(cx, y + h - ins); });
    fila(y + dc, h - 2 * dc, (cy) => { carimba(x + ins, cy); carimba(x + w - ins, cy); });
  }
}
// Tapete retangular desenhado no tamanho exato: vinho com faixa creme e franja, nítido em qualquer tamanho.
function tapeteVinho(c, f) {
  const L = 0.05, x = f.x + 0.15, y = f.y + 0.06, w = f.w - 0.3, h = f.h - 0.12;
  const ret = (a, b, ww, hh, cor) => { c.fillStyle = cor; c.fillRect(a, b, ww, hh); };
  for (let b = y + 0.08; b < y + h - 0.05; b += 0.14) { ret(x - 0.14, b, 0.12, 0.05, '#efe3cf'); ret(x + w + 0.02, b, 0.12, 0.05, '#efe3cf'); }   // franja
  ret(x - L, y - L, w + 2 * L, h + 2 * L, '#1d1b22');
  ret(x, y, w, h, '#8e2433');
  ret(x + 0.16, y + 0.16, w - 0.32, h - 0.32, '#efe3cf');
  ret(x + 0.24, y + 0.24, w - 0.48, h - 0.48, '#a3303f');
  ret(x + 0.24, y + 0.24, w - 0.48, 0.05, '#c2495a');
  c.strokeStyle = '#e2b34a'; c.lineWidth = 0.035; c.strokeRect(x + 0.42, y + 0.42, w - 0.84, h - 0.84);
  (f.mesas || [x + w * 0.25, x + w * 0.75]).forEach((cx) => { const cy = y + h / 2;           // losango sob cada mesa
    c.fillStyle = '#8e2433'; c.beginPath(); c.moveTo(cx, cy - 0.55); c.lineTo(cx + 0.9, cy); c.lineTo(cx, cy + 0.55); c.lineTo(cx - 0.9, cy); c.closePath(); c.fill();
    c.strokeStyle = '#e2b34a'; c.stroke(); });
}
// Palco do auditório desenhado no tamanho da área: tablado de tábuas, quina iluminada, frente com painéis,
// escada de dois degraus no meio. Mesma paleta e contorno escuro da arte da Salinha, nítido em qualquer zoom.
function palco(c, f) {
  const L = 0.05, x = f.x, y = f.y, w = f.w, h = f.h, fr = 0.55, topo = h - fr;
  const ret = (a, b, ww, hh, cor) => { c.fillStyle = cor; c.fillRect(a, b, ww, hh); };
  ret(x - 0.05, y + h - 0.02, w + 0.1, 0.16, 'rgba(22,32,48,.22)');                          // sombra no chão
  ret(x - L, y - L, w + 2 * L, h + 2 * L, '#1d1b22');                                       // contorno
  ret(x, y, w, topo, '#b8693a');                                                             // tablado
  for (let a = y + 0.3, n = 0; a < y + topo - 0.05; a += 0.3, n++) {                         // tábuas com emendas alternadas
    ret(x, a, w, 0.035, '#9c5530'); const off = (n % 2) * 1.1;
    for (let b = x + 0.7 + off; b < x + w - 0.3; b += 2.2) ret(b, a - 0.265, 0.035, 0.265, '#9c5530');
  }
  ret(x, y, w, 0.06, '#cf8350');                                                             // fundo do tablado
  for (let a = y + 0.035, n = 0; a < y + topo - 0.3; a += 0.3, n++) for (let b = x + (n % 3) * 0.9, m = 0; b < x + w; b += 2.2, m++) if ((n + m) % 3 === 0) ret(b + 0.05, a, Math.min(1.0, x + w - b - 0.05), 0.265, '#c2733f');   // tábuas mais claras soltas
  const cx = x + w / 2, cw = Math.min(5.2, w * 0.5);                                         // passadeira vinho no centro do palco
  ret(cx - cw / 2 - L, y + 0.55 - L, cw + 2 * L, topo - 0.55 + L, '#1d1b22'); ret(cx - cw / 2, y + 0.55, cw, topo - 0.55, '#8e2433');
  ret(cx - cw / 2 + 0.12, y + 0.67, cw - 0.24, topo - 0.79, '#a3303f'); ret(cx - cw / 2, y + 0.55, cw, 0.05, '#c2495a');
  c.strokeStyle = '#e2b34a'; c.lineWidth = 0.035; c.strokeRect(cx - cw / 2 + 0.2, y + 0.75, cw - 0.4, topo - 0.95);
  ret(x, y + topo - 0.1, w, 0.1, '#f0b874');                                                 // quina da frente iluminada
  ret(x, y + topo, w, fr, '#6b3a27');                                                        // frente
  ret(x, y + topo, w, 0.05, '#4e2a1d');
  for (let b = x + 0.2; b + 0.8 <= x + w - 0.15; b += 1) { ret(b, y + topo + 0.12, 0.8, fr - 0.22, '#7a4530'); ret(b, y + topo + 0.12, 0.8, 0.04, '#8d5238'); }   // painéis
  for (let b = x + 0.45; b < x + w - 0.2; b += 0.9) {                                       // luzinhas da ribalta na quina
    if (Math.abs(b - (x + w / 2)) < 1.4) continue;
    ret(b - 0.09, y + topo - 0.16, 0.18, 0.12, '#1d1b22'); ret(b - 0.06, y + topo - 0.14, 0.12, 0.07, '#ffe9a6');
    c.fillStyle = 'rgba(255,226,140,.22)'; c.beginPath(); c.ellipse(b, y + topo - 0.3, 0.32, 0.16, 0, 0, 7); c.fill();
  }
  const sw = 2.4, sx = x + w / 2 - sw / 2;                                                    // escada
  ret(sx - L, y + topo - 0.12 - L, sw + 2 * L, fr + 0.12 + 2 * L, '#1d1b22');
  ret(sx, y + topo - 0.12, sw, 0.3, '#a85f35'); ret(sx, y + topo - 0.12, sw, 0.06, '#e2a86a');
  ret(sx, y + topo + 0.18, sw, 0.08, '#5a3122');
  ret(sx + 0.2, y + topo + 0.18, sw - 0.4, 0.22, '#a85f35'); ret(sx + 0.2, y + topo + 0.18, sw - 0.4, 0.05, '#e2a86a');
  ret(sx + 0.2, y + topo + 0.4, sw - 0.4, fr - 0.4, '#5a3122');
}
// pista azul-noite do Ano Novo: placas em dois tons, moldura dourada, estrelas e papel picado caído (em pixels, no tamanho exato)
function pistaAno(c, f) {
  const u = 3 / 128, W = Math.round(f.w / u), H = Math.round(f.h / u), r = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(f.x + x * u, f.y + y * u, w * u + 0.002, h * u + 0.002); };
  const placa = (a, cor) => { for (let i = 0; i < 6; i++) r(a + 6 - i, a + i, W - 2 * (a + 6 - i), 1, cor); r(a, a + 6, W - 2 * a, H - 2 * a - 12, cor); for (let i = 0; i < 6; i++) r(a + 6 - i, H - a - 1 - i, W - 2 * (a + 6 - i), 1, cor); };
  placa(0, '#261c22'); placa(1, '#be7a22'); placa(2, '#ebac34'); placa(4, '#7a4816'); placa(5, '#262e5c');
  const T = 1 / u / 2; for (let j = 0; j < f.h * 2; j++) for (let i = 0; i < f.w * 2; i++) { const x = Math.round(i * T), y = Math.round(j * T), w = Math.round((i + 1) * T) - x, h = Math.round((j + 1) * T) - y; if (x < 8 || y < 8 || x + w > W - 8 || y + h > H - 8) continue; r(x, y, w, h, '#1f2750'); r(x + 1, y + 1, w - 1, h - 1, (i + j) % 2 ? '#2b356a' : '#313d78'); r(x + 1, y + 1, w - 1, 1, (i + j) % 2 ? '#36427f' : '#3e4b8e'); if ((i * 5 + j * 3) % 7 === 0) { const a = x + (w >> 1), b = y + (h >> 1); r(a - 2, b, 5, 1, '#ffd460'); r(a, b - 2, 1, 5, '#ffd460'); r(a, b, 1, 1, '#fff3b8'); } }
  for (let i = 0; i < 150; i++) { const h = hash(i * 13, i * 7 + 3), x = 9 + h % (W - 20), y = 9 + (h >> 9) % (H - 20); r(x, y, 1 + (h >> 5) % 2, 1 + (h >> 7) % 2, ['#ffd460', '#ffffff', '#bccade', '#f8c8ba'][h % 4]); }
}
function floorPiece(c, f) {
  if (f.palco) { palco(c, f); return; }
  if (f.tapete) { tapeteVinho(c, f); return; }
  if (f.pista) { pistaAno(c, f); return; }
  if (f.k === 'azulejo') {                                   // piso de banheiro: quadradinhos claros, desenhados aqui mesmo
    for (let j = 0; j < f.h * 2; j++) for (let i = 0; i < f.w * 2; i++) { c.fillStyle = (i + j) % 2 ? '#d9e2ea' : '#f2f6f9'; c.fillRect(f.x + i / 2, f.y + j / 2, 0.505, 0.505); }
    return;
  }
  if (tapKit(f.k)) { tapete2(c, f); return; }
  const r = AT[f.k]; if (!r) return;
  if (r[4] != null) { const im = IM(r); if (im) c.drawImage(im, r[0], r[1], r[2], r[3], f.x, f.y, f.w, f.h); else pedePg(r[4]); return; }
  if (f.tile) {
    c.save(); c.beginPath(); if (c.roundRect) c.roundRect(f.x, f.y, f.w, f.h, 0.35); else c.rect(f.x, f.y, f.w, f.h); c.clip();
    for (let j = 0; j < f.h; j += 2) for (let i = 0; i < f.w; i += 2) c.drawImage(img, r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2, f.x + i - 0.004, f.y + j - 0.004, 2.008, 2.008);
    c.restore(); c.strokeStyle = 'rgba(38,55,70,.55)'; c.lineWidth = 0.06; c.beginPath(); if (c.roundRect) c.roundRect(f.x, f.y, f.w, f.h, 0.35); else c.rect(f.x, f.y, f.w, f.h); c.stroke();
  } else if (f.rot) {          // passadeira em pé: desenha deitada e gira, sem esticar os enfeites
    c.save(); c.translate(f.x + f.w / 2, f.y + f.h / 2); c.rotate(Math.PI / 2); nine(c, r, -f.h / 2 + 0.1, -f.w / 2 + 0.08, f.h - 0.2, f.w - 0.16, f.k); c.restore();
  } else if (f.three) {
    const k = f.h / (r[3] / D), a = Math.round(r[2] * 0.3), mid = (r[2] - 2 * a) / D * k, side = (f.w - mid) / 2;
    c.drawImage(img, r[0], r[1], a, r[3], f.x, f.y, side + 0.01, f.h);
    c.drawImage(img, r[0] + a, r[1], r[2] - 2 * a, r[3], f.x + side, f.y, mid, f.h);
    c.drawImage(img, r[0] + r[2] - a, r[1], a, r[3], f.x + side + mid - 0.01, f.y, side + 0.01, f.h);
  } else if (f.nine) nine(c, r, f.x + 0.06, f.y + 0.06, f.w - 0.12, f.h - 0.12, f.k);
  else c.drawImage(img, r[0], r[1], r[2], r[3], f.x, f.y, f.w, f.h);
}
// Mesa grande de reunião desenhada no tamanho exato da área (antes era um desenho esticado: contorno grosso e
// proporção errada). Mesma paleta e mesmo contorno da arte: tampo de tábuas, borda da frente, saia e pés.
function table(c, t) {
  const L = 0.045, x = t.x + 0.06, w = t.w - 0.12, y = t.y + 0.04, topo = t.h - 0.5, by = y + topo;
  const ret = (a, b, ww, hh, cor) => { c.fillStyle = cor; c.fillRect(a, b, ww, hh); };
  c.fillStyle = 'rgba(22,32,48,.2)'; c.beginPath(); c.ellipse(x + w / 2, by + 0.36, w * 0.5, 0.2, 0, 0, 7); c.fill();          // sombra no chão
  [x + 0.1, x + w - 0.24].forEach((a) => { ret(a - L, by + 0.12, 0.14 + 2 * L, 0.34 + L, '#1d1b22'); ret(a, by + 0.12, 0.14, 0.34, '#8c4a30'); ret(a + 0.1, by + 0.12, 0.04, 0.34, '#653626'); });   // pés da frente
  ret(x - L, y - L, w + 2 * L, topo + 0.26 + 2 * L, '#1d1b22');                                   // contorno
  ret(x, y, w, topo, '#c87542');                                                                   // tampo
  c.fillStyle = '#b0622f'; for (let a = y + 0.26, n = 0; a < y + topo - 0.08; a += 0.26, n++) {    // tábuas com emendas alternadas
    c.fillRect(x, a, w, 0.03); const off = (n % 2) * 0.9; for (let b = x + 0.6 + off; b < x + w - 0.3; b += 1.8) c.fillRect(b, a - 0.23, 0.03, 0.23);
  }
  ret(x, y, w, 0.05, '#df9259');                                                                   // brilho do fundo do tampo
  ret(x, by, w, 0.08, '#f1c17a');                                                                  // quina da frente iluminada
  ret(x, by + 0.08, w, 0.18, '#653626');                                                           // saia da mesa
  ret(x, by + 0.08, w, 0.035, '#7a432c');
}
// --- Natal: festão, guirlandas e enfeites nas paredes; as luzinhas dos próprios desenhos piscam ---
const wallish = (v) => v === WALL || (v >= WINDOW && v <= PICTURE);
// Festão de pinheiro em arcos, preso por laços vermelhos, com um fio de luzinhas que piscam (antes era um desenho
// repetido quadradinho a quadradinho, que ficava picotado)
function festao(c, sc, xa, xb, y) {
  const len = xb - xa; if (len < 0.8) return;
  const n = Math.max(1, Math.round(len / 2.6)), seg = len / n, top = y + 0.16, sag = Math.min(0.3, seg * 0.12);
  const ponto = (u) => { const k = Math.min(n - 1, Math.floor(u / seg)), f = (u - k * seg) / seg; return [xa + u, top + 4 * sag * f * (1 - f)]; };
  const curva = (dy) => { c.beginPath(); for (let u = 0; u <= len + 1e-6; u += 0.05) { const [px, py] = ponto(Math.min(u, len)); if (u === 0) c.moveTo(px, py + dy); else c.lineTo(px, py + dy); } };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#1d3b2a'; c.lineWidth = 0.2; curva(0); c.stroke();          // contorno escuro
  c.strokeStyle = '#2f6b45'; c.lineWidth = 0.15; curva(0); c.stroke();
  c.strokeStyle = '#4a8f5c'; c.lineWidth = 0.06; curva(-0.025); c.stroke();      // luz de cima
  c.fillStyle = '#23533a'; for (let u = 0.07; u < len; u += 0.14) { const [px, py] = ponto(u); c.fillRect(px - 0.02, py + ((u * 37) % 2 > 1 ? -0.07 : 0.03), 0.04, 0.04); }   // agulhas
  const cores = [0, 1, 3, 2], B = AT.bow;
  for (let u = 0.2, i = 0; u < len - 0.1; u += 0.34, i++) { const [px, py] = ponto(u); const k = cores[i % 4]; c.fillStyle = '#1d1b22'; c.fillRect(px - 0.035, py + 0.04, 0.07, 0.04); c.fillStyle = CORES[k]; c.beginPath(); c.ellipse(px, py + 0.12, 0.04, 0.055, 0, 0, 7); c.fill(); sc.bulbs.push([px, py + 0.12, k]); }
  for (let k = 0; k <= n; k++) { const px = xa + k * seg; if (B) { const w = 0.34, h = w * B[3] / B[2]; c.drawImage(img, B[0], B[1], B[2], B[3], px - w / 2, top - h * 0.45, w, h); } }
  c.restore();
}
// Ano Novo: varal de bandeirinhas douradas, brancas e prateadas com luzinhas quentes, e rosetas de papel nas paredes
function varal(c, sc, xa, xb, y, arcos) {
  const len = xb - xa; if (len < 0.8) return;
  const n = Math.max(1, arcos || Math.round(len / 2.6)), seg = len / n, top = y + 0.12, sag = arcos ? 0.55 : Math.min(0.2, seg * 0.08), u1 = 1 / 42.67;
  const ponto = (u) => { const k = Math.min(n - 1, Math.floor(u / seg)), f = (u - k * seg) / seg; return [xa + u, top + 4 * sag * f * (1 - f)]; };
  const TRI = [['#ebac34', '#ffd460', '#be7a22'], ['#f0e9de', '#ffffff', '#cfc4b8'], ['#bccade', '#e6eefa', '#8c98b2']], qd = (v) => Math.round(v / u1) * u1;
  const nb = Math.max(1, Math.round(len / 0.36)), passo = len / nb;
  for (let i = 0; i < nb; i++) {
    const [px, py] = ponto((i + 0.5) * passo), T3 = TRI[i % 3], X = qd(px), Y = qd(py), W = 6, H = 10;
    for (let j = 0; j <= H; j++) { const w = Math.round(W * (1 - j / H)); c.fillStyle = '#261c22'; c.fillRect(X - (w + 1) * u1, Y + j * u1, (2 * w + 3) * u1, u1 * 1.05); }
    for (let j = 0; j < H; j++) { const w = Math.round(W * (1 - j / H)) - 0; if (w < 1) continue; c.fillStyle = T3[0]; c.fillRect(X - w * u1, Y + j * u1, (2 * w + 1) * u1, u1 * 1.05); c.fillStyle = T3[1]; c.fillRect(X - w * u1, Y + j * u1, u1 * 2, u1 * 1.05); c.fillStyle = T3[2]; c.fillRect(X + w * u1, Y + j * u1, u1, u1 * 1.05); }
  }
  c.fillStyle = '#3a2c30'; for (let u = 0; u < len; u += u1) { const [px, py] = ponto(u); c.fillRect(px, qd(py) - u1, u1 * 1.1, u1 * 1.6); }
  for (let i = 0; i <= nb; i++) { const [px, py] = ponto(Math.min(len, i * passo)); c.fillStyle = '#261c22'; c.fillRect(px - 0.045, py - 0.02, 0.09, 0.11); c.fillStyle = i % 2 ? '#fff6d8' : '#ffdf8e'; c.fillRect(px - 0.025, py, 0.05, 0.07); sc.bulbs.push([px, py + 0.035, i % 2 ? 6 : 5]); }
}
function anoParedes(c, sc, m) {
  const g = m.g, at = (x, y) => (g[y] || [])[x]; sc.bulbs = [];
  const put = (k, cx, cy) => { const r = AT[k]; if (!r) return; const im = IM(r); if (!im) { pedePg(r[4]); return; } const w = r[2] / D, h = r[3] / D; c.drawImage(im, r[0], r[1], r[2], r[3], cx - w / 2, cy - h / 2, w, h); };
  const borda = (x, y) => wallish(at(x, y)) && !wallish(at(x, y + 1)) && at(x, y + 1) != null, livre = (x, y, d) => g[y][x] === WALL && !sc.walls.some((o) => o.y === y && Math.abs(o.x - (x + 0.5)) < d) && !sc.objs.some((o) => !o.prop && o.y - y <= 1 && o.y > y && Math.abs(o.x - (x + 0.5)) < 0.9);
  let faixa = -99;
  for (let y = 0; y < m.h - 1; y++) for (let x = 0; x < m.w; x++) {
    if (!borda(x, y)) continue;
    if (!borda(x - 1, y)) { let e = x; while (borda(e + 1, y)) e++; varal(c, sc, x + 0.1, e + 0.9, y); }
    if (!livre(x, y, 1.2)) continue; const q = (x * 7 + y * 3) % 5;
    if (q === 2 && m.id !== 'estudio' && x - faixa > 13 && borda(x - 1, y) && borda(x + 1, y) && livre(x - 1, y, 1) && livre(x + 1, y, 1)) { put('an_faixa', x + 0.5, y + 0.68); faixa = x; x += 1; continue; }
    if (x - faixa < 3 && x >= faixa) continue;
    if (q === 0) put(pick(['an_roseta_a', 'an_roseta_b', 'an_roseta_c'], x, y), x + 0.5, y + 0.66); else if (q === 3) put(pick(['an_estrela', 'an_roseta_c', 'an_roseta_a'], x, y), x + 0.5, y + 0.68);
  }
}
// Fogos discretos: um por vez, pequenos e em pixels, em volta do letreiro. Quem pede menos movimento no aparelho não vê.
function fogos(c, m, t) {
  const L = m.cena.fogos; if (!L || calmoA) return; const P0 = 3600, V = Math.floor(t / P0), k = (t % P0) / P0, h = hash(V * 7 + 1, V * 3 + 5), b = L[h % L.length], cx = b[0] + ((h >>> 4) % 9 - 4) * 0.62, cy = b[1] - ((h >>> 8) % 5) * 0.3, cor = [['#ffd460', '#fff3b8'], ['#ffffff', '#d6e2ff'], ['#f8c8ba', '#ffffff']][(h >>> 11) % 3], u = 1 / 21;
  if (k < 0.2) { const q = k / 0.2, y = cy + 2.6 * (1 - q) * (1 - q); c.globalAlpha = 0.8; c.fillStyle = cor[1]; c.fillRect(cx - u / 2, y, u, u * 3); c.globalAlpha = 0.35; c.fillRect(cx - u / 2, y + u * 3, u, u * 4); c.globalAlpha = 1; return; }
  if (k > 0.72) return; const q = (k - 0.2) / 0.52, R = 1.15 * (1 - Math.pow(1 - q, 3)), a = q < 0.6 ? 0.85 : 0.85 * (1 - (q - 0.6) / 0.4);
  [[12, 1], [8, 0.55]].forEach(([n, f], r) => { for (let i = 0; i < n; i++) { const g = i / n * 6.283 + r * 0.4, x = cx + Math.cos(g) * R * f, y = cy + Math.sin(g) * R * f * 0.92 + 0.45 * q * q; c.globalAlpha = a; c.fillStyle = cor[(i + r) % 2]; c.fillRect(Math.round(x / u) * u, Math.round(y / u) * u, u * 1.5, u * 1.5); c.globalAlpha = a * 0.4; c.fillRect(Math.round((x - Math.cos(g) * 0.14) / u) * u, Math.round((y - Math.sin(g) * 0.14) / u) * u, u, u); } });
  c.globalAlpha = 1;
}
function natalParedes(c, sc, m) {
  const g = m.g, at = (x, y) => (g[y] || [])[x]; sc.bulbs = [];
  const put = (k, cx, cy) => { const r = AT[k]; if (!r) return; const w = r[2] / D, h = r[3] / D; c.drawImage(img, r[0], r[1], r[2], r[3], cx - w / 2, cy - h / 2, w, h); };
  const borda = (x, y) => wallish(at(x, y)) && !wallish(at(x, y + 1)) && at(x, y + 1) != null;
  for (let y = 0; y < m.h - 1; y++) for (let x = 0; x < m.w; x++) {
    if (!borda(x, y)) continue;
    if (!borda(x - 1, y)) { let e = x; while (borda(e + 1, y)) e++; festao(c, sc, x + 0.1, e + 0.9, y); }
    if (g[y][x] !== WALL || sc.walls.some((o) => o.y === y && Math.abs(o.x - (x + 0.5)) < 1.2)) continue;
    const q = (x * 7 + y * 3) % 5;
    if (q === 0) put(pick(['wreath1', 'wreath2'], x, y), x + 0.5, y + 0.66);
    else if (q === 3) put(pick(['stockings', 'star', 'bells', 'balls', 'flake'], x, y), x + 0.5, y + 0.68);
  }
}
// A = pedaço do mapa (em quadradinhos) a desenhar; sem A, o mapa inteiro
let baseCache = null;
// chão com textura pronta (praia): repete a imagem em blocos de r.s quadradinhos dentro da área
function texChao(c, m, a) {
  for (const r of m.cena.chao) {
    const R = r.tx && AT[r.tx]; if (!R) continue;
    const s = r.s || R[2] / D, hs = s * R[3] / R[2], so = 0.02;
    c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
    for (let y = r.y; y < r.y + r.h - 1e-6; y += hs) {
      if (y + hs < a.y - 1 || y > a.y + a.h + 1) continue;
      for (let x = r.x; x < r.x + r.w - 1e-6; x += s) { if (x + s < a.x - 1 || x > a.x + a.w + 1) continue; c.drawImage(img, R[0], R[1], R[2], R[3], x, y, s + so, hs + so); }
      if (r.linha) break;
    }
    // dentro de casa: sombrinha embaixo das paredes (a textura cobre a que vinha no desenho de base)
    if (!m.cena.fora) for (let y = Math.ceil(r.y); y < r.y + r.h; y++) for (let x = Math.floor(r.x); x < r.x + r.w; x++) {
      const v = (m.g[y - 1] || [])[x]; if (!(v === WALL || (v >= WINDOW && v <= PICTURE))) continue;
      const gr = c.createLinearGradient(0, y, 0, y + 0.4); gr.addColorStop(0, 'rgba(20,14,24,.32)'); gr.addColorStop(1, 'rgba(20,14,24,0)'); c.fillStyle = gr; c.fillRect(x, y, 1, 0.4);
    }
    c.restore();
  }
  // linhas riscadas no chão (quadra de vôlei)
  if (m.cena.linhas) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.08; m.cena.linhas.forEach(([x, y, w, h]) => { if (h) c.strokeRect(x, y, w, h); else { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); } }); }
}
function compose(m, P, isWall, A) {
  LIM_W = m.w; TAM_T = (m.cena && m.cena.tamT) || null;
  const sc = scene(m);
  if (!baseCache || baseCache.id !== m.id) { baseCache = { id: m.id, cv: window.SALINHA_ARTE.render(sc.strip, 16, isWall) }; if (m.cena.chao) pintaChao(baseCache.cv, m); }
  const base = baseCache.cv, a = A || { x: 0, y: 0, w: m.w, h: m.h }, k = base.width / m.w;
  const bg = mk(a.w * P, a.h * P), fg = mk(a.w * P, a.h * P), c = bg.getContext('2d'), f = fg.getContext('2d');
  c.imageSmoothingEnabled = false; c.drawImage(base, a.x * k, a.y * k, a.w * k, a.h * k, 0, 0, bg.width, bg.height);
  [c, f].forEach((q) => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.setTransform(P, 0, 0, P, -a.x * P, -a.y * P); });
  if (m.cena.chao) texChao(c, m, a);
  sc.floors.forEach((p) => floorPiece(c, p));
  try { desenhaMarca(c, m, a.x - 1, a.y - 1, a.x + a.w + 1, a.y + a.h + 1, ['tapete', 'adesivo']); } catch (e) {}
  sc.walls.forEach((o) => {
    const r = AT[o.k === 'clock' ? (NATAL ? 'xclock' : ANO ? 'an_relogio' : 'clock') : o.k]; if (!r) return;
    const teto = (NATAL || ANO) && o.k === 'retrato' ? 0.62 : 0.9;      // no Natal a guirlanda cobre o alto da parede: o retrato desce e encolhe para aparecer inteiro
    let w = o.w || r[2] / D, h = w * r[3] / r[2]; if (h > teto) { w *= teto / h; h = teto; }
    const im = IM(r); if (!im) { pedePg(r[4]); return; }
    c.drawImage(im, r[0], r[1], r[2], r[3], o.x - w / 2, o.y + (teto < 0.9 ? 0.67 : 0.52) - h / 2, w, h);
  });
  sc.varal2 = []; sc.xt = []; if (NATAL && !m.cena.fora && !m.cena.semNatal) natalParedes(c, sc, m); else if (ANO) { sc.bulbs = []; if (!m.cena.fora) anoParedes(c, sc, m); }
  try { desenhaMarca(c, m, a.x - 1, a.y - 1, a.x + a.w + 1, a.y + a.h + 1, ['quadro', 'letreiro']); } catch (e) {}   // depois da guirlanda, para ela não cobrir
  sc.tables.forEach((t) => table(c, t));
  const longe = A ? (l, t, w, h) => l + w < a.x - 0.5 || l > a.x + a.w + 0.5 || t + h < a.y - 0.5 || t > a.y + a.h + 0.5 : () => false;
  sc.objs.forEach((o) => {
    const q = rect(o); if (!q) return;
    if (longe(q.l, q.t, q.w, q.h)) { if (o.xmas) sc.xt.push({ b: (TW[o.k] || []).map(([u, v, k]) => [q.l + u * q.w, q.t + v * q.h, k]), cut: o.y + 1 - (o.fh || 1), r: ANO ? 0.05 : Math.max(0.035, q.w * 0.026) }); return; }
    if (!o.prop) { const k = o.sombra || 1, ry = Math.max(0.08, Math.min(0.3, q.w * 0.1 * k)); [[1.12, 1.25, 0.09], [1, 1, 0.12], [0.8, 0.62, 0.14]].forEach(([a, b, f]) => { c.fillStyle = 'rgba(22,28,48,' + f + ')'; c.beginPath(); c.ellipse(o.x, q.t + q.h - ry * 0.45, q.w * 0.48 * k * a, ry * b, 0, 0, 7); c.fill(); }); } else if (q.w < 1.2) { c.fillStyle = 'rgba(40,20,16,.24)'; c.beginPath(); c.ellipse(o.x + q.w * 0.03, q.t + q.h - 0.015, q.w * 0.46, Math.max(0.025, q.w * 0.09), 0, 0, 7); c.fill(); }   // sombra de contato: móvel grande (sinuca, totó) não parece flutuar
    c.drawImage(IM(q.r), q.r[0], q.r[1], q.r[2], q.r[3], q.l, q.t, q.w, q.h);
    const cut = o.y + 1 - (o.fh || 1);
    if (o.fgLow) { const k = o.fgLow; f.drawImage(IM(q.r), q.r[0], q.r[1] + q.r[3] * (1 - k), q.r[2], q.r[3] * k, q.l, q.t + q.h * (1 - k), q.w, q.h * k); }
    else if (!o.nofg && !o.prop && q.t < cut - 0.02) { const k = Math.min(1, (cut - q.t) / q.h); f.drawImage(IM(q.r), q.r[0], q.r[1], q.r[2], q.r[3] * k, q.l, q.t, q.w, q.h * k); }
    if (o.xmas) sc.xt.push({ b: (TW[o.k] || []).map(([u, v, k]) => [q.l + u * q.w, q.t + v * q.h, k]), cut, r: ANO ? 0.05 : Math.max(0.035, q.w * 0.026) });
  });
  try { desenhaMarca(c, m, a.x - 1, a.y - 1, a.x + a.w + 1, a.y + a.h + 1, ['totem']); } catch (e) {}
  if (ANO && m.cena.varais) { const L = { bulbs: [] }; m.cena.varais.forEach((v) => varal(f, L, v[0], v[1], v[2], v[3])); sc.varal2 = L.bulbs; }
  sc.hang.forEach((o) => { const r = AT.pendant; if (r) { const w = 0.65, h = w * r[3] / r[2]; f.drawImage(img, r[0], r[1], r[2], r[3], o.x - w / 2, o.y - 1.3, w, h); } });
  return { bg, fg };
}
let cur = null;                                           // camadas do mapa em que se está
// Mapa grande demais para uma tela só (acima de ~9 milhões de pixels): é desenhado em pedaços, na resolução exata do zoom,
// só os que aparecem na tela (com alguns guardados). Antes ele era desenhado menor e esticado, e ficava serrilhado de perto.
const LIMITE = 9e6;
function peca(L, i, j) {
  const k = i + ',' + j; let p = L.pecas.get(k);
  if (!p) { const N = L.N, m = L.m, A = { x: i * N, y: j * N, w: Math.min(N, m.w - i * N), h: Math.min(N, m.h - j * N) }; p = compose(m, L.P, L.isWall, A); p.A = A; L.pecas.set(k, p); }
  p.uso = ++L.uso; return p;
}
function desenhaPecas(c, L, ox, oy, camada) {
  const P = L.P, N = L.N, m = L.m, T = c.getTransform(), W = c.canvas.width, H = c.canvas.height;
  const x0 = T.a * ox + T.e, y0 = T.d * oy + T.f;
  const i0 = Math.max(0, Math.floor(-x0 / (N * P))), i1 = Math.min(Math.ceil(m.w / N) - 1, Math.floor((W - x0) / (N * P)));
  const j0 = Math.max(0, Math.floor(-y0 / (N * P))), j1 = Math.min(Math.ceil(m.h / N) - 1, Math.floor((H - y0) / (N * P)));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const p = peca(L, i, j); DI.call(c, p[camada], Math.round(x0) + p.A.x * P, Math.round(y0) + p.A.y * P); }
  c.restore();
  L.vista = [i0, i1, j0, j1]; adianta(L);
  const max = L.max = (i1 - i0 + 1) * (j1 - j0 + 1) + 10;
  if (L.pecas.size > max) [...L.pecas.entries()].sort((a, b) => a[1].uso - b[1].uso).slice(0, L.pecas.size - max).forEach(([k]) => L.pecas.delete(k));
}
// com o navegador folgado, deixa prontos os pedaços logo em volta da tela (andando, o próximo já está desenhado)
function adianta(L) {
  if (L.agendado || !L.vista) return; L.agendado = true;
  const pede = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 8 }), 60));
  pede((dl) => {
    L.agendado = false; if (cur !== L) return;
    const [i0, i1, j0, j1] = L.vista, nI = Math.ceil(L.m.w / L.N), nJ = Math.ceil(L.m.h / L.N);
    for (let j = Math.max(0, j0 - 1); j <= Math.min(nJ - 1, j1 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(nI - 1, i1 + 1); i++) {
      if (L.pecas.has(i + ',' + j)) continue; if (L.pecas.size >= (L.max || 0)) return; if (dl.timeRemaining() < 6) { adianta(L); return; }
      const p = peca(L, i, j); p.uso = 0;
    }
  });
}
// a tela do jogo desenha o mapa com drawImage(mapa, x, y, largura, altura): quando o "mapa" é o de pedaços, desenha os pedaços
const DI = CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage = function (im) { const L = im && im.__pecas; if (L) { desenhaPecas(this, L, arguments[1] || 0, arguments[2] || 0, 'bg'); return; } return DI.apply(this, arguments); };
let ultimo = null;                                        // o último desenho entregue ao jogo (para refazer no lugar depois de uma edição)
function render(m, px, isWall) { const r = render0(m, px, isWall); if (r) ultimo = { m, px, isWall, out: r }; return r; }
// depois de uma edição: o jogo guarda o desenho do mapa e só pede outro ao mudar o zoom, então o novo é pintado por cima do antigo
function refaz(m) {
  baseCache = null;
  if (cur && cur.id === m.id && cur.pecas) { cur.pecas.clear(); return; }
  if (!ultimo || ultimo.m !== m) { cur = null; return; }
  const out = ultimo.out; cur = null; const novo = render0(m, ultimo.px, ultimo.isWall);
  if (novo && out && novo !== out && novo.width === out.width && novo.height === out.height) { const g = out.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, out.width, out.height); DI.call(g, novo, 0, 0); g.restore(); if (cur && cur.bg === novo) cur.bg = out; }
  ultimo.out = out;
}
function render0(m, px, isWall) {
  if (!ok || !window.SALINHA_ARTE || !m.cena) return null;
  try {
    if (px >= 32 && m.w * m.h * px * px > LIMITE) {
      if (!cur || cur.id !== m.id || cur.P !== px || !cur.pecas) { const L = { id: m.id, P: px, m, isWall, pecas: new Map(), N: Math.max(4, Math.floor(768 / px)), uso: 0 }; L.bg = mk(1, 1); L.bg.__pecas = L; cur = L; }
      return cur.bg;
    }
    if (px >= 32) { if (!cur || cur.id !== m.id || cur.P !== px) { const L = compose(m, px, isWall); cur = { id: m.id, P: px, bg: L.bg, fg: L.fg }; } return cur.bg; }
    const L = cur && cur.id === m.id && !cur.pecas ? cur : compose(m, 32, isWall), o = mk(m.w * px, m.h * px), c = o.getContext('2d');
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(L.bg, 0, 0, o.width, o.height); c.drawImage(L.fg, 0, 0, o.width, o.height);
    return o;
  } catch (e) { console.warn('cenario', e); return null; }
}
// Quantos pixels por quadradinho o mapa é pré-desenhado: sempre o zoom da tela (mapas grandes vão em pedaços)
function px(m, s) { if (!ok || !m.cena) return 0; return s; }
// Parte alta dos objetos, por cima dos bonecos
// ---------- vida no cenário: microanimações discretas, todas no mesmo laço (sem um relógio por objeto) ----------
// Cada desenho diz onde fica a parte que se mexe, em fração do próprio desenho: [tipo, x, y, largura, altura].
// Só é desenhado o que está na tela; cada objeto tem a sua fase, para nada piscar junto; e nada passa por cima de um boneco.
const VIDA = {
  duplo_F: [['tela', 0.202, 0.052, 0.257, 0.245], ['tela', 0.545, 0.052, 0.257, 0.245]], deskpc_F: [['tela', 0.336, 0.069, 0.336, 0.254]],
  desklap_F: [['tela', 0.376, 0.058, 0.275, 0.219]], laptop: [['tela', 0.068, 0.089, 0.627, 0.5]], mesaL_F: [['tela', 0.482, 0.118, 0.299, 0.171]], pcg_F: [['tela', 0.26, 0.055, 0.475, 0.285]],
  tv_F: [['tv', 0.155, 0.055, 0.69, 0.44]], console: [['ceu', 0.095, 0.06, 0.8, 0.51]], arcade: [['fliper', 0.24, 0.28, 0.51, 0.21]],
  aquario2: [['agua', 0.043, 0.128, 0.913, 0.444]], aqua: [['agua', 0.032, 0.163, 0.936, 0.49]],
  lareira2: [['fogo', 0.337, 0.615, 0.354, 0.148]], fireplace: [['fogo', 0.337, 0.615, 0.329, 0.253]], fogueira: [['fogo', 0.279, 0.1, 0.463, 0.5]],
  balc_cafe3: [['vapor', 0.47, 0.04]], balcao_cafe2: [['vapor', 0.18, 0.04]], balc_cafe: [['vapor', 0.36, 0.04]], mug: [['vapor', 0.45, 0.05]],
  jogo_fliper_neon_F: [['fliper', 0.25, 0.29, 0.52, 0.19]], jogo_fliper_retro_F: [['fliper', 0.25, 0.3, 0.51, 0.18]], jogo_fliper_branco_F: [['fliper', 0.27, 0.29, 0.48, 0.18]], jogo_fliperama_F: [['fliper', 0.26, 0.25, 0.5, 0.21]],
  lareira_tijolo_F: [['brasa', 0.36, 0.66, 0.32, 0.22]], lareira_marmore_F: [['brasa', 0.34, 0.66, 0.34, 0.2]], lareira_eletrica_F: [['brasa', 0.22, 0.63, 0.58, 0.16]],
  xtree: [['estrela', 0.5, 0.07]], xtree_s: [['estrela', 0.5, 0.08]], server: [['led', 0.42, 0.22], ['led', 0.42, 0.37], ['led', 0.42, 0.52], ['led', 0.42, 0.67]], copier_F: [['led', 0.86, 0.37]]
};
const CORES_FLIPER = ['#ff5d8f', '#ffd23f', '#3ddc97', '#58a6ff', '#ffffff'];
let _vidaChave = '', _vida = [];
function listaVida(m) {
  const chave = m.id + ':' + m.cena.extra.length + ':' + ((ED[m.id] && ED[m.id].v) || 0); if (chave === _vidaChave) return _vida;
  _vidaChave = chave; _vida = [];
  scene(m).objs.forEach((o) => {
    const L = VIDA[String(o.spr || o.k).split('~')[0]]; if (!L) return; const q = rect(o); if (!q) return;
    L.forEach((a, i) => _vida.push({ t: a[0], x: q.l + a[1] * q.w, y: q.t + a[2] * q.h, w: (a[3] || 0) * q.w, h: (a[4] || 0) * q.h, f: (o.x * 7.31 + o.y * 3.17 + i * 0.37) % 1 }));
  });
  return _vida;
}
function vida(c, m, ox, oy, s) {
  if (!m.cena || s < 20) return; const L = listaVida(m); if (!L.length) return;
  const t = performance.now(), cw = c.canvas.width, ch = c.canvas.height, x0 = -ox / s - 1, x1 = (cw - ox) / s + 1, y0 = -oy / s - 1, y1 = (ch - oy) / s + 1, u = 1 / 32;
  const gente = [], eu = S.me && S.me(); if (eu) gente.push(eu); if (S.peers) S.peers.forEach((p) => gente.push(p));
  c.setTransform(s, 0, 0, s, ox, oy); c.globalAlpha = 1;
  for (let n = 0; n < L.length; n++) {
    const a = L[n]; if (a.x > x1 || a.x + a.w < x0 || a.y > y1 || a.y + a.h < y0) continue;
    const cx = a.x + a.w / 2; let tapa = false;
    for (let k = 0; k < gente.length; k++) { const p = gente[k]; if (Math.abs(p.rx + 0.5 - cx) < a.w / 2 + 0.45 && p.ry + 0.95 > a.y - 0.4 && p.ry - 0.4 < a.y + a.h) { tapa = true; break; } }
    if (tapa) continue;
    if (a.t === 'tela') {
      const ciclo = (t / 1000 + a.f * 9) % 9, lh = Math.max(u * 0.8, a.h * 0.1); c.fillStyle = 'rgba(235,245,255,.72)';
      if (ciclo < 6.5) {                                               // alguém digitando: três linhas que crescem, com o cursor piscando
        const tot = Math.floor(ciclo / 6.5 * 24);
        for (let r = 0; r < 3; r++) { const k = Math.max(0, Math.min(8, tot - r * 8)); if (k > 0) c.fillRect(a.x + a.w * 0.12, a.y + a.h * (0.2 + r * 0.24), a.w * 0.09 * k, lh); if (k < 8) { if (Math.floor(t / 400) % 2 === 0) c.fillRect(a.x + a.w * (0.13 + 0.09 * k), a.y + a.h * (0.2 + r * 0.24), a.w * 0.06, lh); break; } }
      } else for (let b = 0; b < 4; b++) { const hh = a.h * (0.22 + 0.4 * Math.abs(Math.sin(a.f * 20 + b * 1.7 + Math.floor(t / 1500)))); c.fillRect(a.x + a.w * (0.16 + b * 0.19), a.y + a.h * 0.86 - hh, a.w * 0.12, hh); }   // pausa: um gráfico mudando devagar
    } else if (a.t === 'tv') {
      c.globalAlpha = 0.5; c.fillStyle = 'hsl(' + Math.round((t / 70 + a.f * 360) % 360) + ',55%,52%)'; c.fillRect(a.x, a.y, a.w, a.h);
      c.globalAlpha = 0.22; c.fillStyle = '#fff'; c.fillRect(a.x + a.w * 0.8 * ((t / 5000 + a.f) % 1), a.y, a.w * 0.2, a.h); c.globalAlpha = 1;
    } else if (a.t === 'ceu') {
      c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 6; i++) if (Math.sin(t / 520 + i * 2.1 + a.f * 9) > 0.55) c.fillRect(a.x + a.w * ((i * 0.171 + 0.07) % 0.9), a.y + a.h * ((i * 0.293 + 0.1) % 0.5), u, u);
    } else if (a.t === 'fliper') {
      const q = Math.floor(t / 380 + a.f * 50); for (let i = 0; i < 5; i++) { const h1 = Math.abs(Math.sin((q + i * 13) * 12.9898)) * 43758.5453 % 1, h2 = Math.abs(Math.sin((q + i * 7) * 78.233)) * 43758.5453 % 1; c.fillStyle = CORES_FLIPER[(q + i) % 5]; c.fillRect(a.x + a.w * (0.1 + 0.8 * h1), a.y + a.h * (0.1 + 0.8 * h2), u * 1.3, u * 1.3); }
    } else if (a.t === 'agua') {
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) { const k = (t / (2600 + i * 500) + i * 0.27 + a.f) % 1; c.fillRect(a.x + a.w * (0.15 + 0.22 * i) + Math.sin(k * 9 + i) * 0.015, a.y + a.h * (0.95 - 0.9 * k), u * (0.8 + (i % 2) * 0.5), u * (0.8 + (i % 2) * 0.5)); }
    } else if (a.t === 'fogo') {
      for (let i = 0; i < 5; i++) { const hh = a.h * (0.4 + 0.55 * Math.abs(Math.sin(t / (120 + i * 23) + i * 1.9 + a.f * 6))); c.fillStyle = i % 2 ? 'rgba(255,214,120,.8)' : 'rgba(255,140,50,.75)'; c.fillRect(a.x + a.w * (0.08 + i * 0.18), a.y + a.h - hh, a.w * 0.13, hh); }
      const e = (t / 1500 + a.f) % 1; c.fillStyle = 'rgba(255,190,90,' + (0.8 * (1 - e)).toFixed(2) + ')'; c.fillRect(a.x + a.w * (0.25 + 0.5 * ((a.f * 7 + Math.floor(t / 1500) * 0.37) % 1)), a.y - e * 0.3, u, u);
    } else if (a.t === 'brasa') {      // lareira que já vem desenhada com fogo: só a luz tremendo e fagulhas subindo
      c.fillStyle = 'rgba(255,170,70,' + Math.max(0, 0.1 + 0.09 * Math.abs(Math.sin(t / 170 + a.f * 9)) + 0.05 * Math.sin(t / 53)).toFixed(3) + ')'; c.fillRect(a.x, a.y, a.w, a.h);
      for (let i = 0; i < 3; i++) { const e = (t / (1300 + i * 400) + a.f + i * 0.31) % 1; c.fillStyle = 'rgba(255,215,130,' + (0.85 * (1 - e)).toFixed(2) + ')'; c.fillRect(a.x + a.w * (0.2 + 0.3 * i + 0.08 * Math.sin(e * 7 + i)), a.y + a.h * (0.7 - 0.9 * e), u, u); }
    } else if (a.t === 'vapor') {
      if ((t / 1000 + a.f * 11) % 11 < 7) for (let i = 0; i < 3; i++) { const k = (t / 1800 + i / 3 + a.f) % 1, z = u * (1 + k * 1.6); c.fillStyle = 'rgba(255,255,255,' + (0.75 * (1 - k)).toFixed(2) + ')'; c.fillRect(a.x + Math.sin(k * 6 + i * 2) * 0.05 - z / 2, a.y - k * 0.36 - z, z, z); }
    } else if (a.t === 'estrela') {
      const k = Math.sin(t / 430 + a.f * 20); if (k > 0.15) { const r = u * (1 + 2.4 * k); c.fillStyle = 'rgba(255,250,210,' + (0.45 + 0.5 * k).toFixed(2) + ')'; c.fillRect(a.x - r, a.y - u / 2, 2 * r, u); c.fillRect(a.x - u / 2, a.y - r, u, 2 * r); }
    } else if (a.t === 'led') {
      c.fillStyle = (t / (500 + a.f * 900)) % 2 < 1.2 ? '#7dffa0' : '#1f5c3a'; c.fillRect(a.x, a.y, u, u);
    }
  }
}
function over(c, m, ox, oy, s, zone) {
  if (!ok || !cur || cur.id !== m.id) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false;
  if (zone) { c.beginPath(); c.rect(ox + zone.x * s, oy + (zone.y - 1) * s, zone.w * s, (zone.h + 1) * s); c.clip(); }
  if (cur.pecas) desenhaPecas(c, cur, ox, oy, 'fg'); else c.drawImage(cur.fg, ox, oy, m.w * s, m.h * s);
  if (ANO && !LEVE && m.cena && m.cena.varal2) { const t = performance.now(); c.setTransform(s, 0, 0, s, ox, oy); m.cena.varal2.forEach(([x, y, k], i) => pisca(c, x, y, k, 0.05, t, i)); c.setTransform(1, 0, 0, 1, 0, 0); }
  if (ANO && m.cena && m.cena.fogos) { c.setTransform(s, 0, 0, s, ox, oy); fogos(c, m, performance.now()); c.setTransform(1, 0, 0, 1, 0, 0); }
  if (EPOCA && m.cena && m.cena.xt) { const t = performance.now(); c.setTransform(s, 0, 0, s, ox, oy); m.cena.xt.forEach((tr, n) => tr.b.forEach(([x, y, k], i) => { if (y < tr.cut) pisca(c, x, y, k, tr.r, t, i + n * 31); })); }
  try { vida(c, m, ox, oy, s); } catch (e) {}
  if (!zone && !(m.cena && m.cena.gamer)) { const L = luzHora(); if (L.t) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = L.cor; c.fillRect(ox, oy, m.w * s, m.h * s); c.globalCompositeOperation = 'lighter'; c.globalAlpha = L.n; const W = c.canvas.width, H = c.canvas.height; (m.cena && m.cena.glow || []).forEach(([x, y, r, cor]) => { const X = ox + (x - r * 1.25) * s, Y = oy + (y - r * 1.25) * s, R = r * 2.5 * s; if (X > W || Y > H || X + R < 0 || Y + R < 0) return; c.drawImage(glowSprite(cor === 'fogo' ? '150,80,30' : cor ? [1, 3, 5].map((k) => parseInt(cor.slice(k, k + 2), 16) >> 1).join(',') : '128,96,50'), X, Y, R, R); }); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } }
  c.restore();
}
// Luz da hora: de dia o sol entra pelas janelas, no fim da tarde fica alaranjado e à noite o prédio escurece de leve e as
// lâmpadas acendem mais. É parada (sem animação), usa o relógio do aparelho e dá para desligar com ?luz=0. ?hora=20 serve para testar.
const LUZ = { t: -1e9, v: null };
const LUZ_Q = location.search;      // guardado na carga: o endereço muda depois de entrar
function luzHora() {
  const n = performance.now(); if (LUZ.v && n - LUZ.t < 30000) return LUZ.v; LUZ.t = n;
  if (/[?&]luz=0/.test(LUZ_Q)) return (LUZ.v = { t: 0, g: 1, n: 0, j: 0 });
  // hora, cor que multiplica a cena (255 = nada muda), força das lâmpadas, luz de lâmpada por cima, cor e força do que entra pela janela
  const q = /[?&]hora=([\d.]+)/.exec(LUZ_Q), d = new Date(), h = q ? +q[1] % 24 : d.getHours() + d.getMinutes() / 60, NO = [198, 202, 242, 1.5, 0.3, 130, 160, 236, 0.16], DI = [255, 255, 255, 1, 0, 255, 240, 196, 0.3], K = [[0, ...NO], [5, ...NO], [6.5, 255, 232, 220, 1.2, 0.12, 255, 200, 150, 0.24], [8.5, ...DI], [16, ...DI], [18, 255, 224, 198, 1.25, 0.16, 255, 172, 96, 0.36], [19.3, 224, 208, 236, 1.4, 0.24, 190, 150, 210, 0.2], [21, ...NO], [24, ...NO]];
  let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const f = (h - K[i][0]) / (K[i + 1][0] - K[i][0]), v = K[i].map((a, k) => a + (K[i + 1][k] - a) * f);
  return (LUZ.v = { cor: 'rgb(' + v.slice(1, 4).map(Math.round) + ')', t: !LEVE && v[1] + v[2] + v[3] < 759, g: v[4], n: v[5], jan: v.slice(6, 9).map((a) => Math.round(a / 8) * 8).join(','), j: v[9], inc: Math.max(-1, Math.min(1, (h - 12.5) / 6)) });
}
function solJanelas(c, m, x0, y0, x1, y1) {
  const L = luzHora(); if (!L.j || !m.cena || m.cena.fora || m.cena.gamer) return;
  if (!m._jan) { m._jan = []; for (let y = 0; y < m.h - 2; y++) for (let x = 0; x < m.w; x++) if (m.g[y][x] === WINDOW && !wallish(m.g[y + 1][x])) { let n = 1; while (m.g[y][x + n] === WINDOW) n++; m._jan.push([x, y + 1, n]); x += n - 1; } }
  const sp = _sprite('j' + L.jan, (g, n) => { const gr = g.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, 'rgba(' + L.jan + ',1)'); gr.addColorStop(0.45, 'rgba(' + L.jan + ',.7)'); gr.addColorStop(1, 'rgba(' + L.jan + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); });
  m._jan.forEach(([x, y, n]) => { if (x > x1 + 2 || x + n < x0 - 2 || y > y1 || y + 3 < y0) return; const k = L.inc * 0.7; c.save(); c.globalAlpha = L.j; c.transform(1, 0, k * -0.5, 1, y * k * 0.5, 0); for (let i = 0; i < n; i++) { c.drawImage(sp, 0, 0, 64, 64, x + i + 0.08, y, 0.38, 2.3); c.drawImage(sp, 0, 0, 64, 64, x + i + 0.54, y, 0.38, 2.3); } c.restore(); });
}
const _sprCache = new Map();
function _sprite(chave, desenha) { let cv = _sprCache.get(chave); if (cv) return cv; cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); desenha(g, 64); if (_sprCache.size > 40) _sprCache.delete(_sprCache.keys().next().value); _sprCache.set(chave, cv); return cv; }
// brilho de lâmpada e de luz: a figura é desenhada uma vez por cor e só reaproveitada (sem gradiente novo a cada quadro)
function piscaSprite(k) { return _sprite('p' + k, (g, n) => { const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.35, CORES[k]); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); }); }
function glowSprite(rgb) { return _sprite('g' + rgb, (g, n) => { const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); }); }
function pisca(c, x, y, k, r, t, i) {
  const a = Math.sin(t / 260 + i * 2.3); if (a < 0.15) return; const R = r * 3.2;
  c.globalAlpha = (0.55 + 0.45 * a) * a; c.drawImage(piscaSprite(k), x - R, y - R, R * 2, R * 2); c.globalAlpha = 1;
}
// --- Portas: toda entrada de sala ganha uma porta de correr que abre quando alguém chega perto e fecha depois ---
// As entradas são achadas no próprio mapa: buracos de até 3 quadradinhos nas paredes que cercam cada sala.
function achaPortas(m) {
  const g = m.g, at = (x, y) => (g[y] || [])[x], passa = (v) => v === FLOOR || v === RUG || v === MAT, parede = (v) => v === WALL || (v >= WINDOW && v <= PICTURE), L = [], visto = new Set();
  const lado = (x, y, dx, dy, n, v, sala) => {
    let muro = 0; for (let i = 0; i < n; i++) if (parede(at(x + dx * i, y + dy * i))) muro++; if (muro < n * 0.5) return;
    for (let i = 0; i < n; i++) {
      if (!passa(at(x + dx * i, y + dy * i))) continue; let k = i; while (k + 1 < n && passa(at(x + dx * (k + 1), y + dy * (k + 1)))) k++;
      const len = k - i + 1, px = x + dx * i, py = y + dy * i, id = px + ',' + py + ',' + v;
      if (len <= 3 && i > 0 && k < n - 1 && parede(at(x + dx * (i - 1), y + dy * (i - 1))) && parede(at(x + dx * (k + 1), y + dy * (k + 1))) && !visto.has(id)) { visto.add(id); L.push({ x: px, y: py, n: len, v, a: 0, t: 0, sala }); }
      i = k;
    }
  };
  (m.zones || []).forEach((z) => { if (z.w < 2 || z.h < 2) return; const x = z.x - 1, y = z.y - 1, w = z.w + 2, h = z.h + 2; if (x < 0 || y < 0 || x + w > m.w || y + h > m.h) return; lado(x, y, 1, 0, w, 0, z.name); lado(x, y + h - 1, 1, 0, w, 0, z.name); lado(x, y, 0, 1, h, 1, z.name); lado(x + w - 1, y, 0, 1, h, 1, z.name); });
  return L;
}
function desenhaPorta(c, d) {
  const a = d.a, x = d.x, y = d.y, n = d.n, e = a * a * (3 - 2 * a);          // abre e fecha com suavidade
  const MC = window.SALINHA_MARCA, madeira = MC && /^#[0-9a-f]{6}$/i.test(MC.cor || '') ? MC.cor : '#b98850';          // no plano Supremo a porta ganha a cor da empresa
  if (d.v) {          // porta em parede lateral: a folha é vista de cima e corre para dentro da parede
    const h = n * (1 - 0.88 * e); c.fillStyle = '#2c3350'; c.fillRect(x + 0.34, y, 0.32, 0.0625); c.fillRect(x + 0.34, y + n - 0.0625, 0.32, 0.0625);
    c.fillStyle = '#6e4524'; c.fillRect(x + 0.4, y, 0.2, h); c.fillStyle = madeira; c.fillRect(x + 0.44, y + 0.04, 0.12, Math.max(0, h - 0.08)); return;
  }
  const topo = y + 0.44, alt = 0.64, vis = (n / 2) * (1 - 0.86 * e);
  c.fillStyle = 'rgba(30,24,20,.3)'; c.fillRect(x, y + 1.02, n, 0.06);          // trilho no chão
  for (const dir of [0, 1]) {
    const x0 = dir ? x + n - vis : x;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x0, topo + alt, vis, 0.07);          // sombra da folha
    c.fillStyle = '#6e4524'; c.fillRect(x0, topo, vis, alt);
    c.fillStyle = madeira; c.fillRect(x0 + 0.0625, topo + 0.0625, Math.max(0, vis - 0.125), alt - 0.125);
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x0 + 0.0625, topo + alt - 0.21, Math.max(0, vis - 0.125), 0.0625);
    if (vis > 0.36) {
      c.fillStyle = '#5c8ea3'; c.fillRect(x0 + 0.14, topo + 0.12, vis - 0.28, 0.25); c.fillStyle = '#bfe3ee'; c.fillRect(x0 + 0.17, topo + 0.15, vis - 0.34, 0.19);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x0 + 0.2, topo + 0.17, 0.05, 0.14);
      c.fillStyle = '#f2c14b'; c.fillRect(dir ? x0 + 0.09 : x0 + vis - 0.14, topo + 0.44, 0.05, 0.1);          // puxador
    }
  }
  c.fillStyle = '#2c3350'; c.fillRect(x, topo - 0.0625, n, 0.0625); c.fillRect(x - 0.03, topo - 0.0625, 0.0625, alt + 0.0625); c.fillRect(x + n - 0.0325, topo - 0.0625, 0.0625, alt + 0.0625);          // verga e batentes
}
function portas(c, m, t, x0, y0, x1, y1, people) {
  const P = portasDe(m); if (!P.length) return;
  for (const d of P) {
    const dt = d.t ? Math.min(100, t - d.t) : 0; d.t = t;
    let perto = false, eu = false;
    for (let i = 0; i < people.length && !perto; i++) { const p = people[i]; if (!p || p.rx == null) continue; const px = p.rx + 0.5, py = p.ry + 0.5; perto = d.v ? Math.abs(px - (d.x + 0.5)) < 1.75 && py > d.y - 0.9 && py < d.y + d.n + 0.9 : Math.abs(py - (d.y + 0.5)) < 1.75 && px > d.x - 0.9 && px < d.x + d.n + 0.9; if (perto && i === 0) eu = true; }
    if (d.tranca) { d.a = 0; perto = false; }
    if (perto && d.a === 0 && eu && window.SALINHA_JOGOS && window.SALINHA_JOGOS.efeito) window.SALINHA_JOGOS.efeito('porta');
    d.a = perto ? Math.min(1, d.a + dt / 260) : Math.max(0, d.a - dt / 420);
    if (d.x < x1 + 1 && d.x + (d.v ? 1 : d.n) > x0 - 1 && d.y < y1 + 1 && d.y + (d.v ? d.n : 1) + 0.2 > y0 - 1) {
      desenhaPorta(c, d);
      if (d.tranca) {          // cadeado no meio da porta
        const cx = d.v ? d.x + 0.5 : d.x + d.n / 2, cy = d.v ? d.y + d.n / 2 : d.y + 0.78, b = Math.sin(t / 500) * 0.015;
        c.fillStyle = 'rgba(20,22,31,.55)'; c.beginPath(); c.arc(cx, cy, 0.3, 0, 7); c.fill();
        c.strokeStyle = '#f3f1ea'; c.lineWidth = 0.055; c.beginPath(); c.arc(cx, cy - 0.06 + b, 0.1, Math.PI, 0); c.stroke();
        c.fillStyle = '#f2b84b'; c.fillRect(cx - 0.15, cy - 0.06 + b, 0.3, 0.22); c.fillStyle = '#8a5a12'; c.fillRect(cx - 0.025, cy + 0.01 + b, 0.05, 0.09);
      }
    }
  }
}
const portasDe = (m) => m._portas || (m._portas = achaPortas(m));
// Placas com o nome das salas. Sala com porta: a placa fica na parede, em cima da porta. Área aberta: num trecho de chão
// livre perto do topo; se não houver espaço livre, fica sem placa (o nome aparece ao entrar e no mapa).
const nomeSala = (n) => { try { return (window.SALINHA_NOME_SALA && window.SALINHA_NOME_SALA(n)) || n; } catch (e) { return n; } };   // o nome do time (escritorios.js) vai na placa
function placas(m) {
  if (m._placas) return m._placas; const L = [], g = m.g, livre = (x, y) => { const v = (g[y] || [])[x]; return v === FLOOR || v === RUG || v === MAT; };
  const P = portasDe(m);
  (m.zones || []).forEach((z) => {
    const ds = P.filter((d) => d.sala === z.name);
    if (ds.length) { const t = nomeSala(z.name); ds.forEach((d) => L.push(d.v ? { t, x: d.x + 0.5, y: d.y - 0.42, porta: 1 } : { t, x: d.x + d.n / 2, y: d.y + 0.2, porta: 1 })); return; }
    const nm = nomeSala(z.name), larg = Math.max(2, Math.ceil(nm.length * 0.2) + 1), cx = z.x + z.w / 2, xi = Math.floor(cx - larg / 2);
    for (let y = z.y; y < z.y + Math.min(z.h, 4); y++) { let ok = true; for (let i = 0; i < larg; i++) if (!livre(xi + i, y)) { ok = false; break; } if (ok) { L.push({ t: nm, x: cx, y: y + 0.5, porta: 0 }); return; } }
  });
  return (m._placas = L);
}
// Placas no padrão do site: na porta, etiqueta âmbar com degrau embaixo (como os botões da página); em área aberta,
// etiqueta escura discreta. Nome do jeito que a sala foi chamada, sem caixa alta.
function desenhaPlacas(c, m, x0, y0, x1, y1) {
  // placa discreta: plaquinha escura, fina, com letra pequena (como as placas de porta de um escritório de verdade)
  const L = placas(m); if (!L.length) return; const T = c.getTransform(), s = T.a, dpr = window.devicePixelRatio || 1, f = Math.round(Math.max(9 * dpr, Math.min(12 * dpr, s * 0.2)));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = '800 ' + f + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const caixa = (x, y, w, h, r, cor) => { c.fillStyle = cor; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
  for (const p of L) {
    if (p.x < x0 - 4 || p.x > x1 + 4 || p.y < y0 - 2 || p.y > y1 + 2) continue;
    const txt = p.t, w = Math.round(c.measureText(txt).width + f * 1.2), h = Math.round(f * 1.55), px = Math.round(T.e + p.x * s - w / 2), py = Math.round(T.f + p.y * s - h / 2), r = Math.max(2, Math.round(h * 0.22));
    if (p.porta) {
      caixa(px, py + Math.max(1, Math.round(dpr)), w, h, r, 'rgba(0,0,0,.28)'); caixa(px, py, w, h, r, 'rgba(255,255,255,.22)'); caixa(px + dpr, py + dpr, w - 2 * dpr, h - 2 * dpr, Math.max(1, r - 1), '#23262f');
      c.fillStyle = '#ece7da';
    } else { caixa(px, py, w, h, r, 'rgba(20,22,31,.5)'); c.fillStyle = 'rgba(243,241,234,.92)'; }
    c.fillText(txt, px + w / 2, py + h / 2 + f * 0.05);
  }
  c.restore();
}
/* ---------- enfeites com a marca da empresa (logo e cor; sem marca cadastrada, a da Salinha) ---------- */
const logos = new Map();
function marcaAtual() {
  const M = window.SALINHA_MARCA || {}, cor = corOk(M.cor) || '#f2b84b', nome = String(M.nome || (window.SALINHA_MARCA ? '' : 'Salinha')).slice(0, 40), url = M.logo || (window.SALINHA_MARCA ? '' : 'icone-192.png');
  let im = null; if (url) { im = logos.get(url); if (!im) { im = new Image(); im.crossOrigin = 'anonymous'; im.src = url; logos.set(url, im); } if (!im.complete || !im.naturalWidth) im = null; }
  return { cor, nome, im };
}
function logoEm(c, mc, cx, cy, tam) {
  if (mc.im) { const r = Math.min(tam / mc.im.naturalWidth, tam / mc.im.naturalHeight); const w = mc.im.naturalWidth * r, h = mc.im.naturalHeight * r; c.drawImage(mc.im, cx - w / 2, cy - h / 2, w, h); return; }
  const ini = (mc.nome || 'S').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'S';
  c.fillStyle = '#fff'; c.font = '900 ' + (tam * 0.55) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ini, cx, cy + tam * 0.03);
}
const escuro = (h, f) => { const [r, g, b] = hexRgb(h).map((v) => Math.round(v * f)); return 'rgb(' + r + ',' + g + ',' + b + ')'; };
function caixaR(c, x, y, w, h, r, cor) { c.fillStyle = cor; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); }
function desenhaMarca(c, m, x0, y0, x1, y1, tipos) {
  const L = m.cena.marca; if (!L || !L.length) return; const mc = marcaAtual();
  L.forEach((o) => {
    if (tipos && !tipos.includes(o.tipo)) return;
    if (o.x > x1 + 1 || o.x + o.w < x0 - 1 || o.y > y1 + 1 || o.y + o.h < y0 - 2) return;
    c.save();
    if (o.tipo === 'tapete') {
      caixaR(c, o.x + 0.08, o.y + 0.1, o.w - 0.16, o.h - 0.16, 0.25, escuro(mc.cor, 0.62)); caixaR(c, o.x + 0.14, o.y + 0.14, o.w - 0.28, o.h - 0.28, 0.2, mc.cor);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.05; c.setLineDash([0.12, 0.1]); c.strokeRect(o.x + 0.3, o.y + 0.3, o.w - 0.6, o.h - 0.6); c.setLineDash([]);
      logoEm(c, mc, o.x + o.w / 2, o.y + o.h / 2, Math.min(o.w, o.h) * 0.62);
    } else if (o.tipo === 'adesivo') {
      c.globalAlpha = 0.55; c.fillStyle = mc.cor; c.beginPath(); c.arc(o.x + o.w / 2, o.y + o.h / 2, Math.min(o.w, o.h) * 0.46, 0, 7); c.fill(); c.globalAlpha = 0.9; logoEm(c, mc, o.x + o.w / 2, o.y + o.h / 2, Math.min(o.w, o.h) * 0.55);
    } else if (o.tipo === 'totem') {
      const cx = o.x + 0.5; c.fillStyle = 'rgba(22,32,48,.22)'; c.beginPath(); c.ellipse(cx, o.y + 0.9, 0.38, 0.1, 0, 0, 7); c.fill();
      caixaR(c, cx - 0.33, o.y - 0.95, 0.66, 1.85, 0.08, escuro(mc.cor, 0.55)); caixaR(c, cx - 0.28, o.y - 0.9, 0.56, 1.7, 0.06, mc.cor);
      caixaR(c, cx - 0.24, o.y - 0.84, 0.48, 0.5, 0.05, '#ffffff'); logoEm(c, Object.assign({}, mc, mc.im ? {} : { nome: mc.nome }), cx, o.y - 0.59, 0.4);
      if (!mc.im) { c.fillStyle = mc.cor; c.beginPath(); c.arc(cx, o.y - 0.59, 0.19, 0, 7); c.fill(); logoEm(c, mc, cx, o.y - 0.59, 0.32); }
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '900 0.13px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const nm = (mc.nome || '').toUpperCase().slice(0, 14); if (nm) c.fillText(nm, cx, o.y - 0.1, 0.5);
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(cx - 0.18, o.y + 0.15, 0.36, 0.04); c.fillRect(cx - 0.18, o.y + 0.27, 0.26, 0.04);
    } else if (o.tipo === 'quadro') {
      const w = Math.max(0.8, Math.min(o.w, 3) - 0.2), h = 0.5, cx = o.x + o.w / 2, cy = o.y + 0.64;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(cx - w / 2 + 0.03, cy - h / 2 + 0.04, w, h);
      caixaR(c, cx - w / 2, cy - h / 2, w, h, 0.04, '#2b2f3a'); caixaR(c, cx - w / 2 + 0.05, cy - h / 2 + 0.05, w - 0.1, h - 0.1, 0.03, mc.cor);
      logoEm(c, mc, cx, cy, h * 0.66);
    } else if (o.tipo === 'letreiro') {
      const nm = mc.nome || 'Salinha', cx = o.x + o.w / 2, cy = o.y + 0.64, w = o.w - 0.15, h = 0.44;
      caixaR(c, cx - w / 2, cy - h / 2, w, h, 0.1, 'rgba(20,22,31,.9)');
      let tx = cx; if (mc.im) { logoEm(c, mc, cx - w / 2 + 0.3, cy, 0.36); tx = cx + 0.15; }
      c.shadowColor = mc.cor; c.shadowBlur = 8; c.fillStyle = mc.cor; c.font = '900 0.25px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, tx, cy + 0.01, w - (mc.im ? 0.7 : 0.25));
    }
    c.restore();
  });
}
function animate(c, m, t, x0, y0, x1, y1, people) {
  if (!ok || !m.cena) return window.SALINHA_ARTE.animate(c, m, t, x0, y0, x1, y1, people);
  try { if (m.cena.marca && m.cena.marca.length) { const mc = marcaAtual(), ch = mc.cor + '|' + mc.nome + '|' + (mc.im ? mc.im.src : ''); if (m._marcaK !== ch) { const pri = m._marcaK == null; m._marcaK = ch; if (!pri || mc.im || !(window.SALINHA_MARCA && window.SALINHA_MARCA.logo)) refaz(m); } } } catch (e) {}
  try { portas(c, m, t, x0, y0, x1, y1, people || []); } catch (e) {}
  try { desenhaPlacas(c, m, x0, y0, x1, y1); } catch (e) {}
  if (ANO && m.cena.papel && !calmoA) {      // papel picado dourado e prateado caindo devagar no jardim
    const s = m.cena.papel; if (s.x < x1 + 1 && s.x + s.w > x0 - 1 && s.y < y1 + 2 && s.y + s.h > y0 - 3) for (let i = 0; i < (LEVE ? 10 : 26); i++) { const u = (i * 0.6180339) % 1, v = (t / (6800 + (i % 7) * 600) + i * 0.137) % 1, vira = Math.abs(Math.sin(t / 380 + i * 1.9)); c.globalAlpha = 0.85 * Math.min(1, (1 - v) * 5); c.fillStyle = ['#ffd460', '#ffffff', '#bccade', '#f8c8ba'][i % 4]; c.fillRect(s.x + u * s.w + Math.sin(t / 900 + i) * 0.2, s.y - 1.8 + v * (s.h + 1.6), 0.09, 0.03 + 0.05 * vira); } c.globalAlpha = 1;
  }
  if (EPOCA && m.cena.bulbs) {
    m.cena.bulbs.forEach(([x, y, k], i) => { if (x > x0 - 1 && x < x1 + 1 && y > y0 - 1 && y < y1 + 1) pisca(c, x, y, k, 0.045, t, i); });
    (m.cena.xt || []).forEach((tr, n) => tr.b.forEach(([x, y, k], i) => { if (y >= tr.cut && x > x0 - 1 && x < x1 + 1 && y > y0 - 1 && y < y1 + 1) pisca(c, x, y, k, tr.r, t, i + n * 31); }));
    const s = m.cena.snow;
    if (s && s.x < x1 + 1 && s.x + s.w > x0 - 1 && s.y < y1 + 2 && s.y + s.h > y0 - 3) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 46; i++) { const u = (i * 0.6180339) % 1, v = ((t / (5200 + (i % 7) * 500)) + i * 0.137) % 1, sz = 0.045 + (i % 3) * 0.015; c.fillRect(s.x + u * s.w + Math.sin(t / 900 + i) * 0.15, s.y - 1.6 + v * (s.h + 1.6), sz, sz); } }
  }
  try { solJanelas(c, m, x0, y0, x1, y1); } catch (e) {}
  if (m.cena.mar) try { mexeMar(c, m, t, x0, y0, x1, y1); } catch (e) {}
  const at = (x, y) => (m.g[y] || [])[x];
  for (let ty = Math.max(0, y0); ty < Math.min(m.h, y1); ty++) for (let tx = Math.max(0, x0); tx < Math.min(m.w, x1); tx++) {
    if (at(tx, ty) !== WINDOW) continue; const b = at(tx, ty + 1); if (b === WALL || (b >= WINDOW && b <= PICTURE)) continue;
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(tx + (2 + (Math.floor(t / 420) + tx * 7 + ty * 13) % 11) / 16, ty + 0.5, 0.125, 0.0625);
    if (NATAL) for (let i = 0; i < 2; i++) { const k = (t / (2400 + i * 700) + i * 0.5 + tx * 0.31) % 1; c.fillRect(tx + 0.18 + ((i * 0.41 + tx * 0.17) % 1) * 0.62, ty + 0.24 + k * 0.46, 0.05, 0.05); }
  }
  m.cena.glow.forEach(([x, y, r], i) => {
    if (x < x0 - 2 || x > x1 + 2 || y < y0 - 2 || y > y1 + 2) return;
    const cor = m.cena.glow[i][3], rgb = cor === 'fogo' ? '255,150,60' : cor ? [1, 3, 5].map((k) => parseInt(cor.slice(k, k + 2), 16)).join(',') : '255,224,150';
    const a = (cor === 'fogo' ? 0.3 + 0.08 * Math.sin(t / 130 + i) + 0.05 * Math.sin(t / 47) : cor ? 0.16 + 0.04 * Math.sin(t / 700 + i * 1.7) : 0.2 + 0.05 * Math.sin(t / 520 + i * 1.7));
    c.globalAlpha = Math.min(0.6, a * (m.cena.gamer ? 1 : luzHora().g)); c.drawImage(glowSprite(rgb), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
  });
}
// Sentado no vaso: a parte de baixo do boneco vira um mosaico (quadradões), como censura de TV
const _mz = document.createElement('canvas'); _mz.width = 7; _mz.height = 6;
function censura(c, p, fx, fy) {
  const m = S.map && S.map(); if (!m || !m.cena || !p || p.moving) return;
  const cn = m.cena; if (cn._vasosN !== cn.extra.length) { cn._vasosN = cn.extra.length; cn._vasos = new Set(cn.extra.filter((o) => o.k === 'toilet_F').map((o) => Math.floor(o.x) + ',' + o.y)); }
  if (!cn._vasos.has(p.x + ',' + p.y)) return;
  const T = c.getTransform(), cv = c.canvas, dx = Math.round(T.a * (fx - 0.44) + T.e), dy = Math.round(T.d * (fy - 0.5) + T.f), dw = Math.round(T.a * 0.88), dh = Math.round(T.d * 0.54);
  if (dw < 8 || dh < 8 || dx < 0 || dy < 0 || dx + dw > cv.width || dy + dh > cv.height) return;
  const g = _mz.getContext('2d'); g.imageSmoothingEnabled = true; g.clearRect(0, 0, 7, 6); g.drawImage(cv, dx, dy, dw, dh, 0, 0, 7, 4);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false; c.drawImage(_mz, 0, 0, 7, 4, dx, dy, dw, dh); c.restore();
}
// Cadeira vista de costas: o encosto passa na frente do corpo de quem senta (a cabeça fica à mostra),
// para o boneco parecer sentado NA cadeira, e não em pé na frente dela. Vale para todo assento com desenho "_B".
let _encChave = '', _enc = null;
function encostoDe(c, p, fx, fy) {
  const m = S.map && S.map(); if (!ok || !m || !m.cena || !p || p.moving) return null;
  const chave = m.id + ':' + m.cena.extra.length + ':' + ((ED[m.id] && ED[m.id].v) || 0);
  if (_encChave !== chave) {
    _encChave = chave; _enc = new Map();
    scene(m).objs.forEach((o) => {
      if (o.prop || !/(_B|^audB)$/.test(String(o.spr || o.k).split('~')[0])) return;
      const fw = o.fw || 1, x0 = Math.round(o.x - fw / 2); for (let i = 0; i < fw; i++) { const t = (m.g[o.y] || [])[x0 + i]; if (t === CHAIR || t === SOFA) _enc.set((x0 + i) + ',' + o.y, o); }
    });
    // mesa que já vem com as cadeiras no desenho: a cadeira de baixo (de costas) também passa na frente de quem senta nela
    scene(m).objs.forEach((o) => {
      if (o.prop || String(o.spr || o.k).split('~')[0] !== 'mesa4set') return; const q = rect(o); if (!q) return;
      const x = Math.floor(o.x), y = Math.round(q.t + q.h - 0.5); for (let j = y - 1; j <= y + 1; j++) if ((m.g[j] || [])[x] === CHAIR && seat(m, x, j, CHAIR) === 'up' && !_enc.has(x + ',' + j)) _enc.set(x + ',' + j, Object.assign({ so: [x - 0.05, x + 1.05] }, o));
    });
  }
  const o = _enc.get(p.x + ',' + p.y); if (!o) return null; const q = rect(o); if (!q) return null;
  // de costas para a tela só a cabeça aparece: o corte fica no pescoço, ou no alto do encosto quando ele é mais baixo que isso.
  // "alto do encosto" = primeira linha desenhada de verdade (os desenhos do kit têm uma margem transparente em cima; cortar
  // na caixa deixava o cabelo cortado reto e um buraco até a cadeira)
  const topo = q.t + topoOpaco(q.r) * q.h, corte = Math.max(fy - 0.58, topo); if (q.t + q.h <= corte) return null;
  // o corpo só some da altura do assento para baixo (as pernas ficam embaixo dele); acima disso o encosto, desenhado por cima,
  // esconde só o que ele cobre: o cabelo e os ombros que passam pelos lados continuam à mostra
  const assento = Math.min(fy - 0.02, Math.max(corte, topo + (q.t + q.h - topo) * 0.6));
  return { o, q, corte, assento };
}
// fração da altura do desenho onde começa o que é visível (alfa > 60), guardada por desenho
const _topo = new Map();
function topoOpaco(r) {
  const ch = r.join(','); if (_topo.has(ch)) return _topo.get(ch);
  let f = 0; const im = IM(r);
  try {
    if (!im || !im.complete || !im.naturalWidth) return 0;      // ainda carregando: sem guardar, tenta de novo no próximo quadro
    const w = Math.max(1, Math.round(r[2])), h = Math.max(1, Math.round(r[3])), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, r[0], r[1], r[2], r[3], 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
    let y = 0; achou: for (; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) break achou;
    f = y >= h ? 0 : y / h;
  } catch (e) { f = 0; }
  _topo.set(ch, f); return f;
}
// antes do boneco: esconde o corpo abaixo do corte (ele está atrás do encosto); depois do boneco: a cadeira inteira por cima
let _encAberto = 0;
function encostoAntes(c, p, fx, fy) {
  while (_encAberto > 0) { c.restore(); _encAberto--; }
  const e = encostoDe(c, p, fx, fy); if (!e) return;
  c.save(); c.beginPath(); c.rect(fx - 2, fy - 4, 4, e.assento - (fy - 4)); c.clip(); _encAberto = 1;
}
function encosto(c, p, fx, fy) {
  if (_encAberto > 0) { c.restore(); _encAberto = 0; }
  const e = encostoDe(c, p, fx, fy); if (!e) return; const o = e.o, q = e.q;
  c.save(); c.beginPath(); if (o.so) c.rect(o.so[0], e.corte, o.so[1] - o.so[0], q.t + q.h - e.corte + 0.02); else c.rect(q.l - 0.02, e.corte, q.w + 0.04, q.t + q.h - e.corte + 0.02); c.clip(); c.imageSmoothingEnabled = false; sprite(c, o); c.restore();
}
window.SALINHA_CENA = { ready, render, px, over, animate, seat, portasDe, placas, censura, encosto, encostoAntes, on: () => ok,
  edicao: { alvoTam, alvoVira, lista: (id) => ((ED[id] && ED[id].d) || []).slice(), versao: (id) => (ED[id] && ED[id].v) || 0, remonta: (m, lista) => remonta(m, lista), acha, guarda: (id, d, v) => { ED[id] = { d, v }; try { localStorage.setItem('salinha.mapaEd', JSON.stringify(ED)); } catch (e) {} },
    onde: (o) => { const q = rect(o); return q && { l: q.l, t: q.t, w: q.w, h: q.h }; },
    peca: (c, k, x, b, w, espelha) => { const r = AT && AT[k]; if (!r) return false; const im = IM(r); if (!im) { pedePg(r[4]); return false; } const h = w * r[3] / r[2]; if (espelha) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(im, r[0], r[1], r[2], r[3], -w / 2, b - h, w, h); c.restore(); } else c.drawImage(im, r[0], r[1], r[2], r[3], x - w / 2, b - h, w, h); return h; },
    cidade: (w, h, T) => { const cv = document.createElement('canvas'); cv.width = w * T; cv.height = h * T; pintaChao(cv, { w, h, g: [], cena: { fora: 1, chao: [{ k: 'cidade', x: 0, y: 0, w, h }] } }); return cv; },
    AT: () => AT, img: () => img, imDe: (r) => (r ? IM(r) : null), pedeKit: (fim) => { let n = PG.filter((p) => !p.img).length; if (!n) return false; PG.forEach((p, i) => { if (!p.img) pedePg(i, () => { if (--n === 0 && fim) fim(); }); }); return true; }, tapKit, D: () => D, objs: (m) => scene(m).objs, seatDe: (m, x, y, t) => seat(m, x, y, t), medidas: (m) => { const sc = scene(m); return sc.objs.map((o) => { const q = rect(o); return q && { k: o.spr || o.k, x: o.x, y: o.y, w: +q.w.toFixed(2), h: +q.h.toFixed(2), prop: !!o.prop, fixo: o.w != null }; }).filter(Boolean).concat((sc.walls || []).map((o) => { const q = rect(o); return q && { k: o.k, x: o.x, y: o.y, w: +q.w.toFixed(2), h: +q.h.toFixed(2), parede: 1, fixo: o.w != null }; }).filter(Boolean)); }, TIPO: Object.keys(TIPO), T: { FLOOR, WALL, CHAIR, TABLE, SOFA, RUG, PLANT, CABINET } } };
})();
