// Bonecos prontos: personagens desenhados (4 direções e passos) como alternativa ao boneco montável.
// O visual escolhido viaja junto com o resto do boneco (campo "pre"); quem não tiver o atlas vê o boneco montável.
(() => {
'use strict';
const S = window.SALINHA; if (!S) return;
const { $, el } = S;
let img = null, M = null; const idx = {};
const TALL = 1.45;                                          // altura do corpo, em quadradinhos do mapa
const COL = { down: 0, left: 3, right: 6, up: 9 };          // primeira coluna de cada direção no atlas
function install() {
  const AV = window.SALINHA_AVATAR; if (!AV || AV.pre) return; AV.pre = true;
  const base = AV.draw;
  AV.draw = (c, x, y, L, dir, t, moving, sit) => {
    const i = img && L && L.pre != null ? idx[L.pre] : undefined;
    if (i === undefined) return base(c, x, y, L, dir, t, moving, sit);
    const k = TALL / M.body, w = M.cw * k, h = M.ch * k, fr = moving ? [1, 0, 2, 0][Math.floor(t / 150) % 4] : 0;
    const sx = ((COL[dir] || 0) + fr) * M.cw, sy = i * M.ch;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (sit) {
      // sentado: o tronco desce e as pernas aparecem dobradas (mais curtas e um pouco para a frente), sem cortar o boneco
      const pe = M.ch * (1 - 2 / 124), hip = Math.round(pe - M.body * 0.3), legs = Math.round(pe) - hip, drop = 0.17, lado = dir === 'left' ? -0.07 : dir === 'right' ? 0.07 : 0;
      // de lado só aparece a perna da frente (a de trás some atrás do corpo); de frente e de costas, as duas
      const a0 = dir === 'left' ? 0 : dir === 'right' ? 0.42 : 0, a1 = dir === 'left' ? 0.58 : 1, lw = Math.round(M.cw * (a1 - a0)), lx = Math.round(M.cw * a0);
      c.drawImage(img, sx + lx, sy + hip, lw, legs, x - w / 2 + lx * k + lado, y - h + drop + hip * k - 0.01, lw * k, legs * k * 0.55);
      c.drawImage(img, sx, sy, M.cw, hip, x - w / 2, y - h + drop, w, hip * k);
    }
    else c.drawImage(img, sx, sy, M.cw, M.ch, x - w / 2, y - h + 0.03, w, h);
  };
}
const ready = fetch('bonecos.json').then((r) => r.json()).then((j) => new Promise((res) => {
  const i = new Image();
  i.onload = () => { M = j; j.ids.forEach((id, n) => { idx[id] = n; }); img = i; install(); res(true); };
  i.onerror = () => res(false); i.src = 'bonecos.webp';
})).catch(() => false);

const css = el('style');
css.textContent = '.prontos{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:8px}.prontos[hidden]{display:none}.prontos p{grid-column:1/-1;margin:0 0 2px;color:var(--mute);font-size:13px}'
  + '.pb{background:rgba(255,255,255,.06);border:2px solid transparent;border-radius:14px;padding:4px 2px 2px;cursor:pointer;transition:transform .15s,border-color .15s,background .2s}.pb:hover{transform:translateY(-2px);background:rgba(255,255,255,.1)}'
  + '#lobby .stage #avPrev{image-rendering:auto}'
  + '#canto{position:absolute;right:12px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px;z-index:9} #canto button{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#f3f1ea;background:rgba(22,25,36,.82);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 16px rgba(0,0,0,.3);transition:transform .12s,background .15s} #canto button:hover{background:rgba(50,56,85,.92);transform:translateY(-1px)} #canto button:active{transform:scale(.94)} #canto svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round} #bPulo{display:none!important} #joy.corre i{background:linear-gradient(160deg,#f7c661,#f2a23c)} #game:has(.pop:not([hidden])) #canto,#game:has(#mapa) #canto{opacity:0;pointer-events:none} @media (pointer:coarse){#canto #bPulo{display:grid!important;width:52px;height:52px;border-radius:50%;background:rgba(242,184,75,.92);color:#231a05;border-color:transparent}#canto{right:10px;top:auto;bottom:230px;transform:none}}'
  + '.pb.on{border-color:var(--acc);background:rgba(242,184,75,.16);box-shadow:0 0 0 3px rgba(242,184,75,.2)}.pb canvas{width:100%;height:auto;display:block}';
document.head.append(css);

// Na entrada: uma aba "Prontos" antes das abas de montar o boneco
S.on('lobby', () => setTimeout(async () => {
  install(); if (!(await ready)) return; install();
  const tabs = document.querySelector('#lobby .tabs'), opts = document.querySelector('#lobby .opts');
  if (!tabs || !opts || !S.look || tabs.querySelector('.tp')) return;
  const b = el('button', 'tp', 'Prontos'), g = el('div', 'grp prontos'); b.type = 'button'; b.style.order = -1;
  const show = () => { [...tabs.children].forEach((q) => q.classList.toggle('on', q === b)); [...opts.children].forEach((q) => { q.hidden = q !== g; }); };
  const mark = () => { const p = S.look().pre; [...g.querySelectorAll('.pb')].forEach((q) => q.classList.toggle('on', q.dataset.id === p)); };
  b.onclick = show;
  g.append(el('p', null, 'Escolha um boneco pronto, ou monte o seu nas outras abas.'));
  // na época de Natal os personagens natalinos aparecem primeiro
  const d = new Date(), natal = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  M.ids.map((id, n) => [id, n]).sort((a, b) => natal ? (b[0][0] === 'n') - (a[0][0] === 'n') : (a[0][0] === 'n') - (b[0][0] === 'n')).forEach(([id, n]) => {
    const t = el('button', 'pb'), cv = el('canvas'); t.type = 'button'; t.dataset.id = id; t.title = 'Usar este boneco'; cv.width = M.cw; cv.height = M.ch;
    cv.getContext('2d').drawImage(img, 0, n * M.ch, M.cw, M.ch, 0, 0, M.cw, M.ch);
    t.append(cv); t.onclick = () => { S.look(Object.assign({}, S.look(), { pre: id })); mark(); }; g.append(t);
  });
  // mexeu nas peças do boneco montável ou sorteou: sai do boneco pronto
  const off = (e) => { if (!g.contains(e.target) && S.look().pre != null) { delete S.look().pre; mark(); } };
  opts.addEventListener('click', (e) => { if (e.target.closest('.sw')) off(e); }, true);
  opts.addEventListener('input', off, true);
  const rnd = $('#rnd'); if (rnd) rnd.addEventListener('click', () => setTimeout(mark, 0));
  tabs.append(b); opts.append(g); mark(); show();
}, 40));
})();
