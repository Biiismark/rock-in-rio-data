// Mural de criativos: o quadro de cortiça de cada sala vira a parede de aprovação daquela sala.
// O designer pendura a arte, o dono passa, aprova ou devolve com um comentário (e um alfinete no ponto da imagem).
// Cada arte guarda as versões (v1, v2, v3…), então ninguém precisa perguntar "qual é a final".
// As imagens vão para o depósito salinha-mural (função salinha-mural) e ficam 90 dias.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || J.TIPOS.cork) return;
const { $, el, store } = S, { TIPOS, bt } = J;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey), pid = () => new URLSearchParams(location.search).get('p') || '';
const FN = (CFG.supabaseUrl || '') + '/functions/v1/salinha-mural';
const token = () => (store.get('donos', {}) || {})[pid()] || '';
const dono = () => !!(S.dono && S.dono());
const eu = () => S.me();
const ST = { aguardando: ['Esperando aprovação', '#f2b84b', '#231a05'], devolvido: ['Devolvido para ajuste', '#e5484d', '#fff'], aprovado: ['Aprovado', '#3fbf86', '#06281a'] };
let resumo = { salas: [], devolvidos: {} }, quandoResumo = 0, links = {}, painel = null;

const css = el('style');
css.textContent = `
.mu-topo{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.mu-filtro{border-radius:999px;padding:7px 12px;font:900 13px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.07);color:#cfd3e4}
.mu-filtro.on{background:#f3f1ea;color:#14161f}
.mu-filtro em{font-style:normal;margin-left:6px;padding:1px 7px;border-radius:999px;background:rgba(0,0,0,.25);font-size:11.5px}
.mu-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-height:min(52vh,460px);overflow-y:auto;padding:2px}
.mu-card{position:relative;display:flex;flex-direction:column;border-radius:14px;overflow:hidden;background:#fbf7ee;color:#14161f;text-align:left;padding:0;box-shadow:0 3px 0 rgba(0,0,0,.25);transform:rotate(var(--r,0deg));transition:transform .15s}
.mu-card:hover{transform:rotate(0) translateY(-2px)}
.mu-card::before{content:"";position:absolute;top:6px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--pino,#e5484d);box-shadow:0 2px 0 rgba(0,0,0,.35),inset -2px -2px 0 rgba(0,0,0,.18);z-index:2}
.mu-card .im{aspect-ratio:4/3;background:#e7dfcf center/cover no-repeat}
.mu-card .tx{padding:8px 10px 9px;display:flex;flex-direction:column;gap:2px;min-width:0}
.mu-card b{font:900 13.5px Nunito,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-card small{color:#5b6378;font:700 11.5px Nunito,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-pill{align-self:flex-start;margin-top:3px;border-radius:999px;padding:2px 8px;font:900 11px Nunito,system-ui,sans-serif}
.mu-vazio{color:#9aa0b8;text-align:center;font-weight:700;font-size:14px;padding:18px 8px;line-height:1.5}
.mu-novo{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:16px;background:rgba(242,184,75,.08);border:1px solid rgba(242,184,75,.3)}
.mu-novo label{display:flex;flex-direction:column;gap:5px;font:800 13px Nunito,system-ui,sans-serif;color:#cfd3e4}
.mu-novo input,.mu-novo select,.mu-det textarea{border-radius:12px;padding:10px 12px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 14.5px Nunito,system-ui,sans-serif;min-width:0}
.mu-novo .prev{display:flex;gap:10px;align-items:center}.mu-novo .prev img{width:84px;height:63px;object-fit:cover;border-radius:10px;background:#000;flex:none}
.mu-barra{height:6px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.mu-barra s{display:block;height:100%;width:0;background:#f2b84b;transition:width .2s}
.mu-det{display:flex;flex-direction:column;gap:10px}
.mu-palco{position:relative;align-self:center;max-width:100%;border-radius:12px;overflow:hidden;background:#0b0d14;line-height:0}
.mu-palco img{display:block;max-width:100%;max-height:min(50vh,440px);margin:0 auto}
.mu-palco.marca{cursor:crosshair}
.mu-pin{position:absolute;width:30px;height:30px;margin:-30px 0 0 -15px;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5));animation:muPin .45s cubic-bezier(.2,1.6,.4,1) both}
.mu-pin::before{content:"";position:absolute;left:5px;top:0;width:20px;height:20px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#e5484d;border:3px solid #fff;box-sizing:border-box}
@keyframes muPin{from{transform:translateY(-14px);opacity:0}to{transform:none;opacity:1}}
.mu-vers{display:flex;gap:6px;flex-wrap:wrap}.mu-vers button{border-radius:10px;padding:6px 10px;font:900 12.5px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.07);color:#cfd3e4;border:2px solid transparent}
.mu-vers button.on{border-color:#f2b84b;color:#ffd066}.mu-vers button i{font-style:normal;margin-left:5px}
.mu-info{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);font-size:13.5px;line-height:1.45}.mu-info b{font-weight:900}.mu-info p{margin:6px 0 0;white-space:pre-wrap;color:#e6e7ee}
.mu-info.devolvido{background:rgba(229,72,77,.12);border:1px solid rgba(229,72,77,.35)}.mu-info.aprovado{background:rgba(63,191,134,.12);border:1px solid rgba(63,191,134,.35)}
.mu-det textarea{min-height:64px;resize:vertical;font-size:14px}
.mu-dica{color:#9aa0b8;font:700 12.5px Nunito,system-ui,sans-serif;text-align:center}
@media (prefers-reduced-motion:reduce){.mu-pin{animation:none}.mu-card{transition:none}}
`;
document.head.append(css);

