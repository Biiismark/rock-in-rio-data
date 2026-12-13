// Vigésima quinta rodada: o nome que as pessoas veem para cada sala (placa, lista, avisos) passa pelo mesmo
// rótulo (window.SALINHA_NOME_SALA). O nome interno da sala continua o mesmo.
const R = String.raw;
export const app = [
[R`const go = el('button', null, 'Ir para ' + z.name);`,
 R`const go = el('button', null, 'Ir para ' + (window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(z.name) : z.name));`],
[R`if (z) row.append(el('small', null, z.name));`,
 R`if (z) row.append(el('small', null, window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(z.name) : z.name));`],
[R`const o = el('option', null, n || 'Sem sala específica'); o.value = n;`,
 R`const o = el('option', null, n ? (window.SALINHA_NOME_SALA ? window.SALINHA_NOME_SALA(n) : n) : 'Sem sala específica'); o.value = n;`],
];
