// Telão de campanhas (Meta Ads): os números de cada cliente aparecem em Equipe → Campanhas, e no mapa a sala do
// cliente fica vermelha quando o custo por resultado passa da meta. O gestor responsável (e o dono) ouve um alarme.
// O token do Meta fica no servidor (função salinha-campanhas); aqui só chegam os números, guardados lá por 10 minutos.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || window.SALINHA_CAMPANHAS) return;
const { $, el, store } = S, { bt } = J;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey), pid = () => new URLSearchParams(location.search).get('p') || '';
const FN = (CFG.supabaseUrl || '') + '/functions/v1/salinha-campanhas';
const token = () => (store.get('donos', {}) || {})[pid()] || '';
const dono = () => !!(S.dono && S.dono());
const eu = () => S.me();
const E = () => window.SALINHA_EQUIPE;
const pode = (perm) => dono() || !!(E() && E().pode && E().pode(perm));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const mesmo = (a, b) => { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || x.split(/\s+/)[0] === y.split(/\s+/)[0]); };
const RES = { compra: ['compra', 'compras', 'Custo por compra'], lead: ['lead', 'leads', 'Custo por lead'], mensagem: ['conversa', 'conversas', 'Custo por conversa'], clique: ['clique', 'cliques', 'Custo por clique'] };
const ST = { alerta: ['🚨 Custo alto', '#e5484d', '#fff'], atencao: ['⚠️ Acima da meta', '#f2a23c', '#231a05'], ok: ['✓ Dentro da meta', '#3fbf86', '#06281a'], erro: ['Erro no Meta', '#9aa0b8', '#14161f'], esperando: ['Buscando…', '#5a6078', '#fff'] };
let dados = { conectado: false, contas: [] }, quando = 0, avisados = {};

const din = (c, moeda) => { if (c == null) return '—'; try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda || 'BRL' }).format(c / 100); } catch (e) { return 'R$ ' + (c / 100).toFixed(2); } };
const faz = (ts) => { if (!ts) return ''; const m = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000)); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + ' h'; };
async function fn(corpo) {
  const r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json', apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey }, body: JSON.stringify(Object.assign({ predio: pid() }, corpo)) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Não consegui agora.'); return j;
}
async function rpc(f, args) {
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}

const css = el('style');
css.textContent = `
.cp-card{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.05);border:1.5px solid transparent}
.cp-card.alerta{background:rgba(229,72,77,.12);border-color:#e5484d;animation:cpPulsa 1.6s ease-in-out infinite}.cp-card.atencao{border-color:rgba(242,162,60,.6)}
@keyframes cpPulsa{50%{box-shadow:0 0 0 5px rgba(229,72,77,.18)}}
.cp-topo{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cp-topo b{font:900 16px "Bricolage Grotesque",Nunito,system-ui,sans-serif;flex:1;min-width:0}
.cp-pill{border-radius:999px;padding:3px 9px;font:900 11.5px Nunito,system-ui,sans-serif;white-space:nowrap}
.cp-num{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:6px}.cp-num div{padding:7px 9px;border-radius:11px;background:rgba(0,0,0,.22)}
.cp-num b{display:block;font:900 16px "Bricolage Grotesque",Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}.cp-num small{color:#9aa0b8;font-weight:800;font-size:11.5px}
.cp-num div.ruim b{color:#ff8f86}.cp-num div.bom b{color:#7dffc0}
.cp-pe{color:#9aa0b8;font:700 12px Nunito,system-ui,sans-serif}
.cp-liga{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:16px;background:rgba(242,184,75,.08);border:1px solid rgba(242,184,75,.3);font-size:13.5px;line-height:1.5;color:#cfd3e4;font-weight:700}
.cp-liga ol{margin:0;padding-left:20px}.cp-liga input{border-radius:12px;padding:10px 12px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 14px Nunito,system-ui,sans-serif}
.cp-conta{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;border-radius:14px;background:rgba(255,255,255,.05)}.cp-conta>b{grid-column:1/-1;font-weight:900}
.cp-conta label{display:flex;flex-direction:column;gap:4px;font:800 12px Nunito,system-ui,sans-serif;color:#9aa0b8;min-width:0}
.cp-conta input,.cp-conta select{border-radius:10px;padding:8px 10px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 13.5px Nunito,system-ui,sans-serif;min-width:0}
.cp-conta .jg-acoes{grid-column:1/-1}
@media (max-width:520px){.cp-conta{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.cp-card.alerta{animation:none}}
`;
document.head.append(css);

