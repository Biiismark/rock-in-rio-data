// Objetos vivos, parte 1: máquina de café (pausa com o time), planta do time (cresce com as tarefas concluídas)
// e relógio de sprint (foco de 25 min para a sala inteira). A base de lugar/desenho fica em objetos.js.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || window.SALINHA_VIVOS) return; window.SALINHA_VIVOS = 1;
const O = window.SALINHA_OBJ = window.SALINHA_OBJ || { defs: {} };
const { el } = S, { TIPOS, bt } = J;
const agora = () => Date.now();
// arte desenhada (máquina de café e as 7 fases da planta); enquanto não carrega, vale o desenho feito por código
const ARTE = { cafe: [4, 4, 110, 236], planta0: [118, 4, 118, 120], planta1: [240, 4, 117, 142], planta2: [361, 4, 117, 170], planta3: [482, 4, 127, 187], planta4: [613, 4, 156, 216], planta5: [773, 4, 166, 224], planta6: [943, 4, 150, 173] };
const img = new Image(); let imgOk = false; img.onload = () => { imgOk = true; }; img.src = 'objetos-arte.webp';

/* =====================================================================
   ☕ MÁQUINA DE CAFÉ
   ===================================================================== */
const pausas = new Map();            // id da pessoa → { ate, onde, nome }
let minha = null, ultimoConvite = 0;
O.defs.cafe = {
  tipo: 'cafe',
  lugares(m) {
    if (m.id === 'sede') return [[15, 34], [20, 34], [32, 21]].map(([x, y]) => ({ x, y, bloqueia: 1 }));   // 2 na sala do café e 1 no meio do pátio
    const out = [], usados = [];
    (m.zones || []).filter((z) => /caf|copa|cozinha/i.test(z.name)).concat((m.zones || []).filter((z) => /lounge|cantinho/i.test(z.name))).forEach((z) => {
      if (out.length >= 2) return; const L = O.livreEncostado(m, z, usados); if (!L.length) return;
      const [x, y] = L[Math.floor(L.length / 2)]; usados.push([x, y]); out.push({ x, y, bloqueia: 1 });
    });
    if (!out.length && (m.id === 'cafe' || /caf/i.test(m.name || ''))) { const L = O.livreEncostado(m, { x: 1, y: 1, w: m.w - 2, h: m.h - 2 }, []); [L[0], L[L.length - 1]].forEach((q, i) => { if (q && (i === 0 || q !== L[0])) out.push({ x: q[0], y: q[1], bloqueia: 1 }); }); }
    return out;
  },
  desenha(c, m, o, t) {
    const x = o.x, y = o.y, usando = [...pausas.values()].some((p) => p.onde === o.id && p.ate > agora()) || (minha && minha.onde === o.id && minha.ate > agora());
    O.sombra(c, x + 0.5, y + 0.93, 0.86);
    if (imgOk) {
      const [sx, sy, sw, sh] = ARTE.cafe, w = 0.8, h = w * sh / sw, top = y + 0.96 - h;
      c.imageSmoothingEnabled = true; c.drawImage(img, sx, sy, sw, sh, x + 0.5 - w / 2, top, w, h);
      const cy = top + h * 0.555, n = usando ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const f = ((t / 1600) + i / n) % 1, a = (usando ? 0.6 : 0.28) * Math.sin(f * Math.PI);
        c.strokeStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; c.lineWidth = 0.03; c.beginPath();
        const bx = x + 0.47 + i * 0.05, by = cy - f * 0.42;
        c.moveTo(bx, by); c.bezierCurveTo(bx - 0.05, by - 0.07, bx + 0.05, by - 0.12, bx, by - 0.19); c.stroke();
      }
      return;
    }
    // corpo
    let g = c.createLinearGradient(x + 0.12, 0, x + 0.88, 0); g.addColorStop(0, '#2a2e38'); g.addColorStop(0.5, '#454b59'); g.addColorStop(1, '#2a2e38');
    c.fillStyle = g; O.redondo(c, x + 0.12, y - 0.5, 0.76, 1.42, 0.12); c.fill();
    c.fillStyle = '#5a6172'; O.redondo(c, x + 0.12, y - 0.5, 0.76, 0.16, 0.08); c.fill();
    // painel vermelho com visor
    c.fillStyle = '#c8413a'; O.redondo(c, x + 0.2, y - 0.28, 0.6, 0.42, 0.07); c.fill();
    c.fillStyle = '#16181f'; O.redondo(c, x + 0.27, y - 0.22, 0.46, 0.13, 0.03); c.fill();
    c.fillStyle = usando ? '#7dffb0' : '#ffd066'; c.fillRect(x + 0.31, y - 0.175, usando ? 0.2 + 0.18 * ((t / 900) % 1) : 0.12, 0.04);
    [[0.36, '#ffe7a8'], [0.5, '#ffe7a8'], [0.64, '#8de0b9']].forEach(([dx, cor]) => { c.fillStyle = cor; c.beginPath(); c.arc(x + dx, y + 0.03, 0.035, 0, 7); c.fill(); });
    // nicho da xícara
    c.fillStyle = '#121419'; O.redondo(c, x + 0.27, y + 0.2, 0.46, 0.46, 0.05); c.fill();
    c.fillStyle = '#9aa3b5'; c.fillRect(x + 0.42, y + 0.2, 0.16, 0.06);
    c.fillStyle = '#8b93a5'; c.fillRect(x + 0.25, y + 0.66, 0.5, 0.06);
    // xícara
    c.fillStyle = '#f5f1e8'; O.redondo(c, x + 0.41, y + 0.48, 0.18, 0.18, 0.03); c.fill();
    c.strokeStyle = '#f5f1e8'; c.lineWidth = 0.03; c.beginPath(); c.arc(x + 0.6, y + 0.56, 0.045, -1.4, 1.4); c.stroke();
    // vapor
    const n = usando ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const f = ((t / 1600) + i / n) % 1, a = (usando ? 0.55 : 0.25) * Math.sin(f * Math.PI);
      c.strokeStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; c.lineWidth = 0.035; c.beginPath();
      const bx = x + 0.47 + i * 0.05, by = y + 0.44 - f * 0.5;
      c.moveTo(bx, by); c.bezierCurveTo(bx - 0.06, by - 0.08, bx + 0.06, by - 0.14, bx, by - 0.22); c.stroke();
    }
  },
  sobre(c, m, ox, oy, s) {
    const tall = (window.SALINHA_AVATAR && window.SALINHA_AVATAR.tall) || 0.22, me = S.me(), dpr = window.devicePixelRatio || 1;
    const gente = []; if (minha && minha.ate > agora() && me) gente.push(me);
    S.peers.forEach((p) => { const q = pausas.get(p.id); if (p.known && q && q.ate > agora()) gente.push(p); });
    if (!gente.length) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of gente) {
      const fx = ox + (p.rx + 0.5) * s + 0.5 * s, fy = oy + (p.ry - tall + 0.3) * s, r = Math.max(12 * dpr, s * 0.27);
      c.fillStyle = 'rgba(255,248,235,.96)'; c.beginPath(); c.arc(fx, fy, r, 0, 7); c.fill(); c.strokeStyle = '#8a5a2b'; c.lineWidth = Math.max(1, r * 0.12); c.stroke();
      c.font = Math.round(r * 1.2) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('☕', fx, fy + r * 0.06);
    }
  }
};
function pausaPublica() { if (minha) S.send({ k: 'cafe', t: 'pausa', ate: minha.ate, onde: minha.onde }); }
function comeca(min, onde, avisa) {
  minha = { ate: agora() + min * 60000, onde, avisa }; S.send({ k: 'cafe', t: 'pausa', ate: minha.ate, onde, avisa: avisa ? 1 : 0 });
  S.toast('☕ Pausa de ' + min + ' min. Até ' + O.hora(minha.ate) + '.' + (avisa ? ' Avisei o time.' : ''), 5000);
}
function termina(msg) { if (!minha) return; minha = null; S.send({ k: 'cafe', t: 'fim' }); if (msg) S.toast(msg, 5000); }
S.on('msg', (d, p) => {
  if (!d || !p) return;
  if (d.k === 'cafe') {
    if (d.t === 'pausa' && typeof d.ate === 'number' && d.ate > agora() && d.ate - agora() < 31 * 60000) {
      const novo = !pausas.has(p.id) || pausas.get(p.id).ate < agora(); pausas.set(p.id, { ate: d.ate, onde: String(d.onde || '').slice(0, 40), nome: p.name });
      if (novo && d.avisa && !(minha && minha.ate > agora()) && agora() - ultimoConvite > 8 * 60000 && !emSprint()) {
        const o = O.acha(String(d.onde || '')); ultimoConvite = agora();
        O.aviso('☕ ' + p.name + ' foi tomar um café (até ' + O.hora(d.ate) + '). Chega junto?', o ? [['Ir até lá', () => O.irPara(o.x, o.y + 1, 'o café'), 'ok']] : [], 14000, '#c8913a');
      }
    } else if (d.t === 'fim') pausas.delete(p.id);
    else if (d.t === '?' && minha && minha.ate > agora()) pausaPublica();
  }
});
S.on('enter', () => { pausas.clear(); minha = null; setTimeout(() => { S.send({ k: 'cafe', t: '?' }); S.send({ k: 'sprint', t: '?' }); }, 1500); });
setInterval(() => { if (minha && minha.ate <= agora()) termina('☕ Fim da pausa. Bora voltar!'); }, 2000);

