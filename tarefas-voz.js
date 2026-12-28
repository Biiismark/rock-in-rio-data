// Tarefas por voz: na aba "Minha placa", a pessoa toca no 🎤, fala as tarefas do jeito que vierem na cabeça e a IA
// devolve a lista arrumadinha (uma ação por item, com o prazo que foi dito). Antes de entrar na mesa, a pessoa confere,
// corrige e escolhe quais adicionar. O navegador transcreve a fala; só o texto vai para a IA (nada de áudio sai daqui).
// Sem reconhecimento de fala no navegador (ex.: Firefox), dá para digitar ou usar o ditado do teclado do celular.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || window.SALINHA_DITADO) return;
const { $, el, store } = S, { bt } = J;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const URL0 = CFG.supabaseUrl, pid = () => new URLSearchParams(location.search).get('p') || '';
const MAX_MS = 3 * 60 * 1000;

const css = el('style'); css.textContent = `
.tv{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:16px;background:rgba(242,184,75,.08);border:1px solid rgba(242,184,75,.3)}
.tv-topo{display:flex;align-items:center;gap:12px}
.tv-mic{flex:none;width:56px;height:56px;border-radius:50%;border:0;background:#e5484d;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 0 0 0 rgba(229,72,77,.5);animation:tvPulsa 1.3s ease-in-out infinite}
.tv-mic.parado{background:#3a3f55;animation:none}
@keyframes tvPulsa{50%{box-shadow:0 0 0 12px rgba(229,72,77,0)}}
.tv-topo b{display:block;font:900 15px Nunito,system-ui,sans-serif}.tv-topo small{display:block;color:#b6bbcf;font-weight:700;font-size:12.5px;line-height:1.4}
.tv textarea{min-height:84px;resize:vertical;border-radius:12px;padding:10px 12px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 14.5px/1.45 Nunito,system-ui,sans-serif}
.tv textarea::placeholder{color:#8a90a8}
.tv .tv-prov{color:#9aa0b8;font-style:italic}
.tv-acoes{display:flex;gap:8px;flex-wrap:wrap}
.tv-lista{display:flex;flex-direction:column;gap:6px}
.tv-item{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:rgba(255,255,255,.05)}
.tv-item input[type=checkbox]{accent-color:#f2b84b;width:18px;height:18px;flex:none}
.tv-item input[type=text]{flex:1;min-width:0;border:0;border-radius:9px;padding:7px 9px;background:rgba(0,0,0,.25);color:#f3f1ea;font:700 14px Nunito,system-ui,sans-serif}
.tv-item.fora input[type=text]{opacity:.45;text-decoration:line-through}
.tv-item i{flex:none;font-style:normal;font-size:11.5px;font-weight:900;padding:3px 8px;border-radius:9px;background:rgba(242,184,75,.18);color:#f2b84b;white-space:nowrap}
.tv-nota{font-size:12.5px;font-weight:700;color:#b6bbcf;line-height:1.45}
.tv-gira{display:flex;align-items:center;gap:10px;font-weight:800}.tv-gira::before{content:"";width:18px;height:18px;border-radius:50%;border:3px solid rgba(242,184,75,.3);border-top-color:#f2b84b;animation:tvGira .8s linear infinite}
@keyframes tvGira{to{transform:rotate(360deg)}}
.eq-add .tv-bt{flex:none}
`;
document.head.append(css);

// ---------- quando a IA não responde: separa a fala no jeito simples ----------
const DIAS = '(?:segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo)(?:[- ]feira)?';
const PRAZO = new RegExp('(?<!\\p{L})(até (?:as|às|a|o)? ?\\d{1,2}(?:h\\d{0,2}|:\\d{2})?(?: horas?)?(?: da (?:manhã|tarde|noite))?|até (?:amanhã|hoje|o fim do dia|o meio[- ]dia|o almoço|a próxima semana|o fim da semana|' + DIAS + ')|hoje(?: de (?:manhã|tarde|noite)| à (?:tarde|noite))?|amanhã(?: cedo| de manhã| à tarde| de tarde)?|amanha(?: cedo)?|depois de amanhã|(?:na|nessa|essa|próxima|proxima) ' + DIAS + '|' + DIAS + '|de manhã|à tarde|de tarde|à noite|essa semana|nessa semana|semana que vem|no fim do dia|antes do almoço|depois do almoço)(?!\\p{L})', 'iu');
const ENCHE = /^(?:então|entao|tá|ta|bom|é|ah|tipo|aí|ai|e|eu|preciso|tenho que|tenho de|vou|eu vou|eu preciso|eu tenho que|hoje eu tenho que|também|tambem|depois|primeiro|segundo|terceiro|e depois|daí|dai)\s+/i;
function simples(txt) {
  const partes = String(txt || '').replace(/\s+/g, ' ')
    .split(/[.;!?\n]+|,\s*(?=e\s|depois|também|tambem|aí|ai\s)|\s+(?:e depois|depois disso|e também|e tambem|também|tambem|aí|daí|dai)\s+|,/i)
    .map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (let p of partes) {
    for (let k = 0; k < 4; k++) p = p.replace(ENCHE, '');
    p = p.replace(/^(?:que|de)\s+/i, '').replace(/\s+(?:é isso|só isso|e é isso|acho que é isso|acho que só|e pronto|pronto)$/i, '').trim(); if (p.length < 4 || /^(?:é isso|só isso|acho que é isso|acabou|pronto|deixa eu ver|é só)$/i.test(p)) continue;
    let prazo = ''; const m = p.match(PRAZO); if (m) { prazo = m[1].trim(); p = (p.slice(0, m.index) + p.slice(m.index + m[0].length)).replace(/\s{2,}/g, ' ').replace(/\s+(?:e|até|pra|para)$/i, '').trim(); }
    if (p.length < 3) continue; out.push({ tarefa: (p[0].toUpperCase() + p.slice(1)).slice(0, 80), prazo: prazo.slice(0, 30) });
    if (out.length >= 20) break;
  }
  return out;
}

