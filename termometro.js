// 🌡️ Termômetro da meta do mês, em cima do palco do auditório, do lado do telão de vendas.
// Enche ao vivo com as vendas do mês (as mesmas do telão) em relação à meta que o dono define. Em 50%, 75% e 100%
// cai confete na tela de todo mundo, com fanfarra. O dono pode esconder os valores em reais e mostrar só a porcentagem.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || window.SALINHA_TERMO) return; window.SALINHA_TERMO = 1;
const O = window.SALINHA_OBJ = window.SALINHA_OBJ || { defs: {} };
const { el } = S, { TIPOS, bt } = J;
let dados = null, nivel = 0, quando = 0;
const meta = () => (dados && dados.metas && +dados.metas.mes) || 0;
const total = () => (dados && dados.mes && +dados.mes.c) || 0;
const pct = () => (meta() ? total() / meta() * 100 : 0);
const oculta = () => !!(dados && dados.metas && dados.metas.oculta);
const moeda = (cent, curto) => { const v = (cent || 0) / 100; try { return curto && v >= 10000 ? 'R$ ' + new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(v) : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: (dados && dados.moeda) || 'BRL', maximumFractionDigits: v >= 1000 ? 0 : 2 }).format(v); } catch (e) { return 'R$ ' + Math.round(v); } };
const mesChave = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };

O.defs.termo = {
  tipo: 'termo',
  lugares(m) {
    if (m.id === 'sede') return [{ x: 60, y: 17, bloqueia: 1, px: 60.5, py: 18.4 }];       // no palco, à direita do telão
    const z = (m.zones || []).find((q) => /audit|palco/i.test(q.name)); if (!z) return [];
    const L = O.livreEncostado(m, z, []); if (!L.length) return []; const [x, y] = L[L.length - 1]; return [{ x, y, bloqueia: 1 }];
  },
  desenha(c, m, o, t) {
    const x = o.x + 0.5, y = o.y, p = pct(), alvo = Math.min(1, p / 100);
    nivel += (alvo - nivel) * 0.04; if (Math.abs(alvo - nivel) < 0.001) nivel = alvo;
    const topo = y - 1.5, fundo = y + 0.42, H = fundo - topo, cheio = p >= 100;
    O.sombra(c, x, y + 0.94, 0.95);
    // placa de madeira
    const g = c.createLinearGradient(x - 0.42, 0, x + 0.42, 0); g.addColorStop(0, '#6b4524'); g.addColorStop(0.5, '#8a5a2f'); g.addColorStop(1, '#6b4524');
    c.fillStyle = g; O.redondo(c, x - 0.42, topo - 0.2, 0.84, H + 0.7, 0.12); c.fill();
    c.strokeStyle = '#4a2f18'; c.lineWidth = 0.03; c.stroke();
    // pé
    c.fillStyle = '#4a2f18'; c.fillRect(x - 0.3, y + 0.86, 0.6, 0.08);
    // marcas 25/50/75/100
    [0.25, 0.5, 0.75, 1].forEach((f) => { const yy = fundo - f * H; c.fillStyle = f <= p / 100 + 0.0001 ? '#ffd066' : 'rgba(255,240,210,.7)'; c.fillRect(x + 0.17, yy - 0.015, f === 1 ? 0.18 : 0.12, 0.03); });
    // tubo de vidro
    c.fillStyle = 'rgba(255,255,255,.92)'; O.redondo(c, x - 0.13, topo, 0.26, H + 0.1, 0.13); c.fill();
    const cor = cheio ? '#ffb020' : '#e5484d';
    if (nivel > 0.002) { c.fillStyle = cor; O.redondo(c, x - 0.085, fundo - nivel * H, 0.17, nivel * H + 0.1, 0.085); c.fill(); }
    // bulbo
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x, y + 0.62, 0.29, 0, 7); c.fill();
    c.fillStyle = cor; c.beginPath(); c.arc(x, y + 0.62, 0.23, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; O.redondo(c, x - 0.07, topo + 0.08, 0.035, H - 0.12, 0.018); c.fill();
    // estrela no topo (brilha quando bate)
    const br = cheio ? 0.75 + 0.25 * Math.sin(t / 220) : 0.55;
    c.save(); c.translate(x, topo - 0.06); c.fillStyle = cheio ? '#ffd066' : '#cfa66a'; c.globalAlpha = br; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 - 1.5708, r = i % 2 ? 0.075 : 0.17; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore();
    if (cheio) for (let i = 0; i < 6; i++) { const a = t / 600 + i, rr = 0.35 + 0.1 * Math.sin(t / 300 + i); c.fillStyle = 'rgba(255,230,140,' + (0.5 + 0.5 * Math.sin(t / 200 + i * 2)).toFixed(2) + ')'; c.beginPath(); c.arc(x + Math.cos(a) * rr, topo + 0.3 + Math.sin(a) * rr, 0.025, 0, 7); c.fill(); }
    // números
    const temMeta = meta() > 0;
    O.texto(c, temMeta ? Math.floor(p) + '%' : '?', x, y + 0.62, { tam: temMeta && p >= 100 ? 0.17 : 0.2, cor: '#fff', peso: 900 });
    O.texto(c, 'Meta do mês', x, y + 1.14, { tam: 0.18, fundo: 'rgba(20,22,31,.85)', cor: '#ffd066', peso: 900, minZoom: 26 });
    const me = S.me();
    if (temMeta && me && Math.hypot(me.x - x, me.y - y) < 9) {
      const txt = oculta() ? (p >= 100 ? 'Meta batida! 🎉' : 'faltam ' + Math.max(0, 100 - Math.floor(p)) + '%') : moeda(total(), true) + ' de ' + moeda(meta(), true);
      O.texto(c, txt, x, y + 1.46, { tam: 0.16, fundo: 'rgba(20,22,31,.75)', cor: '#f3f1ea', peso: 800, minZoom: 26 });
    }
  }
};

