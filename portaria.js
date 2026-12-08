// Portaria: quem abre o link do prédio pede para entrar e o dono aceita, como numa chamada de vídeo.
// Quem já foi aceito guarda um passe neste navegador e entra direto nas próximas vezes. O dono liga, desliga e
// remove passes pelo botão de sino no canto direito.
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_PORTARIA) return;
const { $, el, store } = S;
const pid = () => new URLSearchParams(location.search).get('p') || '';
const token = () => (store.get('donos', {}) || {})[pid()] || '';
const servidor = () => !!(CFG.supabaseUrl && CFG.supabaseKey);
const rpc = async (fn, args) => { const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify(args) }); if (!r.ok) throw new Error('rpc ' + r.status); return r.json(); };

const css = el('style');
css.textContent = `
#ptEspera{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:18px;background:rgba(8,9,14,.82);backdrop-filter:blur(6px);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
#ptEspera .cx{width:min(420px,100%);border-radius:24px;padding:26px 22px 20px;text-align:center;background:linear-gradient(170deg,#262c4a,#14161f 75%);border:1.5px solid rgba(255,208,102,.5);box-shadow:0 26px 60px rgba(0,0,0,.6)}
#ptEspera .sino{width:74px;height:74px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;font-size:36px;background:linear-gradient(160deg,#ffd066,#f2a23c);box-shadow:0 0 0 0 rgba(255,208,102,.5);animation:ptOnda 1.8s ease-out infinite}
@keyframes ptOnda{to{box-shadow:0 0 0 22px rgba(255,208,102,0)}}
#ptEspera .sino.parado{animation:none;background:linear-gradient(160deg,#cfd3e4,#8f96b3)}
#ptEspera button.vai{display:block;width:100%;margin-top:18px;padding:13px 18px;font-size:16px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}#ptEspera button.vai:disabled{opacity:.7}
#ptEspera a.vai{display:block;margin-top:18px;border-radius:13px;padding:13px 18px;font:900 16px Nunito,system-ui,sans-serif;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;text-decoration:none;box-shadow:0 4px 0 #b97f1c}
#ptEspera h3{margin:0;font:900 22px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif}
#ptEspera p{margin:10px 0 0;font-size:15px;line-height:1.5;color:#cfd3e4;font-weight:700}#ptEspera p b{color:#ffd066}
#ptEspera .st{margin-top:14px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.06);font-size:13.5px;font-weight:800;color:#b9f5d8}#ptEspera .st.fraco{color:#e9c98a}#ptEspera .st.nao{color:#ffb4b4}
#ptEspera button{margin-top:16px;border-radius:13px;padding:11px 18px;font:900 14.5px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.1);color:#f3f1ea}
#ptPedidos{position:fixed;z-index:80;top:14px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;width:min(400px,calc(100vw - 20px));font-family:Nunito,system-ui,sans-serif}
#ptPedidos .pd{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:18px;background:linear-gradient(170deg,#2a3154,#171a27);border:1.5px solid rgba(255,208,102,.6);box-shadow:0 14px 34px rgba(0,0,0,.55);color:#f3f1ea;animation:ptDesce .3s cubic-bezier(.2,1.3,.4,1) both}
@keyframes ptDesce{from{opacity:0;transform:translateY(-14px)}}
#ptPedidos .pd i{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font:900 17px "Bricolage Grotesque",Nunito,sans-serif;font-style:normal;background:#ffd066;color:#231a05}
#ptPedidos .pd div{flex:1;min-width:0;font-size:14px;font-weight:700;line-height:1.25}#ptPedidos .pd div b{display:block;font-weight:900;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ptPedidos button,#ptPainel .ln button{flex:none;border-radius:11px;padding:9px 12px;font:900 13.5px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.1);color:#f3f1ea}
#ptPedidos button.sim{background:#3fbf86;color:#06281a}#ptPedidos button:disabled{opacity:.5}
#canto #bPort{position:relative}#canto #bPort em{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:999px;background:#e5484d;color:#fff;font:900 11px/18px Nunito,sans-serif;font-style:normal;text-align:center;padding:0 4px}
#ptPainel{position:fixed;inset:0;z-index:85;display:grid;place-items:center;padding:14px;background:rgba(8,9,14,.7);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
#ptPainel .cx{width:min(460px,100%);max-height:min(88vh,640px);overflow-y:auto;border-radius:22px;padding:18px;background:linear-gradient(170deg,#262c4a,#14161f 75%);border:1.5px solid rgba(255,208,102,.5);box-shadow:0 26px 60px rgba(0,0,0,.6)}
#ptPainel .topo{display:flex;align-items:center;gap:10px}#ptPainel h3{margin:0;flex:1;font:900 19px "Bricolage Grotesque",Nunito,sans-serif}
#ptPainel .x{width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,.08);color:#cfd3e4;font-weight:900}
#ptPainel p{margin:10px 0 0;font-size:13.5px;line-height:1.45;color:#cfd3e4;font-weight:700}
#ptPainel .liga{display:flex;align-items:center;gap:12px;margin-top:14px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);font-weight:900;font-size:14.5px;cursor:pointer}
#ptPainel .liga input{width:22px;height:22px;accent-color:#f2b84b;flex:none}
#ptPainel h4{margin:16px 2px 6px;font:900 13px Nunito,sans-serif;color:#ffd066}
#ptPainel .ln{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05);margin-top:6px}#ptPainel .ln div{flex:1;min-width:0;font-size:14px;font-weight:900}#ptPainel .ln small{display:block;color:#9aa0b8;font-weight:700;font-size:12px}
#ptPainel .vazio{color:#9aa0b8;font-weight:700;font-size:13.5px;padding:10px 2px}
`;
document.head.append(css);

