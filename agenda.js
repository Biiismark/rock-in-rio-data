// 📅 Agenda na porta das salas de reunião. Um tablet na parede, do lado da porta (a porta continua igual):
// verde = livre, vermelho = em reunião. Chegando perto, dá para marcar uma reunião e escolher quem vai.
// Quem foi convidado recebe o aviso 5 minutos antes e na hora, com o botão "Ir pra sala".
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || window.SALINHA_AGENDA) return; window.SALINHA_AGENDA = 1;
const O = window.SALINHA_OBJ = window.SALINHA_OBJ || { defs: {} };
const { el } = S, { TIPOS, bt } = J;
let lista = [], carregou = false;
const agora = () => Date.now();
const daSala = (mapa, sala) => lista.filter((r) => r.mapa === mapa && r.sala === sala && new Date(r.fim).getTime() > agora()).sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
const atual = (mapa, sala) => daSala(mapa, sala).find((r) => new Date(r.inicio).getTime() <= agora());
const nomeSala = (n) => { try { return (window.SALINHA_NOME_SALA && window.SALINHA_NOME_SALA(n)) || n; } catch (e) { return n; } };
const convidado = (r) => { const c = O.conta(), me = S.me(), nm = me ? me.name.trim().toLowerCase() : ''; return r.todos || (c && (r.criador === c || (r.convidados || []).some((q) => q.conta === c))) || (nm && (r.convidados || []).some((q) => (q.nome || '').trim().toLowerCase() === nm)); };
const diaTxt = (d) => { const x = new Date(d), h = new Date(); const dd = Math.round((new Date(x.getFullYear(), x.getMonth(), x.getDate()) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); return dd === 0 ? 'Hoje' : dd === 1 ? 'Amanhã' : x.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }); };

O.defs.agenda = {
  tipo: 'agenda',
  lugares(m) {
    const out = [], C = window.SALINHA_CENA, P = C && C.portasDe ? C.portasDe(m) : [], g = m.g, ws = (m.cena && (m.cena.walls || m.cena.wall)) || [];
    const livre = (x, y) => (g[y] || [])[x] === 1 && !ws.some((w) => Math.round(w.y) === y && Math.abs(w.x - (x + 0.5)) < 0.8);
    (m.zones || []).filter((z) => /reuni/i.test(z.name)).forEach((z) => {
      const ds = P.filter((d) => d.sala === z.name); let pos = null;
      for (const d of ds) {
        // longe o bastante da placa com o nome da sala (que fica em cima da porta)
        const cand = d.v ? [[d.x, d.y + d.n + 1], [d.x, d.y - 2], [d.x, d.y + d.n], [d.x, d.y - 1]] : [[d.x + d.n + 1, d.y], [d.x - 2, d.y], [d.x + d.n, d.y], [d.x - 1, d.y]];
        for (const [x, y] of cand) if (livre(x, y)) { pos = { x, y, v: d.v }; break; }
        if (pos) break;
      }
      if (pos) out.push({ x: pos.x, y: pos.y, v: pos.v, sala: z.name, px: pos.x + 0.5, py: pos.y + 0.5 });
    });
    return out;
  },
  desenha(c, m, o, t) {
    const r = atual(m.id, o.sala), x = o.x + 0.5, y = o.y + (o.v ? 0.45 : 0.5), w = 0.74, h = 0.64;
    c.fillStyle = 'rgba(0,0,0,.25)'; O.redondo(c, x - w / 2 + 0.03, y - h / 2 + 0.04, w, h, 0.07); c.fill();
    c.fillStyle = '#1b1e27'; O.redondo(c, x - w / 2, y - h / 2, w, h, 0.07); c.fill();
    const tela = r ? '#c8343a' : '#2f9e6a', pulso = r ? 0.85 + 0.15 * Math.sin(t / 400) : 1;
    c.globalAlpha = pulso; c.fillStyle = tela; O.redondo(c, x - w / 2 + 0.05, y - h / 2 + 0.05, w - 0.1, h - 0.1, 0.04); c.fill(); c.globalAlpha = 1;
    // calendariozinho
    c.fillStyle = '#fff'; O.redondo(c, x - 0.17, y - 0.19, 0.34, 0.3, 0.04); c.fill();
    c.fillStyle = r ? '#c8343a' : '#2f9e6a'; c.fillRect(x - 0.17, y - 0.19, 0.34, 0.08);
    c.fillStyle = '#3a3f4f'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) c.fillRect(x - 0.115 + i * 0.09, y - 0.07 + j * 0.08, 0.05, 0.05);
    const me = S.me(), perto = me && Math.hypot(me.x - x, me.y - y) < 7;
    if (r) O.texto(c, 'Em reunião · até ' + O.hora(r.fim), x, y + 0.55, { tam: 0.17, fundo: 'rgba(160,30,36,.92)', cor: '#fff', peso: 900, minZoom: perto ? 0 : 30 });
    else if (perto) { const p = daSala(m.id, o.sala)[0]; O.texto(c, p && diaTxt(p.inicio) === 'Hoje' ? 'Livre · próxima ' + O.hora(p.inicio) : 'Livre', x, y + 0.55, { tam: 0.17, fundo: 'rgba(20,70,48,.9)', cor: '#fff', peso: 900 }); }
  }
};

