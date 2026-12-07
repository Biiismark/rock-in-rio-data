// Décima quinta rodada: modo foco. Quem está em foco só conversa por voz com quem ele deixou entrar
// (quem chega perto "bate na porta"). A regra fica em equipe.js; aqui o app só pergunta antes de ligar a voz.
const R = String.raw;
export const app = [
[R`function shouldLink(p, linked) {`,
 R`function shouldLink(p, linked) {
  if (API.podeFalar && !API.podeFalar(p)) return false;`]
];
