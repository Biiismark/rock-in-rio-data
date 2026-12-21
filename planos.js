// Planos: o que cada prédio tem liberado. O plano vem do servidor (salinha_info); enquanto não há cobrança, todo prédio é "time".
// No plano Essencial a Sede fica com algumas salas trancadas: a porta não abre e ganha um cadeado.
// No plano Supremo o dono pode pôr senha em salas: a porta só abre para quem digitar a senha.
// Para ver como fica sem mudar nada no servidor: acrescente &plano=essencial ou &plano=supremo no fim do link do prédio (vale só neste navegador).
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_PLANO) return;
const { $, el } = S;
const NOMES = { essencial: 'Essencial', time: 'Time', supremo: 'Supremo' }, NIVEL = { essencial: 0, time: 1, supremo: 2 }, PRECO = { time: 'R$ 97,90', supremo: 'R$ 197,90' };
// salas da Sede que só abrem a partir do plano Time
const TRANCADAS = { sede: ['Sala de jogos', 'Auditório', 'Lounge', 'Escritório 3', 'Escritório 4', 'Reunião B'] };
// recursos que pedem um plano mínimo
const MINIMO = { reuniao: 'time', jogos: 'time', musica: 'time', supremo: 'supremo' };
const par = new URLSearchParams(location.search), pid = () => new URLSearchParams(location.search).get('p') || '', teste = NIVEL[par.get('plano')] != null ? par.get('plano') : '';
let plano = teste || 'time', real = 'time', info = { marca: null, metas: null, salas: [] }, aviso = null, fechado = 0;
const ouvintes = [];

const css = el('style');
css.textContent = `
#plTranca{position:absolute;left:12px;right:12px;margin:0 auto;width:max-content;max-width:min(560px,calc(100% - 24px));bottom:98px;z-index:21;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 16px;border-radius:18px;background:rgba(20,22,31,.96);border:1.5px solid #f2b84b;box-shadow:0 0 0 5px rgba(242,184,75,.14),0 16px 34px rgba(0,0,0,.5);color:#f3f1ea;font:800 13.5px/1.3 Nunito,system-ui,sans-serif;animation:plSobe .28s cubic-bezier(.2,1.4,.4,1) both}
#plTranca i{font-style:normal;font-size:20px;flex:none}#plTranca span{min-width:0;flex:1 1 auto}#plTranca span b{display:block;font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066}
#plTranca a,#plTranca button.ok{flex:none;border-radius:12px;padding:9px 13px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;font:900 13.5px Nunito,system-ui,sans-serif;text-decoration:none;white-space:nowrap}
#plTranca input{flex:none;width:118px;border-radius:11px;padding:9px 11px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18);color:#f3f1ea;font:700 14px Nunito,system-ui,sans-serif}
#plTranca button.x{flex:none;width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.08);color:#9aa0b8;font-weight:900}
@keyframes plSobe{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (pointer:coarse){#plTranca{bottom:88px}}
@media (max-width:560px){#plTranca{flex-wrap:wrap;gap:8px 10px;padding:11px 12px;width:auto;font-size:13px}#plTranca span{flex:1 1 calc(100% - 64px);padding-right:26px}#plTranca span b{font-size:14.5px}#plTranca button.x{position:absolute;top:8px;right:8px;width:26px;height:26px}#plTranca a,#plTranca button.ok{flex:1 1 auto;text-align:center;padding:9px 12px}#plTranca input{flex:1 1 120px;width:auto}}
#bSoco{background:linear-gradient(160deg,#ffae57,#f2703a)!important;color:#fff!important;border-color:rgba(255,255,255,.25)!important}
`;
document.head.append(css);

