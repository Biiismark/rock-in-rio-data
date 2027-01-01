// Quadragésima rodada: segurança. O prédio só abre com conta e as senhas erradas têm limite; criar prédio também leva a conta.
const R = String.raw;
export const app = [
[R`criar: (nome, mapa, senha) => rpc('salinha_criar',`, R`criar: (nome, mapa, senha) => rpcConta('salinha_criar',`],
[R`  if (!j || !j.ok) return fail(j && j.erro === 'senha' ? 'Senha incorreta.'`, R`  if (j && j.erro === 'conta') { fail('Sua sessão terminou. Entre na sua conta de novo para abrir o prédio.'); setTimeout(() => { location.href = '/conta?voltar=' + encodeURIComponent(location.pathname + location.search); }, 1800); return; }
  if (!j || !j.ok) return fail(j && j.erro === 'calma' ? 'Muitas senhas erradas. Espere 15 minutos e tente de novo.' : j && j.erro === 'senha' ? 'Senha incorreta.'`],
];
