// Tabuleiro de xadrez em 3D da Salinha (three.js, MIT). Peças torneadas aqui mesmo (modelos próprios, sem arquivos de fora),
// madeira e marfim desenhados no navegador, luz com sombra e os lances animados. Quem chama passa o estado a cada mudança
// e recebe de volta o clique na casa: as regras continuam no jogos.js.
import * as THREE from './xadrez-three.js';
import { RoomEnvironment } from './xadrez-sala3d.js';

const FILES = 'abcdefgh', ESC = 1.2;
const sqPos = (sq) => [FILES.indexOf(sq[0]) - 3.5, 4.5 - Number(sq[1])];      // x, z do centro da casa
const posSq = (x, z) => { const f = Math.floor(x + 4), r = 8 - Math.floor(z + 4); return f >= 0 && f < 8 && r >= 1 && r <= 8 ? FILES[f] + r : null; };

// ---------- perfis das peças (raio, altura), girados no torno ----------
const arco = (cy, r, a0, a1, n, cx = 0) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; };
const BASE = [[0, 0], [0.37, 0], [0.38, 0.02], [0.375, 0.045], [0.355, 0.065], [0.34, 0.075], [0.335, 0.095], [0.31, 0.118], [0.27, 0.135]];
const PERFIL = {
  p: [...BASE, [0.225, 0.155], [0.17, 0.2], [0.135, 0.28], [0.115, 0.37], [0.105, 0.42], [0.175, 0.435], [0.185, 0.455], [0.175, 0.475], [0.115, 0.49], [0.095, 0.505], ...arco(0.6, 0.125, -1.0, Math.PI / 2, 12)],
  r: [...BASE, [0.24, 0.155], [0.205, 0.195], [0.19, 0.3], [0.18, 0.5], [0.185, 0.6], [0.215, 0.625], [0.235, 0.645], [0.235, 0.66], [0.215, 0.672], [0.21, 0.72], [0.17, 0.72], [0.165, 0.69], [0, 0.69]],
  b: [...BASE, [0.225, 0.155], [0.165, 0.21], [0.13, 0.33], [0.11, 0.48], [0.105, 0.56], [0.185, 0.575], [0.19, 0.6], [0.175, 0.618], [0.105, 0.63], [0.095, 0.645], [0.12, 0.67], [0.15, 0.72], [0.155, 0.77], [0.14, 0.83], [0.11, 0.88], [0.07, 0.92], [0.035, 0.94], [0.025, 0.955], ...arco(0.99, 0.04, -1.2, Math.PI / 2, 8)],
  q: [...BASE, [0.245, 0.155], [0.18, 0.22], [0.145, 0.36], [0.12, 0.55], [0.11, 0.7], [0.2, 0.72], [0.21, 0.745], [0.19, 0.765], [0.115, 0.78], [0.12, 0.8], [0.15, 0.86], [0.19, 0.95], [0.205, 0.99], [0.175, 1.0], [0.12, 0.975], [0.075, 0.995], [0.055, 1.02], ...arco(1.075, 0.06, -1.1, Math.PI / 2, 8)],
  k: [...BASE, [0.25, 0.155], [0.185, 0.22], [0.15, 0.38], [0.125, 0.6], [0.115, 0.76], [0.21, 0.785], [0.22, 0.81], [0.2, 0.83], [0.125, 0.845], [0.13, 0.87], [0.165, 0.94], [0.19, 1.04], [0.175, 1.06], [0.11, 1.075], [0.07, 1.085], [0, 1.09]],
  n: [...BASE, [0.24, 0.155], [0.215, 0.18], [0.22, 0.2], [0, 0.2]]
};
// cabeça do cavalo: silhueta de lado, com espessura (nariz para +x)
function cabecaCavalo() {
  const s = new THREE.Shape(), P = [[-0.2, 0.19], [-0.215, 0.34], [-0.2, 0.5], [-0.16, 0.64], [-0.1, 0.75], [-0.04, 0.83], [-0.02, 0.92], [0.03, 0.86], [0.065, 0.9], [0.08, 0.83], [0.14, 0.77], [0.21, 0.7], [0.265, 0.63], [0.285, 0.575], [0.27, 0.545], [0.2, 0.535], [0.15, 0.555], [0.09, 0.545], [0.06, 0.5], [0.1, 0.42], [0.17, 0.33], [0.2, 0.25], [0.19, 0.19]];
  s.moveTo(P[0][0], P[0][1]); s.splineThru(P.slice(1).map(([x, y]) => new THREE.Vector2(x, y))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 5, curveSegments: 40 });
  g.translate(0, 0, -0.1); g.computeVertexNormals(); return g;
}
const GEO = {};
function geometria(t) {
  if (GEO[t]) return GEO[t];
  const pts = PERFIL[t].map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), lathe = new THREE.LatheGeometry(pts, 48);
  const partes = [{ g: lathe }];
  if (t === 'n') partes.push({ g: cabecaCavalo() });
  if (t === 'r') for (let i = 0; i < 4; i++) {                 // ameias da torre
    const g = new THREE.LatheGeometry([new THREE.Vector2(0.165, 0.69), new THREE.Vector2(0.215, 0.69), new THREE.Vector2(0.215, 0.79), new THREE.Vector2(0.165, 0.79), new THREE.Vector2(0.165, 0.69)], 8, i * Math.PI / 2 + 0.28, Math.PI / 2 - 0.56);
    partes.push({ g });
  }
  if (t === 'k') { const v = new THREE.BoxGeometry(0.055, 0.2, 0.055); v.translate(0, 1.18, 0); const h = new THREE.BoxGeometry(0.17, 0.055, 0.055); h.translate(0, 1.2, 0); partes.push({ g: v }, { g: h }); }
  if (t === 'q') for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = new THREE.SphereGeometry(0.03, 10, 8); g.translate(Math.cos(a) * 0.19, 1.0, Math.sin(a) * 0.19); partes.push({ g }); }
  GEO[t] = partes.map((p) => p.g); return GEO[t];
}

