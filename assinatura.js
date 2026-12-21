// Assinatura do plano: o dono escolhe o plano, informa os dados de cobrança e paga pelo Asaas (Pix, boleto ou cartão).
// O plano libera sozinho quando o Asaas avisa o servidor que o pagamento entrou. Aqui só mostramos o estado e os links.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, P = window.SALINHA_PLANO, CFG = window.SALINHA_CONFIG || {}; if (!S || !J || !P || J.TIPOS.assinatura) return;
const { $, el, store } = S, { TIPOS, bt } = J;
const token = () => (store.get('donos', {}) || {})[P.pid()] || '';
const PLANOS = [
  { id: 'essencial', nome: 'Essencial', mes: '49,90', anoMes: '39,90', ano: '478,80', pts: ['Até 5 pessoas ao mesmo tempo', 'Voz, câmera, chat e tela', 'Sede com as salas básicas'] },
  { id: 'time', nome: 'Time', mes: '97,90', anoMes: '77,90', ano: '934,80', destaque: true, pts: ['Até 15 pessoas, com a sede completa', 'Transcrição com resumo por IA e gravador', 'Sala de jogos, música e todos os personagens'] },
  { id: 'supremo', nome: 'Supremo', mes: '197,90', anoMes: '157,90', ano: '1.894,80', pts: ['Tudo do Time, com pessoas ilimitadas', 'Marca da empresa, salas com senha e presença', 'Telão de vendas com metas e ranking'] }
];
const NOME = { essencial: 'Essencial', time: 'Time', supremo: 'Supremo' };
const ERROS = { sem_chave: 'A cobrança ainda não está ligada neste site.', dono: 'Só quem criou o prédio consegue assinar, e neste mesmo aparelho.', doc: 'CPF ou CNPJ inválido. Confira os números.', nome: 'Escreva o nome completo ou a razão social.', email: 'E-mail inválido.', ja_ativa: 'Esse plano já está ativo neste prédio.', calma: 'Espere alguns segundos e tente de novo.', plano: 'Escolha um plano.', origem: 'Abra a Salinha pelo endereço oficial para assinar.', banco: 'Não consegui falar com o servidor agora.' };
const servidor = async (acao, extra) => { const r = await fetch(CFG.supabaseUrl + '/functions/v1/salinha-assinar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ acao, predio: P.pid(), token: token() }, extra || {})) }); return r.json(); };
const dia = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
const docOk = (v) => {
  const c = String(v || '').replace(/\D/g, '');
  if (c.length === 11) { if (/^(\d)\1{10}$/.test(c)) return false; for (let t = 9; t < 11; t++) { let s = 0; for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i); if (((s * 10) % 11) % 10 !== Number(c[t])) return false; } return true; }
  if (c.length === 14) { if (/^(\d)\1{13}$/.test(c)) return false; const dv = (n) => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += Number(c[i]) * p--; if (p < 2) p = 9; } const r = s % 11; return r < 2 ? 0 : 11 - r; }; return dv(12) === Number(c[12]) && dv(13) === Number(c[13]); }
  return false;
};

