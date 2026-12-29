// Equipe: o que ajuda o dono a liderar o time de dentro do mapa.
// - Placa na mesa: em cima de cada boneco aparece o cliente, a tarefa e há quanto tempo a pessoa está nela.
// - Modo foco: a pessoa fica numa cabine de vidro. Quem chega perto "bate na porta"; a voz só liga se ela deixar entrar.
// - Mesa pesada: a pilha de papéis na mesa cresce com as tarefas abertas (e com as artes devolvidas do mural).
// - Sino de venda: quando a venda é de alguém do time (pelo código dele no link), cai confete em cima do boneco.
// - Daily na porta (o dono liga): três perguntas rápidas ao chegar; o dono vê o quadro do dia.
// Tudo isso viaja na presença do prédio (S.meta.pl) e pelo canal de mensagens (k:'eq'); só os códigos de venda,
// a daily e o mural ficam no servidor.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || J.TIPOS.equipe) return;
const { $, el, store } = S, { TIPOS, bt } = J;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey), pid = () => new URLSearchParams(location.search).get('p') || '';
const token = () => (store.get('donos', {}) || {})[pid()] || '';
const dono = () => !!(S.dono && S.dono());
const eu = () => S.me();
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const mesmo = (a, b) => { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || x.split(/\s+/)[0] === y.split(/\s+/)[0]); };
const dinheiro = (c) => { try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((c || 0) / 100); } catch (e) { return 'R$ ' + ((c || 0) / 100).toFixed(2); } };
const dur = (ms) => { const m = Math.max(0, Math.floor((Date.now() - ms) / 60000)); return m < 1 ? 'agora' : m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
const hoje = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
// vai com a sessão da conta (quando a pessoa está logada): é por ela que o servidor confere os cargos
async function jwt() { const C = window.SALINHA_CONTA; if (!C || !C.token) return null; try { return await C.token(); } catch (e) { return null; } }
async function rpc(fn, args) {
  const t = await jwt();
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (t || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}

// ---------- cargos do prédio ----------
// O dono cria cargos (CEO, Gestor de tráfego, Designer…) e dá um ou mais para cada pessoa, clicando no boneco dela.
// Cada cargo libera funções; quem tem vários cargos soma as permissões. O dono pode tudo.
const PERMS = [['mural_enviar', 'Pendurar artes no mural'], ['mural_aprovar', 'Aprovar e devolver artes'], ['ver_time', 'Ver o time (Time agora, Daily e Criativos)'], ['vendas', 'Ver e cadastrar vendas por pessoa']];
let cargos = { cargos: [], pessoas: [], restrito: {} }, quandoCargos = 0;
const minhaConta = () => (window.SALINHA_CONTA && window.SALINHA_CONTA.uid) || '';
const cargosDe = (conta) => { const q = conta && cargos.pessoas.find((x) => x.conta === conta); return q ? cargos.cargos.filter((c) => q.cargos.includes(c.id)) : []; };
const contaDe = (p) => (p === eu() ? minhaConta() : (p && p.meta && p.meta.cid) || '');
const pode = (perm) => dono() || cargosDe(minhaConta()).some((c) => (c.perms || []).includes(perm));
const restrito = (perm) => !!(cargos.restrito && cargos.restrito[perm]);
async function buscaCargos() {
  if (!online || !pid()) return; quandoCargos = Date.now();
  try { const r = await rpc('salinha_cargos', { p_id: pid() }); if (r && r.ok) { cargos = r; const b = $('#bEquipe'); if (b) b.title = titulo(); } } catch (e) {}
}
const titulo = () => (dono() ? 'Equipe: o time agora, vendas por pessoa, daily, criativos e cargos' : 'Equipe: sua placa, modo foco e tarefas');
function chipCargo(c, on) { const x = el('span', 'eq-cargo' + (on === false ? ' off' : '')); x.style.setProperty('--c', c.cor || '#f2b84b'); x.append(el('i', null, c.emoji || '🏷️'), c.nome); return x; }

const css = el('style');
css.textContent = `
.eq-cargo{display:inline-flex;align-items:center;gap:5px;padding:4px 10px 4px 7px;border-radius:999px;background:color-mix(in srgb,var(--c) 22%,transparent);border:1.5px solid var(--c);color:#f3f1ea;font:900 12.5px Nunito,system-ui,sans-serif;white-space:nowrap}
.eq-cargo i{font-style:normal}.eq-cargo.off{background:none;border-style:dashed;border-color:rgba(255,255,255,.25);color:#9aa0b8}.eq-cargo.off i{filter:grayscale(1);opacity:.6}
button.eq-cargo{cursor:pointer}button.eq-cargo:focus-visible{outline:2px solid #fff;outline-offset:2px}
.eq-cargos{display:flex;flex-wrap:wrap;gap:6px}
#pcard .eq-pc .eq-cargos{max-height:min(34vh,290px);overflow-y:auto;gap:5px}#pcard .eq-pc .eq-cargo{padding:3px 9px 3px 6px;font-size:12px}#pcard .eq-pc{margin:4px 0 12px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05)}#pcard .eq-pc b{display:block;font:900 12.5px Nunito,system-ui,sans-serif;color:#9aa0b8;margin-bottom:7px}#pcard .eq-pc small{display:block;margin-top:7px;color:#9aa0b8;font-weight:700;font-size:12px;line-height:1.4}
.eq-cg{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05)}.eq-cg .l{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.eq-cg input[type=text]{border-radius:10px;padding:8px 10px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif;min-width:0}
.eq-cg input.em{width:52px;text-align:center;font-size:18px;padding:5px}.eq-cg input.nm{flex:1}
.eq-cg label{display:flex;align-items:center;gap:8px;font:700 13px Nunito,system-ui,sans-serif;color:#cfd3e4}.eq-cg label input{width:17px;height:17px;accent-color:#f2b84b}
.eq-cg .jg-acoes span{color:#9aa0b8;font:800 12.5px Nunito,system-ui,sans-serif;align-self:center}.eq-cg .cores{display:flex;gap:5px}.eq-cg .cores button{width:22px;height:22px;border-radius:50%;border:2px solid transparent}.eq-cg .cores button.on{border-color:#fff}
#eqSexta{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:22;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px);padding:10px 10px 10px 16px;border-radius:20px;background:rgba(20,22,31,.97);border:2px solid #f2b84b;box-shadow:0 18px 40px rgba(0,0,0,.5);color:#f3f1ea;font:800 14.5px Nunito,system-ui,sans-serif;animation:eqCai .4s cubic-bezier(.2,1.4,.4,1) both}
#canto > button{position:relative}
#canto > button[data-rotulo]::after{content:attr(data-rotulo);position:absolute;right:calc(100% + 10px);top:50%;transform:translate(6px,-50%);opacity:0;pointer-events:none;white-space:nowrap;padding:6px 11px;border-radius:10px;background:rgba(14,16,24,.96);border:1px solid rgba(255,255,255,.14);color:#f3f1ea;font:800 13px Nunito,system-ui,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.4);transition:opacity .15s,transform .15s;z-index:3}
#canto > button[data-rotulo]:hover::after,#canto > button[data-rotulo]:focus-visible::after,#canto > button.rot::after,#canto.espia > button[data-rotulo]::after{opacity:1;transform:translate(0,-50%)}
#eqMenu{position:fixed;z-index:72;display:flex;flex-direction:column;gap:4px;min-width:250px;padding:8px;border-radius:18px;background:rgba(20,22,31,.97);border:1.5px solid rgba(255,208,102,.45);box-shadow:0 18px 44px rgba(0,0,0,.55);font-family:Nunito,system-ui,sans-serif;animation:eqMenuEntra .18s ease both}
#eqMenu>b{padding:4px 8px 6px;font:900 14px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066}
#eqMenu button{display:flex;align-items:center;gap:11px;text-align:left;border-radius:12px;padding:9px 11px;background:rgba(255,255,255,.05);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif}
#eqMenu button:hover,#eqMenu button:focus-visible{background:rgba(255,255,255,.13);outline:none}#eqMenu button i{font-style:normal;font-size:18px;width:22px;text-align:center}
#eqMenu button small{display:block;color:#9aa0b8;font-weight:700;font-size:12px}
@keyframes eqMenuEntra{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#eqMenu{animation:none}#canto > button[data-rotulo]::after{transition:none}}
#canto #bEquipe{position:relative}#canto #bEquipe s{position:absolute;top:5px;right:5px;width:10px;height:10px;border-radius:50%;background:#e5484d;border:2px solid #14161f;text-decoration:none}
.eq-casca{display:grid;grid-template-columns:196px minmax(0,1fr);gap:18px;align-items:start}
.eq-casca.so1{grid-template-columns:minmax(0,1fr)}
.eq-lado{position:sticky;top:0;display:flex;flex-direction:column;gap:12px;padding:10px;border-radius:18px;background:rgba(0,0,0,.24);border:1px solid rgba(255,255,255,.06)}
.eq-abas{display:flex;flex-direction:column;gap:2px}
.eq-abas h4{margin:8px 8px 3px;font:800 11.5px Nunito,system-ui,sans-serif;color:#7d839c;letter-spacing:.02em}.eq-abas h4:first-child{margin-top:2px}
.eq-abas button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border-radius:11px;padding:8px 10px;font:800 13.5px Nunito,system-ui,sans-serif;background:none;color:#c3c8da;white-space:nowrap;transition:background .15s,color .15s}
.eq-abas button i{font-style:normal;font-size:16px;width:20px;text-align:center;flex:none}
.eq-abas button:hover{background:rgba(255,255,255,.07);color:#f3f1ea}
.eq-abas button.on{background:#f2b84b;color:#231a05;font-weight:900}
.eq-abas button:focus-visible{outline:2px solid #ffd066;outline-offset:1px}
.eq-lado .eq-ajuda{align-self:stretch;border-radius:11px;padding:8px 10px;background:none;color:#8a90a8;font:800 12.5px Nunito,system-ui,sans-serif;text-align:left;border-top:1px solid rgba(255,255,255,.07)}.eq-lado .eq-ajuda:hover{color:#f3f1ea}
.eq-direita{display:flex;flex-direction:column;gap:14px;min-width:0}
.eq-ptopo{display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.08)}
.eq-ptopo>i{font-style:normal;flex:none;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;font-size:21px;background:rgba(242,184,75,.14)}
.eq-ptopo>div{flex:1;min-width:0}.eq-ptopo b{display:block;font:900 19px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif}.eq-ptopo small{display:block;color:#9aa0b8;font-weight:700;font-size:12.5px;margin-top:2px}
.eq-ptopo .eq-cargos{flex:none;max-width:45%;justify-content:flex-end}
.eq-card{display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}
.eq-card>header{display:flex;align-items:center;gap:10px}.eq-card>header>i{font-style:normal;font-size:18px;flex:none}
.eq-card>header>div{flex:1;min-width:0}.eq-card>header b{display:block;font:900 15.5px "Bricolage Grotesque",Nunito,system-ui,sans-serif}.eq-card>header small{display:block;color:#9aa0b8;font-weight:700;font-size:12.5px;line-height:1.35}
.eq-conta{flex:none;font:900 12px Nunito,system-ui,sans-serif;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);color:#cfd3e4;white-space:nowrap}.eq-conta.cheia{background:rgba(229,72,77,.2);color:#ffb3ad}.eq-conta.limpa{background:rgba(63,191,134,.16);color:#8de0b9}
.eq-prev{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.25);border:1px dashed rgba(255,255,255,.14);font-weight:800;font-size:13.5px;color:#cfd3e4;min-width:0}
.eq-prev span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eq-prev em{font-style:normal;color:#ffd066;flex:none;font-size:12.5px}.eq-prev.vazia{color:#8a90a8;font-weight:700}
.jg-acoes.eq-dir{justify-content:flex-end}
@media (max-width:700px){
  .eq-casca{grid-template-columns:minmax(0,1fr);gap:12px}
  .eq-lado{position:static;padding:0;background:none;border:0;gap:0}
  .eq-abas{flex-direction:row;overflow-x:auto;gap:6px;padding:2px 2px 8px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.eq-abas::-webkit-scrollbar{display:none}
  .eq-abas h4{display:none}.eq-abas button{width:auto;flex:none;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.06)}
  .eq-lado .eq-ajuda{display:none}
  .eq-ptopo .eq-cargos{display:none}
  .eq-card{padding:12px}
  .eq-card .eq-add input{flex-basis:100%}.eq-card .eq-add .jg-bt{flex:1}
  .eq-card .eq-t span{white-space:normal;line-height:1.3}
  .eq-prev.vazia span{white-space:normal}
}

.eq-pag{display:flex;flex-direction:column;gap:12px}.eq-pag p{margin:0;color:#cfd3e4;font-size:13.5px;font-weight:700;line-height:1.45}.eq-pag p.fraco{color:#9aa0b8;font-size:12.5px}
.eq-campo{display:flex;flex-direction:column;gap:6px;font:800 13px Nunito,system-ui,sans-serif;color:#cfd3e4;min-width:0;flex:1}
.eq-campo input,.eq-campo textarea,.eq-add input{border-radius:12px;padding:10px 12px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 15px Nunito,system-ui,sans-serif;min-width:0}
.eq-campo textarea{min-height:58px;resize:vertical;font-size:14.5px}
.eq-linha{display:flex;gap:10px;flex-wrap:wrap}.eq-linha>*{min-width:0}
.eq-foco{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:rgba(90,169,230,.1);border:1px solid rgba(90,169,230,.35)}
.eq-foco.on{background:rgba(90,169,230,.22);border-color:#5aa9e6}.eq-foco div{flex:1;min-width:0}.eq-foco b{display:block;font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif}.eq-foco small{color:#cfd3e4;font-weight:700;font-size:12.5px;line-height:1.4}
.eq-tarefas{display:flex;flex-direction:column;gap:5px;max-height:min(36vh,300px);overflow-y:auto}
.eq-t{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);font-weight:800;font-size:14px}
.eq-t input{width:18px;height:18px;accent-color:#3fbf86;flex:none}.eq-t span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eq-t.ok span{text-decoration:line-through;color:#9aa0b8}
.eq-t button{flex:none;border-radius:9px;padding:5px 8px;background:rgba(255,255,255,.07);color:#cfd3e4;font:900 12px Nunito,system-ui,sans-serif}
.eq-add{display:flex;gap:8px;flex-wrap:wrap}.eq-add input{flex:1 1 180px}.eq-add .jg-bt{padding:10px 14px}
.eq-cod{padding:12px 14px;border-radius:16px;background:rgba(242,184,75,.08);border:1px solid rgba(242,184,75,.3);font-size:13.5px;font-weight:700;color:#cfd3e4;line-height:1.5}.eq-cod code{font:800 13px ui-monospace,Menlo,Consolas,monospace;color:#ffd066;background:rgba(0,0,0,.3);padding:2px 6px;border-radius:6px}
.eq-pessoa{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05)}
.eq-pessoa b{font-weight:900;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eq-pessoa small{grid-column:1/-1;color:#9aa0b8;font-weight:700;font-size:12.5px}
.eq-pessoa .tags{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.eq-pessoa .tags i{font-style:normal;font:900 11.5px Nunito,system-ui,sans-serif;padding:3px 8px;border-radius:999px;background:#2c3352;color:#cfd3e4;white-space:nowrap}
.eq-pessoa .tags i.foco{background:#1d4f78;color:#cfe8ff}.eq-pessoa .tags i.pesado{background:#7a2420;color:#ffd0cc}.eq-pessoa .tags i.volta{background:#6b4a10;color:#ffe3a1}
.eq-lista{display:flex;flex-direction:column;gap:6px;max-height:min(44vh,380px);overflow-y:auto}
.eq-resumo{display:flex;gap:8px;flex-wrap:wrap}.eq-resumo div{flex:1 1 120px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05)}.eq-resumo b{display:block;font:900 22px "Bricolage Grotesque",Nunito,system-ui,sans-serif}.eq-resumo small{color:#9aa0b8;font-weight:800;font-size:12px}
.eq-daily{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);font-size:13.5px;line-height:1.45}.eq-daily b{font-weight:900;font-size:14.5px}.eq-daily p{margin:4px 0 0!important;color:#e6e7ee!important}.eq-daily em{font-style:normal;color:#9aa0b8;font-weight:800}
.eq-daily.trava{background:rgba(229,72,77,.12);border:1px solid rgba(229,72,77,.4)}.eq-daily .tv{color:#ff9a8f!important}
.eq-vazio{color:#9aa0b8;text-align:center;font-weight:700;padding:14px 6px;font-size:14px;line-height:1.45}
#eqBater{position:absolute;left:50%;bottom:156px;transform:translateX(-50%);z-index:21;display:flex;align-items:center;gap:9px;padding:11px 16px 11px 13px;border-radius:999px;background:linear-gradient(160deg,#cfe8ff,#7fbcef);color:#0d2a44;font:900 14.5px Nunito,system-ui,sans-serif;box-shadow:0 5px 0 #3f7fb5,0 14px 30px rgba(0,0,0,.4);white-space:nowrap;animation:eqSobe .25s ease both}
#eqBater:active{transform:translateX(-50%) translateY(4px);box-shadow:0 1px 0 #3f7fb5}
@media (pointer:coarse){#eqBater{bottom:146px}}
#eqPorta{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:23;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px);padding:12px 12px 12px 16px;border-radius:20px;background:rgba(14,28,44,.97);border:2px solid #5aa9e6;box-shadow:0 0 0 6px rgba(90,169,230,.15),0 18px 40px rgba(0,0,0,.5);color:#f3f1ea;font:800 14.5px Nunito,system-ui,sans-serif;animation:eqCai .4s cubic-bezier(.2,1.4,.4,1) both}
#eqPorta span{min-width:0}#eqPorta b{color:#cfe8ff}
@keyframes eqSobe{from{opacity:0;transform:translateX(-50%) translateY(12px)}to{opacity:1;transform:translateX(-50%)}}
@keyframes eqCai{from{opacity:0;transform:translate(-50%,-40px)}to{opacity:1;transform:translate(-50%,0)}}
#eqDaily{position:fixed;inset:0;z-index:62;display:grid;place-items:center;padding:14px;background:rgba(8,9,14,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
#eqDaily form{width:min(100%,480px);max-height:calc(100dvh - 28px);overflow:auto;display:flex;flex-direction:column;gap:11px;padding:18px;border-radius:24px;background:linear-gradient(170deg,#232842,#14161f 70%);border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 80px rgba(0,0,0,.6);animation:eqCai2 .3s cubic-bezier(.2,1.2,.4,1) both}
#eqDaily h3{margin:0;font:900 21px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif}#eqDaily p{margin:0;color:#9aa0b8;font-weight:700;font-size:13.5px}
@keyframes eqCai2{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#eqBater,#eqPorta,#eqDaily form{animation:none}}
@media (pointer:coarse){#canto{flex-wrap:wrap-reverse;align-content:flex-start;max-height:calc(100dvh - 250px)}}
`;
document.head.append(css);

// ---------- minha placa (fica guardada neste aparelho, por prédio) ----------
const vazia = () => ({ c: '', t: '', d: 0, f: false, fa: 0, tarefas: [] });
let pl = vazia(), lib = [], devolv = 0, ultimaPub = '', demo = null;   // demo: a placa de mentira que o tutorial mostra no boneco
const chave = () => 'placa:' + pid();
function carrega() { const v = store.get(chave(), null); pl = Object.assign(vazia(), v && typeof v === 'object' ? v : {}); if (!Array.isArray(pl.tarefas)) pl.tarefas = []; lib = []; }
const abertas = () => pl.tarefas.filter((t) => !t.ok).length;
function publica() {
  store.set(chave(), pl);
  const n = Math.min(99, abertas() + devolv), m = { c: pl.c.slice(0, 30), t: pl.t.slice(0, 40), d: pl.d || 0, f: pl.f ? 1 : 0, fa: pl.f && pl.fa ? pl.fa : undefined, n, v: devolv, lib: pl.f ? lib.slice(0, 8) : [] };
  const vazio = !m.c && !m.t && !m.f && !m.n && !m.v;
  S.meta.pl = vazio ? undefined : m; S.meta.cid = minhaConta() || undefined; const k = JSON.stringify([S.meta.pl || null, S.meta.cid || '']); if (k === ultimaPub) return; ultimaPub = k;
  try { S.retrack(); } catch (e) {} marcaBotao();
}
const placaDe = (p) => (p === eu() ? demo || S.meta.pl : p && p.meta && p.meta.pl) || null;

// ---------- voz: quem está em foco só conversa com quem ele deixou entrar ----------
S.podeFalar = (p) => {
  const me = eu(); if (!me || !p) return true;
  if (pl.f && !lib.includes(p.id)) return false;
  const o = p.meta && p.meta.pl; if (o && o.f && !(Array.isArray(o.lib) && o.lib.includes(me.id))) return false;
  return true;
};

// foco com hora para acabar: 0 = até a pessoa desligar
const horaDe = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
S.foco = {
  on: () => !!pl.f, ate: () => (pl.f && pl.fa) || 0, livre: (id) => lib.includes(id),
  liga: (min) => { pl.f = true; pl.fa = min ? Date.now() + min * 60000 : 0; lib = []; publica(); S.toast('🔒 Foco ligado' + (pl.fa ? ' até ' + horaDe(pl.fa) : '') + '. Quem chegar perto vai bater na porta.', 4500); },
  desliga: () => { pl.f = false; pl.fa = 0; lib = []; publica(); S.toast('Foco desligado. Já podem chamar você.'); },
};

// ---------- sons pequenos ----------
let ctxSom = null;
function som(notas) { try { const A = window.AudioContext || window.webkitAudioContext, a = ctxSom || (ctxSom = new A()); if (a.state === 'suspended') a.resume(); notas.forEach(([f, t, d, v, tipo]) => { const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(f * 0.6, t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.2, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.03); }); } catch (e) {} }
const tocToc = () => som([[190, 0, 0.09, 0.35, 'triangle'], [170, 0.17, 0.09, 0.35, 'triangle']]);

// ---------- festa em cima do boneco (venda e arte aprovada) ----------
const CORES = ['#ffd066', '#5fd39c', '#e5484d', '#5aa9e6', '#c18cff', '#ff9f43'];
function festa(p, tipo, txt) {
  if (!p) return; const pts = [];
  for (let i = 0; i < 90; i++) pts.push({ x: (Math.random() - 0.5) * 0.6, y: -1.5 - Math.random() * 0.3, vx: (Math.random() - 0.5) * 2.6, vy: -1.4 - Math.random() * 1.8, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 12, c: CORES[i % CORES.length], w: 0.08 + Math.random() * 0.07, d: Math.random() * 0.25 });
  p._festa = { t0: performance.now(), tipo, txt: txt || '', pts };
}
S.festa = festa;
function venda(lista) {
  const gente = [eu(), ...S.peers.values()].filter((p) => p && !p.bot && (p === eu() || p.known));
  lista.forEach((v, i) => { if (!v.vendedor) return; const p = gente.find((q) => norm(q.name) === norm(v.vendedor)) || gente.find((q) => mesmo(q.name, v.vendedor)); if (p) setTimeout(() => festa(p, 'venda', '+' + v.txt), i * 700); });
}

// ---------- desenho no mapa ----------
function papeis(c, p, n, ox, oy, s, t) {
  const g = S.map() && S.map().g; let tx = p.rx + 0.95, ty = p.ry + 0.55;
  // na ponta da mesa, do lado do boneco (no meio da mesa ela ficaria escondida atrás do nome e da placa)
  if (g && !p.moving) for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if ((g[p.y + dy] || [])[p.x + dx] === 2) { if (dy < 0) { tx = p.rx + 0.98; ty = p.ry + 0.2; } else if (dy > 0) { tx = p.x + 0.85; ty = p.y + 1.35; } else { tx = p.x + dx + 0.5; ty = p.y + 0.45; } break; }
  const k = Math.min(n, 12), bx = ox + tx * s, by = oy + ty * s, w = 0.34 * s, h = 0.07 * s, passo = 0.042 * s, balanca = n >= 8 ? Math.sin(t / 240) * 0.05 : 0;
  c.save(); c.translate(bx, by);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, h * 0.6, w * 0.62, h * 0.7, 0, 0, 7); c.fill();
  for (let i = 0; i < k; i++) {
    const jx = (((i * 47) % 11) - 5) / 5 * 0.025 * s + balanca * i * 0.012 * s, y = -i * passo;
    c.save(); c.translate(jx, y); c.rotate((((i * 31) % 7) - 3) * 0.02 + balanca * i * 0.02);
    c.fillStyle = i === k - 1 && n >= 8 ? '#ffe1de' : i % 3 === 2 ? '#f1ead9' : '#fbf8f1'; c.strokeStyle = 'rgba(60,50,40,.35)'; c.lineWidth = Math.max(1, s * 0.012);
    c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.fill(); c.stroke(); c.restore();
  }
  if (n >= 3) {
    const r = Math.max(6, s * 0.11), yy = -k * passo - r * 0.4;
    c.fillStyle = n >= 8 ? '#e5484d' : '#f2a23c'; c.beginPath(); c.arc(w * 0.42, yy, r, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '900 ' + Math.round(r * 1.15) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), w * 0.42, yy + r * 0.06);
  }
  c.restore();
}
function cabine(c, fx, fy, s, t) {
  const w = 1.05 * s, h = 1.62 * s, x = fx - w / 2, y = fy - h + 0.08 * s, r = 0.32 * s;
  c.save();
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h); c.closePath();
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(200,232,255,.30)'); g.addColorStop(0.5, 'rgba(160,210,250,.12)'); g.addColorStop(1, 'rgba(200,232,255,.26)');
  c.fillStyle = g; c.fill(); c.lineWidth = Math.max(1.5, s * 0.03); c.strokeStyle = 'rgba(214,238,255,.9)'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, s * 0.022); const brilho = (Math.sin(t / 1400) + 1) / 2;
  c.beginPath(); c.moveTo(x + w * (0.16 + brilho * 0.1), y + h * 0.18); c.lineTo(x + w * (0.08 + brilho * 0.1), y + h * 0.46); c.stroke();
  c.beginPath(); c.moveTo(x + w * (0.3 + brilho * 0.1), y + h * 0.14); c.lineTo(x + w * (0.24 + brilho * 0.1), y + h * 0.27); c.stroke();
  c.fillStyle = '#9cc9ef'; c.fillRect(x + w * 0.83, y + h * 0.55, Math.max(2, s * 0.04), h * 0.12);           // maçaneta da porta de vidro
  c.restore();
}
function placa(c, d, cx, base, dpr, s, t, dim) {
  const pequeno = s / dpr < 34; let txt = (d.c ? d.c : '') + (d.c && d.t ? ' · ' : '') + (d.t || '');
  if (!txt && d.f) txt = 'Em foco' + (d.fa ? ' até ' + horaDe(d.fa) : ''); if (!txt) return 0; if (d.f) txt = '🔒 ' + txt; const tempo = d.d && (d.c || d.t) ? ' · ' + dur(d.d) : '';
  if (pequeno) return 0;
  c.font = '800 ' + Math.round(10.5 * dpr) + 'px Nunito, system-ui, sans-serif'; const max = 210 * dpr - c.measureText(tempo).width;   // o tempo nunca é cortado
  if (c.measureText(txt).width > max) { while (txt.length > 4 && c.measureText(txt + '…').width > max) txt = txt.slice(0, -1); txt = txt.trimEnd() + '…'; }
  txt += tempo; const tw = c.measureText(txt).width;
  const w = tw + 14 * dpr, h = 17 * dpr, x = cx - w / 2, y = base - h;
  c.globalAlpha = dim ? 0.45 : 1;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(x + 1 * dpr, y + 2 * dpr, w, h, 5 * dpr); c.fill();
  c.fillStyle = d.f ? '#e6f3ff' : '#fff6dc'; c.beginPath(); c.roundRect(x, y, w, h, 5 * dpr); c.fill();
  c.lineWidth = 1.5 * dpr; c.strokeStyle = d.f ? '#5aa9e6' : '#d39a32'; c.stroke();
  c.fillStyle = d.f ? '#0d2a44' : '#2a1c08'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cx, y + h / 2 + 0.5 * dpr);
  c.globalAlpha = 1; return h;
}
function lampada(c, cx, cy, dpr, t, v) {
  const a = 0.55 + 0.45 * Math.sin(t / 300), r = 9 * dpr;
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, r * 2.6); g.addColorStop(0, 'rgba(255,208,102,' + (0.75 * a).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,208,102,0)');
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 2.6, 0, 7); c.fill();
  c.fillStyle = '#f2a23c'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.lineWidth = 1.5 * dpr; c.strokeStyle = '#231a05'; c.stroke();
  c.fillStyle = '#231a05'; c.font = '900 ' + Math.round(11 * dpr) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(v > 9 ? '9+' : '↩' + v, cx, cy + 0.5 * dpr);
}
function desenhaFesta(c, p, ox, oy, s, dpr, t) {
  const f = p._festa, e = (t - f.t0) / 1000; if (e > 4.6) { p._festa = null; return; }
  const fx = ox + (p.rx + 0.5) * s, fy = oy + (p.ry + 0.9) * s;
  if (e < 3.2) { const a = Math.min(1, (3.2 - e) / 0.8), gr = c.createRadialGradient(fx, fy - 0.1 * s, 0, fx, fy - 0.1 * s, 0.9 * s); gr.addColorStop(0, 'rgba(255,208,102,' + (0.55 * a).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,208,102,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(fx, fy - 0.1 * s, 0.9 * s, 0.36 * s, 0, 0, 7); c.fill(); }
  f.pts.forEach((q) => {
    const k = Math.max(0, e - q.d), x = fx + (q.x + q.vx * k + Math.sin(k * 5 + q.r) * 0.12) * s, y = fy + (q.y + q.vy * k + 1.15 * k * k) * s; if (y > fy + s * 0.35) return;
    c.save(); c.translate(x, y); c.rotate(q.r + q.vr * e); c.globalAlpha = Math.min(1, (4.6 - e) / 1.2); c.fillStyle = q.c; c.fillRect(-q.w * s / 2, -q.w * s * 0.3, q.w * s, q.w * s * 0.6); c.restore();
  });
  c.globalAlpha = 1;
  if (f.tipo === 'venda') {                 // o sino balançando em cima da cabeça
    const bx = fx + 0.85 * s, by = fy - 1.55 * s, ang = Math.sin(e * 11) * 0.5 * Math.max(0, 1 - e / 3.4), r = 0.34 * s;
    c.save(); c.translate(bx, by - r); c.rotate(ang); c.translate(0, r);
    c.fillStyle = '#f7c948'; c.strokeStyle = '#8a5a00'; c.lineWidth = Math.max(1.5, s * 0.03);
    c.beginPath(); c.moveTo(-r * 0.95, r * 0.55); c.quadraticCurveTo(-r * 0.8, -r * 0.9, 0, -r * 0.95); c.quadraticCurveTo(r * 0.8, -r * 0.9, r * 0.95, r * 0.55); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8a5a00'; c.beginPath(); c.arc(0, r * 0.66, r * 0.18, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-r * 0.5, -r * 0.55, r * 0.14, r * 0.7); c.restore();
  }
  if (f.txt) {
    const y = fy - (2.25 + e * 0.3) * s; c.globalAlpha = Math.max(0, Math.min(1, (4.6 - e) / 1)); c.font = '900 ' + Math.round(Math.max(17 * dpr, s * 0.42)) + 'px "Bricolage Grotesque", Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 4 * dpr; c.strokeStyle = 'rgba(12,20,16,.85)'; c.strokeText(f.txt, fx, y); c.fillStyle = f.tipo === 'venda' ? '#7dffc0' : '#ffd066'; c.fillText(f.txt, fx, y); c.globalAlpha = 1;
  }
}
function desenha(c, m, ox, oy, s) {
  const me = eu(); if (!me) return; const cw = c.canvas.width, ch = c.canvas.height, dpr = Math.max(1, cw / (c.canvas.clientWidth || cw)), t = performance.now();
  const tall = (window.SALINHA_AVATAR && window.SALINHA_AVATAR.tall) || 0.22, gente = [me]; for (const p of S.peers.values()) if (p.known) gente.push(p);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (const p of gente) {
    const fx = ox + (p.rx + 0.5) * s, fy = oy + (p.ry + 0.9) * s; if (fx < -300 || fx > cw + 300 || fy < -300 || fy > ch + 300) continue;
    const d = placaDe(p);
    if (d) {
      c.globalAlpha = p.dim ? 0.45 : 1;
      if (d.n > 0) papeis(c, p, d.n, ox, oy, s, t);
      if (d.f) cabine(c, fx, fy, s, t);
      c.globalAlpha = 1;
      const topo = oy + (p.ry - tall) * s - 21 * dpr, hp = placa(c, d, fx, topo, dpr, s, t, p.dim);
      if (d.v > 0) lampada(c, fx + (hp ? 0 : 0), topo - (hp || 0) - 13 * dpr, dpr, t, d.v);
    }
    if (p._festa) desenhaFesta(c, p, ox, oy, s, dpr, t);
  }
  c.restore();
}
function gancho() { const C = window.SALINHA_CENA; if (!C || !C.over || C._equipe) return; C._equipe = 1; const antes = C.over; C.over = function (c, m, ox, oy, s) { antes.apply(this, arguments); try { desenha(c, m, ox, oy, s); } catch (e) {} }; }
gancho(); setTimeout(gancho, 1800);

// ---------- bater na porta ----------
let botaoBater = null, alvoBater = null, ultimaBatida = {}, cartaoPorta = null;
function ronda() {
  const me = eu(), game = $('#game'); if (!me || !game || game.hidden) { if (botaoBater) { botaoBater.remove(); botaoBater = null; } return; }
  if (pl.f && pl.fa && Date.now() >= pl.fa) { S.foco.desliga(); if (painelEq) painelEq.recarrega('Minha placa'); }
  // quem saiu do prédio sai da lista de liberados
  const vivos = new Set([...S.peers.keys()]); const antes = lib.length; lib = lib.filter((id) => vivos.has(id)); if (lib.length !== antes) publica();
  let alvo = null, bd = 2.4;
  for (const p of S.peers.values()) { if (!p.known) continue; const o = p.meta && p.meta.pl; if (!o || !o.f || (Array.isArray(o.lib) && o.lib.includes(me.id))) continue; const d = Math.hypot(p.rx - me.rx, p.ry - me.ry); if (d < bd) { bd = d; alvo = p; } }
  if (J.aberto && J.aberto()) alvo = null;
  if ((alvo && alvo.id) !== (alvoBater && alvoBater.id)) {
    alvoBater = alvo; if (botaoBater) { botaoBater.remove(); botaoBater = null; }
    if (alvo) { botaoBater = el('button'); botaoBater.id = 'eqBater'; botaoBater.type = 'button'; botaoBater.append(el('span', null, '🚪'), 'Bater na porta de ' + alvo.name); botaoBater.onclick = () => bater(alvo); game.append(botaoBater); }
  }
}
setInterval(ronda, 300);
function bater(p) {
  const agora = Date.now(); if (agora - (ultimaBatida[p.id] || 0) < 20000) { S.toast(p.name + ' já sabe que você bateu. Espere um pouquinho.'); return; }
  ultimaBatida[p.id] = agora; tocToc(); S.send({ k: 'eq', t: 'bate', to: p.id }); S.toast('Você bateu na porta de ' + p.name + '. Esperando resposta…', 4500);
}
function responde(p, ok) {
  if (cartaoPorta) { cartaoPorta.remove(); cartaoPorta = null; }
  if (ok && !lib.includes(p.id)) { lib.push(p.id); if (lib.length > 8) lib.shift(); publica(); }
  S.send({ k: 'eq', t: 'resp', to: p.id, ok: ok ? 1 : 0 });
}
S.on('msg', (d, p) => {
  if (!d || d.k !== 'eq' || !p) return; const me = eu(); if (!me) return;
  if (d.t === 'bate' && d.to === me.id) {
    if (!pl.f) { responde(p, true); return; }
    tocToc(); if (cartaoPorta) cartaoPorta.remove();
    const game = $('#game'); if (!game) return; cartaoPorta = el('div'); cartaoPorta.id = 'eqPorta'; const tx = el('span'); tx.append(el('b', null, p.name), ' bateu na sua porta');
    cartaoPorta.append(el('span', null, '🚪'), tx, bt('Deixar entrar', 'ouro', () => responde(p, true)), bt('Agora não', '', () => responde(p, false)));
    game.append(cartaoPorta); const este = cartaoPorta; setTimeout(() => { if (cartaoPorta === este) responde(p, false); }, 25000);
  } else if (d.t === 'resp' && d.to === me.id) {
    S.toast(d.ok ? '🚪 ' + p.name + ' deixou você entrar. Pode falar.' : p.name + ' está concentrado agora. Tente mais tarde ou mande no chat.', 6000);
  } else if (d.t === 'tarefa' && d.to === me.id && typeof d.txt === 'string') {
    const txt = d.txt.trim().slice(0, 80); if (!txt || pl.tarefas.some((t) => !t.ok && t.t === txt)) return;
    if (pl.tarefas.length >= 60) pl.tarefas = pl.tarefas.filter((t) => !t.ok).slice(-59);
    pl.tarefas.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: txt, ok: false, de: 'reunião' }); publica();
    S.toast('📋 Tarefa da reunião (por ' + p.name + '): ' + txt, 8000);
  } else if (d.t === 'cargos') {
    buscaCargos().then(() => { if (painelEq) painelEq.recarrega(); if (d.conta && d.conta === minhaConta()) S.toast('🏷️ ' + p.name + ' mudou os seus cargos no prédio.', 6000); });
  } else if (d.t === 'daily' && dono()) {
    if (d.trava) S.toast('⚠️ ' + p.name + ' respondeu a daily: tem algo travando. Veja em Equipe → Daily.', 9000);
    if (painelEq) painelEq.recarrega('Daily');
  }
});

