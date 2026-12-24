// Portaria: quem abre o link do prédio pede para entrar e alguém aceita, como numa chamada de vídeo.
// Aceitam o dono e os porteiros (contas que o dono marcou). Todo mundo que está no prédio vê que tem gente na porta,
// para avisar quando quem aceita não está por perto. Quem já foi aceito guarda um passe neste navegador e entra direto
// nas próximas vezes. O dono escolhe entre entrada livre e só com aprovação pelo botão de sino no canto direito.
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
#ptPedidos .pd.aviso{border-color:rgba(255,255,255,.2)}#ptPedidos .pd.aviso i{background:#8f96b3;color:#14161f}#ptPedidos .pd.aviso div{font-size:12.5px;color:#cfd3e4}#ptPedidos .pd.aviso div b{color:#f3f1ea;font-size:14.5px}
#ptPainel .modo{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
#ptPainel .modo button{text-align:left;padding:12px 13px;border-radius:14px;background:rgba(255,255,255,.06);border:1.5px solid transparent;color:#f3f1ea;font-family:Nunito,system-ui,sans-serif;cursor:pointer}
#ptPainel .modo button b{display:block;font-weight:900;font-size:14.5px}#ptPainel .modo button small{display:block;margin-top:3px;color:#b8bdd4;font-weight:700;font-size:12px;line-height:1.35}
#ptPainel .modo button.on{border-color:#f2b84b;background:rgba(242,184,75,.12)}#ptPainel .modo button:focus-visible{outline:2px solid #f2b84b;outline-offset:2px}
#ptPainel .ln button.sim{background:#3fbf86;color:#06281a}
#canto #bPort[hidden]{display:none}
@media (max-width:480px){#ptPainel .modo{grid-template-columns:1fr}}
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
const infoP = pid() && servidor() ? (window.SALINHA_RPC_CONTA || rpc)('salinha_info', { p_id: pid() }).then((d) => { info = d; }).catch(() => {}) : Promise.resolve();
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
    await infoP; if (!info) { try { info = await (window.SALINHA_RPC_CONTA || rpc)('salinha_info', { p_id: pid() }); } catch (e) {} }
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
    try { const d = await (window.SALINHA_RPC_CONTA || rpc)('salinha_info', { p_id: pid() }); if (d) info = d; } catch (e) {}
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
  else if (dono) { const a = el('a', 'vai', 'Ativar um plano'); a.href = '/painel#planos'; txt.append('O ', el('b', null, nome), ' está pausado e o seu time não consegue entrar. Tudo o que você montou continua guardado: as salas, os cargos, o mural e as configurações. Ative um plano e o prédio abre na hora, para todo mundo. Os planos começam em R$ 49,90 por mês.'); cx.append(a); }
  else txt.append('O teste grátis de ', el('b', null, nome), ' terminou. Avise quem te convidou: assim que o dono ativar um plano, o prédio volta a abrir.');
  cx.append(sair); tela.append(cx); document.body.append(tela);
}
function espera(b) {
  const gid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36), campo = $('#name'), nome = ((campo && campo.value) || 'Visitante').trim().slice(0, 30) || 'Visitante';
  const tela = el('div'), cx = el('div', 'cx'), st = el('div', 'st'), sair = el('button', null, 'Cancelar'), tit = el('h3', null, 'Pedindo para entrar…'), txt = el('p');
  tela.id = 'ptEspera'; tela.setAttribute('role', 'dialog'); txt.append('Alguém de ', el('b', null, (info && info.nome) || 'este prédio'), ' precisa aceitar a sua entrada: o dono ou um porteiro.'); sair.type = 'button';
  cx.append(el('div', 'sino', '🔔'), tit, txt, st, sair); tela.append(cx); document.body.append(tela);
  let visto = 0, vistoGente = 0, fim = false; const t0 = Date.now();
  const pinta = () => {
    if (fim) return; const agora = Date.now(), adm = agora - visto < 9000, gente = agora - vistoGente < 20000; st.className = 'st' + (adm ? '' : ' fraco');
    st.textContent = adm ? 'Seu pedido chegou para quem cuida da portaria. Aguardando aceitarem…'
      : gente ? 'Quem aceita os pedidos não está no prédio agora. As pessoas que estão lá dentro viram o seu pedido e podem avisar. Pode deixar esta tela aberta.'
      : agora - t0 > 7000 ? 'Não tem ninguém no prédio agora. Seu pedido aparece assim que alguém entrar; pode deixar esta tela aberta.' : 'Enviando o seu pedido…';
  };
  const acaba = () => { fim = true; clearInterval(tm); try { c.fecha(); } catch (e) {} tela.remove(); ocupado = false; };
  const c = canal('portaria:' + pid(), (m) => {
    if (fim || m.to !== gid) return;
    if (m.t === 'visto') { if (m.adm === 0) vistoGente = Date.now(); else visto = Date.now(); pinta(); }
    else if (m.t === 'ok') { if (m.passe) { const p = store.get('passes', {}) || {}; p[pid()] = String(m.passe); store.set('passes', p); } acaba(); segue(b); }
    else if (m.t === 'nao') { fim = true; clearInterval(tm); try { c.fecha(); } catch (e) {} tit.textContent = 'Entrada não liberada'; txt.textContent = 'O pedido não foi aceito. Fale com quem te mandou o link.'; st.className = 'st nao'; st.textContent = 'Você pode fechar esta tela.'; sair.textContent = 'Fechar'; sair.onclick = () => { tela.remove(); ocupado = false; }; }
  });
  const pede = () => c.manda({ t: 'pede', id: gid, n: nome });
  const tm = setInterval(() => { pede(); pinta(); }, 3000); pede(); pinta();
  sair.onclick = () => { c.manda({ t: 'saiu', id: gid }); acaba(); };
}

