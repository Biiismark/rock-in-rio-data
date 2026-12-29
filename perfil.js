// Cartão de cada pessoa: status, cargo e "sobre". No próprio cartão tudo é editável, em duas abas (Perfil e Personagem);
// no cartão dos outros, as ações (conversar, ligar, chamar…) ficam em botões grandes. As ações são postas pelo conversa.js.
(() => {
'use strict';
const S = window.SALINHA, { $, el, store } = S;
const STATUS = [['Disponível', '#5fd39c'], ['Focado', '#f2b84b'], ['Em reunião', '#ef5b5b'], ['Volto já', '#9aa0b8']];
const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
const norm = (p) => ({ cargo: txt(p && p.cargo, 40), bio: txt(p && p.bio, 160), st: Math.min(STATUS.length - 1, Math.max(0, (p && p.st) | 0)) });
const meu = norm(store.get('perfil', null));
S.meta.perfil = meu;
const de = (p) => p === S.me() ? meu : norm(p.meta && p.meta.perfil);
S.badge = (p) => p.bot ? null : S.estadoDe ? S.estadoDe(p)[1] : STATUS[de(p).st][1];
const css = el('style'); css.textContent = `
#pcard{width:min(392px,calc(100vw - 20px));padding:18px 18px 16px;gap:14px;border-radius:20px;max-height:calc(100dvh - 32px)}
#pcard .ph2{gap:14px}#pcard .ph2>div{min-width:0;flex:1}#pcard .ph2 strong{font-size:21px;line-height:1.2;overflow-wrap:anywhere}#pcard .ph2 span:not(.supCard):not(.fp-adm){font-size:14px;color:#c3c8da}#pcard .ph2 .pc-cargo{color:#f3f1ea!important;font-weight:800}
#pcard .ph2 .pc-st{display:inline-flex;align-items:center;gap:7px;margin:5px 0 4px;padding:4px 10px 4px 9px;border-radius:999px;background:rgba(255,255,255,.08);font-size:13px;font-weight:800;color:#f3f1ea!important}.pc-st::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--c)}
.pc-sts{display:grid;grid-template-columns:1fr 1fr;gap:7px}.pc-sts button{display:flex;align-items:center;gap:9px;min-height:44px;padding:0 12px;border:2px solid transparent;border-radius:12px;background:#262b40;color:#f3f1ea;font:800 14.5px Nunito,system-ui,sans-serif;cursor:pointer}.pc-sts button i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--c)}.pc-sts button:hover{background:#30365099}.pc-sts button.on{border-color:var(--c);background:#30364f}
.pc-abas{display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:12px;background:#11141e}.pc-abas button{min-height:38px;border:0;border-radius:9px;background:transparent;color:#aab0c8;font:800 14.5px Nunito,system-ui,sans-serif;cursor:pointer}.pc-abas button.on{background:#30364f;color:#fff}
.pc-pg{display:flex;flex-direction:column;gap:14px}.pc-pg[hidden]{display:none}.pc-pg label.f{margin:0!important}.pc-pg label.f{position:relative;font-size:13.5px;font-weight:800;color:#c3c8da}.pc-pg label.f em{position:absolute;right:2px;top:0;font-style:normal;font-size:12px;font-weight:700;color:#8b91aa}.pc-pg textarea{resize:none}.pc-pg .meuBoneco .prontos.mini{max-height:min(46vh,380px)}
.pc-ac{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pc-ac button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:68px;padding:8px 4px;border:0;border-radius:14px;background:#262b40;color:#f3f1ea;font:800 13px/1.15 Nunito,system-ui,sans-serif;text-align:center;cursor:pointer}.pc-ac button:hover{background:#343b58}.pc-ac button:disabled{opacity:.55;cursor:default}.pc-ac svg{width:23px;height:23px;fill:none;stroke:#f2b84b;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.pc-ac button.feito svg{stroke:#5fd39c}.pc-ac button.verm svg{stroke:#ff8f8f}
.pc-sts button:focus-visible,.pc-abas button:focus-visible,.pc-ac button:focus-visible{outline:2px solid #f2b84b;outline-offset:2px}
#pcard.fp-com-foto .fp-capa{margin-bottom:32px!important}#pcard .bio{padding:11px 13px;border-radius:12px;background:rgba(255,255,255,.05);font-size:14.5px}#pcard .eq-pc{margin:0}
@media (max-width:420px){.pc-sts button{padding:0 9px;font-size:13.5px}}`; document.head.append(css);
let wait = 0;
const salvar = () => { store.set('perfil', meu); clearTimeout(wait); wait = setTimeout(() => S.retrack(), 700); };
const pinturas = new Set();
S.mudaStatus = (i) => { meu.st = Math.min(3, Math.max(0, i | 0)); salvar(); pinturas.forEach((f) => { if (!f()) pinturas.delete(f); }); if (S.pintaStatus) S.pintaStatus(); };
function botoesStatus() {
  const g = el('div', 'pc-sts'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Meu status'); let vivo = 0;
  const paint = () => { [...g.children].forEach((b, i) => { b.classList.toggle('on', i === meu.st); b.setAttribute('aria-pressed', i === meu.st ? 'true' : 'false'); }); return g.isConnected || !vivo++; };
  STATUS.forEach(([t, c], i) => { const b = el('button'); b.type = 'button'; b.style.setProperty('--c', c); b.append(el('i'), t); b.onclick = () => { if (S.foco && S.foco.on()) S.foco.desliga(); S.mudaStatus(i); const s = $('#pcard .pc-st'); if (s && $('#pcard').contains(g)) { s.textContent = t; s.style.setProperty('--c', c); } }; g.append(b); });
  paint(); pinturas.add(paint); return g;
}
// Campos de edição: usados na entrada e no cartão da própria pessoa
function campos(box) {
  const lab = (t, node, max) => { const l = el('label', 'f', t); l.style.marginBottom = '12px'; if (max) { const e = el('em'), n = () => { e.textContent = node.value.length + '/' + max; }; n(); node.addEventListener('input', n); l.append(e); } l.append(node); return l; };
  const iC = el('input'); iC.maxLength = 40; iC.placeholder = 'Ex.: Designer, Vendas, CEO'; iC.value = meu.cargo; iC.autocomplete = 'off';
  const iB = el('textarea'); iB.maxLength = 160; iB.rows = 3; iB.placeholder = 'Uma frase sobre você'; iB.value = meu.bio;
  iC.oninput = () => { meu.cargo = txt(iC.value, 40); salvar(); }; iB.oninput = () => { meu.bio = txt(iB.value, 160); salvar(); };
  box.append(lab('Cargo ou função', iC), lab('Sobre você', iB, 160));
}
S.on('lobby', () => {
  const card = $('#rnd').parentElement, h = el('h2', null, 'Seu perfil'), box = el('div');
  h.style.marginTop = '22px'; card.append(h, box); campos(box); box.append(el('div', 'swl', 'Status'), botoesStatus());
});
S.on('person', (p) => {
  S.closePops(); let pop = $('#pcard'); if (pop) pop.remove();
  pop = el('div', 'pop'); pop.id = 'pcard';
  const eu = p === S.me(), pf = de(p), head = el('div', 'ph2'), cv = el('canvas'), who = el('div'), est = S.estadoDe ? S.estadoDe(p) : STATUS[pf.st];
  cv.width = 192; cv.height = 240;
  const c = cv.getContext('2d'); c.setTransform(96, 0, 0, 96, 96, 212); window.SALINHA_AVATAR.draw(c, 0, 0, p.look, 'down', 0, false);
  const st = el('small', 'pc-st', p.bot ? 'Boneco de demonstração' : est[0]); st.style.setProperty('--c', p.bot ? '#9aa0b8' : est[1]);
  const z = (S.areaOf || S.zoneOf)(p.x, p.y), nz = z && ((window.SALINHA_NOME_SALA && window.SALINHA_NOME_SALA(z.name)) || z.name);
  who.append(el('strong', null, p.name + (eu ? ' (você)' : '')), st);
  if (pf.cargo) who.append(el('span', 'pc-cargo', pf.cargo));
  who.append(el('span', null, z ? 'Em: ' + nz : 'Circulando pelo prédio'));
  head.append(cv, who); pop.append(head);
  if (eu) { const box = el('div', 'pc-campos'); campos(box); pop.append(box); }
  else {
    if (pf.bio) pop.append(el('p', 'bio', pf.bio));
    const go = el('button', 'cta', 'Ir até ' + p.name); go.onclick = () => { S.goTo(p.x, p.y); pop.remove(); }; pop.append(go);
  }
  const x = el('button', 'ghost', 'Fechar'); x.onclick = () => pop.remove(); pop.append(x);
  $('#game').append(pop);
  setTimeout(() => { if (!pop.isConnected) return; try { if (S.cartaoBoneco) S.cartaoBoneco(p); } catch (e) {} (eu ? arrumaMeu : arrumaOutro)(pop, p); }, 0);      // os outros módulos já puseram as partes deles
  return true;
});
function arrumaMeu(pop) {
  const fim = pop.lastElementChild, sts = botoesStatus(), abas = el('div', 'pc-abas'), pg1 = el('div', 'pc-pg'), pg2 = el('div', 'pc-pg'), bon = pop.querySelector('.meuBoneco'), nome = bon && bon.querySelector('label.f');
  const vai = (n) => { pg1.hidden = n !== 0; pg2.hidden = n !== 1; [...abas.children].forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); }); };
  ['Perfil', 'Personagem'].forEach((t, i) => { const b = el('button', null, t); b.type = 'button'; b.onclick = () => vai(i); abas.append(b); });
  if (nome) pg1.append(nome); const cp = pop.querySelector('.pc-campos'); if (cp) { cp.style.display = 'contents'; pg1.append(cp); }
  ['.fp-edita', '.eq-pc'].forEach((s) => { const n = pop.querySelector(s); if (n) pg1.append(n); });
  if (bon) pg2.append(bon); else abas.hidden = true;
  fim.before(sts, abas, pg1, pg2); vai(0); pop.scrollTop = 0;
}
function arrumaOutro(pop, p) {
  const cta = pop.querySelector('.cta'), g = el('div', 'pc-ac'), soco = [...pop.querySelectorAll('button.ghost')].find((b) => /soquinho/.test(b.textContent));
  if (cta) cta.after(g); if (S.acoesDe) try { S.acoesDe(p, g, pop); } catch (e) { console.warn('cartao', e); }
  if (soco) { soco.className = ''; soco.textContent = ''; soco.insertAdjacentHTML('beforeend', "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M5 11V8.5a2 2 0 0 1 4 0V8a2 2 0 0 1 4 0v.5a2 2 0 0 1 4 0V10a2 2 0 0 1 3 1.700V14a6 6 0 0 1-6 6h-2.500a6.500 6.500 0 0 1-6.500-6.500z'/><path d='M5 13h6a2 2 0 0 0 0-4'/></svg>"); soco.append('Soquinho'); g.append(soco); }
  const eq = pop.querySelector('.eq-pc'); if (eq) g.after(eq);
  if (!g.children.length) g.remove();
}
})();
