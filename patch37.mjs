// Trigésima sétima rodada: bolinha de status maior (sem texto em cima da cabeça), nome da sala fora das câmeras e minimapa com três tamanhos.
const R = String.raw;
export const app = [
[R`ze.append('Área privada · ', el('b', null, z.name)); } ze.hidden = false; }
  else ze.hidden = true;`, R`ze.append('Área privada · ', el('b', null, z.name)); } } else delete ze.dataset.z;
  ze.hidden = true;      // o nome da sala já está na placa da porta e no mapa; aqui ele ficava em cima das câmeras`],
[R`if (bd && !placou) { c.fillStyle = bd; c.beginPath(); c.arc(sx - c.measureText(lb).width / 2 - 12 * dpr, sy - 8.5 * dpr, 4 * dpr, 0, 7); c.fill(); }`,
 R`if (bd && !placou) { c.fillStyle = bd; c.strokeStyle = '#10131f'; c.lineWidth = 2.4 * dpr; c.beginPath(); c.arc(sx - c.measureText(lb).width / 2 - 15 * dpr, sy - 8.5 * dpr, 7 * dpr, 0, 7); c.fill(); c.stroke(); }`],
[R`const small = innerWidth < 760, w = (small ? 112 : 180) * dpr, h = w * map.h / map.w;`, R`const small = innerWidth < 760, w = (API.miniLarg ? API.miniLarg(small, map) : small ? 112 : 180) * dpr, h = w * map.h / map.w;`],
[R`mm = { x: cw - w - 12 * dpr, y: small ? chh - h - 84 * dpr : 12 * dpr, w, h };`, R`mm = { x: cw - w - 12 * dpr, y: small ? chh - h - 84 * dpr : 12 * dpr, w, h }; if (API.miniPos) API.miniPos(mm, dpr, small);`],
[R`c.drawImage(map.thumb, mm.x, mm.y, w, h);`, R`c.drawImage((API.miniImg && API.miniImg(map, w)) || map.thumb, mm.x, mm.y, w, h);`],
[R`{ tx = Math.floor((px - mm.x) / mm.w * map.w);`, R`{ if (API.miniToque && API.miniToque()) return; tx = Math.floor((px - mm.x) / mm.w * map.w);`],
];
