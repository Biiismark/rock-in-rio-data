// Conversa entre duas pessoas: amizade, mensagem privada e ligação privada; e o dono do prédio silencia alguém para todos.
// - Mensagem: o texto só vai para o servidor (nunca pelo canal do prédio); pelo canal vai apenas o aviso "tem mensagem para você".
// - Ligação privada: o som vai direto entre os dois aparelhos. Enquanto ela dura, a voz não liga com mais ninguém em volta.
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_CONVERSA) return; window.SALINHA_CONVERSA = 1;
const { $, el, store } = S, FOTOS = (CFG.supabaseUrl || '') + '/storage/v1/object/public/salinha-fotos/';
const fotoOk = (u) => typeof u === 'string' && u.length < 320 && (/^\/perfil-[a-z]{2,16}\.webp$/.test(u) || (!!CFG.supabaseUrl && u.indexOf(FOTOS) === 0 && !/["'<>\s\\()]/.test(u)));
const conta = () => window.SALINHA_CONTA || null, minha = () => (conta() && conta().uid) || '', eu = () => S.me && S.me(), jogando = () => { const g = $('#game'); return !!g && !g.hidden && !!eu(); };
const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i, cidDe = (p) => { const c = p && p.meta && p.meta.cid; return typeof c === 'string' && UUID.test(c) ? c : ''; };
const pid = () => { try { const v = window.SALINHA_PLANO && window.SALINHA_PLANO.pid && window.SALINHA_PLANO.pid(); if (v) return v; } catch (e) {} return new URLSearchParams(location.search).get('p'); };
const token = () => { const d = store.get('donos', {}) || {}; return d[pid()] || null; };
async function rpc(nome, args) {
  if (!CFG.supabaseUrl) return null; let t = null; try { t = conta() && (await conta().token()); } catch (e) {}
  try { const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + nome, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (t || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify(args || {}) }); return r.ok ? await r.json() : null; } catch (e) { return null; }
}
const svg = (d) => "<svg viewBox='0 0 24 24' aria-hidden='true'>" + d + '</svg>';
const I = {
  msg: svg("<path d='M4 5h16v11H9l-5 4z'/><path d='M8 9h8M8 12h5'/>"), tel: svg("<path d='M6 4h3l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z'/>"),
  chama: svg("<path d='M4 10v4l10 4V6z'/><path d='M7 15v4h3v-3M18 9a4 4 0 0 1 0 6'/>"), mais: svg("<circle cx='9' cy='8' r='3.500'/><path d='M3 20c0-4 2.500-6 6-6 1.500 0 2.800.4 3.800 1.100M18 13v7M14.500 16.500h7'/>"), ok: svg("<circle cx='9' cy='8' r='3.500'/><path d='M3 20c0-4 2.500-6 6-6 1.500 0 2.800.4 3.800 1.100M14 17l2.500 2.500L21 15'/>"),
  som: svg("<path d='M4 9v6h4l5 4V5L8 9z'/><path d='M16.500 8.500a5 5 0 0 1 0 7'/>"), mic: svg("<path d='M9 9V6a3 3 0 0 1 6 0v5M15 14a3 3 0 0 1-6-1.500M5 11a7 7 0 0 0 11 5.700M19 11a7 7 0 0 1-.4 2.300M12 18v3M4 3l16 18'/>"), cad: svg("<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>")
};
const css = el('style'); css.textContent = `
.cv-abas{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:10px 12px 0;padding:4px;border-radius:12px;background:#11141e}.cv-abas button{position:relative;min-height:38px;border:0;border-radius:9px;background:transparent;color:#aab0c8;font:800 14px Nunito,system-ui,sans-serif;cursor:pointer}.cv-abas button.on{background:#30364f;color:#fff}.cv-abas s{display:inline-grid;place-items:center;min-width:18px;height:18px;margin-left:5px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#e5484d;color:#fff;font-size:11.5px;text-decoration:none}
@media (pointer:coarse){.cv-abas{margin-right:50px}}
#people.cv-fora .gt-topo,#people.cv-fora #plist{display:none}#cvPn{display:none;flex:1;min-height:0;flex-direction:column;font-family:Nunito,system-ui,sans-serif}#people.cv-fora #cvPn{display:flex}#people.cv-fora{height:min(560px,calc(100dvh - 120px))}
.cv-l{flex:1;min-height:0;overflow-y:auto;padding:8px 10px 12px}.cv-l h4{margin:12px 4px 4px;color:#aab0c8;font-size:13px;font-weight:800}.cv-l>p{margin:16px 8px;color:#c3c8da;font-size:14px;font-weight:700;line-height:1.45}
.cv-i{display:flex;align-items:center;gap:11px;width:100%;box-sizing:border-box;padding:8px 6px;border:0;border-radius:12px;background:transparent;color:#f3f1ea;text-align:left;font:inherit}.cv-i[role=button]{cursor:pointer}.cv-i[role=button]:hover{background:rgba(255,255,255,.06)}.cv-f{position:relative;flex:none;width:40px;height:40px;border-radius:50%;background:#3a4164 center/cover;display:grid;place-items:center;font-weight:900;font-size:16px;color:#fff}.cv-f i{position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border:2px solid #1b1f2e;border-radius:50%;background:#5fd39c}
.cv-i>div:nth-child(2){flex:1;min-width:0}.cv-i b{display:block;font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-i small{display:block;color:#aab0c8;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-i.nova small{color:#fff}.cv-n{flex:none;min-width:21px;height:21px;display:grid;place-items:center;border-radius:11px;background:#e5484d;font-size:12px;font-weight:900}
.cv-b{flex:none;min-height:36px;padding:0 12px;border:0;border-radius:10px;background:#2b3048;color:#f3f1ea;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer}.cv-b:hover{background:#3a4164}.cv-b.s{background:#f2b84b;color:#231a05}
.cv-topo{display:flex;align-items:center;gap:9px;padding:10px 12px;border-bottom:1px solid rgba(255,255,255,.09)}.cv-topo b{flex:1;min-width:0;font-size:16px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-topo .cv-b,.cv-b.ic{padding:0 10px}.cv-topo .cv-b svg,.cv-b.ic svg{display:block;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cv-m{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:12px}.cv-m>p{margin:auto;max-width:250px;text-align:center;color:#c3c8da;font-size:14px;font-weight:700;line-height:1.45}.cv-m div{max-width:82%;padding:8px 12px;border-radius:14px 14px 14px 4px;background:#2b3048;font-size:15px;font-weight:600;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}.cv-m div.eu{align-self:flex-end;border-radius:14px 14px 4px 14px;background:#f2b84b;color:#231a05}.cv-m div small{display:block;margin-top:2px;font-size:11.5px;font-weight:700;opacity:.75}.cv-m div small button{border:0;padding:0 0 0 8px;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}.cv-m h5{align-self:center;margin:8px 0 2px;color:#aab0c8;font-size:12.5px;font-weight:800}
.cv-e{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,.09)}.cv-e textarea{flex:1;min-width:0;height:44px;max-height:110px;box-sizing:border-box;resize:none;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:inherit;font:700 16px/1.3 Nunito,system-ui,sans-serif;outline:0}.cv-e textarea:focus{border-color:#f2b84b}.cv-e .cv-b{min-height:44px}
#cvAviso,#cvLig{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:29;display:flex;align-items:center;gap:11px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:11px 12px 11px 14px;border-radius:16px;background:#171a27;border:2px solid #8b7cf6;box-shadow:0 18px 40px rgba(0,0,0,.55);color:#f3f1ea;font:800 14.5px/1.3 Nunito,system-ui,sans-serif}#cvAviso{border-color:#f2b84b;top:84px}#cvAviso>div,#cvLig>div{min-width:0}#cvAviso b,#cvLig b{display:block;font-size:15.5px;font-weight:900}#cvAviso span,#cvLig span{display:block;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#c3c8da;font-size:13.5px}
#cvLig>svg{flex:none;width:24px;height:24px;fill:none;stroke:#b3a8ff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#cvLig .cv-b.verde{background:#2f8f68;color:#fff}#cvLig .cv-b.verm{background:#d13f45;color:#fff}#cvLig.toca{animation:cvToca 1.2s ease-in-out infinite}@keyframes cvToca{50%{box-shadow:0 0 0 8px rgba(139,124,246,.25),0 18px 40px rgba(0,0,0,.55)}}@media (prefers-reduced-motion:reduce){#cvLig.toca{animation:none}}
#cvMudo{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);z-index:12;padding:10px 15px;border-radius:12px;background:#5c1a20;border:1.5px solid #e5484d;color:#fff;font:800 14px/1.3 Nunito,system-ui,sans-serif;text-align:center;width:max-content;max-width:calc(100vw - 40px);box-sizing:border-box}
#bPpl .cv-n{position:absolute;left:4px;top:-5px;min-width:19px;height:19px;color:#fff;font-size:11px}
.cv-vol{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);font-family:Nunito,system-ui,sans-serif}.cv-vol b{display:flex;justify-content:space-between;font-size:14px;font-weight:800}.cv-vol small{display:block;margin:1px 0 8px;color:#aab0c8;font-size:12.5px;font-weight:700}.cv-vol div{display:flex;align-items:center;gap:10px}.cv-vol input{flex:1;min-width:0;accent-color:#f2b84b}
@media (max-width:480px){#cvLig,#cvAviso{width:calc(100vw - 24px)}#cvLig>div,#cvAviso>div{flex:1}}`; document.head.append(css);
const bt = (t, c, f) => { const b = el('button', 'cv-b' + (c ? ' ' + c : ''), t); b.type = 'button'; b.onclick = (e) => { e.stopPropagation(); f(b); }; return b; };
const redondo = (nome, foto, on) => { const f = el('div', 'cv-f'); if (fotoOk(foto)) f.style.backgroundImage = 'url("' + foto + '")'; else f.append((nome || '?').trim().charAt(0).toUpperCase()); if (on) f.append(el('i')); return f; };
const cru = (t) => { const s = el('span', null, t); s.setAttribute('translate', 'no'); return s; };      // nome e texto das pessoas não passam pela tradução
const nm = (t) => { const b = el('b', null, t); b.setAttribute('translate', 'no'); return b; };
const som = (n) => { try { const J = window.SALINHA_JOGOS; if (J && J.efeito) J.efeito(n || 'porta'); } catch (e) {} };
const semConta = () => S.toast('Entre com a sua conta para usar amizade e mensagem privada.', 5000);
const ERRO = { longe: 'Vocês precisam estar no mesmo prédio ou ser amigos.', fechado: 'Não dá para falar com essa pessoa.', limite: 'Muitos envios seguidos. Espere um pouco e tente de novo.', conta: 'Entre com a sua conta para fazer isso.' };
const falhou = (r) => S.toast((r && ERRO[r.erro]) || 'Não consegui agora. Tente de novo.', 4500);

// ---------- dados ----------
const vazio = () => ({ amigos: [], pedidos: [], enviados: [], bloqueados: [], conversas: [] });
let D = vazio(), aba = 0, com = null, carregou = false, avisada = store.get('msgVista', 0) || 0;
const ehAmigo = (c) => D.amigos.some((a) => a.conta === c), aqui = (c) => [...S.peers.values()].find((p) => p.known && cidDe(p) === c);
const novas = () => D.conversas.reduce((n, c) => n + (+c.novas || 0), 0);
async function busca() {
  if (!minha() || !jogando()) return; const r = await rpc('salinha_conversas', { p_nome: (S.ghost && S.ghost()) ? null : eu().name }); if (!r || !r.ok) return; const antes = new Set(D.pedidos.map((p) => p.conta)); D = Object.assign(vazio(), r);
  const c = D.conversas.find((q) => q.novas > 0 && !(aberto() && com && com.conta === q.conta)), t = c ? Date.parse(c.em) || 0 : 0; if (c && t > avisada) { avisada = t; store.set('msgVista', t); if (!(S.foco && S.foco.on())) aviso(c.nome, cru(c.texto), 'Ler', () => abreCom(c)); }
  const pd = D.pedidos.find((p) => !antes.has(p.conta)); if (pd && !(S.foco && S.foco.on())) aviso(pd.nome, 'quer ser seu amigo na Salinha', 'Ver', () => abrePainel(2));
  carregou = true; pinta();
}
let tmBusca = 0; const jaBusca = () => { clearTimeout(tmBusca); tmBusca = setTimeout(busca, 250); };
const avisaOutro = (c, t) => { const p = aqui(c); if (p) S.send({ k: 'pm', to: p.id, t }); };
function aviso(tit, tx, bto, f) { const v = $('#cvAviso'); if (v) v.remove(); const a = el('div'), d = el('div'); a.id = 'cvAviso'; a.setAttribute('role', 'status'); const sp = el('span'); sp.append(tx); d.append(nm(tit), sp); a.append(d, bt(bto, 's', () => { a.remove(); f(); }), bt('Depois', '', () => a.remove())); $('#game').append(a); som('peca'); setTimeout(() => a.remove(), 12000); }
async function amizade(c, acao, ok) { if (!minha()) return semConta(); const r = await rpc('salinha_amizade', { p_conta: c, p_acao: acao }); if (!r || !r.ok) { falhou(r); return null; } S.toast(r.amigos ? 'Agora vocês são amigos.' : ok, 3500); avisaOutro(c, 'a'); await busca(); return r; }

// ---------- painel (dentro de Pessoas) ----------
const aberto = () => { const p = $('#people'); return !!p && !p.hidden && aba > 0; };
function monta() {
  const p = $('#people'); if (!p || $('#cvPn')) return; const t = el('div', 'cv-abas'), n = el('div'); n.id = 'cvPn'; ['No prédio', 'Conversas', 'Amigos'].forEach((x, i) => { const b = el('button', null, x); b.type = 'button'; b.onclick = () => { com = null; vai(i); }; t.append(b); }); p.prepend(t); p.append(n);
  new MutationObserver(() => { if (p.hidden) { com = null; vai(0); } }).observe(p, { attributes: true, attributeFilter: ['hidden'] }); marca();
}
function vai(i) { aba = i; const p = $('#people'); if (!p) return; p.classList.toggle('cv-fora', i > 0); marca(); if (i) { pinta(true); busca(); } }
function abrePainel(i) { monta(); const p = $('#people'); if (p.hidden) $('#bPpl').click(); vai(i); }
function abreCom(o) { com = { conta: o.conta, nome: o.nome, foto: o.foto, lista: null }; abrePainel(1); le(); }
function marca() {
  const n = novas(), q = D.pedidos.length; document.querySelectorAll('.cv-abas button').forEach((b, i) => { b.classList.toggle('on', i === aba); b.setAttribute('aria-pressed', i === aba ? 'true' : 'false'); const s = b.querySelector('s'); if (s) s.remove(); const v = i === 1 ? n : i === 2 ? q : 0; if (v) b.append(el('s', null, v > 99 ? '99+' : v)); });
  const b = $('#bPpl'); if (!b) return; let s = b.querySelector('.cv-n'); const v = n + q; if (!v) { if (s) s.remove(); return; } if (!s) { s = el('i', 'cv-n'); s.style.fontStyle = 'normal'; b.style.position = 'relative'; b.append(s); } s.textContent = v > 99 ? '99+' : v; s.title = 'Novidades nas suas conversas';
}
const item = (o, sub, nova, f) => { const r = el('div', 'cv-i' + (nova ? ' nova' : '')), d = el('div'), sm = el('small'); sm.append(...[].concat(sub)); d.append(nm(o.nome), sm); r.append(redondo(o.nome, o.foto, o.on), d); if (f) { r.tabIndex = 0; r.setAttribute('role', 'button'); r.onclick = f; r.onkeydown = (e) => { if (e.target === r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); f(); } }; } return r; };
const quando = (t) => { const d = new Date(t), h = new Date(); return d.toDateString() === h.toDateString() ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
function pinta(forca) {
  marca(); if (!aberto()) return; const n = $('#cvPn'); if (com) { if (forca) conversa(); return; } n.textContent = ''; const L = el('div', 'cv-l'); n.append(L);
  if (!minha()) { L.append(el('p', null, 'Com uma conta você tem amigos e troca mensagens privadas, mesmo quando a pessoa sai do prédio.')); const a = bt('Entrar ou criar conta', 's', () => { location.href = '/conta?voltar=' + encodeURIComponent(location.pathname + location.search); }); a.style.margin = '0 8px'; L.append(a); return; }
  if (!carregou) { L.append(el('p', null, 'Carregando…')); return; }
  if (aba === 1) { D.conversas.forEach((c) => { const r = item(Object.assign({ on: ehAmigo(c.conta) && D.amigos.find((a) => a.conta === c.conta).on }, c), (c.minha ? ['Você:', ' ', cru(c.texto)] : cru(c.texto)), c.novas > 0, () => abreCom(c)); r.append(c.novas > 0 ? el('span', 'cv-n', c.novas) : el('small', null, quando(c.em))); L.append(r); }); if (!D.conversas.length) L.append(el('p', null, 'Nenhuma conversa ainda. Toque em alguém no mapa e escolha Mensagem para começar.')); return; }
  if (D.pedidos.length) { L.append(el('h4', null, 'Pedidos de amizade')); D.pedidos.forEach((p) => { const r = item(p, 'quer ser seu amigo'); r.append(bt('Aceitar', 's', () => amizade(p.conta, 'aceitar', 'Agora vocês são amigos.')), bt('Não', '', () => amizade(p.conta, 'recusar', 'Pedido recusado.'))); L.append(r); }); }
  if (D.amigos.length) L.append(el('h4', null, 'Seus amigos')); D.amigos.sort((a, b) => b.on - a.on || a.nome.localeCompare(b.nome)).forEach((a) => { const p = aqui(a.conta), r = item(a, p ? 'Neste prédio' : a.on ? 'Na Salinha, em outro prédio' : 'Fora da Salinha', false, () => abreCom(a)); if (p) { const l = bt('', '', () => liga(p)); l.innerHTML = I.tel; l.classList.add('ic'); l.title = 'Ligação privada'; l.setAttribute('aria-label', 'Ligação privada com ' + a.nome); r.append(l); } L.append(r); });
  if (!D.amigos.length && !D.pedidos.length) L.append(el('p', null, 'Você ainda não tem amigos aqui. Toque em alguém no mapa e escolha Adicionar amigo.'));
  if (D.bloqueados.length) { L.append(el('h4', null, 'Bloqueados')); D.bloqueados.forEach((a) => { const r = item(a, 'Não fala com você nem te chama'); r.append(bt('Desbloquear', '', () => amizade(a.conta, 'desbloquear', 'Desbloqueado.'))); L.append(r); }); }
}
let rasc = {};
function conversa() {
  const n = $('#cvPn'), c = com; n.textContent = ''; const t = el('div', 'cv-topo'), m = el('div', 'cv-m'), e = el('div', 'cv-e'), i = el('textarea'), p = aqui(c.conta), v = bt('', '', () => { com = null; pinta(true); }); v.innerHTML = svg("<path d='M15 5l-7 7 7 7'/>"); v.setAttribute('aria-label', 'Voltar'); t.append(v, nm(c.nome));
  if (p) { const l = bt('', '', () => liga(p)); l.innerHTML = I.tel; l.title = 'Ligação privada'; l.setAttribute('aria-label', 'Ligação privada com ' + c.nome); t.append(l); }
  const bl = D.bloqueados.some((b) => b.conta === c.conta); t.append(bt(bl ? 'Desbloquear' : 'Bloquear', '', async (b) => { if (!bl && !b.dataset.sim) { b.dataset.sim = 1; b.textContent = 'Bloquear mesmo?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sim; b.textContent = 'Bloquear'; } }, 4000); return; } await amizade(c.conta, bl ? 'desbloquear' : 'bloquear', bl ? 'Desbloqueado.' : c.nome + ' não fala mais com você.'); if (com === c) conversa(); }));
  i.maxLength = 1000; i.placeholder = 'Mensagem para ' + c.nome; i.setAttribute('aria-label', i.placeholder); i.value = rasc[c.conta] || ''; i.oninput = () => { rasc[c.conta] = i.value; i.style.height = '44px'; i.style.height = Math.min(110, i.scrollHeight + 2) + 'px'; };
  const manda = async () => {
    const x = i.value.trim(); if (!x || i.dataset.vai) return; i.dataset.vai = 1; const r = await rpc('salinha_mensagem_enviar', { p_para: c.conta, p_texto: x }); delete i.dataset.vai; if (!r || !r.ok) return falhou(r);
    if (i.value.trim() === x) { i.value = ''; i.style.height = '44px'; delete rasc[c.conta]; } (c.lista = c.lista || []).push({ id: r.id, minha: true, texto: x, em: new Date().toISOString() }); if (com === c) balões(m, c); avisaOutro(c.conta, 'm'); jaBusca(); i.focus();
  };
  i.addEventListener('keydown', (k) => { k.stopPropagation(); if (k.key === 'Enter' && !k.shiftKey && !k.isComposing) { k.preventDefault(); manda(); } else if (k.key === 'Escape') { com = null; pinta(true); } }); i.addEventListener('keyup', (k) => k.stopPropagation());
  const ev = bt('', 's ic', manda); ev.innerHTML = svg("<path d='M21 3 3 10.5l7 3 3 7z'/><path d='M21 3 10 13.5'/>"); ev.title = 'Enviar'; ev.setAttribute('aria-label', 'Enviar'); e.append(i, ev); n.append(t, m, e); balões(m, c); if (!matchMedia('(pointer:coarse)').matches) i.focus();
}
function balões(m, c) {
  m.textContent = ''; if (!c.lista) { m.append(el('p', null, 'Carregando…')); return; } if (!c.lista.length) m.append(el('p', null, 'Só você e ' + c.nome + ' veem esta conversa.')); let dia = '';
  if (c.lista.length >= 60 && !c.fim) { const b = bt('Ver mais antigas', '', () => le(c.lista[0].id)); b.style.alignSelf = 'center'; m.append(b); }
  c.lista.forEach((q) => { const d = new Date(q.em), k = d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); if (k !== dia) { dia = k; m.append(el('h5', null, d.toDateString() === new Date().toDateString() ? 'Hoje' : k)); } const b = el('div', q.minha ? 'eu' : null), h = el('small', null, d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + (q.minha && q.lida ? ', lida' : '')); if (q.minha && q.id) { const a = el('button', null, 'Apagar'); a.type = 'button'; a.onclick = async () => { const r = await rpc('salinha_mensagem_apagar', { p_id: q.id }); if (!r || !r.ok) return falhou(r); c.lista = c.lista.filter((z) => z !== q); balões(m, c); avisaOutro(c.conta, 'm'); jaBusca(); }; h.append(a); } b.append(cru(q.texto), h); m.append(b); }); m.scrollTop = m.scrollHeight;
}
async function le(antes) { const c = com; if (!c) return; const r = await rpc('salinha_mensagens', { p_com: c.conta, p_antes: antes || null }); if (com !== c) return; if (!r || !r.ok) { if (!c.lista) falhou(r); return; } if (antes) { c.lista = r.lista.concat(c.lista); c.fim = r.lista.length < 60; } else c.lista = r.lista; if (r.nome && r.nome !== 'Alguém') c.nome = r.nome; const m = $('#cvPn .cv-m'); if (m) balões(m, c); if (antes && m) m.scrollTop = 0; const q = D.conversas.find((z) => z.conta === c.conta); if (q) q.novas = 0; marca(); }

// ---------- ligação privada ----------
let lig = null, toque = 0;      // { fase: 'chamando' | 'tocando' | 'ativa', id, nome, t }
S.privada = (p) => (lig && lig.fase === 'ativa' ? p.id === lig.id : p && p.meta && p.meta.priv ? false : null);
S.emPrivado = () => !!lig && lig.fase === 'ativa';
const manda = (id, t) => S.send({ k: 'lpr', to: id, t });
function barra() {
  let b = $('#cvLig'); if (!lig) { if (b) b.remove(); return; } if (!b || b.dataset.f !== lig.fase) {
    if (b) b.remove(); b = el('div'); b.id = 'cvLig'; b.dataset.f = lig.fase; b.setAttribute('role', lig.fase === 'tocando' ? 'alertdialog' : 'status'); b.innerHTML = I.cad; const d = el('div'); d.append(el('b', null, lig.fase === 'tocando' ? lig.nome + ' está ligando para você' : lig.fase === 'chamando' ? 'Ligando para ' + lig.nome : 'Ligação privada com ' + lig.nome), el('span')); b.append(d);
    if (lig.fase === 'tocando') { b.classList.add('toca'); b.append(bt('Atender', 'verde', atende), bt('Recusar', 'verm', () => { manda(lig.id, 'nao'); acaba(); })); } else b.append(bt(lig.fase === 'ativa' ? 'Encerrar' : 'Cancelar', 'verm', () => { manda(lig.id, 'fim'); acaba(); })); $('#game').append(b);
  }
  const tl = document.querySelector('#tiles .tile'), g = $('#game').getBoundingClientRect(), tb = tl && !tl.hidden ? tl.getBoundingClientRect() : null, top = Math.round(Math.min(tb && tb.height && tb.height < 220 ? tb.bottom - g.top + 12 : 76, g.height - 180)) + 'px'; if (b.style.top !== top) b.style.top = top;      // embaixo dos quadradinhos, sem tapar ninguém
  const s = Math.floor((Date.now() - lig.t) / 1000), t = lig.fase === 'ativa' ? 'Só vocês dois se ouvem, ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : lig.fase === 'tocando' ? 'Só vocês dois vão se ouvir' : 'Chamando…', q = b.querySelector('span'); if (q.textContent !== t) q.textContent = t;
}
function acaba(txt) { const era = lig && lig.fase === 'ativa'; lig = null; clearInterval(toque); barra(); if (era) { delete S.meta.priv; S.retrack(); if (S.pintaStatus) S.pintaStatus(); } if (txt) S.toast(txt, 4500); }
function comeca() {
  clearInterval(toque); lig.fase = 'ativa'; lig.t = Date.now(); S.meta.priv = 1; S.retrack(); barra(); if (S.pintaStatus) S.pintaStatus();
  const j = performance.now() - 1000; S.peers.forEach((p) => { if (p.id !== lig.id && p.pc) p.farSince = j; });      // corta a voz com quem está em volta na hora
}
const impede = () => (S.ghost && S.ghost() ? 'Saia do modo invisível para ligar.' : S.gravando && S.gravando() ? 'Pare a gravação antes de entrar numa ligação privada.' : '');
function liga(p) {
  if (!p || p.bot || !eu()) return; const n = impede(); if (n) return S.toast(n, 4500); if (lig) return S.toast('Você já está numa ligação.', 3500); if (p.meta && p.meta.priv) return S.toast(p.name + ' já está em outra ligação.', 4000);
  if (S.closePops) S.closePops(); lig = { fase: 'chamando', id: p.id, nome: p.name, t: Date.now() }; manda(p.id, 'liga'); barra();
}
function atende() { const n = impede(); if (n) return S.toast(n, 4500); if (!lig || !S.peers.has(lig.id)) return acaba('A pessoa saiu do prédio.'); manda(lig.id, 'sim'); comeca(); }
S.ligaPrivada = liga;
const ultLig = {};
function recebe(d, p) {
  if (d.t === 'liga') {
    const t = Date.now(); if (lig && lig.fase === 'chamando' && lig.id === p.id) { manda(p.id, 'sim'); comeca(); return; } if (S.ghost && S.ghost()) return;
    if (lig) { manda(p.id, 'ocupado'); return; } if (t - (ultLig[p.id] || 0) < 8000 || D.bloqueados.some((b) => b.conta === cidDe(p))) { manda(p.id, 'nao'); return; } if (S.foco && S.foco.on() && !S.foco.livre(p.id)) { manda(p.id, 'foco'); return; }
    ultLig[p.id] = t; lig = { fase: 'tocando', id: p.id, nome: p.name, t }; barra(); som(); clearInterval(toque); toque = setInterval(() => som(), 2500); return;
  }
  if (!lig || lig.id !== p.id) return;
  if (d.t === 'sim' && lig.fase === 'chamando') comeca();
  else if (d.t === 'sim' && lig.fase !== 'ativa') return;
  else if (d.t === 'fim') acaba(lig.fase === 'tocando' ? p.name + ' desistiu da ligação.' : 'Ligação encerrada.');
  else if (lig.fase === 'chamando' && /^(nao|ocupado|foco)$/.test(d.t)) acaba(d.t === 'nao' ? p.name + ' não pode atender agora.' : d.t === 'ocupado' ? p.name + ' está em outra ligação.' : p.name + ' pediu para ninguém chamar agora.');
}

// ---------- silenciar para todos ----------
const sess = (id) => String(id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64); let mudos = new Set(), clicouMic = 0;
S.mudoTodos = (p) => !!p && mudos.has(sess(p.id));
const possoMudo = () => (S.dono && S.dono()) || (window.SALINHA_MODERACAO && window.SALINHA_MODERACAO.souAdm && window.SALINHA_MODERACAO.souAdm());
async function buscaMudos() { if (!jogando() || !pid() || !S.online) return; const r = await rpc('salinha_silenciados', { p_id: pid() }); if (Array.isArray(r)) { mudos = new Set(r.map(String)); aplicaMudos(); } }
const qdMudo = new Set(), jaMudos = (ms) => { const q = Date.now() + (ms || 300); for (const x of qdMudo) if (Math.abs(x - q) < 700) return; qdMudo.add(q); setTimeout(() => { qdMudo.delete(q); buscaMudos(); }, ms || 300); };      // cada aviso tem a sua hora: gente entrando não adia a conferência de ninguém
function aplicaMudos() {
  if (!jogando()) return; S.peers.forEach((p) => { const a = p.tile && p.tile.a, st = a && a.srcObject; if (st && st.getAudioTracks) { const on = !S.mudoTodos(p); st.getAudioTracks().forEach((t) => { if (t.enabled !== on) t.enabled = on; }); } if (p.tile && p.tile.t) p.tile.t.classList.toggle('cv-mudo', S.mudoTodos(p)); });
  const eum = S.mudoTodos(eu()), b = $('#bMic'); let f = $('#cvMudo'); if (eum && b && !b.classList.contains('off')) { b.click(); if (Date.now() - clicouMic > 5000) { clicouMic = Date.now(); som('peca'); } } if (eum && !f) { f = el('div', null, 'O dono do prédio desligou o seu microfone para todos. Você ainda ouve e usa o chat.'); f.id = 'cvMudo'; f.setAttribute('role', 'status'); $('#game').append(f); } else if (!eum && f) { f.remove(); S.toast('Seu microfone foi liberado. Ligue quando quiser falar.', 5000); }
}
async function silencia(p) {
  const on = !S.mudoTodos(p), r = await rpc('salinha_silenciar', { p_id: pid(), p_token: token(), p_sess: sess(p.id), p_on: on }); if (!r || !r.ok) return S.toast(r && r.erro === 'protegido' ? 'Não dá para silenciar o dono nem a equipe da Salinha.' : r && r.erro === 'pessoa' ? 'Essa pessoa acabou de entrar. Tente de novo em alguns segundos.' : 'Não consegui agora. Tente de novo.', 4500);
  if (on) mudos.add(sess(p.id)); else mudos.delete(sess(p.id)); aplicaMudos(); S.send({ k: 'mudo' }); S.toast(on ? 'Ninguém mais ouve ' + p.name + ', até você liberar.' : p.name + ' já pode falar de novo.', 4500);
}

// ---------- botões no cartão ----------
S.acoesDe = (p, g, pop) => {
  if (!p || p.bot || !p.known) return; const c = cidDe(p), fora = () => pop.remove(); const b = (ic, t, f, cl) => { const q = el('button', cl || ''); q.type = 'button'; q.innerHTML = ic; q.append(el('span', null, t)); q.onclick = () => f(q); g.append(q); return q; };
  b(I.msg, 'Mensagem', () => { if (!minha()) return semConta(); if (!c) return S.toast(p.name + ' entrou sem conta. Dá para ligar ou usar o chat do prédio.', 5000); fora(); abreCom({ conta: c, nome: p.name, foto: p.meta.foto }); });
  b(I.tel, 'Ligação privada', () => { fora(); liga(p); }); if (S.chama) b(I.chama, 'Chamar até mim', () => { fora(); S.chama(p); });
  if (S.puxa && S.ehAdm && S.ehAdm(eu())) b(I.chama, 'Trazer até mim (ADM)', () => { fora(); S.puxa(p); }, 'feito');
  const am = c && ehAmigo(c), pd = c && D.pedidos.some((q) => q.conta === c), ev = c && D.enviados.includes(c), ba = b(am ? I.ok : I.mais, am ? 'Amigos' : pd ? 'Aceitar amizade' : ev ? 'Pedido enviado' : 'Adicionar amigo', async (q) => {
    if (!minha()) return semConta(); if (!c) return S.toast(p.name + ' entrou sem conta, então não dá para adicionar ainda.', 5000);
    if (am) { if (!q.dataset.sim) { q.dataset.sim = 1; q.lastChild.textContent = 'Desfazer amizade?'; return; } if (await amizade(c, 'remover', 'Amizade desfeita.')) fora(); return; } if (await amizade(c, pd ? 'aceitar' : 'pedir', pd ? 'Agora vocês são amigos.' : 'Pedido de amizade enviado para ' + p.name + '.')) fora(); }, am ? 'feito' : ''); ba.disabled = !!ev && !am;
  if (S.som) { const k0 = S.som.le(p), q = b(I.som, k0.m ? 'Voltar a ouvir' : 'Volume para mim', () => { let v = pop.querySelector('.cv-vol'); if (v) { v.remove(); return; } const n = () => S.som.le(p), o = el('output'), r = el('input'), l = el('div'), m = bt('', '', () => { const k = n(); k.m = !k.m; S.som.muda(p, k); pt(); }), tt = el('b', null, 'Volume de ' + p.name); v = el('div', 'cv-vol'); const pt = () => { const k = n(); o.textContent = k.m ? 'mudo' : Math.round(k.g * 100) + '%'; m.textContent = k.m ? 'Voltar a ouvir' : 'Não ouvir'; r.disabled = k.m; q.lastChild.textContent = k.m ? 'Voltar a ouvir' : 'Volume para mim'; }; r.type = 'range'; r.min = 0; r.max = 200; r.step = 5; r.value = Math.round(k0.g * 100); r.setAttribute('aria-label', 'Volume de ' + p.name); r.oninput = () => { const k = n(); k.g = +r.value / 100; S.som.muda(p, k); pt(); }; tt.append(o); if (!S.som.iphone) l.append(r); l.append(m); v.append(tt, el('small', null, 'Só muda o que você ouve.'), l); g.after(v); pt(); }); }
  if (possoMudo()) { const on = S.mudoTodos(p); b(I.mic, on ? 'Liberar o microfone' : 'Silenciar para todos', async () => { fora(); silencia(p); }, on ? 'feito' : 'verm'); }
};

const ult = {};
S.on('msg', (d, p) => {
  if (!d || !p || !eu()) return;
  if (d.k === 'mudo') { jaMudos(400 + Math.random() * 600); return; } if (d.to !== eu().id) return;
  if (d.k === 'lpr') recebe(d, p); else if (d.k === 'pm') { if (Date.now() - (ult[p.id] || 0) < 400) return jaBusca(); ult[p.id] = Date.now(); jaBusca(); if (com && com.conta === cidDe(p) && aberto()) le(); }
});
S.on('enter', () => { D = vazio(); carregou = false; com = null; acaba(); setTimeout(monta, 500); setTimeout(busca, 4000); jaMudos(1500); jaMudos(4500); });
let nP = 0, nG = 0; setInterval(() => {
  if (!jogando()) return; aplicaMudos(); if (S.peers.size !== nG) { if (S.peers.size > nG) { jaMudos(1500 + Math.random() * 800); jaMudos(3500 + Math.random() * 800); jaMudos(6500 + Math.random() * 1500); } nG = S.peers.size; }
  if (lig) { if (!S.peers.has(lig.id)) acaba(lig.nome + ' saiu do prédio.'); else if (lig.fase !== 'ativa' && Date.now() - lig.t > 30000) { if (lig.fase === 'chamando') manda(lig.id, 'fim'); acaba(lig.fase === 'chamando' ? lig.nome + ' não atendeu.' : lig.nome + ' ligou e você não atendeu.'); } else barra(); }
  if (++nP % 45 === 0 && !document.hidden) { busca(); buscaMudos(); if (com && aberto()) le(); }
}, 1000);
addEventListener('pagehide', () => { if (lig) try { manda(lig.id, 'fim'); } catch (e) {} });
})();
