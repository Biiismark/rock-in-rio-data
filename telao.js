// Telão de vendas do auditório. O dono liga o prédio a Shopify, Stripe ou outro checkout por webhook;
// as vendas chegam na função salinha-vendas e aparecem aqui: no telão do mapa, no painel e num aviso de "nova venda".
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || J.TIPOS.screen) return;
const { $, el } = S, { TIPOS, bt } = J;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey), pid = () => new URLSearchParams(location.search).get('p') || '';
const NOMES = { shopify: 'Shopify', stripe: 'Stripe', hotmart: 'Hotmart', kiwify: 'Kiwify', eduzz: 'Eduzz', utmify: 'UTMify', teste: 'Teste', outro: 'Checkout' };
let dados = null, visto = 0, primeira = true, quando = 0, buscando = false, painel = null, flash = 0, flashTxt = '', chave = '', somCtx = null;

const css = el('style');
css.textContent = `
.tl-led{position:relative;border-radius:20px;padding:22px 18px 18px;text-align:center;overflow:hidden;background:#07090f;border:2px solid #20263c;box-shadow:inset 0 0 60px rgba(95,211,156,.1),0 14px 34px rgba(0,0,0,.45)}
.tl-led::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(0,0,0,.55) 1px,transparent 1.6px) 0 0/5px 5px;mix-blend-mode:multiply;opacity:.8}
.tl-led small{display:block;color:#ffd066;font:900 13px Nunito,system-ui,sans-serif;letter-spacing:.14em;text-shadow:0 0 12px rgba(255,208,102,.6)}
.tl-led b{display:block;margin:6px 0 4px;font:900 clamp(34px,9.5vw,64px)/1.05 "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#7dffc0;text-shadow:0 0 18px rgba(95,211,156,.75),0 0 46px rgba(95,211,156,.35);font-variant-numeric:tabular-nums;white-space:nowrap}
.tl-led span{color:#9aa0b8;font-weight:800;font-size:14px}
.tl-led.nova b{animation:tlPisca .5s ease 4}
@keyframes tlPisca{50%{color:#fff;text-shadow:0 0 26px #ffd066,0 0 70px #ffd066}}
.tl-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tl-duo div{border-radius:16px;padding:12px 14px;background:rgba(255,255,255,.05)}
.tl-duo small{display:block;color:#9aa0b8;font-weight:800;font-size:12.5px}.tl-duo b{font:900 20px "Bricolage Grotesque",Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.tl-lista{display:flex;flex-direction:column;gap:6px;max-height:min(30vh,250px);overflow-y:auto}
.tl-lista div{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.05)}
.tl-lista i{font-style:normal;flex:none;font:900 11.5px Nunito,system-ui,sans-serif;padding:4px 9px;border-radius:999px;background:#2c3352;color:#cfd3e4}
.tl-lista i.shopify{background:#1f5c3a;color:#b9f5cf}.tl-lista i.hotmart{background:#7a2d14;color:#ffd2bf}.tl-lista i.kiwify{background:#1d5a2a;color:#c6f7c9}.tl-lista i.eduzz{background:#173f78;color:#cfe1ff}.tl-lista i.stripe{background:#3b3486;color:#d5d0ff}.tl-lista i.utmify{background:#16527a;color:#c2e6ff}.tl-lista i.teste{background:#5a4a1c;color:#ffe3a1}
.tl-lista p{margin:0;min-width:0;flex:1;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tl-lista p span{display:block;color:#9aa0b8;font-size:12px;font-weight:700}
.tl-lista b{font-weight:900;color:#7dffc0;white-space:nowrap}
.tl-lista .tl-vazio{display:block;background:none}
.tl-extra{display:flex;flex-direction:column;gap:8px}.tl-extra:empty{display:none}
.tl-meta{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.05)}.tl-meta small{color:#cfd3e4;font-weight:800;font-size:12.5px}.tl-meta b{font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066}
.tl-meta div{grid-column:1/-1;height:10px;border-radius:999px;background:rgba(0,0,0,.4);overflow:hidden}.tl-meta s{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#3fbf86,#7dffc0);transition:width .8s ease}.tl-meta.bateu s{background:linear-gradient(90deg,#f2a23c,#ffd066)}
.tl-rank{display:flex;flex-direction:column;gap:5px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.05)}.tl-rank small{color:#cfd3e4;font-weight:800;font-size:12.5px}
.tl-rank div{display:flex;align-items:center;gap:9px;font-size:14px}.tl-rank i{font-style:normal;width:26px;text-align:center;flex:none;font-weight:900;color:#9aa0b8}.tl-rank p{margin:0;flex:1;min-width:0;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tl-rank span{color:#9aa0b8;font-size:12px;font-weight:700}.tl-rank b{font-weight:900;color:#7dffc0}
.tl-vazio{color:#9aa0b8;text-align:center;font-weight:700;font-size:14px;padding:10px 6px;line-height:1.45}
.tl-liga{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:rgba(242,184,75,.08);border:1px solid rgba(242,184,75,.3)}
.tl-liga h4{margin:0;font:900 16px "Bricolage Grotesque",Nunito,system-ui,sans-serif}.tl-liga p{margin:0;color:#cfd3e4;font-size:13.5px;font-weight:700;line-height:1.45}
.tl-url{display:flex;gap:8px;align-items:center}.tl-url input{flex:1;min-width:0;border-radius:11px;padding:9px 11px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.1);color:#cfd3e4;font:600 12px ui-monospace,Menlo,Consolas,monospace}
.tl-url button{flex:none}
#vendaNova{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:22;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:12px 18px 12px 12px;border-radius:999px;background:linear-gradient(160deg,rgba(18,44,34,.97),rgba(12,20,22,.97));border:2px solid #5fd39c;box-shadow:0 0 0 6px rgba(95,211,156,.15),0 0 60px rgba(95,211,156,.4),0 18px 40px rgba(0,0,0,.5);color:#f3f1ea;font:800 15px Nunito,system-ui,sans-serif;white-space:nowrap;animation:tlCai .6s cubic-bezier(.2,1.4,.4,1) both}
#vendaNova i{font-style:normal;flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#5fd39c;font-size:21px;animation:tlMoeda .7s ease-in-out 5}
#vendaNova b{color:#7dffc0;font:900 19px "Bricolage Grotesque",Nunito,system-ui,sans-serif}#vendaNova span{overflow:hidden;text-overflow:ellipsis;color:#cfd3e4}
@keyframes tlCai{from{opacity:0;transform:translate(-50%,-60px) scale(.9)}to{opacity:1;transform:translate(-50%,0)}}@keyframes tlMoeda{50%{transform:translateY(-6px) rotate(14deg)}}
@media (prefers-reduced-motion:reduce){#vendaNova,#vendaNova i,.tl-led.nova b{animation:none}}
`;
document.head.append(css);

