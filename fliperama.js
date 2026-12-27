// Fliperama da sala de jogos: 8 jogos feitos para a Salinha (mesma base: fliper-kit.js) e o Freedoom (licença BSD, num motor GPL) para jogar sozinho, com o recorde do prédio em cada máquina.
// Os jogos são páginas à parte (fliper-*.html) e rodam dentro de um quadro; quando a partida acaba,
// o jogo avisa os pontos e, se bater o recorde da máquina, o recorde vale para todo mundo do prédio.
// Créditos e licenças de cada jogo ficam no começo de cada página e em licencas-arte.txt.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || J.TIPOS.arcade) return;
const { el } = S, { TIPOS, publica, bt } = J;
const eu = () => S.me();
const JOGOS = [
  { id: 'cafe', nome: 'Caça-café', sub: 'Pegue os grãos e fuja dos despertadores', cor: '#ffb52e', som: '#c96f0c', esc: '#6b2f3f' },
  { id: 'empilha', nome: 'Empilha', sub: 'Encaixe as caixas e complete as prateleiras', cor: '#5b9bff', som: '#2456a8', esc: '#1c2f52' },
  { id: 'aviao', nome: 'Aviãozinho', sub: 'Papel voando entre pilhas de caixas', cor: '#8cd0ff', som: '#2f7fd6', esc: '#23507f' },
  { id: '2048', nome: '2048', sub: 'Junte os números iguais', cor: '#ff6f88', som: '#a8163a', esc: '#3b2a78' },
  { id: 'tijolos', nome: 'Quebra-tijolos', sub: 'Limpe o mural de bilhetes com a bolinha', cor: '#ffd93b', som: '#c07f12', esc: '#6e3c1c' },
  { id: 'meteoros', nome: 'Meteoros', sub: 'Pilote a nave e parta as pedras', cor: '#c39bf2', som: '#6a35a3', esc: '#22185a' },
  { id: 'cobrinha', nome: 'Cobrinha', sub: 'Coma as frutas do jardim', cor: '#a5e86a', som: '#3f9a35', esc: '#24562a' },
  { id: 'pingue', nome: 'Pingue', sub: 'Tênis de mesa, do estagiário ao CEO', cor: '#ff8a5c', som: '#a8302a', esc: '#4c1f22' },
  { id: 'freedoom', nome: 'Freedoom', sub: 'Tiro clássico dos anos 90. Na primeira vez baixa uns 12 MB.', cor: '#e0452f', som: '#7a1a16', esc: '#2a0d10', semRecorde: true }
];
const css = el('style');
css.textContent = `
.fp-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:16px 14px;padding:4px 2px 6px}
.fp-jogo{position:relative;display:flex;flex-direction:column;padding:0 9px;border-radius:14px 14px 8px 8px;background:var(--e);color:#fff;text-align:left;cursor:pointer;box-shadow:inset 5px 0 0 var(--c),inset -5px 0 0 var(--s),0 6px 0 #0c0e16;transition:transform .16s steps(4)}
.fp-jogo>b{margin:0 -9px;padding:7px 10px 8px;border-radius:14px 14px 0 0;background:var(--c);color:#1a1423;text-align:center;font:900 17px/1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;box-shadow:inset 0 -4px 0 var(--s)}
.fp-jogo i{display:block;margin:9px 0 0;aspect-ratio:80/50;border:4px solid #1a1423;border-radius:8px;background:url(fliper-cenas.png) no-repeat;background-size:800% 900%;image-rendering:pixelated;animation:fpAnda 1s steps(8,jump-none) infinite}
@keyframes fpAnda{from{background-position-x:0}to{background-position-x:100%}}
.fp-jogo .pn{display:flex;align-items:center;gap:7px;margin:8px 0 0;padding:7px 8px;border-radius:6px;background:var(--s)}.fp-jogo .pn u{flex:none;width:11px;height:11px;border-radius:50%;background:#1a1423;box-shadow:0 -5px 0 -1px var(--c)}.fp-jogo .pn s{flex:none;width:9px;height:9px;border-radius:50%;background:#ffd93b}.fp-jogo .pn s+s{background:#fff}
.fp-jogo .pn em{flex:1;min-width:0;text-align:right;font:900 12px/1.1 Nunito,system-ui,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fp-jogo span{padding:8px 2px 12px;font:700 12.5px/1.3 Nunito,system-ui,sans-serif;color:#fff}
.fp-jogo:hover,.fp-jogo:focus-visible{transform:translateY(-4px);outline:3px solid #fff;outline-offset:2px}.fp-jogo:hover i,.fp-jogo:focus-visible i{animation-duration:.6s}.fp-jogo:active{transform:translateY(3px)}
@media (max-width:520px){.fp-lista{grid-template-columns:1fr 1fr;gap:14px 10px}.fp-jogo>b{font-size:14.5px}.fp-jogo span{font-size:12px}.fp-jogo .pn em{font-size:11px}}
@media (prefers-reduced-motion:reduce){.fp-jogo i{animation:none}}
.fp-tela{display:flex;flex-direction:column;gap:8px}
.fp-tela iframe{width:100%;height:min(740px,calc(100dvh - 178px));border:0;border-radius:14px;background:#0f1119}
.fp-topo{display:flex;align-items:center;gap:8px}.fp-topo b{flex:1;font:900 15px Nunito,system-ui,sans-serif;color:#f3f1ea}.fp-topo span{font-size:12.5px;color:#f2b84b;font-weight:800;text-align:right}.fp-topo .jg-bt{flex:none;white-space:nowrap}
@media (max-width:520px){.jg:has(.fp-tela:not([hidden]))>header{padding:10px 14px 8px}.jg:has(.fp-tela:not([hidden]))>header small{display:none}.jg:has(.fp-tela:not([hidden])) .jg-corpo{padding:0 10px 10px}.fp-tela iframe{height:calc(100dvh - 158px)}.fp-topo b{white-space:nowrap}.fp-topo .jg-bt{padding:9px 12px}}
.fp-nota{margin:0;color:#8b91a8;font-size:12px;font-weight:700}
`;
document.head.append(css);

