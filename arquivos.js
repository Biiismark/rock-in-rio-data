// Arquivos no chat: imagem, vídeo, PDF e outros, até 20 MB. O arquivo vai direto para o depósito da Salinha
// (por um endereço assinado que a função salinha-arquivo entrega) e no chat aparece a prévia para todo mundo do prédio.
// Os links valem 7 dias; depois disso o arquivo é apagado.
(() => {
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_ARQUIVOS) return; window.SALINHA_ARQUIVOS = 1;
const { $, el } = S, MAX = 20 * 1024 * 1024;
const FN = (CFG.supabaseUrl || '') + '/functions/v1/salinha-arquivo';
const ASSINADO = (CFG.supabaseUrl || '') + '/storage/v1/object/sign/salinha-chat/';
const PROIBIDOS = /\.(exe|msi|bat|cmd|com|scr|pif|cpl|ps1|psm1|vbs|vbe|js|jse|mjs|wsf|wsh|hta|jar|html?|xhtml|shtml|svg|xml|php|sh|bash|app|dmg|pkg|apk|lnk|reg|dll|sys|iso|img)$/i;
const pid = () => new URLSearchParams(location.search).get('p') || '';
const eu = () => S.me();

const css = el('style');
css.textContent = `
#chat form button.clip{flex:none;width:42px;padding:0;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;border-radius:999px}
#chat form button.clip:hover{background:rgba(255,255,255,.14)}
#chat form{position:relative}#chat form button.envia{flex:none;width:44px;padding:0;display:grid;place-items:center;border-radius:999px}#chat form button.envia svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
#chat .anexa,#chat .emos{position:absolute;left:8px;bottom:calc(100% + 6px);z-index:6;border-radius:16px;background:#20253a;border:1px solid rgba(255,255,255,.14);box-shadow:0 16px 38px rgba(0,0,0,.55);padding:7px}#chat .anexa[hidden],#chat .emos[hidden]{display:none}#chat .anexa{display:grid;min-width:206px}#chat form .anexa button{display:flex;align-items:center;gap:12px;width:100%;height:auto;min-height:48px;padding:5px 12px 5px 6px;border-radius:11px;background:none;color:#f3f1ea;font:800 15px Nunito,system-ui,sans-serif;text-align:left}#chat form .anexa button:hover,#chat form .anexa button:focus-visible{background:rgba(255,255,255,.09);outline:0}#chat .anexa i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#fff}#chat .anexa svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#chat .emos{right:8px;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));max-height:190px;overflow-y:auto}#chat .emos:not([hidden]){display:grid}#chat form .emos button{width:auto;height:38px;padding:0;background:none;border-radius:9px;font-size:22px;line-height:1}#chat form .emos button:hover{background:rgba(255,255,255,.1)}
#chat form button.clip svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#chat.solta{outline:2px dashed var(--acc);outline-offset:-6px}
#msgs p.arq{display:flex;flex-direction:column;gap:6px}
#msgs .aq-img{display:block;max-width:100%;max-height:220px;border-radius:12px;background:rgba(0,0,0,.25);cursor:zoom-in}
#msgs .aq-vid{display:block;width:100%;max-height:240px;border-radius:12px;background:#000}
#msgs .aq-aud{width:100%;min-width:200px}
#msgs .aq-doc{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.22);color:inherit;text-decoration:none;min-width:0}
#msgs .aq-doc i{flex:none;width:36px;height:40px;border-radius:8px;display:grid;place-items:center;font-style:normal;font:900 10px Nunito,system-ui,sans-serif;color:#fff;background:#5b6378}
#msgs .aq-doc span{display:flex;flex-direction:column;min-width:0}
#msgs .aq-doc span b{display:block!important;font-size:13px;letter-spacing:0;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#msgs .aq-doc span small{opacity:.75;font-size:11.5px;font-weight:700}
#msgs .aq-bx{align-self:flex-start;font-size:12px;font-weight:800;color:inherit;opacity:.85}
#msgs .aq-env{display:flex;flex-direction:column;gap:5px;font-size:13px}
#msgs .aq-env s{display:block;height:5px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden;text-decoration:none}
#msgs .aq-env s u{display:block;height:100%;width:0;background:#fff;transition:width .2s}
#aqZoom{position:fixed;inset:0;z-index:90;background:rgba(8,9,14,.88);display:grid;place-items:center;padding:20px;cursor:zoom-out}
#aqZoom img{max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
`;
document.head.append(css);

const tamanho = (n) => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', ',') + ' MB';
const ext = (n) => { const m = /\.([a-z0-9]{1,5})$/i.exec(n || ''); return m ? m[1].toUpperCase() : 'ARQ'; };
const COR = { PDF: '#d94848', DOC: '#2b62c4', DOCX: '#2b62c4', XLS: '#27805c', XLSX: '#27805c', CSV: '#27805c', PPT: '#e0742f', PPTX: '#e0742f', ZIP: '#8a6d3b', RAR: '#8a6d3b', TXT: '#5b6378' };
const valido = (u) => typeof u === 'string' && !!CFG.supabaseUrl && u.startsWith(ASSINADO);

function rola() { const box = $('#msgs'); if (box) box.scrollTop = box.scrollHeight; }
function naoLida() {
  if (!$('#chat') || !$('#chat').hidden) return; const n = $('#nChat'); if (!n) return;
  const v = (n.hidden ? 0 : parseInt(n.textContent, 10) || 0) + 1; n.hidden = false; n.textContent = v > 9 ? '9+' : String(v);
}
function zoom(src) { const z = el('div'); z.id = 'aqZoom'; const i = el('img'); i.src = src; i.alt = ''; z.append(i); z.onclick = () => z.remove(); document.body.append(z); }

// desenha uma mensagem de arquivo no chat
function mostra(nome, a, meu) {
  const box = $('#msgs'); if (!box) return;
  const p = el('p', 'arq' + (meu ? ' me' : '')); p.append(el('b', null, nome + ' '));
  const t = String(a.t || ''), n = String(a.n || 'arquivo').slice(0, 120);
  if (/^image\/(png|jpe?g|gif|webp|avif|bmp)$/i.test(t)) {
    const i = el('img', 'aq-img'); i.src = a.v; i.alt = n; i.loading = 'lazy'; i.onclick = () => zoom(a.v); i.onload = rola; p.append(i);
  } else if (/^video\//i.test(t)) {
    const v = el('video', 'aq-vid'); v.src = a.v; v.controls = true; v.preload = 'metadata'; v.playsInline = true; v.setAttribute('playsinline', ''); p.append(v);
  } else if (/^audio\//i.test(t)) {
    const v = el('audio', 'aq-aud'); v.src = a.v; v.controls = true; v.preload = 'metadata'; p.append(v);
  }
  if (p.childNodes.length > 1) { const bx = el('a', 'aq-bx', 'Baixar · ' + tamanho(a.s || 0)); bx.href = a.d; bx.target = '_blank'; bx.rel = 'noopener'; p.append(bx); }
  else {
    const d = el('a', 'aq-doc'), ic = el('i', null, ext(n)), tx = el('span'); d.href = a.d; d.target = '_blank'; d.rel = 'noopener'; d.title = 'Baixar ' + n;
    ic.style.background = COR[ext(n)] || '#5b6378'; tx.append(el('b', null, n), el('small', null, tamanho(a.s || 0) + ' · toque para baixar')); d.append(ic, tx); p.append(d);
  }
  box.append(p); rola(); if (!meu) naoLida();
}

// recebe dos outros
S.on('msg', (m, p) => {
  if (!m || m.k !== 'arq' || !valido(m.v) || !valido(m.d)) return;
  const quem = p ? p.name : 'Alguém'; mostra(quem, m, false);
  if (p) p.bubble = { text: '📎 ' + String(m.n || 'arquivo').slice(0, 40), until: performance.now() + 5000 };
  return true;
});

// envia: pede o endereço, sobe o arquivo mostrando o progresso e avisa o prédio
const fila = []; let enviando = false;
function envia(lista) {
  for (const f of lista) {
    if (!f || !f.size) continue;
    if (f.size > MAX) { S.toast('"' + f.name + '" tem ' + tamanho(f.size) + '. O limite é de 20 MB por arquivo.', 5500); continue; }
    if (PROIBIDOS.test(f.name || '')) { S.toast('Por segurança, esse tipo de arquivo não pode ser enviado. Compacte em .zip para mandar.', 6000); continue; }
    fila.push(f);
  }
  proximo();
}
async function proximo() {
  if (enviando || !fila.length) return; enviando = true; const f = fila.shift();
  const box = $('#msgs'), p = el('p', 'arq me'), st = el('div', 'aq-env'), lin = el('span', null, 'Enviando ' + (f.name || 'arquivo') + '…'), barra = el('s'), u = el('u');
  barra.append(u); st.append(lin, barra); p.append(st); if (box) { box.append(p); rola(); }
  const falha = (msg) => { p.remove(); S.toast(msg || 'Não consegui enviar o arquivo. Tente de novo.', 5500); };
  try {
    if (!CFG.supabaseUrl || !pid()) { falha('O envio de arquivos funciona nos prédios criados online.'); return; }
    const nome = f.name || ('imagem-' + Date.now() + '.' + ((f.type || '').split('/')[1] || 'png'));
    const r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ predio: pid(), nome, tamanho: f.size, tipo: f.type || '' }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.envio) { falha(j.erro); return; }
    await new Promise((ok, nao) => {
      const x = new XMLHttpRequest(); x.open('PUT', j.envio); x.setRequestHeader('content-type', f.type || 'application/octet-stream'); x.setRequestHeader('x-upsert', 'false');
      x.upload.onprogress = (e) => { if (e.lengthComputable) u.style.width = Math.round((e.loaded / e.total) * 100) + '%'; };
      x.onload = () => (x.status >= 200 && x.status < 300 ? ok() : nao(new Error('envio ' + x.status))); x.onerror = () => nao(new Error('rede')); x.send(f);
    });
    lin.textContent = 'Quase lá…'; u.style.width = '100%';
    const r2 = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ predio: pid(), acao: 'link', caminho: j.caminho, nome }) });
    const l = await r2.json().catch(() => ({})); if (!r2.ok || !valido(l.ver)) { falha(l.erro); return; }
    const a = { k: 'arq', n: nome, t: f.type || '', s: f.size, v: l.ver, d: l.baixar };
    S.send(a); p.remove(); mostra(eu().name, a, true); eu().bubble = { text: '📎 ' + nome.slice(0, 40), until: performance.now() + 5000 };
  } catch (e) { falha(); }
  finally { enviando = false; proximo(); }
}