TIPOS.cafe = {
  nome: 'Máquina de café', icone: '☕', acao: 'Tomar um café', sub: 'Uma pausa curta, e o time fica sabendo para chegar junto.', largura: 440, raio: 1.9,
  novo: () => ({}),
  monta(corpo, mesa) {
    const id = mesa.id.replace(/^cafe@/, 'cafe@'), pinta = () => {
      corpo.textContent = '';
      if (minha && minha.ate > agora()) {
        const c = el('div', 'ob-card'); c.append(el('b', null, '☕ Você está no café'), el('div', 'ob-grande', 'até ' + O.hora(minha.ate)), el('p', 'ob-nota', 'Quem passar vê a xícara em cima do seu boneco. Quando a pausa acabar, eu aviso.'));
        const ac = el('div', 'jg-acoes'); ac.append(bt('Voltar ao trabalho', 'ouro', () => { termina('Pausa encerrada.'); J.fechar(); })); c.append(ac); corpo.append(c); return;
      }
      const juntos = [...pausas.entries()].filter(([, p]) => p.ate > agora()).map(([, p]) => p.nome);
      if (juntos.length) corpo.append(el('p', 'ob-nota', '☕ No café agora: ' + juntos.join(', ') + '.'));
      let min = 10, avisa = true;
      const ops = el('div', 'ob-linha'); [5, 10, 15].forEach((n) => { const b = el('button', 'ob-op' + (n === min ? ' on' : ''), n + ' min'); b.type = 'button'; b.onclick = () => { min = n; [...ops.children].forEach((x) => x.classList.toggle('on', x === b)); }; ops.append(b); });
      const lb = el('label', 'ob-linha'), ck = el('input'); ck.type = 'checkbox'; ck.checked = true; ck.style.cssText = 'width:18px;height:18px;accent-color:#f2b84b'; ck.onchange = () => { avisa = ck.checked; };
      lb.append(ck, el('span', null, 'Avisar o time para chegar junto')); lb.style.cssText = 'font-weight:800;font-size:13.5px;cursor:pointer';
      const ac = el('div', 'jg-acoes'); ac.append(bt('☕ Começar a pausa', 'ouro', () => { comeca(min, id, avisa); J.fechar(); }));
      corpo.append(el('p', 'ob-nota', 'Quanto tempo?'), ops, lb, ac);
    };
    pinta(); return { pinta };
  }
};

