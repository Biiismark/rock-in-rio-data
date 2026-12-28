// Trigésima quinta rodada: a página do jogo carrega o idioma antes de tudo (idioma.js). Sem mudança no app.js.
import { readFileSync, writeFileSync } from 'node:fs';
const T = '<script src="/idioma.js" data-app></script>', M = '<meta charset="utf-8">';
const h = readFileSync('index.html', 'utf8');
if (!h.includes(T)) { if (h.split(M).length !== 2) throw new Error('index.html: meta charset não encontrado'); writeFileSync('index.html', h.replace(M, () => M + '\n' + T)); }
export const app = [];
