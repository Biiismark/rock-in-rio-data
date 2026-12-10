// Décima sétima rodada: celular.
// 1) O controle só corre quando o dedo sai do círculo (antes corria já na borda, e o boneco vivia acelerado).
// 2) Botões do canto cabem na tela: no toque o zoom é com dois dedos, então os botões de zoom somem; pular e soco
//    vão para perto do polegar direito, como num controle de jogo.
// 3) A barra de baixo rola de lado quando não cabe (o "Sair" ficava fora da tela em celular pequeno).
// 4) Os avisos vão para o alto da tela (não cobrem mais o controle), e cada painel ganha um X para fechar no toque.
const R = String.raw;
export const app = [
[R`joyRun = len > 52; j.classList.toggle('corre', joyRun);`,
 R`joyRun = len > 88; j.classList.toggle('corre', joyRun);`],
[R`empurre o controle até a borda para correr`,
 R`arraste o dedo para fora do controle para correr`],
[R`  const j = $('#joy'), knob = j.firstElementChild;`,
 R`  if (!document.getElementById('celCss')) {
    const cs = document.createElement('style'); cs.id = 'celCss';
    cs.textContent = '@media (pointer:coarse){'
      + '#bZin,#bZout{display:none!important}'
      + '#canto{gap:6px}#canto button{width:42px;height:42px}'
      + '#bPulo{position:fixed!important;right:16px;bottom:calc(178px + env(safe-area-inset-bottom));width:58px!important;height:58px!important;z-index:11}'
      + '#bSoco{position:fixed!important;right:84px;bottom:calc(182px + env(safe-area-inset-bottom));width:48px!important;height:48px!important;border-radius:50%!important;z-index:11}'
      + '#game:has(.pop:not([hidden])) #bPulo,#game:has(.pop:not([hidden])) #bSoco{opacity:0;pointer-events:none}'
      + '#bar{max-width:calc(100vw - 12px);overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x}'
      + '#bar::-webkit-scrollbar{display:none}#bar button{flex:none}'
      + '#toast{bottom:auto;top:calc(96px + env(safe-area-inset-top));left:calc(50% - 28px);max-width:calc(100vw - 80px)}'
      + '.pop>.popX{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#f3f1ea;font:700 20px/1 system-ui,sans-serif;display:grid;place-items:center;z-index:2}'
      + '}';
    document.head.append(cs);
    const poeX = (p) => { if (!p || p.querySelector(':scope>.popX')) return; const x = document.createElement('button'); x.type = 'button'; x.className = 'popX'; x.setAttribute('aria-label', 'Fechar'); x.textContent = '×'; x.onclick = (ev) => { ev.stopPropagation(); closePops(); }; p.append(x); };
    if (matchMedia('(pointer: coarse)').matches) {
      ['#chat', '#people', '#admin'].forEach((s) => poeX($(s)));
      new MutationObserver(() => ['#chat', '#people', '#admin'].forEach((s) => poeX($(s)))).observe($('#game'), { childList: true });
    }
  }
  const j = $('#joy'), knob = j.firstElementChild;`]
];