// botão de clipe, colar imagem (Ctrl+V) e arrastar arquivos para o chat
function monta() {
  const form = $('#chatForm'), chat = $('#chat'); if (!form || form.querySelector('.clip')) return;
  const manda = form.querySelector('button:not([type=button])'), S1 = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  if (manda) { manda.className = 'envia'; manda.title = 'Enviar'; manda.setAttribute('aria-label', 'Enviar'); manda.innerHTML = S1('<path d="M21 3 3 10.5l7 3 3 7z"/><path d="M21 3 10 13.5"/>'); }
  const inp = el('input'); inp.type = 'file'; inp.multiple = true; inp.hidden = true; inp.onchange = () => { envia([...inp.files]); inp.value = ''; };
  const b = el('button', 'clip'), menu = el('div', 'anexa'), emo = el('div', 'emos'); b.type = 'button'; b.title = 'Anexar'; b.setAttribute('aria-label', 'Anexar'); b.setAttribute('aria-expanded', 'false'); menu.hidden = emo.hidden = true; menu.setAttribute('role', 'menu');
  b.innerHTML = S1('<path d="M21 11.5 12.6 19.9a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/>');
  const fecha = () => { menu.hidden = emo.hidden = true; b.setAttribute('aria-expanded', 'false'); }, escolhe = (tipos, camera) => { inp.accept = tipos; if (camera) inp.setAttribute('capture', 'environment'); else inp.removeAttribute('capture'); fecha(); inp.click(); };
  const opcoes = [['Fotos e vídeos', '#3d8bfd', '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="m4 18 5.5-5.5 4 4 2.5-2.5 4 4"/>', () => escolhe('image/*,video/*')],
    ['Documento', '#8b5cf6', '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>', () => escolhe('.pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip,audio/*,application/*')],
    ['Emoji', '#f2a83b', '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.2 4.2 0 0 0 7 0M9 9.5v.1M15 9.5v.1"/>', () => { menu.hidden = true; emo.hidden = false; }]];
  if (matchMedia('(pointer:coarse)').matches) opcoes.splice(1, 0, ['Câmera', '#e5486d', '<path d="M4 7h3.5L9 4.5h6L16.5 7H20v12H4z"/><circle cx="12" cy="12.8" r="3.6"/>', () => escolhe('image/*', true)]);
  opcoes.forEach(([t, cor, d, f]) => { const o = el('button'), i = el('i'); o.type = 'button'; o.setAttribute('role', 'menuitem'); i.style.background = cor; i.innerHTML = S1(d); o.append(i, el('span', null, t)); o.onclick = f; menu.append(o); });
  '😀 😂 🥰 😍 😎 🤔 😅 😭 😡 🥳 🤯 😴 👍 👎 👏 🙌 🙏 💪 👋 🤝 ❤️ 🔥 ⭐ ✨ 🎉 🚀 💡 ✅ ❌ ⏰ ☕ 🍕 🍻 🎮 🎵 💰'.split(' ').forEach((e) => { const q = el('button', null, e); q.type = 'button'; q.onclick = () => { const c = $('#chatIn'); if (!c) return; const a = c.selectionStart == null ? c.value.length : c.selectionStart; c.setRangeText(e, a, c.selectionEnd == null ? a : c.selectionEnd, 'end'); if (!matchMedia('(pointer:coarse)').matches) c.focus(); }; emo.append(q); });
  b.onclick = (e) => { e.stopPropagation(); const era = menu.hidden && emo.hidden; fecha(); if (era) { menu.hidden = false; b.setAttribute('aria-expanded', 'true'); } };
  document.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target) && !emo.contains(e.target) && !b.contains(e.target)) fecha(); });
  form.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !(menu.hidden && emo.hidden)) { e.stopPropagation(); fecha(); b.focus(); } }); form.addEventListener('submit', fecha);
  form.prepend(b, inp, menu, emo);
  const ci = $('#chatIn'); if (ci) ci.addEventListener('paste', (e) => { const fs = [...((e.clipboardData && e.clipboardData.files) || [])]; if (fs.length) { e.preventDefault(); envia(fs); } });
  let n = 0;
  chat.addEventListener('dragenter', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { n++; chat.classList.add('solta'); e.preventDefault(); } });
  chat.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  chat.addEventListener('dragleave', () => { if (--n <= 0) { n = 0; chat.classList.remove('solta'); } });
  chat.addEventListener('drop', (e) => { n = 0; chat.classList.remove('solta'); const fs = [...((e.dataTransfer && e.dataTransfer.files) || [])]; if (fs.length) { e.preventDefault(); envia(fs); } });
}
monta(); S.on('enter', monta);
window.SALINHA_ARQUIVOS = { envia, mostra };
})();
