// Vigésima rodada: na escolha do mapa ficam só Sede, Praia, Restaurante e Lan house.
// Escritório, Estúdio e Café continuam funcionando para os prédios que já usam (só não aparecem para escolher).
const R = String.raw;
export const app = [
[R`    b.onclick = () => { mapId = m.id; syncSw(); };
    $('#offices').append(b);`,
 R`    b.onclick = () => { mapId = m.id; syncSw(); };
    if (!['escritorio', 'estudio', 'cafe'].includes(m.id)) $('#offices').append(b);`],
[R`  MAPS.forEach((m) => { const o = el('option', null, m.name);`,
 R`  MAPS.forEach((m) => { if (['escritorio', 'estudio', 'cafe'].includes(m.id) && m.id !== map.id) return; const o = el('option', null, m.name);`]
];
