// Planos: o que cada prédio tem liberado. O plano vem do servidor (salinha_info); enquanto não há cobrança, todo prédio é "time".
// No plano Essencial a Sede fica com algumas salas trancadas: a porta não abre e ganha um cadeado.
// Para ver como fica sem mudar nada no servidor: acrescente &plano=essencial no fim do link do prédio (vale só neste navegador).
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_PLANO) return;
const { $, el } = S;
const NOMES = { essencial: 'Essencial', time: 'Time', supremo: 'Supremo' }, NIVEL = { essencial: 0, time: 1, supremo: 2 };
// salas da Sede que só abrem a partir do plano Time
const TRANCADAS = { sede: ['Sala de jogos', 'Auditório', 'Lounge', 'Escritório 3', 'Escritório 4', 'Reunião B'] };
// recursos que pedem um plano mínimo
const MINIMO = { reuniao: 'time', jogos: 'time', musica: 'time' };
const par = new URLSearchParams(location.search), pid = () => par.get('p') || '', teste = NIVEL[par.get('plano')] != null ? par.get('plano') : '';
let plano = teste || 'time', aviso = null, fechado = 0;

const css = el('style');
css.textContent = `
#plTranca{position:absolute;left:50%;bottom:98px;transform:translateX(-50%);z-index:21;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:10px 10px 10px 16px;border-radius:18px;background:rgba(20,22,31,.96);border:1.5px solid #f2b84b;box-shadow:0 0 0 5px rgba(242,184,75,.14),0 16px 34px rgba(0,0,0,.5);color:#f3f1ea;font:800 13.5px/1.3 Nunito,system-ui,sans-serif;animation:plSobe .28s cubic-bezier(.2,1.4,.4,1) both}
#plTranca i{font-style:normal;font-size:20px;flex:none}#plTranca span{min-width:0}#plTranca span b{display:block;font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066}
#plTranca a{flex:none;border-radius:12px;padding:9px 13px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;font-weight:900;text-decoration:none;white-space:nowrap}
#plTranca button{flex:none;width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.08);color:#9aa0b8;font-weight:900}
@keyframes plSobe{from{opacity:0;transform:translateX(-50%) translateY(14px)}to{opacity:1;transform:translateX(-50%)}}
@media (pointer:coarse){#plTranca{bottom:88px}}
`;
document.head.append(css);

const tem = (r) => NIVEL[plano] >= NIVEL[MINIMO[r] || 'essencial'];
// destranca tudo e tranca de novo conforme o plano atual
function aplica() {
  const m = S.map(), C = window.SALINHA_CENA; if (!m || !m.g) return;
  (m._trancados || []).forEach(([x, y, v]) => { m.g[y][x] = v; }); m._trancados = [];
  const portas = C && C.portasDe ? C.portasDe(m) : []; portas.forEach((d) => { d.tranca = ''; });
  const nomes = plano === 'essencial' ? TRANCADAS[m.id] || [] : []; m._salasTrancadas = nomes;
  if (!nomes.length) return;
  for (const z of m.zones || []) {
    if (!nomes.includes(z.name)) continue; const x0 = z.x - 1, y0 = z.y - 1, x1 = z.x + z.w, y1 = z.y + z.h;
    for (const d of portas) {
      const noMuro = d.v ? (d.x === x0 || d.x === x1) && d.y >= y0 && d.y <= y1 : (d.y === y0 || d.y === y1) && d.x >= x0 && d.x <= x1; if (!noMuro) continue;
      d.tranca = z.name; d.a = 0;
      for (let i = 0; i < d.n; i++) { const x = d.v ? d.x : d.x + i, y = d.v ? d.y + i : d.y; if (m.g[y][x] !== 16) { m._trancados.push([x, y, m.g[y][x]]); m.g[y][x] = 16; } }      // 16 = armário: o chão continua igual no desenho, mas ninguém passa
    }
  }
}
async function busca() {
  if (teste || !CFG.supabaseUrl || !CFG.supabaseKey || !pid()) return;
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_info', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify({ p_id: pid() }) }), d = await r.json();
    if (d && NIVEL[d.plano] != null && d.plano !== plano) { plano = d.plano; aplica(); }
  } catch (e) {}
}
S.on('enter', () => { fechado = 0; setTimeout(aplica, 50); busca(); if (teste) setTimeout(() => S.toast('Prévia: você está vendo este prédio como plano ' + NOMES[teste] + ' (só neste navegador).', 6000), 1500); });

// aviso ao chegar numa porta trancada
function convite(titulo, txt) {
  const game = $('#game'); if (!game || game.hidden) return; if (aviso) aviso.remove();
  aviso = el('div'); aviso.id = 'plTranca'; const t = el('span'), a = el('a', null, 'Ver planos'), x = el('button', null, '✕'); a.href = '/#planos'; a.target = '_blank'; a.rel = 'noopener'; x.type = 'button'; x.onclick = () => { fechado = Date.now(); aviso.remove(); aviso = null; };
  t.append(el('b', null, titulo), txt); aviso.append(el('i', null, '🔒'), t, a, x); game.append(aviso);
}
setInterval(() => {
  const m = S.map(), me = S.me(), game = $('#game'); if (!m || !me || !game || game.hidden) return;
  let perto = null; for (const d of m._portas || []) { if (!d.tranca) continue; const cx = d.v ? d.x + 0.5 : d.x + d.n / 2, cy = d.v ? d.y + d.n / 2 : d.y + 0.5; if (Math.hypot(cx - (me.rx + 0.5), cy - (me.ry + 0.5)) < 2.1) perto = d; }
  if (aviso && !aviso.dataset.porta) return;          // aviso de recurso (transcrição, gravação) fica até sumir sozinho
  if (!perto) { if (aviso && aviso.dataset.porta) { aviso.remove(); aviso = null; } return; }
  if (aviso && aviso.dataset.porta === perto.tranca) return; if (Date.now() - fechado < 20000) return;
  convite(perto.tranca + ' abre no plano Time', S.dono && S.dono() ? 'Por R$ 97,90 por mês o prédio fica completo.' : 'Quem libera é o dono do prédio, mudando de plano.'); aviso.dataset.porta = perto.tranca;
}, 350);

window.SALINHA_PLANO = { nome: () => plano, tem, aplica, convite: (recurso) => { fechado = 0; convite(recurso + ' faz parte do plano Time', S.dono && S.dono() ? 'Por R$ 97,90 por mês o prédio fica completo.' : 'Quem libera é o dono do prédio, mudando de plano.'); setTimeout(() => { if (aviso && !aviso.dataset.porta) { aviso.remove(); aviso = null; } }, 9000); } };
})();
