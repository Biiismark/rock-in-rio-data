// Moderação e presença no servidor.
// - Todo mundo avisa o servidor a cada 20 s que está no prédio (nome e sala). É isso que o painel do ADM mostra
//   em "online agora". Não vai áudio, vídeo nem conversa: só quem está onde.
// - Na mesma resposta chegam as ordens do ADM: sair (expulso, banido, prédio trancado ou a mesma conta abriu outra
//   janela), ficar sem microfone por um tempo e avisos da equipe.
// - O ADM ganha, no cartão de cada pessoa, os botões de moderação; e quem está numa chamada com o ADM vê
//   "Suporte Salinha na chamada". O ADM invisível não entra em chamada nenhuma (invisivel.js).
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_MOD) return; window.SALINHA_MOD = true;
const { $, el } = S;
const rand = (n) => { let s = ''; const a = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
let disp = null; try { disp = localStorage.getItem('salinha.disp'); if (!/^[A-Za-z0-9_-]{8,64}$/.test(disp || '')) { disp = rand(24); localStorage.setItem('salinha.disp', disp); } } catch (e) { disp = rand(24); }
const pid = () => { try { const P = window.SALINHA_PLANO; const v = P && P.pid && P.pid(); if (v) return v; } catch (e) {} return new URLSearchParams(location.search).get('p'); };
async function jwt() { try { const C = window.SALINHA_CONTA; return (C && C.token && (await C.token())) || null; } catch (e) { return null; } }
async function rpc(nome, args) {
  if (!CFG.supabaseUrl) return null;
  const t = await jwt();
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + nome, { method: 'POST', keepalive: nome === 'salinha_online_sair', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (t || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify(args || {}) });
  if (!r.ok) return null; const txt = await r.text(); return txt ? JSON.parse(txt) : null;
}
const sessDe = (id) => String(id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);

const css = el('style');
css.textContent = '#modAviso{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:90;width:min(560px,calc(100vw - 20px));display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:16px;background:#1b2036;color:#f3f1ea;border:2px solid #6aa9ff;box-shadow:0 18px 50px rgba(0,0,0,.5);font:700 15px/1.4 Nunito,system-ui,sans-serif}'
  + '#modAviso b{display:block;color:#9cc7ff;font-size:12.5px;margin-bottom:2px}#modAviso div{flex:1}#modAviso button{border:0;background:rgba(255,255,255,.1);color:inherit;border-radius:10px;padding:6px 10px;font:800 13px Nunito,sans-serif;cursor:pointer}'
  + '.modRemovido{margin:0 0 14px;padding:14px 16px;border-radius:14px;background:rgba(239,123,123,.12);border:1px solid rgba(239,123,123,.5);color:#ffd1d1;font:700 14.5px/1.45 Nunito,system-ui,sans-serif}.modRemovido b{display:block;color:#fff;margin-bottom:2px}'
  + '.tile .supTag{position:absolute;right:7px;bottom:7px;z-index:4;display:flex;align-items:center;gap:4px;padding:3px 7px;border-radius:999px;background:rgba(15,17,26,.72);color:#9cc4ff;font:800 11px Nunito,system-ui,sans-serif;pointer-events:none}.tile .supTag svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.tile:has(.supTag) .nm{max-width:calc(100% - 88px)}@media (max-width:760px){.tile .supTag{right:5px;bottom:5px;padding:4px}.tile .supTag span{display:none}.tile:has(.supTag) .nm{max-width:calc(100% - 36px)}}'
  + '.modBox{margin:10px 0 4px;padding:10px;border-radius:12px;background:rgba(106,169,255,.08);border:1px solid rgba(106,169,255,.3)}.modBox b{display:block;font:800 12.5px Nunito,sans-serif;color:#9cc7ff;margin-bottom:8px}'
  + '.modBox .bts{display:flex;flex-wrap:wrap;gap:6px}.modBox button{border:0;border-radius:9px;padding:7px 10px;font:800 12.5px Nunito,sans-serif;cursor:pointer;background:rgba(255,255,255,.1);color:#f3f1ea}.modBox button.perigo{background:#b91c1c;color:#fff}'
  + '.supCard{display:inline-block;margin-left:6px;padding:2px 7px;border-radius:999px;background:#1d4ed8;color:#fff;font:800 11px Nunito,sans-serif;vertical-align:middle}';
document.head.append(css);

// ---------- recados da equipe ----------
function avisa(titulo, texto, ms) {
  const v = $('#modAviso'); if (v) v.remove();
  const a = el('div'); a.id = 'modAviso'; a.setAttribute('role', 'alert'); const t = el('div'), x = el('button', null, 'Ok'); x.type = 'button';
  t.append(el('b', null, titulo), document.createTextNode(texto)); a.append(t, x); document.body.append(a); x.onclick = () => a.remove();
  if (ms) setTimeout(() => a.remove(), ms);
}
const MOTIVO = {
  banido: (r) => 'A equipe da Salinha tirou você deste prédio' + (r.ate ? ' até ' + new Date(r.ate).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '') + '.' + (r.motivo ? ' Motivo: ' + r.motivo : ''),
  expulso: (r) => 'A equipe da Salinha tirou você deste prédio. Você pode entrar de novo.' + (r.motivo ? ' Motivo: ' + r.motivo : ''),
  trancado: () => 'Este prédio foi fechado pela equipe da Salinha por enquanto. Se você é o dono, responda o nosso e-mail ou fale com o suporte.',
  sem_acesso: () => 'O dono do prédio retirou a sua entrada. Para voltar, peça para ele liberar de novo.',
  outra_janela: () => 'Você entrou na Salinha em outra janela ou aparelho, então esta saiu do prédio para não aparecer dois de você.'
};
function sai(tipo, r) {
  parado = true; clearInterval(laco);
  try { sessionStorage.setItem('salinha.pausado', '1'); if (tipo === 'outra_janela') sessionStorage.setItem('salinha.deOnde', location.href); sessionStorage.setItem('salinha.removido', JSON.stringify({ tipo, motivo: r.motivo || null, ate: r.ate || null })); } catch (e) {}
  if (window.SALINHA_TROCA) window.SALINHA_TROCA(location.pathname, 'Saindo do prédio…', false); else location.href = location.pathname;
}
// ---------- microfone bloqueado por um tempo ----------
let mudoAte = 0, avisouMudo = 0;
setInterval(() => {
  if (Date.now() > mudoAte) return; const b = $('#bMic');
  if (b && !b.classList.contains('off')) { b.click(); if (Date.now() - avisouMudo > 4000) { avisouMudo = Date.now(); S.toast('A equipe da Salinha deixou você sem microfone por alguns minutos.'); } }
}, 700);
// ---------- presença ----------
let laco = 0, parado = false, emCurso = false;
async function ping() {
  const me = S.me && S.me(), p = pid(); if (!me || !p || parado || emCurso) return; emCurso = true;
  try {
    const z = S.zoneOf ? (S.areaOf || S.zoneOf)(me.x, me.y) : null;
    const r = await rpc('salinha_online_ping', { p_id: p, p_sess: sessDe(me.id), p_disp: disp, p_nome: me.name, p_sala: z ? z.name : 'Corredor', p_invisivel: !!(S.ghost && S.ghost()) });
    if (!r || !r.ok) return;
    if (!r.sair && S.trocaSala) S.trocaSala(r.canal, r.tirados);      // alguém foi banido: a sala mudou de endereço
    (r.acoes || []).forEach((a) => {
      if (a.tipo === 'silenciar') { mudoAte = Math.max(mudoAte, new Date(a.ate).getTime() || Date.now() + 6e5); avisa('Equipe da Salinha', 'Seu microfone fica desligado até ' + new Date(mudoAte).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' + (a.texto ? ' Motivo: ' + a.texto : '')); }
      else if (a.tipo === 'aviso') avisa('Aviso da equipe da Salinha', a.texto || '');
    });
    if (r.sair) sai(r.sair, Object.assign({}, r, { motivo: r.motivo || ((r.acoes || []).find((a) => a.tipo === 'expulsar') || {}).texto }));
  } catch (e) {} finally { emCurso = false; }
}
const pingLogo = () => setTimeout(ping, 300 + Math.random() * 1500);
S.on('enter', () => {
  parado = false; clearInterval(laco); setTimeout(ping, 1500); laco = setInterval(ping, 20000);
  if (euAdm && querInvisivel && S.invisivel) { S.invisivel(true); rpc('salinha_adm_registra', { p_acao: 'entrou_invisivel', p_predio: pid() }); }
  setTimeout(sup, 2500);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) pingLogo(); });
window.addEventListener('pagehide', () => { const me = S.me && S.me(), p = pid(); if (me && p && !parado) rpc('salinha_online_sair', { p_id: p, p_sess: sessDe(me.id) }).catch(() => {}); });
// o ADM agiu agora: todo mundo pergunta ao servidor (quem forjar isso só faz as pessoas perguntarem antes)
S.on('msg', (m) => { if (m && m.k === 'modcheck') pingLogo(); });

// ---------- tela de entrada: por que saiu / prédio fechado ----------
async function lobby() {
  const box = document.querySelector('#lobby .wiz') || document.querySelector('#lobby'); if (!box) return;
  const velho = box.querySelector('.modRemovido'); if (velho) velho.remove();
  let info = null; try { info = JSON.parse(sessionStorage.getItem('salinha.removido') || 'null'); sessionStorage.removeItem('salinha.removido'); } catch (e) {}
  const p = new URLSearchParams(location.search).get('p');
  if (!info && p) { try { const r = await rpc('salinha_mod_estado', { p_id: p, p_disp: disp }); if (r && !r.adm && r.banido) info = { tipo: 'banido', motivo: r.motivo, ate: r.ate }; else if (r && !r.adm && r.trancado) info = { tipo: 'trancado' }; } catch (e) {} }
  if (!info || !MOTIVO[info.tipo] || (info.tipo === 'outra_janela' && $('#sessaoAviso'))) return;
  const d = el('div', 'modRemovido'); d.append(el('b', null, info.tipo === 'outra_janela' ? 'Você já está na Salinha' : info.tipo === 'trancado' ? 'Prédio fechado' : 'Você saiu do prédio'), document.createTextNode(MOTIVO[info.tipo](info)));
  box.prepend(d);
}
S.on('lobby', () => setTimeout(lobby, 200));

// ---------- ADM ----------
let euAdm = false, prova = null, querInvisivel = new URLSearchParams(location.search).get('adm') === 'invisivel';
async function souAdm() { try { const r = await rpc('salinha_adm_sou', {}); euAdm = !!(r && r.adm); } catch (e) {} return euAdm; }
souAdm();
// "Suporte Salinha": o ADM visível mostra para todo mundo que é da equipe (com prova conferida no servidor)
async function sup() {
  if (!(await souAdm())) return; const me = S.me && S.me(); if (!me || !CFG.supabaseUrl) return;
  try {
    const t = await jwt(); if (!t) return;
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_perfil_meu', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify({ p_pid: String(me.id).slice(0, 80) }) });
    const d = r.ok ? await r.json() : null; if (d && d.adm && typeof d.prova === 'string') { prova = d.prova; S.meta.suporte = prova; S.retrack(); }
  } catch (e) {}
}
// quem é suporte (conferido no servidor, não basta dizer)
const conferidos = new Map(); let conferindo = false;
async function confere() {
  if (conferindo || !S.peers || !CFG.supabaseUrl) return;
  const itens = []; for (const p of S.peers.values()) { const pr = p.meta && p.meta.suporte; if (!p.bot && typeof pr === 'string' && /^[0-9a-f]{40,80}$/.test(pr) && !conferidos.has(p.id + ':' + pr)) itens.push({ pid: String(p.id).slice(0, 80), prova: pr }); }
  if (!itens.length) return; conferindo = true;
  try { const r = await rpc('salinha_adm_confere', { p_itens: itens.slice(0, 40) }); const bons = new Set((Array.isArray(r) ? r : []).map((x) => String(x.pid))); itens.slice(0, 40).forEach((i) => conferidos.set(i.pid + ':' + i.prova, bons.has(i.pid))); } catch (e) {} finally { conferindo = false; }
}
const avisados = new Set();      // quem é da equipe continua identificado: aviso curto quando entra na conversa e a marquinha no quadro dela
const ehSuporte = (p) => !!(p && p.meta && p.meta.suporte && conferidos.get(p.id + ':' + p.meta.suporte));
setInterval(() => {
  confere();
  if (S.peers) for (const p of S.peers.values()) {
    const t = p.tile && p.tile.t, s = ehSuporte(p);
    if (t) { const tag = t.querySelector('.supTag'); if (s && !tag) { const g = el('span', 'supTag'); g.title = 'Suporte Salinha'; g.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19a4 4 0 0 1-4 2"/></svg>'; g.append(el('span', null, 'Suporte')); t.append(g); if (!avisados.has(p.id)) { avisados.add(p.id); S.toast(p.name + ', do Suporte Salinha, está na conversa.', 4500); } } else if (!s && tag) tag.remove(); }
  }
}, 2000);

S.on('person', (p) => {
  setTimeout(() => {
    const pop = $('#pcard'); if (!pop) return;
    const nm = pop.querySelector('.ph2 strong'); if (nm && ehSuporte(p) && !nm.querySelector('.supCard')) nm.append(el('span', 'supCard', 'Suporte Salinha'));
    if (!euAdm || p === S.me() || p.bot || pop.querySelector('.modBox')) return;
    const box = el('div', 'modBox'), bts = el('div', 'bts'); box.append(el('b', null, 'Moderação (só a equipe vê)'), bts);
    const faz = async (acao, extra, ok) => {
      const r = await rpc('salinha_adm_moderar', Object.assign({ p_acao: acao, p_predio: pid(), p_sess: sessDe(p.id) }, extra || {}));
      if (r && r.ok) { S.toast(ok); try { S.send({ k: 'modcheck' }); } catch (e) {} pop.remove(); }
      else S.toast(r && r.erro === 'e_adm' ? 'Essa pessoa também é da equipe.' : 'Não consegui fazer isso agora.');
    };
    const bt = (t, cls, f) => { const b = el('button', cls, t); b.type = 'button'; b.onclick = f; bts.append(b); };
    bt('Silenciar 10 min', null, () => faz('silenciar', { p_minutos: 10 }, p.name + ' ficou sem microfone por 10 minutos.'));
    bt('Expulsar', null, () => { const m = prompt('Motivo (aparece para a pessoa, opcional):', ''); if (m === null) return; faz('expulsar', { p_texto: m }, p.name + ' saiu do prédio.'); });
    bt('Banir do prédio', 'perigo', () => { const m = prompt('Motivo do banimento deste prédio:', ''); if (m === null) return; faz('banir', { p_texto: m }, p.name + ' foi banido deste prédio.'); });
    bt('Banir da Salinha', 'perigo', () => { const m = prompt('Motivo do banimento de toda a Salinha:', ''); if (m === null) return; if (!confirm('Banir ' + p.name + ' de todos os prédios da Salinha?')) return; faz('banir_todos', { p_texto: m }, p.name + ' foi banido da Salinha.'); });
    pop.insertBefore(box, pop.lastElementChild);
  }, 60);
});
// no painel de poderes do ADM (invisivel.js): atalhos do prédio
new MutationObserver(() => {
  const pn = document.getElementById('admPainel'); if (!pn || pn.querySelector('.modPred') || !euAdm) return;
  const box = el('div', 'modBox modPred'), bts = el('div', 'bts'); box.append(el('b', null, 'Este prédio'), bts);
  const bt = (t, cls, f) => { const b = el('button', cls, t); b.type = 'button'; b.onclick = f; bts.append(b); };
  bt('Aviso para todos', null, async () => { const m = prompt('Aviso da equipe para todo mundo neste prédio:', ''); if (!m) return; const r = await rpc('salinha_adm_moderar', { p_acao: 'aviso', p_predio: pid(), p_texto: m }); if (r && r.ok) { S.toast('Aviso enviado.'); try { S.send({ k: 'modcheck' }); } catch (e) {} } });
  bt('Painel do ADM', null, () => window.open('/admin#predio=' + encodeURIComponent(pid() || ''), '_blank', 'noopener'));
  bt('Fechar o prédio', 'perigo', async () => { const m = prompt('Motivo (o dono e quem tentar entrar veem):', ''); if (m === null) return; if (!confirm('Fechar este prédio? Todo mundo sai e ninguém entra até a equipe abrir de novo.')) return; const r = await rpc('salinha_adm_moderar', { p_acao: 'trancar', p_predio: pid(), p_texto: m }); if (r && r.ok) { S.toast('Prédio fechado.'); try { S.send({ k: 'modcheck' }); } catch (e) {} } });
  pn.append(box);
}).observe(document.body, { childList: true });
window.SALINHA_MODERACAO = { ping, souAdm: () => euAdm };
})();