// ---------- daily na porta ----------
async function daily() {
  const me = eu(); if (!online || !pid() || !me || dono() || $('#eqDaily')) return;
  const feitos = store.get('dailyFeito', {}) || {}; if (feitos[pid()] === hoje()) return;
  let st = null; try { st = await rpc('salinha_daily_estado', { p_id: pid(), p_nome: me.name }); } catch (e) { return; }
  if (!st || !st.ligada) return; if (st.respondeu) { feitos[pid()] = hoje(); store.set('dailyFeito', feitos); return; }
  const fundo = el('div'), f = el('form'), ontem = el('textarea'), hj = el('textarea'), trava = el('textarea'), ac = el('div', 'jg-acoes');
  fundo.id = 'eqDaily'; fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true');
  [ontem, hj, trava].forEach((x) => { x.maxLength = 400; x.rows = 2; });
  ontem.placeholder = 'Ex.: subi 3 criativos novos da campanha X'; hj.placeholder = 'Ex.: ajustar os anúncios do cliente Y'; trava.placeholder = 'Ex.: falta o acesso da conta de anúncios (deixe vazio se nada trava)';
  const campo = (rot, x) => { const l = el('label', 'eq-campo', rot); l.append(x); return l; };
  const fecha = () => { fundo.remove(); };
  ac.append(bt('Pular hoje', '', () => { feitos[pid()] = hoje(); store.set('dailyFeito', feitos); fecha(); }));
  const env = el('button', 'jg-bt ouro', 'Enviar'); env.type = 'submit'; ac.append(env);
  f.append(el('h3', null, 'Bom dia, ' + me.name + '! Daily rápida'), el('p', null, 'Três respostas curtas. O dono vê o quadro do time; quem está travado aparece primeiro.'), campo('O que você fez ontem?', ontem), campo('O que vai fazer hoje?', hj), campo('Tem algo travando você?', trava), ac);
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!hj.value.trim() && !ontem.value.trim()) { S.toast('Conte pelo menos o que vai fazer hoje.'); hj.focus(); return; }
    env.disabled = true; env.textContent = 'Enviando…';
    try {
      const r = await rpc('salinha_daily_responder', { p_id: pid(), p_nome: me.name, p_ontem: ontem.value, p_hoje: hj.value, p_trava: trava.value });
      if (!r || !r.ok) throw new Error('x');
      feitos[pid()] = hoje(); store.set('dailyFeito', feitos); fecha();
      if (!pl.t && hj.value.trim()) { pl.t = hj.value.trim().split('\n')[0].slice(0, 40); pl.d = Date.now(); publica(); }
      S.send({ k: 'eq', t: 'daily', trava: trava.value.trim() ? 1 : 0 }); S.toast('Daily enviada. Bom trabalho!');
    } catch (err) { env.disabled = false; env.textContent = 'Enviar'; S.toast('Não consegui enviar agora. Tente de novo.'); }
  };
  fundo.append(f); document.body.append(fundo); setTimeout(() => hj.focus(), 80);
}

