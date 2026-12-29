// Escritórios dos times: o dono escolhe uma sala para cada time, dá o nome que aparece na placa da porta, marca quem é
// do time, escolhe o escritório do CEO e cria o cartaz que fica pendurado na parede da sala.
// Fica em Equipe → 🏢 Escritórios. Quem entra no time recebe um aviso com o caminho até a sala.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || window.SALINHA_ESC) return;
const { $, el, store } = S, { bt } = J;
const URL0 = CFG.supabaseUrl, KEY = CFG.supabaseKey, online = !!(URL0 && KEY), pid = () => new URLSearchParams(location.search).get('p') || '';
const token = () => (store.get('donos', {}) || {})[pid()] || '';
const dono = () => !!(S.dono && S.dono());
const minhaConta = () => (window.SALINHA_CONTA && window.SALINHA_CONTA.uid) || '';
async function rpc(f, args) {
  const r = await fetch(URL0 + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: KEY, authorization: 'Bearer ' + KEY, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}

const CORES = ['#f2b84b', '#e5484d', '#3fbf86', '#4c8dff', '#a66bff', '#ff7ab6', '#2ec4c4', '#ff8a3d'];
const EMOJIS = ['🚀', '💰', '🔥', '🎯', '⚡', '🏆', '📈', '🎨', '💬', '🦁', '⭐', '🤝', '🎬', '🧠', '👑', '🛡️'];
const ESTILOS = [['cor', 'Cor do time'], ['escuro', 'Escuro'], ['papel', 'Papel'], ['listras', 'Listras']];

let lista = [], carregado = false;
const daSala = (sala) => lista.find((o) => o.sala === sala);
const meus = () => { const c = minhaConta(); return c ? lista.filter((o) => (o.membros || []).some((q) => q.conta === c)) : []; };
// Nome que aparece para as pessoas (placa, mapa, avisos). O nome interno da sala não muda, para não quebrar
// times, agenda e sprints já criados: na sede a sala da diretoria era "Escritório 3" e a contagem pulava de 2 para 4.
const ROTULOS = { sede: { 'Escritório 3': 'Diretoria', 'Escritório 4': 'Escritório 3' } };
const rotulo = (sala) => { const m = S.map && S.map(); return (m && ROTULOS[m.id] && ROTULOS[m.id][sala]) || sala; };
const nomeTime = (o) => o.nome || (o.ceo ? 'Escritório do CEO' : rotulo(o.sala));
const zona = (sala) => { const m = S.map(); return m && (m.zones || []).find((z) => z.name === sala); };

// a placa da porta mostra o nome do time (o nome original da sala continua valendo por dentro)
window.SALINHA_NOME_SALA = (sala) => { const o = daSala(sala); if (!o || (!o.nome && !o.ceo)) return rotulo(sala); return (o.ceo ? '👑 ' : '') + nomeTime(o); };

function aplica() {
  const m = S.map(); if (m) { delete m._placas; delete m._cartazes; }
  const P = window.SALINHA_PLANO; if (P && P.aplica) try { P.aplica(); } catch (e) {}
}
async function busca() {
  if (!online || !pid()) return;
  try { const r = await rpc('salinha_escritorios', { p_id: pid() }); lista = Array.isArray(r) ? r : []; carregado = true; } catch (e) { return; }
  aplica(); if (painel) painel.pinta();
}

// ---------- o cartaz ----------
function quebra(c, txt, larg, max) {
  const pal = String(txt || '').split(/\s+/).filter(Boolean), out = []; let l = '';
  for (const p of pal) { const t = l ? l + ' ' + p : p; if (c.measureText(t).width <= larg || !l) l = t; else { out.push(l); l = p; if (out.length === max) break; } }
  if (l && out.length < max) out.push(l); else if (out.length === max && l && out[max - 1] !== l) out[max - 1] = out[max - 1].replace(/\s*\S*$/, '') + '…';
  return out;
}
const claro = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 150; };
// desenha o cartaz num retângulo W×H (usado na prévia e no mapa)
function cartaz(c, W, H, o) {
  const k = o.cartaz || {}, cor = o.cor || CORES[0], est = k.estilo || 'cor', titulo = k.titulo || nomeTime(o), frase = k.frase || '', emo = k.emoji || '';
  let fundo = cor, tinta = claro(cor) ? '#1c1608' : '#ffffff', sub = tinta;
  if (est === 'escuro') { fundo = '#171a26'; tinta = '#ffffff'; sub = '#cfd3e4'; }
  if (est === 'papel') { fundo = '#f7f0df'; tinta = '#1c1a14'; sub = '#4b4537'; }
  c.save(); c.fillStyle = fundo; c.fillRect(0, 0, W, H);
  if (est === 'listras') { c.save(); c.globalAlpha = 0.13; c.fillStyle = claro(cor) ? '#000' : '#fff'; for (let x = -H; x < W; x += H * 0.22) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H * 0.11, H); c.lineTo(x + H * 0.11 + H, 0); c.lineTo(x + H, 0); c.fill(); } c.restore(); }
  if (est === 'escuro' || est === 'papel') { c.fillStyle = cor; c.fillRect(0, H * 0.86, W, H * 0.14); c.fillRect(0, 0, W * 0.025, H * 0.86); }
  const pad = W * 0.06, temEmo = !!emo, ex = pad + (temEmo ? H * 0.5 : 0);
  if (temEmo) { c.font = Math.round(H * 0.42) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emo, pad + H * 0.2, H * 0.43); }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = tinta;
  const larg = W - ex - pad; let f = H * 0.3; c.font = '900 ' + Math.round(f) + 'px Nunito, system-ui, sans-serif';
  let lt = quebra(c, titulo, larg, 2); while (f > H * 0.13 && (lt.length > 2 || lt.some((l) => c.measureText(l).width > larg) || (lt.length === 2 && f > H * 0.2))) { f *= 0.92; c.font = '900 ' + Math.round(f) + 'px Nunito, system-ui, sans-serif'; lt = quebra(c, titulo, larg, 2); }
  const fs = H * 0.115, lf = frase ? (c.font = '800 ' + Math.round(fs) + 'px Nunito, system-ui, sans-serif', quebra(c, frase, larg, 2)) : [];
  const alto = lt.length * f * 1.02 + (lf.length ? H * 0.05 + lf.length * fs * 1.2 : 0); let y = (H * (est === 'escuro' || est === 'papel' ? 0.86 : 1) - alto) / 2 + f * 0.82;
  c.font = '900 ' + Math.round(f) + 'px Nunito, system-ui, sans-serif'; lt.forEach((l) => { c.fillText(l, ex, y); y += f * 1.02; });
  if (lf.length) { y += H * 0.05 - f * 0.02; c.fillStyle = sub; c.globalAlpha = 0.9; c.font = '800 ' + Math.round(fs) + 'px Nunito, system-ui, sans-serif'; lf.forEach((l) => { c.fillText(l, ex, y - fs * 0.15); y += fs * 1.2; }); }
  c.restore();
}
const CW = 420, CH = 230;
const cache = new Map();
function imgCartaz(o) {
  const chave = JSON.stringify([o.cartaz, o.cor, o.nome, o.ceo]); const q = cache.get(o.sala); if (q && q.chave === chave) return q.cv;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; cartaz(cv.getContext('2d'), CW, CH, o); cache.set(o.sala, { chave, cv }); return cv;
}
// lugar na parede de cima da sala: o cartaz cobre os quadros dessa parte da parede (ele é mais importante), mas fica
// longe da porta e de móvel encostado na parede, perto do meio da sala
function lugar(m, sala) {
  m._cartazes = m._cartazes || {}; if (sala in m._cartazes) return m._cartazes[sala];
  const z = (m.zones || []).find((q) => q.name === sala), C = window.SALINHA_CENA; let best = null;
  if (z) {
    const y = z.y - 1, g = m.g, P = C && C.portasDe ? C.portasDe(m) : [], parede = (v) => v === 1 || (v >= 10 && v <= 13), chao = (v) => v === 0 || v === 7 || v === 19;
    const livre = (x) => parede((g[y] || [])[x]) && chao((g[z.y] || [])[x]) && !P.some((d) => (d.v ? Math.abs(d.x - x) < 1 && y >= d.y - 1 && y <= d.y + d.n : Math.abs(d.y - y) < 1 && x >= d.x - 1 && x <= d.x + d.n));
    const cx = z.x + z.w / 2;
    for (const n of [3, 2]) {
      for (let x = z.x; x <= z.x + z.w - n; x++) { let ok = true; for (let i = 0; i < n; i++) if (!livre(x + i)) { ok = false; break; } if (!ok) continue; const d = Math.abs(x + n / 2 - cx); if (!best || d < best.d) best = { x: x + n / 2, y, d, w: n === 3 ? 2.3 : 1.7 }; }
      if (best) break;
    }
  }
  return (m._cartazes[sala] = best);
}
function desenha(c, m, ox, oy, s) {
  if (!lista.length || !m || !m.g) return;
  for (const o of lista) {
    if (!o.cartaz) continue; const L = lugar(m, o.sala); if (!L) continue;
    const w = L.w * s, h = w * CH / CW, x0 = ox + L.x * s - w / 2, y0 = oy + (L.y + 0.06) * s;
    if (x0 > c.canvas.width || y0 > c.canvas.height || x0 + w < 0 || y0 + h < 0) continue;
    const b = Math.max(2, s * 0.045);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x0 - b + s * 0.03, y0 - b + s * 0.05, w + b * 2, h + b * 2);
    c.fillStyle = '#3b2a1a'; c.fillRect(x0 - b, y0 - b, w + b * 2, h + b * 2);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(imgCartaz(o), x0, y0, w, h);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.save(); c.translate(x0 + w / 2, y0 - b * 0.6); c.rotate(-0.04); c.fillRect(-w * 0.12, -b * 0.9, w * 0.24, b * 1.8); c.restore();
    c.restore();
  }
}
function gancho() { const C = window.SALINHA_CENA; if (!C || !C.over || C._esc) return; C._esc = 1; const antes = C.over; C.over = function (c, m, ox, oy, s) { antes.apply(this, arguments); try { desenha(c, m, ox, oy, s); } catch (e) {} }; }
gancho(); setTimeout(gancho, 1700);
// o letreiro "Área privada · sala" no alto da tela também mostra o nome do time
setInterval(() => { const ze = $('#zone'); if (!ze || ze.hidden || !ze.dataset.z) return; const b = ze.querySelector('b'), n = window.SALINHA_NOME_SALA(ze.dataset.z); if (b && b.textContent !== n) b.textContent = n; }, 600);

