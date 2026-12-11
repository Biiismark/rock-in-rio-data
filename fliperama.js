// Fliperama da sala de jogos: 8 jogos clássicos e o Freedoom (licença BSD, num motor GPL) para jogar sozinho, com o recorde do prédio em cada máquina.
// Os jogos são páginas à parte (fliper-*.html) e rodam dentro de um quadro; quando a partida acaba,
// o jogo avisa os pontos e, se bater o recorde da máquina, o recorde vale para todo mundo do prédio.
// Créditos e licenças de cada jogo ficam no começo de cada página e em licencas-arte.txt.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || J.TIPOS.arcade) return;
const { el } = S, { TIPOS, publica, bt } = J;
const eu = () => S.me();
const JOGOS = [
  { id: 'cafe', nome: 'Caça-café', sub: 'Pegue os grãos e fuja dos despertadores', cor: '#f2b84b', ic: '☕' },
  { id: 'empilha', nome: 'Empilha', sub: 'Encaixe os blocos e complete as linhas', cor: '#7067cf', ic: '▦' },
  { id: 'aviao', nome: 'Aviãozinho', sub: 'Voe entre as pilhas de caixas', cor: '#8fd8ec', ic: '✈' },
  { id: '2048', nome: '2048', sub: 'Junte os números até chegar no 2048', cor: '#edc22e', ic: '2048' },
  { id: 'tijolos', nome: 'Quebra-tijolos', sub: 'Rebata a bolinha e quebre todos os tijolos', cor: '#ef5b5b', ic: '▤' },
  { id: 'meteoros', nome: 'Meteoros', sub: 'Pilote a nave e destrua os meteoros', cor: '#8fd8ec', ic: '✦' },
  { id: 'cobrinha', nome: 'Cobrinha', sub: 'Coma as frutas sem bater na parede', cor: '#4fae93', ic: '〰' },
  { id: 'pingue', nome: 'Pingue', sub: 'Tênis de mesa contra o computador', cor: '#f3f1ea', ic: '▮·' },
  { id: 'freedoom', nome: 'Freedoom', sub: 'Tiro clássico em primeira pessoa, estilo anos 90. Na primeira vez baixa uns 12 MB.', cor: '#c8432b', ic: 'FD', semRecorde: true }
];
const css = el('style');
css.textContent = `
.fp-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.fp-jogo{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#f3f1ea;text-align:left;cursor:pointer;transition:transform .15s,background .2s}
.fp-jogo:hover{transform:translateY(-2px);background:rgba(255,255,255,.1)}
.fp-jogo i{flex:none;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif;font-style:normal;color:#14161f}
.fp-jogo b{display:block;font:900 15px Nunito,system-ui,sans-serif}.fp-jogo span{display:block;font-size:12.5px;color:#9aa0b8;font-weight:700;line-height:1.3}
.fp-jogo em{display:block;margin-top:3px;font-style:normal;font-size:12px;color:#f2b84b;font-weight:800}
.fp-tela{display:flex;flex-direction:column;gap:8px}
.fp-tela iframe{width:100%;height:min(640px,calc(100dvh - 210px));border:0;border-radius:14px;background:#0f1119}
.fp-topo{display:flex;align-items:center;gap:8px}.fp-topo b{flex:1;font:900 15px Nunito,system-ui,sans-serif;color:#f3f1ea}.fp-topo span{font-size:12.5px;color:#f2b84b;font-weight:800}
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
  nome: 'Fliperama', icone: '🕹', acao: 'Jogar fliperama', sub: 'Escolha um jogo. O recorde vale para o prédio todo.', largura: 720,
  novo: () => ({ r: {} }),
  monta(corpo, m) {
    const lista = el('div', 'fp-lista'), tela = el('div', 'fp-tela'); let jogando = null, quadro = null, rotRec = null;
    function escuta(e) {
      const d = e.data; if (!jogando || !quadro || e.source !== quadro.contentWindow || !d || d.fliper !== jogando.id) return;
      const p = Math.max(0, Math.min(1e9, d.pontos | 0)); if (!d.fim || !p) return;
      const r = melhor(m, jogando.id); if (r && r.p >= p) return;
      const novo = { n: (eu() && eu().name) || 'Alguém', p };
      // as duas máquinas da sala dividem o mesmo placar
      maquinas(m).forEach((q) => { const r2 = recorde(q, jogando.id); if (r2 && r2.p >= p) return; q.st = Object.assign({}, q.st, { r: Object.assign({}, q.st.r, { [jogando.id]: novo }) }); publica(q); }); S.toast('🏆 Novo recorde do prédio no ' + jogando.nome + ': ' + p.toLocaleString('pt-BR') + ' pontos!', 5000); pinta();
    }
    addEventListener('message', escuta);
    function abre(j) {
      jogando = j; lista.hidden = true; tela.hidden = false; tela.textContent = '';
      const topo = el('div', 'fp-topo'); rotRec = el('span');
      topo.append(bt('← Jogos', '', () => fechaJogo()), el('b', null, j.nome), rotRec);
      quadro = document.createElement('iframe'); quadro.title = j.nome; quadro.src = 'fliper-' + j.id + '.html';
      quadro.setAttribute('allow', 'fullscreen; autoplay; gamepad'); quadro.onload = () => { try { quadro.focus(); } catch (e) {} };
      tela.append(topo, quadro, el('p', 'fp-nota', 'Clique no jogo antes de usar o teclado. No celular, use os botões e o dedo dentro do jogo.'));
      pinta();
    }
    function fechaJogo() { jogando = null; if (quadro) quadro.remove(); quadro = null; tela.hidden = true; lista.hidden = false; pinta(); }
    function pinta() {
      lista.textContent = '';
      JOGOS.forEach((j) => {
        const b = el('button', 'fp-jogo'), ic = el('i', null, j.ic), t = el('div'), r = melhor(m, j.id); b.type = 'button'; ic.style.background = j.cor;
        t.append(el('b', null, j.nome), el('span', null, j.sub)); if (r) t.append(el('em', null, '🏆 ' + r.p.toLocaleString('pt-BR') + ' · ' + r.n));
        b.append(ic, t); b.onclick = () => abre(j); lista.append(b);
      });
      if (jogando && rotRec && jogando.semRecorde) rotRec.textContent = '';
      else if (jogando && rotRec) { const r = melhor(m, jogando.id); rotRec.textContent = r ? 'Recorde do prédio: ' + r.p.toLocaleString('pt-BR') + ' (' + r.n + ')' : 'Ainda sem recorde: seja o primeiro!'; }
    }
    tela.hidden = true; corpo.append(lista, tela); pinta();
    return { pinta, fecha() { removeEventListener('message', escuta); if (quadro) quadro.remove(); } };
  }
};
// na lan house, cada PC gamer abre os mesmos jogos (e divide o recorde com os fliperamas)
TIPOS.pcg_F = Object.assign({}, TIPOS.arcade, { nome: 'PC gamer', icone: '🖥', acao: 'Jogar no PC', raio: 1.3 });
})();
