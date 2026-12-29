// Foto de perfil e capa (estilo cartão de perfil): quem entrou com a conta leva a foto, a cor da capa e o recado
// para dentro do prédio; o cartão de cada pessoa (clique nela no mapa ou na lista) mostra tudo. A foto é trocada no painel.
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || !S.on || S._foto) return; S._foto = 1;
const { el } = S;
const PREF = (CFG.supabaseUrl || '') + '/storage/v1/object/public/salinha-fotos/';
// só aceita foto guardada no nosso armazenamento (o que cada um manda pela rede não é confiável)
const PRONTA = /^\/perfil-[a-z]{2,16}\.webp$/;      // quem entra sem conta usa uma das fotos da casa
const fotoOk = (u) => PRONTA.test(u) || typeof u === 'string' && !!CFG.supabaseUrl && u.indexOf(PREF) === 0 && u.length < 320 && !/["'<>\s\\]/.test(u);
const corOk = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : null);
// a capa pode ser uma cor ou uma imagem que a própria pessoa enviou para a conta dela (mesmo lugar da foto)
const capaOk = (c) => corOk(c) || (fotoOk(c) && /\/capa(\?v=\d+)?$/.test(c) ? c : null);
const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
const STATUS = ['#5fd39c', '#f2b84b', '#ef5b5b', '#9aa0b8'];

const css = el('style');
css.textContent = `
#pcard .fp-capa{position:relative;height:74px;border-radius:14px 14px 0 0;margin-bottom:46px}
#pcard .fp-foto{position:absolute;left:14px;bottom:-40px;width:84px;height:84px;border-radius:50%;object-fit:cover;border:5px solid #1b1f2e;background:#2a3047}
#pcard .fp-ponto{position:absolute;left:78px;bottom:-38px;width:20px;height:20px;border-radius:50%;border:4px solid #1b1f2e}
#pcard .fp-recado{position:absolute;left:104px;bottom:-34px;right:10px;max-width:max-content;padding:7px 12px;border-radius:14px;background:#2a3047;color:#e8eaf4;font:700 12.5px Nunito,system-ui,sans-serif;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 4px 12px rgba(0,0,0,.3)}
#pcard .fp-recado::before{content:"";position:absolute;left:-5px;bottom:9px;width:10px;height:10px;border-radius:50%;background:#2a3047}
#pcard .fp-edita{display:block;width:100%;margin-top:8px}
#pcard.fp-com-foto .ph2 canvas{width:48px!important;height:60px!important;opacity:.9}
#pcard .fp-adm{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:linear-gradient(135deg,#ffe08a,#f2b84b 55%,#c98a1b);color:#3a2500;font:900 11px Nunito,system-ui,sans-serif;letter-spacing:.06em;vertical-align:3px;box-shadow:0 0 12px rgba(255,208,102,.5)}
`;
document.head.append(css);

// adm (dono da Salinha): o servidor entrega uma prova presa a este boneco; cada aparelho confere a prova dos outros
let meuAdm = false, meuVisual = null; const conferidos = new Map(); let conferindo = false;
// poderes de adm que dá para ligar e desligar no painel de adm (a escolha fica guardada neste aparelho)
let provaAdm = null;
const PODER = (() => {
  let v = {}; try { v = JSON.parse(localStorage.getItem('salinha.adm.poderes') || '{}') || {}; } catch (e) {}
  return { get: (k) => v[k] !== false, set: (k, on) => { v[k] = !!on; try { localStorage.setItem('salinha.adm.poderes', JSON.stringify(v)); } catch (e) {} aplicaPoderes(); try { document.dispatchEvent(new Event('salinha-adm-poder')); } catch (e) {} } };
})();
window.SALINHA_ADM_PODER = PODER;
// a coroa é a prova que os outros aparelhos conferem; sem ela ninguém sabe que é adm, então o alcance maior também não vale
function aplicaPoderes() {
  S.meta.adm = meuAdm && PODER.get('coroa') ? provaAdm : null; S.meta.admCurto = meuAdm && !PODER.get('alcance') ? 1 : null;
  try { S.retrack(); } catch (e) {}
}
const visualDe = (p) => (!p || p.bot ? null : p === S.me() ? (meuAdm && PODER.get('coroa') ? meuVisual || 'claro' : null) : conferidos.get(p.id + ':' + (p.meta && p.meta.adm)) || null);
const ehAdm = (p) => !!visualDe(p);
S.ehAdm = ehAdm; S.visualAdm = visualDe;
// conversa por proximidade: com um adm no meio, o alcance da voz fica 2,5 vezes maior (dos dois lados)
S.raioExtra = (p) => ((meuAdm && PODER.get('coroa') && PODER.get('alcance')) || (p && ehAdm(p) && !(p.meta && p.meta.admCurto)) ? 2 : 1);      // o alcance comum subiu para 4,6 e 6: com 2x o do adm fica onde estava (9 e 12)
async function confere() {
  if (conferindo || !S.peers || !CFG.supabaseUrl) return;
  const itens = []; for (const p of S.peers.values()) { const pr = p.meta && p.meta.adm; if (!p.bot && typeof pr === 'string' && /^[0-9a-f]{40,80}$/.test(pr) && !conferidos.has(p.id + ':' + pr)) itens.push({ pid: String(p.id).slice(0, 80), prova: pr }); }
  if (!itens.length) return; conferindo = true;
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_adm_confere', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + CFG.supabaseKey, 'content-type': 'application/json' }, body: JSON.stringify({ p_itens: itens.slice(0, 40) }) });
    const ok = r.ok ? await r.json() : null, bons = new Map(); (Array.isArray(ok) ? ok : []).forEach((x) => { if (x && x.pid) bons.set(String(x.pid), x.v === 'escuro' ? 'escuro' : 'claro'); });
    if (r.ok) itens.slice(0, 40).forEach((i) => conferidos.set(i.pid + ':' + i.prova, bons.get(i.pid) || false));
  } catch (e) {} finally { conferindo = false; }
}
setInterval(confere, 2500);

