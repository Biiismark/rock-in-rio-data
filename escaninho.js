// 📬 Escaninho de recados nas mesas. Cada mesa com cadeira ganha uma caixinha de correio. A pessoa escolhe a sua mesa
// ("esta é a minha mesa") e os outros deixam recado nela, mesmo com ela fora do escritório. Quando ela chega,
// a bandeirinha está levantada e aparece o aviso "Você tem recados". Precisa estar com a conta (os recados são só dela).
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || window.SALINHA_ESCANINHO) return; window.SALINHA_ESCANINHO = 1;
const O = window.SALINHA_OBJ = window.SALINHA_OBJ || { defs: {} };
const { el } = S, { TIPOS, bt } = J;
const DESK = 2, CHAIR = 3;
let mesas = new Map(), meus = [], buscou = false;
const chave = (mapa, mesa) => mapa + '|' + mesa;
const minhaMesa = () => { const c = O.conta(); if (!c) return null; for (const v of mesas.values()) if (v.conta === c) return v; return null; };
const ha = (d) => { const s = (Date.now() - new Date(d).getTime()) / 1000; if (s < 90) return 'agora'; if (s < 3600) return 'há ' + Math.round(s / 60) + ' min'; if (s < 86400) return 'há ' + Math.round(s / 3600) + ' h'; return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + O.hora(d); };

O.defs.caixa = {
  tipo: 'caixa',
  lugares(m) {
    if (m.cena && m.cena.gamer) return [];      // na lan house os PCs são de jogar, não mesa de trabalho
    const g = m.g, out = [], at = (x, y) => (g[y] || [])[x];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (at(x, y) !== DESK) continue; const baixo = at(x, y + 1) === CHAIR, cima = at(x, y - 1) === CHAIR; if (!baixo && !cima) continue;
      out.push({ x, y, mesa: x + ',' + y, frente: baixo, px: x + 0.5, py: baixo ? y + 1.3 : y - 0.3 });
    }
    return out;
  },
  desenha(c, m, o, t) {
    const v = mesas.get(chave(m.id, o.mesa)), novos = v ? v.novos || 0 : 0, eu = v && v.conta === O.conta();
    const x = o.x + 0.8, y = o.y + (o.frente ? 0.4 : 0.6), w = 0.3, h = 0.24, pulo = novos ? Math.abs(Math.sin(t / 260)) * 0.03 : 0;
    c.globalAlpha = v ? 1 : 0.85;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - w / 2 + 0.015, y + h / 2 - 0.005, w, 0.03);
    c.fillStyle = v ? (eu ? '#2f6fd1' : '#3d5fa8') : '#8d94a8'; c.strokeStyle = 'rgba(20,24,36,.75)'; c.lineWidth = 0.025;
    c.beginPath(); c.moveTo(x - w / 2, y + h / 2 - pulo); c.lineTo(x - w / 2, y - h / 4 - pulo); c.arc(x, y - h / 4 - pulo, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y + h / 2 - pulo); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x - w * 0.3, y - pulo, w * 0.6, 0.025);
    // bandeirinha: levantada e vermelha quando tem recado novo
    c.strokeStyle = '#c9ced9'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x + w / 2 + 0.01, y + h / 3 - pulo);
    if (novos) { c.lineTo(x + w / 2 + 0.01, y - h * 0.9 - pulo); c.stroke(); c.fillStyle = '#ff3b3b'; c.fillRect(x + w / 2 + 0.01, y - h * 0.9 - pulo, 0.09, 0.06); }
    else { c.lineTo(x + w / 2 + 0.09, y + h / 3 - pulo); c.stroke(); }
    c.globalAlpha = 1;
    const me = S.me();
    if (v && me && Math.hypot(me.x - o.x, me.y - o.y) < 3.2) O.texto(c, (novos ? '📬 ' + novos + ' · ' : '') + v.nome.split(' ')[0], o.x + 0.5, o.y - (o.frente ? 0.18 : -1.05), { tam: 0.15, fundo: eu ? 'rgba(47,111,209,.9)' : 'rgba(20,22,31,.8)', cor: '#fff', peso: 900 });
  }
};