// canal de avisos entre a pessoa na porta e o dono (Supabase quando existe; no modo sem servidor, só entre abas)
let cliente = null;
function canal(nome, aoReceber) {
  if (window.supabase && servidor()) {
    if (!cliente) cliente = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'salinha-portaria' } });
    const ch = cliente.channel(nome, { config: { broadcast: { self: false, ack: false } } }), fila = []; let pronto = false;
    const manda = (p) => { if (!pronto) { if (fila.length < 20) fila.push(p); return; } try { ch.send({ type: 'broadcast', event: 'pt', payload: p }); } catch (e) {} };
    ch.on('broadcast', { event: 'pt' }, (m) => { try { aoReceber((m && m.payload) || {}); } catch (e) {} });
    ch.subscribe((st) => { if (st === 'SUBSCRIBED') { pronto = true; fila.splice(0).forEach(manda); } else if (st === 'CLOSED' || st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') pronto = false; });
    return { manda, fecha: () => { try { cliente.removeChannel(ch); } catch (e) {} } };
  }
  const bc = new BroadcastChannel(nome); bc.onmessage = (e) => { try { aoReceber(e.data || {}); } catch (x) {} };
  return { manda: (p) => bc.postMessage(p), fecha: () => bc.close() };
}
const plim = () => { try { const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); [[880, 0], [1175, 0.16]].forEach(([f, t]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(0.22, ac.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.5); o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.55); }); setTimeout(() => ac.close().catch(() => {}), 1200); } catch (e) {} };

