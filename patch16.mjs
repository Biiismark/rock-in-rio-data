// Décima sexta rodada: a entrada não recarrega a página sem parar. Se o servidor pedir a portaria (chave de dono
// velha, ou o clique chegou antes da portaria carregar), recarrega uma vez só; na segunda, explica e deixa tentar de novo.
const R = String.raw;
export const app = [
[R`if (j && j.erro === 'portaria') { try { const ps = store.get('passes', {}) || {}; delete ps[bid]; store.set('passes', ps); } catch (e) {} location.reload(); return; }`,
 R`if (j && j.erro === 'portaria') {
    try { const ps = store.get('passes', {}) || {}; delete ps[bid]; store.set('passes', ps); } catch (e) {}
    let vezes = 0; try { vezes = +sessionStorage.getItem('salinha.recarga') || 0; sessionStorage.setItem('salinha.recarga', String(vezes + 1)); } catch (e) {}
    if (vezes < 1) { location.reload(); return; }
    try { sessionStorage.removeItem('salinha.recarga'); } catch (e) {}
    return fail('Este prédio tem portaria: o dono precisa liberar a sua entrada. Toque em Entrar de novo para pedir.');
  }`]
];