async function buscaMesas() {
  if (!O.online || !O.pid() || !O.rpc) return;
  try { const r = await O.rpc('salinha_mesas', { p_id: O.pid() }); if (Array.isArray(r)) { mesas = new Map(r.map((v) => [chave(v.mapa, v.mesa), v])); buscou = true; } } catch (e) {}
}
async function buscaMeus() {
  if (!O.online || !O.pid() || !O.conta() || !O.rpc) { meus = []; return; }
  try { const r = await O.rpc('salinha_recados_meus', { p_id: O.pid() }, true); if (r && r.ok) meus = r.recados || []; } catch (e) {}
}
function abreMeus() { J.abrir({ k: 'caixa', id: 'caixa@meus' }); }
async function avisaNovos(chegou) {
  await buscaMeus(); const n = meus.filter((r) => !r.lido).length; if (!n) return;
  if (chegou) O.som([[1175, 0, 0.25], [1568, 0.12, 0.4]]);
  O.aviso('📬 ' + (chegou ? 'Chegou recado' + (n > 1 ? ' (' + n + ' novos)' : '') + ' de ' + meus.find((r) => !r.lido).de_nome + '.' : 'Você tem ' + n + (n === 1 ? ' recado novo' : ' recados novos') + ' no seu escaninho.'), [['Ler', abreMeus, 'ok']], 20000, '#5aa9e6');
}
S.on('enter', () => {
  mesas = new Map(); meus = []; buscou = false;
  setTimeout(async () => {
    await buscaMesas(); if (!O.conta()) return; await avisaNovos(false);
    if (!window.SALINHA_NOVATO && !minhaMesa() && !S.store.get('escaninhoDica', 0)) { S.store.set('escaninhoDica', 1); setTimeout(() => O.aviso('📬 Novo: escolha a sua mesa. Chegue perto de uma mesa, toque em Escaninho e em "Esta é a minha mesa". Aí o time pode deixar recados para você.', [], 16000, '#5aa9e6'), 4000); }
  }, 3200);
});
S.on('msg', (d) => {
  if (!d || d.k !== 'recado') return; setTimeout(buscaMesas, 500);
  if (d.para && d.para === O.conta()) setTimeout(() => avisaNovos(true), 700);
});
setInterval(buscaMesas, 75000);