// ---------- o painel Equipe ----------
let painelEq = null, abaPedida = null;
TIPOS.equipe = {
  nome: 'Equipe', icone: '🧭', acao: '', sub: 'Tudo do time num lugar só.', largura: 900,
  novo: () => ({}),
  monta(corpo, m, sub) {
    const casca = el('div', 'eq-casca'), lado = el('div', 'eq-lado'), abas = el('nav', 'eq-abas'), dir = el('div', 'eq-direita'), ptopo = el('div', 'eq-ptopo'), pag = el('div', 'eq-pag');
    abas.setAttribute('aria-label', 'Partes da Equipe'); lado.append(abas); dir.append(ptopo, pag); casca.append(lado, dir); corpo.append(casca);
    if (sub) sub.textContent = dono() ? 'Tudo do time num lugar só: o que cada um faz, vendas, campanhas e ajustes.' : 'Sua placa, foco e tarefas.';
    let ptExtra = el('div');
    let atual = 'Minha placa', vivo = true, relogio = 0;
    const campo = (rot, inp) => { const l = el('label', 'eq-campo', rot); l.append(inp); return l; };
    const telas = {
      'Minha placa'() {
        const cl = el('input'), ta = el('input'); cl.type = ta.type = 'text'; cl.maxLength = 30; ta.maxLength = 40; cl.placeholder = 'Ex.: Loja da Ana'; ta.placeholder = 'Ex.: criativos da Black Friday'; cl.value = pl.c; ta.value = pl.t;
        const l1 = el('div', 'eq-linha'); l1.append(campo('Cliente', cl), campo('Tarefa agora', ta));
        const a1 = el('div', 'jg-acoes'); a1.append(a1._por = bt('Pôr na placa', 'ouro', () => { const nt = ta.value.trim(), nc = cl.value.trim(); if (nt !== pl.t || nc !== pl.c) pl.d = Date.now(); pl.t = nt; pl.c = nc; publica(); S.toast('Placa atualizada. Todo mundo vê em cima do seu boneco.'); abre('Minha placa'); }),
          bt('Limpar placa', '', () => { pl.c = ''; pl.t = ''; pl.d = 0; publica(); abre('Minha placa'); }));
        const fo = el('div', 'eq-foco' + (pl.f ? ' on' : '')), ft = el('div');
        ft.append(el('b', null, pl.f ? '🔒 Você está em foco' : '🔓 Modo foco'), el('small', null, pl.f ? 'Você está numa cabine de vidro. Quem chegar perto bate na porta e você escolhe se deixa entrar. A voz só liga com quem você liberar.' : 'Entra numa cabine de vidro no mapa: ninguém puxa conversa por voz sem bater na porta antes.'));
        if (pl.f && pl.fa) ft.firstChild.textContent = '🔒 Você está em foco até ' + horaDe(pl.fa);
        fo.append(ft); if (pl.f) fo.append(bt('Sair do foco', '', () => { S.foco.desliga(); abre('Minha placa'); })); else { const op = el('div', 'jg-acoes'); op.style.flex = 'none'; [['30 min', 30], ['1 hora', 60], ['2 horas', 120], ['Sem fim', 0]].forEach(([t, m]) => op.append(bt(t, m === 60 ? 'ouro' : '', () => { S.foco.liga(m); abre('Minha placa'); }))); fo.style.flexWrap = 'wrap'; fo.append(op); }
        const lista = el('div', 'eq-tarefas'), add = el('div', 'eq-add'), nova = el('input'); nova.type = 'text'; nova.maxLength = 80; nova.placeholder = 'Nova tarefa';
        const poe = () => { const v = nova.value.trim(); if (!v) return; if (pl.tarefas.length >= 60) { S.toast('Muitas tarefas. Conclua ou apague algumas.'); return; } pl.tarefas.push({ id: Date.now().toString(36), t: v.slice(0, 80), ok: false }); nova.value = ''; publica(); abre('Minha placa'); setTimeout(() => { const i = pag.querySelector('.eq-add input'); if (i) i.focus(); }, 0); };
        nova.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); poe(); } }; add.append(nova, bt('Adicionar', '', poe));
        // 🎤 falar as tarefas: a IA separa e entende os prazos (tarefas-voz.js)
        const DT = window.SALINHA_DITADO, voz = el('div');
        if (DT) {
          const bv = bt('🎤 Falar', 'ouro tv-bt', () => { add.hidden = true; dica.remove(); store.set('tvVisto', 1); DT.abre(voz, { fechou: () => { add.hidden = false; }, adiciona: (itens) => {
            let n = 0; for (const x of itens) { if (pl.tarefas.length >= 60) { S.toast('Muitas tarefas. Conclua ou apague algumas.'); break; } const t = (x.tarefa + (x.prazo ? ' · ' + x.prazo : '')).slice(0, 80); if (pl.tarefas.some((q) => !q.ok && q.t === t)) continue; pl.tarefas.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t, ok: false, de: 'voz' }); n++; }
            publica(); S.toast(n ? '✅ ' + n + (n === 1 ? ' tarefa foi' : ' tarefas foram') + ' para a sua mesa.' : 'Essas tarefas já estavam na lista.'); abre('Minha placa');
          } }); });
          bv.title = 'Fale suas tarefas e a IA organiza a lista'; add.append(bv);
        }
        const dica = el('p', 'fraco', store.get('tvVisto', 0) || !DT ? '' : '🆕 Com preguiça de digitar? Toque em 🎤 Falar, diga tudo o que tem para fazer hoje e a IA monta a lista, com os prazos.'); if (!dica.textContent) dica.hidden = true;
        if (!pl.tarefas.length) lista.append(el('div', 'eq-vazio', 'Nenhuma tarefa por aqui. Escreva acima ou toque em 🎤 Falar.'));
        pl.tarefas.slice().sort((a, b) => a.ok - b.ok).forEach((t) => {
          const r = el('div', 'eq-t' + (t.ok ? ' ok' : '')), ck = el('input'); ck.type = 'checkbox'; ck.checked = !!t.ok; ck.onchange = () => { t.ok = ck.checked; publica(); if (t.ok && online && pid() && eu()) rpc('salinha_evento', { p_id: pid(), p_nome: eu().name, p_tipo: 'tarefa', p_texto: t.t }).catch(() => {}); abre('Minha placa'); };
          r.append(ck, el('span', null, t.t)); if (!t.ok) { const u = el('button', null, 'Na placa'); u.type = 'button'; u.onclick = () => { pl.t = t.t.slice(0, 40); pl.d = Date.now(); publica(); abre('Minha placa'); }; r.append(u); }
          const x = el('button', null, '✕'); x.type = 'button'; x.title = 'Apagar'; x.onclick = () => { pl.tarefas = pl.tarefas.filter((q) => q !== t); publica(); abre('Minha placa'); }; r.append(x); lista.append(r);
        });
        const n = abertas() + devolv, cod = el('div', 'eq-cod', 'Buscando seu código de venda…'), meus = cargosDe(minhaConta()), mc = el('div', 'eq-cargos');
        if (dono()) mc.append(el('span', 'eq-cargo', '👑 Dono do prédio · acesso a tudo')); else if (meus.length) meus.forEach((c) => mc.append(chipCargo(c))); else mc.append(el('p', 'fraco', minhaConta() ? 'Você ainda não tem cargo neste prédio. O dono dá cargos clicando no seu boneco.' : 'Entre com a sua conta para receber cargos neste prédio.'));
        const mcTexto = !!mc.querySelector('p'); if (!mcTexto) ptExtra.append(...mc.childNodes);
        const card = (ic, tit, sub, extra) => { const c = el('section', 'eq-card'), h = el('header'), t = el('div'); t.append(el('b', null, tit)); if (sub) t.append(el('small', null, sub)); h.append(el('i', null, ic), t); if (extra) h.append(extra); c.append(h); return c; };
        const prev = el('div', 'eq-prev' + (pl.t || pl.c ? '' : ' vazia'));
        if (pl.t || pl.c) prev.append(el('span', null, '📋 ' + [pl.c, pl.t].filter(Boolean).join(' · ')), el('em', null, pl.d ? (dur(pl.d) === 'agora' ? 'começou agora' : 'há ' + dur(pl.d)) : '')); else prev.append(el('span', null, 'Placa vazia: ninguém sabe no que você está.'));
        a1.classList.add('eq-dir'); a1.textContent = ''; a1.append(bt('Limpar', '', () => { pl.c = ''; pl.t = ''; pl.d = 0; publica(); abre('Minha placa'); }), a1._por);
        const cP = card('📌', 'No que estou agora', 'Vira a placa em cima do seu boneco, com o tempo que você está nisso.'); cP.append(prev, l1, a1);
        const cont = el('span', 'eq-conta' + (n >= 8 ? ' cheia' : n ? '' : ' limpa'), n ? n + (n === 1 ? ' aberta' : ' abertas') + (devolv ? ' · ' + devolv + ' do mural' : '') : 'mesa limpa');
        const cT = card('✅', 'Minhas tarefas', 'Cada tarefa aberta vira um papel na sua mesa.', cont); cT.append(add, voz, dica, lista);
        pag.append(cP, fo, cT, cod); if (mcTexto) pag.append(mc);
        if (!online || !pid()) { cod.remove(); return; }
        rpc('salinha_meus_codigos', { p_id: pid(), p_nome: eu() ? eu().name : '' }).then((l) => {
          cod.textContent = ''; if (!Array.isArray(l) || !l.length) { cod.append('Você ainda não tem código de venda. Peça ao dono para cadastrar (Equipe → Vendas por pessoa). Com ele, o sino toca e o confete cai em cima de você quando sair venda sua.'); return; }
          cod.append('Seu código de venda: ', el('code', null, l[0]), '. Coloque no seu link de venda, por exemplo ', el('code', null, '?src=' + l[0]), ' (Hotmart e Kiwify), ', el('code', null, 'utm_content=' + l[0]), ' (Eduzz) ou no nome da campanha.');
        }).catch(() => cod.remove());
      },
      'Time agora'() {
        const gente = [eu(), ...[...S.peers.values()].filter((p) => p.known && !p.bot)].filter(Boolean), info = gente.map((p) => ({ p, d: placaDe(p) || {} }));
        const foco = info.filter((x) => x.d.f).length, pesados = info.filter((x) => (x.d.n || 0) >= 8).length, volta = info.reduce((s, x) => s + (x.d.v || 0), 0);
        const rs = el('div', 'eq-resumo'); [[gente.length, gente.length === 1 ? 'pessoa no prédio' : 'pessoas no prédio'], [foco, 'em foco'], [pesados, 'com a mesa cheia (8+)'], [volta, 'artes voltaram do mural']].forEach(([n, t]) => { const d = el('div'); d.append(el('b', null, String(n)), el('small', null, t)); rs.append(d); });
        const lista = el('div', 'eq-lista');
        info.sort((a, b) => (b.d.n || 0) - (a.d.n || 0)).forEach(({ p, d }) => {
          const r = el('div', 'eq-pessoa'), tags = el('div', 'tags'), txt = (d.c ? d.c + ' · ' : '') + (d.t || '');
          if (d.f) tags.append(el('i', 'foco', '🔒 foco')); if (d.n) tags.append(el('i', d.n >= 8 ? 'pesado' : '', d.n + (d.n === 1 ? ' papel' : ' papéis'))); if (d.v) tags.append(el('i', 'volta', '↩ ' + d.v + ' do mural'));
          const z = (S.areaOf || S.zoneOf)(p.x, p.y);
          const cg = cargosDe(contaDe(p)), pf = p === eu() ? S.meta.perfil : p.meta && p.meta.perfil; cg.forEach((c) => tags.prepend(el('i', null, c.emoji + ' ' + c.nome))); if (!cg.length && pf && pf.cargo) tags.prepend(el('i', null, String(pf.cargo).slice(0, 40)));      // sem cargo do prédio, vale o que a pessoa escreveu no perfil
          r.append(el('b', null, p.name + (p === eu() ? ' (você)' : '')), tags, el('small', null, (txt ? txt + (d.d ? (dur(d.d) === 'agora' ? ' · começou agora' : ' · há ' + dur(d.d)) : '') : 'Sem placa') + ' · ' + (z ? z.name : 'corredor'))); lista.append(r);
        });
        pag.append(rs, lista, el('p', 'fraco', 'Atualiza sozinho. Cada pessoa preenche a própria placa e as tarefas no botão Equipe.'));
      },
      'Vendas por pessoa'() {
        const nome = el('input'), cod = el('input'), dl = el('datalist'), lista = el('div', 'eq-lista'); dl.id = 'eqNomes';
        nome.type = cod.type = 'text'; nome.maxLength = 30; cod.maxLength = 30; nome.placeholder = 'Nome como aparece no prédio'; cod.placeholder = 'ex.: lucas'; nome.setAttribute('list', 'eqNomes');
        [eu(), ...S.peers.values()].filter((p) => p && !p.bot).forEach((p) => dl.append(new Option(p.name)));
        const slug = (s) => norm(s).split(/\s+/)[0].replace(/[^a-z0-9_-]/g, '').slice(0, 30);
        nome.oninput = () => { if (!cod.dataset.mexeu) cod.value = slug(nome.value); }; cod.oninput = () => { cod.dataset.mexeu = '1'; cod.value = cod.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''); };
        const l1 = el('div', 'eq-linha'); l1.append(campo('Pessoa', nome), campo('Código', cod), dl);
        const salva = async (c, n) => { try { const r = await rpc('salinha_codigo_salvar', { p_id: pid(), p_token: token(), p_codigo: c, p_nome: n }); if (r && r.ok) { abre('Vendas por pessoa'); return true; } S.toast(r && r.erro === 'codigo' ? 'Use de 2 a 30 letras minúsculas, números, - ou _.' : 'Não consegui salvar (só o dono, neste aparelho).'); } catch (e) { S.toast('Não consegui salvar agora.'); } return false; };
        const a1 = el('div', 'jg-acoes'); a1.append(bt('Salvar código', 'ouro', () => { if (!nome.value.trim()) { S.toast('Escreva o nome da pessoa.'); return; } salva(cod.value.trim() || slug(nome.value), nome.value.trim()); }));
        const ajuda = el('div', 'eq-cod');
        ajuda.append('Como funciona: cada pessoa coloca o código dela no link de venda que usa nos anúncios. Exemplos com ', el('code', null, 'lucas'), ':', el('br'),
          '• Hotmart e Kiwify: ', el('code', null, '?src=lucas'), el('br'), '• Eduzz: ', el('code', null, '?utm_content=lucas'), el('br'), '• Stripe (link de pagamento): ', el('code', null, '?client_reference_id=lucas'), el('br'), '• Shopify: ', el('code', null, '?src=lucas'), ' no link da loja', el('br'),
          'Também vale o código no nome da campanha, como ', el('code', null, '[LUCAS] Black Friday'), '. Os endereços para colar nas plataformas ficam no telão do auditório, em "Conectar minhas vendas".');
        pag.append(el('p', null, 'Quando a venda tem o código de alguém, ela conta no ranking dessa pessoa, o sino toca e cai confete em cima do boneco dela.'), l1, a1, lista, ajuda);
        lista.append(el('div', 'eq-vazio', 'Buscando…'));
        rpc('salinha_codigos', { p_id: pid(), p_token: token() }).then((r) => {
          lista.textContent = ''; if (!r || !r.ok) { lista.append(el('div', 'eq-vazio', 'Só o dono do prédio vê esta lista (neste aparelho).')); return; }
          if (!r.lista.length) lista.append(el('div', 'eq-vazio', 'Nenhum código ainda. Cadastre o primeiro acima.'));
          r.lista.forEach((q) => { const l = el('div', 'eq-pessoa'), tags = el('div', 'tags'); tags.append(el('i', null, q.mes.n + (q.mes.n === 1 ? ' venda' : ' vendas') + ' · ' + dinheiro(q.mes.c)));
            const x = el('button', 'jg-bt verm', 'Tirar'); x.type = 'button'; x.style.padding = '5px 10px'; x.onclick = () => salva(q.codigo, ''); tags.append(x);
            l.append(el('b', null, q.nome), tags, el('small', null, 'código ' + q.codigo + ' · este mês')); lista.append(l); });
          if (r.sem_codigo) lista.append(el('p', 'fraco', r.sem_codigo + (r.sem_codigo === 1 ? ' venda deste mês chegou' : ' vendas deste mês chegaram') + ' sem código de ninguém.'));
        }).catch(() => { lista.textContent = ''; lista.append(el('div', 'eq-vazio', 'Não consegui buscar agora.')); });
      },
      Daily() {
        const topo = el('div', 'jg-acoes'), lista = el('div', 'eq-lista'); let dia = hoje(), ligada = false;
        topo.style.justifyContent = 'flex-start';
        const carrega = async () => {
          lista.textContent = ''; lista.append(el('div', 'eq-vazio', 'Buscando…')); let r = null; try { r = await rpc('salinha_daily_quadro', { p_id: pid(), p_token: token(), p_dia: dia }); } catch (e) {}
          lista.textContent = ''; topo.textContent = ''; if (!r || !r.ok) { lista.append(el('div', 'eq-vazio', 'Só o dono do prédio vê a daily (neste aparelho).')); return; }
          ligada = !!r.ligada;
          if (r.pode_ligar !== false) topo.append(bt(ligada ? '✓ Daily ligada (desligar)' : 'Ligar a daily na porta', ligada ? '' : 'ouro', async () => { try { const q = await rpc('salinha_daily_config', { p_id: pid(), p_token: token(), p_ligada: !ligada }); if (q && q.ok) { S.toast(!ligada ? 'Daily ligada. Quem entrar no prédio responde três perguntas rápidas.' : 'Daily desligada.'); carrega(); } } catch (e) {} }));
          topo.append(bt(dia === hoje() ? 'Ver ontem' : 'Ver hoje', '', () => { dia = dia === hoje() ? new Date(Date.now() - 27 * 3600e3).toISOString().slice(0, 10) : hoje(); carrega(); }));
          const tit = new Date(dia + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });
          lista.append(el('p', 'fraco', tit + ' · ' + r.lista.length + (r.lista.length === 1 ? ' resposta' : ' respostas')));
          if (!r.lista.length) lista.append(el('div', 'eq-vazio', ligada ? 'Ninguém respondeu ainda.' : 'Ligue a daily: quem chegar no prédio responde o que fez ontem, o que vai fazer hoje e se algo está travando.'));
          r.lista.forEach((q) => { const it = el('div', 'eq-daily' + (q.trava ? ' trava' : '')), hh = new Date(q.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            it.append(el('b', null, q.nome), el('em', null, ' · ' + hh)); if (q.ontem) it.append(el('p', null, 'Ontem: ' + q.ontem)); if (q.hoje) it.append(el('p', null, 'Hoje: ' + q.hoje)); if (q.trava) it.append(el('p', 'tv', '⚠️ Travando: ' + q.trava)); lista.append(it); });
        };
        pag.append(el('p', null, 'Ligada, a daily aparece para cada pessoa na primeira entrada do dia. Quem está travado aparece primeiro.'), topo, lista); carrega();
      },
      'Relatório'() {
        let ini = null; const topo = el('div', 'jg-acoes'), area = el('div', 'eq-pag'); topo.style.justifyContent = 'flex-start'; pag.append(topo, area);
        const segunda = (d) => { const x = new Date(d); const dw = (x.getUTCDay() + 6) % 7; x.setUTCDate(x.getUTCDate() - dw); return x.toISOString().slice(0, 10); };
        const estaSemana = segunda(new Date(Date.now() - 3 * 3600e3)), dd = (iso, n) => { const x = new Date(iso + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
        const br = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        const horas = (seg) => { const m = Math.round(seg / 60); return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
        async function carrega() {
          area.textContent = ''; area.append(el('div', 'eq-vazio', 'Montando o relatório…')); topo.textContent = '';
          let r = null; try { r = await rpc('salinha_relatorio', { p_id: pid(), p_token: token(), p_ini: ini }); } catch (e) {}
          area.textContent = ''; if (!r || !r.ok) { area.append(el('div', 'eq-vazio', 'Só o dono ou quem tem cargo que vê o time abre o relatório.')); return; }
          topo.append(bt('← Semana anterior', '', () => { ini = dd(r.ini, -7); carrega(); }));
          if (r.ini < estaSemana) topo.append(bt('Semana seguinte →', '', () => { ini = dd(r.ini, 7); carrega(); }));
          const tit = 'Semana de ' + br(r.ini) + ' a ' + br(r.fim) + (r.ini === estaSemana ? ' (esta semana)' : '');
          // junta tudo por pessoa
          const P = new Map(), de = (n) => { const k = String(n || '').trim(); if (!k) return null; if (!P.has(k)) P.set(k, { nome: k, seg: 0, dias: 0, tarefas: 0, enviadas: 0, aprovadas: 0, devolvidas: 0, vn: 0, vc: 0, daily: 0, travas: 0, ultT: [], ultTravas: [] }); return P.get(k); };
          r.presenca.forEach((x) => { const p = de(x.nome); if (p) { p.seg = x.segundos; p.dias = x.dias; } });
          r.tarefas.forEach((x) => { const p = de(x.nome); if (p) { p.tarefas = x.n; p.ultT = x.ultimas || []; } });
          r.mural_enviadas.forEach((x) => { const p = de(x.nome); if (p) p.enviadas = x.n; });
          r.mural_decididas.forEach((x) => { const p = de(x.nome); if (p) { p.aprovadas = x.aprovadas; p.devolvidas = x.devolvidas; } });
          let semDono = { n: 0, c: 0 }; r.vendas.forEach((x) => { const p = de(x.nome); if (p) { p.vn = x.n; p.vc = x.c; } else semDono = { n: x.n, c: x.c }; });
          r.daily.forEach((x) => { const p = de(x.nome); if (p) { p.daily = x.n; p.travas = x.travas; p.ultTravas = x.ultimas_travas || []; } });
          const gente = [...P.values()], soma = (k) => gente.reduce((s, p) => s + p[k], 0), vT = { n: soma('vn') + semDono.n, c: soma('vc') + semDono.c };
          const moeda = (c) => { try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: r.moeda || 'BRL' }).format(c / 100); } catch (e) { return dinheiro(c); } };
          const varia = r.vendas_ant && r.vendas_ant.c > 0 ? Math.round((vT.c - r.vendas_ant.c) / r.vendas_ant.c * 100) : null;
          area.append(el('p', null, '📊 ' + tit));
          const rs = el('div', 'eq-resumo');
          [[moeda(vT.c), vT.n + (vT.n === 1 ? ' venda' : ' vendas') + (varia != null ? ' · ' + (varia >= 0 ? '▲ ' : '▼ ') + Math.abs(varia) + '% vs semana anterior' : '')], [String(soma('tarefas')), 'tarefas concluídas'], [String(soma('aprovadas')), 'artes aprovadas · ' + soma('devolvidas') + ' devolvidas'], [String(r.reunioes), r.reunioes === 1 ? 'reunião guardada' : 'reuniões guardadas']]
            .forEach(([n, t]) => { const d = el('div'); d.append(el('b', null, n), el('small', null, t)); rs.append(d); });
          area.append(rs);
          if (!gente.length) { area.append(el('div', 'eq-vazio', 'Nada registrado nesta semana ainda.')); return; }
          // destaques
          const top = (k, f) => { const g = gente.filter((p) => p[k] > 0).sort((a, b) => b[k] - a[k])[0]; return g ? f(g) : null; };
          const dest = [top('vc', (p) => '🏆 Mais vendas: ' + p.nome + ' · ' + moeda(p.vc) + ' (' + p.vn + ')'), top('tarefas', (p) => '✅ Mais tarefas concluídas: ' + p.nome + ' · ' + p.tarefas),
            top('aprovadas', (p) => '🎨 Mais artes aprovadas: ' + p.nome + ' · ' + p.aprovadas), top('seg', (p) => '⏱️ Mais tempo no escritório: ' + p.nome + ' · ' + horas(p.seg))].filter(Boolean);
          const aten = gente.filter((p) => p.travas > 0).map((p) => '⚠️ ' + p.nome + ' teve algo travando ' + (p.travas === 1 ? '1 vez' : p.travas + ' vezes') + (p.ultTravas[0] ? ': "' + p.ultTravas[0] + '"' : ''))
            .concat(gente.filter((p) => p.devolvidas >= 3).map((p) => '↩️ ' + p.nome + ' teve ' + p.devolvidas + ' artes devolvidas'), r.mural_esperando ? ['🖼️ ' + r.mural_esperando + (r.mural_esperando === 1 ? ' arte espera' : ' artes esperam') + ' aprovação nos murais'] : [], semDono.n ? ['🔎 ' + semDono.n + (semDono.n === 1 ? ' venda chegou' : ' vendas chegaram') + ' sem código de ninguém (' + moeda(semDono.c) + ')'] : []);
          if (dest.length) { const b = el('div', 'eq-daily'); b.append(el('b', null, 'Destaques da semana')); dest.forEach((t) => b.append(el('p', null, t))); area.append(b); }
          if (aten.length) { const b = el('div', 'eq-daily trava'); b.append(el('b', null, 'Pede atenção')); aten.forEach((t) => b.append(el('p', null, t))); area.append(b); }
          // por pessoa
          const lista = el('div', 'eq-lista'); area.append(el('p', 'fraco', 'Por pessoa'), lista);
          gente.sort((a, b) => b.vc - a.vc || b.tarefas - a.tarefas || b.aprovadas - a.aprovadas).forEach((p) => {
            const l = el('div', 'eq-pessoa'), tags = el('div', 'tags');
            if (p.vn) tags.append(el('i', 'foco', '💰 ' + moeda(p.vc))); if (p.tarefas) tags.append(el('i', null, '✅ ' + p.tarefas)); if (p.enviadas || p.aprovadas) tags.append(el('i', null, '🎨 ' + p.aprovadas + '/' + Math.max(p.enviadas, p.aprovadas + p.devolvidas))); if (p.travas) tags.append(el('i', 'pesado', '⚠️ ' + p.travas));
            const det = [p.seg ? horas(p.seg) + ' no escritório (' + p.dias + (p.dias === 1 ? ' dia)' : ' dias)') : '', p.vn ? p.vn + (p.vn === 1 ? ' venda' : ' vendas') : '', p.tarefas ? p.tarefas + ' tarefas' : '', p.enviadas ? p.enviadas + ' artes enviadas' : '', p.daily ? 'daily ' + p.daily + 'x' : ''].filter(Boolean).join(' · ');
            l.append(el('b', null, p.nome), tags, el('small', null, det || 'Sem registro na semana')); lista.append(l);
          });
          if (r.plano !== 'supremo') area.append(el('p', 'fraco', 'As horas no escritório entram no relatório no plano Supremo.'));
          const texto = () => ['📊 *Relatório da semana* — ' + br(r.ini) + ' a ' + br(r.fim), '', '💰 Vendas: ' + moeda(vT.c) + ' (' + vT.n + ')' + (varia != null ? ' · ' + (varia >= 0 ? '+' : '') + varia + '% vs semana anterior' : ''), '✅ Tarefas concluídas: ' + soma('tarefas'), '🎨 Artes aprovadas: ' + soma('aprovadas') + ' · devolvidas: ' + soma('devolvidas'), '🗓️ Reuniões guardadas: ' + r.reunioes]
            .concat(dest.length ? ['', '*Destaques*'].concat(dest) : [], aten.length ? ['', '*Pede atenção*'].concat(aten) : [], ['', '*Por pessoa*'], gente.map((p) => '• ' + p.nome + ': ' + ([p.vn ? moeda(p.vc) + ' em ' + p.vn + ' vendas' : '', p.tarefas ? p.tarefas + ' tarefas' : '', p.aprovadas ? p.aprovadas + ' artes aprovadas' : '', p.seg ? horas(p.seg) : ''].filter(Boolean).join(', ') || 'sem registro'))).join('\n');
          const ac = el('div', 'jg-acoes'); ac.append(bt('Copiar para mandar no WhatsApp', 'ouro', () => { const t = texto(); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => S.toast('Relatório copiado. É só colar no WhatsApp.')).catch(() => { prompt('Copie o relatório:', t); }); }));
          area.append(ac); store.set('relatorioVisto', Object.assign(store.get('relatorioVisto', {}) || {}, { [pid()]: estaSemana }));
        }
        carrega();
      },
      Cargos() {
        const lista = el('div', 'eq-lista'), CORES_C = ['#c18cff', '#5fd39c', '#5aa9e6', '#ff9f43', '#f2b84b', '#e5484d', '#4fd1c5', '#9aa0b8'];
        const salva = async (c, campos) => { try { const r = await rpc('salinha_cargo_salvar', Object.assign({ p_id: pid(), p_token: token(), p_cid: c ? c.id : null }, campos)); if (!r || !r.ok) { S.toast(r && r.erro === 'nome' ? 'Dê um nome para o cargo.' : r && r.erro === 'limite' ? 'Chegou no limite de 30 cargos.' : 'Só o dono mexe nos cargos (neste aparelho).'); return false; } await buscaCargos(); S.send({ k: 'eq', t: 'cargos' }); return true; } catch (e) { S.toast('Não consegui salvar agora.'); return false; } };
        function editor(c) {
          const box = el('div', 'eq-cg'), l = el('div', 'l'), em = el('input'), nm = el('input'), cores = el('div', 'cores'); let cor = c ? c.cor : CORES_C[0];
          em.type = nm.type = 'text'; em.className = 'em'; nm.className = 'nm'; em.maxLength = 4; nm.maxLength = 24; em.value = c ? c.emoji : '🏷️'; nm.value = c ? c.nome : ''; nm.placeholder = 'Nome do cargo (ex.: Social media)'; em.setAttribute('aria-label', 'Emoji do cargo');
          CORES_C.forEach((k) => { const b = el('button', k === cor ? 'on' : ''); b.type = 'button'; b.style.background = k; b.setAttribute('aria-label', 'Cor ' + k); b.onclick = () => { cor = k; [...cores.children].forEach((x) => x.classList.toggle('on', x === b)); }; cores.append(b); });
          l.append(em, nm, cores); box.append(l);
          const marcas = PERMS.map(([k, t]) => { const lb = el('label'), ck = el('input'); ck.type = 'checkbox'; ck.checked = !!(c && c.perms.includes(k)); lb.append(ck, t); box.append(lb); return [k, ck]; });
          const ac = el('div', 'jg-acoes'), q = c ? cargos.pessoas.filter((x) => x.cargos.includes(c.id)).length : 0;
          ac.append(bt(c ? 'Salvar' : 'Criar cargo', 'ouro', async () => { if (await salva(c, { p_nome: nm.value, p_emoji: em.value, p_cor: cor, p_perms: marcas.filter(([, ck]) => ck.checked).map(([k]) => k) })) { S.toast(c ? 'Cargo salvo.' : 'Cargo criado. Clique no boneco de alguém para dar o cargo.'); abre('Cargos'); } }));
          if (c) ac.append(bt('Apagar', 'verm', async () => { if (!confirm('Apagar o cargo "' + c.nome + '"?' + (q ? ' ' + q + (q === 1 ? ' pessoa perde' : ' pessoas perdem') + ' esse cargo.' : ''))) return; try { const r = await rpc('salinha_cargo_apagar', { p_id: pid(), p_token: token(), p_cid: c.id }); if (r && r.ok) { await buscaCargos(); S.send({ k: 'eq', t: 'cargos' }); abre('Cargos'); } } catch (e) {} }));
          if (c) ac.append(el('span', 'fraco', q + (q === 1 ? ' pessoa' : ' pessoas')));
          box.append(ac); return box;
        }
        pag.append(el('p', null, 'Para dar cargo, clique no boneco da pessoa no mapa (ou em Pessoas) e toque nos cargos. Dá para ter vários: as permissões somam.'));
        const quem = el('div', 'eq-lista'); pag.append(el('p', 'fraco', 'Quem tem cargo'), quem);
        if (!cargos.pessoas.length) quem.append(el('div', 'eq-vazio', 'Ninguém tem cargo ainda.'));
        cargos.pessoas.forEach((q) => { const r = el('div', 'eq-pessoa'), cs = el('div', 'tags'); cargosDe(q.conta).forEach((c) => cs.append(el('i', null, c.emoji + ' ' + c.nome))); r.append(el('b', null, q.nome), cs); quem.append(r); });
        if (restrito('mural_enviar')) pag.append(el('p', 'fraco', '🔒 Mural: como já tem gente com permissão de pendurar artes, só essas pessoas (e você) penduram agora.'));
        else pag.append(el('p', 'fraco', 'Mural: enquanto ninguém tiver um cargo que pendura artes, qualquer pessoa pendura. Dê o cargo Designer (ou outro que pendure artes) para alguém e só quem tem esse tipo de cargo passa a pendurar.'));
        pag.append(el('p', 'fraco', 'Os cargos'), lista);
        cargos.cargos.forEach((c) => lista.append(editor(c)));
        const novo = el('div'); novo.append(bt('+ Novo cargo', '', () => { novo.textContent = ''; novo.append(editor(null)); })); lista.append(novo);
        buscaCargos();
      },
      Criativos() {
        const M = window.SALINHA_MURAL, lista = el('div', 'eq-lista'); pag.append(el('p', null, 'As artes penduradas nos murais de cortiça de cada sala. Vá até o mural para aprovar ou devolver.'), lista);
        const pinta = () => {
          lista.textContent = ''; const r = M ? M.resumo() : { salas: [] }, mp = S.map(), ws = (mp && mp.cena && (mp.cena.walls || mp.cena.wall) || []).filter((o) => o.k === 'cork');
          if (!ws.length) { lista.append(el('div', 'eq-vazio', 'Este mapa não tem mural de cortiça.')); return; }
          ws.forEach((o) => { const sala = M ? M.salaDo(o) : '', q = (r.salas || []).find((x) => x.sala === sala) || { aguardando: 0, devolvido: 0, aprovado: 0 }, l = el('div', 'eq-pessoa'), tags = el('div', 'tags');
            if (q.aguardando) tags.append(el('i', 'volta', q.aguardando + ' esperando')); if (q.devolvido) tags.append(el('i', 'pesado', q.devolvido + ' devolvidas')); if (q.aprovado) tags.append(el('i', 'foco', q.aprovado + ' aprovadas'));
            const ir = el('button', 'jg-bt', 'Ir até lá'); ir.type = 'button'; ir.style.padding = '5px 10px'; ir.onclick = () => { J.fechar(); S.goTo(Math.floor(o.x), o.y + 1); }; tags.append(ir);
            l.append(el('b', null, 'Mural · ' + (sala || 'corredor')), tags, el('small', null, q.aguardando + q.devolvido + q.aprovado ? 'Só conta a versão mais nova de cada arte.' : 'Vazio por enquanto.')); lista.append(l); });
        };
        pinta(); if (M) M.busca().then(() => { if (vivo && atual === 'Criativos') pinta(); });
      }
    };
    // outras partes do app podem pôr abas aqui (ex.: Campanhas, em campanhas.js)
    const extras = (window.SALINHA_EQUIPE_ABAS || []).filter((a) => { try { return a.ver(); } catch (e) { return false; } });
    const nomes = abasVisiveis();
    function abre(n) {
      atual = n; pag.textContent = ''; [...abas.querySelectorAll('button')].forEach((b) => { const on = b.dataset.n === n; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      const it = ITENS[n] || ['•', '']; ptopo.textContent = ''; ptExtra = el('div', 'eq-cargos'); const pt = el('div'); pt.append(el('b', null, n), el('small', null, DESC[n] || it[1])); ptopo.append(el('i', null, it[0]), pt, ptExtra);
      const ab = abas.querySelector('button.on'); if (ab && ab.scrollIntoView && matchMedia('(max-width:700px)').matches) try { ab.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
      if (n !== 'Minha placa' && (!online || !pid()) && n !== 'Time agora') { pag.append(el('div', 'eq-vazio', 'Funciona nos prédios criados online.')); return; }
      const ex = extras.find((a) => a.nome === n); if (ex) { ex.tela(pag, { rpc, abre, vivo: () => vivo && atual === n }); return; }
      telas[n]();
    }
    if (nomes.length > 1) {
      GRUPOS.forEach(([g, lst]) => { const ns = nomes.filter((n) => (lst ? lst.includes(n) : !GRUPOS.some(([, l]) => l && l.includes(n)))); if (!ns.length) return; abas.append(el('h4', null, g));
        ns.forEach((n) => { const b = el('button'); b.type = 'button'; b.dataset.n = n; b.append(el('i', null, (ITENS[n] || ['•'])[0]), el('span', null, n)); b.onclick = () => abre(n); abas.append(b); }); });
    } else { casca.classList.add('so1'); lado.remove(); const j = corpo.closest('.jg'); if (j) j.style.setProperty('--jgw', '620px'); }
    const tut = el('button', 'eq-ajuda', '▶ Como usar a Equipe'); tut.type = 'button';
    tut.onclick = () => { const T = window.SALINHA_TUTORIAL; J.fechar(); if (T) setTimeout(() => T.abre('equipe'), 150); }; if (nomes.length > 1) lado.append(tut); else { tut.className = 'jg-bt'; tut.style.cssText = 'align-self:center;padding:7px 12px;font-size:12.5px;background:none;color:#9aa0b8'; corpo.append(tut); }
    const pedida = abaPedida; abaPedida = null;
    abre(pedida && nomes.includes(pedida) ? pedida : pode('ver_time') ? 'Time agora' : 'Minha placa');
    relogio = setInterval(() => { if (vivo && atual === 'Time agora') abre('Time agora'); }, 4000);
    const ui = { recarrega: (n) => { if (vivo && (!n || n === atual)) abre(atual); }, fecha() { vivo = false; clearInterval(relogio); if (painelEq === ui) painelEq = null; } }; painelEq = ui;
    return ui;
  }
};

// ---------- menu do botão Equipe: cada parte com o nome, para ninguém precisar caçar nas abas ----------
const GRUPOS = [['Eu', ['Minha placa']], ['Time', null], ['Resultados', ['Vendas por pessoa', 'Campanhas', 'Relatório']], ['Ajustes', ['Cargos']]];
const DESC = { 'Minha placa': 'O que você está fazendo agora, seu foco e suas tarefas do dia.', 'Time agora': 'Quem está fazendo o quê, quem está em foco e quem está com a mesa cheia.', 'Vendas por pessoa': 'O código de cada pessoa, para o sino tocar com o nome certo.', Daily: 'As respostas de hoje: o que cada um fez, vai fazer e se tem algo travando.', Criativos: 'As artes penduradas nos murais, esperando aprovação.', 'Relatório': 'O resumo da semana do time, pronto para mandar no WhatsApp.', Cargos: 'Quem pode o quê: dê cargos clicando no boneco da pessoa.', 'Escritórios': 'Uma sala para cada time, com nome na porta e cartaz na parede.', Campanhas: 'Os anúncios dos clientes no Meta Ads, com alerta quando o custo sobe.' };
const ITENS = { 'Minha placa': ['📋', 'Cliente, foco e tarefas (dá para falar 🎤)'], 'Time agora': ['👀', 'Quem está fazendo o quê'], 'Vendas por pessoa': ['💰', 'Códigos de venda do time'], Campanhas: ['📈', 'Meta Ads dos clientes'],
  Daily: ['☀️', 'Respostas do dia'], Criativos: ['🖼️', 'Artes nos murais'], 'Relatório': ['📊', 'Resumo da semana'], Cargos: ['🏷️', 'Quem pode o quê'], 'Escritórios': ['🏢', 'Sala de cada time, porta e cartaz'] };
function abasVisiveis() {
  const extras = (window.SALINHA_EQUIPE_ABAS || []).filter((a) => { try { return a.ver(); } catch (e) { return false; } });
  return ['Minha placa'].concat(pode('ver_time') ? ['Time agora'] : [], pode('vendas') ? ['Vendas por pessoa'] : [], extras.filter((a) => !a.fim).map((a) => a.nome), pode('ver_time') ? ['Daily', 'Criativos', 'Relatório'] : [], dono() ? ['Cargos'] : [], extras.filter((a) => a.fim).map((a) => a.nome));
}
function abrePainel(aba) { abaPedida = aba || null; if (J.aberto && J.aberto()) J.fechar(); J.abrir({ k: 'equipe', id: 'equipe@0' }); }
let menuEq = null;
function fechaMenuEq() { if (menuEq) { menuEq.remove(); menuEq = null; } }
function menuEquipe(b) {
  if (menuEq) { fechaMenuEq(); return; } const abas = abasVisiveis();
  if (abas.length === 1) { abrePainel('Minha placa'); return; }
  menuEq = el('div'); menuEq.id = 'eqMenu'; menuEq.setAttribute('role', 'menu');
  menuEq.append(el('b', null, 'Equipe'));
  abas.forEach((n) => { const [ic, sub] = ITENS[n] || ['•', ''], x = el('button'), t = el('span'); x.type = 'button'; x.setAttribute('role', 'menuitem'); t.append(n, el('small', null, sub)); if (n === 'Escritórios' && !store.get('escIntro', 0)) t.firstChild.after(el('em', 'novo', 'novo')); x.append(el('i', null, ic), t); x.onclick = () => { fechaMenuEq(); abrePainel(n); }; menuEq.append(x); });
  document.body.append(menuEq); const r = b.getBoundingClientRect(), m = menuEq.getBoundingClientRect();
  menuEq.style.left = Math.max(8, r.left - m.width - 10) + 'px'; menuEq.style.top = Math.min(innerHeight - m.height - 8, Math.max(8, r.top + r.height / 2 - m.height / 2)) + 'px';
  const primeiro = menuEq.querySelector('button'); if (primeiro) primeiro.focus({ preventScroll: true });
  setTimeout(() => addEventListener('pointerdown', function f(e) { if (!menuEq) { removeEventListener('pointerdown', f, true); return; } if (!menuEq.contains(e.target) && !b.contains(e.target)) { fechaMenuEq(); removeEventListener('pointerdown', f, true); } }, true), 0);
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenuEq(); });

