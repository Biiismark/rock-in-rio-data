// Décima oitava rodada: mapas novos (Praia, Restaurante e Lan house).
// 1) Um mapa do config.js pode trazer as próprias cores (theme como objeto) em vez de um dos três temas prontos.
// 2) E pode ter lotação própria (max): a Praia recebe até 5 pessoas (quem passar disso volta para a entrada, em planos.js).
const R = String.raw;
export const app = [
[R`try { MAPS.unshift(makeMap(d.id, d.name, d.desc, d.w, d.h, TH[d.theme] || TH.office, d.build)); }`,
 R`try { MAPS.unshift(Object.assign(makeMap(d.id, d.name, d.desc, d.w, d.h, (d.theme && typeof d.theme === 'object' ? d.theme : TH[d.theme]) || TH.office, d.build), { max: d.max || 0 })); }`]
];
