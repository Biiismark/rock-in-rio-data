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
  const marca = (geo, m, sq, y) => { const k = new THREE.Mesh(geo, m), [x, z] = sqPos(sq); k.rotation.x = -Math.PI / 2; k.position.set(x, y, z); marcas.add(k); return k; };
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
    g.userData = { cor, tipo }; g.scale.setScalar(ESC); return g;
  }
  let pecas = [];          // { g, sq, cor, tipo }
  const anims = [];        // { g, ini, dur, de:[x,y,z], ate:[x,y,z], arco, fim, tipo }
  let estado = null, viro = null, W = 0, H = 0, pedido = false, vivo = true;

  // câmera de quem está sentado: inclinada, afastando até caber o tabuleiro inteiro com as peças de trás
  const cantos = []; [[-4.55, 0, -4.55], [4.55, 0, -4.55], [-4.55, 0, 4.55], [4.55, 0, 4.55], [-3.5, 1.4, -3.5], [3.5, 1.4, -3.5], [-3.5, 1.4, 3.5], [3.5, 1.4, 3.5]].forEach((c) => cantos.push(new THREE.Vector3(...c)));
  function posiciona() {
    const v = viro ? -1 : 1, ang = W / H < 1 ? 1.08 : 0.98, alvo = new THREE.Vector3(0, 0, v * 0.3), q = new THREE.Vector3();
    cam.aspect = W / H;
    for (let d = 9; d < 30; d += 0.25) {
      cam.position.set(0, Math.sin(ang) * d, v * Math.cos(ang) * d + alvo.z); cam.lookAt(alvo); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      if (cantos.every((c) => { q.copy(c).project(cam); return Math.abs(q.x) < 0.985 && q.y < 0.97 && q.y > -0.985; })) break;
    }
  }
  function tamanho() {
    const w = Math.round(box.clientWidth), h = Math.round(w * 0.8);
    if (!w || (w === W && h === H)) return; W = w; H = h; renderer.setSize(w, h, false); cv.style.width = w + 'px'; cv.style.height = h + 'px'; posiciona(); pede();
  }
  const ro = new ResizeObserver(tamanho); ro.observe(box);

  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function quadro(agora) {
    pedido = false; if (!vivo) return;
    let mais = false;
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i], t = Math.min(1, (agora - a.ini) / a.dur);
      if (t < 0) { mais = true; continue; }
      if (a.tipo === 'move') {
        const e = ease(t); a.g.position.set(a.de[0] + (a.ate[0] - a.de[0]) * e, a.de[1] + Math.sin(Math.PI * e) * a.arco + (a.ate[1] - a.de[1]) * e, a.de[2] + (a.ate[2] - a.de[2]) * e);
      } else if (a.tipo === 'sai') {              // peça capturada: tomba e afunda
        a.g.rotation.z = (a.lado || 1) * t * 1.25; a.g.position.y = -t * t * 0.9; a.g.scale.setScalar(ESC * (1 - t * 0.55));
        a.g.traverse((o) => { if (o.material && !o.userData.sozinho) { o.material = o.material.clone(); o.material.transparent = true; o.userData.sozinho = true; } if (o.material) o.material.opacity = 1 - t; });
      } else if (a.tipo === 'nasce') { const e = ease(t); a.g.scale.setScalar(ESC * (0.2 + 0.8 * e)); a.g.position.y = (1 - e) * 0.6; }
      else if (a.tipo === 'ergue') { const e = ease(t); a.g.position.y = a.de + (a.ate - a.de) * e; }
      if (t >= 1) { anims.splice(i, 1); if (a.fim) a.fim(); } else mais = true;
    }
    renderer.render(cena, cam);
    if (mais) pede();
  }
  function pede() { if (!pedido && vivo) { pedido = true; requestAnimationFrame(quadro); } }

  // casa embaixo do dedo/mouse: primeiro as peças (que são altas), depois o tabuleiro
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function casaEm(ev) {
    const r = cv.getBoundingClientRect(); ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam);
    const hp = ray.intersectObjects(pecas.map((p) => p.g), true)[0];
    if (hp) { let o = hp.object; while (o && !o.userData.sq) o = o.parent; if (o) return o.userData.sq; }
    const hb = ray.intersectObject(casas)[0]; return hb ? posSq(hb.point.x, hb.point.z) : null;
  }
  let baixo = null;
  cv.addEventListener('pointerdown', (e) => { baixo = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', (e) => { if (!baixo || Math.hypot(e.clientX - baixo[0], e.clientY - baixo[1]) > 12) return; baixo = null; const sq = casaEm(e); if (sq) aoClicar(sq); });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !estado) return; const sq = casaEm(e), ok = sq && estado.pode.includes(sq);
    cv.style.cursor = ok ? 'pointer' : ''; const vis = !!ok && sq !== estado.sel;
    if (vis) { const [x, z] = sqPos(sq); hover.position.set(x, 0.007, z); }
    if (hover.visible !== vis || vis) { hover.visible = vis; pede(); }
  });
  cv.addEventListener('pointerleave', () => { if (hover.visible) { hover.visible = false; pede(); } });

  function marcasDe(s) {
    marcas.clear();
    (s.ult || []).forEach((sq) => marca(marcaGeo, M.ult, sq, 0.006));
    if (s.sel) marca(marcaGeo, M.sel, s.sel, 0.007);
    if (s.xeque) { const k = marca(marcaGeo, xequeMat, s.xeque, 0.008); k.scale.setScalar(1.35); }
    const ocupada = new Set(s.pecas.map((p) => p.sq));
    s.alvos.forEach((sq) => { if (ocupada.has(sq)) marca(anelGeo, M.cap, sq, 0.009); else marca(pontoGeo, M.alvo, sq, 0.009); });
  }

  function atualiza(s) {
    const primeira = !estado; estado = s;
    if (s.viro !== viro) { viro = s.viro; posiciona(); if (texViro !== viro) { texViro = viro; molduraMat.map.dispose(); molduraMat.map = texMoldura(viro); molduraMat.needsUpdate = true; } }
    marcasDe(s);
    const agora = performance.now();
    // termina na hora qualquer animação anterior (lance novo chegou no meio)
    anims.splice(0).forEach((a) => { if (a.tipo === 'move') a.g.position.set(...a.ate); if (a.fim) a.fim(); });
    // casa as peças antigas com as novas: quem ficou, quem andou, quem saiu, quem nasceu (promoção)
    const velhas = pecas.slice(), novas = s.pecas.slice(), fica = [];
    for (let i = novas.length - 1; i >= 0; i--) { const n = novas[i], k = velhas.findIndex((v) => v.sq === n.sq && v.cor === n.cor && v.tipo === n.tipo); if (k >= 0) { fica.push(velhas[k]); velhas.splice(k, 1); novas.splice(i, 1); } }
    const andou = [];
    const ult = s.ult || [];
    const par = (cond) => { for (let i = novas.length - 1; i >= 0; i--) { const n = novas[i], k = velhas.findIndex((v) => cond(v, n)); if (k >= 0) { andou.push([velhas[k], n]); velhas.splice(k, 1); novas.splice(i, 1); } } };
    par((v, n) => v.cor === n.cor && v.tipo === n.tipo && ult[0] === v.sq && ult[1] === n.sq);
    par((v, n) => v.cor === n.cor && v.tipo === n.tipo);
    par((v, n) => v.cor === n.cor && v.tipo === 'p' && ult[0] === v.sq && ult[1] === n.sq);     // promoção
    pecas = fica.slice();
    andou.forEach(([v, n]) => {
      const [x, z] = sqPos(n.sq); v.sq = n.sq; v.g.userData.sq = n.sq; pecas.push(v);
      if (primeira) { v.g.position.set(x, 0, z); return; }
      const de = v.g.position.toArray(), dist = Math.hypot(x - de[0], z - de[2]);
      const promove = v.tipo !== n.tipo;
      anims.push({ g: v.g, tipo: 'move', ini: agora, dur: 260 + Math.min(420, dist * 85), de, ate: [x, 0, z], arco: v.tipo === 'n' ? 0.9 : 0.12 + Math.min(0.35, dist * 0.05),
        fim: promove ? () => { cena.remove(v.g); const g = novaPeca(n.cor, n.tipo); g.position.set(x, 0, z); g.userData.sq = n.sq; v.g = g; v.tipo = n.tipo; cena.add(g); anims.push({ g, tipo: 'nasce', ini: performance.now(), dur: 380 }); pede(); } : null });
    });
    velhas.forEach((v) => {
      if (primeira) { cena.remove(v.g); return; }
      anims.push({ g: v.g, tipo: 'sai', ini: agora + 170, dur: 520, lado: Math.random() < 0.5 ? -1 : 1, fim: () => { cena.remove(v.g); v.g.traverse((o) => { if (o.userData.sozinho) o.material.dispose(); }); } });
    });
    novas.forEach((n) => {
      const g = novaPeca(n.cor, n.tipo), [x, z] = sqPos(n.sq); g.position.set(x, 0, z); g.userData.sq = n.sq; cena.add(g); pecas.push({ g, sq: n.sq, cor: n.cor, tipo: n.tipo });
      if (!primeira && !s.reinicio) anims.push({ g, tipo: 'nasce', ini: agora, dur: 380 });
    });
    // peça escolhida levanta um pouquinho
    pecas.forEach((p) => {
      const alvo = p.sq === s.sel ? 0.14 : 0, y = p.g.position.y;
      if (!anims.some((a) => a.g === p.g) && Math.abs(y - alvo) > 0.001) anims.push({ g: p.g, tipo: 'ergue', ini: agora, dur: 160, de: y, ate: alvo });
    });
    pede();
  }

  function destroi() {
    vivo = false; ro.disconnect(); anims.length = 0;
    cena.traverse((o) => { if (o.geometry && !Object.values(GEO).flat().includes(o.geometry)) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } });
    amb.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} cv.remove();
  }
  // ponto da tela de uma casa (usado nos testes automáticos)
  function tela(sq) { const [x, z] = sqPos(sq), v = new THREE.Vector3(x, 0, z).project(cam), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }
  cv.__xq = { tela };
  tamanho();
  return { atualiza, destroi, el: cv };
}