// ---------- quem chega: pede para entrar ----------
let liberado = false, info = null, ocupado = false;
const infoP = pid() && servidor() ? rpc('salinha_info', { p_id: pid() }).then((d) => { info = d; }).catch(() => {}) : Promise.resolve();
document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest ? e.target.closest('#enter') : null;
  if (!b || liberado || b.disabled || !pid() || !servidor()) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  if (!ocupado) confere(b);
}, true);
const segue = (b) => { liberado = true; ocupado = false; b.click(); };
// quem entrou com a conta dona do prédio recebe a chave de dono neste aparelho
async function chaveDaConta() {
  const C = window.SALINHA_CONTA; if (!C || !C.token) return false;
  try {
    const jwt = await C.token(); if (!jwt) return false;
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_predio_chave', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + jwt, 'content-type': 'application/json' }, body: JSON.stringify({ p_id: pid() }) });
    const j = r.ok ? await r.json() : null; if (!j || !j.ok || !j.token) return false;
    const d = store.get('donos', {}) || {}; d[pid()] = j.token; store.set('donos', d); return true;
  } catch (e) { return false; }
}
let porta = null;
async function confere(b) {
  ocupado = true; porta = b;
  try {
    await infoP; if (!info) { try { info = await rpc('salinha_info', { p_id: pid() }); } catch (e) {} }
    if ((info && info.bloqueado) || /[?&]bloqueio=1/.test(location.search)) { ocupado = false; pausado(); return; }          // teste vencido e nenhum plano: ninguém entra
    if (info && info.excedente) { ocupado = false; pausado('excedente'); return; }                                            // a conta tem mais prédios do que o plano inclui
    // dono: confere se a chave deste aparelho ainda vale (chave velha fazia a página recarregar sem parar);
    // dono com conta e sem chave neste aparelho (ex.: celular) ganha uma chave nova e entra direto
    if (token()) { let ok = true; try { ok = await rpc('salinha_dono_ok', { p_id: pid(), p_token: token() }); } catch (e) {} if (ok !== false) { segue(b); return; } const d = store.get('donos', {}) || {}; delete d[pid()]; store.set('donos', d); }
    if (await chaveDaConta()) { segue(b); return; }
    if (!info || info.portaria === false || info.portaria == null) { segue(b); return; }
    const passes = store.get('passes', {}) || {}, meu = passes[pid()];
    if (meu) {
      let r = null; try { r = await rpc('salinha_portaria_passe', { p_id: pid(), p_passe: meu }); } catch (e) { ocupado = false; S.toast('Sem conexão com o servidor. Tente de novo.'); return; }
      if (r && r.ok) { segue(b); return; }
      delete passes[pid()]; store.set('passes', passes);
    }
    espera(b);
  } catch (e) { ocupado = false; }
}
// prédio pausado: o teste grátis acabou e a conta dona não tem plano
const PLANO_NOME = { essencial: 'Essencial', time: 'Time', supremo: 'Supremo' };
// no app das lojas não aparece preço, link nem botão de pagamento: o dono recebe por e-mail como continuar
const noApp = () => document.documentElement.classList.contains('modo-app');
function botaoAtualiza(tela) {
  const b = el('button', 'vai', 'Já ativei, atualizar'); b.type = 'button';
  b.onclick = async () => {
    b.disabled = true; b.textContent = 'Conferindo…';
    try { const d = await rpc('salinha_info', { p_id: pid() }); if (d) info = d; } catch (e) {}
    if (info && !info.bloqueado && !info.excedente) { tela.remove(); if (porta) segue(porta); return; }
    b.disabled = false; b.textContent = 'Já ativei, atualizar'; if (S.toast) S.toast('Ainda aparece como pausado. Tente de novo em alguns minutos.', 5000);
  };
  return b;
}
function pausado(motivo) {
  if ($('#ptEspera')) return; const dono = !!token(), nome = (info && info.nome) || 'este prédio';
  if (motivo === 'excedente') {
    const tela = el('div'), cx = el('div', 'cx'), txt = el('p'), sair = el('button', null, dono ? 'Agora não' : 'Fechar'); tela.id = 'ptEspera'; tela.setAttribute('role', 'dialog'); sair.type = 'button'; sair.onclick = () => tela.remove();
    const pl = PLANO_NOME[info.plano] || 'atual', lim = info.limite_predios;
    cx.append(el('div', 'sino parado', '🏢'), el('h3', null, dono ? 'Este prédio passou do limite do plano' : 'Este prédio está pausado'), txt);
    if (dono && noApp()) { txt.append('O plano ', el('b', null, pl), ' da sua conta inclui ' + (lim === 1 ? '1 prédio' : 'até ' + lim + ' prédios') + ', por isso o ', el('b', null, nome), ' está fechado. Os outros prédios continuam funcionando.'); cx.append(botaoAtualiza(tela)); }
    else if (dono) { const a = el('a', 'vai', 'Ver planos'); a.href = '/painel#planos'; txt.append('O plano ', el('b', null, pl), ' da sua conta inclui ' + (lim === 1 ? '1 prédio' : 'até ' + lim + ' prédios') + '. Para abrir o ', el('b', null, nome), ', mude para um plano com mais prédios. Os outros prédios continuam funcionando.'); cx.append(a); }
    else txt.append('O dono de ', el('b', null, nome), ' precisa ajustar o plano da conta para este prédio voltar a abrir. Avise quem te convidou.');
    cx.append(sair); tela.append(cx); document.body.append(tela); return;
  }
  const tela = el('div'), cx = el('div', 'cx'), txt = el('p'), sair = el('button', null, dono ? 'Agora não' : 'Fechar'); tela.id = 'ptEspera'; tela.setAttribute('role', 'dialog'); sair.type = 'button'; sair.onclick = () => tela.remove();
  cx.append(el('div', 'sino parado', '🔒'), el('h3', null, dono ? 'O teste grátis terminou' : 'Este prédio está pausado'), txt);
  if (dono && noApp()) { txt.append('O ', el('b', null, nome), ' está pausado. Enviamos para o seu e-mail como continuar. As salas e as configurações continuam guardadas.'); cx.append(botaoAtualiza(tela)); }
  else if (dono) { const a = el('a', 'vai', 'Ativar um plano'); a.href = '/painel#planos'; txt.append('Para continuar usando o ', el('b', null, nome), ', ative um plano na sua conta. As salas e as configurações continuam guardadas.'); cx.append(a); }
  else txt.append('O teste grátis de ', el('b', null, nome), ' terminou. Avise quem te convidou: assim que o dono ativar um plano, o prédio volta a abrir.');
  cx.append(sair); tela.append(cx); document.body.append(tela);
}
function espera(b) {
  const gid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36), campo = $('#name'), nome = ((campo && campo.value) || 'Visitante').trim().slice(0, 30) || 'Visitante';
  const tela = el('div'), cx = el('div', 'cx'), st = el('div', 'st'), sair = el('button', null, 'Cancelar'), tit = el('h3', null, 'Pedindo para entrar…'), txt = el('p');
  tela.id = 'ptEspera'; tela.setAttribute('role', 'dialog'); txt.append('O dono de ', el('b', null, (info && info.nome) || 'este prédio'), ' precisa aceitar a sua entrada.'); sair.type = 'button';
  cx.append(el('div', 'sino', '🔔'), tit, txt, st, sair); tela.append(cx); document.body.append(tela);
  let visto = 0, fim = false; const t0 = Date.now();
  const pinta = () => { if (fim) return; const ok = Date.now() - visto < 9000; st.className = 'st' + (ok ? '' : ' fraco'); st.textContent = ok ? 'Seu pedido chegou. Aguardando aceitarem…' : Date.now() - t0 > 7000 ? 'O dono não está no prédio agora. Seu pedido aparece para ele assim que entrar; pode deixar esta tela aberta.' : 'Enviando o seu pedido…'; };
  const acaba = () => { fim = true; clearInterval(tm); try { c.fecha(); } catch (e) {} tela.remove(); ocupado = false; };
  const c = canal('portaria:' + pid(), (m) => {
    if (fim || m.to !== gid) return;
    if (m.t === 'visto') { visto = Date.now(); pinta(); }
    else if (m.t === 'ok') { if (m.passe) { const p = store.get('passes', {}) || {}; p[pid()] = String(m.passe); store.set('passes', p); } acaba(); segue(b); }
    else if (m.t === 'nao') { fim = true; clearInterval(tm); try { c.fecha(); } catch (e) {} tit.textContent = 'Entrada não liberada'; txt.textContent = 'O dono do prédio não aceitou este pedido. Fale com quem te mandou o link.'; st.className = 'st nao'; st.textContent = 'Você pode fechar esta tela.'; sair.textContent = 'Fechar'; sair.onclick = () => { tela.remove(); ocupado = false; }; }
  });
  const pede = () => c.manda({ t: 'pede', id: gid, n: nome });
  const tm = setInterval(() => { pede(); pinta(); }, 3000); pede(); pinta();
  sair.onclick = () => { c.manda({ t: 'saiu', id: gid }); acaba(); };
}