const dinheiro = (c, moeda) => { try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda || 'BRL' }).format((c || 0) / 100); } catch (e) { return 'R$ ' + ((c || 0) / 100).toFixed(2).replace('.', ','); } };
const faz = (ts) => { const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000); return s < 60 ? 'agora' : s < 3600 ? 'há ' + Math.floor(s / 60) + ' min' : s < 86400 ? 'há ' + Math.floor(s / 3600) + ' h' : 'há ' + Math.floor(s / 86400) + ' d'; };
async function rpc(fn, args) {
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}
function caixa() {          // som de caixa registradora, bem curtinho
  try {
    const A = window.AudioContext || window.webkitAudioContext, a = somCtx || (somCtx = new A()); if (a.state === 'suspended') a.resume();
    [[1319, 0, 0.09], [1760, 0.09, 0.09], [2637, 0.18, 0.5]].forEach(([f, t, d]) => { const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.15, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.05); });
  } catch (e) {}
}
function sino() {          // sino de venda: duas badaladas de sino de verdade (parciais inarmônicos), feitas na hora
  try {
    const A = window.AudioContext || window.webkitAudioContext, a = somCtx || (somCtx = new A()); if (a.state === 'suspended') a.resume();
    [0, 0.42].forEach((t0) => [[1, 0.16, 2.4], [2.0, 0.08, 1.6], [2.76, 0.07, 1.2], [5.4, 0.035, 0.7], [8.93, 0.02, 0.4]].forEach(([k, v, d]) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = 'sine'; o.frequency.value = 784 * k;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05);
    }));
  } catch (e) {}
}
function festeja(novas) {
  const game = $('#game'); if (!game || game.hidden || !novas.length) return;
  const total = novas.reduce((s, v) => s + v.c, 0), v0 = novas[0], velho = $('#vendaNova'); if (velho) velho.remove();
  const b = el('div'), t = el('span'); b.id = 'vendaNova';
  t.textContent = novas.length > 1 ? novas.length + ' vendas novas' : 'Nova venda' + (v0.vendedor ? ' de ' + v0.vendedor : '') + ' · ' + (NOMES[v0.origem] || 'Checkout') + (v0.produto ? ' · ' + v0.produto : '');
  b.append(el('i', null, '💰'), el('b', null, dinheiro(total, v0.moeda)), t); game.append(b); setTimeout(() => b.remove(), 6500);
  flash = performance.now(); flashTxt = dinheiro(total, v0.moeda); sino(); setTimeout(caixa, 900);
  const E = window.SALINHA_EQUIPE; if (E && E.venda) try { E.venda(novas.map((v) => ({ vendedor: v.vendedor, txt: dinheiro(v.c, v.moeda) }))); } catch (e) {}
}
async function busca() {
  if (buscando || !online || !pid()) return; buscando = true; quando = Date.now();
  try {
    const d = await rpc('salinha_vendas', { p_id: pid() }); if (!d || !Array.isArray(d.ultimas)) throw new Error('formato');
    const topo = d.ultimas.reduce((m, v) => Math.max(m, v.id), 0);
    if (!primeira && topo > visto) festeja(d.ultimas.filter((v) => v.id > visto));
    visto = Math.max(visto, topo); primeira = false; dados = d; if (painel) painel();
  } catch (e) {} finally { buscando = false; }
}
S.on('enter', () => { dados = null; visto = 0; primeira = true; quando = 0; chave = ''; });

