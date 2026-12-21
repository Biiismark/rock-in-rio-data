// Modo editor de mapa, só para os adm da Salinha: mover, apagar e colocar móveis, itens de parede, tapetes, piso,
// cores dos móveis, luzes e enfeites com a marca da empresa. O que é salvo vale para todos os prédios que usam o mapa.
// Clique = editar; arrastar continua movendo a câmera; a roda continua dando zoom.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_EDITOR) return;
const { $, el } = S;
const C = () => window.SALINHA_CENA, ED = () => C() && C().edicao;
// imagem onde está o desenho da peça: o atlas de sempre ou uma página do kit 2 (que pode ainda não ter chegado)
const imDe = (r) => (r && ED().imDe ? ED().imDe(r) : ED().img());
let A = null, T = null, hover = null, cvEl = null;                // A = edição aberta; T = transformação do mundo no último quadro
const CORES = ['base', 'mostarda', 'terracota', 'musgo', 'grafite', 'vinho', 'rosa', 'creme', 'petroleo', 'navy', 'lilas', 'azul', 'ciano'];
const NOME_COR = { base: 'Original', mostarda: 'Mostarda', terracota: 'Terracota', musgo: 'Musgo', grafite: 'Grafite', vinho: 'Vinho', rosa: 'Rosa', creme: 'Creme', petroleo: 'Petróleo', navy: 'Marinho', lilas: 'Lilás', azul: 'Azul', ciano: 'Ciano' };
const PISOS = [['madeira', 'Madeira'], ['parquet', 'Tacos'], ['carpete', 'Carpete'], ['cimento', 'Cimento queimado'], ['marmore', 'Mármore'], ['ladrilho', 'Ladrilho'], ['xadrez', 'Xadrez'], ['deck', 'Deck'], ['areia', 'Areia']];
const TIPOS = [['bloqueia', 'Ninguém passa'], ['senta', 'Dá para sentar'], ['mesa', 'Mesa'], ['sofa', 'Sofá'], ['livre', 'Passa por cima']];
const MARCAS = [['quadro', 'Quadro com o logo (parede)'], ['letreiro', 'Letreiro com o nome (parede)'], ['tapete', 'Tapete com o logo'], ['totem', 'Totem de recepção'], ['adesivo', 'Logo no chão']];
// Ícones próprios do jogo, em traço (o mesmo desenho dos botões da barra), cada ferramenta com a sua cor. Nada de emoji.
const IC = {
  andar: 'M13 3.5a1.6 1.6 0 1 0 .01 0M12.5 8l-3 4.2 3.2 2.3V20M9.5 12.2L6 13M12.7 10.2l4 2.3M9.5 20l1.2-3.5',
  sel: 'M5 3.5l14 6.8-6 2.1-2.1 6.1z', mover: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  virar: 'M20 11a8 8 0 0 0-14.3-4.3L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.3L20 15.5M20 20v-4.5h-4.5',
  tamanho: 'M5 19L19 5M13 5h6v6M11 19H5v-6', apagar: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  movel: 'M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2',
  parede: 'M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 3-3 5 5M15.5 9.2a.4.4 0 1 0 .01 0', tapete: 'M6 5h12v14H6zM9.5 8.5h5v7h-5zM6 3v2M10 3v2M14 3v2M18 3v2M6 19v2M10 19v2M14 19v2M18 19v2',
  piso: 'M4 4h16v16H4zM4 12h16M12 4v8M8 12v8M16 12v8', cores: 'M12 3c4 4.6 6 7.3 6 10a6 6 0 0 1-12 0c0-2.7 2-5.4 6-10zM9.5 14a2.5 2.5 0 0 0 2.5 2.5',
  luz: 'M9 18h6M10 21h4M8.2 14.2a6 6 0 1 1 7.6 0c-.6.6-.8 1.2-.8 1.8H9c0-.6-.2-1.2-.8-1.8z', marca: 'M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.7l1.1-6L3.4 9.5l6-.8z',
  menor: 'M5 12h14', maior: 'M12 5v14M5 12h14', frente: 'M9 9h11v11H9zM15 9V4H4v11h5', tras: 'M4 4h11v11H4zM15 9h5v11H9v-5', desfaz: 'M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3'
};
const svg = (k, t) => '<svg viewBox="0 0 24 24" width="' + (t || 20) + '" height="' + (t || 20) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[k] + '"/></svg>';
const GRUPOS = [['Mexer no que já existe', [['andar', 'Andar', '#9aa0b8'], ['sel', 'Selecionar', '#f2b84b'], ['mover', 'Mover', '#4f8cff'], ['virar', 'Virar', '#a78bfa'], ['tamanho', 'Tamanho', '#2ec4b6'], ['apagar', 'Apagar', '#ff6b6b']]],
  ['Colocar coisa nova', [['movel', 'Móvel', '#5fd39c'], ['parede', 'Parede', '#ff7aa2'], ['tapete', 'Tapete', '#ffb04a'], ['piso', 'Piso', '#d49a6a'], ['cores', 'Cores', '#e879f9'], ['luz', 'Luz', '#ffd66b'], ['marca', 'Marca', '#f2b84b']]]];
