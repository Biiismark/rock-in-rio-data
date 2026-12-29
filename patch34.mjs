// Trigésima quarta rodada: a lista de pessoas passa a ser desenhada pelo gente.js (busca, estado, ir e chamar).
const R = String.raw;
export const app = [
[R`  const list = $('#plist'); list.innerHTML = '';`, R`  if (API.listaPessoas) { $('#nPpl').textContent = peers.size + 1; if (!$('#people').hidden) API.listaPessoas(); return; }
  const list = $('#plist'); list.innerHTML = '';`],
[R`$('#bPpl').onclick = () => { refreshPeople(); pop('#people'); };`, R`$('#bPpl').onclick = () => { refreshPeople(); pop('#people'); if (API.listaPessoas && !$('#people').hidden) API.listaPessoas(); };`],
[R`API.punch = socar;`, R`API.punch = socar; API.abreCartao = (p) => emit('person', p);`],
];