// com a sessão da conta, para o servidor conferir os cargos (quem pendura e quem aprova)
async function jwt() { const C = window.SALINHA_CONTA; if (!C || !C.token) return null; try { return await C.token(); } catch (e) { return null; } }
const E = () => window.SALINHA_EQUIPE;
const pode = (perm) => dono() || !!(E() && E().pode && E().pode(perm));
const podePendurar = () => pode('mural_enviar') || !(E() && E().restrito && E().restrito('mural_enviar'));
async function rpc(fn, args) {
  const t = await jwt();
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (t || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}
async function fn(corpo) {
  const r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json', apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey }, body: JSON.stringify(Object.assign({ predio: pid() }, corpo)) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Não consegui agora.'); return j;
}
const faz = (ts) => { const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000); return s < 60 ? 'agora' : s < 3600 ? 'há ' + Math.floor(s / 60) + ' min' : s < 86400 ? 'há ' + Math.floor(s / 3600) + ' h' : 'há ' + Math.floor(s / 86400) + ' d'; };
const mesmoNome = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

// links assinados das imagens (valem 1 hora; renova antes)
async function verLinks(caminhos) {
  const falta = caminhos.filter((c) => !links[c] || links[c].ate < Date.now() + 120000); if (!falta.length) return;
  for (let i = 0; i < falta.length; i += 60) {
    const j = await fn({ acao: 'ver', caminhos: falta.slice(i, i + 60) });
    Object.entries(j.links || {}).forEach(([c, u]) => { links[c] = { u, ate: j.ate || Date.now() + 3000000 }; });
  }
}
const linkDe = (c) => (links[c] ? links[c].u : '');

