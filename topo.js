// Área livre no alto da tela: mede quanto os vídeos da chamada ocupam lá em cima e avisa a câmera (window.SALINHA_TOPO,
// em px de tela), que desce o mapa para os vídeos não ficarem em cima das salas. A mudança é suave, sem tranco.
(() => {
  if (window.SALINHA_TOPO_ON) return; window.SALINHA_TOPO_ON = 1; window.SALINHA_TOPO = 0;
  let alvo = 0, atual = 0, raf = 0;
  const passo = () => {
    atual += (alvo - atual) * 0.16; if (Math.abs(alvo - atual) < 0.6) { atual = alvo; raf = 0; } else raf = requestAnimationFrame(passo);
    window.SALINHA_TOPO = atual;
  };
  const mede = () => {
    const g = document.getElementById('game'), t = document.getElementById('tiles'), cv = g && g.querySelector('canvas'); let v = 0;
    if (g && !g.hidden && t && cv) {
      const topo = cv.getBoundingClientRect().top;
      t.querySelectorAll('.tile:not(.big)').forEach((e) => { const r = e.getBoundingClientRect(); if (r.height > 8 && r.width > 8 && getComputedStyle(e).visibility !== 'hidden') v = Math.max(v, r.bottom - topo); });
      if (v) v = Math.min(v + 10, cv.clientHeight * 0.36);
    }
    if (Math.abs(v - alvo) > 1) { alvo = v; if (!raf) raf = requestAnimationFrame(passo); }
  };
  setInterval(mede, 500);
  const liga = () => { const t = document.getElementById('tiles'); if (!t) return setTimeout(liga, 800); try { new MutationObserver(mede).observe(t, { childList: true, attributes: true, attributeFilter: ['class', 'style'], subtree: true }); } catch (e) {} mede(); };
  liga(); addEventListener('resize', mede);
})();