// ---------- nome de cada botão do canto: aparece ao passar o mouse (e ao tocar, no celular) ----------
const ROTULOS = { bPort: 'Portaria', bSup: 'Painel Supremo', bEquipe: 'Equipe', bTrans: 'Transcrever a reunião', bRec: 'Gravar a tela', bZin: 'Aproximar', bZout: 'Afastar', bFull: 'Tela cheia', bPulo: 'Pular', bSoco: 'Soquinho', bAjuda: 'Ajuda e tutoriais' };
function rotula() {
  const canto = $('#canto'); if (!canto) return;
  [...canto.querySelectorAll(':scope > button')].forEach((b) => {
    const r = ROTULOS[b.id] || (b.title || b.getAttribute('aria-label') || '').split(/[:(]/)[0].trim(); if (r && b.dataset.rotulo !== r) b.dataset.rotulo = r;
    if (b.title) { b.setAttribute('aria-label', b.title); b.removeAttribute('title'); }   // o nome nosso substitui a dica do navegador (que demorava e duplicava)
    if (!b.dataset.rotOk) { b.dataset.rotOk = '1'; b.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; b.classList.add('rot'); clearTimeout(b._rot); b._rot = setTimeout(() => b.classList.remove('rot'), 1600); }); }
  });
}
let obsCanto = null;
function vigiaCanto() { const canto = $('#canto'); if (!canto || obsCanto) return; rotula(); obsCanto = new MutationObserver(rotula); obsCanto.observe(canto, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] }); }
// nas primeiras entradas (no computador), os nomes aparecem sozinhos por alguns segundos
function espia() { const canto = $('#canto'); if (!canto || !matchMedia('(hover: hover)').matches) return; const n = store.get('cantoEspia', 0) || 0; if (n >= 3) return; store.set('cantoEspia', n + 1); canto.classList.add('espia'); setTimeout(() => canto.classList.remove('espia'), 6000); }