// ---------- o telão dentro do mapa: painel de LED por cima da tela do auditório ----------
function led(c, m, ox, oy, s) {
  const o = m && m.cena && m.cena.extra && m.cena.extra.find((q) => q.k === 'screen'); if (!o) return;
  const k = (o.w || 2) / 2, x = ox + (o.x - k + 7 / 64 * k) * s, y = oy + (o.y + 1 - 0.07 - 115 / 64 * k) * s, w = 114 / 64 * k * s, h = 67 / 64 * k * s, t = performance.now();
  if (x > c.canvas.width || y > c.canvas.height || x + w < 0 || y + h < 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0a0e18'); g.addColorStop(1, '#05070c'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const cabe = (txt, tam, peso) => { let f = tam; c.font = peso + ' ' + f + 'px Nunito, system-ui, sans-serif'; const lw = c.measureText(txt).width; if (lw > w * 0.92) { f = f * w * 0.92 / lw; c.font = peso + ' ' + f + 'px Nunito, system-ui, sans-serif'; } };
  const novo = flash && t - flash < 7000;
  if (dados && dados.ligado) {
    const pisca = novo && Math.floor((t - flash) / 350) % 2 === 0;
    c.fillStyle = '#ffd066'; cabe(novo ? 'NOVA VENDA!' : 'VENDAS HOJE', h * 0.17, '900'); c.fillText(novo ? 'NOVA VENDA!' : 'VENDAS HOJE', x + w / 2, y + h * 0.2);
    const val = novo ? flashTxt : dinheiro(dados.hoje.c, dados.moeda); c.shadowColor = pisca ? '#ffd066' : '#5fd39c'; c.shadowBlur = h * 0.22; c.fillStyle = pisca ? '#ffffff' : '#7dffc0'; cabe(val, h * 0.36, '900'); c.fillText(val, x + w / 2, y + h * 0.53);
    c.shadowBlur = 0; c.fillStyle = '#9aa0b8'; const PL = window.SALINHA_PLANO, meta = (!PL || PL.tem('supremo')) && dados.metas && dados.metas.dia ? dados.metas.dia : 0, sub = dados.hoje.n + (dados.hoje.n === 1 ? ' venda' : ' vendas') + (meta ? ' · ' + Math.round(Math.min(9.99, dados.hoje.c / meta) * 100) + '% da meta' : ''); cabe(sub, h * 0.15, '800'); c.fillText(sub, x + w / 2, y + h * (meta ? 0.8 : 0.84));
    if (meta) { const p = Math.min(1, dados.hoje.c / meta); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x + w * 0.08, y + h * 0.9, w * 0.84, h * 0.045); c.fillStyle = p >= 1 ? '#ffd066' : '#7dffc0'; c.fillRect(x + w * 0.08, y + h * 0.9, w * 0.84 * p, h * 0.045); }
  } else {
    const a = 0.55 + 0.45 * Math.sin(t / 600); c.fillStyle = 'rgba(125,255,192,' + a.toFixed(2) + ')'; c.shadowColor = '#5fd39c'; c.shadowBlur = h * 0.2; const MC = window.SALINHA_MARCA, tit = MC && MC.nome ? MC.nome.toUpperCase() : 'TELÃO'; cabe(tit, h * 0.32, '900'); c.fillText(tit, x + w / 2, y + h * 0.42);
    c.shadowBlur = 0; c.fillStyle = '#9aa0b8'; cabe('de vendas', h * 0.16, '800'); c.fillText('de vendas', x + w / 2, y + h * 0.74);
  }
  if (s >= 48) { c.fillStyle = 'rgba(0,0,0,.28)'; const p = Math.max(3, Math.round(s / 20)); for (let yy = y; yy < y + h; yy += p) c.fillRect(x, yy, w, 1); }
  c.restore();
}
function ganchoMapa() {
  const C = window.SALINHA_CENA; if (!C || !C.over || C._telao) return; C._telao = 1;
  const antes = C.over; C.over = function (c, m, ox, oy, s, zone) { antes.apply(this, arguments); try { led(c, m, ox, oy, s); } catch (e) {} };
}
ganchoMapa(); setTimeout(ganchoMapa, 1500);