// ---------- a porta: "só o time entra" (planos.js pergunta aqui quais salas ficam fechadas) ----------
const trancadas = () => { if (dono()) return []; const c = minhaConta(); return lista.filter((o) => o.so_time && !(o.membros || []).some((q) => q.conta === c)).map((o) => ({ sala: o.sala, nome: nomeTime(o) })); };

// ---------- avisos ----------
let aviso = null;
function tiraAviso() { if (aviso) { aviso.remove(); aviso = null; } }
function chip(txt, botoes) {
  const game = $('#game'); if (!game || game.hidden) return; tiraAviso();
  aviso = el('div'); aviso.id = 'escAviso'; aviso.append(el('span', null, txt));
  botoes.forEach(([t, f, cls]) => { const b = el('button', cls || '', t); b.type = 'button'; b.onclick = () => { tiraAviso(); f(); }; aviso.append(b); });
  const x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar'); x.onclick = tiraAviso; aviso.append(x); game.append(aviso);
  clearTimeout(chip.t); chip.t = setTimeout(tiraAviso, 20000);
}
const irPara = (sala) => { const z = zona(sala); if (z && S.goToZone) { J.aberto && J.aberto() && J.fechar(); S.goToZone(z); S.toast('Indo para ' + (window.SALINHA_NOME_SALA(sala) || sala) + '…', 2500); } else S.toast('Essa sala não está neste andar.'); };
function bemVindo(novo) {
  const ms = meus(); if (!ms.length || dono()) return;
  const o = ms[0], chave = 'salinha.escAviso:' + pid() + ':' + o.sala;
  if (!novo && sessionStorage.getItem(chave)) return; sessionStorage.setItem(chave, '1');
  chip((novo ? '🎉 Você entrou no ' : '🏢 Você é do ') + nomeTime(o) + '. O escritório do time é a sala ' + rotulo(o.sala) + '.', [['Ir pra lá', () => irPara(o.sala), 'ok']]);
}
function convite() {
  if (window.SALINHA_NOVATO || !dono() || lista.length || store.get('escConvite', 0)) return; if (document.querySelector('#ttCaixa,#ttMenu')) { setTimeout(convite, 20000); return; } store.set('escConvite', 1);
  chip('🆕 Agora dá para separar um escritório para cada time, com nome na porta e cartaz na parede.', [['Ver como', () => { const E = window.SALINHA_EQUIPE; if (E) E.abrePainel('Escritórios'); }, 'ok']]);
}
S.on('enter', () => { tiraAviso(); lista = []; carregado = false; cache.clear(); busca().then(() => setTimeout(() => { bemVindo(false); convite(); }, 2600)); });
S.on('msg', (d) => {
  if (!d || d.k !== 'esc') return; const antes = meus().map((o) => o.sala);
  busca().then(() => { const agora = meus().filter((o) => !antes.includes(o.sala)); if (agora.length) bemVindo(true); });
});