// ---------- botão no canto ----------
function marcaBotao() { const b = $('#bEquipe'); if (!b) return; const tem = devolv > 0 || (dono() && ((window.SALINHA_MURAL && window.SALINHA_MURAL.resumo().salas) || []).some((q) => q.aguardando > 0)); let s = b.querySelector('s'); if (tem && !s) b.append(el('s')); else if (!tem && s) s.remove(); }
function botao() {
  const canto = $('#canto'); if (!canto || $('#bEquipe')) return;
  const b = el('button'); b.id = 'bEquipe'; b.type = 'button'; b.title = titulo(); b.setAttribute('aria-label', b.title);
  b.innerHTML = "<svg viewBox='0 0 24 24'><circle cx='9' cy='8' r='3.2'/><path d='M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5'/><circle cx='17' cy='9' r='2.5'/><path d='M15.6 14.2c2.3.1 4.1 1.6 4.6 4.3'/></svg>";
  b.onclick = () => { b.blur(); menuEquipe(b); };
  const sup = $('#bSup'); if (sup && sup.nextSibling) canto.insertBefore(b, sup.nextSibling); else canto.prepend(b); marcaBotao();
}

// clicar num boneco abre o cartão dele: aqui entram os cargos (o dono liga e desliga tocando)
S.on('person', (p) => {
  if (!p || p.bot || !online || !pid()) return; const pop = $('#pcard'); if (!pop) return;
  const box = el('div', 'eq-pc'), lista = el('div', 'eq-cargos'), conta = contaDe(p), ehDono = dono(), eu1 = p === eu();
  box.append(el('b', null, 'Cargos no prédio'), lista);
  const pinta = () => {
    lista.textContent = ''; const tem = cargosDe(conta).map((c) => c.id);
    if (eu1 && ehDono) { lista.append(el('span', 'eq-cargo', '👑 Dono do prédio · acesso a tudo')); return; }
    if (!ehDono) { const cs = cargosDe(conta); if (cs.length) cs.forEach((c) => lista.append(chipCargo(c))); else lista.append(el('span', 'eq-cargo off', 'Sem cargo')); return; }
    if (!conta) { if (!box.querySelector('small')) box.append(el('small', null, p.name + ' entrou sem conta. Para receber cargo, a pessoa precisa entrar com a conta dela.')); return; }
    cargos.cargos.forEach((c) => {
      const on = tem.includes(c.id), b = chipCargo(c, on), x = el('button', b.className); x.type = 'button'; x.style.cssText = b.style.cssText; x.append(...b.childNodes); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      x.title = (on ? 'Tirar' : 'Dar') + ' o cargo ' + c.nome + ' · ' + (c.perms.length ? PERMS.filter(([k]) => c.perms.includes(k)).map(([, t]) => t).join(', ') : 'só a etiqueta');
      x.onclick = async () => {
        const novos = on ? tem.filter((i) => i !== c.id) : tem.concat(c.id);
        try { const r = await rpc('salinha_cargo_dar', { p_id: pid(), p_token: token(), p_conta: conta, p_nome: p.name, p_cargos: novos }); if (!r || !r.ok) { S.toast('Não consegui salvar (só o dono, neste aparelho).'); return; }
          await buscaCargos(); S.send({ k: 'eq', t: 'cargos', conta }); S.toast((on ? 'Tirei o cargo ' : 'Dei o cargo ') + c.emoji + ' ' + c.nome + (on ? ' de ' : ' para ') + p.name + '.'); pinta(); } catch (e) { S.toast('Não consegui salvar agora.'); }
      };
      lista.append(x);
    });
    if (!box.querySelector('small')) box.append(el('small', null, 'Toque para dar ou tirar. Dá para ter vários cargos; crie novos em Equipe → Cargos.'));
  };
  pinta(); const antes = pop.querySelector('.cta') || pop.querySelector('.ghost'); pop.insertBefore(box, antes);
  if (Date.now() - quandoCargos > 20000) buscaCargos().then(pinta);
});