// minha foto e capa vêm da conta (se a pessoa entrou com uma)
let meu = null;
try { const v = JSON.parse(localStorage.getItem('salinha.fotoPronta') || 'null'); if (!localStorage.getItem('salinha-conta') && PRONTA.test(v)) S.meta.foto = v; } catch (e) {}
// a última foto conhecida entra na hora; a do servidor confirma depois (sem alternar entre a foto e a inicial)
try { const C0 = JSON.parse(localStorage.getItem('salinha-conta') || 'null'), g = JSON.parse(localStorage.getItem('salinha.fotoVista') || 'null'); if (g && C0 && C0.user && g.u === C0.user.id && fotoOk(g.f)) S.meta.foto = g.f; } catch (e) {}
async function carrega() {
  const C = window.SALINHA_CONTA; if (!C || !C.token || !CFG.supabaseUrl) return;
  try {
    const jwt = await C.token(); if (!jwt) return;
    const me = S.me && S.me(); const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_perfil_meu', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + jwt, 'content-type': 'application/json' }, body: JSON.stringify({ p_pid: me && me.id ? String(me.id).slice(0, 80) : null }) });
    const d = r.ok ? await r.json() : null; if (!d || !d.ok) return; meu = d;
    S.meta.foto = fotoOk(d.foto) ? d.foto : null; try { localStorage.setItem('salinha.fotoVista', JSON.stringify({ u: C.uid, f: S.meta.foto })); } catch (e) {} S.meta.capa = capaOk(d.capa); S.meta.recado = txt(d.recado, 70) || null;
    meuAdm = !!d.adm && typeof d.prova === 'string'; meuVisual = d.visual === 'escuro' ? 'escuro' : 'claro'; provaAdm = meuAdm ? d.prova : null; S.meta.adm = meuAdm && PODER.get('coroa') ? provaAdm : null; S.meta.admCurto = meuAdm && !PODER.get('alcance') ? 1 : null; if (meuAdm) carregaAtlas(); window.SALINHA_EU_ADM = !!d.adm; try { document.dispatchEvent(new Event('salinha-adm')); } catch (e) {}
    const pf = S.meta.perfil; if (pf) { if (d.cargo) pf.cargo = txt(d.cargo, 40); if (d.bio) pf.bio = txt(d.bio, 160); }
    S.retrack();
  } catch (e) {}
}
S.on('enter', () => { setTimeout(carrega, 1200); setTimeout(() => { if (!meu) carrega(); }, 6000); });
window.SALINHA_FOTO_RECARREGA = carrega;      // fotoja.js chama depois de trocar a foto sem sair do prédio
// voltou para a aba (talvez depois de trocar a foto no painel): busca de novo
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.me && S.me()) carrega(); });