// ---------- a aba Escritórios ----------
let painel = null;
const css = el('style'); css.textContent = `
#escAviso{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:23;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px);padding:10px 10px 10px 16px;border-radius:20px;background:rgba(20,22,31,.94);color:#f3f1ea;font:800 14px/1.35 Nunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)}
#escAviso{width:max-content}#escAviso span{max-width:440px}@media (max-width:760px){#escAviso{flex-wrap:nowrap;gap:8px;width:calc(100vw - 24px);max-width:420px;padding:7px 6px 7px 12px;border-radius:16px;font:800 12.5px/1.3 Nunito,system-ui,sans-serif;text-align:left}#escAviso span{flex:1;min-width:0}#escAviso button{padding:7px 10px;font-size:12.5px;white-space:nowrap}#escAviso button.x{padding:4px 6px}}#escAviso button{border:0;border-radius:12px;padding:8px 13px;font:900 13.5px Nunito,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.1);color:#f3f1ea}#escAviso button.ok{background:#f2b84b;color:#231a05;box-shadow:0 3px 0 #b97f1c}#escAviso button.x{background:none;color:#9aa0b8;padding:6px 8px}
.es-intro{padding:12px 14px;border-radius:16px;background:rgba(242,184,75,.12);border:1px solid rgba(242,184,75,.35);font-size:13.5px;line-height:1.5;font-weight:700;color:#e6e7ee}
.es-intro b{color:#f2b84b}.es-intro ol{margin:6px 0 8px;padding-left:20px}.es-intro li{margin:3px 0}
.es-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;max-height:min(54vh,480px);overflow-y:auto;padding:2px}
.es-sala{display:flex;flex-direction:column;gap:7px;padding:11px 12px;border-radius:16px;background:rgba(255,255,255,.05);border-left:5px solid var(--c,#5a6078)}
.es-sala.livre{border-left-color:rgba(255,255,255,.12)}.es-sala .top{display:flex;align-items:center;gap:8px}.es-sala .top b{font:900 15px Nunito,system-ui,sans-serif;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.es-sala small{color:#9aa0b8;font-weight:800;font-size:12px}.es-sala .tags{display:flex;flex-wrap:wrap;gap:4px}.es-sala .tags i{font-style:normal;font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:9px;background:rgba(255,255,255,.08);color:#cfd3e4}
.es-sala canvas{width:100%;max-width:320px;border-radius:6px;border:3px solid #3b2a1a;display:block}.es-sala .acoes{display:flex;gap:6px;flex-wrap:wrap}.es-sala .acoes .jg-bt{padding:6px 11px;font-size:12.5px}
.es-ed{display:flex;flex-direction:column;gap:12px;max-height:min(60vh,560px);overflow-y:auto;padding-right:4px}
.es-ed label.campo{display:flex;flex-direction:column;gap:5px;font-weight:900;font-size:13px;color:#e6e7ee}.es-ed label.campo small{color:#9aa0b8;font-weight:700}
.es-ed input[type=text]{border:0;border-radius:12px;padding:10px 12px;font:800 14.5px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.08);color:#f3f1ea;outline:none}.es-ed input[type=text]:focus{box-shadow:0 0 0 2px #f2b84b}
.es-fila{display:flex;flex-wrap:wrap;gap:6px}.es-cor{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer;padding:0}.es-cor.on{border-color:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.4)}
.es-emo{width:38px;height:38px;border-radius:11px;border:0;background:rgba(255,255,255,.07);font-size:20px;cursor:pointer;padding:0}.es-emo.on{background:#f2b84b}
.es-op{border:0;border-radius:11px;padding:7px 11px;background:rgba(255,255,255,.07);color:#e6e7ee;font:800 12.5px Nunito,system-ui,sans-serif;cursor:pointer}.es-op.on{background:#f2b84b;color:#231a05}
.es-tg{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);cursor:pointer;font-weight:800;font-size:13.5px;line-height:1.4}.es-tg input{margin-top:3px;accent-color:#f2b84b;width:17px;height:17px;flex:none}.es-tg small{display:block;color:#9aa0b8;font-weight:700;font-size:12px}
.es-prev{display:flex;justify-content:center;padding:14px;border-radius:14px;background:#6d5844}.es-prev canvas{width:min(100%,340px);border:6px solid #3b2a1a;box-shadow:0 6px 16px rgba(0,0,0,.35)}
.es-sec{font:900 14px Nunito,system-ui,sans-serif;color:#f2b84b;margin-top:4px}
`;
document.head.append(css);

