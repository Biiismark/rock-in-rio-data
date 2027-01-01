// Reunião: transcrição da conversa (com resumo por IA) e gravador de tela. Dois botões no canto direito do mapa.
// Transcrição: cada navegador transcreve só a própria voz (reconhecimento de fala do navegador) e manda o texto
// para quem ligou a transcrição; todo mundo que está na conversa vê um aviso e pode ficar de fora.
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_REUNIAO) return; window.SALINHA_REUNIAO = 1;
const { $, el, store } = S;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const pid = () => new URLSearchParams(location.search).get('p') || '', eu = () => S.me();
const micLigado = () => { const b = $('#bMic'); return !!b && !b.classList.contains('off'); };
// mesma regra da voz: na mesma sala fechada, ou pertinho no corredor
const junto = (p) => { const me = eu(); if (!me || !p) return false; const z = S.zoneOf(me.x, me.y), zp = S.zoneOf(p.x, p.y); return z || zp ? z === zp : Math.hypot(me.x - p.x, me.y - p.y) <= 4.8; };
const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const dura = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
const carimbo = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); };
const baixa = (blob, nome) => { const a = el('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };

const css = el('style');
css.textContent = `
#canto #bTrans.on,#canto #bRec.on{background:#e5484d;color:#fff;border-color:#ff9a8f;animation:ruPulsa 1.4s ease-in-out infinite}
@keyframes ruPulsa{50%{box-shadow:0 0 0 7px rgba(229,72,77,.25)}}
#ruAviso{position:absolute;left:50%;top:112px;transform:translateX(-50%);z-index:17;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;max-width:calc(100vw - 24px)}
#ruAviso div{pointer-events:auto;display:flex;align-items:center;gap:10px;padding:8px 10px 8px 14px;border-radius:999px;background:rgba(40,14,16,.94);border:1.5px solid #e5484d;color:#f3f1ea;font:800 13px Nunito,system-ui,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.45);max-width:100%}
#ruAviso div span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ruAviso i{font-style:normal;flex:none;width:9px;height:9px;border-radius:50%;background:#ff5d62;animation:ruPisca 1.2s ease-in-out infinite}
#ruAviso button{flex:none;border-radius:999px;padding:6px 12px;background:rgba(255,255,255,.12);color:#f3f1ea;font:800 12px Nunito,system-ui,sans-serif}#ruAviso button.fora{background:#f2b84b;color:#231a05}
@keyframes ruPisca{50%{opacity:.25}}
#ruPainel{position:absolute;right:68px;top:70px;z-index:18;width:min(380px,calc(100vw - 86px));max-height:min(70vh,620px);display:flex;flex-direction:column;border-radius:20px;background:linear-gradient(170deg,#232842,#14161f 70%);border:1px solid rgba(255,255,255,.12);box-shadow:0 22px 60px rgba(0,0,0,.55);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
#ruPainel header{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 16px;border-bottom:1px solid rgba(255,255,255,.08)}
#ruPainel header i{font-style:normal;width:10px;height:10px;border-radius:50%;background:#5a6078;flex:none}#ruPainel.ativa header i{background:#ff5d62;animation:ruPisca 1.2s ease-in-out infinite}
#ruPainel header b{font:900 16px "Bricolage Grotesque",Nunito,system-ui,sans-serif}#ruPainel header span{color:#9aa0b8;font-weight:800;font-size:13px;font-variant-numeric:tabular-nums}
#ruPainel header button{margin-left:auto;width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,.07);color:#cfd3e4;font-weight:900}
.ru-lista{flex:1;min-height:90px;overflow-y:auto;padding:12px 16px;display:flex;flex-direction:column;gap:9px;font-size:14px;line-height:1.4}
.ru-lista p{margin:0}.ru-lista p b{color:#ffd066;font-weight:900}.ru-lista p small{color:#7d839c;font-weight:700;font-size:11.5px;margin-right:6px;font-variant-numeric:tabular-nums}
.ru-lista p.parcial{color:#9aa0b8;font-style:italic}.ru-lista .vazio{color:#9aa0b8;font-weight:700;text-align:center;padding:14px 4px}
.ru-resumo{border-top:1px solid rgba(255,255,255,.08);max-height:44%;overflow-y:auto;padding:12px 16px;font-size:13.5px;line-height:1.45;background:rgba(242,184,75,.06)}
.ru-tar{margin-top:10px;padding:10px;border-radius:12px;background:rgba(95,211,156,.08);border:1px solid rgba(95,211,156,.35)}.ru-tar h4{color:#7dffc0!important}.ru-tar label{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-weight:700}.ru-tar label input{margin-top:3px;accent-color:#3fbf86}.ru-tar label span{flex:1;min-width:0}.ru-tar select{max-width:42%;border-radius:8px;padding:3px 6px;background:rgba(0,0,0,.35);color:#f3f1ea;border:1px solid rgba(255,255,255,.15);font:700 12px Nunito,system-ui,sans-serif}.ru-tar .ok{color:#7dffc0;font-weight:800;margin:6px 0 0}.ru-tar button{margin-top:6px;border-radius:10px;padding:8px 12px;background:#3fbf86;color:#06281a;font:900 13px Nunito,system-ui,sans-serif}
.ru-resumo h4{margin:10px 0 4px;font:900 14.5px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066}.ru-resumo h4:first-child{margin-top:0}.ru-resumo p{margin:0 0 6px}.ru-resumo ul{margin:0 0 6px;padding-left:18px}
.ru-acoes{display:flex;flex-wrap:wrap;gap:7px;padding:10px 12px 12px;border-top:1px solid rgba(255,255,255,.08)}
.ru-acoes button{border-radius:11px;padding:9px 12px;font:900 13px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.08);color:#f3f1ea}.ru-acoes button:hover{background:rgba(255,255,255,.15)}
.ru-conf{flex:1 1 100%;margin:0 2px 2px;font-weight:800;font-size:13.5px;color:#ffd066}
.ru-escolha{display:flex;flex-direction:column;gap:9px;padding:14px 16px 16px}.ru-escolha p{margin:0 0 2px;color:#cfd3e4;font-size:13.5px;font-weight:700;line-height:1.45}
.ru-escolha button{display:block;text-align:left;border-radius:14px;padding:12px 14px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.1);color:#f3f1ea;font-family:inherit}.ru-escolha button:hover{background:rgba(255,255,255,.12)}
.ru-escolha button.pref{border-color:#f2b84b;background:rgba(242,184,75,.1)}.ru-escolha button b{display:block;font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif}.ru-escolha button span{display:block;margin-top:3px;color:#9aa0b8;font-size:12.5px;font-weight:700}
.ru-acoes button.ouro{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05}.ru-acoes button.verm{background:#e5484d;color:#fff}.ru-acoes button[disabled]{opacity:.55}
@media (max-width:760px){#ruPainel{right:8px;left:8px;width:auto;top:auto;bottom:86px;max-height:56vh}}
@media (prefers-reduced-motion:reduce){#canto #bTrans.on,#canto #bRec.on,#ruAviso i,#ruPainel.ativa header i{animation:none}}
`;
document.head.append(css);

let tx = null, gv = null, fora = false, rec = null, querOuvir = false, parcial = '', painel = null, aviso = null, bTrans = null, bRec = null, semFala = false;
S.gravando = () => !!gv;
const outros = new Map();          // quem mais está transcrevendo ou gravando: id -> { n, tx, rec } (horário do último aviso)

// ---------- reconhecimento de fala (só a minha voz) ----------
function ligaRec() {
  if (!SR || rec || !querOuvir) return;
  try {
    rec = new SR(); rec.lang = 'pt-BR'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = (e) => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i], t = (r[0] && r[0].transcript || '').trim(); if (!t) continue; if (r.isFinal) fala(t); else p += t + ' '; } parcial = p.trim(); pintaLista(); };
    rec.onerror = (e) => { if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')) { semFala = true; querOuvir = false; if (tx && tx.ativa) S.toast('O navegador não liberou a transcrição da sua voz. A fala dos colegas continua sendo anotada.', 6000); } };
    rec.onend = () => { rec = null; parcial = ''; if (querOuvir && !semFala) setTimeout(ligaRec, 300); };
    rec.start();
  } catch (e) { rec = null; }
}
function desligaRec() { const r = rec; rec = null; parcial = ''; if (r) { try { r.onend = null; r.stop(); } catch (e) {} } }
function fala(txt) {
  if (!micLigado() || (S.emPrivado && S.emPrivado())) return; const me = eu(); if (!me) return;      // o que se fala numa ligação privada não vai para a transcrição de ninguém
  if (tx && tx.ativa) linha(me.name, txt);
  const para = [...outros.entries()].filter(([id, o]) => o.tx && junto(S.peers.get(id))).map(([id]) => id);
  if (para.length && !fora) S.send({ k: 'ru', t: 'fala', to: para, x: txt.slice(0, 700) });
}
function linha(nome, txt) { if (!tx) return; tx.linhas.push({ t: Date.now(), n: String(nome).slice(0, 18), x: String(txt).slice(0, 700) }); if (tx.linhas.length % 8 === 0) guarda(); pintaLista(); if (tx.linhas.length === 1) pintaAcoes(); }
const guarda = () => { if (tx) store.set('reuniao', { ini: tx.ini, fim: tx.fim || 0, linhas: tx.linhas.slice(-3000), resumo: tx.resumo || '', ia: !!tx.ia, tarefas: tx.tarefas || [], mandadas: !!tx.mandadas }); };
const hoje = () => new Date().toDateString();
const restam = () => { const r = store.get('resumosHoje', null); return r && r.dia === hoje() && r.p === pid() && typeof r.n === 'number' ? r.n : null; };
const texto = () => tx.linhas.map((l) => '[' + hora(l.t) + '] ' + l.n + ': ' + l.x).join('\n');