// ---------- busca (a cada 5 minutos; o servidor guarda por 10) ----------
async function busca(forcar) {
  if (!online || !pid()) return; quando = Date.now();
  try { const d = await fn({ acao: 'dados', forcar: !!forcar, token: forcar ? token() : undefined }); if (d && Array.isArray(d.contas)) { dados = d; alarmes(); } } catch (e) {}
}
S.on('enter', () => { dados = { conectado: false, contas: [] }; avisados = store.get('campAvisos', {}) || {}; setTimeout(busca, 4000); });
setInterval(() => { const g = $('#game'); if (g && !g.hidden && Date.now() - quando > 300000) busca(); }, 20000);

// ---------- alarme: o gestor do cliente (e o dono) ficam sabendo quando o custo dispara ----------
let ctxSom = null;
function sirene() { try { const A = window.AudioContext || window.webkitAudioContext, a = ctxSom || (ctxSom = new A()); if (a.state === 'suspended') a.resume(); for (let i = 0; i < 3; i++) { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.5; o.type = 'square'; o.frequency.setValueAtTime(660, t); o.frequency.linearRampToValueAtTime(990, t + 0.22); o.frequency.linearRampToValueAtTime(660, t + 0.44); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.48); } } catch (e) {} }
function alarmes() {
  const me = eu(); if (!me) return; const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); let tocou = false;
  dados.contas.forEach((c) => {
    if (c.status !== 'alerta') return; const k = pid() + ':' + c.conta; if (avisados[k] === hoje) return;
    if (!(dono() || mesmo(c.gestor, me.name))) return;
    avisados[k] = hoje; store.set('campAvisos', avisados);
    const r = RES[c.resultado] || RES.compra, h = c.hoje || {};
    S.toast('🚨 ' + c.cliente + ': ' + (h.resultados ? r[2].toLowerCase() + ' ' + din(h.cpr, c.moeda) + ' hoje (meta ' + din(c.meta, c.moeda) + ')' : 'já gastou ' + din(h.gasto, c.moeda) + ' hoje sem nenhum' + (c.resultado === 'compra' ? 'a ' : ' ') + r[0]) + (c.gestor ? ' · gestor: ' + c.gestor : ''), 12000);
    tocou = true;
  });
  if (tocou) sirene();
}