// sexta a partir das 16h (e no fim de semana): o dono recebe o convite para ver o relatório da semana, uma vez por semana
function avisoSexta() {
  if (!online || !pid() || !dono() || $('#eqSexta')) return;
  const agora = new Date(Date.now() - 3 * 3600e3), dw = agora.getUTCDay(), h = agora.getUTCHours(); if (!(dw === 6 || dw === 0 || (dw === 5 && h >= 16))) return;
  const seg = new Date(agora); seg.setUTCDate(seg.getUTCDate() - ((dw + 6) % 7)); const k = seg.toISOString().slice(0, 10);
  if ((store.get('relatorioVisto', {}) || {})[pid()] === k) return;
  const game = $('#game'); if (!game) return; const c = el('div'); c.id = 'eqSexta'; c.className = 'eq-sexta';
  const fecha = () => { c.remove(); store.set('relatorioVisto', Object.assign(store.get('relatorioVisto', {}) || {}, { [pid()]: k })); };
  c.append(el('span', null, '📊'), el('span', null, 'O relatório da semana do seu time está pronto.'), bt('Ver agora', 'ouro', () => { c.remove(); abrePainel('Relatório'); }), bt('Depois', '', fecha));
  game.append(c);
}

S.on('enter', () => {
  setTimeout(avisoSexta, 9000);
  cargos = { cargos: [], pessoas: [], restrito: {} }; setTimeout(buscaCargos, 1500);
  carrega(); devolv = 0; ultimaPub = ''; setTimeout(publica, 400);
  let n = 0; const t = setInterval(() => { n++; if (minhaConta() && S.meta.cid !== minhaConta()) { ultimaPub = ''; publica(); } if (n > 20 || S.meta.cid) clearInterval(t); }, 1500);   // a conta chega um pouco depois
  setTimeout(botao, 700); setTimeout(daily, 3200); setTimeout(vigiaCanto, 900); setTimeout(espia, 2500); fechaMenuEq();
});
setInterval(marcaBotao, 5000);
setInterval(() => { const g = $('#game'); if (g && !g.hidden && Date.now() - quandoCargos > 120000) buscaCargos(); }, 20000);
window.SALINHA_EQUIPE = { abrePainel, pessoas: () => cargos.pessoas.slice(), addTarefa: (txt) => { const t = String(txt || '').trim().slice(0, 80); if (!t || pl.tarefas.some((x) => !x.ok && x.t === t)) return; pl.tarefas.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t, ok: false, de: 'reunião' }); publica(); }, pode, restrito, cargosDe, contaDe, jwt, venda, demo: (d) => { demo = d || null; }, festa: (p, tipo, txt) => festa(p, tipo, txt || (tipo === 'aprovado' ? 'Aprovada!' : '')), devolvidos: (n) => { if (n !== devolv) { devolv = n; publica(); } }, placa: () => pl };
})();