/* =====================================================================
   🌱 PLANTA DO TIME
   ===================================================================== */
let planta = { semana: 0, parado: false, hoje: 0, ok: false };
const FASES = [[0, 'Sementinha'], [1, 'Broto'], [5, 'Mudinha'], [12, 'Crescendo'], [25, 'Frondosa'], [40, 'Florida']];
const fase = () => { let i = 0; FASES.forEach(([n], k) => { if (planta.semana >= n) i = k; }); return i; };
O.defs.planta = {
  tipo: 'planta',
  lugares(m) {
    if (m.id === 'sede') return [{ x: 31, y: 12, bloqueia: 1 }];      // na frente da sala de jogos, pertinho de onde todo mundo chega
    const sp = m.spawn || [2, 2]; let best = null;
    (m.zones || []).concat([{ x: 1, y: 1, w: m.w - 2, h: m.h - 2 }]).forEach((z) => O.livreEncostado(m, z, []).forEach(([x, y]) => { const d = Math.abs(x - sp[0]) + Math.abs(y - sp[1]); if (!best || d < best[0]) best = [d, x, y]; }));
    return best ? [{ x: best[1], y: best[2], bloqueia: 1 }] : [];
  },
  desenha(c, m, o, t) {
    const x = o.x + 0.5, y = o.y, st = fase(), mur = planta.parado, H = [0.38, 0.62, 0.92, 1.22, 1.5, 1.72][st], nf = [3, 5, 8, 11, 14, 17][st];
    O.sombra(c, x, y + 0.93, 0.8);
    if (imgOk) {
      const [sx, sy, sw, sh] = ARTE['planta' + (mur ? 6 : st)], k = 0.95 / 128, w = sw * k, h = sh * k, ang = Math.sin(t / 1600 + o.x) * (mur ? 0.006 : 0.018);
      c.save(); c.translate(x, y + 0.95); c.rotate(ang); c.imageSmoothingEnabled = true; c.drawImage(img, sx, sy, sw, sh, -w / 2, -h, w, h); c.restore();
      const me = S.me(); if (me && Math.hypot(me.x - o.x, me.y - o.y) < 4.5) O.texto(c, (mur ? '🥀 ' : '🌱 ') + 'Planta do time', x, y + 0.95 - h - 0.14, { tam: 0.2, fundo: 'rgba(20,22,31,.82)', cor: '#f3f1ea' });
      return;
    }
    // folhas e caules (balançam de leve; murcha = caídas e amareladas)
    const base = y + 0.5, vento = Math.sin(t / 1400 + o.x) * (mur ? 0.02 : 0.05);
    for (let i = 0; i < nf; i++) {
      const f = (i + 1) / nf, lado = i % 2 ? 1 : -1, hy = base - H * (0.25 + 0.75 * f * (0.6 + 0.4 * ((i * 37) % 10) / 10));
      const hx = x + lado * (0.08 + 0.32 * (1 - f * 0.6)) * (st ? 1 : 0.6) + vento * f;
      c.strokeStyle = mur ? '#7c6a3a' : '#3d7a3f'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + vento, (base + hy) / 2, hx, hy); c.stroke();
      const ang = lado * (mur ? 2.3 : 0.9) + vento * 3, L = 0.2 + 0.16 * (1 - Math.abs(f - 0.55));
      c.save(); c.translate(hx, hy); c.rotate(ang); c.fillStyle = mur ? (i % 3 ? '#a89346' : '#8c7a3c') : (i % 3 ? '#4fb35f' : '#3a9a52');
      c.beginPath(); c.ellipse(0, -L / 2, L * 0.38, L / 2, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * 0.9); c.stroke(); c.restore();
    }
    if (st >= 4 && !mur) { const n = st === 5 ? 6 : 3; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + 0.4, fx = x + Math.cos(a) * 0.22 * (0.7 + (i % 2) * 0.3), fy = base - H * 0.78 + Math.sin(a) * 0.18; c.fillStyle = st === 5 ? ['#ff7ab6', '#ffd066', '#ff8a5c'][i % 3] : '#ffd8e8'; c.beginPath(); c.arc(fx, fy, st === 5 ? 0.095 : 0.055, 0, 7); c.fill(); if (st === 5) { c.fillStyle = '#fff6c2'; c.beginPath(); c.arc(fx, fy, 0.025, 0, 7); c.fill(); } } }
    // vaso
    const g = c.createLinearGradient(x - 0.3, 0, x + 0.3, 0); g.addColorStop(0, '#a4502c'); g.addColorStop(0.5, '#d27445'); g.addColorStop(1, '#a4502c');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 0.36, y + 0.5); c.lineTo(x + 0.36, y + 0.5); c.lineTo(x + 0.27, y + 0.94); c.lineTo(x - 0.27, y + 0.94); c.closePath(); c.fill();
    c.fillStyle = '#b85a33'; O.redondo(c, x - 0.41, y + 0.44, 0.82, 0.13, 0.05); c.fill();
    c.fillStyle = '#3b2a1a'; c.beginPath(); c.ellipse(x, y + 0.48, 0.33, 0.05, 0, 0, 7); c.fill();
    // plaquinha do time
    c.fillStyle = '#f7f0df'; O.redondo(c, x - 0.2, y + 0.62, 0.4, 0.18, 0.03); c.fill();
    c.fillStyle = mur ? '#a0522d' : '#2f7d47'; c.fillRect(x - 0.13, y + 0.68, 0.26, 0.035); c.fillRect(x - 0.09, y + 0.73, 0.18, 0.025);
    // nome quando alguém chega perto
    const me = S.me(); if (me && Math.hypot(me.x - o.x, me.y - o.y) < 4.5) O.texto(c, (mur ? '🥀 ' : '🌱 ') + 'Planta do time', x, y - H - 0.12, { tam: 0.2, fundo: 'rgba(20,22,31,.82)', cor: '#f3f1ea' });
  }
};
async function buscaPlanta() {
  if (!O.online || !O.pid() || !O.rpc) return;
  try { const r = await O.rpc('salinha_planta', { p_id: O.pid() }); if (r) planta = { semana: +r.semana || 0, hoje: +r.hoje || 0, parado: (+r.semana || 0) > 0 && (+r.tres_dias || 0) === 0, ok: true }; } catch (e) {}
}
S.on('enter', () => { planta = { semana: 0, parado: false, hoje: 0, ok: false }; setTimeout(buscaPlanta, 2500); });
setInterval(buscaPlanta, 4 * 60000);
TIPOS.planta = {
  nome: 'Planta do time', icone: '🌱', acao: 'Ver a planta do time', sub: 'Ela cresce com as tarefas que o time conclui.', largura: 460, raio: 1.9,
  novo: () => ({}),
  monta(corpo) {
    const pinta = () => {
      corpo.textContent = ''; const st = fase(), prox = FASES[st + 1];
      const c = el('div', 'ob-card'); c.append(el('b', null, (planta.parado ? '🥀 ' : '🌱 ') + FASES[st][1] + (planta.parado ? ' (murchando)' : '')), el('div', 'ob-grande', planta.semana + (planta.semana === 1 ? ' tarefa' : ' tarefas')), el('p', 'ob-nota', 'concluídas pelo time nos últimos 7 dias' + (planta.hoje ? ' · ' + planta.hoje + ' hoje' : '') + '.'));
      if (prox) c.append(el('p', null, 'Faltam ' + (prox[0] - planta.semana) + ' para ela virar "' + prox[1] + '".')); else c.append(el('p', null, '🌸 No máximo! O time está voando esta semana.'));
      corpo.append(c, el('p', 'ob-nota', 'Conta toda tarefa marcada como feita em Equipe → Minha placa (as tarefas ditadas por voz também). Se o time passar 3 dias sem concluir nenhuma, ela começa a murchar.'));
      if (!O.online || !O.pid()) corpo.append(el('p', 'ob-nota', 'Funciona nos prédios criados online.'));
    };
    pinta(); buscaPlanta().then(() => pinta()); return { pinta };
  }
};

