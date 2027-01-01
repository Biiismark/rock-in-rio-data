// Quadragésima primeira rodada: quando alguém é banido, a sala muda de endereço. Quem continua liberado passa para o novo sem cair:
// por alguns segundos fica nos dois (as mensagens repetidas são descartadas) e quem foi tirado some na hora, com a voz e a câmera cortadas.
const R = String.raw;
export const app = [
[R`    const client = sb; let ch = null, visto = true;
    const junta = () => {`, R`    const client = sb; let ch = null, visto = true, velho = null, tmVelho = 0, serie = 0; const vistas = new Set();
    const gente = (c) => { try { return c ? Object.values(c.presenceState()).map((a) => a[0]).filter(Boolean) : []; } catch (e) { return []; } };
    const todos = () => { const m = new Map(); gente(velho).concat(gente(ch)).forEach((q) => m.set(q.id, q)); return [...m.values()]; };
    const recebe = (payload) => { const u = payload && payload._u; if (u) { if (vistas.has(u)) return; vistas.add(u); if (vistas.size > 4000) vistas.delete(vistas.values().next().value); } h.msg(payload); };
    const largaVelho = () => { clearTimeout(tmVelho); const v = velho; velho = null; if (!v) return; try { v.untrack(); client.removeChannel(v); } catch (e) {} h.roster(todos()); };
    const muda = (chave) => {
      if (chave === roomKey) return; roomKey = chave; largaVelho(); velho = ch; junta(); tmVelho = setTimeout(largaVelho, 22000);
    };
    const junta = () => {`],
[R`() => { if (c === ch) h.roster(Object.values(c.presenceState()).map((a) => a[0]).filter(Boolean)); });`, R`() => { if (c === ch || c === velho) h.roster(todos()); });`],
[R`({ payload }) => { if (c === ch) h.msg(payload); });`, R`({ payload }) => { if (c === ch || c === velho) recebe(payload); });`],
[R`    return { meta: (m) => { meta = m; return ch.track(m); }, visivel: (on, m2) => { visto = !!on; try { if (on) { meta = m2 || meta; ch.track(meta); } else ch.untrack(); } catch (e) {} }, send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }),`,
 R`    return { muda, meta: (m) => { meta = m; if (velho) try { velho.track(m); } catch (e) {} return ch.track(m); }, visivel: (on, m2) => { visto = !!on; try { if (on) { meta = m2 || meta; ch.track(meta); if (velho) velho.track(meta); } else { ch.untrack(); if (velho) velho.untrack(); } } catch (e) {} },
      send: (p) => { if (velho) { p = Object.assign({}, p, { _u: meta.id + ':' + (++serie) }); try { velho.send({ type: 'broadcast', event: 'm', payload: p }); } catch (e) {} } return ch.send({ type: 'broadcast', event: 'm', payload: p }); },`],
[R`close: () => { try { ch.untrack(); client.removeChannel(ch); } catch (e) {} } };
  }`, R`close: () => { try { if (velho) { clearTimeout(tmVelho); velho.untrack(); client.removeChannel(velho); velho = null; } ch.untrack(); client.removeChannel(ch); } catch (e) {} } };
  }`],
[R`let firstRoster = true;
function onRoster(list) {`, R`let firstRoster = true; const tirados = new Set();
// o servidor avisou que a sala mudou de endereço (alguém foi banido) e quem foi tirado dela
API.trocaSala = (chave, fora) => {
  let corta = false; for (const id of Array.isArray(fora) ? fora : []) if (id !== me.id && !tirados.has(id)) { tirados.add(id); corta = corta || peers.has(id); }
  if (corta) for (const p of [...peers.values()]) if (tirados.has(p.id)) { dropPC(p, false); peers.delete(p.id); sys(p.name + ' saiu'); refreshPeople(); }
  if (chave && /^[a-z0-9]{8,64}$/.test(chave) && chave !== room && net && net.muda) { room = chave; net.muda(chave); }
};
function onRoster(list) {
  list = list.filter((m) => !(m && tirados.has(m.id)));`],
[R`  if (!m || m.f === me.id) return;
  const p = peers.get(m.f);`, R`  if (!m || m.f === me.id || tirados.has(m.f)) return;
  const p = peers.get(m.f);`],
];