async function organiza(texto) {
  if (URL0 && pid()) {
    try {
      const r = await fetch(URL0 + '/functions/v1/salinha-resumo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idioma: window.SALINHA_IDIOMA, predio: pid(), modo: 'tarefas', texto }) });
      const d = await r.json();
      if (d && d.ok && Array.isArray(d.tarefas)) return { itens: d.tarefas, ia: true };
      return { itens: simples(texto), ia: false, motivo: d && d.erro };
    } catch (e) { return { itens: simples(texto), ia: false, motivo: 'rede' }; }
  }
  return { itens: simples(texto), ia: false, motivo: 'offline' };
}

// ---------- o painel de ditado ----------
// abre(caixa, { adiciona(itens) }) — desenha dentro de "caixa"; adiciona recebe [{tarefa, prazo}] já conferidos
function abre(caixa, op) {
  caixa.textContent = ''; const box = el('div', 'tv'); caixa.append(box);
  let rec = null, gravando = false, final = '', inicio = 0, timer = 0, mudei = false, fechado = false;
  const micConversa = () => $('#bMic'), micLigado = () => { const b = micConversa(); return !!b && !b.classList.contains('off'); };
  function solta() { gravando = false; clearTimeout(timer); if (rec) { try { rec.onend = null; rec.stop(); } catch (e) {} rec = null; } if (mudei) { mudei = false; const b = micConversa(); if (b && !micLigado()) b.click(); } }
  function fecha() { fechado = true; solta(); caixa.textContent = ''; if (op.fechou) op.fechou(); }

  function tela1() {
    box.textContent = '';
    const topo = el('div', 'tv-topo'), mic = el('button', 'tv-mic' + (SR ? '' : ' parado'), '🎤'), tx = el('div');
    mic.type = 'button'; mic.setAttribute('aria-label', 'Gravar ou parar');
    const tt = el('b'), ts = el('small'); tx.append(tt, ts); topo.append(mic, tx);
    const ta = el('textarea'); ta.placeholder = SR ? 'O que você falar aparece aqui. Ex.: "ligar pro João até as 3, mandar a proposta da Clínica Sol e revisar os criativos de amanhã"' : 'Escreva (ou use o microfone do teclado do celular) as tarefas do jeito que vierem: "ligar pro João até as 3, mandar a proposta da Clínica Sol, revisar os criativos amanhã…"';
    ta.value = final; ta.addEventListener('keydown', (e) => e.stopPropagation()); ta.addEventListener('keyup', (e) => e.stopPropagation()); ta.addEventListener('input', () => { final = ta.value; });
    const prov = el('div', 'tv-prov');
    const ac = el('div', 'tv-acoes'), ok = bt('✨ Organizar tarefas', 'ouro', () => { final = ta.value.trim(); if (!final) { S.toast(SR ? 'Ainda não ouvi nada. Toque no 🎤 e fale as tarefas.' : 'Escreva as tarefas primeiro.'); return; } solta(); tela2(); });
    ac.append(ok, bt('Cancelar', '', fecha));
    box.append(topo, ta, prov, ac);
    const pinta = () => {
      tt.textContent = gravando ? 'Ouvindo… fale suas tarefas' : SR ? (final ? 'Pausado. Toque no 🎤 para continuar' : 'Toque no 🎤 e fale suas tarefas') : 'Escreva suas tarefas';
      ts.textContent = gravando ? 'Pode falar tudo corrido, do jeito que vier. Quando terminar, toque em Organizar tarefas.' + (mudei ? ' Seu microfone da conversa ficou mudo enquanto isso.' : '') : SR ? 'Fale tudo de uma vez: a IA separa em tarefas e entende os prazos ("até as 15h", "amanhã").' : 'Este navegador não ouve a fala aqui (no Chrome, Edge e Safari funciona). Dá para digitar ou usar o 🎤 do teclado do celular.';
      mic.classList.toggle('parado', !gravando);
    };
    function liga() {
      if (!SR || gravando) return;
      try { rec = new SR(); } catch (e) { S.toast('Não consegui ligar o microfone.'); return; }
      rec.lang = 'pt-BR'; rec.continuous = true; rec.interimResults = true;
      final = ta.value.trim(); let base = final;
      rec.onresult = (e) => {
        let fin = '', meio = '';
        for (let i = 0; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript + ' '; else meio += r[0].transcript; }
        final = (base ? base + ' ' : '') + fin.trim(); ta.value = final; prov.textContent = meio; ta.scrollTop = ta.scrollHeight;
      };
      rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { S.toast('O navegador não deixou usar o microfone. Libere o microfone para o site e tente de novo.', 7000); solta(); pinta(); } };
      rec.onend = () => { if (gravando && !fechado && Date.now() - inicio < MAX_MS) { base = final; try { rec.start(); } catch (e) { solta(); pinta(); } } else { solta(); pinta(); prov.textContent = ''; } };
      if (micLigado()) { const b = micConversa(); if (b) { b.click(); mudei = true; } }
      try { rec.start(); } catch (e) { solta(); return; }
      gravando = true; inicio = Date.now(); clearTimeout(timer); timer = setTimeout(() => { solta(); pinta(); S.toast('Parei de ouvir (3 minutos). Toque em Organizar tarefas.'); }, MAX_MS); pinta();
    }
    mic.onclick = () => { if (!SR) { ta.focus(); return; } if (gravando) { solta(); prov.textContent = ''; pinta(); } else liga(); };
    pinta(); if (SR && op.ja !== false) liga(); else setTimeout(() => ta.focus({ preventScroll: true }), 30);
  }

  async function tela2() {
    box.textContent = ''; box.append(el('div', 'tv-gira', 'A IA está organizando suas tarefas…'));
    const r = await organiza(final); if (fechado) return; tela3(r);
  }

  function tela3(r) {
    box.textContent = '';
    const itens = r.itens.map((x) => ({ tarefa: x.tarefa, prazo: x.prazo || '', ok: true }));
    if (!itens.length) { box.append(el('p', 'tv-nota', 'Não achei nenhuma tarefa no que foi falado. Tente de novo dizendo o que precisa fazer, ex.: "ligar pro cliente X, montar a planilha de leads".')); const ac = el('div', 'tv-acoes'); ac.append(bt('🎤 Falar de novo', 'ouro', () => { final = ''; tela1(); }), bt('Cancelar', '', fecha)); box.append(ac); return; }
    box.append(el('b', null, (r.ia ? '✨ ' : '') + itens.length + (itens.length === 1 ? ' tarefa' : ' tarefas') + ' — confira antes de pôr na mesa'));
    if (!r.ia) box.append(el('p', 'tv-nota', r.motivo === 'limite' ? 'A IA do prédio chegou ao limite de hoje, então separei do jeito simples. Corrija o que precisar.' : 'A IA não respondeu agora, então separei do jeito simples. Corrija o que precisar.'));
    const L = el('div', 'tv-lista'); box.append(L);
    const ac = el('div', 'tv-acoes'), add = bt('', 'ouro', () => {
      const sel = itens.filter((x) => x.ok && x.tarefa.trim()); if (!sel.length) { S.toast('Marque pelo menos uma tarefa.'); return; }
      solta(); caixa.textContent = ''; fechado = true; op.adiciona(sel.map((x) => ({ tarefa: x.tarefa.trim(), prazo: x.prazo.trim() })));
    });
    const conta = () => { const n = itens.filter((x) => x.ok && x.tarefa.trim()).length; add.textContent = n ? 'Adicionar ' + n + (n === 1 ? ' tarefa' : ' tarefas') : 'Adicionar'; add.disabled = !n; };
    itens.forEach((x) => {
      const it = el('div', 'tv-item'), ck = el('input'), tx = el('input'); ck.type = 'checkbox'; ck.checked = true; tx.type = 'text'; tx.maxLength = 80; tx.value = x.tarefa;
      ck.onchange = () => { x.ok = ck.checked; it.classList.toggle('fora', !x.ok); conta(); };
      tx.oninput = () => { x.tarefa = tx.value; conta(); }; tx.addEventListener('keydown', (e) => e.stopPropagation()); tx.addEventListener('keyup', (e) => e.stopPropagation());
      it.append(ck, tx); if (x.prazo) it.append(el('i', null, '⏰ ' + x.prazo)); L.append(it);
    });
    setTimeout(() => { try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 60);
    conta(); ac.append(add, bt('🎤 Falar mais', '', () => tela1()), bt('Cancelar', '', fecha)); box.append(ac);
  }

  tela1(); setTimeout(() => { try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 60);
  return { fecha };
}

window.SALINHA_DITADO = { abre, temFala: !!SR, simples };
})();