/* =====================================================================
   🍅 RELÓGIO DE SPRINT (cada sala de escritório)
   ===================================================================== */
const sprints = new Map();           // sala → { ini, fim, quem, sil }
O.defs.relogio = {
  tipo: 'relogio',
  lugares(m) {
    const out = [], ws = (m.cena && (m.cena.walls || m.cena.wall)) || [], C = window.SALINHA_CENA, P = C && C.portasDe ? C.portasDe(m) : [], g = m.g;
    (m.zones || []).filter((z) => /escrit|foco/i.test(z.name)).forEach((z) => {
      const y = z.y - 1, ex = ws.find((w) => w.k === 'clock' && Math.round(w.y) === y && w.x >= z.x && w.x <= z.x + z.w);
      if (ex) { out.push({ x: Math.floor(ex.x), y, cx: ex.x, sala: z.name, px: ex.x, py: y + 1.4 }); return; }
      for (let x = z.x; x < z.x + z.w; x++) {
        const v = (g[y] || [])[x]; if (v !== 1) continue;
        if (ws.some((w) => Math.round(w.y) === y && Math.abs(w.x - (x + 0.5)) < 1.2)) continue;
        if (P.some((d) => !d.v && d.y === y && x >= d.x - 1 && x <= d.x + d.n)) continue;
        if (Math.abs(x + 0.5 - (z.x + z.w / 2)) < 1.8) continue;        // o meio da parede fica para o cartaz do time
        out.push({ x, y, cx: x + 0.5, sala: z.name, novo: 1, px: x + 0.5, py: y + 1.4 }); return;
      }
    });
    return out;
  },
  desenha(c, m, o, t) {
    const cx = o.cx, cy = o.y + 0.52, sp = sprints.get(o.sala), ativo = sp && sp.fim > agora();
    if (o.novo) {
      c.fillStyle = '#2b2f3a'; c.beginPath(); c.arc(cx, cy, 0.27, 0, 7); c.fill();
      c.fillStyle = '#fbf8f0'; c.beginPath(); c.arc(cx, cy, 0.22, 0, 7); c.fill();
      c.strokeStyle = '#2b2f3a'; c.lineWidth = 0.02; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; c.beginPath(); c.moveTo(cx + Math.cos(a) * 0.17, cy + Math.sin(a) * 0.17); c.lineTo(cx + Math.cos(a) * 0.2, cy + Math.sin(a) * 0.2); c.stroke(); }
      const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * 6.28 - 1.57, mi = d.getMinutes() / 60 * 6.28 - 1.57;
      c.lineCap = 'round'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(h) * 0.1, cy + Math.sin(h) * 0.1); c.stroke();
      c.lineWidth = 0.025; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(mi) * 0.16, cy + Math.sin(mi) * 0.16); c.stroke();
    }
    if (ativo) {
      const tot = sp.fim - sp.ini, resta = Math.max(0, sp.fim - agora()), f = resta / tot;
      c.strokeStyle = 'rgba(229,72,77,.25)'; c.lineWidth = 0.07; c.beginPath(); c.arc(cx, cy, 0.34, 0, 7); c.stroke();
      c.strokeStyle = '#ff5d62'; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 0.34, -1.5708, -1.5708 + f * 6.2832); c.stroke();
      const mm = Math.floor(resta / 60000), ss = Math.floor(resta / 1000) % 60;
      O.texto(c, '🍅 ' + mm + ':' + String(ss).padStart(2, '0'), cx, o.y + 1.12, { tam: 0.3, fundo: 'rgba(160,30,36,.92)', cor: '#fff', peso: 900 });
    }
  }
};
function emSprint() { const z = O.minhaZona && O.minhaZona(); const sp = z && sprints.get(z.name); return !!(sp && sp.fim > agora()); }
function iniciaSprint(sala, min, sil) {
  const sp = { ini: agora(), fim: agora() + min * 60000, quem: (S.me() || {}).name || 'Alguém', sil: !!sil };
  sprints.set(sala, sp); S.send(Object.assign({ k: 'sprint', t: 'ini', sala }, sp)); avisoSprint(sala, sp, true);
}
function avisoSprint(sala, sp, eu) {
  const z = O.minhaZona(); if (!z || z.name !== sala) return; avisados.add(sala + sp.fim);
  O.som([[660, 0, 0.25], [880, 0.15, 0.35]]);
  O.aviso('🍅 ' + (eu ? 'Sprint de foco começou' : sp.quem + ' começou um sprint de foco') + ' nesta sala, até ' + O.hora(sp.fim) + '.' + (sp.sil ? ' A voz da sala fica desligada até o fim.' : ''), [], 9000, '#e5484d');
}
const avisados = new Set();
S.on('msg', (d, p) => {
  if (!d || d.k !== 'sprint') return;
  if (d.t === 'ini' && typeof d.sala === 'string' && typeof d.fim === 'number' && d.fim > agora() && d.fim - agora() < 61 * 60000) {
    const sp = { ini: +d.ini || agora(), fim: d.fim, quem: String(d.quem || (p && p.name) || 'Alguém').slice(0, 30), sil: !!d.sil }, ja = sprints.get(d.sala);
    sprints.set(d.sala.slice(0, 60), sp); if (!ja || ja.fim !== sp.fim) { if (!avisados.has(d.sala + sp.fim)) avisoSprint(d.sala, sp, false); }
  } else if (d.t === 'fim' && typeof d.sala === 'string') { if (sprints.has(d.sala)) { sprints.delete(d.sala); const z = O.minhaZona(); if (z && z.name === d.sala) S.toast('🍅 ' + ((p && p.name) || 'Alguém') + ' encerrou o sprint da sala.', 4000); } }
  else if (d.t === '?') sprints.forEach((sp, sala) => { if (sp.fim > agora()) S.send(Object.assign({ k: 'sprint', t: 'ini', sala }, sp)); });
});
// placa fixa na tela enquanto a sala em que estou está em sprint: o tempo que falta, sempre à vista
// (o relógio da parede é pequeno e pode ficar atrás de um nome ou fora da tela)
const cssSp = el('style');
cssSp.textContent = '#sprintChip{position:absolute;left:14px;top:14px;z-index:6;display:flex;align-items:center;gap:9px;padding:8px 14px 8px 11px;border-radius:14px;background:rgba(160,30,36,.95);color:#fff;font:800 13px Nunito,system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.4);pointer-events:none;max-width:calc(100% - 28px)}' +
  '#sprintChip i{font-style:normal;font-size:19px;line-height:1}#sprintChip b{font:900 19px Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}#sprintChip span{display:flex;flex-direction:column;line-height:1.2;min-width:0}#sprintChip small{font-weight:700;font-size:11.5px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
