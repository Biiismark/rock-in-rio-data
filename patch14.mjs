// Décima quarta rodada: a entrada no prédio manda o passe da portaria guardado neste navegador, e o servidor
// passa a conferir de verdade a portaria e o prédio pausado. Se o servidor disser que falta o passe, o app
// esquece o passe velho e recarrega, para a pessoa cair na fila da portaria de novo.
const R = String.raw;
export const app = [
[R`entrar: (id, senha, token) => rpc('salinha_entrar', { p_id: id, p_senha: senha || null, p_token: token || null }),`,
 R`entrar: (id, senha, token) => rpc('salinha_entrar', { p_id: id, p_senha: senha || null, p_token: token || null, p_passe: ((store.get('passes', {}) || {})[id]) || null }),`],
[R`  if (!j || !j.ok) return fail(j && j.erro === 'senha' ? 'Senha incorreta.' : 'Prédio não encontrado.');`,
 R`  if (j && j.erro === 'portaria') { try { const ps = store.get('passes', {}) || {}; delete ps[bid]; store.set('passes', ps); } catch (e) {} location.reload(); return; }
  if (!j || !j.ok) return fail(j && j.erro === 'senha' ? 'Senha incorreta.' : j && j.erro === 'pausado' ? 'Este prédio está pausado no momento. O dono do prédio já foi avisado de como continuar.' : 'Prédio não encontrado.');`]
];
