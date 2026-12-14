// Vigésima sétima rodada: trocar de prédio sem sair para a tela inicial. Toda conta que entra em mais de um prédio
// (criado ou por convite) vê um botão "Trocar" na barra, que lista os prédios já visitados neste aparelho e troca com um toque.
const R = String.raw;
export const app = [
// 1) lembrar de todo prédio em que a conta entra (antes só os criados entravam na lista "meus")
[R`  dono = !!j.dono; predio = { nome: j.nome, mapa: j.mapa }; document.title = j.nome + ' · Salinha';`,
 R`  dono = !!j.dono; predio = { nome: j.nome, mapa: j.mapa }; document.title = j.nome + ' · Salinha';
  try { const l = (store.get('meus', []) || []).filter((m) => m && m.id && m.id !== bid); l.push({ id: bid, nome: j.nome }); store.set('meus', l.slice(-12)); } catch (e) {}`],
// 2) o botão "Trocar" e a lista, no fim do bindUI
[R`  $('#bLink').onclick = async () => {`,
 R`  // trocar de prédio (igual trocar de sala): só aparece para quem já entrou em mais de um prédio neste aparelho
  (() => {
    const unicos = () => { const l = store.get('meus', []) || [], v = [], vis = {}; for (let i = l.length - 1; i >= 0; i--) { const m = l[i]; if (!m || !m.id || vis[m.id]) continue; vis[m.id] = 1; v.unshift(m); } return v; };
    if (unicos().length < 2) return;
    if (!document.getElementById('cssTroca')) { const st = el('style'); st.id = 'cssTroca'; st.textContent = '#predios{max-width:320px}#predios .salas{display:flex;flex-direction:column;gap:7px;max-height:50vh;overflow:auto;padding:2px}#predios .salas button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:10px 12px;border-radius:13px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.06);color:#f3f1ea;font:inherit;cursor:pointer;transition:background .15s}#predios .salas button:hover:not(:disabled){background:rgba(242,184,75,.16);border-color:#f2b84b}#predios .salas button.on{border-color:#f2b84b;background:rgba(242,184,75,.12)}#predios .salas button:disabled{cursor:default}#predios .salas strong{font:800 14px Nunito,system-ui,sans-serif}#predios .salas span{font-size:11.5px;color:#9aa0b8}'; document.head.append(st); }
    const bt = el('button'); bt.id = 'bTroca'; bt.title = 'Trocar de prédio'; bt.setAttribute('aria-label', 'Trocar de prédio');
    bt.innerHTML = "<svg viewBox='0 0 24 24'><path d='M4 20V9l6-4 6 4v11M4 20h12M9 20v-4h2v4M19 20V4l-3 2M14 9.5h.01M14 13h.01'/><path d='M14 20h6M20 20l-2-2M20 20l-2 2'/></svg>";
    bt.append(el('small', null, 'Trocar'));
    const pp = el('div', 'pop'); pp.id = 'predios'; pp.hidden = true; pp.append(el('h3', null, 'Seus prédios'));
    const lst = el('div', 'salas'); pp.append(lst); $('#game').append(pp);
    const encha = () => { lst.innerHTML = ''; unicos().forEach((m) => { const a = el('button', m.id === bid ? 'on' : null); a.type = 'button'; a.append(el('strong', null, m.nome), el('span', null, m.id === bid ? 'você está aqui' : 'tocar para entrar')); if (m.id === bid) a.disabled = true; else a.onclick = () => { closePops(); location.href = location.pathname + '?p=' + m.id; }; lst.append(a); }); };
    bt.onclick = () => { encha(); pop('#predios'); };
    $('#bar').insertBefore(bt, $('#bLink'));
  })();
  $('#bLink').onclick = async () => {`],
// 3) fechar o popup junto com os outros
[R`const closePops = () => ['#chat', '#people', '#admin', '#pcard', '#mapa'].forEach`,
 R`const closePops = () => ['#chat', '#people', '#admin', '#pcard', '#mapa', '#predios'].forEach`],
];