// ---------- dono: recebe os pedidos ----------
const pend = new Map(), recusados = new Map(); let cDono = null, caixa = null;
function pintaPedidos() {
  const sino = $('#bPort'); if (sino) { const em = sino.querySelector('em'); if (em) { em.hidden = !pend.size; em.textContent = String(pend.size); } }
  if (!pend.size) { if (caixa) { caixa.remove(); caixa = null; } return; }
  if (!caixa) { caixa = el('div'); caixa.id = 'ptPedidos'; document.body.append(caixa); }
  [...caixa.children].forEach((n) => { if (!pend.has(n.dataset.id)) n.remove(); });
  pend.forEach((p) => {
    if ([...caixa.children].some((n) => n.dataset.id === p.id)) return;
    const l = el('div', 'pd'), d = el('div'), sim = el('button', 'sim', 'Aceitar'), nao = el('button', null, 'Recusar'); l.dataset.id = p.id; sim.type = nao.type = 'button';
    d.append(el('b', null, p.n), 'pediu para entrar'); l.append(el('i', null, (p.n[0] || '?').toUpperCase()), d, sim, nao); caixa.append(l);
    sim.onclick = async () => {
      sim.disabled = nao.disabled = true;
      try { const r = await rpc('salinha_portaria_aceitar', { p_id: pid(), p_token: token(), p_nome: p.n }); if (r && r.ok) { cDono.manda({ t: 'ok', to: p.id, passe: r.passe }); pend.delete(p.id); pintaPedidos(); S.toast(p.n + ' pode entrar.'); return; } } catch (e) {}
      sim.disabled = nao.disabled = false; S.toast('Não consegui liberar agora. Confira se este é o aparelho de quem criou o prédio.', 6000);
    };
    nao.onclick = () => { recusados.set(p.id, Date.now() + 120000); cDono.manda({ t: 'nao', to: p.id }); pend.delete(p.id); pintaPedidos(); };
  });
}
function ligaDono() {
  if (cDono || !pid() || !servidor() || !token()) return;
  cDono = canal('portaria:' + pid(), (m) => {
    if (m.t === 'pede' && m.id) {
      const id = String(m.id).slice(0, 40); if ((recusados.get(id) || 0) > Date.now()) { cDono.manda({ t: 'nao', to: id }); return; }
      const novo = !pend.has(id); if (novo && pend.size >= 8) return;
      pend.set(id, { id, n: String(m.n || 'Visitante').slice(0, 30) || 'Visitante', t: Date.now() }); cDono.manda({ t: 'visto', to: id }); if (novo) { plim(); pintaPedidos(); }
    } else if (m.t === 'saiu' && m.id) { pend.delete(String(m.id)); pintaPedidos(); }
    else if ((m.t === 'ok' || m.t === 'nao') && m.to) { pend.delete(String(m.to)); pintaPedidos(); }          // outro aparelho do dono já respondeu
  });
  setInterval(() => { let mudou = false; pend.forEach((p, id) => { if (Date.now() - p.t > 11000) { pend.delete(id); mudou = true; } }); if (mudou) pintaPedidos(); }, 3000);
}