// ---------- avisos entre as pessoas ----------
const pulso = () => { const me = eu(); if (me && $('#game') && !$('#game').hidden) S.send({ k: 'ru', t: 'on', tx: tx && tx.ativa ? 1 : 0, rec: gv ? 1 : 0, n: me.name }); };
S.on('msg', (d) => {
  if (!d || d.k !== 'ru') return;
  if (d.t === 'on') { if (d.tx || d.rec) outros.set(d.f, { n: String(d.n || 'Alguém').slice(0, 18), tx: d.tx ? Date.now() : 0, rec: d.rec ? Date.now() : 0 }); else outros.delete(d.f); ciclo(); }
  else if (d.t === 'fala' && tx && tx.ativa && Array.isArray(d.to) && eu() && d.to.includes(eu().id)) { const q = S.peers.get(d.f); if (q && typeof d.x === 'string' && d.x.trim()) linha(q.name, d.x.trim()); }
});
function ciclo() {
  const game = $('#game'), agora = Date.now(); if (!game || game.hidden || !eu()) return;
  botoes();
  for (const [id, o] of outros) { if (agora - o.tx > 9000) o.tx = 0; if (agora - o.rec > 9000) o.rec = 0; if ((!o.tx && !o.rec) || !S.peers.has(id)) outros.delete(id); }
  const perto = [...outros.entries()].filter(([id]) => junto(S.peers.get(id))), quemTx = perto.filter(([, o]) => o.tx), quemRec = perto.filter(([, o]) => o.rec);
  // aviso para quem está na conversa de alguém que transcreve ou grava
  const chave = quemTx.map(([, o]) => o.n).join() + '|' + quemRec.map(([, o]) => o.n).join() + '|' + fora;
  if (!quemTx.length && !quemRec.length) { if (aviso) { aviso.remove(); aviso = null; } }
  else if (!aviso || aviso.dataset.k !== chave) {
    if (aviso) aviso.remove(); aviso = el('div'); aviso.id = 'ruAviso'; aviso.dataset.k = chave;
    if (quemTx.length) { const d = el('div'), b = el('button', fora ? 'fora' : '', fora ? 'Voltar a transcrever minha fala' : 'Não transcrever minha fala'); b.type = 'button'; b.onclick = () => { fora = !fora; ciclo(); }; d.append(el('i'), el('span', null, quemTx.map(([, o]) => o.n).join(' e ') + (quemTx.length > 1 ? ' estão' : ' está') + ' transcrevendo esta conversa'), b); aviso.append(d); }
    if (quemRec.length) { const d = el('div'); d.append(el('i'), el('span', null, quemRec.map(([, o]) => o.n).join({ en: ' and ', es: ' y ' }[window.SALINHA_IDIOMA] || ' e ') + (quemRec.length > 1 ? ' estão' : ' está') + ' gravando a tela com o som da conversa')); aviso.append(d); }
    game.append(aviso);
  }
  // a minha voz é transcrita se eu liguei a transcrição ou se estou na conversa de quem ligou (e não pedi para ficar de fora)
  querOuvir = !semFala && micLigado() && ((tx && tx.ativa) || (quemTx.length > 0 && !fora));
  if (querOuvir) ligaRec(); else if (rec) desligaRec();
  if (painel && tx) painel.querySelector('header span').textContent = dura((tx.ativa ? agora : tx.fim) - tx.ini);
  if (bRec && gv) bRec.title = 'Parar a gravação (' + dura(agora - gv.ini) + ')';
}
setInterval(ciclo, 1000); setInterval(pulso, 3000);