const tem = (r) => NIVEL[plano] >= NIVEL[MINIMO[r] || 'essencial'];
const abertas = () => { try { return JSON.parse(sessionStorage.getItem('salinha.salasAbertas:' + pid()) || '[]'); } catch (e) { return []; } };
// destranca tudo e tranca de novo conforme o plano e as senhas das salas
function aplica() {
  const m = S.map(), C = window.SALINHA_CENA; if (!m || !m.g) return;
  (m._trancados || []).forEach(([x, y, v]) => { m.g[y][x] = v; }); m._trancados = [];
  const portas = C && C.portasDe ? C.portasDe(m) : []; portas.forEach((d) => { d.tranca = ''; d.motivo = ''; });
  const doPlano = plano === 'essencial' ? TRANCADAS[m.id] || [] : [], livres = abertas(), dono = !!(S.dono && S.dono());
  const comSenha = tem('supremo') && !dono ? (info.salas || []).filter((n) => !livres.includes(n)) : [];
  const ES = window.SALINHA_ESC, doTime = ES && ES.trancadas ? ES.trancadas().map((q) => q.sala).filter((n) => !doPlano.includes(n) && !comSenha.includes(n)) : [];   // escritórios com "só o time entra"
  m._salasTrancadas = doPlano.concat(comSenha, doTime);
  if (!m._salasTrancadas.length) return;
  for (const z of m.zones || []) {
    const motivo = doPlano.includes(z.name) ? 'plano' : comSenha.includes(z.name) ? 'senha' : doTime.includes(z.name) ? 'time' : ''; if (!motivo) continue;
    const x0 = z.x - 1, y0 = z.y - 1, x1 = z.x + z.w, y1 = z.y + z.h;
    for (const d of portas) {
      const noMuro = d.v ? (d.x === x0 || d.x === x1) && d.y >= y0 && d.y <= y1 : (d.y === y0 || d.y === y1) && d.x >= x0 && d.x <= x1; if (!noMuro) continue;
      d.tranca = z.name; d.motivo = motivo; d.a = 0;
      for (let i = 0; i < d.n; i++) { const x = d.v ? d.x : d.x + i, y = d.v ? d.y + i : d.y; if (m.g[y][x] !== 16) { m._trancados.push([x, y, m.g[y][x]]); m.g[y][x] = 16; } }      // 16 = armário: o chão continua igual no desenho, mas ninguém passa
    }
  }
}
const rpc = async (fn, args) => { const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify(args) }); if (!r.ok) throw new Error('rpc ' + r.status); return r.json(); };
const online = () => !!(CFG.supabaseUrl && CFG.supabaseKey && pid());
async function busca() {
  if (!online()) return;
  try {
    const d = await rpc('salinha_info', { p_id: pid() }); if (!d) return;
    if (NIVEL[d.plano] != null) { real = d.plano; if (!teste) plano = d.plano; }
    info = { marca: d.marca || null, metas: d.metas || null, salas: Array.isArray(d.salas) ? d.salas : [] };
    aplica(); ouvintes.forEach((f) => { try { f(); } catch (e) {} });
  } catch (e) {}
}
S.on('enter', () => { fechado = 0; setTimeout(aplica, 50); busca(); if (teste) setTimeout(() => S.toast('Prévia: você está vendo este prédio como plano ' + NOMES[teste] + ' (só neste navegador).', 6000), 1500); });