// ---------- texturas desenhadas no navegador ----------
function ruido(c, w, h, n, cor, alfa) { for (let i = 0; i < n; i++) { c.fillStyle = cor + (alfa * Math.random()).toFixed(3) + ')'; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1); } }
function veios(c, x, y, w, h, cor, n, vertical) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = cor;
  for (let i = 0; i < n; i++) {
    c.globalAlpha = 0.05 + Math.random() * 0.12; c.lineWidth = 0.6 + Math.random() * 1.6; c.beginPath();
    const o = Math.random() * (vertical ? w : h), amp = 2 + Math.random() * 5, fr = 0.01 + Math.random() * 0.02, ph = Math.random() * 6;
    for (let k = 0; k <= (vertical ? h : w); k += 6) { const d = o + Math.sin(k * fr + ph) * amp; if (vertical) c.lineTo(x + d, y + k); else c.lineTo(x + k, y + d); }
    c.stroke();
  }
  c.restore();
}
function texCasas() {
  const N = 1024, s = N / 8, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const escura = (r + f) % 2 === 1, x = f * s, y = r * s, vert = (r + f) % 4 < 2;
    const g = c.createLinearGradient(x, y, x + s, y + s);
    if (escura) { g.addColorStop(0, '#87532f'); g.addColorStop(1, '#7a4828'); } else { g.addColorStop(0, '#ecd3a4'); g.addColorStop(1, '#e2c592'); }
    c.fillStyle = g; c.fillRect(x, y, s, s);
    veios(c, x, y, s, s, escura ? '#3d1f0e' : '#a87c45', 26, vert);
  }
  ruido(c, N, N, 9000, 'rgba(60,30,10,', 0.07);
  c.strokeStyle = 'rgba(40,20,8,.35)'; c.lineWidth = 2; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, N); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(N, i * s); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function texMoldura(viro) {
  const N = 1152, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), u = N / 9;
  c.fillStyle = '#3a2214'; c.fillRect(0, 0, N, N);
  veios(c, 0, 0, N, u / 2, '#160a04', 40, false); veios(c, 0, N - u / 2, N, u / 2, '#160a04', 40, false);
  veios(c, 0, 0, u / 2, N, '#160a04', 40, true); veios(c, N - u / 2, 0, u / 2, N, '#160a04', 40, true);
  ruido(c, N, N, 14000, 'rgba(0,0,0,', 0.12);
  c.strokeStyle = '#c9963c'; c.lineWidth = 5; c.strokeRect(u / 2 - 7, u / 2 - 7, N - u + 14, N - u + 14);
  c.strokeStyle = 'rgba(255,220,150,.25)'; c.lineWidth = 1.5; c.strokeRect(u / 2 - 13, u / 2 - 13, N - u + 26, N - u + 26);
  c.fillStyle = 'rgba(236,206,150,.9)'; c.font = '600 ' + Math.round(u * 0.26) + 'px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const L = FILES[i], R = String(8 - i), m = u / 2 + u * i + u / 2, v = 0;     // cada letra na sua coluna; os dois lados do tabuleiro ficam virados cada um para o seu jogador
    const escreve = (txt, x, y, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillText(txt, 0, 0); c.restore(); };
    escreve(L, m, N - u / 4, v); escreve(L, m, u / 4, v + Math.PI);
    escreve(R, u / 4, m, v); escreve(R, N - u / 4, m, v + Math.PI);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function texMesa() {
  const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  const g = c.createRadialGradient(N / 2, N / 2, N * 0.12, N / 2, N / 2, N * 0.5); g.addColorStop(0, '#2d5240'); g.addColorStop(0.6, '#1d3a2c'); g.addColorStop(1, '#0d1813');
  c.fillStyle = g; c.fillRect(0, 0, N, N); ruido(c, N, N, 60000, 'rgba(255,255,255,', 0.04); ruido(c, N, N, 60000, 'rgba(0,0,0,', 0.1);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function cria(box, opcoes) {
  const aoClicar = opcoes.aoClicar || (() => {});
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  const celular = Math.min(screen.width, screen.height) < 600;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celular ? 2 : 2.5));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement; cv.className = 'xq-3d'; box.append(cv);

  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer), amb = pm.fromScene(new RoomEnvironment(), 0.04).texture; cena.environment = amb; pm.dispose();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  // luz: uma principal quente que faz sombra, um contraluz frio e o ambiente da "sala"
  const sol = new THREE.DirectionalLight(0xfff1dc, 1.7); sol.position.set(-4.5, 11, 5.5); sol.castShadow = true;
  sol.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4;
  const contra = new THREE.DirectionalLight(0xbcd2ff, 0.55); contra.position.set(5, 6, -7);
  cena.add(sol, contra, new THREE.HemisphereLight(0xfff4e6, 0x2a1a10, 0.35));

  // mesa de feltro, moldura de madeira e as casas
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ map: texMesa(), roughness: 0.95 })); mesa.rotation.x = -Math.PI / 2; mesa.position.y = -0.32; mesa.receiveShadow = true; cena.add(mesa);
  const madeira = new THREE.MeshPhysicalMaterial({ color: 0x3a2214, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.3, 9.1), madeira); corpo.position.y = -0.152; corpo.castShadow = true; corpo.receiveShadow = true; cena.add(corpo);
  const molduraMat = new THREE.MeshPhysicalMaterial({ map: texMoldura(false), roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const moldura = new THREE.Mesh(new THREE.PlaneGeometry(9.1, 9.1), molduraMat); moldura.rotation.x = -Math.PI / 2; moldura.position.y = 0.0; moldura.receiveShadow = true; cena.add(moldura);
  const casas = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshPhysicalMaterial({ map: texCasas(), roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.18 }));
  casas.rotation.x = -Math.PI / 2; casas.position.y = 0.004; casas.receiveShadow = true; cena.add(casas);
  let texViro = null;

  // marcas sobre as casas: último lance, seleção, xeque, destinos
  const marcaGeo = new THREE.PlaneGeometry(1, 1), pontoGeo = new THREE.CircleGeometry(0.15, 32), anelGeo = new THREE.RingGeometry(0.38, 0.47, 40);
  const marcas = new THREE.Group(); cena.add(marcas);
  const mat = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false });
  const M = { ult: mat(0xf2c94c, 0.42), sel: mat(0x5fd39c, 0.55), alvo: mat(0x1b5e3b, 0.55), cap: mat(0xe5484d, 0.6), hover: mat(0xffffff, 0.16) };
  const xequeMat = new THREE.MeshBasicMaterial({ map: (() => { const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const x = c2.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,60,60,.95)'); g.addColorStop(0.55, 'rgba(230,40,40,.55)'); g.addColorStop(1, 'rgba(230,40,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c2); })(), transparent: true, depthWrite: false });
  const marca = (geo, m, sq, y) => { const k = new THREE.Mesh(geo, m), [x, z] = sqPos(sq); k.rotation.x = -Math.PI / 2; k.position.set(x, y, z); k.userData.t0 = performance.now(); marcas.add(k); return k; };
  const hover = new THREE.Mesh(marcaGeo, M.hover); hover.rotation.x = -Math.PI / 2; hover.visible = false; cena.add(hover);

  // peças
  const marfim = new THREE.MeshPhysicalMaterial({ color: 0xd9c9a8, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25 });
  const ebano = new THREE.MeshPhysicalMaterial({ color: 0x1d1a19, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08 });
  const feltro = new THREE.MeshStandardMaterial({ color: 0x24543a, roughness: 1 });
  function novaPeca(cor, tipo) {
    const g = new THREE.Group();
    geometria(tipo).forEach((geo) => { const m = new THREE.Mesh(geo, cor === 'w' ? marfim : ebano); m.castShadow = true; m.receiveShadow = true; g.add(m); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), feltro); f.rotation.x = -Math.PI / 2; f.position.y = 0.001; g.add(f);
    if (tipo === 'n') g.rotation.y = cor === 'w' ? Math.PI / 2 - 0.55 : -Math.PI / 2 - 0.55;
    else g.rotation.y = Math.random() * Math.PI * 2;                 // o veio de cada peça fica para um lado, como num jogo de verdade
    g.userData = { cor, tipo, giro: g.rotation.y }; g.scale.setScalar(ESC); return g;
  }
  let pecas = [];          // { g, sq, cor, tipo }
  const anims = [];        // { g, ini, dur, de:[x,y,z], ate:[x,y,z], arco, fim, tipo }
  let jogou = false, arrasta = null, estado = null, viro = null, W = 0, H = 0, pedido = false, vivo = true;

  // câmera de quem está sentado: inclinada, afastando até caber o tabuleiro inteiro com as peças de trás
  const cantos = []; [[-4.55, 0, -4.55], [4.55, 0, -4.55], [-4.55, 0, 4.55], [4.55, 0, 4.55], [-3.5, 1.4, -3.5], [3.5, 1.4, -3.5], [-3.5, 1.4, 3.5], [3.5, 1.4, 3.5]].forEach((c) => cantos.push(new THREE.Vector3(...c)));
  function posiciona() {
    const v = viro ? -1 : 1, ang = W / H < 1 ? 1.08 : 0.98, alvo = new THREE.Vector3(0, 0, v * 0.3), q = new THREE.Vector3();
    cam.aspect = W / H;
    for (let d = 9; d < 30; d += 0.25) {
      cam.position.set(0, Math.sin(ang) * d, v * Math.cos(ang) * d + alvo.z); cam.lookAt(alvo); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      if (cantos.every((c) => { q.copy(c).project(cam); return Math.abs(q.x) < 0.985 && q.y < 0.97 && q.y > -0.985; })) break;
    }
    camBase.copy(cam.position); camAlvo.copy(alvo);
  }
  function tamanho() {
    const w = Math.round(box.clientWidth), h = Math.round(w * 0.8);
    if (!w || (w === W && h === H)) return; W = w; H = h; renderer.setSize(w, h, false); cv.style.width = w + 'px'; cv.style.height = h + 'px'; posiciona(); pede();
  }
  const ro = new ResizeObserver(tamanho); ro.observe(box);

  // ---- vida no tabuleiro: poeira do pouso, peça flutuando, rei tremendo, câmera que respira e segue o mouse ----
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; let soco = 0, olho = { x: 0, y: 0, ax: 0, ay: 0 }, camBase = new THREE.Vector3(), camAlvo = new THREE.Vector3(), chegada = 0, sorte = 0, ultimoQ = 0, pensaEm = 0, mateSq = null;
  const po = [], poGeo = new THREE.PlaneGeometry(1, 1), poTex = (() => { const c2 = document.createElement('canvas'); c2.width = c2.height = 64; const x = c2.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,210,.9)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c2); })();
  for (let i = 0; i < 26; i++) { const k = new THREE.Sprite(new THREE.SpriteMaterial({ map: poTex, transparent: true, depthWrite: false, opacity: 0 })); k.visible = false; cena.add(k); po.push({ k, t: 0, d: 1, v: [0, 0, 0], r: 0.2 }); }
  const ondaM = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false }), onda = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), ondaM); onda.rotation.x = -Math.PI / 2; onda.position.y = 0.012; onda.visible = false; cena.add(onda); let ondaT = 9;
  function poeira(x, z, n, f, cor) { let k = 0; for (const p of po) { if (k >= n) break; if (p.t > 0) continue; k++; const a = k / n * 6.28 + Math.random(); p.d = p.t = 0.4 + Math.random() * 0.35; p.v = [Math.cos(a) * f, 0.5 + Math.random() * f * 0.5, Math.sin(a) * f]; p.r = 0.16 + Math.random() * 0.2; p.k.position.set(x + Math.cos(a) * 0.3, 0.06, z + Math.sin(a) * 0.3); p.k.material.color.set(cor || 0xffffff); p.k.visible = true; } }
  function pouso(x, z, forte) { poeira(x, z, forte ? 14 : 6, forte ? 1.9 : 0.9); onda.position.x = x; onda.position.z = z; ondaT = 0; soco = Math.max(soco, forte ? 1 : 0.25); pecas.forEach((p) => { const d = Math.hypot(p.g.position.x - x, p.g.position.z - z); if (d > 0.3 && d < (forte ? 2.4 : 1.5)) p.susto = { t: 0, f: (forte ? 0.16 : 0.07) * (1.4 - d / 2.6), a: Math.atan2(p.g.position.x - x, p.g.position.z - z) }; }); }
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const mola = (t) => { const n = 7.56, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
  function inclina(g, ax, az) { g.rotation.order = 'YXZ'; const f = g.userData.giro; g.rotation.set(0, 0, 0); g.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), f); g.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), ax); g.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), az); }
  function quadro(agora) {
    pedido = false; if (!vivo) return; const dt = Math.min(0.05, (agora - (ultimoQ || agora)) / 1000); if (celular && !anims.length && !arrasta && agora - ultimoQ < 30) { pede(); return; } ultimoQ = agora; const seg = agora / 1000;
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i], t = Math.min(1, (agora - a.ini) / a.dur); if (t < 0) { if (a.tipo === 'chega') a.g.visible = false; continue; }
      if (a.tipo === 'move') {                    // sobe, voa inclinada na direção do lance e pousa com peso
        const e = ease(t), h = Math.sin(Math.PI * Math.min(1, e)) * a.arco; a.g.position.set(a.de[0] + (a.ate[0] - a.de[0]) * e, a.de[1] * (1 - e) + h, a.de[2] + (a.ate[2] - a.de[2]) * e); const k = Math.sin(t * Math.PI * 2) * (a.forte ? 0.34 : 0.2), dx = a.ate[0] - a.de[0], dz = a.ate[2] - a.de[2], d = Math.hypot(dx, dz) || 1; if (!calmo) inclina(a.g, dz / d * k, -dx / d * k);
      } else if (a.tipo === 'sai') {              // peça capturada: leva a pancada, gira no ar e sai da mesa
        const q = t; a.g.position.set(a.de[0] + a.vx * q * 3.2, Math.max(-0.2, q * 3.4 - q * q * 3.9) + (q > 0.86 ? 0 : 0), a.de[2] + a.vz * q * 3.2); inclina(a.g, a.vz * q * 7, -a.vx * q * 7); a.g.scale.setScalar(ESC * (1 - Math.max(0, q - 0.6) * 1.6));
        if (q > 0.55) a.g.traverse((o) => { if (o.material && !o.userData.sozinho) { o.material = o.material.clone(); o.material.transparent = true; o.userData.sozinho = true; } if (o.material) o.material.opacity = 1 - (q - 0.55) / 0.45; });
      } else if (a.tipo === 'chega') { a.g.visible = true; a.g.position.y = (1 - mola(t)) * 3.2; if (!a.bateu && t > 0.36) { a.bateu = true; if (a.som) a.som(); } }
      else if (a.tipo === 'nasce') { const e = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); a.g.scale.setScalar(ESC * Math.max(0.05, e)); a.g.position.y = Math.sin(t * Math.PI) * 0.5; inclina(a.g, 0, 0); a.g.rotateY((1 - t) * 6); }
      else if (a.tipo === 'ergue') { const e = ease(t); a.g.position.y = a.de + (a.ate - a.de) * e; }
      else if (a.tipo === 'volta') { const e = ease(t); a.g.position.set(a.de[0] + (a.ate[0] - a.de[0]) * e, a.de[1] + (a.ate[1] - a.de[1]) * e, a.de[2] + (a.ate[2] - a.de[2]) * e); }
      else if (a.tipo === 'cai') { const e = mola(t); inclina(a.g, 0, a.lado * e * 1.48); a.g.position.y = Math.sin(e * 1.48) * 0.3; a.g.position.x = a.de[0] - a.lado * e * 0.35; if (!a.bateu && t > 0.36) { a.bateu = true; pouso(a.de[0] - a.lado * 0.9, a.de[2], true); } }
      else if (a.tipo === 'pula') { a.g.position.y = Math.abs(Math.sin(t * Math.PI * a.n)) * 0.55 * (1 - t * 0.4); }
      if (t >= 1) { anims.splice(i, 1); if (a.fim) a.fim(); }
    }
    const oc = new Set(anims.map((a) => a.g)), xq = estado && estado.xeque;
    if (!calmo) pecas.forEach((p) => {
      if (oc.has(p.g) || (arrasta && arrasta.p === p)) return; let ax = 0, az = 0, y = p.sq === (estado && estado.sel) ? 0.2 + Math.sin(seg * 4) * 0.045 : 0;
      if (p.susto) { const q = p.susto; q.t += dt; const k = q.f * Math.exp(-q.t * 5) * Math.sin(q.t * 26); ax += Math.cos(q.a) * k; az -= Math.sin(q.a) * k; if (q.t > 1.1) p.susto = null; }
      if (p.sq === xq && !mateSq) { az += Math.sin(seg * 38) * 0.035; ax += Math.sin(seg * 31) * 0.025; }
      if (p.tique) { p.tique += dt; const q = p.tique; if (q > 1) { p.tique = 0; } else { az += Math.sin(q * 12.6) * 0.09 * (1 - q); y += Math.abs(Math.sin(q * 6.3)) * 0.07; } }
      if (p.sq === (estado && estado.sel)) az += Math.sin(seg * 2.6) * 0.05; if (p.mexe || ax || az || y || p.sq === (estado && estado.sel)) { inclina(p.g, ax, az); p.g.position.y = y; p.mexe = !!(ax || az || y); }
    });
    if (!calmo && !mateSq && seg > sorte && pecas.length) { sorte = seg + 2.5 + Math.random() * 4; const v = pecas.filter((p) => !oc.has(p.g)); if (v.length && estado && !estado.sel) v[Math.floor(Math.random() * v.length)].tique = 0.001; }      // de vez em quando uma peça se ajeita
    po.forEach((p) => { if (p.t <= 0) return; p.t -= dt; const q = Math.max(0, p.t / p.d); p.k.position.x += p.v[0] * dt; p.k.position.y += p.v[1] * dt; p.k.position.z += p.v[2] * dt; p.v[0] *= 0.94; p.v[2] *= 0.94; p.k.scale.setScalar(p.r * (2 - q)); p.k.material.opacity = q * 0.42; if (p.t <= 0) p.k.visible = false; });
    ondaT += dt; onda.visible = ondaT < 0.5; if (onda.visible) { onda.scale.setScalar(1 + ondaT * 2.4); ondaM.opacity = 0.7 * (1 - ondaT / 0.5); }
    marcas.children.forEach((k, i) => { const n = Math.min(1, (agora - k.userData.t0) / 220); if (k.userData.pulsa) k.scale.setScalar(Math.max(0.01, (1 + 1.6 * Math.pow(n - 1, 3) + 0.6 * Math.pow(n - 1, 2)) * (1 + Math.sin(seg * 4 - k.userData.d) * 0.1))); if (k.userData.xeque) k.scale.setScalar(1.35 + Math.sin(seg * 7) * 0.16); });
    // câmera
    if (!calmo) { olho.x += (olho.ax - olho.x) * Math.min(1, dt * 3.5); olho.y += (olho.ay - olho.y) * Math.min(1, dt * 3.5); soco = Math.max(0, soco - dt * 4.5); const v = viro ? -1 : 1, ch = Math.max(0, 1 - (agora - chegada) / 1500), c3 = ch * ch * ch; cam.position.copy(camBase); cam.position.x += v * (olho.x * 0.85 + Math.sin(seg * 0.35) * 0.12) + c3 * 5 * v; cam.position.y += olho.y * 0.5 - c3 * 4.5 + (Math.random() - 0.5) * soco * 0.09; cam.position.z += c3 * 2 * v + (Math.random() - 0.5) * soco * 0.09; cam.lookAt(camAlvo); }
    renderer.render(cena, cam); mede(dt); if (!calmo || anims.length || arrasta || ondaT < 0.5) pede();
  }
  // aparelho lento: tira nitidez, depois a sombra e, por fim, desenha só quando algo muda
  let nq = 0, soma = 0, lento = 0; function mede(dt) { if (++nq < 20 || celular && !anims.length) return; soma += dt; if (nq % 24) return; const md = soma / 24; soma = 0; if (md < 0.034 || lento > 1) return; lento++; if (lento === 1) { renderer.setPixelRatio(1); renderer.setSize(W, H, false); } else { sol.castShadow = false; } }
  function pede() { if (!pedido && vivo) { pedido = true; requestAnimationFrame(quadro); } }

  // casa embaixo do dedo/mouse: primeiro as peças (que são altas), depois o tabuleiro
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function casaEm(ev) {
    const r = cv.getBoundingClientRect(); ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam);
    const hp = ray.intersectObjects(pecas.map((p) => p.g), true)[0];
    if (hp) { let o = hp.object; while (o && !o.userData.sq) o = o.parent; if (o) return o.userData.sq; }
    const hb = ray.intersectObject(casas)[0]; return hb ? posSq(hb.point.x, hb.point.z) : null;
  }
  // clicar ou arrastar: a peça segue o dedo e cai onde soltar
  let baixo = null; const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55), pontoM = new THREE.Vector3();
  const noAr = (e) => { const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); return ray.ray.intersectPlane(plano, pontoM); };
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', (e) => { const sq = casaEm(e), p = sq && pecas.find((q) => q.sq === sq); baixo = { x: e.clientX, y: e.clientY, sq, p: p && estado && estado.pode.includes(sq) && !(estado.sel && estado.alvos.includes(sq)) ? p : null }; if (baixo.p) try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', (e) => {
    if (baixo && baixo.p && !arrasta && Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y) > 9) { if (estado.sel !== baixo.sq) aoClicar(baixo.sq); for (let i = anims.length - 1; i >= 0; i--) if (anims[i].g === baixo.p.g) anims.splice(i, 1); arrasta = { p: baixo.p, x: baixo.p.g.position.x, z: baixo.p.g.position.z }; cv.style.cursor = 'grabbing'; pede(); }
    if (arrasta) { const q = noAr(e); if (!q) return; const g = arrasta.p.g, vx = q.x - g.position.x, vz = q.z - g.position.z; g.position.set(g.position.x + vx * 0.55, 0.55, g.position.z + vz * 0.55); if (!calmo) inclina(g, Math.max(-0.4, Math.min(0.4, vz * 0.5)), Math.max(-0.4, Math.min(0.4, -vx * 0.5))); const alvo = posSq(q.x, q.z), ok = alvo && estado.alvos.includes(alvo); hover.visible = !!ok; if (ok) { const [x, z] = sqPos(alvo); hover.position.set(x, 0.007, z); } }
  });
  const solta = (e) => {
    const b = baixo; baixo = null; if (arrasta) { const a = arrasta, q = e.type === 'pointerup' && noAr(e), sq = q ? posSq(q.x, q.z) : null; arrasta = null; hover.visible = false; cv.style.cursor = ''; if (sq && estado.alvos.includes(sq)) { aoClicar(sq); return; } inclina(a.p.g, 0, 0); anims.push({ g: a.p.g, tipo: 'volta', ini: performance.now(), dur: 260, de: a.p.g.position.toArray(), ate: [a.x, 0, a.z] }); pede(); return; }
    if (b && e.type === 'pointerup' && Math.hypot(e.clientX - b.x, e.clientY - b.y) <= 12 && b.sq) aoClicar(b.sq);
  };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
  cv.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = cv.getBoundingClientRect(); olho.ax = (e.clientX - r.left) / r.width * 2 - 1; olho.ay = 1 - (e.clientY - r.top) / r.height * 2; }); cv.addEventListener('pointerleave', () => { olho.ax = olho.ay = 0; });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !estado || arrasta) return; const sq = casaEm(e), ok = sq && estado.pode.includes(sq);
    cv.style.cursor = ok ? 'grab' : ''; const vis = !!ok && sq !== estado.sel;
    if (vis) { const [x, z] = sqPos(sq); hover.position.set(x, 0.007, z); }
    if (hover.visible !== vis || vis) { hover.visible = vis; pede(); }
  });
  cv.addEventListener('pointerleave', () => { if (hover.visible) { hover.visible = false; pede(); } });

  function marcasDe(s) {
    marcas.clear();
    (s.ult || []).forEach((sq) => marca(marcaGeo, M.ult, sq, 0.006));
    if (s.sel) marca(marcaGeo, M.sel, s.sel, 0.007);
    if (s.xeque) { const k = marca(marcaGeo, xequeMat, s.xeque, 0.008); k.scale.setScalar(1.35); k.userData.xeque = true; }
    const ocupada = new Set(s.pecas.map((p) => p.sq));
    const o = s.sel ? sqPos(s.sel) : [0, 0]; s.alvos.forEach((sq) => { const k = ocupada.has(sq) ? marca(anelGeo, M.cap, sq, 0.009) : marca(pontoGeo, M.alvo, sq, 0.009), q = sqPos(sq), d = Math.hypot(q[0] - o[0], q[1] - o[1]); k.userData.pulsa = true; k.userData.d = d; k.userData.t0 += d * 32; });
  }

  function atualiza(s) {
    const primeira = !estado; estado = s;
    if (s.viro !== viro) { viro = s.viro; posiciona(); if (texViro !== viro) { texViro = viro; molduraMat.map.dispose(); molduraMat.map = texMoldura(viro); molduraMat.needsUpdate = true; } }
    marcasDe(s);
    const agora = performance.now(); if (primeira || (s.reinicio && jogou)) chegada = agora; jogou = !s.reinicio; if (!s.mate && mateSq) { const r = pecas.find((p) => p.sq === mateSq); for (let i = anims.length - 1; i >= 0; i--) if (anims[i].tipo === 'cai' || anims[i].tipo === 'pula') anims.splice(i, 1); pecas.forEach((p) => { p.g.position.y = 0; }); if (r) { const [x, z] = sqPos(r.sq); inclina(r.g, 0, 0); r.g.position.set(x, 0, z); } mateSq = null; }
    // termina na hora qualquer animação anterior (lance novo chegou no meio)
    anims.splice(0).forEach((a) => { if (a.tipo === 'move' || a.tipo === 'volta') a.g.position.set(...a.ate); a.g.visible = true; if (a.tipo === 'chega') a.g.position.y = 0; if (a.fim) a.fim(); }); anims.length = 0;
    // casa as peças antigas com as novas: quem ficou, quem andou, quem saiu, quem nasceu (promoção)
    const velhas = pecas.slice(), novas = s.pecas.slice(), fica = [];
    for (let i = novas.length - 1; i >= 0; i--) { const n = novas[i], k = velhas.findIndex((v) => v.sq === n.sq && v.cor === n.cor && v.tipo === n.tipo); if (k >= 0) { fica.push(velhas[k]); velhas.splice(k, 1); novas.splice(i, 1); } }
    const andou = []; let matou = false;
    const ult = s.ult || [];
    const par = (cond) => { for (let i = novas.length - 1; i >= 0; i--) { const n = novas[i], k = velhas.findIndex((v) => cond(v, n)); if (k >= 0) { andou.push([velhas[k], n]); velhas.splice(k, 1); novas.splice(i, 1); } } };
    par((v, n) => v.cor === n.cor && v.tipo === n.tipo && ult[0] === v.sq && ult[1] === n.sq);
    par((v, n) => v.cor === n.cor && v.tipo === n.tipo);
    par((v, n) => v.cor === n.cor && v.tipo === 'p' && ult[0] === v.sq && ult[1] === n.sq);     // promoção
    pecas = fica.slice(); matou = !primeira && andou.length > 0 && velhas.length === 1 && novas.length === 0;
    andou.forEach(([v, n]) => {
      const [x, z] = sqPos(n.sq); v.sq = n.sq; v.g.userData.sq = n.sq; pecas.push(v);
      if (primeira) { v.g.position.set(x, 0, z); return; }
      const de = v.g.position.toArray(), dist = Math.hypot(x - de[0], z - de[2]);
      const promove = v.tipo !== n.tipo;
      const solta = de[1] > 0.4; anims.push({ g: v.g, tipo: 'move', forte: matou, ini: agora, dur: solta ? 150 : 340 + Math.min(380, dist * 80), de, ate: [x, 0, z], arco: solta ? 0 : matou ? 1.25 : v.tipo === 'n' ? 1.15 : 0.35 + Math.min(0.4, dist * 0.06),
        fim: () => { inclina(v.g, 0, 0); pouso(x, z, matou); if (promove) promo(); } });
      const promo = () => { cena.remove(v.g); const g = novaPeca(n.cor, n.tipo); g.position.set(x, 0, z); g.userData.sq = n.sq; v.g = g; v.tipo = n.tipo; cena.add(g); anims.push({ g, tipo: 'nasce', ini: performance.now(), dur: 620 }); poeira(x, z, 16, 2, 0xffd24a); pede(); };
    });
    velhas.forEach((v) => {
      if (primeira) { cena.remove(v.g); return; }
      const p0 = v.g.position, at = andou[0] && andou[0][0].g.position; let vx = at && matou ? p0.x - at.x : Math.random() - 0.5, vz = at && matou ? p0.z - at.z : Math.random() - 0.5; const vd = Math.hypot(vx, vz) || 1; vx = vx / vd + (Math.random() - 0.5) * 0.5; vz = vz / vd + (Math.random() - 0.5) * 0.5;
      anims.push({ g: v.g, tipo: 'sai', de: p0.toArray(), vx, vz, ini: agora + (andou.length ? 420 : 0) + Math.random() * 60, dur: 780, fim: () => { cena.remove(v.g); v.g.traverse((o) => { if (o.userData.sozinho) o.material.dispose(); }); } });
    });
    novas.forEach((n) => {
      const g = novaPeca(n.cor, n.tipo), [x, z] = sqPos(n.sq); g.position.set(x, 0, z); g.userData.sq = n.sq; cena.add(g); pecas.push({ g, sq: n.sq, cor: n.cor, tipo: n.tipo });
      if ((primeira || s.reinicio) && !calmo) { const [cx, cz] = [x, z * (n.cor === 'w' ? 1 : -1)]; anims.push({ g, tipo: 'chega', ini: agora + 150 + Math.abs(cx) * 55 + (4 - Math.abs(cz)) * 90, dur: 720, som: Math.abs(cx) < 1 && s.som ? () => s.som('peca', 0.25) : null }); g.visible = false; } else if (!s.reinicio) anims.push({ g, tipo: 'nasce', ini: agora, dur: 380 });
    });
    // peça escolhida levanta um pouquinho
    if (calmo) pecas.forEach((p) => {
      const alvo = p.sq === s.sel ? 0.14 : 0, y = p.g.position.y;
      if (!anims.some((a) => a.g === p.g) && Math.abs(y - alvo) > 0.001) anims.push({ g: p.g, tipo: 'ergue', ini: agora, dur: 160, de: y, ate: alvo });
    });
    // xeque-mate: o rei tomba e o outro lado comemora
    if (s.mate && mateSq !== s.mate) { mateSq = s.mate; const r = pecas.find((p) => p.sq === s.mate); if (r) { inclina(r.g, 0, 0); anims.push({ g: r.g, tipo: 'cai', ini: agora + (primeira ? 1400 : 850), dur: 900, lado: r.g.position.x > 0 ? 1 : -1, de: r.g.position.toArray() }); if (!calmo) pecas.filter((p) => p.cor !== r.cor && !anims.some((a) => a.g === p.g)).forEach((p) => anims.push({ g: p.g, tipo: 'pula', n: 3, ini: agora + 1700 + p.g.position.x * 90 + 300, dur: 1300 })); } }
    pede();
  }

  function destroi() {
    vivo = false; ro.disconnect(); anims.length = 0;
    cena.traverse((o) => { if (o.geometry && !Object.values(GEO).flat().includes(o.geometry)) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } });
    amb.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} cv.remove();
  }
  // ponto da tela de uma casa (usado nos testes automáticos)
  function tela(sq) { const [x, z] = sqPos(sq), v = new THREE.Vector3(x, 0, z).project(cam), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }
  cv.__xq = { tela, espia: () => ({ anims: anims.length, pecas: pecas.length, mate: mateSq, arrasta: !!arrasta, y: Math.max(...pecas.map((p) => p.g.position.y)), fora: pecas.filter((p) => { const [x, z] = sqPos(p.sq); return Math.hypot(p.g.position.x - x, p.g.position.z - z) > 0.05; }).length }) };
  tamanho();
  return { atualiza, destroi, el: cv };
}