// ---------- dono: painel da portaria ----------
async function painel() {
  if ($('#ptPainel')) return; if (S.closePops) S.closePops();
  const fundo = el('div'), cx = el('div', 'cx'), topo = el('div', 'topo'), x = el('button', 'x', '✕'), liga = el('label', 'liga'), chave = el('input'), lista = el('div');
  fundo.id = 'ptPainel'; x.type = 'button'; chave.type = 'checkbox'; chave.checked = true; liga.append(chave, 'Pedir aprovação para entrar');
  topo.append(el('h3', null, '🔔 Portaria'), x); cx.append(topo, el('p', null, 'Com isto ligado, quem abre o link do prédio pede para entrar e você aceita por aqui. Quem já foi aceito entra direto nas próximas vezes, no mesmo navegador.'), liga, el('h4', null, 'Pessoas liberadas'), lista);
  fundo.append(cx); document.body.append(fundo);
  const fecha = () => { fundo.remove(); removeEventListener('keydown', tecla, true); }, tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fecha(); } };
  x.onclick = fecha; fundo.onclick = (e) => { if (e.target === fundo) fecha(); }; addEventListener('keydown', tecla, true);
  const quando = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const carrega = async () => {
    lista.textContent = ''; lista.append(el('div', 'vazio', 'Buscando…')); let r = null; try { r = await rpc('salinha_portaria_lista', { p_id: pid(), p_token: token() }); } catch (e) {}
    lista.textContent = ''; if (!r || !r.ok) { lista.append(el('div', 'vazio', 'Não consegui carregar. Este painel só abre no aparelho de quem criou o prédio.')); return; }
    chave.checked = r.ligada !== false; if (!r.lista.length) { lista.append(el('div', 'vazio', 'Ninguém ainda. As pessoas aparecem aqui depois que você aceitar.')); return; }
    r.lista.forEach((p) => { const l = el('div', 'ln'), d = el('div'), b = el('button', null, 'Remover'); b.type = 'button'; d.append(p.nome || 'Visitante', el('small', null, 'Aceito em ' + quando(p.em) + (p.ultimo ? ' · entrou por último em ' + quando(p.ultimo) : ''))); l.append(d, b); lista.append(l);
      b.onclick = async () => { b.disabled = true; try { await rpc('salinha_portaria_remover', { p_id: pid(), p_token: token(), p_passe_id: p.id }); } catch (e) {} carrega(); }; });
  };
  chave.onchange = async () => { const v = chave.checked; try { const r = await rpc('salinha_portaria_config', { p_id: pid(), p_token: token(), p_ligada: v }); if (r && r.ok) { S.toast(v ? 'Portaria ligada: quem chegar pede para entrar.' : 'Portaria desligada: quem tem o link entra direto.', 5000); return; } } catch (e) {} chave.checked = !v; S.toast('Não consegui salvar agora.'); };
  carrega();
}
function botao() {
  const canto = $('#canto'); if (!canto || $('#bPort') || !pid() || !servidor() || !token()) return;
  const b = el('button'); b.id = 'bPort'; b.type = 'button'; b.title = 'Portaria: quem pode entrar no prédio'; b.setAttribute('aria-label', b.title);
  b.innerHTML = "<svg viewBox='0 0 24 24'><path d='M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9'/><path d='M10 20a2 2 0 0 0 4 0'/></svg><em hidden>0</em>";
  b.onclick = () => { b.blur(); painel(); }; canto.prepend(b); pintaPedidos();
}
S.on('enter', () => { setTimeout(() => { ligaDono(); botao(); }, 700); });
window.SALINHA_PORTARIA = { pedidos: () => [...pend.values()], liberado: () => liberado };
})();