function miniCartaz(o) { const cv = el('canvas'); cv.width = CW; cv.height = CH; cartaz(cv.getContext('2d'), CW, CH, o); return cv; }
function pessoasConhecidas(o) {
  const mapa = new Map(); (o.membros || []).forEach((q) => mapa.set(q.conta, q.nome));
  const E = window.SALINHA_EQUIPE; try { ((E && E.pessoas && E.pessoas()) || []).forEach((q) => { if (q.conta && !mapa.has(q.conta)) mapa.set(q.conta, q.nome); }); } catch (e) {}
  const eu = S.me(); if (eu && minhaConta() && !mapa.has(minhaConta())) mapa.set(minhaConta(), eu.name);
  S.peers.forEach((p) => { const c = p.meta && p.meta.cid; if (!p.bot && c && !mapa.has(c)) mapa.set(c, p.name); });
  return [...mapa.entries()].map(([conta, nome]) => ({ conta, nome })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function tela(pag) {
  const area = el('div', 'eq-pag'); pag.append(area); let edit = null, vivo = true;
  const ui = {
    pinta() {
      if (!vivo || !area.isConnected) { vivo = false; if (painel === ui) painel = null; return; }
      area.textContent = ''; if (edit) return editor(edit);
      if (!carregado) { area.append(el('div', 'eq-vazio', 'Carregando os escritórios…')); return; }
      if (dono()) return listaDono(); return listaTime();
    }
  };
  painel = ui;
  function intro(forcar) {
    if (!forcar && store.get('escIntro', 0)) return null; const d = el('div', 'es-intro');
    d.innerHTML = '<b>Como funciona</b><ol><li>Escolha uma sala e toque em <b>Arrumar</b>.</li><li>Dê o <b>nome do time</b> (ele vai para a placa da porta) e marque <b>quem é do time</b>. Cada pessoa recebe um aviso com o caminho até a sala.</li><li>Crie o <b>cartaz</b>: ele fica pendurado na parede da sala.</li></ol>Dicas: marque uma sala como <b>👑 escritório do CEO</b>; e ligue <b>Só o time entra</b> para a porta ficar fechada para quem é de fora.';
    const ok = bt('Entendi', 'ouro', () => { store.set('escIntro', 1); d.remove(); }); ok.style.marginTop = '8px'; d.append(el('br'), ok); return d;
  }
  function listaDono() {
    const m = S.map(), zs = ((m && m.zones) || []).filter((z) => z.name); const i = intro(false); if (i) area.append(i);
    const topo = el('div', 'jg-acoes'); topo.style.justifyContent = 'flex-start';
    topo.append(el('p', 'fraco', lista.length ? lista.length + ' de ' + zs.length + ' salas com time.' : 'Nenhuma sala separada ainda. Comece pela sala do time que mais usa o escritório.'));
    if (store.get('escIntro', 0)) { const aj = bt('❓ Como funciona', '', () => { const q = intro(true); if (q) area.prepend(q); aj.remove(); }); aj.style.marginLeft = 'auto'; topo.append(aj); }
    area.append(topo);
    const L = el('div', 'es-lista'); area.append(L);
    zs.slice().sort((a, b) => (daSala(b.name) ? 1 : 0) - (daSala(a.name) ? 1 : 0)).forEach((z) => {
      const o = daSala(z.name), c = el('div', 'es-sala' + (o ? '' : ' livre')); if (o) c.style.setProperty('--c', o.cor);
      const top = el('div', 'top'); top.append(el('b', null, o ? (o.ceo ? '👑 ' : '') + nomeTime(o) : z.name)); c.append(top);
      c.append(el('small', null, o ? 'Sala: ' + z.name : 'Livre · sem time'));
      if (o) {
        const tags = el('div', 'tags'); const n = (o.membros || []).length;
        tags.append(el('i', null, n ? '👥 ' + (o.membros || []).slice(0, 3).map((q) => q.nome.split(' ')[0]).join(', ') + (n > 3 ? ' +' + (n - 3) : '') : '👥 ninguém ainda'));
        if (o.so_time) tags.append(el('i', null, '🔒 só o time entra')); c.append(tags);
        if (o.cartaz) c.append(miniCartaz(o));
      }
      const ac = el('div', 'acoes'); ac.append(bt(o ? '✏️ Arrumar' : '➕ Dar para um time', 'ouro', () => { edit = o ? JSON.parse(JSON.stringify(o)) : { sala: z.name, nome: '', cor: CORES[lista.length % CORES.length], ceo: false, so_time: false, membros: [], cartaz: null, novo: 1 }; ui.pinta(); }), bt('Ir até lá', '', () => irPara(z.name)));
      c.append(ac); L.append(c);
    });
    if (!zs.length) L.append(el('div', 'eq-vazio', 'Este andar não tem salas com nome.'));
  }
  function listaTime() {
    const ms = meus();
    if (ms.length) ms.forEach((o) => { const d = el('div', 'es-sala'); d.style.setProperty('--c', o.cor); d.append(el('b', null, (o.ceo ? '👑 ' : '') + 'Seu time: ' + nomeTime(o)), el('small', null, 'Escritório: sala ' + o.sala)); if (o.cartaz) d.append(miniCartaz(o)); const ac = el('div', 'acoes'); ac.append(bt('Ir pro meu escritório', 'ouro', () => irPara(o.sala))); d.append(ac); area.append(d); });
    else area.append(el('div', 'eq-vazio', lista.length ? 'Você ainda não está em nenhum time. Quem coloca as pessoas nos times é o dono do prédio' + (minhaConta() ? '.' : ' (e para isso você precisa entrar com a sua conta).') : 'O dono ainda não separou os escritórios dos times.'));
    const outros = lista.filter((o) => !ms.includes(o)); if (!outros.length) return;
    area.append(el('div', 'es-sec', 'Os times do prédio'));
    const L = el('div', 'es-lista'); area.append(L);
    outros.forEach((o) => { const d = el('div', 'es-sala'); d.style.setProperty('--c', o.cor); const top = el('div', 'top'); top.append(el('b', null, (o.ceo ? '👑 ' : '') + nomeTime(o))); d.append(top, el('small', null, 'Sala ' + o.sala + ((o.membros || []).length ? ' · ' + (o.membros || []).map((q) => q.nome.split(' ')[0]).join(', ') : '') + (o.so_time ? ' · 🔒 só o time' : ''))); const ac = el('div', 'acoes'); if (!o.so_time) ac.append(bt('Ir até lá', '', () => irPara(o.sala))); d.append(ac); L.append(d); });
  }
  function editor(o) {
    const ed = el('div', 'es-ed'); area.append(ed);
    ed.append(el('p', null, (o.novo ? 'Separando a sala ' : 'Arrumando a sala ') + rotulo(o.sala) + '. A placa da porta e o cartaz mudam assim que você salvar.'));
    // nome
    const lNome = el('label', 'campo'), iNome = el('input'); iNome.type = 'text'; iNome.maxLength = 28; iNome.placeholder = 'Ex.: Time de Vendas'; iNome.value = o.nome || '';
    lNome.append('Nome do time', el('small', null, 'Aparece na placa da porta no lugar de "' + rotulo(o.sala) + '".'), iNome); ed.append(lNome);
    // cor
    const fCor = el('div', 'es-fila'); CORES.forEach((cor) => { const b = el('button', 'es-cor' + (o.cor === cor ? ' on' : '')); b.type = 'button'; b.style.background = cor; b.setAttribute('aria-label', 'Cor ' + cor); b.onclick = () => { o.cor = cor; [...fCor.children].forEach((x) => x.classList.toggle('on', x === b)); prev(); }; fCor.append(b); });
    const lCor = el('label', 'campo'); lCor.append('Cor do time', fCor); ed.append(lCor);
    // chaves
    const tg = (txt, sub, chave) => { const l = el('label', 'es-tg'), i = el('input'), t = el('span'); i.type = 'checkbox'; i.checked = !!o[chave]; i.onchange = () => { o[chave] = i.checked; prev(); }; t.append(txt, el('small', null, sub)); l.append(i, t); return l; };
    ed.append(tg('👑 Este é o meu escritório de CEO', 'Só um por prédio. A placa ganha a coroa.', 'ceo'), tg('🔒 Só o time entra', 'Para quem é de fora, a porta fica fechada. Você, como dono, sempre entra.', 'so_time'));
    // pessoas
    ed.append(el('div', 'es-sec', 'Quem é do time'));
    const fP = el('div', 'es-fila'), gente = pessoasConhecidas(o); o.membros = o.membros || [];
    gente.forEach((q) => { const on = () => o.membros.some((x) => x.conta === q.conta), b = el('button', 'es-op' + (on() ? ' on' : ''), (on() ? '✓ ' : '') + q.nome); b.type = 'button'; b.onclick = () => { if (on()) o.membros = o.membros.filter((x) => x.conta !== q.conta); else o.membros.push(q); b.classList.toggle('on', on()); b.textContent = (on() ? '✓ ' : '') + q.nome; }; fP.append(b); });
    ed.append(fP, el('p', 'fraco', gente.length ? 'Aparecem aqui as pessoas com cargo e as que estão no prédio agora (com conta). Quem entra sem conta não pode ser colocado num time.' : 'Ninguém com conta por aqui ainda. Quando o time entrar com a conta (ou receber um cargo), os nomes aparecem aqui.'));
    // cartaz
    ed.append(el('div', 'es-sec', 'Cartaz do time'));
    const temCartaz = tg('🖼️ Pendurar um cartaz na parede da sala', 'Ele aparece no mapa, na parede de cima da sala.', '_c'); const ck = temCartaz.querySelector('input'); ck.checked = !!o.cartaz; ed.append(temCartaz);
    const box = el('div'); box.style.cssText = 'display:flex;flex-direction:column;gap:10px'; ed.append(box);
    const k = o.cartaz ? Object.assign({}, o.cartaz) : { titulo: '', frase: '', emoji: '🚀', estilo: 'cor' };
    const pv = el('div', 'es-prev'), cv = el('canvas'); cv.width = CW; cv.height = CH; pv.append(cv);
    const iTit = el('input'), iFr = el('input'); iTit.type = iFr.type = 'text'; iTit.maxLength = 28; iFr.maxLength = 70; iTit.placeholder = 'Usa o nome do time'; iFr.placeholder = 'Ex.: Meta batida é rotina'; iTit.value = k.titulo || ''; iFr.value = k.frase || '';
    const lT = el('label', 'campo'), lF = el('label', 'campo'); lT.append('Título', iTit); lF.append('Frase do time', el('small', null, 'Opcional: um lema, a meta do mês, o grito de guerra.'), iFr);
    const fE = el('div', 'es-fila'); EMOJIS.forEach((e) => { const b = el('button', 'es-emo' + (k.emoji === e ? ' on' : ''), e); b.type = 'button'; b.onclick = () => { k.emoji = k.emoji === e ? '' : e; [...fE.children].forEach((x) => x.classList.toggle('on', x.textContent === k.emoji)); prev(); }; fE.append(b); });
    const fS = el('div', 'es-fila'); ESTILOS.forEach(([id, rot]) => { const b = el('button', 'es-op' + (k.estilo === id ? ' on' : ''), rot); b.type = 'button'; b.onclick = () => { k.estilo = id; [...fS.children].forEach((x) => x.classList.toggle('on', x === b)); prev(); }; fS.append(b); });
    const lE = el('label', 'campo'), lS = el('label', 'campo'); lE.append('Símbolo', fE); lS.append('Estilo', fS);
    box.append(pv, lT, lF, lE, lS);
    const atual = () => ({ sala: o.sala, nome: iNome.value.trim(), cor: o.cor, ceo: o.ceo, so_time: o.so_time, cartaz: ck.checked ? { titulo: iTit.value.trim(), frase: iFr.value.trim(), emoji: k.emoji, estilo: k.estilo } : null });
    function prev() { box.style.display = ck.checked ? 'flex' : 'none'; const a = atual(); if (ck.checked) cartaz(cv.getContext('2d'), CW, CH, a); }
    [iNome, iTit, iFr].forEach((i) => { i.addEventListener('input', prev); i.addEventListener('keydown', (e) => e.stopPropagation()); i.addEventListener('keyup', (e) => e.stopPropagation()); });
    ck.onchange = prev; prev();
    // botões
    const ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-start';
    const salvar = bt('Salvar', 'ouro', async () => {
      const a = atual(); if (!a.nome && !a.ceo) { iNome.focus(); S.toast('Dê um nome para o time (ou marque como escritório do CEO).'); return; }
      salvar.disabled = true; const antes = (daSala(o.sala) || {}).membros || [];
      try {
        const r = await rpc('salinha_escritorio_salvar', { p_id: pid(), p_token: token(), p_sala: o.sala, p_dados: Object.assign(a, { membros: o.membros }) });
        if (!r || !r.ok) { S.toast(r && r.erro === 'dono' ? 'Só o dono do prédio, neste aparelho, pode mudar os escritórios.' : 'Não consegui salvar agora.'); salvar.disabled = false; return; }
        const novos = o.membros.filter((q) => !antes.some((x) => x.conta === q.conta)).length;
        edit = null; tiraAviso(); await busca(); S.send({ k: 'esc' });
        S.toast('Pronto: a sala ' + rotulo(o.sala) + ' agora é ' + (a.ceo && !a.nome ? 'o escritório do CEO' : 'do ' + (a.nome || 'CEO')) + '.' + (a.cartaz ? ' O cartaz já está na parede.' : '') + (novos ? ' Avisei ' + novos + (novos > 1 ? ' pessoas' : ' pessoa') + ' do time.' : ''), 6500);
      } catch (e) { S.toast('Não consegui salvar agora.'); salvar.disabled = false; }
    });
    ac.append(salvar, bt('Cancelar', '', () => { edit = null; ui.pinta(); }));
    if (!o.novo) ac.append(bt('Liberar a sala', 'verm', async () => {
      if (!confirm('Tirar o time da sala ' + rotulo(o.sala) + '? O nome da porta volta ao original e o cartaz sai da parede.')) return;
      try { const r = await rpc('salinha_escritorio_salvar', { p_id: pid(), p_token: token(), p_sala: o.sala, p_dados: null }); if (!r || !r.ok) { S.toast('Não consegui agora.'); return; } edit = null; await busca(); S.send({ k: 'esc' }); S.toast('A sala ' + o.sala + ' ficou livre.'); } catch (e) { S.toast('Não consegui agora.'); }
    }));
    area.append(ac); setTimeout(() => iNome.focus({ preventScroll: true }), 50);
  }
  ui.pinta(); if (!carregado) busca();
  return ui;
}

(window.SALINHA_EQUIPE_ABAS = window.SALINHA_EQUIPE_ABAS || []).push({ nome: 'Escritórios', fim: 1, ver: () => online && !!pid() && (dono() || lista.length > 0), tela });

window.SALINHA_ESC = { lista: () => lista, trancadas, busca, irPara, meus };
})();