// ---------- mapa: a sala do cliente fica vermelha (ou laranja) e ganha uma placa com o número ----------
function desenha(c, m, ox, oy, s) {
  if (!dados.conectado || !m || !m.zones) return; const t = performance.now(), dpr = Math.max(1, c.canvas.width / (c.canvas.clientWidth || c.canvas.width));
  const porSala = {}; dados.contas.forEach((q) => { if (q.sala && (q.status === 'alerta' || q.status === 'atencao')) { const a = porSala[q.sala]; if (!a || (q.status === 'alerta' && a.status !== 'alerta')) porSala[q.sala] = q; } });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (const z of m.zones) {
    const q = porSala[z.name]; if (!q) continue; const x = ox + z.x * s, y = oy + z.y * s, w = z.w * s, h = z.h * s;
    if (x > c.canvas.width || y > c.canvas.height || x + w < 0 || y + h < 0) continue;
    const forte = q.status === 'alerta', a = forte ? 0.1 + 0.09 * (Math.sin(t / 380) + 1) / 2 : 0.07;
    c.fillStyle = forte ? 'rgba(229,72,77,' + a.toFixed(3) + ')' : 'rgba(242,162,60,' + a.toFixed(3) + ')'; c.fillRect(x, y, w, h);
    c.lineWidth = Math.max(2, s * 0.05); c.strokeStyle = forte ? 'rgba(255,93,98,.85)' : 'rgba(242,162,60,.7)'; c.strokeRect(x + c.lineWidth / 2, y + c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth);
    const r = RES[q.resultado] || RES.compra, hh = q.hoje || {};
    let txt = (forte ? '🚨 ' : '⚠️ ') + q.cliente + ' · ' + (hh.resultados ? r[2].replace('Custo por ', 'custo/') + ' ' + din(hh.cpr, q.moeda) + ' (meta ' + din(q.meta, q.moeda) + ')' : din(hh.gasto, q.moeda) + ' sem ' + r[0]);
    c.font = '900 ' + Math.round(11.5 * dpr) + 'px Nunito, system-ui, sans-serif'; const max = Math.max(w - 12 * dpr, 120 * dpr); while (txt.length > 6 && c.measureText(txt).width > max) txt = txt.slice(0, -2) + '…';
    const tw = c.measureText(txt).width + 16 * dpr, th = 20 * dpr, tx = x + w / 2 - tw / 2, ty = y + h - th - 6 * dpr;
    c.fillStyle = forte ? '#e5484d' : '#f2a23c'; c.beginPath(); c.roundRect(tx, ty, tw, th, 7 * dpr); c.fill();
    c.fillStyle = forte ? '#fff' : '#231a05'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w / 2, ty + th / 2 + 0.5 * dpr);
  }
  c.restore();
}
function gancho() { const C = window.SALINHA_CENA; if (!C || !C.over || C._camp) return; C._camp = 1; const antes = C.over; C.over = function (c, m, ox, oy, s) { antes.apply(this, arguments); try { desenha(c, m, ox, oy, s); } catch (e) {} }; }
gancho(); setTimeout(gancho, 1900);

