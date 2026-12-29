// Foto de perfil a um toque: sem sair do prédio, a pessoa escolhe a foto, confere o recorte e pronto.
// Antes isso só existia no painel da conta. A foto continua guardada na conta (mesmo lugar e mesma regra do painel).
(() => {
'use strict';
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_FOTOJA) return;
const { $, el, store } = S, URL0 = CFG.supabaseUrl, KEY = CFG.supabaseKey;
const PREF = (URL0 || '') + '/storage/v1/object/public/salinha-fotos/';
const conta = () => window.SALINHA_CONTA || null;
const css = el('style');
css.textContent = `
#fjTela{position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:16px;background:rgba(8,9,14,.78);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
#fjTela .cx{width:min(400px,100%);border-radius:24px;padding:22px;text-align:center;background:linear-gradient(170deg,#262c4a,#14161f 75%);border:1px solid rgba(255,255,255,.14);box-shadow:0 26px 60px rgba(0,0,0,.6)}
#fjTela h3{margin:0;font:800 22px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif;text-transform:none}
#fjTela p{margin:8px 0 0;color:#cfd3e4;font-weight:700;font-size:14px;line-height:1.45}
#fjTela .cx{max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto}
#fjTela .rd{position:relative;width:176px;height:176px;margin:16px auto 0;border-radius:50%;overflow:hidden;background:#2a3047;border:3px solid rgba(255,255,255,.16);touch-action:none;cursor:grab}
#fjTela .rd canvas{width:100%;height:100%;display:block}
#fjTela .rd.vazio{display:grid;place-items:center;cursor:pointer;border-style:dashed;border-color:rgba(255,255,255,.3)}
#fjTela .rd.vazio svg{width:54px;height:54px;fill:none;stroke:#b8bdd4;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#fjTela input[type=range]{width:200px;margin:12px auto 0;display:block;accent-color:#f2b84b}
#fjTela .pr{margin-top:16px;text-align:left}#fjTela .pr[hidden]{display:none}#fjTela .pr b{display:block;font:900 13.5px Nunito,system-ui,sans-serif;color:#cfd3e4;margin-bottom:9px}
#fjTela .pr .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;max-height:212px;overflow-y:auto;padding:6px;margin:-6px}
#fjTela .pr .gr button{display:block;width:100%;height:auto;aspect-ratio:1;padding:0;border-radius:50%;overflow:hidden;background:#2a3047;box-shadow:0 0 0 2px rgba(255,255,255,.14);transition:transform .12s,box-shadow .12s}
#fjTela .pr .gr button i{display:block;width:100%;height:100%;background:url(/perfis-prontos.webp) no-repeat;background-size:500% 400%}
#fjTela .pr .gr button:hover{transform:scale(1.06)}#fjTela .pr .gr button.on{box-shadow:0 0 0 3px #f2b84b,0 0 0 6px rgba(242,184,75,.28)}
#fjTela .pr .bd{display:flex;flex-wrap:wrap;gap:6px}
#fjTela .pr .bd button{flex:none;width:26px;height:26px;padding:0;border-radius:50%;background:#2a3047;box-shadow:inset 0 0 0 2px rgba(255,255,255,.16);position:relative;transition:transform .12s}
#fjTela .pr .bd button i{position:absolute;inset:0;border-radius:50%;-webkit-mask:radial-gradient(circle,transparent 7px,#000 8px);mask:radial-gradient(circle,transparent 7px,#000 8px)}
#fjTela .pr .bd button.sem::after{content:'';position:absolute;left:5px;right:5px;top:12px;height:2px;border-radius:2px;background:#b8bdd4;transform:rotate(-45deg)}
#fjTela .pr .bd button:hover{transform:scale(1.1)}#fjTela .pr .bd button.on{box-shadow:0 0 0 2px #14161f,0 0 0 4px #f3f1ea}
@media (prefers-reduced-motion:reduce){#fjTela .pr .gr button,#fjTela .pr .bd button{transition:none}}
#fjTela .bt{display:flex;flex-direction:column;gap:8px;margin-top:16px}
#fjTela button,#fjTela a.b{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;margin:0;height:46px;border-radius:13px;background:rgba(255,255,255,.1);color:#f3f1ea;font:900 15px Nunito,system-ui,sans-serif;cursor:pointer;text-decoration:none}
#fjTela button.vai,#fjTela a.vai{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}
#fjTela button:disabled{opacity:.6}#fjTela .tira{background:transparent;color:#ffb4b4;height:36px;font-size:13.5px}#fjTela button[hidden]{display:none}
.tile .tc .fj{display:flex}.tile.big .tc .fj{display:none}
#fjDica{position:fixed;z-index:70;left:50%;bottom:104px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:min(430px,calc(100vw - 20px));padding:10px 10px 10px 14px;border-radius:16px;background:rgba(20,22,31,.96);border:1px solid rgba(242,184,75,.55);box-shadow:0 14px 34px rgba(0,0,0,.5);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif}
#fjDica span{flex:1;min-width:0}#fjDica button{flex:none;margin:0;height:36px;padding:0 13px;border-radius:11px;font:900 13.5px Nunito,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.1);color:#f3f1ea}
#fjDica button.vai{background:#f2b84b;color:#231a05}
`;
document.head.append(css);
// Fotos prontas: personagens da casa (imagens do próprio site). Quem escolhe uma fica com ela guardada na conta do mesmo
// jeito que uma foto enviada. Lista vazia = a parte não aparece.
// 20 personagens. A grade usa uma folha só de miniaturas (perfis-prontos.webp, 5 por linha); a foto grande só baixa quando escolhida.
const PRONTAS = [["capivara", "Capi"], ["gato", "Meia-noite"], ["robo", "Bip"], ["cafe", "Cafezinho"], ["tucano", "Tuca"], ["fantasma", "Buu"], ["cacto", "Espeto"], ["nuvem", "Garoa"], ["raposa", "Raposa"], ["astronauta", "Astro"], ["polvo", "Polvo"], ["lua", "Soneca"], ["onca", "Pintada"], ["arara", "Arara"], ["preguica", "Preguiça"], ["sapo", "Rei Sapo"], ["alien", "Zóinho"], ["dragao", "Faísca"], ["pinguim", "Pingo"], ["planta", "Folhinha"]].map(([id, nome], i) => ({ id, nome, i, arq: '/perfil-' + id + '.webp' }));
// Bordas: um anel em volta da foto, desenhado na própria imagem (assim aparece em todo lugar onde a foto aparece).
const BORDAS = [
  { id: 'sem', nome: 'Sem borda' }, { id: 'ambar', nome: 'Âmbar', c: '#f2b84b' }, { id: 'coral', nome: 'Coral', c: '#ff6b6b' }, { id: 'rosa', nome: 'Rosa', c: '#ff7ab6' },
  { id: 'roxo', nome: 'Roxo', c: '#8b7cf6' }, { id: 'azul', nome: 'Azul', c: '#4aa8ff' }, { id: 'verde', nome: 'Verde', c: '#4fd08a' }, { id: 'branco', nome: 'Branco', c: '#ffffff' },
  { id: 'por', nome: 'Pôr do sol', g: ['#ffc24b', '#ff5f6d', '#b24bf3', '#ffc24b'] }, { id: 'mar', nome: 'Mar', g: ['#43e7c5', '#4aa8ff', '#7b5cff', '#43e7c5'] },
  { id: 'arco', nome: 'Arco-íris', g: ['#ff5f6d', '#ffb347', '#ffe66d', '#4fd08a', '#4aa8ff', '#8b7cf6', '#ff5f6d'] }
];
const ANEL = 28;      // largura do anel, na foto de 512
const CAM = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 8h3l2-3h6l2 3h3v11H4z'/><circle cx='12' cy='13' r='3.6'/></svg>";

const chama = async (fn, args, jwt) => { const r = await fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, authorization: 'Bearer ' + jwt, 'content-type': 'application/json' }, body: JSON.stringify(args) }); if (!r.ok) throw new Error('rpc ' + r.status); return r.json(); };
let perfil = null;
// sem p_pid: assim a consulta não mexe na prova de adm que o foto.js pediu
async function meuPerfil() {
  const C = conta(); if (!C || !C.token || !URL0) return null;
  try { const jwt = await C.token(); if (!jwt) return null; const d = await chama('salinha_perfil_meu', { p_pid: null }, jwt); if (d && d.ok) perfil = d; return perfil; } catch (e) { return null; }
}
const temFoto = () => !!(perfil && typeof perfil.foto === 'string' && perfil.foto.indexOf(PREF) === 0);
async function salva(foto, jwt) {
  if (!perfil) await meuPerfil(); if (!perfil) return null;      // sem o perfil carregado, salvar apagaria o cargo, o recado e a bio
  const p = perfil;
  return chama('salinha_perfil_salvar', { p_foto: foto, p_capa: p.capa || null, p_recado: String(p.recado || '').slice(0, 70), p_cargo: String(p.cargo || '').slice(0, 40), p_bio: String(p.bio || '').slice(0, 160) }, jwt);
}
const recarrega = () => { try { if (window.SALINHA_FOTO_RECARREGA) window.SALINHA_FOTO_RECARREGA(); } catch (e) {} };