// vitrine separada por abas: cada desenho cai na primeira categoria que combina com o nome dele
const ABAS = [['todos', 'Tudo'], ['mesas', 'Mesas'], ['assentos', 'Cadeiras e sofás'], ['armarios', 'Armários'], ['plantas', 'Plantas'], ['cozinha', 'Cozinha'], ['tec', 'Tecnologia'], ['lazer', 'Lazer'], ['decor', 'Decoração'], ['natal', 'Natal'], ['outros', 'Outros']];
const REGRAS = [
  ['natal', /^(advent|balls|banner|bells|bow|cal$|cane|scane|flake|garl|hat$|lights|mistletoe|nativity|npole|pine|star$|x[a-z]|gift|sgift|santa|stock|wreath|garland|poins|nutc|ghouse|panettone|turkey|dtree|candle|gman|sleigh|reindeer|snowman|presep|cookies)/],
  ['lazer', /^(chess|darts|vinyl|castelo|bola|gsol|pool|foos|arcade|dardos|xadrez|juke|guitar|violao|piano|console|ping|prancha|estante_jogos|fogueira|toalha|guarda_sol|boia|rede)/],
  ['tec', /^(speaker|panel_F|ventilador|stage|tv|screen|tela|server|printer|copier|laptop|tablet|pcg|vitrola|caixa_som|mic|projetor|phone|speakerph|fone|shred)/],
  ['cozinha', /^(choc$|cart$|ccart|fridge|frigobar|cupboard|adega|garrafas|lanches|empe_|geladeira|micro|vend|cooler|purifier|balc|espre_|cafe|choco|carrinho|bar|fruteira|chaleira|mug|pizza|cake|fruit|toast|bowl|copo|sink|pia|fogao|quiosque|isopor|mesa_xicaras)/],
  ['plantas', /^(flowers|grass|vase|botanicos|cacto|ripas_planta|tronco|pedra|fountain|pl\d|plant|figueira|coqueiro|bush|cerca|tree|arvore|succ|vaso|mesa_flores|palm|estante_plantas|flor)/],
  ['assentos', /(audB|pufe|banco_|chair|sofa|armch|puff|banq|stool|bench|couro_|bordo_|mesh_|oliva_|aud_|gch_|egg|poltrona|espreg|toilet)/],
  ['mesas', /^(mtable|desk|duplo|mesa|table|rtable|bistro|classica|recep|counter|podium)/],
  ['armarios', /^(wshelf|coat_|trash|exting|biombo|vidro_F|umb$|guarda_chuva|elev_|shelf|estante|file|locker|cabinet|armario|rack|prat|cabide|cred|aquario|aqua|lixeira|bin)/],
  ['decor', /^(geo|wmap|trophy|pendant|post$|capacho|placa_|cat$|dog$|gato|q_|quadro|cork|lousa|clock|relogio|neon|mount|chart|map|poster|espelho|mirror|luminaria|lamp|rug|rteal|rcoral|runner|tapR|lareira|fireplace|flip|moodboard|retrato|globe|books|papers|penc|card|plush|trofeu)/]
];
const TAP2 = { tap_geo: 'Geométrico cinza e amarelo', tap_listra: 'Listrado azul com franja', tap_classico: 'Listras coral e azul', tap_creme: 'Felpudo creme', tap_grafite: 'Felpudo grafite', tap_juta: 'Redondo de juta', tap_azul: 'Redondo azul', tap_passadeira: 'Passadeira vermelha', tap_cinza: 'Passadeira cinza', tap_fibra: 'Capacho de fibra', tap_borracha: 'Capacho de borracha', tap_pele: 'Pele branca', tap_natal: 'Redondo de Natal', tap_boasfestas: 'Capacho de Natal' };
const EM_MESA = /^(pc_|plantinha_|natal_(mini_arvore|vela|globo|biscoito|casinha|panetone|prato_biscoitos|caneca|presente_peq|pinhas)|luz_(abajur|articulada)|som_(fones|mic_podcast|radio|mixer))/;
const KIT2 = [['natal', /^natal_/], ['lazer', /^jogo_/], ['tec', /^(painel_|tv_|telao_|totem_|pc_|som_)/], ['cozinha', /^coz_/], ['plantas', /^(arvore_|planta_|plantinha_)/], ['assentos', /^(cad_|banqueta_|sofa_|banco_)/], ['mesas', /^mesa_/], ['armarios', /^arm_/], ['decor', /^(tap_|luz_|lareira_)/]];
const categoria = (k) => { const b = k.split('~')[0], r = ((ED() && ED().AT()) || {})[b]; for (const [id, re] of (r && r[4] != null ? KIT2 : REGRAS)) if (re.test(b)) return id; return 'outros'; };
const DICA = {
  andar: 'Clique no mapa para andar, como sempre. Use para chegar perto do que vai editar.',
  mover: 'Clique no móvel que quer mudar de lugar e depois no lugar novo. Esc cancela.',
  sel: 'Clique em qualquer móvel. Aparecem as opções dele: mover, virar, aumentar, diminuir, pôr na frente ou atrás, e apagar.',
  virar: 'Clique num sofá, cadeira ou móvel que tenha mais de um lado. Cada clique gira para o próximo lado: frente, esquerda, costas, direita.',
  tamanho: 'Clique num móvel ou item de parede e use os botões para aumentar ou diminuir. Vale também para os móveis que já vieram no mapa.',
  apagar: 'Clique no que quer tirar. Sai primeiro o que está por cima (móvel, depois tapete).',
  movel: 'Escolha o móvel na vitrine e clique no chão para colocar.',
  parede: 'Escolha o item e clique na parede.',
  tapete: 'Escolha o tapete, clique num canto e depois no canto oposto.',
  piso: 'Escolha o piso e a cor, clique num canto da área e depois no canto oposto.',
  cores: 'Escolha as cores, clique num canto da área e depois no canto oposto. Vale para os móveis dentro dela.',
  luz: 'Escolha a cor e clique onde a luz fica.',
  marca: 'Usa o logo e a cor da empresa do prédio (sem marca cadastrada, aparece a da Salinha).'
};
const css = el('style');
css.textContent = '#bEditor{background:linear-gradient(160deg,#f7c661,#f2a23c)!important;color:#231a05!important}'
  + '#edMapa{position:fixed;left:12px;top:72px;z-index:70;width:332px;max-height:calc(100vh - 72px - 104px);display:flex;flex-direction:column;border-radius:18px;background:rgba(20,22,31,.96);border:1px solid rgba(242,184,75,.45);box-shadow:0 18px 50px rgba(0,0,0,.5);color:#f3f1ea;font:600 13px Nunito,system-ui,sans-serif;backdrop-filter:blur(10px)}'
  + '#edMapa header{display:flex;align-items:center;gap:8px;padding:12px 12px 8px}#edMapa header b{flex:1;font-size:15px;font-weight:900}#edMapa header small{display:block;color:#9aa0b8;font-weight:700;font-size:11.5px}'
  + '#edMapa .abas{display:flex;gap:5px;overflow-x:auto;padding:2px 0 7px;scrollbar-width:thin}#edMapa .abas button{flex:none;padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#d7dae6;font:800 11.5px Nunito,system-ui,sans-serif;cursor:pointer;white-space:nowrap}#edMapa .abas button.on{background:#f2b84b;border-color:#f2b84b;color:#231a05}'
  + '#edMapa .vazio{color:#9aa0b8;font-size:12px;padding:8px 2px;grid-column:1/-1}#edMapa .tam{display:flex;align-items:center;gap:10px;margin:6px 0 10px}#edMapa .tam canvas{width:72px;height:72px;border-radius:12px;background:rgba(255,255,255,.06)}#edMapa .tam button{width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.08);color:#fff;font:900 22px Nunito,system-ui,sans-serif;cursor:pointer}#edMapa .tam button:disabled,#edMapa .orig:disabled{opacity:.35;cursor:not-allowed}#edMapa .tam b{min-width:52px;text-align:center;font:900 17px Nunito,system-ui,sans-serif}#edMapa .orig{padding:7px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#f3f1ea;font:800 12px Nunito,system-ui,sans-serif;cursor:pointer}'
  + '#edMapa .tam.item{margin:2px 0 8px}#edMapa .tam.item canvas{width:48px;height:48px}#edMapa .tam.item .vazio{padding:2px 0 0}#edMapa .acoes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0 8px}#edMapa .acoes button{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:12px;border:1px solid transparent;background:rgba(255,255,255,.06);color:#f3f1ea;font:800 12.5px Nunito,system-ui,sans-serif;cursor:pointer;text-align:left}#edMapa .acoes button i{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}#edMapa .acoes button:hover:not(:disabled){background:color-mix(in srgb,var(--c) 16%,transparent);border-color:var(--c)}#edMapa .acoes button:disabled{opacity:.35;cursor:not-allowed}#edMapa .acoes button:last-child{grid-column:1/-1;justify-content:center}'
  + '#edMapa .x{background:transparent;border:0;color:#9aa0b8;font-size:18px;cursor:pointer;padding:4px 8px}'
  + '#edMapa .grupos{padding:0 12px}#edMapa .gt{font:800 11px Nunito,system-ui,sans-serif;color:#9aa0b8;margin:6px 2px 4px}#edMapa .ferr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#edMapa .ferr button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 2px 5px;border-radius:14px;border:1px solid transparent;background:rgba(255,255,255,.06);color:#f3f1ea;font:800 10.5px Nunito,system-ui,sans-serif;cursor:pointer;transition:background .15s,transform .12s}#edMapa .ferr button i{width:34px;height:27px;border-radius:10px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}#edMapa .ferr button:hover{background:rgba(255,255,255,.1)}#edMapa .ferr button:active{transform:scale(.96)}#edMapa .ferr button.on{background:color-mix(in srgb,var(--c) 18%,transparent);border-color:var(--c)}#edMapa .ferr button.on i{background:var(--c);color:#14161f}#edMapa .ferr button:focus-visible,#edMapa .acoes button:focus-visible{outline:2px solid #f2b84b;outline-offset:2px}'
  + '#edMapa .dica{margin:9px 12px 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.05);color:#c9cbd6;font-size:12px;line-height:1.35}'
  + '#edMapa .op{padding:10px 12px;overflow-y:auto;flex:1;min-height:60px}#edMapa .op label{display:block;margin:8px 0 4px;color:#9aa0b8;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.04em}'
  + '#edMapa select,#edMapa input[type=text],#edMapa input[type=number]{width:100%;box-sizing:border-box;padding:7px 9px;border-radius:9px;border:1px solid rgba(255,255,255,.12);background:#11131b;color:#f3f1ea;font:700 13px Nunito,system-ui,sans-serif}'
  + '#edMapa input[type=color]{width:44px;height:30px;border:0;background:transparent;padding:0;cursor:pointer}#edMapa .lin{display:flex;gap:8px;align-items:center}#edMapa .lin>*{flex:1}'
  + '#edMapa .vitrine{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;max-height:260px;overflow-y:auto;margin-top:6px;padding:2px}#edMapa .vitrine button{aspect-ratio:1;border-radius:10px;border:2px solid transparent;background:rgba(255,255,255,.06);cursor:pointer;padding:2px;display:grid;place-items:center}#edMapa .vitrine button.on{border-color:#f2b84b;background:rgba(242,184,75,.16)}#edMapa .vitrine canvas{width:100%;height:100%;object-fit:contain}'
  + '#edMapa .cores{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}#edMapa .cores button{padding:4px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#f3f1ea;font:800 11px Nunito,system-ui,sans-serif;cursor:pointer}#edMapa .cores button.on{background:#f2b84b;color:#231a05;border-color:#f2b84b}'
  + '#edMapa footer{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,.08)}#edMapa footer button{flex:1;padding:9px 8px;border-radius:11px;border:0;font:900 12.5px Nunito,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.08);color:#f3f1ea}#edMapa footer .salva{background:#f2b84b;color:#231a05;box-shadow:0 3px 0 #b97f1c}#edMapa footer .salva:disabled{opacity:.45;box-shadow:none}#edMapa footer .st{flex-basis:100%;color:#9aa0b8;font-size:11.5px;font-weight:700;text-align:center}'
  + '#edMapa .conf{flex-basis:100%;display:flex;gap:6px}#edMapa .perigo{background:#c8343a!important;color:#fff!important}'
  + '@media (max-width:700px){#edMapa{left:6px;right:6px;width:auto;top:auto;bottom:6px;max-height:52vh}}';