const recorde = (m, id) => (m.st.r && m.st.r[id]) || null;
function maquinas(m) {
  const mp = S.map(), ids = mp && mp.cena ? mp.cena.extra.filter((o) => o.k === 'arcade' || o.k === 'pcg_F').map((o) => o.k + '@' + o.x + ',' + o.y) : [];
  const l = ids.map((id) => J.mesa(id)).filter(Boolean); if (!l.includes(m)) l.push(m); return l;
}
// o melhor de cada jogo entre as máquinas do prédio
function melhor(m, id) { let b = null; maquinas(m).forEach((q) => { const r = recorde(q, id); if (r && (!b || r.p > b.p)) b = r; }); return b; }
TIPOS.arcade = {
  nome: 'Fliperama', icone: '🕹', acao: 'Jogar fliperama', sub: 'Escolha um jogo. O recorde vale para o prédio todo.', largura: 780, pix: 3,
  novo: () => ({ r: {} }),
  monta(corpo, m) {
    const lista = el('div', 'fp-lista'), tela = el('div', 'fp-tela'); let jogando = null, quadro = null, rotRec = null;
    function escuta(e) {
      const d = e.data; if (!jogando || !quadro || e.source !== quadro.contentWindow || !d || d.fliper !== jogando.id) return;
      if (d.pronto) { contaRecorde(); return; } const p = Math.max(0, Math.min(1e9, d.pontos | 0)); if (!d.fim || !p) return;
      const r = melhor(m, jogando.id); if (r && r.p >= p) return;
      const novo = { n: (eu() && eu().name) || 'Alguém', p };
      // as duas máquinas da sala dividem o mesmo placar
      maquinas(m).forEach((q) => { const r2 = recorde(q, jogando.id); if (r2 && r2.p >= p) return; q.st = Object.assign({}, q.st, { r: Object.assign({}, q.st.r, { [jogando.id]: novo }) }); publica(q); }); S.toast('🏆 Novo recorde do prédio no ' + jogando.nome + ': ' + p.toLocaleString('pt-BR') + ' pontos!', 5000); pinta();
    }
    function contaRecorde() { const r = jogando && melhor(m, jogando.id); if (r && quadro && quadro.contentWindow) try { quadro.contentWindow.postMessage({ salinhaRecorde: { p: r.p, n: r.n } }, location.origin); } catch (e) {} }
    addEventListener('message', escuta);
    function abre(j) {
      jogando = j; lista.hidden = true; tela.hidden = false; tela.textContent = '';
      const topo = el('div', 'fp-topo'); rotRec = el('span');
      topo.append(bt('← Jogos', '', () => fechaJogo()), el('b', null, j.nome), rotRec);
      quadro = document.createElement('iframe'); quadro.title = j.nome; quadro.src = 'fliper-' + j.id + '.html';
      quadro.setAttribute('allow', 'fullscreen; autoplay; gamepad'); quadro.onload = () => { try { quadro.focus(); } catch (e) {} };
      tela.append(topo, quadro); if (j.semRecorde) tela.append(el('p', 'fp-nota', 'Clique no jogo antes de usar o teclado. No celular, use os botões e o dedo dentro do jogo.'));
      pinta();
    }
    function fechaJogo() { jogando = null; if (quadro) quadro.remove(); quadro = null; tela.hidden = true; lista.hidden = false; pinta(); }
    function pinta() {
      lista.textContent = '';
      JOGOS.forEach((j, i) => {
        const b = el('button', 'fp-jogo'), tela = el('i'), pn = el('div', 'pn'), r = melhor(m, j.id); b.type = 'button'; b.style.cssText = '--c:' + j.cor + ';--s:' + j.som + ';--e:' + j.esc;
        tela.style.backgroundPositionY = i * 12.5 + '%'; tela.style.animationDelay = (-i * 0.13).toFixed(2) + 's'; pn.append(el('u'), el('s'), el('s'), el('em', null, j.semRecorde ? 'Sem placar' : r ? r.p.toLocaleString('pt-BR') + ' · ' + r.n : 'Bata o 1º recorde'));
        b.append(el('b', null, j.nome), tela, pn, el('span', null, j.sub)); b.onclick = () => abre(j); lista.append(b);
      });
      if (jogando && rotRec && jogando.semRecorde) rotRec.textContent = '';
      else if (jogando && rotRec) { const r = melhor(m, jogando.id); contaRecorde(); rotRec.textContent = r ? 'Recorde do prédio: ' + r.p.toLocaleString('pt-BR') + ' (' + r.n + ')' : 'Sem recorde ainda'; }
    }
    tela.hidden = true; corpo.append(lista, tela); pinta();
    return { pinta, fecha() { removeEventListener('message', escuta); if (quadro) quadro.remove(); } };
  }
};
// na lan house, cada PC gamer abre os mesmos jogos (e divide o recorde com os fliperamas)
TIPOS.pcg_F = Object.assign({}, TIPOS.arcade, { nome: 'PC gamer', icone: '🖥', acao: 'Jogar no PC', raio: 1.3, pix: 4 });
})();