// cartão da pessoa: capa colorida, foto redonda com o status e o recado ao lado
S.on('person', (p) => {
  const pop = document.getElementById('pcard'); if (!pop || pop.querySelector('.fp-capa') || p.bot) return false;
  const eu = p === S.me(), m = eu ? S.meta : (p.meta || {});
  const foto = fotoOk(m.foto) ? m.foto : null, capa = capaOk(m.capa), recado = txt(m.recado, 70);
  const pf = eu ? S.meta.perfil : (m.perfil || {}), st = STATUS[Math.min(3, Math.max(0, (pf && pf.st) | 0))];
  const cs = getComputedStyle(pop), pt = parseFloat(cs.paddingTop) || 0, pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
  const banda = el('div', 'fp-capa');
  banda.style.margin = (-pt) + 'px ' + (-pr) + 'px 46px ' + (-pl) + 'px';
  banda.style.background = capa && capa[0] !== '#' ? '#2a3047 url("' + capa + '") center / cover no-repeat' : capa ? 'linear-gradient(160deg,' + capa + ',' + capa + 'cc)' : 'linear-gradient(160deg,#3b4366,#2a3047)';
  if (foto) {
    const img = el('img', 'fp-foto'); img.alt = ''; img.referrerPolicy = 'no-referrer'; img.decoding = 'async'; img.src = foto;
    img.onerror = () => { img.remove(); pop.classList.remove('fp-com-foto'); };
    const pt2 = el('i', 'fp-ponto'); pt2.style.background = st;
    banda.append(img, pt2); pop.classList.add('fp-com-foto');
  } else banda.style.marginBottom = '10px';
  if (recado && foto) banda.append(el('div', 'fp-recado', recado));
  pop.prepend(banda);
  if (ehAdm(p)) { const nm = pop.querySelector('.ph2 strong'); if (nm) nm.append(el('span', 'fp-adm', '👑 ADM')); }
  if (recado && !foto) { const r = el('p', 'bio', '💬 ' + recado); const head = pop.querySelector('.ph2'); if (head) head.after(r); }
  if (eu) {
    const C = window.SALINHA_CONTA, b = el('button', 'ghost fp-edita', foto ? 'Trocar a foto do perfil' : 'Colocar foto de perfil');
    b.onclick = () => { if (window.SALINHA_FOTOJA) { pop.hidden = true; window.SALINHA_FOTOJA.abre(); } else window.open(C ? '/painel#perfil' : '/conta?entrar=1', '_blank', 'noopener'); };
    const fecha = [...pop.querySelectorAll('button.ghost')].pop(); if (fecha) fecha.before(b); else pop.append(b);
  }
  return false;
});