function tira() { if (aviso) { aviso.remove(); aviso = null; } }
function caixa(titulo, txt, icone) {
  const game = $('#game'); if (!game || game.hidden) return null; tira();
  aviso = el('div'); aviso.id = 'plTranca'; const t = el('span'), x = el('button', 'x', '✕'); x.type = 'button'; x.onclick = () => { fechado = Date.now(); tira(); };
  t.append(el('b', null, titulo), txt); aviso.append(el('i', null, icone || '🔒'), t); game.append(aviso); aviso._x = x; return aviso;
}
// convite para mudar de plano
function convite(titulo, qual) {
  const p = qual || 'time', dono = S.dono && S.dono(), app = document.documentElement.classList.contains('modo-app');
  if (app) { const b = caixa(titulo, dono ? 'Não faz parte do plano atual deste prédio.' : 'Quem libera é o dono do prédio.'); if (b) b.append(b._x); return; }
  const a = caixa(titulo, dono ? 'Por ' + PRECO[p] + ' por mês no plano ' + NOMES[p] + '.' : 'Quem libera é o dono do prédio, mudando para o plano ' + NOMES[p] + '.'); if (!a) return;
  const l = el('a', null, 'Ver planos'); l.href = dono ? '/painel#planos' : '/#planos'; l.target = '_blank'; l.rel = 'noopener'; a.append(l, a._x);
}
// pedido de senha de uma sala
function pedeSenha(sala) {
  const a = caixa(sala + ' tem senha', 'Digite a senha para a porta abrir.', '🔑'); if (!a) return;
  const i = el('input'), ok = el('button', 'ok', 'Entrar'); i.type = 'password'; i.placeholder = 'Senha'; i.maxLength = 72; i.autocomplete = 'off'; ok.type = 'button';
  const tenta = async () => {
    if (!i.value) return; ok.disabled = true;
    try { const r = online() ? await rpc('salinha_sala_abrir', { p_id: pid(), p_sala: sala, p_senha: i.value }) : { ok: false }; if (r && r.ok) { const l = abertas(); l.push(sala); sessionStorage.setItem('salinha.salasAbertas:' + pid(), JSON.stringify(l)); tira(); aplica(); S.toast('Porta liberada: ' + sala + '.'); return; } S.toast('Senha errada.'); i.value = ''; i.focus(); } catch (e) { S.toast('Não consegui conferir a senha agora.'); }
    ok.disabled = false;
  };
  ok.onclick = tenta; i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') tenta(); }); i.addEventListener('keyup', (e) => e.stopPropagation());
  a.append(i, ok, a._x);
}
setInterval(() => {
  const m = S.map(), me = S.me(), game = $('#game'); if (!m || !me || !game || game.hidden) return;
  if (aviso && !aviso.dataset.porta) return;          // aviso de recurso (transcrição, gravação) fica até sumir sozinho
  let perto = null; for (const d of m._portas || []) { if (!d.tranca) continue; const cx = d.v ? d.x + 0.5 : d.x + d.n / 2, cy = d.v ? d.y + d.n / 2 : d.y + 0.5; if (Math.hypot(cx - (me.rx + 0.5), cy - (me.ry + 0.5)) < 2.1) perto = d; }
  if (!perto) { if (aviso && aviso.dataset.porta) tira(); return; }
  if (aviso && aviso.dataset.porta === perto.tranca) return; if (Date.now() - fechado < 20000) return;
  if (perto.motivo === 'time') { const ES = window.SALINHA_ESC, q = ES ? ES.trancadas().find((o) => o.sala === perto.tranca) : null, b = caixa((q ? q.nome : perto.tranca) + ': só o time entra', 'Quem coloca as pessoas no time é o dono do prédio (em Equipe → Escritórios).', '🏢'); if (b) b.append(b._x); }
  else if (perto.motivo === 'senha') pedeSenha(perto.tranca); else convite(perto.tranca + ' abre no plano Time', 'time');
  if (aviso) aviso.dataset.porta = perto.tranca;
}, 350);