// ---------- dentro do prédio: todo mundo vê quem está na porta; só o dono e os porteiros aceitam ----------
// O servidor confere quem aceita: o dono (pela chave do aparelho ou pela conta) e as contas que ele marcou como porteiras.
const rpcConta = async (fn, args) => {
  const C = window.SALINHA_CONTA; let jwt = null; try { jwt = C && C.token ? await C.token() : null; } catch (e) {}
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (jwt || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
};
const pend = new Map(), recusados = new Map(), cientes = new Set(), avisados = new Map(); let cPorta = null, caixa = null, posso = false, souPorteiro = false, conferi = false, ultimoPlim = 0;
async function confereMeuPoder() {
  if (token()) { posso = true; souPorteiro = false; botao(); pintaPedidos(); return; }
  let r = null; try { if (window.SALINHA_CONTA) r = await rpcConta('salinha_portaria_posso', { p_id: pid(), p_token: null }); } catch (e) {}
  const antes = posso; posso = !!(r && r.pode); souPorteiro = posso;
  if (posso && !antes && S.toast) S.toast(conferi ? 'O dono deixou você aceitar quem pede para entrar neste prédio.' : 'Você é porteiro deste prédio: os pedidos para entrar aparecem no alto da tela.', 5000);
  if (!posso && antes && conferi && S.toast) S.toast('Você não aceita mais os pedidos para entrar neste prédio.', 4500);
  conferi = true;
  botao(); pintaPedidos();
}
function pintaPedidos() {
  const sino = $('#bPort'); if (sino) { const em = sino.querySelector('em'); if (em) { em.hidden = !pend.size; em.textContent = String(pend.size); } sino.hidden = !posso && !pend.size; }
  const mostrar = [...pend.values()].filter((p) => posso || !cientes.has(p.id));
  if (!mostrar.length) { if (caixa) { caixa.remove(); caixa = null; } return; }
  if (!caixa) { caixa = el('div'); caixa.id = 'ptPedidos'; caixa.setAttribute('role', 'region'); caixa.setAttribute('aria-label', 'Pedidos para entrar'); document.body.append(caixa); }
  [...caixa.children].forEach((n) => { if (!mostrar.some((p) => p.id === n.dataset.id) || n.dataset.posso !== (posso ? '1' : '0')) n.remove(); });
  mostrar.forEach((p) => {
    if ([...caixa.children].some((n) => n.dataset.id === p.id)) return;
    const l = el('div', 'pd'), d = el('div'); l.dataset.id = p.id; l.dataset.posso = posso ? '1' : '0';
    if (posso) {
      const sim = el('button', 'sim', 'Aceitar'), nao = el('button', null, 'Recusar'); sim.type = nao.type = 'button';
      d.append(el('b', null, p.n), 'pediu para entrar'); l.append(el('i', null, (p.n[0] || '?').toUpperCase()), d, sim, nao);
      sim.onclick = async () => {
        sim.disabled = nao.disabled = true;
        try { const r = await rpcConta('salinha_portaria_aceitar', { p_id: pid(), p_token: token() || null, p_nome: p.n }); if (r && r.ok) { cPorta.manda({ t: 'ok', to: p.id, passe: r.passe }); pend.delete(p.id); pintaPedidos(); S.toast(p.n + ' pode entrar.'); return; } } catch (e) {}
        sim.disabled = nao.disabled = false; S.toast('Não consegui liberar agora. Tente de novo.', 5000); confereMeuPoder();
      };
      nao.onclick = () => { recusados.set(p.id, Date.now() + 120000); cPorta.manda({ t: 'nao', to: p.id }); pend.delete(p.id); pintaPedidos(); };
    } else {
      const ok = el('button', null, 'Ok'); ok.type = 'button'; l.classList.add('aviso');
      d.append(el('b', null, p.n + ' está na porta'), 'Só o dono ou um porteiro aceita. Avise quem cuida do prédio.'); l.append(el('i', null, (p.n[0] || '?').toUpperCase()), d, ok);
      ok.onclick = () => { cientes.add(p.id); pintaPedidos(); };
    }
    caixa.append(l);
  });
}
function ligaPorta() {
  if (cPorta || !pid() || !servidor()) return;
  cPorta = canal('portaria:' + pid(), (m) => {
    if (m.t === 'pede' && m.id) {
      const id = String(m.id).slice(0, 40);
      if (posso && (recusados.get(id) || 0) > Date.now()) { cPorta.manda({ t: 'nao', to: id }); return; }
      const velho = pend.get(id), novo = !velho; if (novo && pend.size >= 8) return;
      const p = { id, n: String(m.n || 'Visitante').slice(0, 30) || 'Visitante', t: Date.now(), eco: velho ? velho.eco : 0 }; pend.set(id, p);
      // quem aceita responde sempre (a pessoa na porta vê "chegou para a portaria"); os outros respondem de vez em quando ("as pessoas lá dentro viram")
      if (posso) cPorta.manda({ t: 'visto', to: id, adm: 1 }); else if (Date.now() - p.eco > 8000) { p.eco = Date.now(); cPorta.manda({ t: 'visto', to: id, adm: 0 }); }
      if (novo) {
        const agora = Date.now(), k = p.n.toLowerCase(); if (posso || agora - ultimoPlim > 20000) { ultimoPlim = agora; plim(); } pintaPedidos();
        // no chat, uma linha por pessoa por minuto (quem cancela e pede de novo não enche a conversa de todo mundo)
        if (!posso && S.sys && agora - (avisados.get(k) || 0) > 60000) { avisados.set(k, agora); if (avisados.size > 40) avisados.clear(); try { S.sys(p.n + ' está na porta pedindo para entrar. Só o dono ou um porteiro pode aceitar.'); } catch (e) {} }
      }
    } else if (m.t === 'saiu' && m.id) { pend.delete(String(m.id)); pintaPedidos(); }
    else if ((m.t === 'ok' || m.t === 'nao') && m.to) { pend.delete(String(m.to)); pintaPedidos(); }          // alguém já respondeu
    else if (m.t === 'porteiros') confereMeuPoder();                                                             // o dono mudou quem pode aceitar
  });
  setInterval(() => { let mudou = false; pend.forEach((p, id) => { if (Date.now() - p.t > 11000) { pend.delete(id); cientes.delete(id); mudou = true; } }); if (mudou) pintaPedidos(); }, 3000);
}

// ---------- painel da portaria (o dono muda as regras; o porteiro só vê) ----------
async function painel() {
  if ($('#ptPainel')) return; if (S.closePops) S.closePops();
  const dono = !!token(), fundo = el('div'), cx = el('div', 'cx'), topo = el('div', 'topo'), x = el('button', 'x', '✕');
  fundo.id = 'ptPainel'; fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-label', 'Portaria'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar');
  topo.append(el('h3', null, 'Portaria'), x); cx.append(topo); fundo.append(cx); document.body.append(fundo);
  const fecha = () => { fundo.remove(); removeEventListener('keydown', tecla, true); }, tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fecha(); } };
  x.onclick = fecha; fundo.onclick = (e) => { if (e.target === fundo) fecha(); }; addEventListener('keydown', tecla, true);
  if (!dono) {
    cx.append(el('p', null, posso ? 'O dono deste prédio deixou você aceitar quem pede para entrar. Os pedidos aparecem no alto da tela, com os botões Aceitar e Recusar.' : 'Quando alguém pede para entrar, só o dono ou um porteiro aceita. Se eles não estiverem por aqui, avise.'));
    cx.append(el('h4', null, pend.size ? 'Na porta agora' : 'Ninguém na porta agora')); pend.forEach((p) => { const l = el('div', 'ln'), d = el('div'); d.append(p.n, el('small', null, 'pedindo para entrar')); l.append(d); cx.append(l); });
    return;
  }
  const modo = el('div', 'modo'), mLivre = el('button', null), mAprova = el('button', null), hQuem = el('h4', null, 'Quem pode aceitar'), quem = el('div'), hLib = el('h4', null, 'Pessoas liberadas'), lista = el('div');
  mLivre.type = mAprova.type = 'button'; mLivre.append(el('b', null, 'Entrada livre'), el('small', null, 'Quem tem o link entra direto.')); mAprova.append(el('b', null, 'Só com aprovação'), el('small', null, 'Cada pessoa pede para entrar e alguém aceita.'));
  modo.setAttribute('role', 'radiogroup'); modo.setAttribute('aria-label', 'Como as pessoas entram'); modo.append(mLivre, mAprova);
  cx.append(el('p', null, 'Escolha como as pessoas entram pelo link do prédio. Quem já foi aceito entra direto nas próximas vezes, no mesmo navegador.'), modo, hQuem, quem, hLib, lista);
  let ligada = true; const pintaModo = () => { [[mLivre, !ligada], [mAprova, ligada]].forEach(([b, on]) => { b.classList.toggle('on', on); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on ? 'true' : 'false'); }); hQuem.hidden = quem.hidden = !ligada; };
  const muda = async (v) => {
    if (v === ligada) return; const era = ligada; ligada = v; pintaModo();
    try { const r = await rpc('salinha_portaria_config', { p_id: pid(), p_token: token(), p_ligada: v }); if (r && r.ok) { S.toast(v ? 'Portaria ligada: quem chegar pede para entrar.' : 'Entrada livre: quem tem o link entra direto.', 5000); return; } } catch (e) {}
    ligada = era; pintaModo(); S.toast('Não consegui salvar agora.');
  };
  mLivre.onclick = () => muda(false); mAprova.onclick = () => muda(true);
  const quando = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const carrega = async () => {
    lista.textContent = ''; lista.append(el('div', 'vazio', 'Buscando…')); let r = null; try { r = await rpc('salinha_portaria_lista', { p_id: pid(), p_token: token() }); } catch (e) {}
    lista.textContent = ''; quem.textContent = ''; if (!r || !r.ok) { lista.append(el('div', 'vazio', 'Não consegui carregar. Este painel só abre no aparelho de quem criou o prédio.')); return; }
    ligada = r.ligada !== false; pintaModo();
    // quem pode aceitar: o dono, os porteiros e, para dar a permissão, quem está no prédio agora com conta
    const port = Array.isArray(r.porteiros) ? r.porteiros : [], l0 = el('div', 'ln'), d0 = el('div'); d0.append('Você', el('small', null, 'dono do prédio')); l0.append(d0); quem.append(l0);
    const dar = async (conta, nome, on, b) => { b.disabled = true; let k = null; try { k = await rpc('salinha_portaria_porteiro', { p_id: pid(), p_token: token(), p_conta: conta, p_nome: nome, p_on: on }); } catch (e) {} if (k && k.ok) { try { cPorta && cPorta.manda({ t: 'porteiros' }); } catch (e) {} S.toast(on ? nome + ' agora pode aceitar quem pede para entrar.' : nome + ' não aceita mais pedidos.', 4500); } else S.toast(k && k.erro === 'limite' ? 'Já são 20 porteiros. Tire alguém para dar a permissão a outra pessoa.' : 'Não consegui salvar agora.', 5000); carrega(); };
    port.forEach((p) => { const l = el('div', 'ln'), d = el('div'), b = el('button', null, 'Tirar'); b.type = 'button'; d.append(p.nome || 'Pessoa', el('small', null, 'porteiro desde ' + quando(p.em))); l.append(d, b); quem.append(l); b.onclick = () => dar(p.conta, p.nome || 'Pessoa', false, b); });
    const ja = new Set(port.map((p) => p.conta)), eu = window.SALINHA_CONTA && window.SALINHA_CONTA.uid, aqui = []; let semConta = 0;
    S.peers.forEach((p) => { if (p.bot || p.known === false) return; const c = p.meta && p.meta.cid; if (!c) { semConta++; return; } if (c !== eu && !ja.has(c) && !aqui.some((q) => q.c === c)) aqui.push({ c, n: p.name }); });
    aqui.forEach((p) => { const l = el('div', 'ln'), d = el('div'), b = el('button', 'sim', 'Pode aceitar'); b.type = 'button'; d.append(p.n, el('small', null, 'está no prédio agora')); l.append(d, b); quem.append(l); b.onclick = () => dar(p.c, p.n, true, b); });
    quem.append(el('div', 'vazio', aqui.length || port.length ? 'Para dar a permissão a outra pessoa, ela precisa estar no prédio agora e ter entrado com a conta dela.' : 'Só você aceita por enquanto. Para dividir a tarefa, peça para a pessoa entrar no prédio com a conta dela: ela aparece aqui com o botão "Pode aceitar".' + (semConta ? ' (' + semConta + (semConta === 1 ? ' pessoa está' : ' pessoas estão') + ' aqui sem conta.)' : '')));
    if (!r.lista.length) { lista.append(el('div', 'vazio', 'Ninguém ainda. As pessoas aparecem aqui depois de aceitas.')); return; }
    r.lista.forEach((p) => { const l = el('div', 'ln'), d = el('div'), b = el('button', null, 'Remover'); b.type = 'button'; d.append(p.nome || 'Visitante', el('small', null, 'Aceito em ' + quando(p.em) + (p.ultimo ? ' · entrou por último em ' + quando(p.ultimo) : ''))); l.append(d, b); lista.append(l);
      b.onclick = async () => { b.disabled = true; try { await rpc('salinha_portaria_remover', { p_id: pid(), p_token: token(), p_passe_id: p.id }); } catch (e) {} carrega(); }; });
  };
  pintaModo(); carrega();
}
function botao() {
  const canto = $('#canto'); if (!canto || $('#bPort') || !pid() || !servidor()) return;
  const b = el('button'); b.id = 'bPort'; b.type = 'button'; b.title = 'Portaria: quem pode entrar no prédio'; b.setAttribute('aria-label', b.title);
  b.innerHTML = "<svg viewBox='0 0 24 24'><path d='M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9'/><path d='M10 20a2 2 0 0 0 4 0'/></svg><em hidden>0</em>";
  b.onclick = () => { b.blur(); painel(); }; b.hidden = !posso; canto.prepend(b); pintaPedidos();
}
S.on('enter', () => { setTimeout(() => { ligaPorta(); botao(); confereMeuPoder(); }, 700); setTimeout(confereMeuPoder, 6000); });
window.SALINHA_PORTARIA = { pedidos: () => [...pend.values()], liberado: () => liberado, posso: () => posso };
})();