// a imagem vai menor e leve (até 2000 px, WEBP; JPG onde o navegador não faz WEBP)
function prepara(arquivo) {
  return new Promise((ok, falha) => {
    const u = URL.createObjectURL(arquivo), i = new Image();
    i.onload = () => {
      const k = Math.min(1, 2000 / Math.max(i.width, i.height)), cv = el('canvas'); cv.width = Math.max(1, Math.round(i.width * k)); cv.height = Math.max(1, Math.round(i.height * k));
      const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(i, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      cv.toBlob((b) => { if (b && b.type === 'image/webp') ok(b); else cv.toBlob((j) => (j ? ok(j) : falha(new Error('Não consegui ler essa imagem.'))), 'image/jpeg', 0.88); }, 'image/webp', 0.86);
    };
    i.onerror = () => { URL.revokeObjectURL(u); falha(new Error('Não consegui ler essa imagem.')); }; i.src = u;
  });
}
function sobe(url, blob, aoAndar) {
  return new Promise((ok, falha) => {
    const x = new XMLHttpRequest(); x.open('PUT', url); x.setRequestHeader('content-type', blob.type); x.setRequestHeader('x-upsert', 'false');
    x.upload.onprogress = (e) => { if (e.lengthComputable) aoAndar(e.loaded / e.total); };
    x.onload = () => (x.status >= 200 && x.status < 300 ? ok() : falha(new Error('O envio falhou. Tente de novo.'))); x.onerror = () => falha(new Error('O envio falhou. Confira a internet.')); x.send(blob);
  });
}

// ---------- resumo de todos os murais (para o desenho no mapa e para os avisos) ----------
async function buscaResumo() {
  if (!online || !pid()) return; quandoResumo = Date.now();
  try { const r = await rpc('salinha_mural_resumo', { p_id: pid() }); if (r && Array.isArray(r.salas)) { resumo = r; avisaEquipe(); } } catch (e) {}
}
function avisaEquipe() { const E = window.SALINHA_EQUIPE; if (E && E.devolvidos) E.devolvidos(Object.entries(resumo.devolvidos || {}).reduce((n, [a, q]) => n + (eu() && mesmoNome(a, eu().name) ? q : 0), 0)); }
S.on('enter', () => { resumo = { salas: [], devolvidos: {} }; links = {}; setTimeout(buscaResumo, 2500); });
setInterval(() => { const g = $('#game'); if (g && !g.hidden && Date.now() - quandoResumo > 90000) buscaResumo(); }, 15000);

// avisos ao vivo pelo canal do prédio
S.on('msg', (d, p) => {
  if (!d || d.k !== 'mural') return;
  setTimeout(buscaResumo, 600); if (painel) painel.recarrega();
  const quem = p ? p.name : 'Alguém', tit = String(d.titulo || 'arte').slice(0, 60), sala = String(d.sala || '').slice(0, 40);
  if (d.t === 'novo' && pode('mural_aprovar')) S.toast('🖼️ ' + quem + ' pendurou "' + tit + '"' + (d.v > 1 ? ' (v' + d.v + ')' : '') + ' no mural ' + (sala ? 'do ' + sala : ''), 7000);
  if (d.t === 'decidiu' && eu() && mesmoNome(d.autor, eu().name)) {
    if (d.status === 'aprovado') { S.toast('✅ "' + tit + '" foi aprovada!', 7000); const E = window.SALINHA_EQUIPE; if (E && E.festa) E.festa(eu(), 'aprovado'); }
    else if (d.status === 'devolvido') S.toast('↩️ "' + tit + '" voltou com ajuste. Passe no mural ' + (sala ? 'do ' + sala : '') + ' para ver o comentário.', 9000);
  }
});

// ---------- desenho no mapa: papéis presos na cortiça, com a cor do status ----------
function salaDo(o) { const z = (S.areaOf || S.zoneOf)(Math.floor(o.x), o.y + 1); return z ? z.name : ''; }
function desenha(c, m, ox, oy, s) {
  const ws = m && m.cena && (m.cena.walls || m.cena.wall); if (!ws) return;
  const t = performance.now();
  ws.forEach((o) => {
    if (o.k !== 'cork') return; const sala = salaDo(o), r = (resumo.salas || []).find((q) => q.sala === sala); if (!r) return;
    const x0 = ox + (o.x - 0.4) * s, y0 = oy + (o.y + 0.2) * s, w = 0.8 * s, h = 0.62 * s; if (x0 > c.canvas.width || y0 > c.canvas.height || x0 + w < 0 || y0 + h < 0) return;
    const cores = [].concat(Array(Math.min(3, r.aguardando)).fill('#ffe6a3'), Array(Math.min(2, r.devolvido)).fill('#ffc4c0'), Array(Math.min(2, r.aprovado)).fill('#c9f1dc')).slice(0, 4);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    cores.forEach((cor, i) => {
      const cw = w * 0.42, ch = h * 0.47, cx = x0 + (i % 2) * w * 0.5 + w * 0.04, cy = y0 + Math.floor(i / 2) * h * 0.5 + h * 0.02, rot = ((i * 37) % 9 - 4) * 0.02;
      c.save(); c.translate(cx + cw / 2, cy + ch / 2); c.rotate(rot); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-cw / 2 + 1.5, -ch / 2 + 2, cw, ch); c.fillStyle = cor; c.fillRect(-cw / 2, -ch / 2, cw, ch);
      c.fillStyle = 'rgba(20,22,31,.25)'; c.fillRect(-cw * 0.36, -ch * 0.12, cw * 0.72, Math.max(1, ch * 0.08)); c.fillRect(-cw * 0.36, ch * 0.08, cw * 0.5, Math.max(1, ch * 0.08));
      c.fillStyle = cor === '#ffc4c0' ? '#e5484d' : cor === '#c9f1dc' ? '#2f9e6c' : '#d98a1c'; c.beginPath(); c.arc(0, -ch / 2 + ch * 0.1, Math.max(1.5, s * 0.035), 0, 7); c.fill(); c.restore();
    });
    if (r.aguardando > 0) {           // bolinha com quantas artes esperam o dono
      const bx = x0 + w + s * 0.02, by = y0 + s * 0.02, br = Math.max(7, s * 0.15), pulsa = pode('mural_aprovar') ? 1 + 0.08 * Math.sin(t / 260) : 1;
      c.fillStyle = '#f2a23c'; c.beginPath(); c.arc(bx, by, br * pulsa, 0, 7); c.fill(); c.lineWidth = Math.max(1.5, s * 0.025); c.strokeStyle = '#231a05'; c.stroke();
      c.fillStyle = '#231a05'; c.font = '900 ' + Math.round(br * 1.15) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(Math.min(99, r.aguardando)), bx, by + br * 0.05);
    }
    c.restore();
  });
}
function gancho() { const C = window.SALINHA_CENA; if (!C || !C.over || C._mural) return; C._mural = 1; const antes = C.over; C.over = function (c, m, ox, oy, s) { antes.apply(this, arguments); try { desenha(c, m, ox, oy, s); } catch (e) {} }; }
gancho(); setTimeout(gancho, 1700);