function marcos(p) { return p >= 100 ? 100 : p >= 75 ? 75 : p >= 50 ? 50 : 0; }
function confere() {
  if (!meta()) return; const k = 'salinha.termo:' + O.pid() + ':' + mesChave(), antes = localStorage.getItem(k), m = marcos(pct());
  if (antes == null) { localStorage.setItem(k, String(m)); return; }
  if (m > +antes) {
    localStorage.setItem(k, String(m)); O.confete(m === 100 ? 180 : 110);
    O.som(m === 100 ? [[523, 0, 0.3], [659, 0.15, 0.3], [784, 0.3, 0.3], [1047, 0.45, 0.9]] : [[659, 0, 0.3], [784, 0.15, 0.3], [988, 0.3, 0.6]]);
    O.aviso(m === 100 ? '🏆 META DO MÊS BATIDA! Parabéns, time!' : '🌡️ O time chegou a ' + m + '% da meta do mês!', [['Ver o termômetro', () => { const ob = O.lista(S.map()).find((o) => o.k === 'termo'); if (ob) O.irPara(ob.x, ob.y + 2, 'o auditório'); }, 'ok']], 15000, '#ffd066');
  }
}
async function busca() {
  if (!O.online || !O.pid() || !O.rpc) return;
  try { const r = await O.rpc('salinha_vendas', { p_id: O.pid() }); if (r && r.mes) { dados = r; quando = Date.now(); confere(); if (aberto) aberto(); } } catch (e) {}
}
S.on('enter', () => { dados = null; nivel = 0; setTimeout(busca, 2000); });
setInterval(() => { const g = document.querySelector('#game'); if (g && !g.hidden) busca(); }, 45000);