// foto obrigatória: sem botão de fechar. Só aparece uma saída se o envio falhar, para ninguém ficar preso na tela.
const minhaPronta = () => { const v = store.get('fotoPronta', null); return typeof v === 'string' && PRONTAS.some((p) => p.arq === v) ? v : null; };
function abreVisitante(cx, fecha, tem) {
  const grade = el('div', 'gr'), pr = el('div', 'pr'), usa = el('button', 'vai', 'Usar esta'), a = el('a', 'b', 'Usar uma foto minha (precisa de conta)'), bt = el('div', 'bt'); let sel = minhaPronta(); usa.type = 'button'; usa.disabled = !sel;
  PRONTAS.forEach((p) => { const b = el('button'), im = el('i'); b.type = 'button'; b.title = p.nome; b.setAttribute('aria-label', 'Foto pronta: ' + p.nome); const on = p.arq === sel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); im.style.backgroundPosition = (p.i % 5) * 25 + '% ' + Math.floor(p.i / 5) * (100 / 3) + '%'; b.append(im); b.onclick = () => { sel = p.arq; usa.disabled = false; [...grade.children].forEach((x) => { const o = x === b; x.classList.toggle('on', o); x.setAttribute('aria-pressed', o ? 'true' : 'false'); }); }; grade.append(b); });
  usa.onclick = () => { store.set('fotoPronta', sel); S.meta.foto = sel; S.retrack(); fecha(); S.toast('Pronto, essa é a sua foto.', 3000); };
  a.href = '/conta?voltar=' + encodeURIComponent(location.pathname + location.search); pr.append(grade); bt.append(usa, a); if (tem) { const n = el('button', null, 'Cancelar'); n.type = 'button'; n.onclick = fecha; bt.append(n); }
  cx.append(el('h3', null, tem ? 'Trocar a foto' : 'Escolha a sua foto'), el('p', null, 'É ela que aparece no mapa, na chamada e no seu cartão.'), pr, bt);
}
function abre(obrig) {
  obrig = obrig === true; let falhas = 0;
  if ($('#fjTela')) return; if (S.closePops) try { S.closePops(); } catch (e) {}
  const tela = el('div'), cx = el('div', 'cx'); tela.id = 'fjTela'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Foto do perfil'); tela.append(cx); document.body.append(tela);
  const fecha = () => { tela.remove(); removeEventListener('keydown', tecla, true); }, tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (!obrig) fecha(); } else if (obrig && !tela.contains(e.target)) { e.stopPropagation(); if (e.key !== 'Tab') e.preventDefault(); } };
  addEventListener('keydown', tecla, true); tela.addEventListener('pointerdown', (e) => { if (e.target === tela && !obrig) fecha(); });
  const C = conta();
  if (!C || !URL0) {
    abreVisitante(cx, fecha, !obrig); const f1 = cx.querySelector('button'); if (f1) f1.focus(); return;
  }
  const rd = el('div', 'rd vazio'), cv = el('canvas'), zoom = el('input'), arq = el('input'), bt = el('div', 'bt'), usa = el('button', 'vai', 'Usar esta foto'), escolhe = el('button', null, 'Escolher uma foto'), tira = el('button', 'tira', 'Tirar a foto atual'), sai = el('button', null, 'Cancelar'), dica = el('p', null, 'Carregando…');
  cv.width = cv.height = 512; zoom.type = 'range'; zoom.min = '1'; zoom.max = '3'; zoom.step = '0.01'; zoom.value = '1'; zoom.hidden = true; zoom.setAttribute('aria-label', 'Aproximar a foto');
  arq.type = 'file'; arq.accept = 'image/*'; arq.hidden = true; usa.type = escolhe.type = tira.type = sai.type = 'button'; usa.hidden = true; tira.hidden = true; rd.innerHTML = CAM; rd.setAttribute('role', 'button'); rd.tabIndex = 0; rd.setAttribute('aria-label', 'Escolher uma foto');
  const prBox = el('div', 'pr'), grade = el('div', 'gr'), bdBox = el('div', 'pr'), bds = el('div', 'bd'); prBox.append(el('b', null, 'Fotos prontas'), grade); prBox.hidden = !PRONTAS.length; bdBox.append(el('b', null, 'Borda da foto'), bds);
  bt.append(usa, escolhe, sai, tira); cx.append(el('h3', null, 'Foto do perfil'), dica, rd, zoom, arq, bdBox, prBox, bt); sai.onclick = fecha; if (obrig) { sai.hidden = true; cx.querySelector('h3').textContent = 'Escolha a sua foto'; }
  let img = null, z = 1, px = 0, py = 0;
  let borda = store.get('fotoBorda', 'sem'), soBorda = false; if (!BORDAS.some((b) => b.id === borda)) borda = 'sem';
  const tinta = (c, b) => { if (b.c) return b.c; let g; if (c.createConicGradient) g = c.createConicGradient(-Math.PI / 2, 256, 256); else g = c.createLinearGradient(0, 0, 512, 512); b.g.forEach((cor, k) => g.addColorStop(k / (b.g.length - 1), cor)); return g; };
  // comAnel = false devolve a foto "limpa" (guardada à parte, para a borda poder ser trocada depois sem perder a foto)
  const pinta = (comAnel) => {
    if (!img) return; const c = cv.getContext('2d'), k = Math.max(512 / img.width, 512 / img.height) * z, w = img.width * k, h = img.height * k; px = Math.min(0, Math.max(512 - w, px)); py = Math.min(0, Math.max(512 - h, py));
    c.fillStyle = '#2a3047'; c.fillRect(0, 0, 512, 512); c.imageSmoothingQuality = 'high'; c.drawImage(img, px, py, w, h);
    const b = BORDAS.find((x) => x.id === borda); if (comAnel === false || !b || b.id === 'sem') return;
    c.save(); c.lineWidth = ANEL + 2; c.strokeStyle = tinta(c, b); c.beginPath(); c.arc(256, 256, 256 - ANEL / 2 + 1, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(20,22,31,.5)'; c.beginPath(); c.arc(256, 256, 256 - ANEL - 1.5, 0, Math.PI * 2); c.stroke(); c.restore();
  };
  const poe = (i, txt, botao, daConta) => {
    soBorda = !!daConta; img = i; z = 1; zoom.value = '1'; const k = Math.max(512 / i.width, 512 / i.height); px = (512 - i.width * k) / 2; py = (512 - i.height * k) / 2;
    rd.classList.remove('vazio'); rd.textContent = ''; rd.append(cv); rd.removeAttribute('role'); rd.removeAttribute('tabindex'); rd.style.cursor = botao || daConta ? 'default' : 'grab'; pinta();
    zoom.hidden = !!botao || !!daConta; usa.hidden = false; tira.hidden = true; escolhe.textContent = botao ? 'Enviar uma foto minha' : 'Escolher outra'; escolhe.classList.remove('vai'); dica.textContent = txt;
    [...grade.children].forEach((x) => { const on = x === botao; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); usa.focus();
  };
  PRONTAS.forEach((p) => {
    const b = el('button'), im = el('i'); b.type = 'button'; b.title = p.nome; b.setAttribute('aria-label', 'Foto pronta: ' + p.nome); b.setAttribute('aria-pressed', 'false');
    im.style.backgroundPosition = (p.i % 5) * 25 + '% ' + Math.floor(p.i / 5) * (100 / 3) + '%'; b.append(im);
    b.onclick = () => { const i = new Image(); i.onload = () => poe(i, p.nome + ' escolhida. Toque em "Usar esta foto" para guardar.', b); i.onerror = () => S.toast('Não consegui abrir esta foto pronta. Tente de novo.'); i.src = p.arq; };
    grade.append(b);
  });
  // bordas: com foto na tela, troca na hora; com a foto que já está na conta, busca a foto limpa e põe a borda nela
  const marcaBorda = () => [...bds.children].forEach((x) => { const on = x.dataset.id === borda; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  const daConta = () => {
    const tenta = (lista) => { const u = lista.shift(); if (!u) return S.toast('Para trocar a borda, escolha a foto de novo.', 4500); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => poe(i, 'Borda trocada. Toque em "Usar esta foto" para guardar.', null, true); i.onerror = () => tenta(lista); i.src = u; };
    tenta([PREF + C.uid + '/foto-base?v=' + Date.now(), perfil.foto]);
  };
  BORDAS.forEach((b) => {
    const bt2 = el('button', b.id === 'sem' ? 'sem' : null), cor = el('i'); bt2.type = 'button'; bt2.dataset.id = b.id; bt2.title = b.nome; bt2.setAttribute('aria-label', 'Borda: ' + b.nome);
    if (b.id !== 'sem') { cor.style.background = b.c || 'conic-gradient(' + b.g.join(',') + ')'; bt2.append(cor); }
    bt2.onclick = () => { borda = b.id; store.set('fotoBorda', borda); marcaBorda(); if (img) { pinta(); dica.textContent = (b.id === 'sem' ? 'Sem borda' : 'Borda: ' + b.nome) + '. Toque em "Usar esta foto" para guardar.'; } else if (temFoto()) daConta(); };
    bds.append(bt2);
  });
  marcaBorda();
  const pega = () => { arq.value = ''; arq.click(); };
  escolhe.onclick = pega; rd.onclick = () => { if (!img) pega(); }; rd.onkeydown = (e) => { if (!img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pega(); } };
  arq.onchange = () => {
    const f = arq.files && arq.files[0]; if (!f) return; if (!/^image\//.test(f.type)) { S.toast('Escolha um arquivo de imagem.'); return; }
    const i = new Image(), u = URL.createObjectURL(f);
    i.onload = () => { URL.revokeObjectURL(u); poe(i, 'Arraste para ajustar e use a barra para aproximar.', null); };
    i.onerror = () => { URL.revokeObjectURL(u); S.toast('Não consegui abrir esta imagem. Tente outra.'); }; i.src = u;
  };
  zoom.oninput = () => { const v = z; z = parseFloat(zoom.value) || 1; px = 256 - (256 - px) * z / v; py = 256 - (256 - py) * z / v; pinta(); };
  let arr = null;
  rd.addEventListener('pointerdown', (e) => { if (!img) return; arr = { x: e.clientX, y: e.clientY, px, py }; try { rd.setPointerCapture(e.pointerId); } catch (x) {} });
  rd.addEventListener('pointermove', (e) => { if (!arr) return; const k = 512 / rd.clientWidth; px = arr.px + (e.clientX - arr.x) * k; py = arr.py + (e.clientY - arr.y) * k; pinta(); });
  const solta = () => { arr = null; }; rd.addEventListener('pointerup', solta); rd.addEventListener('pointercancel', solta);
  const blob = (comAnel) => new Promise((ok) => { pinta(comAnel); cv.toBlob(ok, 'image/jpeg', 0.9); });
  const sobe = (nome, b, jwt) => fetch(URL0 + '/storage/v1/object/salinha-fotos/' + C.uid + '/' + nome, { method: 'POST', headers: { apikey: KEY, authorization: 'Bearer ' + jwt, 'content-type': 'image/jpeg', 'cache-control': 'max-age=3600', 'x-upsert': 'true' }, body: b });
  usa.onclick = async () => {
    if (!img) return; usa.disabled = escolhe.disabled = true; usa.textContent = 'Enviando…';
    const fim = (ok) => { usa.disabled = escolhe.disabled = false; usa.textContent = 'Usar esta foto'; pinta(); if (!ok) { S.toast('Não consegui enviar a foto agora. Tente de novo.', 5000); if (obrig && ++falhas > 0) { sai.hidden = false; sai.textContent = 'Continuar sem foto por enquanto'; } } };
    try {
      const jwt = await C.token(); if (!jwt) return fim(false);
      // a foto limpa vai junto (menos quando só a borda mudou: aí ela já está lá); se ela falhar, a foto com borda segue valendo
      if (!soBorda) { const limpa = await blob(false); if (limpa) await sobe('foto-base', limpa, jwt).catch(() => null); }
      const b = await blob(true); if (!b) return fim(false);
      const r = await sobe('foto', b, jwt); if (!r.ok) return fim(false);
      const foto = PREF + C.uid + '/foto?v=' + Date.now(), s = await salva(foto, jwt); if (!s || s.ok === false) return fim(false);
      if (perfil) perfil.foto = foto; fecha(); S.toast('Foto de perfil atualizada!', 3500); recarrega(); 
    } catch (e) { fim(false); }
  };
  tira.onclick = async () => { tira.disabled = true; try { const jwt = await C.token(), s = await salva(null, jwt); if (s && s.ok !== false) { if (perfil) perfil.foto = null; fecha(); S.toast('Foto removida.'); recarrega(); return; } } catch (e) {} tira.disabled = false; S.toast('Não consegui remover agora.'); };
  meuPerfil().then(() => {
    if (!tela.isConnected || img) return; dica.textContent = temFoto() ? 'Esta é a sua foto de agora. Para mudar só a borda, toque numa cor.' : (PRONTAS.length ? 'Envie uma foto do seu aparelho ou escolha uma das prontas.' : 'Escolha uma foto do seu aparelho.') + (obrig ? ' É ela que aparece no mapa, na chamada e no seu cartão.' : ' Ela aparece no seu cartão em todos os prédios.');
    if (temFoto()) { const f = el('img'); f.alt = 'Sua foto de agora'; f.referrerPolicy = 'no-referrer'; f.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block'; f.src = perfil.foto; rd.classList.remove('vazio'); rd.textContent = ''; rd.append(f); rd.style.cursor = 'pointer'; escolhe.textContent = 'Trocar a foto';  }
    escolhe.classList.add('vai'); escolhe.focus();
  });
}
window.SALINHA_FOTOJA = { abre };

// 1) no quadradinho "Você", junto dos botões da chamada
function noQuadrado() {
  const t = document.querySelector('#tiles .tile'); if (!t) return; const bar = t.querySelector('.tc'); if (!bar || bar.querySelector('.fj')) return;
  const b = el('button', 'fj'); b.type = 'button'; b.title = 'Foto do perfil'; b.setAttribute('aria-label', 'Foto do perfil'); b.innerHTML = CAM; b.onclick = (e) => { e.stopPropagation(); abre(); }; bar.prepend(b);
}
// 2) no cartão da própria pessoa: o botão que o foto.js já põe lá abre esta tela (window.SALINHA_FOTOJA.abre)
// 3) todo mundo tem foto: quem entra sem (com ou sem conta) escolhe uma antes de continuar; espera o tutorial acabar
let pedindoFoto = 0;
async function exige() {
  if (pedindoFoto || (S.ghost && S.ghost())) return; const C = conta();
  if (C && URL0) { if (!perfil) await meuPerfil(); if (!perfil || temFoto()) return; } else if (minhaPronta()) return;      // sem resposta do servidor, não prende ninguém
  pedindoFoto = setInterval(() => { const g = $('#game'); if (!g || g.hidden || $('#ttCaixa') || $('#fjTela') || document.hidden) return; clearInterval(pedindoFoto); pedindoFoto = 0; if (C ? temFoto() : minhaPronta()) return; abre(true); }, 800);
}
S.on('enter', () => {
  setInterval(noQuadrado, 1500); setTimeout(noQuadrado, 900);
  setTimeout(exige, 3500);
});
})();