// ---------- o painel do mural ----------
TIPOS.cork = {
  nome: 'Mural de criativos', icone: '🖼️', acao: 'Abrir o mural', sub: 'Pendure a arte aqui. O dono aprova ou devolve com o ajuste.', largura: 640, raio: 2.1,
  novo: () => ({}),
  monta(corpo, m, sub) {
    const xy = /@([\d.]+),(\d+)/.exec(m && m.id ? m.id : '') || []; const sala = salaDo({ x: +xy[1] || 0, y: +xy[2] || 0 }) || 'Corredor';
    if (sub) sub.textContent = sala + ' · ' + (pode('mural_aprovar') ? 'você aprova ou devolve as artes daqui' : podePendurar() ? 'pendure a arte e acompanhe a aprovação' : 'acompanhe as artes desta sala');
    const topo = el('div', 'mu-topo'), area = el('div'), entrada = el('input'); entrada.type = 'file'; entrada.accept = 'image/png,image/jpeg,image/webp'; entrada.hidden = true;
    corpo.append(topo, area, entrada);
    let lista = [], filtro = pode('mural_aprovar') ? 'aguardando' : 'todos', vivo = true, aberto = null, grupoNovo = null;
    if (!online || !pid()) { area.append(el('div', 'mu-vazio', 'O mural funciona nos prédios criados online.')); return {}; }

    const ultimas = () => { const g = new Map(); lista.forEach((a) => { const q = g.get(a.grupo); if (!q || a.versao > q.versao) g.set(a.grupo, a); }); return [...g.values()].sort((a, b) => new Date(b.em) - new Date(a.em)); };
    const versoes = (grupo) => lista.filter((a) => a.grupo === grupo).sort((a, b) => a.versao - b.versao);
    async function carrega() {
      try { const r = await rpc('salinha_mural_lista', { p_id: pid(), p_sala: sala }); lista = Array.isArray(r) ? r : []; } catch (e) { lista = []; }
      try { await verLinks(ultimas().map((a) => a.caminho)); } catch (e) {}
      if (vivo) pinta();
    }
    function pinta() {
      if (aberto) { const a = lista.find((q) => q.id === aberto); if (a) return detalhe(a); aberto = null; }
      topo.textContent = ''; area.textContent = '';
      const ul = ultimas(), n = (s) => ul.filter((a) => a.status === s).length;
      [['aguardando', 'Esperando'], ['devolvido', 'Devolvidas'], ['aprovado', 'Aprovadas'], ['todos', 'Todas']].forEach(([k, rot]) => {
        const b = el('button', 'mu-filtro' + (filtro === k ? ' on' : ''), rot); b.type = 'button'; const q = k === 'todos' ? ul.length : n(k); if (q) b.append(el('em', null, String(q))); b.onclick = () => { filtro = k; pinta(); }; topo.append(b);
      });
      if (podePendurar()) { const pend = bt('📌 Pendurar arte', 'ouro', () => { grupoNovo = null; entrada.value = ''; entrada.click(); }); pend.style.marginLeft = 'auto'; topo.append(pend); }
      else { const av = el('span', 'mu-dica', '🔒 Só quem tem cargo que pendura artes (ex.: Designer) pendura aqui'); av.style.marginLeft = 'auto'; topo.append(av); }
      const vis = ul.filter((a) => filtro === 'todos' || a.status === filtro);
      if (!vis.length) { area.append(el('div', 'mu-vazio', !ul.length ? (podePendurar() ? 'O mural desta sala está vazio. Toque em "Pendurar arte" para mandar a primeira para aprovação.' : 'O mural desta sala está vazio.') : filtro === 'aguardando' ? 'Nenhuma arte esperando. Tudo em dia por aqui.' : 'Nada nesta lista.')); return; }
      const grade = el('div', 'mu-grade');
      vis.forEach((a, i) => {
        const card = el('button', 'mu-card'), im = el('div', 'im'), tx = el('div', 'tx'), stt = ST[a.status] || ST.aguardando, pill = el('span', 'mu-pill', stt[0]);
        card.type = 'button'; card.style.setProperty('--r', ((i * 53) % 7 - 3) * 0.6 + 'deg'); card.style.setProperty('--pino', stt[1]);
        const u = linkDe(a.caminho); if (u) im.style.backgroundImage = 'url("' + u + '")';
        pill.style.background = stt[1]; pill.style.color = stt[2];
        tx.append(el('b', null, a.titulo), el('small', null, 'v' + a.versao + ' · ' + a.autor + ' · ' + faz(a.em)), pill);
        card.append(im, tx); card.onclick = () => { aberto = a.id; pinta(); }; grade.append(card);
      });
      area.append(grade);
    }
    function detalhe(a) {
      topo.textContent = ''; area.textContent = '';
      const volta = bt('← Voltar ao mural', '', () => { aberto = null; pinta(); }); topo.append(volta);
      const det = el('div', 'mu-det'), palco = el('div', 'mu-palco'), img = el('img'), vs = versoes(a.grupo), stt = ST[a.status] || ST.aguardando;
      img.alt = a.titulo; img.src = linkDe(a.caminho); if (!img.src) verLinks([a.caminho]).then(() => { img.src = linkDe(a.caminho); }).catch(() => {});
      palco.append(img); let pino = a.status === 'devolvido' && a.pino ? a.pino : null, pinEl = null;
      const poePino = (pp) => { if (pinEl) pinEl.remove(); pinEl = null; if (!pp) return; pinEl = el('div', 'mu-pin'); pinEl.style.left = (pp.x * 100).toFixed(2) + '%'; pinEl.style.top = (pp.y * 100).toFixed(2) + '%'; palco.append(pinEl); };
      img.onload = () => poePino(pino);
      const podeDecidir = pode('mural_aprovar') && a.status === 'aguardando';
      if (podeDecidir) { palco.classList.add('marca'); palco.onclick = (e) => { const r = img.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (x < 0 || y < 0 || x > 1 || y > 1) return; pino = { x: +x.toFixed(4), y: +y.toFixed(4) }; poePino(pino); }; }
      det.append(el('div', 'mu-dica', a.titulo + ' · v' + a.versao + ' · por ' + a.autor + ' · ' + faz(a.em)), palco);
      if (vs.length > 1) { const vv = el('div', 'mu-vers'); vs.forEach((q) => { const b = el('button', q.id === a.id ? 'on' : '', 'v' + q.versao); b.type = 'button'; b.append(el('i', null, q.status === 'aprovado' ? '✓' : q.status === 'devolvido' ? '↩' : '…')); b.onclick = () => { aberto = q.id; verLinks([q.caminho]).catch(() => {}).then(() => pinta()); }; vv.append(b); }); det.append(vv); }
      const info = el('div', 'mu-info ' + a.status); info.append(el('b', null, stt[0]));
      if (a.decidido && a.status !== 'aguardando') info.append(' · ' + (a.revisor || 'dono') + ' · ' + faz(a.decidido));
      if (a.comentario) info.append(el('p', null, a.comentario)); if (a.status === 'devolvido' && a.pino) info.append(el('p', null, '📍 O alfinete na imagem mostra onde mexer.'));
      det.append(info);
      const ac = el('div', 'jg-acoes');
      if (podeDecidir) {
        const txt = el('textarea'); txt.placeholder = 'O que precisa ajustar? (para devolver). Dica: toque na imagem para pôr um alfinete no ponto exato.'; txt.maxLength = 600; det.append(txt);
        ac.append(bt('✓ Aprovar', 'ouro', () => decide(a, 'aprovado', txt.value, null)), bt('↩ Devolver para ajuste', 'verm', () => { if (!txt.value.trim() && !pino) { S.toast('Escreva o que precisa ajustar (ou toque na imagem para marcar o ponto).'); txt.focus(); return; } decide(a, 'devolvido', txt.value, pino); }));
      } else if (pode('mural_aprovar')) { ac.append(bt('Voltar para "esperando"', '', () => decide(a, 'aguardando', '', null))); if (dono()) ac.append(bt('Arquivar', 'verm', () => decide(a, 'arquivado', '', null))); }
      if (a.status === 'devolvido' && vs[vs.length - 1].id === a.id && podePendurar()) ac.append(bt('📌 Enviar nova versão', 'ouro', () => { grupoNovo = a; entrada.value = ''; entrada.click(); }));
      if (img.src || links[a.caminho]) { const ab = el('a', 'jg-bt', 'Abrir em tamanho real'); ab.href = linkDe(a.caminho); ab.target = '_blank'; ab.rel = 'noopener'; ab.style.textDecoration = 'none'; ac.append(ab); }
      det.append(ac); area.append(det);
    }
    async function decide(a, status, comentario, pino) {
      try {
        const r = await rpc('salinha_mural_decidir', { p_id: pid(), p_token: token(), p_mid: a.id, p_status: status, p_comentario: comentario || '', p_pino: pino, p_revisor: eu() ? eu().name : '' });
        if (!r || !r.ok) { S.toast(r && r.erro === 'dono' ? 'Só o dono ou quem tem cargo de aprovar artes pode fazer isso.' : 'Não consegui salvar agora.'); return; }
        S.send({ k: 'mural', t: 'decidiu', sala, titulo: a.titulo, autor: a.autor, status, v: a.versao });
        S.toast(status === 'aprovado' ? '✅ Aprovada. ' + a.autor + ' já foi avisado.' : status === 'devolvido' ? '↩️ Devolvida. ' + a.autor + ' recebe o comentário agora.' : 'Pronto.');
        if (status === 'arquivado') aberto = null; await carrega(); buscaResumo();
      } catch (e) { S.toast('Não consegui salvar agora.'); }
    }
    entrada.onchange = () => {
      const f = entrada.files && entrada.files[0]; if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { S.toast('Use uma imagem PNG, JPG ou WEBP.'); return; }
      if (f.size > 40 * 1024 * 1024) { S.toast('Imagem grande demais.'); return; }
      aberto = null; topo.textContent = ''; area.textContent = '';
      const caixa = el('div', 'mu-novo'), prev = el('div', 'prev'), mini = el('img'), nome = el('input'), barra = el('div', 'mu-barra'), fio = el('s'), sel = el('select');
      mini.src = URL.createObjectURL(f); mini.alt = ''; nome.type = 'text'; nome.maxLength = 60; nome.value = grupoNovo ? grupoNovo.titulo : f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').slice(0, 60);
      sel.append(new Option('Arte nova', '')); ultimas().forEach((q) => sel.append(new Option('Nova versão de "' + q.titulo + '" (v' + (q.versao + 1) + ')', String(q.grupo)))); if (grupoNovo) sel.value = String(grupoNovo.grupo);
      const lb = (t, i) => { const l = el('label', null, t); l.append(i); return l; };
      prev.append(mini, el('div', 'mu-dica', 'Vai para o mural do ' + sala + '.')); barra.append(fio); barra.hidden = true;
      const ac = el('div', 'jg-acoes'), ir = bt('📌 Pendurar no mural', 'ouro', async () => {
        if (ir.disabled) return; ir.disabled = true; barra.hidden = false; ir.textContent = 'Enviando…';
        try {
          const blob = await prepara(f), pedido = await fn({ acao: 'pedir', tipo: blob.type, tamanho: blob.size });
          await sobe(pedido.envio, blob, (k) => { fio.style.width = (k * 100).toFixed(0) + '%'; });
          const g = sel.value ? Number(sel.value) : null;
          const r = await rpc('salinha_mural_pendurar', { p_id: pid(), p_sala: sala, p_titulo: nome.value.trim(), p_caminho: pedido.caminho, p_autor: eu() ? eu().name : 'Alguém', p_grupo: g, p_token: token() || null });
          if (!r || !r.ok) throw new Error(r && r.erro === 'limite' ? 'Muitas artes hoje neste prédio.' : r && r.erro === 'cargo' ? 'Só quem tem cargo que pendura artes (ex.: Designer) pendura neste prédio. Peça o cargo ao dono.' : 'Não consegui pendurar agora.');
          S.send({ k: 'mural', t: 'novo', sala, titulo: nome.value.trim() || 'Arte', v: r.versao });
          S.toast('📌 Pendurada' + (r.versao > 1 ? ' (v' + r.versao + ')' : '') + '. O dono recebe o aviso agora.'); grupoNovo = null; filtro = 'todos'; await carrega(); buscaResumo();
        } catch (e) { S.toast(e.message || 'Não consegui enviar.'); ir.disabled = false; ir.textContent = '📌 Pendurar no mural'; barra.hidden = true; }
      });
      ac.append(bt('Cancelar', '', () => { grupoNovo = null; pinta(); }), ir);
      caixa.append(prev, lb('Nome da arte', nome), lb('É uma arte nova ou outra versão?', sel), barra, ac); area.append(caixa);
    };
    const ui = { recarrega: () => carrega(), fecha() { vivo = false; if (painel === ui) painel = null; } }; painel = ui;
    area.append(el('div', 'mu-vazio', 'Abrindo o mural…')); carrega();
    return ui;
  }
};

window.SALINHA_MURAL = { resumo: () => resumo, busca: buscaResumo, salaDo };
})();