async function busca() {
  if (!O.online || !O.pid() || !O.rpc) return;
  try { const r = await O.rpc('salinha_agenda', { p_id: O.pid() }); if (Array.isArray(r)) { lista = r; carregou = true; const foco = document.activeElement; if (pinta && !(foco && foco.closest && foco.closest('#jogo') && /INPUT|TEXTAREA/.test(foco.tagName))) pinta(); } } catch (e) {}
}
S.on('enter', () => { lista = []; carregou = false; setTimeout(busca, 1800); });
S.on('msg', (d) => { if (d && d.k === 'agenda') setTimeout(busca, 400); });
setInterval(busca, 60000);
function irSala(r) {
  const m = S.map(); if (!m || m.id !== r.mapa) { S.toast('Essa sala fica em outro andar: ' + r.sala + '.'); return; }
  const z = (m.zones || []).find((q) => q.name === r.sala); if (z && S.goToZone) { S.goToZone(z); S.toast('Indo para ' + nomeSala(r.sala) + '…', 2500); }
}
// avisos para quem foi convidado: 5 min antes e na hora
setInterval(() => {
  const g = document.querySelector('#game'); if (!g || g.hidden || !lista.length) return;
  for (const r of lista) {
    if (!convidado(r)) continue; const ini = new Date(r.inicio).getTime(), falta = ini - agora();
    const k5 = 'salinha.ag5:' + r.id, k0 = 'salinha.ag0:' + r.id;
    if (falta > 0 && falta <= 5 * 60000 && !sessionStorage.getItem(k5)) { sessionStorage.setItem(k5, '1'); O.som([[880, 0, 0.3], [660, 0.18, 0.4]]); O.aviso('📅 Em ' + Math.max(1, Math.round(falta / 60000)) + ' min: "' + r.titulo + '" na ' + nomeSala(r.sala) + '.', [['Ir pra sala', () => irSala(r), 'ok']], 30000, '#5aa9e6'); return; }
    if (falta <= 0 && falta > -3 * 60000 && !sessionStorage.getItem(k0)) {
      sessionStorage.setItem(k0, '1'); sessionStorage.setItem(k5, '1');
      const z = O.minhaZona(); if (z && z.name === r.sala) return;
      O.som([[988, 0, 0.3], [784, 0.15, 0.3], [988, 0.3, 0.5]]); O.aviso('📅 Começando agora: "' + r.titulo + '" na ' + nomeSala(r.sala) + '.', [['Ir pra sala', () => irSala(r), 'ok']], 45000, '#5aa9e6'); return;
    }
  }
}, 15000);

