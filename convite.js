// Convite: quem abre o link de um prédio cai direto na "porta" dele, numa tela só: nome do prédio, mapa com o ponto de
// chegada, quantas pessoas estão lá dentro agora, o seu boneco e o botão de entrar. Trocar o boneco e completar o
// perfil ficam a um toque, sem passar por elas antes.
(() => {
'use strict';
const S = window.SALINHA; if (!S || window.SALINHA_CONVITE) return; window.SALINHA_CONVITE = true;
const { $, el, store } = S, AV = () => window.SALINHA_AVATAR;
const pid = (new URLSearchParams(location.search).get('p') || '').replace(/[^a-z0-9]/gi, '').slice(0, 32);
if (!pid) return;
const semMov = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

const css = el('style');
css.textContent = `
#lobby.convite.novo{max-width:980px}
#lobby.convite .steps{display:none}
#lobby.convite:not([hidden]){min-height:100vh;min-height:100dvh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding-top:24px;padding-bottom:32px}
#lobby.convite.temPredio #seuPredio{display:none}
#cvPane{padding:0;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr)}
#cvPane[hidden]{display:none}
.cvMapa{position:relative;min-height:420px;background:#14161f;overflow:hidden}
.cvMapa canvas.mp{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated;display:block}
.cvMapa::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,22,31,.55),rgba(20,22,31,0) 26%,rgba(20,22,31,0) 62%,rgba(20,22,31,.82));pointer-events:none}
.cvSelo{position:absolute;z-index:2;left:14px;top:14px;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:rgba(20,22,31,.82);border:1px solid rgba(255,255,255,.14);font-weight:800;font-size:13.5px;color:#f3f1ea;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.cvSelo.viagem{background:rgba(23,143,184,.92);border-color:transparent}
.cvPin{position:absolute;z-index:2;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;pointer-events:none}
.cvPin b{padding:5px 10px;border-radius:999px;background:#f2b84b;color:#231a05;font:900 12.5px Nunito,system-ui,sans-serif;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,.45)}
.cvPin i{width:14px;height:14px;margin-top:5px;border-radius:50%;background:#f2b84b;border:3px solid #231a05;box-shadow:0 0 0 0 rgba(242,184,75,.7);animation:cvPulsa 1.8s ease-out infinite}
@keyframes cvPulsa{to{box-shadow:0 0 0 16px rgba(242,184,75,0)}}
.cvOn{position:absolute;z-index:2;left:14px;right:14px;bottom:14px;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:16px;background:rgba(20,22,31,.86);border:1px solid rgba(255,255,255,.12);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.cvOn .luz{flex:none;width:11px;height:11px;border-radius:50%;background:#5fd39c;box-shadow:0 0 0 4px rgba(95,211,156,.22)}
.cvOn.vazio .luz{background:#8f96b3;box-shadow:none}.cvOn.espera .luz{background:#f2b84b;box-shadow:none}
.cvOn .tx{flex:1;min-width:0;font-weight:800;font-size:14.5px;line-height:1.3;color:#f3f1ea}.cvOn .tx small{display:block;font-weight:700;font-size:12.5px;color:#b8bdd4}
.cvOn .gente{flex:none;display:flex;align-items:flex-end;height:44px}
.cvOn .gente canvas{width:34px;height:44px;margin-left:-10px;image-rendering:pixelated}.cvOn .gente canvas:first-child{margin-left:0}
.cvOn .gente span{margin-left:4px;align-self:center;font-weight:900;font-size:13px;color:#b8bdd4}
.cvInfo{padding:26px 26px 22px;display:flex;flex-direction:column;min-width:0}
.cvPre{margin:0;color:#b8bdd4;font-weight:800;font-size:14px}
.cvNome{margin:2px 0 0;text-transform:none;font:800 clamp(26px,3.4vw,36px)/1.08 "Bricolage Grotesque",Nunito,system-ui,sans-serif;letter-spacing:-.4px;color:#f3f1ea;overflow-wrap:anywhere}
.cvChega{margin:8px 0 0;color:#cfd3e4;font-weight:700;font-size:14.5px;line-height:1.4}.cvChega b{color:#f3f1ea}
.cvVoce{display:flex;align-items:center;gap:14px;margin-top:20px;padding:12px;border-radius:18px;background:rgba(20,22,31,.55);border:1px solid rgba(255,255,255,.08)}
.cvVoce canvas{flex:none;width:68px;height:85px;image-rendering:pixelated;cursor:pointer}
.cvVoce .cp{flex:1;min-width:0}
.cvVoce label{display:block;font-weight:800;font-size:13px;color:#b8bdd4;margin-bottom:5px}
.cvVoce input{width:100%;box-sizing:border-box;height:46px;padding:0 14px;border-radius:13px;background:rgba(20,22,31,.75);border:1.5px solid rgba(255,255,255,.14);color:#f3f1ea;font:800 16px Nunito,system-ui,sans-serif}
.cvVoce input:focus{outline:none;border-color:#f2b84b;box-shadow:0 0 0 4px rgba(242,184,75,.15)}
.cvVoce.falta input{border-color:#ff8d8d;box-shadow:0 0 0 4px rgba(255,141,141,.14)}
.cvVoce .er{display:none;margin-top:6px;color:#ffb4b4;font-weight:800;font-size:13px}.cvVoce.falta .er{display:block}
.cvAcoes{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.cvAcoes button{height:38px;padding:0 14px;border-radius:12px;background:rgba(255,255,255,.08);color:#f3f1ea;font:800 13.5px Nunito,system-ui,sans-serif;cursor:pointer}
.cvAcoes button:hover{background:rgba(255,255,255,.14)}
.cvInfo label.f{margin:14px 0 0}
.cvRegra{display:flex;gap:9px;align-items:flex-start;margin:16px 0 0;color:#cfd3e4;font-weight:700;font-size:13.5px;line-height:1.4}
.cvRegra svg{flex:none;width:18px;height:18px;margin-top:1px;fill:none;stroke:#f2b84b;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cvInfo #enter{margin:16px 0 0;width:100%}
.cvInfo #demoNote{margin:10px 0 0}
.cvMeus{margin:14px 0 0;color:#9aa0b8;font-weight:700;font-size:13px;line-height:1.5}.cvMeus a{color:#f2b84b;font-weight:800;text-underline-offset:3px}
.cvErro{grid-column:1/-1;padding:44px 26px;text-align:center}.cvErro h3{margin:0;font:800 26px "Bricolage Grotesque",Nunito,sans-serif}.cvErro p{color:#cfd3e4;font-weight:700;margin:10px 0 18px}
.cvErro a{display:inline-block;padding:12px 18px;border-radius:13px;background:rgba(255,255,255,.1);color:#f3f1ea;font-weight:900;text-decoration:none}
@media (max-width:860px){
  #lobby.convite.novo{max-width:560px}
  #cvPane{grid-template-columns:minmax(0,1fr)}
  .cvMapa{min-height:0;height:210px}
  .cvInfo{padding:18px 16px 18px}
  .cvVoce canvas{width:56px;height:70px}
}
@media (prefers-reduced-motion:reduce){.cvPin i{animation:none}}
`;
document.head.append(css);
const ICO = {
  livre: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M5 12l4.5 4.5L19 7'/></svg>",
  sino: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9'/><path d='M10 20a2 2 0 0 0 4 0'/></svg>",
  chave: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='8' cy='15' r='4'/><path d='M11 12l9-9M16 7l3 3'/></svg>",
  coroa: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 18h16M4 18L3 8l5 4 4-7 4 7 5-4-1 10'/></svg>",
};
const boneco = (cv, look, w, h) => { try { cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.setTransform(w * 0.55, 0, 0, w * 0.55, w / 2, h * 0.92); AV().draw(c, 0, 0, look, 'down', 0, false); } catch (e) {} };
const nomeSala = (n) => { try { return window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(n) || n : n; } catch (e) { return n; } };

// este módulo chega depois que a tela de entrada já foi montada: espera a tela em etapas existir e assume
S.on('lobby', () => setTimeout(monta, 30));
{ let n = 0; const tenta = () => { if ($('#cvPane') || !$('#game') || !$('#game').hidden) return; const l = $('#lobby'); if (l && l.querySelector('.wiz')) monta(); else if (++n < 80) setTimeout(tenta, 100); }; tenta(); }
function monta() {
  const lobby = $('#lobby'), wiz = lobby && lobby.querySelector('.wiz'); if (!wiz || $('#cvPane')) return;
  const panes = [...wiz.querySelectorAll(':scope > .pane')], p1 = panes[0], p2 = panes[1], cardB = panes[2], enter = $('#enter'), campo = $('#name');
  if (!p1 || !p2 || !cardB || !enter || !campo) return;
  lobby.classList.add('convite');
  const meus = (store.get('meus', []) || []).filter((m) => m && m.id && m.id !== pid), donos = store.get('donos', {}) || {};
  if (meus.some((m) => donos[m.id])) lobby.classList.add('temPredio');

  const pane = el('section', 'card pane'), mapa = el('div', 'cvMapa'), info = el('div', 'cvInfo'); pane.id = 'cvPane';
  const mp = el('canvas', 'mp'), selo = el('div', 'cvSelo', 'Abrindo o prédio…'), pin = el('div', 'cvPin'), on = el('div', 'cvOn espera'), luz = el('span', 'luz'), tx = el('div', 'tx', 'Vendo quem está lá dentro…'), gente = el('div', 'gente');
  pin.append(el('b', null, 'Você chega aqui'), el('i')); pin.hidden = true; on.append(luz, tx, gente); on.setAttribute('role', 'status'); mapa.append(mp, selo, pin, on);
  const nomeP = el('h2', 'cvNome', 'Carregando…'), chega = el('p', 'cvChega'), voce = el('div', 'cvVoce'), eu = el('canvas'), cp = el('div', 'cp'), lab = el('label', null, 'Seu nome no prédio'), meuNome = el('input'), er = el('div', 'er', 'Diga seu nome para entrar.');
  const acoes = el('div', 'cvAcoes'), bBoneco = el('button', null, 'Trocar o boneco'), bPerfil = el('button', null, 'Cargo e status'), bFoto = el('button', null, 'Foto do perfil'), regra = el('p', 'cvRegra'), meusP = el('p', 'cvMeus');
  meuNome.id = 'cvNomeEu'; meuNome.type = 'text'; meuNome.maxLength = 18; meuNome.placeholder = 'Como te chamam?'; meuNome.autocomplete = 'nickname'; lab.htmlFor = 'cvNomeEu'; bBoneco.type = bPerfil.type = bFoto.type = 'button'; bFoto.onclick = () => { if (window.SALINHA_FOTOJA) window.SALINHA_FOTOJA.abre(); };
  eu.title = 'Trocar o boneco'; eu.setAttribute('role', 'button'); eu.tabIndex = 0;
  cp.append(lab, meuNome, er); voce.append(eu, cp); acoes.append(bBoneco, bFoto, bPerfil);
  info.append(el('p', 'cvPre', 'Você foi convidado para'), nomeP, chega, voce, acoes, regra, enter, $('#demoNote') || '');
  if (meus.length) { meusP.append('Seus prédios: '); meus.slice(-4).reverse().forEach((m, i) => { const a = el('a', null, String(m.nome || 'Prédio').slice(0, 30)); a.href = '?p=' + encodeURIComponent(m.id); if (i) meusP.append(' · '); meusP.append(a); }); info.append(meusP); }
  pane.append(mapa, info); wiz.prepend(pane);

  /* ---- qual tela aparece ---- */
  let onde = 'porta';
  const mostra = (q) => {
    onde = q; pane.hidden = q !== 'porta'; p1.hidden = q !== 'perfil'; p2.hidden = q !== 'boneco'; cardB.hidden = true;
    if (q === 'porta') { sincNome(); desenhaEu(); } scrollTo(0, 0);
  };
  const desenhaEu = () => boneco(eu, S.look(), 136, 170);
  const sincNome = () => { if (document.activeElement !== meuNome && meuNome.value !== campo.value) meuNome.value = campo.value.slice(0, 18); if (meuNome.value.trim()) voce.classList.remove('falta'); };
  meuNome.addEventListener('input', () => { campo.value = meuNome.value; campo.dispatchEvent(new Event('input', { bubbles: true })); if (meuNome.value.trim()) voce.classList.remove('falta'); });
  campo.addEventListener('input', sincNome); [200, 700, 1700, 3000].forEach((t) => setTimeout(() => { if (onde === 'porta') { sincNome(); desenhaEu(); } }, t));
  meuNome.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enter.click(); } });
  bBoneco.onclick = () => mostra('boneco'); eu.onclick = () => mostra('boneco'); eu.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostra('boneco'); } };
  bPerfil.onclick = () => mostra('perfil');
  // os botões das telas de boneco e perfil voltam para a porta (em vez de seguir as etapas de quem está criando um prédio)
  [p1, p2].forEach((p) => {
    const nav = p.querySelector('.nav'); if (!nav) return; const cta = nav.querySelector('.cta'), gh = nav.querySelector('.ghost'); if (cta) cta.textContent = 'Pronto, voltar para a porta'; if (gh) gh.remove();
    nav.addEventListener('click', (e) => { if (e.target.closest('button')) { e.preventDefault(); e.stopImmediatePropagation(); mostra('porta'); } }, true);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === campo && onde !== 'porta') { e.preventDefault(); e.stopImmediatePropagation(); mostra('porta'); } }, true);
  try { new MutationObserver(() => { if (!cardB.hidden) mostra('porta'); }).observe(cardB, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
  // sem nome não entra: o aviso aparece aqui mesmo, ao lado do campo
  addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('#enter') || onde !== 'porta' || !$('#game').hidden) return;
    sincNome(); if (campo.value.trim()) return;
    e.preventDefault(); e.stopImmediatePropagation(); voce.classList.add('falta'); meuNome.focus();
  }, true);
  mostra('porta');
  if (!campo.value.trim() && matchMedia('(min-width: 861px)').matches) setTimeout(() => meuNome.focus(), 400);

  /* ---- o prédio ---- */
  let pronto = false, tent = 0;
  const erro = (t, s) => { pane.textContent = ''; const d = el('div', 'cvErro'), a = el('a', null, 'Criar um prédio novo'); a.href = location.pathname; d.append(el('h3', null, t), el('p', null, s), a); pane.append(d); };
  const olha = () => {
    if (pronto) return; const b = S.predio && S.predio(), dica = cardB.querySelector('.hint'), txt = (dica && dica.textContent) || '';
    if (!b) {
      if (/não existe/.test(txt)) { pronto = true; return erro('Este prédio não existe', 'O link pode estar errado ou o prédio foi apagado. Confira com quem te convidou.'); }
      if (/Não consegui carregar/.test(txt)) { pronto = true; return erro('Não consegui abrir o prédio', 'Confira a sua internet e recarregue a página.'); }
      if (++tent < 200) setTimeout(olha, 150); return;
    }
    pronto = true; preenche(b);
  };
  function preenche(b) {
    nomeP.textContent = b.nome || 'Prédio';
    let viagem = b.viagem || null; if (!S.online) { try { viagem = (store.get('viagemDemo', {}) || {})[pid] || null; } catch (e) {} }
    const M = S.MAPS, casa = M.find((m) => m.id === b.mapa) || M[0], m = (viagem && M.find((q) => q.id === viagem)) || casa, emViagem = m !== casa;
    selo.textContent = emViagem ? 'Em viagem: ' + m.name : m.name; selo.classList.toggle('viagem', emViagem);
    // mapa: desenha de novo quando as imagens dos móveis terminam de chegar
    const pinta = () => { try { const t = S.renderMap(m, 10); mp.width = t.width; mp.height = t.height; mp.getContext('2d').drawImage(t, 0, 0); } catch (e) {} };
    // voltando sozinho para o prédio (viagem, recarregar) esta tela nem aparece: não gasta tempo desenhando
    const coberto = () => !!document.getElementById('viagemCapa') || !!document.getElementById('voltando') || $('#lobby').hidden;
    if (S.mini) { if (!coberto()) S.mini(m, (t) => { if (coberto()) return; mp.width = t.width; mp.height = t.height; mp.getContext('2d').drawImage(t, 0, 0); }); }
    else { pinta(); [900, 2500, 5000].forEach((t) => setTimeout(pinta, t)); }
    // ponto de chegada: com o mapa cortado para caber (cover), o alfinete acompanha o corte
    const sp = m.spawn || [2, 2];
    // o corte do mapa fica centrado no ponto de chegada (a recepção), e não no meio do prédio: assim o alfinete
    // cai em cima do lugar certo em vez de ficar preso na beirada, em cima de outra sala
    const poe = () => {
      const W = mapa.clientWidth, H = mapa.clientHeight; if (!W || !H) return; const e = Math.max(W / m.w, H / m.h), mw = m.w * e, mh = m.h * e;
      const cx = (sp[0] + 0.5) * e, cy = (sp[1] + 0.5) * e;
      const ox = Math.min(0, Math.max(W - mw, W / 2 - cx)), oy = Math.min(0, Math.max(H - mh, H * 0.55 - cy));
      mp.style.objectPosition = (W - mw < -0.5 ? (ox / (W - mw)) * 100 : 50) + '% ' + (H - mh < -0.5 ? (oy / (H - mh)) * 100 : 50) + '%';
      const x = ox + cx, y = oy + cy; pin.style.left = Math.round(Math.max(64, Math.min(W - 64, x))) + 'px'; pin.style.top = Math.round(Math.max(48, Math.min(H - 84, y))) + 'px'; pin.hidden = false;
    };
    poe(); addEventListener('resize', poe); setTimeout(poe, 400);
    const perto = (() => { let best = null, bd = 1e9; (m.zones || []).forEach((z) => { const dx = Math.max(z.x - sp[0], 0, sp[0] - (z.x + z.w - 1)), dy = Math.max(z.y - sp[1], 0, sp[1] - (z.y + z.h - 1)), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = z; } }); return best && bd <= 6 ? { z: best, dentro: bd === 0 } : null; })();
    chega.textContent = ''; if (emViagem) chega.append('O prédio está em viagem. '); chega.append('Ponto de chegada: ', el('b', null, perto ? nomeSala(perto.z.name) : m.name), perto ? ' · ' + m.name : '', '.');
    // como se entra
    const souDono = !!(store.get('donos', {}) || {})[pid], tenhoPasse = !!(store.get('passes', {}) || {})[pid], sp2 = cardB.querySelector('#bpass');
    if (sp2 && sp2.parentElement) { info.insertBefore(sp2.parentElement, regra); sp2.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enter.click(); } }); }
    const r = souDono ? [ICO.coroa, 'Você é o dono deste prédio.'] : b.portaria === true && !tenhoPasse ? [ICO.sino, 'Entrada com aprovação: ao tocar em Entrar, o seu pedido aparece para quem cuida da portaria.']
      : b.tem_senha ? [ICO.chave, 'Este prédio pede senha. Peça para quem te convidou.'] : [ICO.livre, tenhoPasse ? 'Sua entrada já foi aprovada antes: você entra direto.' : 'Entrada livre para quem tem o link.'];
    regra.innerHTML = r[0]; regra.append(el('span', null, r[1]));
    // quem está lá dentro agora
    const conta = (l) => {
      const n = l.length; on.classList.remove('espera'); on.classList.toggle('vazio', !n); tx.textContent = '';
      tx.append(n ? (n === 1 ? '1 pessoa lá dentro agora' : n + ' pessoas lá dentro agora') : 'Ninguém lá dentro agora', el('small', null, n ? 'Chegue perto de alguém para conversar.' : 'Você vai ser a primeira pessoa a chegar.'));
      gente.textContent = ''; l.slice(0, 4).forEach((q) => { const c = el('canvas'); boneco(c, q && q.l, 68, 88); gente.append(c); }); if (n > 4) gente.append(el('span', null, '+' + (n - 4)));
    };
    if (S.porta && S.porta.espia) { S.porta.espia(conta); setTimeout(() => { if (on.classList.contains('espera')) conta([]); }, S.online ? 4500 : 1500); }
    else { on.hidden = true; }
  }
  olha();
}
})();
