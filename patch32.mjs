// Trigésima segunda rodada: na porta do prédio, quem tem conta entra identificado.
// Antes, a leitura do prédio e a entrada iam sem dizer quem era a pessoa: o servidor não reconhecia o ADM
// (que pode entrar em qualquer prédio) nem barrava, já na porta, uma conta banida.
const R = String.raw;
export const app = [
[R`const api = online ? {`,
 R`// chave da conta desta pessoa: a guardada no navegador, se ainda vale; senão, a renovada pelo menu da conta (espera no máximo 2 s)
async function jwtConta() {
  let s = null; try { s = JSON.parse(localStorage.getItem('salinha-conta') || 'null'); } catch (e) {}
  if (!s || !s.access_token) return null;
  if (s.expires_at && s.expires_at * 1000 > Date.now() + 30000) return s.access_token;
  for (let i = 0; i < 20 && !window.SALINHA_CONTA; i++) await new Promise((r) => setTimeout(r, 100));
  try { return window.SALINHA_CONTA ? await Promise.race([window.SALINHA_CONTA.token(), new Promise((r) => setTimeout(() => r(null), 2000))]) : null; } catch (e) { return null; }
}
const rpcConta = async (fn, args) => {
  const t = await jwtConta(); if (!t) return rpc(fn, args);
  const { data, error } = await sb.rpc(fn, args).setHeader('Authorization', 'Bearer ' + t);
  return error ? rpc(fn, args) : data;                     // chave recusada: segue como antes, sem identificar
};
if (sb) window.SALINHA_RPC_CONTA = rpcConta;             // a portaria lê o prédio do mesmo jeito
const api = online ? {`],
[R`rpc('salinha_info', { p_id: id }),`, R`rpcConta('salinha_info', { p_id: id }),`],
[R`entrar: (id, senha, token) => rpc('salinha_entrar',`, R`entrar: (id, senha, token) => rpcConta('salinha_entrar',`],
[R`j.erro === 'senha' ? 'Senha incorreta.' : `, R`j.erro === 'senha' ? 'Senha incorreta.' : j && j.erro === 'banido' ? 'A equipe da Salinha tirou o seu acesso a este prédio.' : j && j.erro === 'trancado' ? 'Este prédio foi fechado pela equipe da Salinha por enquanto.' : `],
];