// soquinho: botão no canto, só nos planos Time e Supremo (no celular não precisa tocar no boneco)
function botaoSoco() {
  const canto = $('#canto'); if (!canto) return; let b = $('#bSoco');
  if (NIVEL[plano] < NIVEL.time) { if (b) b.remove(); return; }
  if (b) return;
  b = el('button'); b.id = 'bSoco'; b.type = 'button'; b.title = 'Soquinho (F)'; b.setAttribute('aria-label', 'Dar um soquinho em quem está colado em você'); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12.5V9.2a1.6 1.6 0 0 1 3.2 0V8.4a1.6 1.6 0 0 1 3.2 0v.4a1.6 1.6 0 0 1 3.2 0v1a1.6 1.6 0 0 1 3.2 0v4.4a5.8 5.8 0 0 1-5.8 5.8h-1.6A5.4 5.4 0 0 1 6 14.6z"/><path d="M6 12.5h6.8a1.9 1.9 0 0 1 0 3.8H10.6"/><path d="M9.2 9.2v3.3M12.4 8.8v3.7M15.6 9.8v2.4"/></svg>';
  b.onclick = () => { if (!S.punch || !S.punch()) S.toast('Chegue bem pertinho de alguém para dar um soquinho.'); b.blur(); };
  const pulo = $('#bPulo'); if (pulo) pulo.after(b); else canto.append(b);
}
S.on('enter', () => setTimeout(botaoSoco, 300));
ouvintes.push(botaoSoco);
// lotação: cada plano recebe um número de pessoas ao mesmo tempo no prédio (o dono sempre entra)
const LOTACAO = { essencial: 5, time: 15 };   // Supremo: sem limite de pessoas
function confereLotacao() {
  if (!online() || teste || (S.dono && S.dono()) || !S.peers || (window.SALINHA_EU_ADM && (!window.SALINHA_ADM_PODER || window.SALINHA_ADM_PODER.get('lotacao')))) return;   // o dono e os adm da Salinha sempre entram
  // mapas pequenos (a Praia) têm lotação própria, menor que a do plano
  const mp = S.map && S.map(), doMapa = (mp && mp.max) || 0, lim = Math.min(LOTACAO[real] || Infinity, doMapa || Infinity); if (!isFinite(lim)) return;
  let n = 1; for (const q of S.peers.values()) if (q && !q.bot && !(S.ehAdm && S.ehAdm(q))) n++;   // adm não conta na lotação
  if (n <= lim) return;
  try { sessionStorage.setItem('salinha.lotado', JSON.stringify({ p: pid(), lim, plano: real, mapa: doMapa && lim === doMapa ? mp.name : '', em: Date.now() })); } catch (e) {}
  location.replace(location.pathname + '?p=' + encodeURIComponent(pid()));
}
S.on('enter', () => setTimeout(confereLotacao, 4500));
// voltou para a entrada porque o prédio estava cheio: explica o que aconteceu
(() => {
  let d = null; try { d = JSON.parse(sessionStorage.getItem('salinha.lotado') || 'null'); sessionStorage.removeItem('salinha.lotado'); } catch (e) {}
  if (!d || d.p !== pid() || Date.now() - d.em > 60000) return;
  const mostra = () => {
    const tela = el('div'), cx = el('div', 'cx'), ok = el('button', null, 'Entendi'), txt = el('p'); tela.id = 'ptEspera'; tela.setAttribute('role', 'dialog'); ok.type = 'button'; ok.onclick = () => tela.remove();
    if (d.mapa) txt.append('Este prédio usa o mapa ', el('b', null, d.mapa), ', que é reservado e recebe até ' + d.lim + ' pessoas ao mesmo tempo. Todas as vagas estão ocupadas agora. Tente de novo daqui a pouco ou avise quem te convidou.');
    else txt.append('Este prédio está no plano ', el('b', null, NOMES[d.plano] || 'atual'), ', que recebe até ' + d.lim + ' pessoas ao mesmo tempo, e todas as vagas estão ocupadas agora. Tente de novo daqui a pouco ou avise quem te convidou.');
    cx.append(el('div', 'sino parado', '🚪'), el('h3', null, 'O prédio está cheio'), txt, ok); tela.append(cx); document.body.append(tela);
  };
  if (document.body) mostra(); else addEventListener('DOMContentLoaded', mostra);
})();

window.SALINHA_PLANO = {
  nome: () => plano, real: () => real, previa: () => !!teste, tem, aplica, info: () => info, recarrega: busca, rpc, online, pid, aoMudar: (f) => ouvintes.push(f),
  convite: (recurso, qual) => { fechado = 0; convite(recurso + ' faz parte do plano ' + NOMES[qual || 'time'], qual || 'time'); setTimeout(() => { if (aviso && !aviso.dataset.porta) tira(); }, 9000); }
};
})();