// ---------- adm: boneco único e nome em destaque ----------
const ouro = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fff1b8'); g.addColorStop(0.45, '#f6c552'); g.addColorStop(1, '#c4851a'); return g; };
let atlas = null, atlasM = null, atlasIdx = {}, pedindo = false, proximo = null;
function carregaAtlas() {
  if (atlas || pedindo) return; pedindo = true;
  fetch('adm.json').then((r) => r.json()).then((j) => { const i = new Image(); i.onload = () => { atlasM = j; j.ids.forEach((id, n) => { atlasIdx[id] = n; }); atlas = i; }; i.src = 'adm.webp'; }).catch(() => { pedindo = false; });
}
const COL = { down: 0, left: 3, right: 6, up: 9 };
function embrulha() {
  const AV = window.SALINHA_AVATAR; if (!AV || AV._adm || !AV.pre) return; AV._adm = true;
  const antigo = AV.draw;
  AV.draw = (c, x, y, L, dir, t, moving, sit) => {
    const v = proximo; proximo = null; const i = v && atlas ? atlasIdx[v] : undefined;
    const PS = window.SALINHA_PESSOAS; if (v && PS && PS.adm && PS.adm(c, x, y, L || {}, dir, t, moving, sit, v)) return;
    if (i === undefined) return antigo(c, x, y, L, dir, t, moving, sit);
    const M = atlasM, k = 1.45 / M.body, w = M.cw * k, h = M.ch * k, fr = moving ? [1, 0, 2, 0][Math.floor(t / 150) % 4] : 0, sx = ((COL[dir] || 0) + fr) * M.cw, sy = i * M.ch;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (sit) {
      const pe = M.ch * (1 - 2 / 124), hip = Math.round(pe - M.body * 0.3), legs = Math.round(pe) - hip, drop = 0.17, lado = dir === 'left' ? -0.07 : dir === 'right' ? 0.07 : 0;
      const a0 = dir === 'left' ? 0 : dir === 'right' ? 0.42 : 0, a1 = dir === 'left' ? 0.58 : 1, lw = Math.round(M.cw * (a1 - a0)), lx = Math.round(M.cw * a0);
      c.drawImage(atlas, sx + lx, sy + hip, lw, legs, x - w / 2 + lx * k + lado, y - h + drop + hip * k - 0.01, lw * k, legs * k * 0.55);
      c.drawImage(atlas, sx, sy, M.cw, hip, x - w / 2, y - h + drop, w, hip * k);
    } else c.drawImage(atlas, sx, sy, M.cw, M.ch, x - w / 2, y - h + 0.03, w, h);
  };
}
S.antesBoneco = (c, p, fx, fy, now, sit) => {
  const v = visualDe(p); proximo = null; if (!v) return;
  carregaAtlas(); embrulha(); proximo = v;
  const t = now / 1000, pul = 0.5 + 0.5 * Math.sin(t * 2.6);
  c.save();
  const gl = c.createRadialGradient(fx, fy - 0.55, 0.05, fx, fy - 0.55, 0.95); gl.addColorStop(0, 'rgba(255,214,102,' + (0.26 + 0.12 * pul).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,214,102,0)');
  c.fillStyle = gl; c.beginPath(); c.arc(fx, fy - 0.55, 0.95, 0, 7); c.fill();
  c.lineWidth = 0.055; c.strokeStyle = 'rgba(255,214,102,' + (0.55 + 0.35 * pul).toFixed(3) + ')';
  c.beginPath(); c.ellipse(fx, fy + 0.01, 0.44 + 0.04 * pul, 0.17 + 0.015 * pul, 0, 0, 7); c.stroke();
  c.lineWidth = 0.025; c.strokeStyle = 'rgba(255,241,184,.55)'; c.setLineDash([0.09, 0.12]); c.lineDashOffset = -t * 0.6;
  c.beginPath(); c.ellipse(fx, fy + 0.01, 0.56, 0.22, 0, 0, 7); c.stroke(); c.setLineDash([]);
  c.restore();
};
// quem senta de costas para a tela fica atrás do encosto: o corpo é escondido antes de o boneco ser desenhado
{ const antesAdm = S.antesBoneco; S.antesBoneco = (c, p, fx, fy, now, sit) => { try { antesAdm(c, p, fx, fy, now, sit); } catch (e) {} try { const C = window.SALINHA_CENA; if (C && sit && C.encostoAntes) C.encostoAntes(c, p, fx, fy); } catch (e) {} }; }
S.depoisBoneco = (c, p, fx, fy, now, sit) => {
  try { const C = window.SALINHA_CENA; if (C && sit && C.encosto) C.encosto(c, p, fx, fy); if (C && C.censura) C.censura(c, p, fx, fy); } catch (e) {}
  proximo = null; if (!ehAdm(p)) return;
  const t = now / 1000; c.save();
  for (let i = 0; i < 4; i++) {
    const a = t * 1.4 + i * Math.PI / 2, x = fx + Math.cos(a) * 0.5, y = fy - 0.62 + Math.sin(a) * 0.2 - 0.25 * Math.sin(t * 2 + i), frente = Math.sin(a) > 0, r = (frente ? 0.07 : 0.05) * (0.75 + 0.25 * Math.sin(t * 5 + i * 1.7));
    c.globalAlpha = frente ? 0.95 : 0.55; c.fillStyle = i % 2 ? '#fff1b8' : '#ffd066';
    c.beginPath(); for (let k = 0; k < 8; k++) { const b = k * Math.PI / 4, rr = k % 2 ? r * 0.38 : r; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(b) * rr, y + Math.sin(b) * rr); } c.closePath(); c.fill();
  }
  c.restore();
};
S.placa = (c, p, lb, sx, sy, dpr, now, bd) => {
  if (!ehAdm(p)) return false;
  const fonte = c.font; c.font = '900 ' + Math.round(12 * dpr) + 'px Nunito, system-ui, sans-serif';
  const tw = c.measureText(lb).width, cw = 15 * dpr, aw = 30 * dpr, pad = 8 * dpr, h = 20 * dpr, w = pad + cw + tw + 6 * dpr + aw + pad, x = sx - w / 2, y = sy - h, r = h / 2;
  const caminho = () => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(255,200,80,.75)'; c.shadowBlur = 12 * dpr; caminho(); c.fillStyle = ouro(c, x, y, x, y + h); c.fill(); c.restore();
  c.save(); caminho(); c.clip(); const fase = ((now / 1600) % 1.6) * (w + 60 * dpr) - 30 * dpr, br = c.createLinearGradient(x + fase - 24 * dpr, 0, x + fase + 24 * dpr, 0);
  br.addColorStop(0, 'rgba(255,255,255,0)'); br.addColorStop(0.5, 'rgba(255,255,255,.55)'); br.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = br; c.fillRect(x, y, w, h); c.restore();
  c.save(); caminho(); c.lineWidth = 1.4 * dpr; c.strokeStyle = 'rgba(120,72,0,.55)'; c.stroke(); c.restore();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a2500';
  c.font = Math.round(12 * dpr) + 'px system-ui, sans-serif'; c.fillText('👑', x + pad + cw / 2, y + h / 2 + 0.5 * dpr);
  c.font = '900 ' + Math.round(12 * dpr) + 'px Nunito, system-ui, sans-serif'; c.fillText(lb, x + pad + cw + tw / 2, y + h / 2 + 0.5 * dpr);
  const ax = x + w - pad - aw, ay = y + 4 * dpr, ah = h - 8 * dpr; c.fillStyle = '#3a2500'; c.beginPath(); c.moveTo(ax + ah / 2, ay); c.arcTo(ax + aw, ay, ax + aw, ay + ah, ah / 2); c.arcTo(ax + aw, ay + ah, ax, ay + ah, ah / 2); c.arcTo(ax, ay + ah, ax, ay, ah / 2); c.arcTo(ax, ay, ax + aw, ay, ah / 2); c.closePath(); c.fill();
  c.fillStyle = '#ffd066'; c.font = '900 ' + Math.round(9 * dpr) + 'px Nunito, system-ui, sans-serif'; c.fillText('ADM', ax + aw / 2, ay + ah / 2 + 0.5 * dpr);
  if (bd) { c.fillStyle = bd; c.strokeStyle = '#1b1f2e'; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(x - 3 * dpr, y + h / 2, 7 * dpr, 0, 7); c.fill(); c.stroke(); }
  c.font = fonte; return true;
};

