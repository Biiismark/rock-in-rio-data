// Teste grátis uma vez por aparelho: um código guardado no aparelho e uma impressão do navegador.
// Nada disso sai em texto: o servidor guarda só um resumo (hash) para saber se o aparelho já teve teste.
(function () {
  var CHAVE = 'salinha.aparelho';
  function leCookie() { try { var m = document.cookie.match(/(?:^|;\s*)salinha_ap=([A-Za-z0-9-]{16,80})/); return m ? m[1] : null; } catch (e) { return null; } }
  function novoId() {
    try { if (crypto.randomUUID) return crypto.randomUUID() + '-' + Date.now().toString(36); } catch (e) {}
    var a = new Uint8Array(20); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function idDoAparelho() {
    var id = null; try { id = localStorage.getItem(CHAVE); } catch (e) {}
    if (!id || !/^[A-Za-z0-9-]{16,80}$/.test(id)) id = leCookie();
    if (!id) id = novoId();
    try { localStorage.setItem(CHAVE, id); } catch (e) {}
    try { document.cookie = 'salinha_ap=' + id + '; max-age=63072000; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) {}
    return id;
  }
  function desenho() {
    try {
      var c = document.createElement('canvas'); c.width = 240; c.height = 60; var g = c.getContext('2d');
      g.textBaseline = 'top'; g.font = '16px Arial'; g.fillStyle = '#f60'; g.fillRect(100, 5, 80, 30);
      g.fillStyle = '#069'; g.fillText('Salinha, 7 dias \u{1F3E2}', 4, 8); g.fillStyle = 'rgba(102,204,0,0.7)'; g.fillText('Salinha, 7 dias \u{1F3E2}', 6, 12);
      return c.toDataURL();
    } catch (e) { return ''; }
  }
  function placa() {
    try {
      var c = document.createElement('canvas'), gl = c.getContext('webgl') || c.getContext('experimental-webgl'); if (!gl) return '';
      var x = gl.getExtension('WEBGL_debug_renderer_info');
      return x ? gl.getParameter(x.UNMASKED_VENDOR_WEBGL) + '|' + gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    } catch (e) { return ''; }
  }
  function resumo(txt) {
    if (!window.crypto || !crypto.subtle) return Promise.resolve(null);
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  function impressao() {
    var n = navigator, s = screen, tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    var partes = [n.userAgent, n.platform, (n.languages || [n.language]).join(','), n.hardwareConcurrency, n.deviceMemory, n.maxTouchPoints,
      Math.max(s.width, s.height) + 'x' + Math.min(s.width, s.height), s.colorDepth, tz, placa(), desenho()];
    return resumo(partes.join('||')).catch(function () { return null; });
  }
  var feito = null;
  // chamar logo depois do login, antes de ler o painel: devolve { teste_fim, negado }
  window.salinhaAparelho = function (sb) {
    if (feito) return feito;
    var id = idDoAparelho();
    feito = impressao().then(function (fp) { return sb.rpc('salinha_aparelho', { p_id: id, p_fp: fp }); })
      .then(function (r) { return r && r.data && r.data.ok ? r.data : null; })
      .catch(function () { return null; });
    return feito;
  };
})();