// ---------- painel da transcrição ----------
function pintaLista() {
  if (!painel || !tx) return; const lista = painel.querySelector('.ru-lista'), noFim = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 60;
  lista.textContent = '';
  if (!tx.linhas.length && !parcial) lista.append(el('div', 'vazio', tx.ativa ? (SR ? 'Ouvindo… é só conversar. Cada fala aparece aqui com o nome de quem falou.' : 'Este navegador não transcreve a sua voz (use Chrome ou Edge no computador). A fala dos colegas aparece aqui.') : 'Nenhuma fala registrada.'));
  tx.linhas.slice(-400).forEach((l) => { const p = el('p'); p.append(el('small', null, hora(l.t)), el('b', null, l.n + ': '), l.x); lista.append(p); });
  if (parcial && tx.ativa) { const p = el('p', 'parcial'); p.append(el('b', null, eu().name + ': '), parcial + '…'); lista.append(p); }
  if (noFim) lista.scrollTop = lista.scrollHeight;
}
function pintaResumo() {
  if (!painel || !tx) return; let box = painel.querySelector('.ru-resumo');
  if (!tx.resumo) { if (box) box.remove(); return; }
  if (!box) { box = el('div', 'ru-resumo'); painel.querySelector('.ru-acoes').before(box); }
  box.textContent = ''; let ul = null;
  tx.resumo.split('\n').forEach((bruta) => {
    const l = bruta.trim().replace(/\*\*/g, ''); if (!l) { ul = null; return; }
    if (/^#{1,4}\s+/.test(l)) { ul = null; box.append(el('h4', null, l.replace(/^#{1,4}\s+/, ''))); }
    else if (/^[-•*]\s+/.test(l)) { if (!ul) { ul = el('ul'); box.append(ul); } ul.append(el('li', null, l.replace(/^[-•*]\s+/, ''))); }
    else { ul = null; box.append(el('p', null, l)); }
  });
  pintaTarefas(box);
}
// ata automática: as tarefas que a IA achou, cada uma com o responsável; um toque manda para a mesa de cada um
const normN = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function quem(nome) {
  const gente = [eu(), ...S.peers.values()].filter((p) => p && !p.bot && (p === eu() || p.known)), n = normN(nome); if (!n) return null;
  return gente.find((p) => normN(p.name) === n) || gente.find((p) => normN(p.name).split(/\s+/)[0] === n.split(/\s+/)[0]) || null;
}
function pintaTarefas(box) {
  const ts = tx && Array.isArray(tx.tarefas) ? tx.tarefas : []; if (!ts.length) return;
  const sec = el('div', 'ru-tar'); sec.append(el('h4', null, '📋 Tarefas para as mesas'));
  if (tx.mandadas) { sec.append(el('p', 'ok', '✓ Tarefas mandadas para as mesas de cada um.')); ts.forEach((t) => sec.append(el('p', null, '• ' + (t.responsavel || '?') + ': ' + t.tarefa + (t.prazo ? ' (' + t.prazo + ')' : '')))); box.append(sec); return; }
  const gente = [eu(), ...S.peers.values()].filter((p) => p && !p.bot && (p === eu() || p.known)), linhas = [];
  ts.forEach((t) => {
    const lb = el('label'), ck = el('input'), sel = el('select'), alvo = quem(t.responsavel); ck.type = 'checkbox';
    sel.append(new Option('Ninguém', '')); gente.forEach((p) => sel.append(new Option(p === eu() ? p.name + ' (você)' : p.name, p.id)));
    if (alvo) sel.value = alvo.id; ck.checked = !!alvo; sel.onchange = () => { ck.checked = !!sel.value; };
    lb.append(ck, el('span', null, t.tarefa + (t.prazo ? ' (' + t.prazo + ')' : '') + (alvo ? '' : ' · ' + (t.responsavel || 'sem responsável') + ' não está no prédio')), sel); sec.append(lb); linhas.push([t, ck, sel]);
  });
  const ir = el('button', null, 'Mandar para as mesas'); ir.type = 'button';
  ir.onclick = () => {
    let n = 0;
    linhas.forEach(([t, ck, sel]) => {
      if (!ck.checked || !sel.value) return; const txt = t.tarefa + (t.prazo ? ' (' + t.prazo + ')' : '');
      if (eu() && sel.value === eu().id) { const E = window.SALINHA_EQUIPE; if (E && E.addTarefa) E.addTarefa(txt.slice(0, 80)); } else S.send({ k: 'eq', t: 'tarefa', to: sel.value, txt: txt.slice(0, 80) });
      n++;
    });
    if (!n) { S.toast('Marque pelo menos uma tarefa com alguém do prédio.'); return; }
    tx.mandadas = true; guarda(); pintaResumo(); S.toast('📋 ' + n + (n === 1 ? ' tarefa mandada' : ' tarefas mandadas') + '. Cada uma vira um papel na mesa da pessoa.', 6000);
  };
  sec.append(ir); box.append(sec);
}
function pintaAcoes() {
  if (!painel || !tx) return; const ac = painel.querySelector('.ru-acoes'); ac.textContent = ''; painel.classList.toggle('ativa', !!tx.ativa);
  const b = (txt, cls, fn, off) => { const x = el('button', cls || '', txt); x.type = 'button'; x.onclick = fn; if (off) x.disabled = true; ac.append(x); return x; };
  if (tx.ativa) b('Parar transcrição', 'verm', parar);
  else b('Nova transcrição', '', () => { tx = null; if (painel) { painel.remove(); painel = null; } escolhe(); });
  if (tx.confirma) {          // confirmação antes de gastar um resumo
    const n = restam(), aviso = el('p', 'ru-conf', 'Gerar o resumo agora? Usa 1 resumo por IA' + (n != null ? ' (restam ' + n + ' hoje neste prédio).' : ' (são 15 por dia neste prédio).')); ac.append(aviso);
    b('Gerar resumo', 'ouro', () => { tx.confirma = false; resumir(); }); b('Agora não', '', () => { tx.confirma = false; pintaAcoes(); }); return;
  }
  if (tx.ia) b(tx.pedindo ? 'Resumindo…' : tx.resumo ? 'Refazer resumo' : 'Gerar resumo com IA', 'ouro', () => { if (tx.linhas.length < 3) { S.toast('Ainda tem pouca conversa para valer um resumo.'); return; } tx.confirma = true; pintaAcoes(); }, tx.pedindo || !tx.linhas.length);
  else b('Ativar resumo por IA', '', () => { tx.ia = true; guarda(); pintaAcoes(); S.toast('Resumo por IA ativado nesta transcrição. Ele só é gerado quando você pedir.', 5000); });
  if (tx.resumo && window.SALINHA_PLANO && window.SALINHA_PLANO.tem('supremo') && window.SALINHA_PLANO.online()) b(tx.guardado ? 'Guardado no histórico' : 'Guardar no histórico', '', async () => { try { const r = await window.SALINHA_PLANO.rpc('salinha_reuniao_guardar', { p_id: pid(), p_titulo: 'Reunião de ' + new Date(tx.ini).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), p_por: eu().name, p_resumo: tx.resumo }); if (r && r.ok) { tx.guardado = true; pintaAcoes(); S.toast('Resumo guardado. O dono encontra no painel Supremo, em Reuniões.', 5500); } else S.toast('Não consegui guardar agora.'); } catch (e) { S.toast('Não consegui guardar agora.'); } }, !!tx.guardado);
  b('Baixar', '', () => { if (!tx.linhas.length) { S.toast('Ainda não há nada para baixar.'); return; } const cab = 'Transcrição da reunião — ' + new Date(tx.ini).toLocaleString('pt-BR') + '\n\n'; baixa(new Blob([cab + (tx.resumo ? 'RESUMO\n' + tx.resumo + '\n\n----------\n\nTRANSCRIÇÃO\n' : '') + texto() + '\n'], { type: 'text/plain;charset=utf-8' }), 'salinha-reuniao-' + carimbo() + '.txt'); });
  b('Copiar', '', () => { const t = (tx.resumo ? tx.resumo + '\n\n' : '') + texto(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => S.toast('Copiado.'), () => S.toast('Não consegui copiar.')); });
}
function abrePainel() {
  if (painel || !tx) return; const game = $('#game'); if (!game) return;
  painel = el('div'); painel.id = 'ruPainel'; const h = el('header'), x = el('button', null, '✕'); x.type = 'button'; x.title = 'Esconder (a transcrição continua)'; x.onclick = () => { painel.remove(); painel = null; };
  h.append(el('i'), el('b', null, 'Transcrição'), el('span', null, '0:00'), x); painel.append(h, el('div', 'ru-lista'), el('div', 'ru-acoes')); game.append(painel);
  pintaLista(); pintaResumo(); pintaAcoes();
}
function comeca(ia) {
  tx = { ini: Date.now(), fim: 0, ativa: true, linhas: [], resumo: '', pedindo: false, ia: !!ia, confirma: false }; semFala = false; if (painel) { painel.remove(); painel = null; }
  abrePainel(); pulso(); ciclo(); botoes();
  S.toast(SR ? 'Transcrição ligada. Quem está na conversa vê um aviso e pode ficar de fora.' : 'Transcrição ligada. Este navegador não transcreve a sua voz; a dos colegas é anotada.', 6000);
}
// antes de começar: só transcrever, ou transcrever já deixando o resumo por IA ativado
function escolhe() {
  const game = $('#game'); if (!game || painel) return;
  painel = el('div'); painel.id = 'ruPainel'; const h = el('header'), x = el('button', null, '✕'), corpo = el('div', 'ru-escolha'), n = restam(); x.type = 'button'; x.onclick = () => { painel.remove(); painel = null; };
  const op = (titulo, txt, cls, ia) => { const b = el('button', cls); b.type = 'button'; b.append(el('b', null, titulo), el('span', null, txt)); b.onclick = () => { painel.remove(); painel = null; store.set('reuniaoIA', ia ? 1 : 0); comeca(ia); }; return b; };
  h.append(el('i'), el('b', null, 'Transcrever a conversa'), el('span', null, ''), x);
  corpo.append(el('p', null, 'Quem está na conversa vê um aviso e pode ficar de fora. Você escolhe se esta reunião vai ter resumo por IA:'),
    op('Só transcrever', 'Anota quem falou o quê. Não gasta resumo.', store.get('reuniaoIA', 0) ? '' : 'pref', false),
    op('Transcrever com ata por IA', 'Quando você parar, sai a ata com as tarefas de cada um' + (n != null ? '. Restam ' + n + ' hoje.' : '. São 15 por dia neste prédio.'), store.get('reuniaoIA', 0) ? 'pref' : '', true));
  painel.append(h, corpo); game.append(painel);
}
function parar() { if (!tx || !tx.ativa) return; tx.ativa = false; tx.fim = Date.now(); guarda(); pulso(); ciclo(); botoes(); pintaLista(); pintaAcoes();
  // ata automática: com o resumo por IA ligado, a ata sai sozinha quando a reunião acaba
  if (tx.ia && !tx.resumo && tx.linhas.length >= 3) { S.toast('Reunião encerrada. Fazendo a ata com as tarefas de cada um…', 5000); resumir(); } }