const css = el('style');
css.textContent = `
.as-pag{display:flex;flex-direction:column;gap:12px;font-family:Nunito,system-ui,sans-serif}.as-pag p{margin:0;color:#cfd3e4;font-size:13.5px;font-weight:700;line-height:1.45}.as-pag p.fraco{color:#9aa0b8;font-size:12.5px}
.as-estado{padding:12px 14px;border-radius:15px;background:rgba(255,255,255,.06);display:flex;flex-direction:column;gap:6px}.as-estado b{font:900 16px "Bricolage Grotesque",Nunito,sans-serif}.as-estado.ok{background:rgba(95,211,156,.13);border:1px solid rgba(95,211,156,.4)}.as-estado.alerta{background:rgba(242,184,75,.13);border:1px solid rgba(242,184,75,.45)}.as-estado.ruim{background:rgba(229,72,77,.13);border:1px solid rgba(229,72,77,.45)}
.as-ciclo{display:flex;gap:6px;padding:4px;border-radius:14px;background:rgba(0,0,0,.28)}.as-ciclo button{flex:1;border-radius:11px;padding:9px 10px;font:900 13.5px Nunito,system-ui,sans-serif;background:none;color:#9aa0b8}.as-ciclo button.on{background:#f2b84b;color:#231a05}
.as-planos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.as-plano{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1.5px solid transparent;text-align:left;color:#f3f1ea;cursor:pointer}
.as-plano.dest{border-color:rgba(255,208,102,.55);background:rgba(242,184,75,.1)}.as-plano.sel{border-color:#ffd066;box-shadow:0 0 0 3px rgba(255,208,102,.25)}
.as-plano h4{margin:0;font:900 16px "Bricolage Grotesque",Nunito,sans-serif;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.as-plano h4 em{font:900 10.5px Nunito,sans-serif;font-style:normal;background:#ffd066;color:#231a05;border-radius:999px;padding:2px 7px}
.as-plano .v{font:900 19px "Bricolage Grotesque",Nunito,sans-serif;color:#ffd066}.as-plano .v small{display:block;font:800 11.5px Nunito,sans-serif;color:#9aa0b8}
.as-plano ul{margin:2px 0 0;padding-left:16px;font-size:12px;line-height:1.35;color:#cfd3e4;font-weight:700;display:flex;flex-direction:column;gap:3px}
.as-plano .at{font:900 11.5px Nunito,sans-serif;color:#7dffc0}
.as-campo{display:flex;flex-direction:column;gap:6px;font:800 13px Nunito,system-ui,sans-serif;color:#cfd3e4}.as-campo input{border-radius:12px;padding:11px 12px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 15px Nunito,system-ui,sans-serif;min-width:0}
.as-pagar{display:block;text-align:center;text-decoration:none;border-radius:14px;padding:14px;font:900 16px Nunito,system-ui,sans-serif;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}
@media (max-width:640px){.as-planos{grid-template-columns:1fr}}
`;
document.head.append(css);