TIPOS.caixa = {
  nome: 'Escaninho', icone: '📬', acao: 'Escaninho de recados', sub: 'Recados para quem senta nesta mesa.', largura: 500, raio: 1.25,
  novo: () => ({}),
  monta(corpo, mesa, sub) {
    const m = S.map(), o = mesa.id === 'caixa@meus' ? null : O.acha(mesa.id);
    let modo = null, para = null, texto = '';
    const pinta = () => {
      corpo.textContent = '';
      if (!O.online || !O.pid()) { corpo.append(el('p', 'ob-nota', 'Funciona nos prédios criados online.')); return; }
      if (!buscou) { corpo.append(el('p', 'ob-nota', 'Carregando…')); return; }
      const v = o ? mesas.get(chave(m.id, o.mesa)) : null, euConta = O.conta(), minha = !o || (v && v.conta === euConta);
      if (!euConta) { corpo.append(el('p', null, v ? 'Esta é a mesa de ' + v.nome + '.' : 'Esta mesa está livre.'), el('p', 'ob-nota', 'Para escolher a sua mesa e trocar recados, entre com a sua conta (o botão de conta fica no alto da tela). Os recados são só da pessoa.')); return; }
      if (modo === 'escrever' && para) return escrever();
      if (minha) {
        if (sub) sub.textContent = 'Seus recados' + (v || minhaMesa() ? '' : ' (você ainda não escolheu uma mesa)');
        const L = el('div', 'ob-card'); L.append(el('b', null, '📬 Seus recados'));
        if (!meus.length) L.append(el('p', 'ob-nota', 'Nenhum recado por aqui. Quando alguém deixar, a bandeirinha da caixinha sobe e você recebe um aviso.'));
        meus.forEach((r) => {
          const it = el('div', 'ob-item' + (r.lido ? '' : ' novo')), tx = el('div'), p = el('p'); p.style.cssText = 'margin:4px 0 0;white-space:pre-wrap;font-weight:700;font-size:14px;line-height:1.45;color:#e6e7ee'; p.textContent = r.texto;
          tx.append(el('b', null, (r.lido ? '' : '🔴 ') + r.de_nome), el('small', null, ha(r.em)), p); it.append(tx); it.style.alignItems = 'flex-start';
          const acs = el('div'); acs.style.cssText = 'display:flex;flex-direction:column;gap:6px';
          const dono = [...mesas.values()].find((q) => q.conta === r.de);
          if (dono) acs.append(Object.assign(bt('Responder', '', () => { para = dono; modo = 'escrever'; texto = ''; pinta(); }), { style: 'padding:7px 10px;font-size:12.5px' }));
          acs.append(Object.assign(bt('Apagar', '', async () => { try { await O.rpc('salinha_recados_marcar', { p_id: O.pid(), p_ids: [r.id], p_apagar: true }, true); meus = meus.filter((q) => q !== r); pinta(); } catch (e) {} }), { style: 'padding:7px 10px;font-size:12.5px' }));
          it.append(acs); L.append(it);
        });
        corpo.append(L);
        const novos = meus.filter((r) => !r.lido).map((r) => r.id);
        if (novos.length) O.rpc('salinha_recados_marcar', { p_id: O.pid(), p_ids: novos, p_apagar: false }, true).then(() => { meus.forEach((r) => { r.lido = true; }); S.send({ k: 'recado' }); buscaMesas(); }).catch(() => {});
        const ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-start';
        ac.append(bt('✍️ Deixar recado para alguém', '', () => { modo = 'quem'; pinta(); }));
        if (o && v) ac.append(bt('Deixar de ser a minha mesa', '', async () => { try { const x = await O.rpc('salinha_mesa_minha', { p_id: O.pid(), p_mapa: m.id, p_mesa: null, p_nome: '' }, true); if (x && x.ok) { await buscaMesas(); S.send({ k: 'recado' }); S.toast('Mesa liberada.'); pinta(); } } catch (e) {} }));
        if (!o && !minhaMesa()) corpo.append(el('p', 'ob-nota', 'Você ainda não escolheu a sua mesa: chegue perto de uma mesa livre e toque em Escaninho.'));
        corpo.append(ac); if (modo === 'quem') quem(); return;
      }
      if (v) { para = v; return escrever(); }
      // mesa livre
      if (sub) sub.textContent = 'Mesa livre';
      const c = el('div', 'ob-card'), mm = minhaMesa();
      c.append(el('b', null, 'Esta mesa está livre'), el('p', 'ob-nota', mm ? 'Sua mesa hoje é outra. Quer mudar para esta?' : 'Escolha esta como a sua mesa: o seu nome aparece na caixinha e o time pode deixar recados para você.'));
      const ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-start';
      ac.append(bt(mm ? '📬 Mudar para esta mesa' : '📬 Esta é a minha mesa', 'ouro', async () => {
        const eu = S.me();
        try { const x = await O.rpc('salinha_mesa_minha', { p_id: O.pid(), p_mapa: m.id, p_mesa: o.mesa, p_nome: eu ? eu.name : '' }, true); if (x && x.ok) { await buscaMesas(); S.send({ k: 'recado' }); S.toast('📬 Pronto, esta é a sua mesa. Os recados para você chegam aqui.', 5000); pinta(); } else S.toast(x && x.erro === 'ocupada' ? 'Alguém pegou esta mesa agora há pouco.' : 'Não consegui agora.'); } catch (e) { S.toast('Não consegui agora.'); }
      }), bt('✍️ Deixar recado para alguém', '', () => { modo = 'quem'; pinta(); }));
      c.append(ac); corpo.append(c); if (modo === 'quem') quem();
    };
    function quem() {
      const outros = [...mesas.values()].filter((q) => q.conta !== O.conta()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      const c = el('div', 'ob-card'); c.append(el('b', null, 'Para quem?'));
      if (!outros.length) c.append(el('p', 'ob-nota', 'Ninguém escolheu mesa ainda. Os recados vão para quem tem mesa com escaninho.'));
      const L = el('div', 'ob-linha'); outros.forEach((q) => { const b = el('button', 'ob-op', '📬 ' + q.nome); b.type = 'button'; b.onclick = () => { para = q; modo = 'escrever'; texto = ''; pinta(); }; L.append(b); }); c.append(L); corpo.append(c);
    }
    function escrever() {
      if (sub) sub.textContent = 'Escaninho de ' + para.nome;
      const c = el('div', 'ob-card'), ta = el('textarea'); ta.maxLength = 600; ta.placeholder = 'Ex.: Passei aqui pra falar da proposta da Clínica Sol. Me chama quando chegar!'; ta.value = texto; ta.oninput = () => { texto = ta.value; };
      c.append(el('b', null, '✍️ Recado para ' + para.nome), O.campo('', ta, para.nome.split(' ')[0] + ' vê assim que chegar (e recebe um aviso se estiver online).'));
      const ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-end';
      if (o && mesas.get(chave(m.id, o.mesa)) !== para || !o) ac.append(bt('Voltar', '', () => { modo = null; para = null; pinta(); }));
      const env = bt('Enviar recado', 'ouro', async () => {
        if (!texto.trim()) { ta.focus(); return; } env.disabled = true; const eu = S.me();
        try { const x = await O.rpc('salinha_recado_enviar', { p_id: O.pid(), p_para: para.conta, p_texto: texto.trim(), p_nome: eu ? eu.name : '' }, true); if (x && x.ok) { S.send({ k: 'recado', para: para.conta }); S.toast('📬 Recado deixado no escaninho de ' + para.nome.split(' ')[0] + '.', 4500); J.fechar(); return; } S.toast({ limite: 'Muitos recados hoje. Tente amanhã.', pessoa: 'Essa pessoa não tem mais mesa.', conta: 'Entre com a sua conta.' }[x && x.erro] || 'Não consegui enviar agora.'); } catch (e) { S.toast('Não consegui enviar agora.'); }
        env.disabled = false;
      });
      ac.append(env); c.append(ac); corpo.append(c); setTimeout(() => ta.focus({ preventScroll: true }), 40);
    }
    pinta(); Promise.all([buscou ? null : buscaMesas(), buscaMeus()]).then(() => { if (document.body.contains(corpo) && !(document.activeElement && document.activeElement.tagName === 'TEXTAREA')) pinta(); });
    return {};
  }
};
O.mudou && O.mudou();
})();