// ---------- painel ao chegar perto ----------
TIPOS.screen = {
  nome: 'Telão de vendas', icone: '📈', acao: 'Ver o telão', sub: 'As vendas do time, ao vivo, para todo mundo comemorar junto.', largura: 560, raio: 3.3,
  novo: () => ({}),
  ronda(me) {
    if (!online || !pid()) return;
    const mp = S.map(), o = mp && mp.cena && mp.cena.extra && mp.cena.extra.find((q) => q.k === 'screen'); if (!o) return;
    const z = S.zoneOf(Math.floor(o.x), o.y), aqui = painel || (z && z === S.zoneOf(me.x, me.y));
    if (Date.now() - quando > (aqui ? 10000 : dados && dados.ligado ? 15000 : 120000)) busca();
  },
  monta(corpo) {
    const quadro = el('div', 'tl-led'), duo = el('div', 'tl-duo'), extra = el('div', 'tl-extra'), lista = el('div', 'tl-lista'), liga = el('div');
    corpo.append(quadro, duo, extra, lista, liga);
    let ultimoTopo = -1, vivoUI = true, ligando = false;
    const campo = (rotulo, url, ajuda) => {
      const w = el('div'), l = el('div', 'tl-url'), i = el('input'), b = bt('Copiar', '', () => { i.select(); const ok = () => { b.textContent = 'Copiado!'; setTimeout(() => { b.textContent = 'Copiar'; }, 1600); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, () => { try { document.execCommand('copy'); ok(); } catch (e) {} }); else { try { document.execCommand('copy'); ok(); } catch (e) {} } });
      i.readOnly = true; i.value = url; l.append(i, b); const h = el('h4', null, rotulo), p = el('p', null, ajuda); w.style.display = 'flex'; w.style.flexDirection = 'column'; w.style.gap = '6px'; w.append(h, p, l); return w;
    };
    function conexao() {
      liga.textContent = ''; liga.className = '';
      if (!online || !pid()) { liga.append(el('div', 'tl-vazio', 'O telão funciona nos prédios criados online.')); return; }
      if (!(S.dono && S.dono())) { if (!dados || !dados.ligado) liga.append(el('div', 'tl-vazio', 'O dono do prédio ainda não conectou as vendas.')); return; }
      if (!chave) {
        const b = bt(ligando ? 'Conectando…' : dados && dados.ligado ? 'Ver endereços de conexão' : 'Conectar minhas vendas', 'ouro', async () => {
          if (ligando) return; ligando = true; conexao();
          try { const r = await rpc('salinha_telao_chave', { p_id: pid(), p_token: (S.store.get('donos', {}) || {})[pid()] || '' }); if (r && r.ok) { chave = r.chave; busca(); } else S.toast('Só o dono do prédio pode conectar as vendas (neste aparelho).'); } catch (e) { S.toast('Não consegui conectar agora. Tente de novo.'); }
          ligando = false; if (vivoUI) conexao();
        });
        const box = el('div', 'jg-acoes'); box.append(b); liga.append(box); return;
      }
      const base = CFG.supabaseUrl + '/functions/v1/salinha-vendas/' + pid() + '/' + chave; liga.className = 'tl-liga';
      liga.append(
        campo('Hotmart', base + '/hotmart', 'Na Hotmart: Ferramentas → Webhook (API e notificações) → Cadastrar webhook. Cole o endereço abaixo e marque o evento "Compra aprovada".'),
        campo('Kiwify', base + '/kiwify', 'Na Kiwify: Apps → Webhooks → Criar webhook. Cole o endereço abaixo e marque o evento "Compra aprovada".'),
        campo('Eduzz', base + '/eduzz', 'Na Eduzz: Avançado → Webhooks → Novo webhook. Cole o endereço abaixo e escolha o evento de fatura paga.'),
        campo('Shopify', base + '/shopify', 'No admin da loja: Configurações → Notificações → Webhooks → Criar webhook. Evento "Pagamento do pedido", formato JSON, e cole o endereço abaixo.'),
        campo('Stripe', base + '/stripe', 'No painel: Desenvolvedores → Webhooks → Adicionar destino. Escolha o evento checkout.session.completed (ou payment_intent.succeeded) e cole o endereço abaixo.'),
        campo('Outros checkouts', base + '/venda', 'Qualquer plataforma que mande webhook em JSON quando a venda é paga. Aceita o mesmo formato que os checkouts enviam para a UTMify.'),
        el('p', null, 'Quem trouxe cada venda: cadastre um código para cada pessoa no botão Equipe (canto da tela) e coloque o código no link de venda dela (por exemplo ?src=lucas). O sino toca e o confete cai em cima de quem vendeu.'),
        el('p', null, 'Guarde esses endereços como senha: quem tiver um deles consegue lançar venda no seu telão. Não guardamos nome, e-mail nem dados do cliente, só valor, produto e origem.')
      );
      const ac = el('div', 'jg-acoes');
      ac.append(bt('Enviar venda de teste', 'ouro', async () => { try { const v = [49.9, 97.9, 197.9, 297][Math.floor(Math.random() * 4)]; await fetch(base + '/teste', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: 'teste-' + Date.now(), valor: v, produto: 'Venda de teste' }) }); busca(); } catch (e) { S.toast('Não consegui enviar o teste agora.'); } }),
        bt('Apagar vendas de teste', '', async () => { try { await rpc('salinha_vendas_limpar', { p_id: pid(), p_token: (S.store.get('donos', {}) || {})[pid()] || '' }); busca(); } catch (e) {} }));
      liga.append(ac);
    }
    function pinta() {
      const d = dados; quadro.textContent = '';
      if (!d) { quadro.append(el('small', null, 'TELÃO DE VENDAS'), el('b', null, '…'), el('span', null, online && pid() ? 'Buscando as vendas' : 'Disponível nos prédios online')); duo.textContent = ''; lista.textContent = ''; conexao(); return; }
      const topo = d.ultimas.reduce((m, v) => Math.max(m, v.id), 0); quadro.className = 'tl-led' + (ultimoTopo >= 0 && topo > ultimoTopo ? ' nova' : ''); ultimoTopo = topo;
      quadro.append(el('small', null, 'FATURAMENTO DE HOJE'), el('b', null, dinheiro(d.hoje.c, d.moeda)), el('span', null, d.hoje.n + (d.hoje.n === 1 ? ' venda hoje' : ' vendas hoje')));
      duo.textContent = ''; const a = el('div'), b = el('div'), tk = d.hoje.n ? d.hoje.c / d.hoje.n : 0;
      a.append(el('small', null, 'Este mês'), el('b', null, dinheiro(d.mes.c, d.moeda)), el('small', null, d.mes.n + (d.mes.n === 1 ? ' venda' : ' vendas'))); b.append(el('small', null, 'Ticket médio de hoje'), el('b', null, dinheiro(tk, d.moeda)), el('small', null, d.ligado ? 'Atualiza sozinho' : 'Vendas não conectadas')); duo.append(a, b);
      // metas e ranking de vendedores (plano Supremo)
      extra.textContent = ''; const PL = window.SALINHA_PLANO, sup = !PL || PL.tem('supremo'), mt = sup && d.metas ? d.metas : null;
      if (mt) [['Meta do dia', mt.dia, d.hoje.c], ['Meta do mês', mt.mes, d.mes.c]].forEach(([rot, meta, feito]) => { if (!meta) return; const p = Math.min(1, feito / meta), l = el('div', 'tl-meta'), barra = el('s'); barra.style.width = (p * 100).toFixed(1) + '%'; if (p >= 1) l.classList.add('bateu'); const tr = el('div'); tr.append(barra); l.append(el('small', null, rot + ' · ' + dinheiro(feito, d.moeda) + ' de ' + dinheiro(meta, d.moeda)), el('b', null, Math.round(p * 100) + '%'), tr); extra.append(l); });
      if (sup && d.ranking && d.ranking.length) { const r = el('div', 'tl-rank'); r.append(el('small', null, 'Ranking de vendedores do mês')); d.ranking.forEach((v, i) => { const l = el('div'); l.append(el('i', null, ['🥇', '🥈', '🥉'][i] || String(i + 1) + 'º'), el('p', null, v.nome), el('span', null, v.n + (v.n === 1 ? ' venda' : ' vendas')), el('b', null, dinheiro(v.c, d.moeda))); r.append(l); }); extra.append(r); }
      lista.textContent = '';
      if (!d.ultimas.length) lista.append(el('div', 'tl-vazio', d.ligado ? 'Nenhuma venda ainda. Assim que a primeira cair, ela aparece aqui e no telão.' : 'Quando as vendas forem conectadas, cada uma aparece aqui na hora.'));
      d.ultimas.forEach((v) => { const r = el('div'), p = el('p'); p.append(v.produto || 'Venda', el('span', null, faz(v.em) + (v.vendedor ? ' · ' + v.vendedor : ''))); r.append(el('i', v.origem, NOMES[v.origem] || 'Checkout'), p, el('b', null, dinheiro(v.c, v.moeda))); lista.append(r); });
      conexao();
    }
    painel = pinta; busca();
    return { pinta, fecha() { vivoUI = false; painel = null; } };
  }
};
})();