let pre = null;                     // plano e ciclo sugeridos por quem chamou
TIPOS.assinatura = {
  nome: 'Plano e assinatura', icone: '💳', acao: '', sub: 'Escolha o plano do prédio e pague por Pix, boleto ou cartão.', largura: 640,
  novo: () => ({}),
  monta(corpo) {
    const pag = el('div', 'as-pag'); corpo.append(pag);
    let dados = null, ciclo = (pre && pre.ciclo) || 'mes', sel = (pre && pre.plano) || '', tela = 'inicio', link = '', vivo = true, eraAtiva = null; pre = null;
    const campo = (rot, inp) => { const l = el('label', 'as-campo', rot); l.append(inp); return l; };
    const preco = (p) => 'R$ ' + (ciclo === 'ano' ? p.anoMes : p.mes);
    const busca = async () => { try { const r = await P.rpc('salinha_assinatura', { p_id: P.pid(), p_token: token() }); if (r && r.ok) dados = r; else dados = { ok: false }; } catch (e) { if (!dados) dados = { erro: true }; } };

    function estado() {
      const a = dados && dados.assinatura, cx = el('div', 'as-estado'), ac = el('div', 'jg-acoes'); ac.style.justifyContent = 'flex-start';
      const pagar = (url, txt) => { if (!url) return; const l = el('a', 'jg-bt ouro', txt); l.href = url; l.target = '_blank'; l.rel = 'noopener'; l.style.textDecoration = 'none'; ac.append(l); };
      if (!a) { cx.append(el('b', null, 'Plano atual: ' + (NOME[dados.plano_atual] || 'Time')), el('p', null, 'Este prédio ainda não tem assinatura. Escolha um plano abaixo.')); return cx; }
      if (a.status === 'ativa') { cx.classList.add('ok'); cx.append(el('b', null, 'Assinatura ativa · plano ' + NOME[a.plano] + (a.ciclo === 'ano' ? ' anual' : ' mensal')), el('p', null, 'Pago até ' + dia(a.pago_ate) + '. A próxima cobrança chega sozinha por e-mail.')); }
      else if (a.status === 'atrasada') { cx.classList.add('ruim'); cx.append(el('b', null, 'Pagamento atrasado · plano ' + NOME[a.plano]), el('p', null, 'Pague a fatura para o prédio não voltar ao plano Essencial.')); pagar(a.fatura_url, 'Pagar a fatura'); }
      else if (a.status === 'cancelada') { cx.classList.add('alerta'); cx.append(el('b', null, 'Assinatura cancelada'), el('p', null, a.pago_ate && dados.plano_atual === a.plano ? 'O plano ' + NOME[a.plano] + ' continua valendo até ' + dia(a.pago_ate) + '.' : 'O prédio está no plano ' + (NOME[dados.plano_atual] || 'Essencial') + '. Escolha um plano para voltar.')); }
      else { cx.classList.add('alerta'); cx.append(el('b', null, 'Aguardando o pagamento · plano ' + NOME[a.plano]), el('p', null, 'Assim que o pagamento entrar, o plano libera sozinho. No Pix costuma levar menos de um minuto.')); pagar(a.fatura_url, 'Abrir a fatura'); }
      if (a.troca_plano) { cx.append(el('p', null, 'Troca para o plano ' + NOME[a.troca_plano] + ' aguardando pagamento.')); pagar(a.troca_fatura, 'Pagar a troca'); }
      if (a.status === 'ativa' || a.status === 'atrasada' || a.status === 'pendente') ac.append(bt('Cancelar assinatura', 'verm', () => { tela = 'cancelar'; pinta(); }));
      if (ac.children.length) cx.append(ac); return cx;
    }
    function escolha() {
      const frag = el('div', 'as-pag'), cic = el('div', 'as-ciclo'), grade = el('div', 'as-planos'), a = dados && dados.assinatura;
      [['mes', 'Mensal'], ['ano', 'Anual, 20% a menos']].forEach(([k, t]) => { const b = el('button', ciclo === k ? 'on' : '', t); b.type = 'button'; b.onclick = () => { ciclo = k; pinta(); }; cic.append(b); });
      PLANOS.forEach((p) => {
        const c = el('button', 'as-plano' + (p.destaque ? ' dest' : '') + (sel === p.id ? ' sel' : '')), h = el('h4', null, p.nome), v = el('div', 'v', preco(p) + ' '), ul = el('ul'); c.type = 'button';
        if (p.destaque) h.append(el('em', null, 'recomendado')); v.append(el('small', null, 'por mês' + (ciclo === 'ano' ? ' · R$ ' + p.ano + ' por ano' : ''))); p.pts.forEach((t) => ul.append(el('li', null, t)));
        c.append(h, v, ul); if (a && a.status === 'ativa' && a.plano === p.id && a.ciclo === ciclo) c.append(el('div', 'at', '✓ é o seu plano hoje'));
        c.onclick = () => { sel = p.id; pinta(); }; grade.append(c);
      });
      frag.append(cic, grade);
      const p = PLANOS.find((q) => q.id === sel);
      if (p) { const ac = el('div', 'jg-acoes'); ac.append(bt('Assinar o ' + p.nome + ' por R$ ' + (ciclo === 'ano' ? p.ano + ' por ano' : p.mes + ' por mês'), 'ouro', () => { tela = 'dados'; pinta(); })); frag.append(ac); }
      return frag;
    }
    function formulario() {
      const frag = el('div', 'as-pag'), p = PLANOS.find((q) => q.id === sel), g = store.get('cobranca', {}) || {}, nome = el('input'), doc = el('input'), mail = el('input'), ac = el('div', 'jg-acoes');
      nome.type = 'text'; nome.maxLength = 80; nome.placeholder = 'Nome completo ou razão social'; nome.autocomplete = 'name'; nome.value = g.nome || '';
      doc.type = 'text'; doc.inputMode = 'numeric'; doc.maxLength = 18; doc.placeholder = 'Só números'; doc.autocomplete = 'off';
      mail.type = 'email'; mail.maxLength = 120; mail.placeholder = 'Para receber as faturas'; mail.autocomplete = 'email'; mail.value = g.email || '';
      const vai = bt('Gerar o pagamento', 'ouro', async () => {
        if (nome.value.trim().length < 3) { S.toast(ERROS.nome); nome.focus(); return; } if (!docOk(doc.value)) { S.toast(ERROS.doc); doc.focus(); return; } if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { S.toast(ERROS.email); mail.focus(); return; }
        vai.disabled = true; vai.textContent = 'Gerando…'; store.set('cobranca', { nome: nome.value.trim(), email: mail.value.trim() });
        try {
          const r = await servidor('criar', { plano: sel, ciclo, nome: nome.value.trim(), doc: doc.value, email: mail.value.trim() });
          if (r && r.ok) { link = r.url || ''; tela = 'pagar'; await busca(); pinta(); return; }
          S.toast(r && r.erro === 'asaas' ? 'O Asaas recusou: ' + (r.detalhe || 'tente de novo') : (r && ERROS[r.erro]) || 'Não consegui gerar o pagamento agora.', 7000);
        } catch (e) { S.toast('Não consegui gerar o pagamento agora.'); }
        vai.disabled = false; vai.textContent = 'Gerar o pagamento';
      });
      ac.append(bt('Voltar', '', () => { tela = 'inicio'; pinta(); }), vai);
      frag.append(el('p', null, 'Plano ' + p.nome + (ciclo === 'ano' ? ' anual · R$ ' + p.ano + ' por ano' : ' mensal · R$ ' + p.mes + ' por mês') + '. Na próxima tela você escolhe Pix, boleto ou cartão.'),
        campo('Nome completo ou razão social', nome), campo('CPF ou CNPJ', doc), campo('E-mail', mail), ac,
        el('p', 'fraco', 'Esses dados vão para o Asaas, a empresa que processa o pagamento e emite a cobrança. A Salinha não guarda o seu CPF nem os dados do cartão.'));
      setTimeout(() => (nome.value ? doc : nome).focus(), 60);
      return frag;
    }
    function pagamento() {
      const frag = el('div', 'as-pag');
      if (link) { const l = el('a', 'as-pagar', 'Abrir a página de pagamento'); l.href = link; l.target = '_blank'; l.rel = 'noopener'; frag.append(el('p', null, 'Cobrança criada. Abra a página de pagamento, escolha Pix, boleto ou cartão e pague por lá.'), l); }
      else frag.append(el('p', null, 'Cobrança criada. O Asaas mandou a fatura para o seu e-mail; ela também aparece aqui em instantes.'));
      frag.append(el('p', 'fraco', 'Pode deixar esta janela aberta: quando o pagamento entrar, o plano libera sozinho e aparece aqui.'));
      return frag;
    }
    function cancelar() {
      const frag = el('div', 'as-pag'), ac = el('div', 'jg-acoes'), a = dados && dados.assinatura;
      const sim = bt('Sim, cancelar', 'verm', async () => { sim.disabled = true; try { const r = await servidor('cancelar'); if (r && r.ok) { S.toast('Assinatura cancelada. Nenhuma nova cobrança será feita.', 6000); tela = 'inicio'; await busca(); pinta(); return; } S.toast((r && ERROS[r.erro]) || 'Não consegui cancelar agora.'); } catch (e) { S.toast('Não consegui cancelar agora.'); } sim.disabled = false; });
      ac.append(bt('Manter a assinatura', 'ouro', () => { tela = 'inicio'; pinta(); }), sim);
      frag.append(el('p', null, 'Cancelar a assinatura deste prédio?'), el('p', null, a && a.status === 'ativa' && a.pago_ate ? 'As cobranças param agora e o plano ' + NOME[a.plano] + ' continua valendo até ' + dia(a.pago_ate) + '. Depois disso o prédio volta para o Essencial.' : 'As cobranças param agora.'), ac);
      return frag;
    }
    function pinta() {
      if (!vivo) return; pag.textContent = '';
      if (!P.online() || !token()) { pag.append(el('p', null, 'A assinatura é feita por quem criou o prédio, no mesmo aparelho em que ele foi criado.')); return; }
      if (!dados) { pag.append(el('p', null, 'Buscando a assinatura…')); return; }
      if (dados.erro || dados.ok === false) { pag.append(el('p', null, dados.erro ? 'Não consegui falar com o servidor agora. Feche e abra de novo.' : ERROS.dono)); return; }
      if (tela === 'dados' && sel) { pag.append(formulario()); return; }
      if (tela === 'cancelar') { pag.append(cancelar()); return; }
      pag.append(estado()); if (tela === 'pagar') pag.append(pagamento()); else pag.append(escolha());
    }
    const confere = async () => {
      if (!vivo || tela === 'dados' || tela === 'cancelar') return; const antes = JSON.stringify(dados); await busca(); if (!vivo) return;
      const a = dados && dados.assinatura, ativa = !!(a && a.status === 'ativa') && !(a && a.troca_plano);
      if (eraAtiva === false && ativa) { S.toast('Pagamento confirmado! Plano ' + NOME[a.plano] + ' liberado.', 7000); tela = 'inicio'; link = ''; try { P.recarrega(); } catch (e) {} }
      eraAtiva = ativa; if (JSON.stringify(dados) !== antes) pinta();
    };
    pinta(); busca().then(() => { const a = dados && dados.assinatura; eraAtiva = !!(a && a.status === 'ativa') && !(a && a.troca_plano); if (sel && !(a && a.status === 'ativa' && a.plano === sel)) tela = 'inicio'; pinta(); });
    const tm = setInterval(confere, 6000);
    return { fecha: () => { vivo = false; clearInterval(tm); } };
  }
};