async function resumir() {
  if (!tx || tx.pedindo || !tx.linhas.length) return;
  if (!CFG.supabaseUrl || !pid()) { S.toast('O resumo por IA funciona nos prédios criados online.'); return; }
  tx.pedindo = true; pintaAcoes();
  try {
    const r = await fetch(CFG.supabaseUrl + '/functions/v1/salinha-resumo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idioma: window.SALINHA_IDIOMA, predio: pid(), titulo: new Date(tx.ini).toLocaleString('pt-BR'), texto: texto() }) }), d = await r.json();
    if (d && d.ok && d.resumo) { tx.resumo = String(d.resumo); tx.tarefas = Array.isArray(d.tarefas) ? d.tarefas.slice(0, 20) : []; tx.mandadas = false; if (typeof d.restam === 'number') store.set('resumosHoje', { dia: hoje(), p: pid(), n: d.restam }); guarda(); pintaResumo(); }
    else S.toast({ sem_chave: 'O resumo por IA ainda não foi ligado neste servidor. A transcrição você já pode baixar.', limite: 'O limite de resumos de hoje deste prédio foi atingido. Tente amanhã.', curto: 'Ainda tem pouca conversa para resumir.' }[d && d.erro] || 'Não consegui gerar o resumo agora. Tente de novo em instantes.', 6500);
  } catch (e) { S.toast('Não consegui falar com o servidor do resumo. Tente de novo.', 5000); }
  if (tx) { tx.pedindo = false; pintaAcoes(); }
}
const noPlano = (nome) => { const P = window.SALINHA_PLANO; if (!P || P.tem('reuniao')) return true; P.convite(nome); return false; };
function cliqueTrans() {
  if (!tx && !noPlano('A transcrição com resumo por IA')) return;
  if (tx) { if (painel) { painel.remove(); painel = null; } else abrePainel(); return; }
  if (painel) { painel.remove(); painel = null; return; }
  const velha = store.get('reuniao', null);
  if (velha && Array.isArray(velha.linhas) && velha.linhas.length && Date.now() - (velha.fim || velha.ini) < 6 * 3600e3) { tx = { ini: velha.ini, fim: velha.fim || Date.now(), ativa: false, linhas: velha.linhas, resumo: velha.resumo || '', pedindo: false, ia: !!velha.ia || !!velha.resumo, confirma: false, tarefas: Array.isArray(velha.tarefas) ? velha.tarefas : [], mandadas: !!velha.mandadas }; abrePainel(); S.toast('Esta é a sua última transcrição. Toque em "Nova transcrição" para começar outra.', 5500); return; }
  escolhe();
}

// ---------- gravador de tela ----------
async function gravar() {
  if (gv) { pararGravacao(); return; }
  if (!noPlano('O gravador de tela')) return;
  if (S.emPrivado && S.emPrivado()) { S.toast('Termine a ligação privada antes de gravar.', 4500); return; }
  const md = navigator.mediaDevices; if (!md || !md.getDisplayMedia || !window.MediaRecorder) { S.toast('Este aparelho não grava a tela pelo navegador. Use Chrome ou Edge no computador.', 6000); return; }
  // a tela inteira vem primeiro na janela do navegador: assim a gravação continua mostrando tudo quando a pessoa sai para um jogo ou outro programa
  S.toast('Escolha "Tela inteira" e ligue o som do sistema para gravar também o som do jogo.', 9000);
  try { if (md.setCaptureHandleConfig) md.setCaptureHandleConfig({ handle: 'salinha', permittedOrigins: [location.origin] }); } catch (e) {}
  let tela; const som = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  try { tela = await md.getDisplayMedia({ video: { displaySurface: 'monitor', frameRate: { ideal: 30, max: 30 }, width: { max: 1920 }, height: { max: 1080 } }, audio: som, systemAudio: 'include', monitorTypeSurfaces: 'include', selfBrowserSurface: 'include', surfaceSwitching: 'include' }); }
  catch (e) { if (e && e.name === 'TypeError') try { tela = await md.getDisplayMedia({ video: true, audio: true }); } catch (e2) { e = e2; } if (!tela) { S.toast(e && e.name === 'NotAllowedError' ? 'A gravação não começou: nenhuma tela foi escolhida ou o navegador bloqueou. Toque no botão de gravar para tentar de novo.' : 'Não consegui gravar a tela neste navegador. No computador, use o Chrome ou o Edge.', 6500); return; } }
  const g = { ini: Date.now(), tela, partes: [], fontes: new Map(), mic: null, tm: 0 };
  try {
    const A = window.AudioContext || window.webkitAudioContext, ac = g.ac = new A(), dest = ac.createMediaStreamDestination(), somTela = tela.getAudioTracks().length > 0, vt = tela.getVideoTracks()[0];
    // que = monitor (tela inteira), window ou browser (uma aba). O som da tela inteira e o da aba da Salinha já trazem os colegas; o de outra aba ou janela, não.
    const que = () => (vt.getSettings && vt.getSettings().displaySurface) || 'monitor', daSalinha = () => { try { const h = vt.getCaptureHandle && vt.getCaptureHandle(); return !!(h && h.handle === 'salinha'); } catch (e) { return false; } }, jaTem = () => somTela && (que() === 'monitor' || daSalinha());
    if (somTela) ac.createMediaStreamSource(new MediaStream(tela.getAudioTracks())).connect(dest);
    try { g.mic = await md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); g.micG = ac.createGain(); ac.createMediaStreamSource(g.mic).connect(g.micG); g.micG.connect(dest); } catch (e) {}
    // quando o som escolhido não traz os colegas, junta direto as vozes que estão sendo ouvidas
    g.mistura = () => {
      if (g.micG) g.micG.gain.value = micLigado() ? 1 : 0; const tem = jaTem(); if (tem && !g.fontes.size) return;
      for (const p of S.peers.values()) { const a = p.tile && p.tile.a, st = a && a.srcObject; if (!st || !st.getAudioTracks().length) continue; let f = g.fontes.get(p.id); if (!f || f.st !== st) { if (f) { try { f.no.disconnect(); } catch (e) {} } const no = ac.createMediaStreamSource(st), gn = ac.createGain(); no.connect(gn); gn.connect(dest); f = { st, no, gn }; g.fontes.set(p.id, f); } f.gn.gain.value = tem || a.muted ? 0 : a.volume; }
    };
    g.mistura(); g.tm = setInterval(g.mistura, 700);
    const fluxo = new MediaStream([...tela.getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const tipo = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    g.ext = tipo.startsWith('video/mp4') ? 'mp4' : 'webm';
    g.rec = new MediaRecorder(fluxo, tipo ? { mimeType: tipo, videoBitsPerSecond: 5000000 } : undefined);
    g.rec.ondataavailable = (e) => { if (e.data && e.data.size) g.partes.push(e.data); };
    g.rec.onstop = () => { const blob = new Blob(g.partes, { type: g.rec.mimeType || 'video/webm' }); if (blob.size) { baixa(blob, 'salinha-gravacao-' + carimbo() + '.' + g.ext); S.toast('Gravação salva na pasta de downloads (' + dura(Date.now() - g.ini) + ').', 6000); } else S.toast('A gravação saiu vazia.', 4000); };
    tela.getVideoTracks()[0].addEventListener('ended', () => { if (gv === g) pararGravacao(); });
    g.rec.start(1000); gv = g; pulso(); botoes();
    const q = que();
    S.toast(q === 'monitor' ? (somTela ? 'Gravando a tela inteira, com o som do computador. Pode abrir jogos e outros programas. Para parar, volte aqui e toque no botão vermelho.' : 'Gravando a tela inteira, com a sua voz e a dos colegas, mas sem o som do jogo. Para ter esse som, pare e ligue o som do sistema na hora de escolher a tela.')
      : q === 'window' ? 'Atenção: você escolheu só uma janela. Se abrir outro programa, ele não aparece. Para gravar tudo, pare e escolha "Tela inteira".' : 'Atenção: você escolheu só uma aba. Se sair dela, o resto não aparece. Para gravar tudo, pare e escolha "Tela inteira".', q === 'monitor' ? 8000 : 11000);
  } catch (e) { tela.getTracks().forEach((t) => t.stop()); if (g.mic) g.mic.getTracks().forEach((t) => t.stop()); S.toast('Não consegui começar a gravação.', 4500); }
}
function pararGravacao() {
  const g = gv; if (!g) return; gv = null; clearInterval(g.tm);
  try { if (g.rec.state !== 'inactive') g.rec.stop(); } catch (e) {}
  g.tela.getTracks().forEach((t) => t.stop()); if (g.mic) g.mic.getTracks().forEach((t) => t.stop()); setTimeout(() => { try { g.ac.close(); } catch (e) {} }, 1500);
  pulso(); botoes();
}

// ---------- botões no canto ----------
function botoes() {
  const canto = $('#canto'); if (!canto) return;
  if (!bTrans || !bTrans.isConnected) {
    const faz = (id, tt, svg, fn) => { const b = el('button'); b.id = id; b.type = 'button'; b.title = tt; b.setAttribute('aria-label', tt); b.innerHTML = "<svg viewBox='0 0 24 24'>" + svg + '</svg>'; b.onclick = () => { fn(); b.blur(); }; return b; };
    bRec = faz('bRec', 'Gravar a tela', "<circle cx='12' cy='12' r='8'/><circle cx='12' cy='12' r='3.2' fill='currentColor'/>", gravar);
    bTrans = faz('bTrans', 'Transcrever a conversa (com resumo por IA)', "<path d='M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7'/>", cliqueTrans);
    canto.prepend(bTrans, bRec);
    if (!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.MediaRecorder)) bRec.hidden = true;
  }
  bTrans.classList.toggle('on', !!(tx && tx.ativa)); bRec.classList.toggle('on', !!gv);
  if (!gv) bRec.title = 'Gravar a tela';
}
S.on('enter', () => { outros.clear(); fora = false; setTimeout(botoes, 400); if (!store.get('dicaReuniao', 0)) { store.set('dicaReuniao', 1); setTimeout(() => S.toast('Novidade: no canto direito dá para transcrever a conversa (com resumo por IA) e gravar a tela.', 7000), 24000); } });
addEventListener('pagehide', () => { if (tx) guarda(); });
window.SALINHA_REUNIAO = { estado: () => ({ tx: tx && { ativa: tx.ativa, linhas: tx.linhas.length, resumo: !!tx.resumo }, gravando: !!gv, outros: [...outros.keys()], fora }) };
})();
