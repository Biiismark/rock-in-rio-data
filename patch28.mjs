// Vigésima oitava rodada: viagem do prédio. O dono leva todo mundo para outro mapa (praia, restaurante, lan house)
// com um toque e depois traz de volta. A viagem fica guardada no servidor; aqui o jogo só passa a entender
// "mapa de agora" (o da viagem) separado do "mapa de casa" (o que o dono escolheu na engrenagem).
const R = String.raw;
export const app = [
// 1) a página recarrega no meio da viagem: esta capa entra antes de tudo, para ninguém ver a tela de entrada piscar
[R`const CFG = window.SALINHA_CONFIG || {};`,
 R`const CFG = window.SALINHA_CONFIG || {};
try {
  const v = JSON.parse(sessionStorage.getItem('salinha.viagem') || 'null');
  if (v && Date.now() - v.t < 45000 && v.p && v.p === new URLSearchParams(location.search).get('p') && !document.getElementById('viagemCapa')) {
    const c = document.createElement('div'); c.id = 'viagemCapa';
    c.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;color:#fff;font:800 clamp(22px,4.4vw,40px) Nunito,system-ui,sans-serif;background:' + (/^#[0-9a-f]{6}$/i.test(v.cor) ? v.cor : '#1c2030');
    const a = document.createElement('div'); a.textContent = String(v.txt || 'Viajando').slice(0, 60);
    const b = document.createElement('div'); b.textContent = String(v.sub || '').slice(0, 80); b.style.cssText = 'font-size:.42em;font-weight:700;opacity:.85';
    c.append(a, b); (document.body || document.documentElement).appendChild(c);
  }
} catch (e) {}`],
// 2) mapa de agora (j.mapa, o da viagem quando há uma) x mapa de casa (j.casa). No modo demonstração a viagem fica neste navegador.
[R`predio = { nome: j.nome, mapa: j.mapa };`,
 R`if (!online) { try { const vd = (store.get('viagemDemo', {}) || {})[bid]; if (vd && vd !== j.mapa && MAPS.some((m) => m.id === vd)) { j.casa = j.mapa; j.mapa = vd; j.viagem = vd; } } catch (e) {} }
  predio = { nome: j.nome, mapa: j.casa || j.mapa, viagem: j.viagem || null }; try { window.__salinhaSenha = senha || ''; } catch (e) {}`],
// 3) a engrenagem do dono mostra (e salva) o mapa de casa, não o da viagem
[R`if (['escritorio', 'estudio', 'cafe'].includes(m.id) && m.id !== map.id) return; const o = el('option', null, m.name); o.value = m.id; o.selected = m.id === map.id;`,
 R`if (['escritorio', 'estudio', 'cafe'].includes(m.id) && m.id !== (predio.mapa || map.id)) return; const o = el('option', null, m.name); o.value = m.id; o.selected = m.id === (predio.mapa || map.id);`],
// 4) o que o módulo viagem.js precisa enxergar
[R`Object.assign(API, { peers, MAPS, online, sys, send, closePops,`,
 R`Object.assign(API, { predio: () => predio, predioId: () => bid, peers, MAPS, online, sys, send, closePops,`],
// 5) quem ainda está com a versão antiga do jogo aberta não conhece a viagem: para esses vai junto o aviso antigo de recarregar.
//    Quem já está vendo a animação da viagem ignora esse aviso.
[R`else if (m.k === 'reload') { toast('O dono atualizou o prédio. Recarregando…');`,
 R`else if (m.k === 'reload') { if (window.SALINHA_PARTINDO) return; toast('O dono atualizou o prédio. Recarregando…');`],
[R`const closePops = () => ['#chat', '#people', '#admin', '#pcard', '#mapa', '#predios']`,
 R`const closePops = () => ['#chat', '#people', '#admin', '#pcard', '#mapa', '#predios', '#viagemPop']`],
];
