// Plano Supremo: marca da empresa no prédio, metas do telão, salas com senha, histórico de reuniões e relatório de presença.
// O dono abre o painel pelo botão de coroa no canto direito. Quem não é dono só vê o resultado (marca, portas com senha).
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS, P = window.SALINHA_PLANO; if (!S || !J || !P || J.TIPOS.supremo) return;
const { $, el, store } = S, { TIPOS, bt } = J;
const token = () => (store.get('donos', {}) || {})[P.pid()] || '';
const dinheiro = (c) => { try { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((c || 0) / 100); } catch (e) { return 'R$ ' + ((c || 0) / 100).toFixed(2); } };
const tempo = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? h + ' h ' + String(m).padStart(2, '0') + ' min' : m + ' min'; };
const baixa = (blob, nome) => { const a = el('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };

const css = el('style');
css.textContent = `
#canto #bSup{color:#ffd066}
.sp-abas{display:flex;gap:6px;overflow-x:auto;padding:4px;border-radius:14px;background:rgba(0,0,0,.28);scrollbar-width:none}
.sp-abas button{flex:1 0 auto;border-radius:11px;padding:9px 12px;font:900 13.5px Nunito,system-ui,sans-serif;background:none;color:#9aa0b8;white-space:nowrap}.sp-abas button.on{background:#f2b84b;color:#231a05}
.sp-pag{display:flex;flex-direction:column;gap:12px}.sp-pag p{margin:0;color:#cfd3e4;font-size:13.5px;font-weight:700;line-height:1.45}.sp-pag p.fraco{color:#9aa0b8;font-size:12.5px}
.sp-campo{display:flex;flex-direction:column;gap:6px;font:800 13px Nunito,system-ui,sans-serif;color:#cfd3e4}
.sp-campo input[type=text],.sp-campo input[type=password],.sp-campo input[type=number],.sp-campo input[type=search]{border-radius:12px;padding:10px 12px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 15px Nunito,system-ui,sans-serif;min-width:0}
.sp-linha{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.sp-linha>*{min-width:0}
.sp-logo{width:84px;height:84px;border-radius:16px;background:#fbf7ee;display:grid;place-items:center;overflow:hidden;flex:none;color:#9aa0b8;font:800 12px Nunito,system-ui,sans-serif;text-align:center}.sp-logo img{max-width:88%;max-height:88%}
.sp-sala{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:13px;background:rgba(255,255,255,.05)}.sp-sala b{flex:1;min-width:0;font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sp-sala input{width:118px;border-radius:10px;padding:8px 10px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;font:700 14px Nunito,system-ui,sans-serif}
.sp-lista{display:flex;flex-direction:column;gap:6px;max-height:min(46vh,380px);overflow-y:auto}
.sp-item{padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.05);font-size:13.5px}.sp-item b{font-weight:900}.sp-item small{display:block;color:#9aa0b8;font-weight:700;margin-top:2px}
.sp-item .txt{margin-top:8px;white-space:pre-wrap;color:#e6e7ee;line-height:1.45}.sp-item .topo{display:flex;gap:8px;align-items:center;cursor:pointer}.sp-item .topo div{flex:1;min-width:0}
.sp-dia{font:900 13px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066;margin:6px 2px 0}
.sp-vazio{color:#9aa0b8;text-align:center;font-weight:700;padding:16px 6px;font-size:14px}
`;
document.head.append(css);

// ---------- marca no prédio: cor nas portas e placa com o logo na recepção ----------
let logoImg = null, logoSrc = '';
function marcaAtual() {
  const m = P.tem('supremo') ? P.info().marca : null; window.SALINHA_MARCA = m && (m.cor || m.logo || m.nome) ? m : null;
  const src = m && typeof m.logo === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(m.logo) ? m.logo : '';
  if (src !== logoSrc) { logoSrc = src; logoImg = null; if (src) { const i = new Image(); i.onload = () => { logoImg = i; }; i.src = src; } }
}
P.aoMudar(marcaAtual);
function placa(c, m, ox, oy, s) {
  const M = window.SALINHA_MARCA; if (!M || (!logoImg && !M.nome)) return;
  const o = m && m.cena && m.cena.wall && m.cena.wall.find((q) => q.k === 'wmap'); if (!o) return;
  const w = 1.7 * s, h = 0.84 * s, x = ox + o.x * s - w / 2, y = oy + (o.y + 0.56) * s - h / 2; if (x > c.canvas.width || y > c.canvas.height || x + w < 0 || y + h < 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  c.fillStyle = '#2a1c12'; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, 6); c.fill(); c.fillStyle = '#fbf7ee'; c.beginPath(); c.roundRect(x, y, w, h, 4); c.fill();
  if (M.cor) { c.fillStyle = M.cor; c.fillRect(x, y + h - Math.max(3, h * 0.09), w, Math.max(3, h * 0.09)); }
  if (logoImg) { const k = Math.min((w * 0.86) / logoImg.width, (h * 0.74) / logoImg.height), lw = logoImg.width * k, lh = logoImg.height * k; c.imageSmoothingEnabled = true; c.drawImage(logoImg, x + (w - lw) / 2, y + (h * 0.92 - lh) / 2, lw, lh); }
  else { let f = h * 0.34; c.font = '900 ' + f + 'px "Bricolage Grotesque", Nunito, sans-serif'; const tw = c.measureText(M.nome).width; if (tw > w * 0.88) { f = f * w * 0.88 / tw; c.font = '900 ' + f + 'px "Bricolage Grotesque", Nunito, sans-serif'; } c.fillStyle = '#14161f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(M.nome, x + w / 2, y + h * 0.45); }
  c.restore();
}
function gancho() { const C = window.SALINHA_CENA; if (!C || !C.over || C._marca) return; C._marca = 1; const antes = C.over; C.over = function (c, m, ox, oy, s) { antes.apply(this, arguments); try { placa(c, m, ox, oy, s); } catch (e) {} }; }
gancho(); setTimeout(gancho, 1600);

// ---------- presença: um aviso por minuto, só nos prédios que são Supremo de verdade ----------
const sess = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
let avisouPresenca = false;
setInterval(() => {
  const me = S.me(), game = $('#game'); if (!me || !game || game.hidden || !P.online() || P.real() !== 'supremo' || document.hidden) return;
  const z = (S.areaOf || S.zoneOf)(me.x, me.y); P.rpc('salinha_presenca', { p_id: P.pid(), p_sess: sess, p_nome: me.name, p_sala: z ? z.name : 'Corredor' }).catch(() => {});
  if (!avisouPresenca) { avisouPresenca = true; S.toast('Este prédio registra presença: o dono vê quem entrou, por quanto tempo e em quais salas.', 7000); }
}, 60000);

// ---------- painel do dono ----------
TIPOS.supremo = {
  nome: 'Painel Supremo', icone: '👑', acao: '', sub: 'Marca da empresa, telão, salas com senha, presença e reuniões.', largura: 600,
  novo: () => ({}),
  monta(corpo) {
    const abas = el('div', 'sp-abas'), pag = el('div', 'sp-pag'); corpo.append(abas, pag);
    const erro = () => S.toast('Não consegui salvar agora. Confira se este é o aparelho de quem criou o prédio.', 6000);
    const campo = (rot, inp) => { const l = el('label', 'sp-campo', rot); l.append(inp); return l; };
    const telas = {
      Marca() {
        const m = Object.assign({ nome: '', cor: '#b98850', logo: '' }, P.info().marca || {}), nome = el('input'), cor = el('input'), arq = el('input'), prev = el('div', 'sp-logo');
        nome.type = 'text'; nome.maxLength = 30; nome.value = m.nome || ''; nome.placeholder = 'Nome da empresa'; cor.type = 'color'; cor.value = /^#[0-9a-f]{6}$/i.test(m.cor) ? m.cor : '#b98850'; arq.type = 'file'; arq.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
        const mostra = () => { prev.textContent = ''; if (m.logo) { const i = el('img'); i.src = m.logo; i.alt = ''; prev.append(i); } else prev.append('sem logo'); }; mostra();
        arq.onchange = () => { const f = arq.files && arq.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, 220 / Math.max(i.width, i.height)), cv = el('canvas'); cv.width = Math.max(1, Math.round(i.width * k)); cv.height = Math.max(1, Math.round(i.height * k)); cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height); m.logo = cv.toDataURL('image/png'); if (m.logo.length > 80000) m.logo = cv.toDataURL('image/webp', 0.85); URL.revokeObjectURL(u); mostra(); }; i.onerror = () => S.toast('Não consegui ler essa imagem.'); i.src = u; };
        const l1 = el('div', 'sp-linha'), l2 = el('div', 'jg-acoes'); l1.append(prev, campo('Logo (PNG, JPG ou SVG)', arq));
        l2.append(bt('Salvar marca', 'ouro', async () => { try { const r = await P.rpc('salinha_supremo_salvar', { p_id: P.pid(), p_token: token(), p_marca: { nome: nome.value.trim().slice(0, 30), cor: cor.value, logo: m.logo || '' } }); if (r && r.ok) { await P.recarrega(); S.toast('Marca salva. Todo mundo vê na próxima vez que entrar.'); } else erro(); } catch (e) { erro(); } }),
          bt('Tirar a marca', 'verm', async () => { try { const r = await P.rpc('salinha_supremo_salvar', { p_id: P.pid(), p_token: token(), p_marca: {} }); if (r && r.ok) { await P.recarrega(); abre('Marca'); } else erro(); } catch (e) { erro(); } }));
        pag.append(el('p', null, 'O logo vira uma placa na parede da recepção e aparece no telão. A cor escolhida pinta as portas de todas as salas.'), campo('Nome da empresa', nome), l1, campo('Cor das portas', cor), l2);
      },
      Telão() {
        const mt = P.info().metas || {}, dia = el('input'), mes = el('input'); dia.type = mes.type = 'number'; dia.min = mes.min = '0'; dia.step = mes.step = '1'; dia.placeholder = mes.placeholder = 'Em reais, sem centavos'; dia.value = mt.dia ? String(Math.round(mt.dia / 100)) : ''; mes.value = mt.mes ? String(Math.round(mt.mes / 100)) : '';
        const ac = el('div', 'jg-acoes'); ac.append(bt('Salvar metas', 'ouro', async () => { const v = Object.assign({}, P.info().metas || {}, { dia: Math.max(0, Math.round(Number(dia.value) || 0)) * 100, mes: Math.max(0, Math.round(Number(mes.value) || 0)) * 100 }); try { const r = await P.rpc('salinha_supremo_salvar', { p_id: P.pid(), p_token: token(), p_metas: v.dia || v.mes ? v : {} }); if (r && r.ok) { await P.recarrega(); S.toast('Metas salvas. A barra de progresso aparece no telão.'); } else erro(); } catch (e) { erro(); } }));
        pag.append(el('p', null, 'Com meta definida, o telão do auditório mostra uma barra de progresso do dia e do mês.'), campo('Meta de vendas do dia (R$)', dia), campo('Meta de vendas do mês (R$)', mes), ac,
          el('p', null, 'Ranking de vendedores: acrescente ?v=NomeDoVendedor no fim do endereço de webhook de cada vendedor (os endereços ficam no próprio telão, em "Conectar minhas vendas"). As vendas que chegarem por ele contam para aquela pessoa.'),
          el('p', 'fraco', 'Exemplo: …/salinha-vendas/SEU-PRÉDIO/SUA-CHAVE/venda?v=Bruno. Na Stripe também vale o campo metadata.vendedor, e na Shopify um atributo do pedido chamado "vendedor".'));
      },
      Salas() {
        const m = S.map(), com = P.info().salas || []; pag.append(el('p', null, 'Ponha senha nas salas que nem todo mundo deve entrar, como diretoria e financeiro. A porta só abre para quem digitar a senha. Você, como dono, entra sempre.'));
        (m.zones || []).forEach((z) => { const l = el('div', 'sp-sala'), inp = el('input'), tem = com.includes(z.name); inp.type = 'password'; inp.maxLength = 72; inp.placeholder = tem ? 'Trocar a senha' : 'Criar senha'; inp.autocomplete = 'new-password';
          const salva = async (senha) => { try { const r = await P.rpc('salinha_sala_senha', { p_id: P.pid(), p_token: token(), p_sala: z.name, p_senha: senha }); if (r && r.ok) { await P.recarrega(); abre('Salas'); S.toast(senha ? 'Senha salva em ' + z.name + '.' : z.name + ' ficou sem senha.'); } else erro(); } catch (e) { erro(); } };
          l.append(el('span', null, tem ? '🔑' : '🚪'), el('b', null, z.name), inp, bt('Salvar', '', () => { if (inp.value.length < 3) { S.toast('Use pelo menos 3 caracteres.'); return; } salva(inp.value); })); if (tem) l.append(bt('Tirar', 'verm', () => salva('')));
          pag.append(l); });
        pag.append(el('p', 'fraco', 'A senha tranca a porta no mapa. Ela não substitui a senha do prédio, que continua valendo para entrar.'));
      },
      Presença() {
        const lista = el('div', 'sp-lista'), ac = el('div', 'jg-acoes'); let linhas = [];
        const carrega = async (dias) => { lista.textContent = ''; lista.append(el('div', 'sp-vazio', 'Buscando…')); try { const r = await P.rpc('salinha_presenca_relatorio', { p_id: P.pid(), p_token: token(), p_dias: dias }); linhas = r && r.ok ? r.linhas : []; } catch (e) { linhas = []; }
          lista.textContent = ''; if (!linhas.length) { lista.append(el('div', 'sp-vazio', P.real() === 'supremo' ? 'Ainda não há registros nesse período.' : 'A presença começa a ser registrada quando o prédio estiver no plano Supremo.')); return; }
          let dia = ''; linhas.forEach((l) => { if (l.dia !== dia) { dia = l.dia; lista.append(el('div', 'sp-dia', new Date(l.dia + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }))); }
            const it = el('div', 'sp-item'), hh = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), salas = Object.entries(l.salas || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, t]) => n + ' ' + tempo(t)).join(' · ');
            it.append(el('b', null, l.nome + ' · ' + tempo(l.segundos)), el('small', null, 'Entrou ' + hh(l.primeiro) + ', visto por último ' + hh(l.ultimo) + (salas ? ' · ' + salas : ''))); lista.append(it); }); };
        ac.append(bt('7 dias', 'ouro', () => carrega(7)), bt('30 dias', '', () => carrega(30)), bt('Baixar planilha', '', () => { if (!linhas.length) { S.toast('Nada para baixar ainda.'); return; } const csv = 'dia;nome;minutos;entrada;ultima_vez;salas\n' + linhas.map((l) => [l.dia, l.nome, Math.round(l.segundos / 60), new Date(l.primeiro).toLocaleTimeString('pt-BR'), new Date(l.ultimo).toLocaleTimeString('pt-BR'), Object.entries(l.salas || {}).map(([n, t]) => n + ' ' + Math.round(t / 60) + 'min').join(', ')].join(';')).join('\n'); baixa(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), 'salinha-presenca.csv'); }));
        pag.append(el('p', null, 'Quem entrou no prédio, por quanto tempo e em quais salas ficou. Cada pessoa é avisada de que o prédio registra presença.'), ac, lista); carrega(7);
      },
      Reuniões() {
        const busca = el('input'), lista = el('div', 'sp-lista'); busca.type = 'search'; busca.placeholder = 'Buscar por assunto, pessoa ou palavra'; busca.maxLength = 60; let t = 0;
        const carrega = async () => { lista.textContent = ''; lista.append(el('div', 'sp-vazio', 'Buscando…')); let l = []; try { const r = await P.rpc('salinha_reunioes', { p_id: P.pid(), p_token: token(), p_busca: busca.value.trim() }); l = r && r.ok ? r.lista : []; } catch (e) {}
          lista.textContent = ''; if (!l.length) { lista.append(el('div', 'sp-vazio', busca.value ? 'Nada encontrado.' : 'Nenhum resumo guardado ainda. Depois de gerar um resumo por IA, toque em "Guardar no histórico".')); return; }
          l.forEach((r) => { const it = el('div', 'sp-item'), topo = el('div', 'topo'), d = el('div'), txt = el('div', 'txt'); txt.hidden = true; txt.textContent = r.resumo.replace(/\*\*/g, '').replace(/^#+\s*/gm, '');
            d.append(el('b', null, r.titulo || 'Reunião'), el('small', null, new Date(r.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + (r.por ? ' · guardado por ' + r.por : ''))); topo.append(d, el('span', null, '▾')); topo.onclick = () => { txt.hidden = !txt.hidden; };
            const ac = el('div', 'jg-acoes'); ac.style.marginTop = '8px'; ac.style.justifyContent = 'flex-start'; ac.append(bt('Copiar', '', () => { if (navigator.clipboard) navigator.clipboard.writeText(r.resumo).then(() => S.toast('Copiado.')); }), bt('Apagar', 'verm', async () => { try { await P.rpc('salinha_reuniao_apagar', { p_id: P.pid(), p_token: token(), p_rid: r.id }); carrega(); } catch (e) {} })); txt.append(ac);
            it.append(topo, txt); lista.append(it); }); };
        busca.oninput = () => { clearTimeout(t); t = setTimeout(carrega, 400); };
        pag.append(el('p', null, 'Os resumos por IA que o time guardou. Só o dono do prédio consegue ler esta lista.'), campo('', busca), lista); carrega();
      }
    };
    function abre(nome) { pag.textContent = ''; [...abas.children].forEach((b) => b.classList.toggle('on', b.textContent === nome || b.textContent === (window.SALINHA_T || ((s) => s))(nome))); if (!P.online()) { pag.append(el('div', 'sp-vazio', 'O painel funciona nos prédios criados online.')); return; } telas[nome](); }
    Object.keys(telas).forEach((n) => { const b = el('button', null, n); b.type = 'button'; b.onclick = () => abre(n); abas.append(b); });
    abre('Marca');
    return {};
  }
};

// botão de coroa no canto, só para o dono
function botao() {
  const canto = $('#canto'); if (!canto || $('#bSup') || !(S.dono && S.dono())) return;
  const b = el('button'); b.id = 'bSup'; b.type = 'button'; b.title = 'Painel Supremo (marca, telão, salas com senha, presença e reuniões)'; b.setAttribute('aria-label', b.title);
  b.innerHTML = "<svg viewBox='0 0 24 24'><path d='M4 18h16M4 18 3 8l5 4 4-7 4 7 5-4-1 10'/></svg>";
  b.onclick = () => { b.blur(); if (!P.tem('supremo')) { P.convite('O painel Supremo', 'supremo'); return; } J.abrir({ k: 'supremo', id: 'supremo@0' }); };
  canto.prepend(b);
}
S.on('enter', () => { setTimeout(botao, 600); setTimeout(marcaAtual, 100); });
window.SALINHA_SUPREMO = { marca: () => window.SALINHA_MARCA, logo: () => logoImg };
})();