// ---------- aba Campanhas no painel Equipe ----------
function cartao(q) {
  const st = ST[q.status] || ST.ok, r = RES[q.resultado] || RES.compra, h = q.hoje || {}, d7 = q.d7 || {};
  const card = el('div', 'cp-card ' + q.status), topo = el('div', 'cp-topo'), pill = el('span', 'cp-pill', st[0]); pill.style.background = st[1]; pill.style.color = st[2];
  topo.append(el('b', null, q.cliente), pill); card.append(topo);
  if (q.erro) { card.append(el('div', 'cp-pe', 'O Meta respondeu: ' + q.erro)); return card; }
  if (!q.hoje) { card.append(el('div', 'cp-pe', 'Buscando os números…')); return card; }
  const num = el('div', 'cp-num'), caixa = (v, t, cls) => { const d = el('div', cls || ''); d.append(el('b', null, v), el('small', null, t)); num.append(d); };
  caixa(din(h.gasto, q.moeda), 'gasto hoje'); caixa(String(h.resultados), (h.resultados === 1 ? r[0] : r[1]) + ' hoje');
  caixa(din(h.cpr, q.moeda), r[2].toLowerCase() + (q.meta ? ' · meta ' + din(q.meta, q.moeda) : ''), q.meta && h.cpr != null ? (h.cpr > q.meta ? 'ruim' : 'bom') : (q.meta && !h.resultados && h.gasto >= q.meta ? 'ruim' : ''));
  if (q.resultado === 'compra' && h.roas != null) caixa(h.roas ? h.roas.toFixed(2).replace('.', ',') + 'x' : '—', 'ROAS hoje', h.roas >= 2 ? 'bom' : h.roas && h.roas < 1 ? 'ruim' : '');
  caixa((h.ctr || 0).toFixed(2).replace('.', ',') + '%', 'CTR hoje');
  card.append(num);
  card.append(el('div', 'cp-pe', '7 dias: ' + din(d7.gasto, q.moeda) + ' · ' + (d7.resultados || 0) + ' ' + ((d7.resultados === 1) ? r[0] : r[1]) + ' · ' + r[2].toLowerCase() + ' ' + din(d7.cpr, q.moeda) + (q.resultado === 'compra' && d7.roas ? ' · ROAS ' + d7.roas.toFixed(2).replace('.', ',') + 'x' : '')));
  card.append(el('div', 'cp-pe', (q.sala ? '📍 ' + q.sala : 'Sem sala no mapa') + (q.gestor ? ' · 👤 gestor: ' + q.gestor : '')));
  return card;
}
function telaConectar(pag, ctx) {
  const box = el('div', 'cp-liga'), inp = el('input'); inp.type = 'password'; inp.autocomplete = 'off'; inp.placeholder = 'Cole aqui o token de acesso do Meta';
  const ol = el('ol'); ['No Gerenciador de Negócios do Meta, abra Configurações do negócio → Usuários → Usuários do sistema.', 'Crie um usuário do sistema (tipo Funcionário), dê a ele acesso às contas de anúncio dos clientes (permissão de ver desempenho).', 'Toque em "Gerar novo token", escolha o app, marque a permissão ads_read e gere.', 'Copie o token e cole abaixo. Ele fica guardado só no servidor da Salinha; ninguém do time vê.']
    .forEach((t) => ol.append(el('li', null, t)));
  box.append(el('b', null, 'Conectar o Meta Ads'), ol, inp);
  const ac = el('div', 'jg-acoes'), ir = bt('Conectar', 'ouro', async () => {
    if (ir.disabled) return; ir.disabled = true; ir.textContent = 'Conferindo com o Meta…';
    try { const r = await fn({ acao: 'conectar', token: token(), meta: inp.value.trim() }); inp.value = ''; S.toast('Meta Ads conectado (' + (r.nome || 'ok') + '). Agora ligue as contas aos clientes.'); await busca(); ctx.abre('Campanhas'); }
    catch (e) { S.toast(e.message, 7000); ir.disabled = false; ir.textContent = 'Conectar'; }
  });
  ac.append(ir); box.append(ac); pag.append(box);
}
async function telaContas(pag, ctx) {
  const lista = el('div', 'eq-lista'); pag.append(el('p', null, 'Escolha quais contas aparecem, a sala do cliente no mapa, o gestor responsável e a meta de custo por resultado. Acima da meta, a sala fica laranja; 30% acima (ou a meta gasta sem nenhum resultado), fica vermelha e toca o alarme.'), lista);
  lista.append(el('div', 'eq-vazio', 'Buscando as contas no Meta…'));
  let r; try { r = await fn({ acao: 'contas', token: token() }); } catch (e) { lista.textContent = ''; lista.append(el('div', 'eq-vazio', e.message)); return; }
  lista.textContent = ''; if (!r.contas.length) { lista.append(el('div', 'eq-vazio', 'Esse token não enxerga nenhuma conta de anúncio. Dê acesso às contas para o usuário do sistema.')); return; }
  const zonas = ((S.map() && S.map().zones) || []).map((z) => z.name), gente = [eu(), ...S.peers.values()].filter((p) => p && !p.bot).map((p) => p.name);
  const dl = el('datalist'); dl.id = 'cpGente'; gente.forEach((n) => dl.append(new Option(n))); lista.append(dl);
  r.contas.forEach((c) => {
    const ja = dados.contas.find((q) => q.conta === c.conta), box = el('div', 'cp-conta'), campo = (t, i) => { const l = el('label', null, t); l.append(i); return l; };
    const cli = el('input'), sala = el('select'), ges = el('input'), res = el('select'), meta = el('input');
    cli.type = ges.type = 'text'; cli.maxLength = 40; ges.maxLength = 30; ges.setAttribute('list', 'cpGente'); meta.type = 'number'; meta.min = '0'; meta.step = '0.01'; meta.inputMode = 'decimal';
    cli.value = ja ? ja.cliente : c.nome; ges.value = ja ? ja.gestor || '' : ''; meta.value = ja && ja.meta ? (ja.meta / 100).toFixed(2) : ''; meta.placeholder = 'ex.: 30,00';
    sala.append(new Option('Sem sala', '')); zonas.forEach((n) => sala.append(new Option(n, n))); sala.value = ja ? ja.sala || '' : '';
    [['compra', 'Compra'], ['lead', 'Lead / cadastro'], ['mensagem', 'Conversa no WhatsApp/Direct'], ['clique', 'Clique no link']].forEach(([k, t]) => res.append(new Option(t, k))); res.value = ja ? ja.resultado : 'compra';
    box.append(el('b', null, (ja ? '✓ ' : '') + c.nome + ' · ' + c.conta + (c.ativa ? '' : ' (conta desativada)')), campo('Cliente', cli), campo('Sala no mapa', sala), campo('Gestor responsável', ges), campo('O que conta como resultado', res), campo('Meta de custo por resultado (' + (c.moeda || 'BRL') + ')', meta));
    const ac = el('div', 'jg-acoes'), salva = async (tirar) => {
      try { const q = await rpc('salinha_camp_salvar', { p_id: pid(), p_token: token(), p_conta: c.conta, p_cliente: tirar ? '' : cli.value.trim(), p_sala: sala.value, p_gestor: ges.value.trim(), p_resultado: res.value, p_meta: meta.value ? Math.round(parseFloat(String(meta.value).replace(',', '.')) * 100) : null, p_moeda: c.moeda });
        if (!q || !q.ok) { S.toast(q && q.erro === 'limite' ? 'Chegou no limite de 40 contas.' : 'Não consegui salvar (só o dono, neste aparelho).'); return; }
        S.toast(tirar ? 'Conta tirada do telão.' : 'Salvo. Os números chegam em instantes.'); await busca(true); ctx.abre('Campanhas'); } catch (e) { S.toast('Não consegui salvar agora.'); }
    };
    ac.append(bt(ja ? 'Salvar' : 'Mostrar no telão', 'ouro', () => { if (!cli.value.trim()) { S.toast('Dê um nome de cliente.'); return; } salva(false); })); if (ja) ac.append(bt('Tirar do telão', 'verm', () => salva(true)));
    box.append(ac); lista.append(box);
  });
}
(window.SALINHA_EQUIPE_ABAS = window.SALINHA_EQUIPE_ABAS || []).push({
  nome: 'Campanhas', ver: () => online && !!pid() && (pode('ver_time') || pode('vendas')),
  tela(pag, ctx) {
    const topo = el('div', 'jg-acoes'), area = el('div', 'eq-pag'); topo.style.justifyContent = 'flex-start'; pag.append(topo, area);
    let modo = 'ver';
    const pinta = () => {
      topo.textContent = ''; area.textContent = '';
      if (!dados.conectado) { if (dono()) telaConectar(area, ctx); else area.append(el('div', 'eq-vazio', 'O dono ainda não conectou o Meta Ads deste prédio.')); return; }
      if (dono()) { topo.append(bt(modo === 'ver' ? '⚙️ Ligar contas aos clientes' : '← Ver os números', '', () => { modo = modo === 'ver' ? 'contas' : 'ver'; pinta(); }), bt('Atualizar agora', '', async () => { await busca(true); pinta(); })); }
      if (modo === 'contas') { telaContas(area, ctx); topo.append(bt('Desconectar o Meta', 'verm', async () => { if (!confirm('Desconectar o Meta Ads deste prédio? O telão para de mostrar os números.')) return; try { await fn({ acao: 'desconectar', token: token() }); dados = { conectado: false, contas: [] }; pinta(); } catch (e) { S.toast(e.message); } })); return; }
      if (dados.erro === 'token') area.append(el('div', 'eq-daily trava', '⚠️ O token do Meta venceu ou perdeu a permissão. O dono precisa conectar de novo.'));
      if (!dados.contas.length) { area.append(el('div', 'eq-vazio', dono() ? 'Conectado como ' + (dados.nome || 'Meta') + '. Toque em "Ligar contas aos clientes" para escolher o que aparece no telão.' : 'Nenhum cliente no telão ainda.')); return; }
      const ordem = { alerta: 0, atencao: 1, erro: 2, esperando: 3, ok: 4 };
      dados.contas.slice().sort((a, b) => (ordem[a.status] ?? 5) - (ordem[b.status] ?? 5)).forEach((q) => area.append(cartao(q)));
      area.append(el('p', 'fraco', 'Meta Ads · atualizado ' + faz(dados.em) + ' (a cada 10 minutos)'));
    };
    pinta(); if (Date.now() - quando > 60000) busca().then(() => { if (ctx.vivo()) pinta(); });
  }
});

window.SALINHA_CAMPANHAS = { dados: () => dados, busca };
})();