let pinta = null;
TIPOS.agenda = {
  nome: 'Agenda da sala', icone: '📅', acao: 'Agenda da sala', sub: 'Marque uma reunião e chame o time.', largura: 540, raio: 2.3,
  novo: () => ({}),
  monta(corpo, mesa, sub) {
    const o = O.acha(mesa.id), m = S.map(), sala = o ? o.sala : '';
    if (sub && sala) sub.textContent = nomeSala(sala) + ' · marque uma reunião e chame o time.';
    let titulo = '', dia = 0, hora = '', dur = 30, todos = false, escolhidos = new Set();
    const prox = new Date(Math.ceil((agora() + 5 * 60000) / (30 * 60000)) * 30 * 60000); hora = String(prox.getHours()).padStart(2, '0') + ':' + String(prox.getMinutes()).padStart(2, '0');
    pinta = () => {
      if (!document.body.contains(corpo)) { pinta = null; return; }
      corpo.textContent = '';
      if (!O.online || !O.pid()) { corpo.append(el('p', 'ob-nota', 'Funciona nos prédios criados online.')); return; }
      const r = atual(m.id, sala), st = el('div', 'ob-card');
      st.append(el('b', null, r ? '🔴 Em reunião: ' + r.titulo : '🟢 Livre agora'), el('p', 'ob-nota', r ? 'Até ' + O.hora(r.fim) + ' · marcada por ' + (r.criador_nome || 'alguém') + '.' : 'Ninguém marcou esta sala agora.'));
      corpo.append(st);
      const L = daSala(m.id, sala);
      if (L.length) {
        const box = el('div', 'ob-card'); box.append(el('b', null, 'Próximas reuniões'));
        L.slice(0, 8).forEach((q) => {
          const it = el('div', 'ob-item' + (convidado(q) ? ' novo' : '')), tx = el('div');
          const quem = q.todos ? 'todo mundo' : (q.convidados || []).length ? (q.convidados || []).map((p) => p.nome.split(' ')[0]).slice(0, 4).join(', ') + ((q.convidados || []).length > 4 ? ' +' + ((q.convidados || []).length - 4) : '') : 'sem convidados';
          tx.append(el('b', null, diaTxt(q.inicio) + ' ' + O.hora(q.inicio) + '–' + O.hora(q.fim) + ' · ' + q.titulo), el('small', null, 'por ' + (q.criador_nome || 'alguém') + ' · ' + quem));
          it.append(tx);
          if ((O.conta() && q.criador === O.conta()) || O.dono()) { const b = bt('Cancelar', '', async () => { if (!confirm('Cancelar "' + q.titulo + '"?')) return; try { const x = await O.rpc('salinha_agenda_cancelar', { p_id: O.pid(), p_rid: q.id, p_token: O.token() }, true); if (x && x.ok) { S.send({ k: 'agenda' }); await busca(); S.toast('Reunião cancelada.'); } else S.toast('Só quem marcou (ou o dono) pode cancelar.'); } catch (e) { S.toast('Não consegui agora.'); } }); b.style.cssText = 'padding:7px 11px;font-size:12.5px'; it.append(b); }
          box.append(it);
        });
        corpo.append(box);
      }
      // marcar
      const f = el('div', 'ob-card'); f.append(el('b', null, '➕ Marcar reunião'));
      if (!O.conta()) { f.append(el('p', 'ob-nota', 'Entre com a sua conta para marcar reunião (o botão de conta fica no alto da tela).')); corpo.append(f); return; }
      const iT = el('input'); iT.type = 'text'; iT.maxLength = 60; iT.placeholder = 'Ex.: Alinhamento Clínica Sol'; iT.value = titulo; iT.oninput = () => { titulo = iT.value; };
      const dias = el('div', 'ob-linha'); for (let i = 0; i < 6; i++) { const d = new Date(); d.setDate(d.getDate() + i); const b = el('button', 'ob-op' + (i === dia ? ' on' : ''), i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })); b.type = 'button'; b.onclick = () => { dia = i; [...dias.children].forEach((x) => x.classList.toggle('on', x === b)); }; dias.append(b); }
      const iH = el('input'); iH.type = 'time'; iH.value = hora; iH.step = '300'; iH.oninput = () => { hora = iH.value; };
      const durs = el('div', 'ob-linha'); [15, 30, 45, 60, 90].forEach((n) => { const b = el('button', 'ob-op' + (n === dur ? ' on' : ''), n < 60 ? n + ' min' : n === 60 ? '1 h' : '1h30'); b.type = 'button'; b.onclick = () => { dur = n; [...durs.children].forEach((x) => x.classList.toggle('on', x === b)); }; durs.append(b); });
      const gente = O.pessoas().filter((p) => p.conta !== O.conta()), conv = el('div', 'ob-linha');
      const bTodos = el('button', 'ob-op' + (todos ? ' on' : ''), '👥 Todo mundo do prédio'); bTodos.type = 'button'; bTodos.onclick = () => { todos = !todos; bTodos.classList.toggle('on', todos); [...conv.children].forEach((x) => { if (x !== bTodos) x.style.opacity = todos ? '.4' : ''; }); }; conv.append(bTodos);
      gente.forEach((p) => { const on = () => escolhidos.has(p.conta), b = el('button', 'ob-op' + (on() ? ' on' : ''), (on() ? '✓ ' : '') + p.nome); b.type = 'button'; if (todos) b.style.opacity = '.4'; b.onclick = () => { if (on()) escolhidos.delete(p.conta); else escolhidos.add(p.conta); b.classList.toggle('on', on()); b.textContent = (on() ? '✓ ' : '') + p.nome; }; conv.append(b); });
      const linha = el('div', 'ob-linha'); linha.style.alignItems = 'flex-end'; linha.append(O.campo('Horário', iH)); linha.lastChild.style.maxWidth = '150px';
      const marcar = bt('📅 Marcar', 'ouro', async () => {
        if (!titulo.trim()) { iT.focus(); S.toast('Dê um nome para a reunião.'); return; }
        if (!/^\d{2}:\d{2}$/.test(hora)) { iH.focus(); S.toast('Escolha o horário.'); return; }
        const d = new Date(); d.setDate(d.getDate() + dia); const [hh, mm] = hora.split(':').map(Number); d.setHours(hh, mm, 0, 0);
        if (d.getTime() < agora() - 5 * 60000) { S.toast('Esse horário já passou. Escolha outro.'); return; }
        const cv = gente.filter((p) => escolhidos.has(p.conta)); const eu = S.me();
        marcar.disabled = true;
        try {
          const x = await O.rpc('salinha_agenda_marcar', { p_id: O.pid(), p_mapa: m.id, p_sala: sala, p_titulo: titulo.trim(), p_inicio: d.toISOString(), p_minutos: dur, p_convidados: cv, p_todos: todos, p_nome: eu ? eu.name : '' }, true);
          if (x && x.ok) { titulo = ''; escolhidos = new Set(); todos = false; S.send({ k: 'agenda' }); await busca(); S.toast('📅 Reunião marcada: ' + diaTxt(d) + ' às ' + O.hora(d) + '.' + (cv.length || todos ? ' Os convidados recebem o aviso na hora.' : ''), 6000); }
          else S.toast({ ocupada: 'Já tem reunião nesse horário nesta sala.', conta: 'Entre com a sua conta para marcar.', quando: 'Escolha um horário entre agora e os próximos 7 dias.', limite: 'Muitas reuniões marcadas hoje no prédio.' }[x && x.erro] || 'Não consegui marcar agora.', 5000);
        } catch (e) { S.toast('Não consegui marcar agora.'); }
        marcar.disabled = false;
      });
      const ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-end'; ac.append(marcar);
      f.append(O.campo('Assunto', iT), el('p', 'ob-nota', 'Dia'), dias, linha, el('p', 'ob-nota', 'Duração'), durs, el('p', 'ob-nota', 'Quem vai (recebe o aviso 5 min antes e na hora)'), conv, ac);
      if (!gente.length) f.insertBefore(el('p', 'ob-nota', 'As pessoas aparecem aqui quando entram com conta ou recebem um cargo.'), ac);
      corpo.append(f);
    };
    pinta(); if (!carregou) busca();
    return { pinta: () => pinta && pinta(), fecha: () => { pinta = null; } };
  }
};
O.mudou && O.mudou();
})();