document.head.append(cssSp);
let chipSp = null;
function placaSprint() {
  const g = document.getElementById('game'), z = g && !g.hidden ? O.minhaZona() : null, sp = z && sprints.get(z.name), on = sp && sp.fim > agora();
  if (!on) { if (chipSp) { chipSp.remove(); chipSp = null; } return; }
  if (!chipSp || !chipSp.isConnected) { chipSp = el('div'); chipSp.id = 'sprintChip'; chipSp.append(el('i', null, '🍅'), el('b'), el('span')); g.append(chipSp); }
  const resta = sp.fim - agora(), tx = chipSp.children[2];
  chipSp.children[1].textContent = Math.floor(resta / 60000) + ':' + String(Math.floor(resta / 1000) % 60).padStart(2, '0');
  tx.textContent = ''; tx.append(document.createTextNode('Sprint de foco'), el('small', null, (window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(z.name) : z.name) + (sp.sil ? ' · voz da sala desligada' : '')));
  chipSp.style.top = (innerWidth < 720 ? Math.round((window.SALINHA_TOPO || 0) + 10) : 14) + 'px';
}
setInterval(placaSprint, 500);

// fim do sprint (sino para quem está na sala) e aviso para quem entra numa sala em sprint
let zonaAntes = null;
setInterval(() => {
  const z = O.minhaZona(), nome = z && z.name;
  sprints.forEach((sp, sala) => {
    if (sp.fim <= agora()) {
      sprints.delete(sala);
      if (nome === sala && agora() - sp.fim < 5000) { O.som([[784, 0, 0.6], [988, 0.22, 0.6], [1319, 0.44, 0.9]]); O.aviso('🍅 Sprint concluído! Hora de uma pausa de 5 minutos.', [['☕ Ir pro café', () => { const m = S.map(), me = S.me(); const cafes = O.lista(m).filter((o) => o.k === 'cafe'); if (!cafes.length) return; cafes.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)); O.irPara(cafes[0].x, cafes[0].y + 1, 'o café'); }, 'ok']], 15000, '#3fbf86'); }
    }
  });
  if (nome !== zonaAntes) { zonaAntes = nome; const sp = nome && sprints.get(nome); if (sp && sp.fim > agora() && !avisados.has(nome + sp.fim)) avisoSprint(nome, sp, false); }
}, 1000);
// silêncio na sala durante o sprint: a voz não liga entre quem está dentro
function instala() {
  if (S.podeFalar && S.podeFalar._sprint) return; const pf0 = S.podeFalar;
  const f = (p) => {
  if (pf0 && !pf0(p)) return false;
  try {
    const m = S.map(), z = O.minhaZona(); if (!m || !z || !p) return true; const sp = sprints.get(z.name);
    if (sp && sp.sil && sp.fim > agora()) { const zp = O.zonaDe(m, Math.floor(p.x), Math.floor(p.y)); if (zp && zp.name === z.name) return false; }
  } catch (e) {}
  return true;
  }; f._sprint = 1; S.podeFalar = f;
}
instala(); setInterval(instala, 2000);      // a Equipe também mexe nisso: se ela trocar depois, eu embrulho de novo
TIPOS.relogio = {
  nome: 'Relógio da sala', icone: '🍅', acao: 'Sprint de foco', sub: 'Um tempo de foco para a sala inteira, com sino no final.', largura: 460, raio: 2.3,
  novo: () => ({}),
  monta(corpo, mesa) {
    const o = O.acha(mesa.id.replace(/^relogio@/, 'relogio@')), sala = o ? o.sala : (O.minhaZona() || {}).name || '';
    const pinta = () => {
      corpo.textContent = ''; const sp = sprints.get(sala);
      if (sp && sp.fim > agora()) {
        const resta = sp.fim - agora(), c = el('div', 'ob-card');
        c.append(el('b', null, '🍅 Sprint em andamento · ' + (window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(sala) : sala)), el('div', 'ob-grande', Math.floor(resta / 60000) + ':' + String(Math.floor(resta / 1000) % 60).padStart(2, '0')), el('p', 'ob-nota', 'Começado por ' + sp.quem + '. Termina às ' + O.hora(sp.fim) + (sp.sil ? '. Voz da sala desligada até o fim.' : '.')));
        const ac = el('div', 'jg-acoes'); ac.append(bt('Encerrar o sprint', '', () => { sprints.delete(sala); S.send({ k: 'sprint', t: 'fim', sala }); S.toast('Sprint encerrado.'); J.fechar(); })); c.append(ac); corpo.append(c); return;
      }
      let min = 25, sil = true;
      const ops = el('div', 'ob-linha'); [15, 25, 50].forEach((n) => { const b = el('button', 'ob-op' + (n === min ? ' on' : ''), n + ' min'); b.type = 'button'; b.onclick = () => { min = n; [...ops.children].forEach((x) => x.classList.toggle('on', x === b)); }; ops.append(b); });
      const lb = el('label', 'ob-linha'), ck = el('input'); ck.type = 'checkbox'; ck.checked = true; ck.style.cssText = 'width:18px;height:18px;accent-color:#f2b84b'; ck.onchange = () => { sil = ck.checked; };
      lb.append(ck, el('span', null, 'Silêncio na sala (a voz entre quem está aqui dentro só volta no fim)')); lb.style.cssText = 'font-weight:800;font-size:13.5px;cursor:pointer;flex-wrap:nowrap';
      const ac = el('div', 'jg-acoes'); ac.append(bt('🍅 Começar sprint', 'ouro', () => { iniciaSprint(sala, min, sil); J.fechar(); }));
      corpo.append(el('p', 'ob-nota', 'Sala: ' + (sala ? (window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(sala) : sala) : '—') + '. Todo mundo que está aqui vê o cronômetro no relógio da parede e ouve o sino no final.'), ops, lb, ac);
    };
    pinta(); const tm = setInterval(() => { if (!document.body.contains(corpo)) { clearInterval(tm); return; } const sp = sprints.get(sala); if (sp && sp.fim > agora() - 1500) pinta(); }, 1000);
    return { pinta, fecha: () => clearInterval(tm) };
  }
};

O.mudou && O.mudou();
})();