let aberto = null;
TIPOS.termo = {
  nome: 'Meta do mês', icone: '🌡️', acao: 'Ver a meta do mês', sub: 'O termômetro enche com as vendas do mês.', largura: 480, raio: 2.4,
  novo: () => ({}),
  monta(corpo) {
    const pinta = () => {
      corpo.textContent = '';
      if (!O.online || !O.pid()) { corpo.append(el('p', 'ob-nota', 'Funciona nos prédios criados online.')); return; }
      if (!dados) { corpo.append(el('p', 'ob-nota', 'Carregando as vendas…')); return; }
      const p = pct(), dono = O.dono(), mostra = dono || !oculta();
      const c = el('div', 'ob-card');
      if (meta()) {
        c.append(el('div', 'ob-grande', Math.floor(p) + '% da meta'));
        const barra = el('div'); barra.style.cssText = 'height:14px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden';
        const f = el('div'); f.style.cssText = 'height:100%;border-radius:999px;width:' + Math.min(100, p).toFixed(1) + '%;background:' + (p >= 100 ? 'linear-gradient(90deg,#ffd066,#ffb020)' : 'linear-gradient(90deg,#ff7a6e,#e5484d)'); barra.append(f); c.append(barra);
        if (mostra) c.append(el('p', null, moeda(total()) + ' de ' + moeda(meta()) + ' · ' + (dados.mes.n || 0) + ((dados.mes.n || 0) === 1 ? ' venda' : ' vendas') + ' no mês'));
        const hoje = new Date(), fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate(), dias = fim - hoje.getDate() + 1, falta = Math.max(0, meta() - total());
        if (falta > 0 && mostra) c.append(el('p', 'ob-nota', 'Faltam ' + moeda(falta) + ' em ' + dias + (dias === 1 ? ' dia' : ' dias') + ': dá ' + moeda(falta / dias) + ' por dia.'));
        else if (falta <= 0) c.append(el('p', null, '🏆 Meta batida! Tudo o que entrar agora é lucro extra.'));
        const ms = el('div', 'ob-linha'); [50, 75, 100].forEach((v) => { const b = el('span', 'ob-op' + (p >= v ? ' on' : ''), (p >= v ? '✓ ' : '') + v + '%'); ms.append(b); }); c.append(ms);
      } else c.append(el('b', null, dono ? 'Defina a meta do mês para o termômetro começar a encher.' : 'O dono ainda não definiu a meta do mês.'));
      corpo.append(c);
      if (!dados.ligado) corpo.append(el('p', 'ob-nota', 'As vendas chegam pelo telão do auditório. Enquanto o telão não estiver ligado à sua plataforma (Hotmart, Kiwify, Eduzz…), o termômetro fica parado.'));
      if (dono) {
        const k = el('div', 'ob-card'), inp = el('input'); inp.type = 'number'; inp.min = '0'; inp.step = '100'; inp.placeholder = 'Ex.: 100000'; inp.value = meta() ? String(Math.round(meta() / 100)) : '';
        const lb = el('label', 'ob-linha'), ck = el('input'); ck.type = 'checkbox'; ck.checked = !oculta(); ck.style.cssText = 'width:18px;height:18px;accent-color:#f2b84b'; lb.append(ck, el('span', null, 'Mostrar os valores em reais para o time')); lb.style.cssText = 'font-weight:800;font-size:13.5px;cursor:pointer;flex-wrap:nowrap';
        const sv = bt('Salvar meta', 'ouro', async () => {
          const v = Object.assign({}, dados.metas || {}, { mes: Math.max(0, Math.round(Number(inp.value) || 0)) * 100, oculta: !ck.checked });
          sv.disabled = true;
          try { const r = await O.rpc('salinha_supremo_salvar', { p_id: O.pid(), p_token: O.token(), p_metas: v }); if (r && r.ok) { localStorage.removeItem('salinha.termo:' + O.pid() + ':' + mesChave()); S.toast('Meta salva. O termômetro já está marcando.'); await busca(); pinta(); } else S.toast('Só o dono do prédio, neste aparelho, pode mudar a meta.'); } catch (e) { S.toast('Não consegui salvar agora.'); }
          sv.disabled = false;
        });
        const ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-end'; ac.append(sv);
        k.append(el('b', null, '⚙️ Só você vê isto (dono)'), O.campo('Meta de vendas do mês (R$)', inp, 'A mesma meta do mês do telão.'), lb, ac); corpo.append(k);
      }
      corpo.append(el('p', 'ob-nota', 'Em 50%, 75% e 100% cai confete na tela de todo mundo.'));
    };
    aberto = pinta; pinta(); if (!dados || Date.now() - quando > 15000) busca();
    return { pinta, fecha: () => { aberto = null; } };
  }
};
O.mudou && O.mudou();
})();