document.head.append(css);

const fresco = () => { const c = C(); return !!(c && c.on && c.on() && c.edicao); };
const clone = (o) => JSON.parse(JSON.stringify(o));
const rascKey = (id) => 'salinha.edRasc.' + id;

// ---------- botão (só para adm) ----------
function botao() {
  if (!window.SALINHA_EU_ADM || $('#bEditor') || !fresco()) return; const canto = $('#canto'); if (!canto) return;
  const b = el('button'); b.id = 'bEditor'; b.type = 'button'; b.title = 'Editar o mapa (adm)';
  b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M13.5 6.5l3 3"/></svg>'; b.onclick = () => (A ? fecha() : abre()); canto.prepend(b);
}
document.addEventListener('salinha-adm', botao); S.on('enter', () => { setTimeout(botao, 800); setTimeout(botao, 4000); });

// ---------- ganchos no desenho do mapa ----------
function liga() {
  const c = C(); if (!c || c._ed) return; c._ed = 1;
  const an = c.animate, ov = c.over;
  c.animate = function (cx, m) { const r = an.apply(this, arguments); if (A && m && m.id === A.m.id) T = cx.getTransform(); return r; };
  c.over = function (cx, m) { const r = ov.apply(this, arguments); if (A && T && m && m.id === A.m.id) { try { desenha(cx); } catch (e) {} } return r; };
}
const tileDe = (e) => {
  if (!T || !cvEl) return null; const r = cvEl.getBoundingClientRect(), px = (e.clientX - r.left) * (cvEl.width / r.width), py = (e.clientY - r.top) * (cvEl.height / r.height);
  const x = (px - T.e) / T.a, y = (py - T.f) / T.d; return { fx: x, fy: y, x: Math.floor(x), y: Math.floor(y) };
};
let desce = null;
function onDown(e) { if (!A) return; desce = { x: e.clientX, y: e.clientY, id: e.pointerId }; }
function onMove(e) { if (!A) return; hover = tileDe(e); }
function onUp(e) {
  if (!A || !desce || e.pointerId !== desce.id || !e.isTrusted) return; const longe = Math.hypot(e.clientX - desce.x, e.clientY - desce.y) > 8; desce = null;
  if (longe || A.ferr === 'andar') return;
  const t = tileDe(e); if (!t) return;
  e.stopImmediatePropagation(); e.preventDefault();
  try { cvEl.dispatchEvent(new PointerEvent('pointercancel', { pointerId: e.pointerId, bubbles: true })); } catch (x) {}     // o jogo esquece o toque (não anda até lá)
  clique(t);
}
function onKey(e) {
  if (!A || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
  if (e.key === 'Escape') { A.sel = null; A.canto = null; e.stopPropagation(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); desfaz(); }
}

// ---------- abrir / fechar ----------
function abre() {
  if (!fresco()) { S.toast('O mapa ainda está carregando.'); return; }
  const m = S.map ? S.map() : null; if (!m) return; liga();
  cvEl = $('#cv');
  let lista = ED().lista(m.id), rasc = null; try { rasc = JSON.parse(localStorage.getItem(rascKey(m.id)) || 'null'); } catch (e) {}
  const temRasc = rasc && Array.isArray(rasc.d) && JSON.stringify(rasc.d) !== JSON.stringify(lista);
  A = { m, lista: temRasc ? rasc.d : lista, salvo: clone(lista), hist: [], ferr: 'sel', sel: null, canto: null,
    opt: { k: null, fw: 1, t: 'bloqueia', w: 0, piso: 'madeira', cor: '#b98a5e', grade: false, neon: false, rejunte: '#efe5d7', luz: '#ffd27a', raio: 1.6, marca: 'quadro', larg: 2, rug: 'rteal', es: {} } };
  if (temRasc) { A.hist.push(A.lista.length); ED().remonta(m, A.lista); }
  cvEl.addEventListener('pointerdown', onDown, true); cvEl.addEventListener('pointermove', onMove, true); cvEl.addEventListener('pointerup', onUp, true);
  addEventListener('keydown', onKey, true);
  painel(); if (temRasc) status('Voltou o rascunho que não tinha sido salvo.');
}
function fecha(forca) {
  if (!A) return;
  if (!forca && sujo()) { confirma('Sair sem salvar? As mudanças voltam ao que estava salvo.', 'Sair sem salvar', () => { try { localStorage.removeItem(rascKey(A.m.id)); } catch (e) {} ED().remonta(A.m, A.salvo); fecha(true); }); return; }
  cvEl.removeEventListener('pointerdown', onDown, true); cvEl.removeEventListener('pointermove', onMove, true); cvEl.removeEventListener('pointerup', onUp, true);
  removeEventListener('keydown', onKey, true);
  const p = $('#edMapa'); if (p) p.remove(); A = null; T = null;
}
const sujo = () => A && JSON.stringify(A.lista) !== JSON.stringify(A.salvo);

// ---------- aplicar passos ----------
function faz(passos, msg) {
  if (!passos.length) return; A.lista.push(...passos); A.hist.push(passos.length);
  ED().remonta(A.m, A.lista); guardaRasc(); status(msg || ''); atualiza();
}
function desfaz() {
  if (!A || !A.hist.length) return; const n = A.hist.pop(); A.lista.splice(A.lista.length - n, n);
  ED().remonta(A.m, A.lista); guardaRasc(); status('Desfeito.'); atualiza(); if (A.sel && A.sel.tam) { A.sel = null; painel(); }
}
function guardaRasc() { try { if (sujo()) localStorage.setItem(rascKey(A.m.id), JSON.stringify({ d: A.lista, t: Date.now() })); else localStorage.removeItem(rascKey(A.m.id)); } catch (e) {} }
const tipoNome = (tt) => { const T0 = ED().T; return tt === T0.CHAIR ? 'senta' : tt === T0.TABLE ? 'mesa' : tt === T0.SOFA ? 'sofa' : tt === T0.FLOOR ? 'livre' : 'bloqueia'; };
// passo que recoloca o que foi achado num quadradinho novo
function recoloca(a, x, y) {
  const o = a.o;
  if (a.tipo === 'extra') { const op = {}; ['w', 'dy', 'spr', 'nofg', 'sombra'].forEach((k) => { if (o[k] != null) op[k] = o[k]; }); return { op: 'put', k: o.k, x, y, fw: o.fw || 1, fh: o.fh || 1, t: tipoNome(o.tt), o: op }; }
  if (a.tipo === 'tile') return { op: 'tile', x, y, t: a.t };
  if (a.tipo === 'parede') return { op: 'wall', k: o.k, x, y, o: o.w ? { w: o.w } : {} };
  if (a.tipo === 'marca') return { op: 'marca', tipo: o.tipo, x, y, w: o.w, h: o.h };
  if (a.tipo === 'luz') return { op: 'luz', x: x + 0.5, y: y + 0.5, r: o[2], cor: o[3] };
  if (a.tipo === 'tapete') return { op: 'rug', k: o.k, x, y, w: o.w, h: o.h };
  return null;
}
// tudo o que dá para fazer com o que está num quadradinho (para a ferramenta Selecionar)
function pega(x, y) { const m = A.m, a = ED().acha(m, x, y), tam = ED().alvoTam(m, x, y), vira = ED().alvoVira(m, x, y); return a || tam ? { x, y, a, tam, vira, pega: 1 } : null; }
function clique(t) {
  const m = A.m, o = A.opt, g = m.g, T0 = ED().T, pv = (x, y) => (g[y] || [])[x], parede = (v) => v === T0.WALL || (v >= 10 && v <= 13);
  if (t.x < 0 || t.y < 0 || t.x >= m.w || t.y >= m.h) return;
  const f = A.ferr;
  if (f === 'apagar') { const a = ED().acha(m, t.x, t.y); if (!a) { status('Nada para apagar aqui.'); return; } faz([{ op: 'del', x: t.x, y: t.y }], 'Apagado.'); return; }
  if (f === 'sel') { A.sel = pega(t.x, t.y); painel(); status(A.sel ? 'Escolha o que fazer com este item.' : 'Nada aqui. Clique em cima de um móvel.'); return; }
  if (f === 'virar') {
    const a = ED().alvoVira(m, t.x, t.y); if (!a) { status('Esse item só tem um lado desenhado. Escolha outro modelo na vitrine.'); return; }
    const d = a.pode[(a.pode.indexOf(a.atual) + 1) % a.pode.length], nome = { down: 'a frente', up: 'trás (de costas)', left: 'a esquerda', right: 'a direita' }[d];
    faz([{ op: 'vira', x: t.x, y: t.y, d }], 'Virado para ' + nome + '. Clique de novo para girar mais.'); return;
  }
  if (f === 'tamanho') {
    const a = ED().alvoTam(m, t.x, t.y); if (!a) { status('Clique em cima de um móvel ou de um item de parede.'); return; }
    A.sel = { tam: a, x: t.x, y: t.y }; painel(); status('Use − e + para mudar o tamanho.'); return;
  }
  if (f === 'mover') {
    if (!A.sel) { const a = ED().acha(m, t.x, t.y); if (!a) { status('Clique em cima de um móvel.'); return; } if (a.tipo === 'tapeteG') { status('Esse tapete faz parte do chão: apague e coloque outro com a ferramenta Tapete.'); return; } A.sel = { a, x: t.x, y: t.y }; status('Agora clique no lugar novo.'); return; }
    const novo = recoloca(A.sel.a, t.x, t.y); const de = A.sel; A.sel = null; if (!novo) return;
    if (novo.op === 'wall' && !parede(pv(t.x, t.y))) { status('Item de parede só vai na parede.'); return; }
    faz([{ op: 'del', x: de.x, y: de.y }, novo], 'Mudou de lugar.'); if (A.voltaSel) { A.voltaSel = false; A.ferr = 'sel'; A.sel = pega(t.x, t.y); painel(); } return;
  }
  if (f === 'movel') { if (!o.k) { status('Escolha um móvel na vitrine.'); return; } if (parede(pv(t.x, t.y))) { status('Clique no chão.'); return; } const op = o.w ? { w: o.w } : {}; const tl = pv(t.x, t.y), emCima = EM_MESA.test(o.k) && (tl === 2 || tl === 4 || tl === 8); if (emCima) { op.dy = 0.72; op.sombra = 0.01; }   // computador, vasinho e enfeite pequeno clicados numa mesa ficam em cima dela
    faz([{ op: 'put', k: o.k, x: t.x, y: t.y, fw: emCima ? 1 : o.fw, fh: 1, t: emCima ? 'mesmo' : o.t, o: op }], emCima ? 'Colocado em cima da mesa.' : 'Colocado.'); return; }
  if (f === 'parede') { if (!o.k) { status('Escolha um item na vitrine.'); return; } if (!parede(pv(t.x, t.y))) { status('Clique na parede (a faixa escura em cima do chão).'); return; } faz([{ op: 'wall', k: o.k, x: t.x, y: t.y, o: o.w ? { w: o.w } : {} }], 'Colocado na parede.'); return; }
  if (f === 'luz') { faz([{ op: 'luz', x: t.fx, y: t.fy, r: o.raio, cor: o.luz }], 'Luz colocada.'); return; }
  if (f === 'marca' && (o.marca === 'quadro' || o.marca === 'letreiro')) { if (!parede(pv(t.x, t.y))) { status('Clique na parede.'); return; } faz([{ op: 'marca', tipo: o.marca, x: t.x, y: t.y, w: o.marca === 'quadro' ? Math.min(o.larg, 3) : o.larg, h: 1 }], 'Enfeite da marca colocado.'); return; }
  if (f === 'marca' && o.marca === 'totem') { faz([{ op: 'marca', tipo: 'totem', x: t.x, y: t.y }], 'Totem colocado.'); return; }
  // ferramentas de área: dois cliques (um canto e o oposto)
  if (!A.canto) { A.canto = { x: t.x, y: t.y }; status('Agora clique no canto oposto.'); return; }
  const x0 = Math.min(A.canto.x, t.x), y0 = Math.min(A.canto.y, t.y), w = Math.abs(A.canto.x - t.x) + 1, h = Math.abs(A.canto.y - t.y) + 1; A.canto = null;
  if (f === 'tapete') faz([{ op: 'rug', k: o.rug, x: x0, y: y0, w, h }], 'Tapete colocado.');
  else if (f === 'piso') { const op = { cor: o.cor }; if (o.piso === 'carpete') { if (o.grade) op.grade = 1; if (o.neon) op.neon = 1; } if (o.piso === 'ladrilho') { op.rejunte = o.rejunte; op.q = 8; } faz([{ op: 'chao', k: o.piso, x: x0, y: y0, w, h, o: op }], 'Piso trocado.'); }
  else if (f === 'cores') { const es = {}; Object.keys(o.es).forEach((k) => { if (o.es[k]) es[k] = o.es[k]; }); if (!Object.keys(es).length) { status('Escolha pelo menos uma cor.'); return; } faz([{ op: 'estilo', x: x0, y: y0, w, h, o: es }], 'Cores trocadas na área.'); }
  else if (f === 'marca') faz([{ op: 'marca', tipo: o.marca, x: x0, y: y0, w, h }], 'Enfeite da marca colocado.');
}

// ---------- desenho por cima do mapa (grade, cursor, prévias) ----------
function desenha(cx) {
  cx.save(); cx.setTransform(T); const m = A.m, s = T.a;
  const x0 = Math.max(0, Math.floor(-T.e / s)), y0 = Math.max(0, Math.floor(-T.f / s)), x1 = Math.min(m.w, Math.ceil((cx.canvas.width - T.e) / s)), y1 = Math.min(m.h, Math.ceil((cx.canvas.height - T.f) / s));
  cx.strokeStyle = 'rgba(20,22,31,.14)'; cx.lineWidth = 1 / s; cx.beginPath();
  for (let x = x0; x <= x1; x++) { cx.moveTo(x, y0); cx.lineTo(x, y1); } for (let y = y0; y <= y1; y++) { cx.moveTo(x0, y); cx.lineTo(x1, y); } cx.stroke();
  const caixa = (x, y, w, h, cor, fundo) => { if (fundo) { cx.fillStyle = fundo; cx.fillRect(x, y, w, h); } cx.strokeStyle = 'rgba(20,22,31,.75)'; cx.lineWidth = 5 / s; cx.strokeRect(x + 0.02, y + 0.02, w - 0.04, h - 0.04); cx.strokeStyle = cor; cx.lineWidth = 2.5 / s; cx.strokeRect(x + 0.02, y + 0.02, w - 0.04, h - 0.04); };
  if (A.sel) caixa(A.sel.x, A.sel.y, 1, 1, '#5fd39c', 'rgba(95,211,156,.18)');
  if (hover && A.ferr !== 'andar') {
    const h = hover;
    if (A.canto) { const x = Math.min(A.canto.x, h.x), y = Math.min(A.canto.y, h.y), w = Math.abs(A.canto.x - h.x) + 1, hh = Math.abs(A.canto.y - h.y) + 1; caixa(x, y, w, hh, '#f2b84b', 'rgba(242,184,75,.16)'); }
    else if (A.ferr === 'apagar') caixa(h.x, h.y, 1, 1, '#ff6b6b', 'rgba(255,90,90,.18)');
    else if (A.ferr === 'movel' && A.opt.k) { fantasma(cx, A.opt.k, h.x + A.opt.fw / 2, h.y + 1, A.opt.w); caixa(h.x, h.y, A.opt.fw, 1, '#f2b84b'); }
    else if (A.ferr === 'mover' && A.sel) { const a = A.sel.a; if (a.o && a.o.k && (a.tipo === 'extra')) fantasma(cx, a.o.k, h.x + (a.o.fw || 1) / 2, h.y + 1, a.o.w); caixa(h.x, h.y, (a.o && a.o.fw) || 1, 1, '#5fd39c'); }
    else caixa(h.x, h.y, 1, 1, '#f2b84b');
  }
  cx.restore();
}
function fantasma(cx, k, xc, base, w0) {
  const AT = ED().AT(), D = ED().D(), r = AT && AT[k], im = r && imDe(r); if (!r || !im) return;
  const w = w0 || r[2] / D, h = w * r[3] / r[2]; cx.globalAlpha = 0.6; cx.drawImage(im, r[0], r[1], r[2], r[3], xc - w / 2, base - h, w, h); cx.globalAlpha = 1;
}

// ---------- painel ----------
function status(t) { const s = $('#edMapa .st'); if (s) s.textContent = t || (sujo() ? 'Tem mudança sem salvar.' : 'Tudo salvo.'); }
function atualiza() { const p = $('#edMapa'); if (!p) return; const d = p.querySelector('.desf'); if (d) d.disabled = !A.hist.length; const sv = p.querySelector('.salva'); if (sv) sv.disabled = !sujo(); }
function confirma(msg, sim, fn) {
  const f = $('#edMapa footer'); if (!f) return; const box = el('div', 'conf'), a = el('button', 'perigo', sim), b = el('button', null, 'Voltar'); a.type = b.type = 'button';
  const st = f.querySelector('.st'); if (st) st.textContent = msg; a.onclick = () => { box.remove(); fn(); }; b.onclick = () => { box.remove(); status(); }; box.append(a, b); f.append(box);
}
function painel() {
  const old = $('#edMapa'); if (old) old.remove();
  const p = el('div'); p.id = 'edMapa';
  const hd = el('header'), tt = el('b'), x = el('button', 'x', '✕'); x.type = 'button'; x.title = 'Sair do editor'; x.onclick = () => fecha();
  tt.append('Editor de mapa', el('small', null, (A.m.name || A.m.id) + ' · vale para todos os prédios com este mapa')); hd.append(tt, x);
  const fr = el('div', 'grupos');
  GRUPOS.forEach(([titulo, L]) => {
    const g = el('div', 'ferr'); fr.append(el('div', 'gt', titulo), g);
    L.forEach(([k, nm, cor]) => { const b = el('button'), ic = el('i'); b.type = 'button'; b.dataset.k = k; b.style.setProperty('--c', cor); ic.innerHTML = svg(k, 20); b.append(ic, el('span', null, nm)); b.setAttribute('aria-pressed', A.ferr === k ? 'true' : 'false'); b.onclick = () => { A.ferr = k; A.sel = null; A.canto = null; A.voltaSel = false; painel(); }; if (A.ferr === k) b.classList.add('on'); g.append(b); });
  });
  const dica = el('div', 'dica', DICA[A.ferr]), op = el('div', 'op'); opcoes(op); if (A.ferr === 'sel' && A.sel && A.sel.pega) dica.hidden = true;   // com um item escolhido, o espaço é das ações dele
  const ft = el('footer'), desf = el('button', 'desf', 'Desfazer'), sv = el('button', 'salva', 'Salvar'), rest = el('button', null, 'Voltar ao original'), st = el('div', 'st');
  [desf, sv, rest].forEach((b) => { b.type = 'button'; }); desf.onclick = desfaz; sv.onclick = salva;
  rest.onclick = () => confirma('Tirar todas as edições deste mapa? (só vale depois de Salvar)', 'Tirar tudo', () => { if (!A.lista.length) return; A.lista = []; A.hist = []; ED().remonta(A.m, A.lista); guardaRasc(); status('Mapa original. Clique em Salvar para valer para todos.'); atualiza(); });
  ft.append(desf, sv, rest, st); p.append(hd, fr, dica, op, ft); document.body.append(p); status(); atualiza();
}
function vitrine(box, parede) {
  const AT = ED().AT(), im = ED().img(), D = ED().D(); if (!AT || !im) { box.append(el('div', null, 'Carregando os itens…')); return; }
  const busca = el('input'); busca.type = 'text'; busca.placeholder = 'Procurar (ex.: sofa, planta, quadro)'; const grade = el('div', 'vitrine'), abas = el('div', 'abas');
  let aba = A.opt.aba || 'todos';
  ABAS.forEach(([id, nome]) => { const b = el('button', id === aba ? 'on' : null, nome); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', id === aba ? 'true' : 'false'); b.onclick = () => { aba = A.opt.aba = id; [...abas.children].forEach((q) => { q.classList.toggle('on', q === b); q.setAttribute('aria-selected', q === b ? 'true' : 'false'); }); desenhaLista(); }; abas.append(b); });
  abas.setAttribute('role', 'tablist');
  const todos = Object.keys(AT).filter((k) => (!/^(x|nat_|snow)/.test(k) || /^xtree/.test(k)) && !/^(tx_|checktex)/.test(k) && !(AT[k][4] != null && (/^tap_/.test(k) || (/_[BLR]$/.test(k) && AT[k.replace(/_[BLR]$/, '_F')])))).sort();
  const desenhaLista = () => {
    grade.textContent = ''; const q = busca.value.trim().toLowerCase();
    const L = todos.filter((k) => (q ? k.toLowerCase().includes(q) : !k.includes('~')) && (aba === 'todos' || categoria(k) === aba)).slice(0, 220); if (!L.length) grade.append(el('div', 'vazio', 'Nada nesta aba' + (q ? ' com esse nome.' : '.')));
    L.forEach((k) => {
      const b = el('button'), cv = el('canvas'), r = AT[k]; b.type = 'button'; b.title = k; cv.width = 64; cv.height = 64;
      const g = cv.getContext('2d'), sc = Math.min(60 / r[2], 60 / r[3]); g.imageSmoothingQuality = 'high'; const ii = imDe(r); if (ii) g.drawImage(ii, r[0], r[1], r[2], r[3], 32 - r[2] * sc / 2, 32 - r[3] * sc / 2, r[2] * sc, r[3] * sc);
      if (A.opt.k === k) b.classList.add('on');
      b.onclick = () => { A.opt.k = k; A.opt.w = 0; A.opt.fw = Math.max(1, Math.min(6, Math.round(r[2] / D))); if (r[4] != null && !parede) A.opt.t = /^(cad_|banqueta_|natal_poltrona)/.test(k) ? 'senta' : /^(sofa_|banco_|natal_banco)/.test(k) ? 'sofa' : /^mesa_/.test(k) ? 'mesa' : 'bloqueia'; [...grade.children].forEach((q2) => q2.classList.toggle('on', q2 === b)); medidas(); };
      b.append(cv); grade.append(b);
    });
  };
  busca.oninput = desenhaLista; box.append(abas, busca, grade); desenhaLista();
  if (ED().pedeKit) ED().pedeKit(() => { if (grade.isConnected) desenhaLista(); });   // as páginas do kit 2 chegam e as miniaturas aparecem
  const md = el('div'); box.append(md);
  const medidas = () => {
    md.textContent = ''; if (!A.opt.k) return; const r = AT[A.opt.k];
    const vars = Object.keys(AT).filter((k) => k.split('~')[0] === A.opt.k.split('~')[0] && k !== A.opt.k);
    if (vars.length) { md.append(el('label', null, 'Outras cores deste item')); const cs = el('div', 'cores'); [A.opt.k.split('~')[0], ...vars].filter((v, i, a) => a.indexOf(v) === i).forEach((v) => { const b = el('button', v === A.opt.k ? 'on' : null, NOME_COR[v.split('~')[1]] || v.split('~')[1] || 'Original'); b.type = 'button'; b.onclick = () => { A.opt.k = v; medidas(); }; cs.append(b); }); md.append(cs); }
    const tam = el('input'); tam.type = 'number'; tam.min = '0.2'; tam.max = '8'; tam.step = '0.1'; tam.value = String(A.opt.w || +(r[2] / D).toFixed(2)); tam.oninput = () => { A.opt.w = Math.max(0.2, Math.min(8, +tam.value || 0)); };
    if (parede) { md.append(el('label', null, 'Largura (em quadradinhos)'), tam); return; }
    const ocupa = el('input'); ocupa.type = 'number'; ocupa.min = '1'; ocupa.max = '6'; ocupa.value = String(A.opt.fw); ocupa.oninput = () => { A.opt.fw = Math.max(1, Math.min(6, Math.round(+ocupa.value || 1))); };
    const tp = el('select'); TIPOS.forEach(([v, n]) => tp.append(new Option(n, v))); tp.value = A.opt.t; tp.onchange = () => { A.opt.t = tp.value; };
    const l1 = el('div', 'lin'), a1 = el('div'), a2 = el('div'); a1.append(el('label', null, 'Ocupa no chão'), ocupa); a2.append(el('label', null, 'Tamanho do desenho'), tam); l1.append(a1, a2);
    md.append(l1, el('label', null, 'Como funciona'), tp);
  };
  medidas();
}
function opcoes(op) {
  const o = A.opt, f = A.ferr;
  if (f === 'sel') {
    const s0 = A.sel && A.sel.pega ? A.sel : null; if (!s0) { op.append(el('div', 'vazio', 'Nenhum item escolhido. Clique num móvel no mapa.')); return; }
    const AT = ED().AT() || {}, im = ED().img(), k = (s0.tam && s0.tam.k) || (s0.a && s0.a.o && (s0.a.o.spr || s0.a.o.k)) || '', r = AT[k] || AT[String(k).split('~')[0]];
    const topo = el('div', 'tam item'), cv = el('canvas'), nm = el('div'); cv.width = 72; cv.height = 72;
    if (r && imDe(r)) { const g = cv.getContext('2d'), sc = Math.min(66 / r[2], 66 / r[3]); g.imageSmoothingQuality = 'high'; g.drawImage(imDe(r), r[0], r[1], r[2], r[3], 36 - r[2] * sc / 2, 36 - r[3] * sc / 2, r[2] * sc, r[3] * sc); }
    nm.append(el('b', null, String(k).split('~')[0] || 'Item'), el('div', 'vazio', s0.tam ? 'Tamanho ' + Math.round(s0.tam.f * 100) + '% · camada ' + (s0.tam.z > 0 ? '+' : '') + s0.tam.z : '')); nm.querySelector('b').style.cssText = 'min-width:0;text-align:left;font-size:14px'; topo.append(cv, nm);
    const ac = el('div', 'acoes'), bt = (ic, cor, txt, dica, pode, fn) => { const b = el('button'), q = el('i'); b.type = 'button'; b.title = dica; b.disabled = !pode; b.style.setProperty('--c', cor); q.innerHTML = svg(ic, 17); b.append(q, el('span', null, txt)); b.onclick = fn; ac.append(b); return b; };
    const refaz = (passo, msg) => { faz([passo], msg); A.sel = pega(s0.x, s0.y); painel(); };
    bt('mover', '#4f8cff', 'Mover', 'Clique aqui e depois no lugar novo', !!s0.a && s0.a.tipo !== 'tapeteG', () => { A.ferr = 'mover'; A.voltaSel = true; A.sel = { a: s0.a, x: s0.x, y: s0.y }; painel(); status('Agora clique no lugar novo.'); });
    bt('virar', '#a78bfa', 'Virar', s0.vira ? 'Girar para o próximo lado' : 'Este item só tem um lado desenhado', !!s0.vira, () => { const v = s0.vira, d = v.pode[(v.pode.indexOf(v.atual) + 1) % v.pode.length]; refaz({ op: 'vira', x: s0.x, y: s0.y, d }, 'Virado.'); });
    const tm = s0.tam, poeT = (f) => { f = Math.max(0.4, Math.min(2.5, Math.round(f * 20) / 20)); refaz({ op: 'tam', x: tm.x, y: tm.y, f }, 'Tamanho: ' + Math.round(f * 100) + '%.'); };
    bt('menor', '#2ec4b6', 'Menor', 'Diminuir 10%', !!tm && tm.f > 0.4, () => poeT(tm.f - 0.1)); bt('maior', '#2ec4b6', 'Maior', 'Aumentar 10%', !!tm && tm.f < 2.5, () => poeT(tm.f + 0.1));
    bt('frente', '#f2b84b', 'Para frente', 'Desenhar por cima dos vizinhos da mesma linha', !!tm && tm.z < 3, () => refaz({ op: 'ordem', x: tm.x, y: tm.y, z: tm.z + 1 }, 'Foi para a frente.'));
    bt('tras', '#f2b84b', 'Para trás', 'Desenhar por baixo dos vizinhos da mesma linha', !!tm && tm.z > -3, () => refaz({ op: 'ordem', x: tm.x, y: tm.y, z: tm.z - 1 }, 'Foi para trás.'));
    bt('apagar', '#ff6b6b', 'Apagar', 'Tirar este item do mapa', !!s0.a, () => { faz([{ op: 'del', x: s0.x, y: s0.y }], 'Apagado.'); A.sel = null; painel(); });
    op.append(topo, ac); return;
  }
  if (f === 'tamanho') {
    const a = A.sel && A.sel.tam; if (!a) { op.append(el('div', 'vazio', 'Nenhum item escolhido. Clique num móvel no mapa.')); return; }
    const AT = ED().AT() || {}, im = ED().img(), r = AT[a.k] || AT[a.k.split('~')[0]], lin = el('div', 'tam'), cv = el('canvas'), menos = el('button', null, '−'), mais = el('button', null, '+'), pct = el('b', null, Math.round(a.f * 100) + '%'), orig = el('button', 'orig', 'Tamanho original');
    cv.width = 72; cv.height = 72; if (r && imDe(r)) { const g = cv.getContext('2d'), sc = Math.min(66 / r[2], 66 / r[3]); g.imageSmoothingQuality = 'high'; g.drawImage(imDe(r), r[0], r[1], r[2], r[3], 36 - r[2] * sc / 2, 36 - r[3] * sc / 2, r[2] * sc, r[3] * sc); }
    const poe = (f) => { f = Math.max(0.4, Math.min(2.5, Math.round(f * 20) / 20)); if (Math.abs(f - a.f) < 0.001) return; a.f = f; faz([{ op: 'tam', x: a.x, y: a.y, f }], 'Tamanho: ' + Math.round(f * 100) + '%.'); painel(); };
    [menos, mais, orig].forEach((b) => { b.type = 'button'; }); menos.title = 'Diminuir 10%'; mais.title = 'Aumentar 10%'; menos.setAttribute('aria-label', 'Diminuir'); mais.setAttribute('aria-label', 'Aumentar');
    menos.onclick = () => poe(a.f - 0.1); mais.onclick = () => poe(a.f + 0.1); orig.onclick = () => poe(1); menos.disabled = a.f <= 0.4; mais.disabled = a.f >= 2.5; orig.disabled = Math.abs(a.f - 1) < 0.001;
    lin.append(cv, menos, pct, mais); op.append(el('label', null, 'Item escolhido: ' + a.k.split('~')[0]), lin, orig, el('div', 'vazio', 'De 40% a 250% do tamanho original. O espaço que o item ocupa no chão não muda.'));
    return;
  }
  if (f === 'movel') vitrine(op, false);
  else if (f === 'parede') vitrine(op, true);
  else if (f === 'tapete') {
    const AT = ED().AT() || {}; const ks = Object.keys(AT).filter((k) => /^(rteal|rcoral|runner|xr_|tapR|rug)/.test(k)).sort().concat(Object.keys(AT).filter((k) => /^tap_[a-z]+_1$/.test(k) && AT[k][4] != null).map((k) => k.slice(0, -2)).sort());
    op.append(el('label', null, 'Tapete')); const sel = el('select'); ks.forEach((k) => sel.append(new Option(TAP2[k] || k.replace('rteal', 'Tapete grande').replace('rcoral', 'Tapete listrado').replace('runner', 'Passadeira').replace('~', ' · '), k))); sel.value = ks.includes(o.rug) ? o.rug : ks[0]; o.rug = sel.value; sel.onchange = () => { o.rug = sel.value; }; op.append(sel);
  } else if (f === 'piso') {
    const sel = el('select'); PISOS.forEach(([v, n]) => sel.append(new Option(n, v))); sel.value = o.piso; sel.onchange = () => { o.piso = sel.value; A.canto = null; painel(); };
    const cor = el('input'); cor.type = 'color'; cor.value = o.cor; cor.oninput = () => { o.cor = cor.value; };
    op.append(el('label', null, 'Piso'), sel, el('label', null, 'Cor'), cor);
    if (o.piso === 'carpete') { [['grade', 'Placas (linhas finas)'], ['neon', 'Pontinhos coloridos (fliperama)']].forEach(([k, n]) => { const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = !!o[k]; c.onchange = () => { o[k] = c.checked; }; l.style.textTransform = 'none'; l.append(c, ' ' + n); op.append(l); }); }
    if (o.piso === 'ladrilho') { const rj = el('input'); rj.type = 'color'; rj.value = o.rejunte; rj.oninput = () => { o.rejunte = rj.value; }; op.append(el('label', null, 'Cor do rejunte'), rj); }
  } else if (f === 'cores') {
    [['sofa', 'Sofás e poltronas'], ['cadeira', 'Cadeiras de trabalho'], ['pufe', 'Pufes'], ['tapete', 'Tapetes'], ['aud', 'Poltronas de auditório']].forEach(([k, n]) => {
      op.append(el('label', null, n)); const cs = el('div', 'cores'); ['', ...CORES].forEach((v) => { const b = el('button', (o.es[k] || '') === v ? 'on' : null, v ? NOME_COR[v] : 'Não mexer'); b.type = 'button'; b.onclick = () => { o.es[k] = v; [...cs.children].forEach((q) => q.classList.toggle('on', q === b)); }; cs.append(b); }); op.append(cs);
    });
  } else if (f === 'luz') {
    const cor = el('input'); cor.type = 'color'; cor.value = o.luz; cor.oninput = () => { o.luz = cor.value; };
    const r = el('input'); r.type = 'number'; r.min = '0.5'; r.max = '6'; r.step = '0.1'; r.value = String(o.raio); r.oninput = () => { o.raio = Math.max(0.5, Math.min(6, +r.value || 1.6)); };
    const l = el('div', 'lin'), a = el('div'), b = el('div'); a.append(el('label', null, 'Cor da luz'), cor); b.append(el('label', null, 'Tamanho'), r); l.append(a, b); op.append(l);
  } else if (f === 'marca') {
    const sel = el('select'); MARCAS.forEach(([v, n]) => sel.append(new Option(n, v))); sel.value = o.marca; sel.onchange = () => { o.marca = sel.value; A.canto = null; painel(); };
    op.append(el('label', null, 'O que colocar'), sel);
    if (o.marca === 'quadro' || o.marca === 'letreiro') { const w = el('input'); w.type = 'number'; w.min = '1'; w.max = o.marca === 'quadro' ? '3' : '6'; w.value = String(o.larg); w.oninput = () => { o.larg = Math.max(1, Math.min(6, Math.round(+w.value || 2))); }; op.append(el('label', null, 'Largura (quadradinhos)'), w); }
    const MC = window.SALINHA_MARCA; op.append(el('div', 'dica', MC ? 'Marca deste prédio: ' + (MC.nome || 'sem nome') + '. Em cada prédio aparece a marca dele.' : 'Este prédio não tem marca cadastrada (é do plano Supremo), então aparece a da Salinha. Em cada prédio aparece a marca dele.'));
  } else if (f === 'mover' || f === 'apagar' || f === 'andar') {
    op.append(el('div', null, f === 'andar' ? 'Arraste para mover a câmera e use a roda (ou o pinça) para dar zoom, em qualquer ferramenta.' : 'Atalhos: Ctrl+Z desfaz, Esc cancela.'));
  }
}

// ---------- salvar ----------
async function salva() {
  if (!A || !sujo()) return; const CFG = window.SALINHA_CONFIG || {}, Cn = window.SALINHA_CONTA;
  const sv = $('#edMapa .salva'); if (sv) { sv.disabled = true; sv.textContent = 'Salvando…'; }
  try {
    const jwt = Cn && Cn.token ? await Cn.token() : null; if (!jwt) throw new Error('login');
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_mapa_salvar', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + jwt, 'content-type': 'application/json' }, body: JSON.stringify({ p_mapa: A.m.id, p_dados: A.lista }) });
    const d = r.ok ? await r.json() : null;
    if (!d || !d.ok) throw new Error(d && d.erro ? d.erro : 'http' + r.status);
    A.salvo = clone(A.lista); ED().guarda(A.m.id, clone(A.lista), d.versao || 0); guardaRasc(); status('Salvo. Quem entrar agora já vê o mapa novo.'); S.toast('Mapa salvo para todos os prédios.');
  } catch (e) {
    const m = String(e && e.message || e); status(m === 'login' ? 'Entre na sua conta para salvar.' : m === 'adm' ? 'Esta conta não é adm.' : /http404/.test(m) ? 'O servidor ainda não tem o lugar para guardar o mapa. O rascunho ficou guardado neste aparelho.' : 'Não consegui salvar agora. O rascunho ficou guardado neste aparelho.');
  }
  if (sv) sv.textContent = 'Salvar'; atualiza();
}

window.SALINHA_EDITOR = { abre, fecha, aberto: (id) => !!(A && (!id || A.m.id === id)), _estado: () => A, _T: () => T };
})();