// foto de perfil no quadradinho da chamada: com a câmera desligada aparece a foto no lugar da inicial
const cssCh = el('style');
cssCh.textContent = '#tiles .tile.adm::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;padding:3px;background:linear-gradient(135deg,#fff1b8,#f6c552 30%,#c4851a 55%,#ffe08a 80%,#c98a1b);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}#tiles .tile.adm{box-shadow:0 0 16px rgba(255,200,80,.5)}#tiles .tile.adm .nm{background:linear-gradient(135deg,#ffe08a,#f2b84b)!important;color:#3a2500!important;font-weight:900}' +
  '#tiles .ph.comfoto{background-size:cover!important;background-position:center!important;color:transparent!important;box-shadow:0 0 0 3px rgba(255,255,255,.18)}' +
  '#tiles .tile.big .ph.comfoto,#tiles .tile.tam-m .ph.comfoto,#tiles .tile.tam-g .ph.comfoto{width:clamp(64px,24%,150px);height:auto;aspect-ratio:1/1}' +
  '#tiles .tile.tam-p .ph.comfoto{width:clamp(56px,26%,96px);height:auto;aspect-ratio:1/1}';
document.head.append(cssCh);
function fotoNoQuadro(t, foto) {
  const ph = t && t.querySelector('.ph'); if (!ph) return;
  if (!ph.dataset.letra) ph.dataset.letra = ph.textContent;
  const f = fotoOk(foto) ? foto : '';
  if ((ph.dataset.foto || '') === f) return; ph.dataset.foto = f;
  if (f) { ph.style.backgroundImage = 'url("' + f + '")'; ph.classList.add('comfoto'); ph.setAttribute('aria-label', 'Foto de perfil'); }
  else { ph.style.backgroundImage = ''; ph.classList.remove('comfoto'); ph.textContent = ph.dataset.letra; ph.removeAttribute('aria-label'); }
}
function fotosNaChamada() {
  const tiles = document.querySelectorAll('#tiles .tile'); if (!tiles.length) return;
  tiles.forEach((t) => { const nm = t.querySelector('.nm'); if (nm && (nm.textContent.trim() === 'Você' || nm.textContent.trim() === (window.SALINHA_T || ((s) => s))('Você'))) { fotoNoQuadro(t, S.meta && S.meta.foto); t.classList.toggle('adm', ehAdm(S.me())); } });
  for (const p of S.peers.values()) if (p.tile && p.tile.t) { fotoNoQuadro(p.tile.t, p.meta && p.meta.foto); p.tile.t.classList.toggle('adm', ehAdm(p)); }
}
setInterval(fotosNaChamada, 1500);
})();