function abre(plano, ciclo) { if (plano || ciclo) pre = { plano: plano || '', ciclo: ciclo === 'ano' ? 'ano' : 'mes' }; if (S.closePops) S.closePops(); J.abrir({ k: 'assinatura', id: 'assinatura@0' }); }
function botao() {
  const pop = $('#admin'); if (!pop || $('#asBotao') || !P.online() || !token()) return;
  const b = el('button', 'cta', '💳 Plano e assinatura'); b.id = 'asBotao'; b.type = 'button'; b.style.cssText = 'margin:14px 14px 2px;width:auto;padding:12px;font-size:15px;display:block';
  b.onclick = () => { pop.hidden = true; abre(); }; pop.prepend(b);
}
S.on('enter', () => setTimeout(() => {
  botao(); if (!P.online() || !token()) return;
  const voltou = /[?&]assinatura=ok/.test(location.search), q = store.get('querAssinar', null);
  if (voltou) { try { const u = new URL(location.href); u.searchParams.delete('assinatura'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {} }
  if (q) store.set('querAssinar', null);
  const quer = voltou ? {} : q && q.plano && Date.now() - (q.em || 0) < 3 * 3600 * 1000 ? q : null; if (!quer) return;
  let n = 0; const t = setInterval(() => { n++; const T = window.SALINHA_TUTORIAL; if (n > 300) { clearInterval(t); return; } if ((T && T.passo() >= 0) || (J.aberto && J.aberto())) return; clearInterval(t); abre(quer.plano, quer.ciclo); }, 2000);
}, 900));
window.SALINHA_ASSINATURA = { abre };
})();
