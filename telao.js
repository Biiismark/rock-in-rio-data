// Telão de vendas do auditório. O dono liga o prédio a Shopify, Stripe ou outro checkout por webhook;
// as vendas chegam na função salinha-vendas e aparecem aqui: no telão do mapa, no painel e num aviso de "nova venda".
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || J.TIPOS.screen) return;
const { $, el } = S, { TIPOS, bt } = J;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey), pid = () => new URLSearchParams(location.search).get('p') || '';
const NOMES = { shopify: 'Shopify', stripe: 'Stripe', hotmart: 'Hotmart', kiwify: 'Kiwify', eduzz: 'Eduzz', utmify: 'UTMify', teste: 'Teste', outro: 'Checkout' };
let periodo = 'mes', ultSync = 0, dados = null, visto = 0, primeira = true, quando = 0, buscando = false, painel = null, flash = 0, flashTxt = '', chave = '', somCtx = null;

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
.tl-roi{display:flex;flex-direction:column;gap:10px}.tl-roi:empty{display:none}
.tl-per{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.06);align-self:center}
.tl-per button{border:0;border-radius:999px;padding:6px 14px;background:none;color:#9aa0b8;font:900 13px Nunito,system-ui,sans-serif;cursor:pointer}.tl-per button.on{background:#ffd066;color:#1a1300}
.tl-conta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tl-conta div{border-radius:16px;padding:11px 12px;background:rgba(255,255,255,.05);min-width:0}
.tl-conta small{display:block;color:#9aa0b8;font-weight:800;font-size:12px}.tl-conta b{display:block;font:900 18px "Bricolage Grotesque",Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tl-conta .gasto b{color:#ff9f8f}.tl-conta .lucro b{color:#7dffc0}.tl-conta .lucro.neg b{color:#ff8a7a}
.tl-roi-big{position:relative;display:grid;grid-template-columns:auto 1fr;gap:4px 16px;align-items:center;padding:16px 18px;border-radius:20px;overflow:hidden;background:radial-gradient(120% 140% at 0% 0%,rgba(95,211,156,.28),rgba(7,9,15,.95) 60%);border:2px solid rgba(95,211,156,.55);box-shadow:0 0 34px rgba(95,211,156,.22)}
.tl-roi-big.neg{background:radial-gradient(120% 140% at 0% 0%,rgba(255,110,90,.26),rgba(7,9,15,.95) 60%);border-color:rgba(255,120,100,.55);box-shadow:0 0 34px rgba(255,110,90,.18)}
.tl-roi-big.fogo{border-color:#ffd066;box-shadow:0 0 0 4px rgba(255,208,102,.14),0 0 46px rgba(255,208,102,.35)}
.tl-roi-big svg{grid-row:1/3;width:86px;height:86px}.tl-roi-big small{color:#ffd066;font:900 12.5px Nunito,system-ui,sans-serif;letter-spacing:.12em}
.tl-roi-big b{font:900 clamp(30px,8vw,46px)/1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#7dffc0;text-shadow:0 0 18px rgba(95,211,156,.6);font-variant-numeric:tabular-nums}.tl-roi-big.neg b{color:#ff8a7a;text-shadow:0 0 18px rgba(255,110,90,.5)}
.tl-roi-big p{grid-column:2;margin:0;color:#cfd3e4;font-weight:800;font-size:13.5px}
.tl-roi-big.fogo b{animation:tlFogo 1.6s ease-in-out infinite}@keyframes tlFogo{50%{color:#fff3c4;text-shadow:0 0 26px #ffd066}}
.tl-dica{color:#9aa0b8;font-weight:700;font-size:12.5px;text-align:center}
.tl-traf{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:rgba(95,140,255,.08);border:1px solid rgba(110,150,255,.3)}
.tl-traf h4{margin:0;font:900 16px "Bricolage Grotesque",Nunito,system-ui,sans-serif}.tl-traf p{margin:0;color:#cfd3e4;font-size:13.5px;font-weight:700;line-height:1.45}
.tl-traf label{display:flex;align-items:center;gap:9px;font-weight:800;font-size:14px;cursor:pointer}.tl-traf label input{width:18px;height:18px;accent-color:#5fd39c}
.tl-traf .linha{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.tl-traf .linha input{flex:1;min-width:110px;border-radius:11px;padding:9px 11px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);color:#eef0f8;font:700 14px Nunito,system-ui,sans-serif}
.tl-traf ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px;max-height:150px;overflow-y:auto}.tl-traf li{display:flex;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.05);font-weight:800;font-size:13.5px}
.tl-traf li button{border:0;background:none;color:#ff8a7a;font-weight:900;cursor:pointer}
@media (max-width:520px){.tl-conta{grid-template-columns:1fr 1fr}.tl-conta div:last-child{grid-column:1/-1}}
@media (prefers-reduced-motion:reduce){#vendaNova,#vendaNova i,.tl-led.nova b,.tl-roi-big.fogo b{animation:none}}
`;
document.head.append(css);

const dinheiro = (c, moeda) => { try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda || 'BRL' }).format((c || 0) / 100); } catch (e) { return 'R$ ' + ((c || 0) / 100).toFixed(2).replace('.', ','); } };
const tokDono = () => { try { return (S.store.get('donos', {}) || {})[pid()] || ''; } catch (e) { return ''; } };
const supremo = () => { const PL = window.SALINHA_PLANO; return !PL || PL.tem('supremo'); };
// faturamento, tráfego, lucro real e ROI de um período (hoje, mes ou tudo)
function contas(d, per) {
  const t = d && d.trafego; if (!t || !t.tem) return null;
  const fat = (d[per] && d[per].c) || 0, gasto = t[per] || 0, lucro = fat - gasto;
  return { fat, gasto, lucro, roi: gasto > 0 ? lucro / gasto : null, roas: gasto > 0 ? fat / gasto : null };
}
const pct = (r) => r == null ? '—' : (r >= 0 ? '+' : '') + Math.round(r * 100).toLocaleString('pt-BR') + '%';
const NOME_PER = { hoje: 'de hoje', mes: 'do mês', tudo: 'total' };
async function sincroniza() {
  if (!dados || !dados.trafego || !dados.trafego.facebook || Date.now() - ultSync < 10 * 60e3) return; ultSync = Date.now();
  try { const r = await fetch(CFG.supabaseUrl + '/functions/v1/salinha-meta/sincronizar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ p: pid() }) }); const j = await r.json(); if (j && j.linhas) { quando = 0; busca(); } } catch (e) {}
}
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
  flash = performance.now(); flashTxt = dinheiro(total, v0.moeda); sino(); setTimeout(caixa, 900); setTimeout(() => buscaDias(true), 1200);
  const E = window.SALINHA_EQUIPE; if (E && E.venda) try { E.venda(novas.map((v) => ({ vendedor: v.vendedor, txt: dinheiro(v.c, v.moeda) }))); } catch (e) {}
}
async function busca() {
  if (buscando || !online || !pid()) return; buscando = true; quando = Date.now();
  try {
    const d = await rpc('salinha_vendas', { p_id: pid(), p_token: tokDono() || null }); if (!d || !Array.isArray(d.ultimas)) throw new Error('formato');
    const topo = d.ultimas.reduce((m, v) => Math.max(m, v.id), 0);
    if (!primeira && topo > visto) festeja(d.ultimas.filter((v) => v.id > visto));
    visto = Math.max(visto, topo); primeira = false; dados = d; if (painel) painel(); sincroniza(); buscaDias();
  } catch (e) {} finally { buscando = false; }
}
let dias = null, quandoDias = 0;
async function buscaDias(ja) {
  if (!ja && Date.now() - quandoDias < 60000) return; quandoDias = Date.now();
  try { const d = await rpc('salinha_vendas_dias', { p_id: pid() }); if (Array.isArray(d)) dias = d; } catch (e) {}
}
S.on('enter', () => { dados = null; dias = null; quandoDias = 0; visto = 0; primeira = true; quando = 0; chave = ''; });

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
    const pisca = novo && Math.floor((t - flash) / 350) % 2 === 0, cs = !novo && supremo() ? contas(dados, 'mes') : null, pag = cs ? Math.floor(t / 4500) % 5 : 0;
    if (cs && pag > 0) {
      const tit = ['', 'FATURAMENTO DO MÊS', 'TRÁFEGO DO MÊS', 'LUCRO REAL DO MÊS', 'ROI DO MÊS'][pag];
      const val = pag === 1 ? dinheiro(cs.fat, dados.moeda) : pag === 2 ? dinheiro(cs.gasto, dados.moeda) : pag === 3 ? dinheiro(cs.lucro, dados.moeda) : pct(cs.roi);
      const ruim = (pag === 3 && cs.lucro < 0) || (pag === 4 && cs.roi != null && cs.roi < 0), cor = pag === 2 ? '#ff9f8f' : ruim ? '#ff8a7a' : pag === 4 ? '#ffd066' : '#7dffc0';
      c.fillStyle = '#ffd066'; cabe(tit, h * 0.15, '900'); c.fillText(tit, x + w / 2, y + h * 0.2);
      c.shadowColor = cor; c.shadowBlur = h * 0.22; c.fillStyle = cor; cabe(val, h * 0.36, '900'); c.fillText(val, x + w / 2, y + h * 0.53);
      const sub = pag === 4 ? (cs.roas != null ? 'cada R$ 1 virou ' + dinheiro(Math.round(cs.roas * 100), dados.moeda) : 'sem gasto com tráfego') : pag === 3 ? 'faturamento menos tráfego' : pag === 2 ? 'gasto com anúncios' : dados.mes.n + (dados.mes.n === 1 ? ' venda' : ' vendas');
      c.shadowBlur = 0; c.fillStyle = '#9aa0b8'; cabe(sub, h * 0.14, '800'); c.fillText(sub, x + w / 2, y + h * 0.84);
      for (let i = 0; i < 5; i++) { c.fillStyle = i === pag ? '#ffd066' : 'rgba(255,255,255,.22)'; c.fillRect(x + w / 2 + (i - 2) * w * 0.05 - w * 0.012, y + h * 0.94, w * 0.024, h * 0.025); }
      if (s >= 48) { c.fillStyle = 'rgba(0,0,0,.28)'; const p = Math.max(3, Math.round(s / 20)); for (let yy = y; yy < y + h; yy += p) c.fillRect(x, yy, w, 1); }
      c.restore(); return;
    }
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
// ---------- os gráficos do palco: vendas dos últimos 7 dias e quem mais vendeu no mês ----------
const CORES = ['#4f8cff', '#2ec4b6', '#5fd39c', '#ffb04a', '#ff6b8a'];
function curto(c, moeda) { const v = c / 100; return (moeda === 'BRL' || !moeda ? 'R$ ' : '') + (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' mi' : v >= 1e4 ? Math.round(v / 1e3) + ' mil' : v >= 1e3 ? (v / 1e3).toFixed(1).replace('.', ',') + ' mil' : Math.round(v)); }
function graficos(c, m, ox, oy, s) {
  if (!dados || !dados.ligado) return;                                  // sem telão ligado, o painel fica como decoração
  const C = window.SALINHA_CENA, ed = C && C.edicao, AT = ed && ed.AT && ed.AT(), r = AT && AT.tela_grafico2; if (!r) return;
  const telas = ((m && m.cena && m.cena.extra) || []).filter((q) => q.k === 'tela_grafico2').sort((a, b) => a.x - b.x); if (!telas.length) return;
  const t = performance.now(), D = (ed.D && ed.D()) || 64;
  telas.forEach((o, i) => {
    const wt = o.w || r[2] / D, ht = wt * r[3] / r[2], b = o.b != null ? o.b : o.y + 1 - (o.dy == null ? 0.07 : o.dy);
    const x = ox + (o.x - wt / 2 + wt * 8 / 166) * s, y = oy + (b - ht + ht * 8 / 130) * s, w = wt * 150 / 166 * s, h = ht * 89 / 130 * s;
    if (x > c.canvas.width || y > c.canvas.height || x + w < 0 || y + h < 0) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.beginPath(); c.rect(x, y, w, h); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0d1220'); g.addColorStop(1, '#070a12'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.textBaseline = 'middle'; const fonte = (tam, peso) => { c.font = (peso || '900') + ' ' + Math.max(5, tam) + 'px Nunito, system-ui, sans-serif'; };
    const cabe = (txt, larg) => { let n = String(txt); while (n.length > 2 && c.measureText(n).width > larg) n = n.slice(0, -2) + '…'; return n; };
    if (i % 2 === 0) {
      // barras: um dia por barra, hoje aceso
      const L = dias && dias.length ? dias : null, soma = L ? L.reduce((a, d) => a + (+d.c || 0), 0) : dados.hoje.c, topo = L ? Math.max(1, ...L.map((d) => +d.c || 0)) : 1;
      fonte(h * 0.15); c.textAlign = 'left'; c.fillStyle = '#ffd066'; c.fillText('7 DIAS', x + w * 0.05, y + h * 0.13);
      c.textAlign = 'right'; c.fillStyle = '#7dffc0'; c.fillText(cabe(curto(soma, dados.moeda), w * 0.56), x + w * 0.95, y + h * 0.13);
      const n = L ? L.length : 7, bx = x + w * 0.06, bw = w * 0.88 / n, base = y + h * (s >= 44 ? 0.83 : 0.93), alt = base - (y + h * 0.27);
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + w * 0.05, base, w * 0.9, Math.max(1, h * 0.012));
      for (let k = 0; k < n; k++) {
        const v = L ? (+L[k].c || 0) : 0, hoje = k === n - 1, a = Math.max(v ? 0.06 : 0.02, v / topo) * alt;
        c.fillStyle = CORES[k % CORES.length]; c.globalAlpha = hoje ? 0.82 + 0.18 * Math.sin(t / 380) : 0.78; c.fillRect(bx + bw * k + bw * 0.14, base - a, bw * 0.72, a); c.globalAlpha = 1;
        if (s >= 44 && L) { fonte(h * 0.1, '800'); c.textAlign = 'center'; c.fillStyle = hoje ? '#ffffff' : '#8f96ad'; c.fillText(hoje ? 'hoje' : String(L[k].d).slice(0, 2), bx + bw * (k + 0.5), y + h * 0.915); }
      }
    } else {
      const R = (dados.ranking || []).slice(0, 3);
      if (R.length) {
        fonte(h * 0.15); c.textAlign = 'left'; c.fillStyle = '#ffd066'; c.fillText('TOP DO MÊS', x + w * 0.05, y + h * 0.13);
        const topo = Math.max(1, ...R.map((q) => +q.c || 0)), lh = h * 0.25;
        R.forEach((q, k) => {
          const yy = y + h * 0.27 + lh * k, f = Math.max(0.04, (+q.c || 0) / topo);
          c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + w * 0.05, yy + lh * 0.52, w * 0.9, lh * 0.3);
          c.fillStyle = CORES[(k * 2 + 2) % CORES.length]; c.fillRect(x + w * 0.05, yy + lh * 0.52, w * 0.9 * f, lh * 0.3);
          fonte(h * 0.115, '800'); c.textAlign = 'left'; c.fillStyle = '#e8ebf5'; c.fillText(cabe((k + 1) + '. ' + String(q.nome || '').split(' ')[0], w * 0.5), x + w * 0.05, yy + lh * 0.24);
          c.textAlign = 'right'; c.fillStyle = '#7dffc0'; c.fillText(curto(+q.c || 0, dados.moeda), x + w * 0.95, yy + lh * 0.24);
        });
      } else {
        const PL = window.SALINHA_PLANO, meta = (!PL || PL.tem('supremo')) && dados.metas && dados.metas.mes ? +dados.metas.mes : 0;
        fonte(h * 0.15); c.textAlign = 'left'; c.fillStyle = '#ffd066'; c.fillText('MÊS', x + w * 0.05, y + h * 0.13);
        c.textAlign = 'right'; c.fillStyle = '#8f96ad'; fonte(h * 0.12, '800'); c.fillText(dados.mes.n + (dados.mes.n === 1 ? ' venda' : ' vendas'), x + w * 0.95, y + h * 0.13);
        fonte(h * 0.3); c.textAlign = 'center'; c.fillStyle = '#7dffc0'; c.shadowColor = '#5fd39c'; c.shadowBlur = h * 0.16; c.fillText(cabe(curto(dados.mes.c, dados.moeda), w * 0.9), x + w / 2, y + h * 0.5); c.shadowBlur = 0;
        if (meta) { const p = Math.min(1, dados.mes.c / meta); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x + w * 0.08, y + h * 0.78, w * 0.84, h * 0.07); c.fillStyle = p >= 1 ? '#ffd066' : '#7dffc0'; c.fillRect(x + w * 0.08, y + h * 0.78, w * 0.84 * p, h * 0.07); }
        else { fonte(h * 0.115, '800'); c.fillStyle = '#8f96ad'; c.fillText('hoje ' + curto(dados.hoje.c, dados.moeda), x + w / 2, y + h * 0.82); }
      }
    }
    c.restore();
  });
}
function ganchoMapa() {
  const C = window.SALINHA_CENA; if (!C || !C.over || C._telao) return; C._telao = 1;
  const antes = C.over; C.over = function (c, m, ox, oy, s, zone) { antes.apply(this, arguments); try { led(c, m, ox, oy, s); } catch (e) {} try { graficos(c, m, ox, oy, s); } catch (e) {} };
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
    const quadro = el('div', 'tl-led'), duo = el('div', 'tl-duo'), roi = el('div', 'tl-roi'), extra = el('div', 'tl-extra'), lista = el('div', 'tl-lista'), traf = el('div'), liga = el('div');
    corpo.append(quadro, duo, roi, extra, lista, traf, liga);
    let cfg = null, cfgBusca = 0;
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
          try { const r = await rpc('salinha_telao_chave', { p_id: pid(), p_token: (S.store.get('donos', {}) || {})[pid()] || '' }); if (r && r.ok) { chave = r.chave; busca(); } else S.toast(r && r.erro === 'plano' ? 'O telão de vendas faz parte do plano Supremo.' : 'Só o dono do prédio pode conectar as vendas (neste aparelho).'); } catch (e) { S.toast('Não consegui conectar agora. Tente de novo.'); }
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
      pintaRoi(d); pintaTrafego();
      lista.textContent = '';
      if (!d.ultimas.length) lista.append(el('div', 'tl-vazio', d.ligado ? 'Nenhuma venda ainda. Assim que a primeira cair, ela aparece aqui e no telão.' : 'Quando as vendas forem conectadas, cada uma aparece aqui na hora.'));
      d.ultimas.forEach((v) => { const r = el('div'), p = el('p'); p.append(v.produto || 'Venda', el('span', null, faz(v.em) + (v.vendedor ? ' · ' + v.vendedor : ''))); r.append(el('i', v.origem, NOMES[v.origem] || 'Checkout'), p, el('b', null, dinheiro(v.c, v.moeda))); lista.append(r); });
      conexao();
    }
    function anel(r) {   // anel do ROI: enche conforme o retorno (100% de lucro = meia volta, 200% ou mais = volta inteira)
      const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), cor = r == null ? '#5b6280' : r < 0 ? '#ff8a7a' : r >= 2 ? '#ffd066' : '#7dffc0';
      svg.setAttribute('viewBox', '0 0 100 100'); const f = Math.max(0, Math.min(1, r == null ? 0 : r < 0 ? Math.min(1, -r) : r / 2)), C = 2 * Math.PI * 40;
      svg.innerHTML = '<circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="11"/><circle cx="50" cy="50" r="40" fill="none" stroke="' + cor + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 50 50)' + (r != null && r < 0 ? ' scale(1,-1) translate(0,-100)' : '') + '" style="filter:drop-shadow(0 0 6px ' + cor + ');transition:stroke-dasharray .8s ease"/><text x="50" y="58" text-anchor="middle" font-size="24" font-weight="900" fill="' + cor + '" font-family="Nunito,system-ui,sans-serif">' + (r == null ? '—' : r >= 2 ? '🔥' : r >= 0 ? '▲' : '▼') + '</text>';
      return svg;
    }
    function pintaRoi(d) {
      roi.textContent = ''; const t = d.trafego;
      if (!supremo()) { if (S.dono && S.dono()) roi.append(el('div', 'tl-dica', 'Lucro real e ROI (faturamento menos tráfego) ficam no plano Supremo.')); return; }
      if (!t) return;
      if (!t.tem) { if (S.dono && S.dono()) roi.append(el('div', 'tl-dica', 'Conecte o Facebook ou lance o gasto com tráfego (logo abaixo) para ver o lucro real e o ROI.')); return; }
      const per = el('div', 'tl-per'); [['hoje', 'Hoje'], ['mes', 'Mês'], ['tudo', 'Total']].forEach(([k, n]) => { const b = el('button', k === periodo ? 'on' : null, n); b.type = 'button'; b.onclick = () => { periodo = k; pinta(); }; per.append(b); });
      const c = contas(d, periodo), g = el('div', 'tl-conta'), f1 = el('div'), f2 = el('div', 'gasto'), f3 = el('div', 'lucro' + (c.lucro < 0 ? ' neg' : ''));
      f1.append(el('small', null, 'Faturamento'), el('b', null, dinheiro(c.fat, d.moeda))); f2.append(el('small', null, 'Tráfego'), el('b', null, '− ' + dinheiro(c.gasto, d.moeda))); f3.append(el('small', null, 'Lucro real'), el('b', null, dinheiro(c.lucro, d.moeda))); g.append(f1, f2, f3);
      const big = el('div', 'tl-roi-big' + (c.roi != null && c.roi < 0 ? ' neg' : '') + (c.roi != null && c.roi >= 2 ? ' fogo' : ''));
      big.append(anel(c.roi), el('small', null, 'ROI ' + NOME_PER[periodo].toUpperCase()), el('b', null, pct(c.roi)),
        el('p', null, c.roas == null ? 'Sem gasto com tráfego nesse período.' : c.roi < 0 ? 'Cada R$ 1 em anúncio voltou ' + dinheiro(Math.round(c.roas * 100), d.moeda) + '. Ainda no vermelho.' : 'Cada R$ 1 em anúncio voltou ' + dinheiro(Math.round(c.roas * 100), d.moeda) + ' (' + c.roas.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'x).'));
      roi.append(per, g, big);
      const nota = t.facebook ? (t.atualizado ? 'Gasto do Facebook atualizado ' + faz(t.atualizado) + '.' : 'Puxando o gasto do Facebook…') : 'Gasto com tráfego lançado à mão pelo dono.';
      roi.append(el('div', 'tl-dica', nota + (periodo === 'tudo' && d.tudo && d.tudo.desde ? ' Total desde a primeira venda no telão.' : '')));
    }
    async function carregaCfg(forca) {
      if (!(S.dono && S.dono()) || !online || !pid()) return; if (!forca && Date.now() - cfgBusca < 30000) return; cfgBusca = Date.now();
      try { const r = await rpc('salinha_trafego_config', { p_id: pid(), p_token: tokDono() }); if (r && r.ok) { cfg = r; if (vivoUI) pintaTrafego(); } } catch (e) {}
    }
    function pintaTrafego() {
      traf.textContent = ''; traf.className = '';
      if (!(S.dono && S.dono()) || !online || !pid() || !supremo()) return;
      if (!cfg) { carregaCfg(); return; } carregaCfg();
      traf.className = 'tl-traf'; traf.append(el('h4', null, 'Gasto com tráfego'));
      const fb = cfg.facebook;
      if (!fb) {
        traf.append(el('p', null, 'Conecte o Facebook e o gasto das suas contas de anúncio entra sozinho, todo dia. Só lemos quanto foi gasto: nada nos anúncios é alterado.'));
        const ac = el('div', 'jg-acoes'); ac.append(bt('Conectar Facebook', 'ouro', async () => {
          const jan = window.open('about:blank', 'salinhaMeta', 'width=600,height=720');
          try { const r = await rpc('salinha_meta_comecar', { p_id: pid(), p_token: tokDono() }); if (!r || !r.ok) throw 0; const url = CFG.supabaseUrl + '/functions/v1/salinha-meta/entrar?s=' + r.estado; if (jan) jan.location.href = url; else location.href = url; }
          catch (e) { if (jan) jan.close(); S.toast('Só o dono do prédio pode conectar (neste aparelho).'); }
        })); traf.append(ac);
      } else {
        traf.append(el('p', null, 'Facebook conectado' + (fb.nome ? ' (' + fb.nome + ')' : '') + (fb.sincronizado ? '. Atualizado ' + faz(fb.sincronizado) + '.' : '.') + (fb.erro ? ' Último aviso do Facebook: ' + fb.erro : '')));
        if (fb.expira && new Date(fb.expira).getTime() - Date.now() < 7 * 864e5) traf.append(el('p', null, 'O acesso ao Facebook vence em breve. Clique em Reconectar para continuar puxando os gastos.'));
        if (cfg.contas.length) { traf.append(el('p', null, 'Contas que entram no cálculo:')); cfg.contas.forEach((k) => { const l = el('label'), i = el('input'); i.type = 'checkbox'; i.checked = k.ativa; i.onchange = async () => { await rpc('salinha_trafego_ajustar', { p_id: pid(), p_token: tokDono(), p_conta: k.conta, p_ativa: i.checked }).catch(() => {}); k.ativa = i.checked; quando = 0; busca(); }; l.append(i, (k.nome || k.conta) + (k.moeda && k.moeda !== 'BRL' ? ' (' + k.moeda + ')' : '')); traf.append(l); }); }
        else traf.append(el('p', null, 'Nenhuma conta de anúncio encontrada nesse perfil.'));
        const ac = el('div', 'jg-acoes');
        ac.append(bt('Atualizar agora', '', () => { ultSync = 0; sincroniza(); S.toast('Puxando o gasto do Facebook…'); setTimeout(() => carregaCfg(true), 6000); }),
          bt('Reconectar', '', async () => { const jan = window.open('about:blank', 'salinhaMeta', 'width=600,height=720'); try { const r = await rpc('salinha_meta_comecar', { p_id: pid(), p_token: tokDono() }); if (!r || !r.ok) throw 0; jan.location.href = CFG.supabaseUrl + '/functions/v1/salinha-meta/entrar?s=' + r.estado; } catch (e) { if (jan) jan.close(); } }),
          bt('Desconectar', '', async () => { if (!confirm('Desconectar o Facebook? O gasto puxado de lá sai do telão (o lançado à mão fica).')) return; await rpc('salinha_trafego_ajustar', { p_id: pid(), p_token: tokDono(), p_desligar: true }).catch(() => {}); cfg = null; quando = 0; busca(); carregaCfg(true); }));
        traf.append(ac);
      }
      // à mão: Google, TikTok ou qualquer outro
      traf.append(el('p', null, 'Anuncia em outro lugar (Google, TikTok)? Lance o gasto do dia aqui. Ele soma com o do Facebook.'));
      const linha = el('div', 'linha'), dia = el('input'), val = el('input'); dia.type = 'date'; dia.value = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); val.inputMode = 'decimal'; val.placeholder = 'Valor (ex.: 150,00)';
      const salva = bt('Salvar', 'ouro', async () => {
        const n = parseFloat(String(val.value).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); if (!dia.value || !Number.isFinite(n) || n < 0) { S.toast('Coloque o dia e o valor gasto.'); return; }
        const r = await rpc('salinha_trafego_lancar', { p_id: pid(), p_token: tokDono(), p_dia: dia.value, p_centavos: Math.round(n * 100) }).catch(() => null);
        if (r && r.ok) { val.value = ''; S.toast('Gasto salvo.'); quando = 0; busca(); carregaCfg(true); } else S.toast('Não consegui salvar agora.');
      });
      linha.append(dia, val, salva); traf.append(linha);
      if (cfg.manuais.length) { const ul = el('ul'); cfg.manuais.forEach((m) => { const li = el('li'), x = el('button', null, 'Apagar'); x.type = 'button'; x.onclick = async () => { await rpc('salinha_trafego_lancar', { p_id: pid(), p_token: tokDono(), p_dia: m.dia, p_centavos: 0 }).catch(() => {}); quando = 0; busca(); carregaCfg(true); }; li.append(el('span', null, new Date(m.dia + 'T12:00:00').toLocaleDateString('pt-BR')), el('span', null, dinheiro(m.c, (dados && dados.moeda) || 'BRL')), x); ul.append(li); }); traf.append(ul); }
      const vis = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = cfg.aberto !== false; cb.onchange = async () => { await rpc('salinha_trafego_ajustar', { p_id: pid(), p_token: tokDono(), p_aberto: cb.checked }).catch(() => {}); cfg.aberto = cb.checked; };
      vis.append(cb, 'Mostrar lucro e ROI para todo o time (desligado, só você vê)'); traf.append(vis);
    }
    const ouveMeta = (e) => { if ((e.origin === location.origin || /^https:\/\/(www\.)?usesalinha\.com$/.test(e.origin)) && e.data && e.data.salinhaMeta) { cfg = null; quando = 0; ultSync = Date.now(); busca(); carregaCfg(true); S.toast('Facebook conectado! O gasto já entra no telão.'); } };
    window.addEventListener('message', ouveMeta);
    painel = pinta; busca();
    return { pinta, fecha() { vivoUI = false; painel = null; window.removeEventListener('message', ouveMeta); } };
  }
};
})();
