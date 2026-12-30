// Sala de jogos e música do lounge. Chegando perto de uma mesa (xadrez, sinuca, totó) ou da jukebox aparece um botão;
// o estado de cada mesa viaja pelo mesmo canal do prédio (mensagens k:'jg'), então todo mundo vê a mesma partida.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_JOGOS) return;
const { $, el, store } = S;
const TIPOS = {}, mesas = new Map();
let aberto = null, perto = null, botao = null;
const eu = () => S.me();
const vivo = (j) => !!j && (j.id === 'cpu' || (eu() && j.id === eu().id) || S.peers.has(j.id));
const lugar = (st) => st.j.findIndex((j) => j && eu() && j.id === eu().id);
const quem = (id) => (eu() && id === eu().id ? eu() : S.peers.get(id));

const css = el('style');
css.textContent = `
#jgPerto{position:absolute;left:50%;bottom:98px;transform:translateX(-50%);z-index:21;display:flex;align-items:center;gap:10px;padding:12px 18px 12px 14px;border-radius:999px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;font:900 15px Nunito,system-ui,sans-serif;box-shadow:0 5px 0 #b97f1c,0 16px 34px rgba(0,0,0,.45);animation:jgSobe .28s cubic-bezier(.2,1.4,.4,1) both;white-space:nowrap}
#jgPerto:active{transform:translateX(-50%) translateY(4px);box-shadow:0 1px 0 #b97f1c,0 8px 18px rgba(0,0,0,.4)}
#jgPerto kbd{font:900 12px Nunito,system-ui,sans-serif;background:#231a05;color:#ffd066;border-radius:7px;padding:3px 8px}
#jgPerto i{font-style:normal;font-size:19px;line-height:1}
@media (pointer:coarse){#jgPerto kbd{display:none}#jgPerto{bottom:88px}}
@keyframes jgSobe{from{opacity:0;transform:translateX(-50%) translateY(16px) scale(.92)}to{opacity:1;transform:translateX(-50%)}}
#jogo{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:14px;background:radial-gradient(ellipse at 50% 30%,rgba(34,40,66,.72),rgba(8,9,14,.9));backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);animation:jgFundo .2s ease both;font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
@keyframes jgFundo{from{opacity:0}to{opacity:1}}
.jg{width:min(100%,var(--jgw,520px));max-height:calc(100dvh - 28px);overflow:auto;border-radius:26px;background:linear-gradient(170deg,#232842,#14161f 70%);border:1px solid rgba(255,255,255,.1);box-shadow:0 0 0 6px rgba(242,184,75,.07),0 30px 80px rgba(0,0,0,.6);animation:jgEntra .3s cubic-bezier(.2,1.2,.4,1) both}
@keyframes jgEntra{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
.jg>header{display:flex;align-items:center;gap:12px;padding:16px 18px 12px}
.jg>header i{font-style:normal;flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-size:23px;background:linear-gradient(160deg,#ffd066,#f2a23c);box-shadow:0 4px 0 #b97f1c}
.jg>header i.jg-pix,#jgPerto i.jg-pix{background:url(jogos-icones.png) 0 0/500% 100% no-repeat;image-rendering:pixelated;box-shadow:0 4px 0 #1a1423}.jg>header i.jg-pix{width:44px;height:44px;border-radius:10px}#jgPerto i.jg-pix{width:33px;height:33px;border-radius:8px;margin:-7px 0 -7px -4px;box-shadow:none}
.jg>header b{display:block;font:900 20px/1.1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;letter-spacing:-.01em}
.jg>header small{display:block;color:#9aa0b8;font-weight:700;font-size:12.5px;margin-top:2px}
.jg>header button.som{margin-left:auto}.jg>header button.som+button{margin-left:0}
.jg>header button{margin-left:auto;flex:none;width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.07);color:#cfd3e4;font-size:18px;font-weight:900}
.jg>header button:hover{background:rgba(255,255,255,.14)}
.jg-corpo{padding:4px 18px 18px;display:flex;flex-direction:column;gap:12px}
.jg-acoes{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.jg-bt{border-radius:13px;padding:11px 15px;font:900 14px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.08);color:#f3f1ea;transition:transform .12s,background .15s}
.jg-bt:hover{background:rgba(255,255,255,.15)}.jg-bt:active{transform:translateY(2px)}
.jg-bt.ouro{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}.jg-bt.ouro:active{box-shadow:0 1px 0 #b97f1c;transform:translateY(3px)}
.jg-bt.verm{color:#ff9a8f}
.jg-jog{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:16px;background:rgba(255,255,255,.05);border:2px solid transparent;min-height:54px;transition:border-color .2s,background .2s}
.jg-jog.vez{border-color:#5fd39c;background:rgba(95,211,156,.1)}
.jg-jog canvas{width:34px;height:42px;flex:none;image-rendering:auto}
.jg-jog .pc{width:34px;height:34px;flex:none;border-radius:11px;display:grid;place-items:center;background:#2c3352;font-size:18px}
.jg-jog b{font-weight:900;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jg-jog span{color:#9aa0b8;font-size:12.5px;font-weight:700}
.jg-jog .dir{margin-left:auto;display:flex;align-items:center;gap:8px;font-weight:900}
.jg-jog .cor{width:16px;height:16px;border-radius:50%;flex:none;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
.jg-status{text-align:center;font-weight:800;font-size:14.5px;color:#cfd3e4;min-height:21px}
.jg-status.forte{color:#ffd066;font-size:18px;font-weight:900}
.jg-status.minha{align-self:center;padding:10px 30px;border-radius:999px;background:linear-gradient(160deg,#8dffca,#3fbf86);color:#06281a;font:900 23px/1.1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;box-shadow:0 5px 0 #23855a,0 0 44px rgba(95,211,156,.5);animation:jgPulsa 1.3s ease-in-out infinite}
.jg-status.dele{align-self:center;padding:9px 22px;border-radius:999px;background:rgba(255,255,255,.08);color:#f3f1ea;font-size:17px;font-weight:900}
@keyframes jgPulsa{50%{transform:scale(1.045);box-shadow:0 5px 0 #23855a,0 0 70px rgba(95,211,156,.8)}}
.jg-nota{text-align:center;font-weight:800;font-size:14px;color:#cfd3e4;min-height:19px}
.jg-anuncio{position:absolute;inset:0;z-index:5;display:grid;place-items:center;pointer-events:none;border-radius:inherit;text-align:center;background:radial-gradient(ellipse at center,rgba(6,34,22,.72),rgba(6,34,22,0) 72%);padding:0 14px;font:900 clamp(30px,8vw,68px)/1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#fff;text-shadow:0 4px 0 #23855a,0 0 44px rgba(95,211,156,.95);animation:jgAnuncia 1.5s ease both}
@keyframes jgAnuncia{0%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.08)}30%{transform:scale(1)}78%{opacity:1}100%{opacity:0;transform:scale(1.05)}}
.jg-fim{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px;text-align:center;overflow:hidden;pointer-events:none;border-radius:inherit;background:rgba(8,9,14,.76);animation:jgFundo .35s ease both}
.jg-fim i{font-style:normal;font-size:clamp(46px,12vw,86px);line-height:1;animation:jgTrofeu .9s cubic-bezier(.2,1.5,.4,1) both}
.jg-fim b{font:900 clamp(26px,7vw,50px)/1.05 "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066;text-shadow:0 0 30px rgba(255,208,102,.55)}
.jg-fim.perdeu b{color:#f3f1ea;text-shadow:none}
.jg-fim span{font-weight:800;color:#cfd3e4;font-size:16px}
.jg-fim s{position:absolute;top:-16px;width:9px;height:15px;border-radius:2px;animation:jgConfete linear infinite}
@keyframes jgTrofeu{from{opacity:0;transform:scale(.3) rotate(-18deg)}to{opacity:1;transform:none}}
@keyframes jgConfete{to{transform:translateY(560px) rotate(540deg)}}
.xq-palco{position:relative;align-self:center;width:min(100%,47vh,460px);border-radius:12px}
.xq-tab{width:100%;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border-radius:12px;overflow:hidden;border:7px solid #2a1c12;box-shadow:0 0 0 2px #c9963c,0 16px 34px rgba(0,0,0,.5);container-type:inline-size;touch-action:manipulation}
.xq-tab button{position:relative;display:grid;place-items:center;padding:0;border-radius:0;font:400 9.6cqw/1 "Segoe UI Symbol","Noto Sans Symbols2","Apple Symbols","DejaVu Sans",sans-serif;background:#f1e3c4;color:#fffaf0;cursor:default}
.xq-tab button.e{background:#a9794c}
.xq-tab button.w{color:#fffaf0;text-shadow:0 0 1px #1c130b,1px 0 0 #1c130b,-1px 0 0 #1c130b,0 1px 0 #1c130b,0 -1px 0 #1c130b,0 3px 3px rgba(0,0,0,.35)}
.xq-tab button.b{color:#20232e;text-shadow:0 0 1px rgba(255,255,255,.55),0 3px 3px rgba(0,0,0,.3)}
.xq-tab button.pode{cursor:pointer}
.xq-tab button img{width:90%;height:90%;pointer-events:none;filter:drop-shadow(0 .5cqw .4cqw rgba(0,0,0,.32));transition:transform .12s}
.xq-tab button.sel img{transform:scale(1.12) translateY(-3%)}
.xq-tab button.ult{background:#f0cf6b}.xq-tab button.ult.e{background:#d4a63f}
.xq-palco.tem3d{width:min(100%,60vh,580px);background:radial-gradient(ellipse at 50% 40%,#2b3a32 0%,#151a1c 70%);box-shadow:0 18px 40px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.06);overflow:hidden}
.xq-3d{display:block;touch-action:manipulation;border-radius:12px}
.jg-status.pensa::after{content:'';display:inline-block;width:1.2em;text-align:left;animation:xqPont 1.2s steps(4) infinite}
@keyframes xqPont{0%{content:''}25%{content:'.'}50%{content:'..'}75%{content:'...'}}
.jg-bt.nivel{min-width:0;padding-inline:14px;opacity:.92}
.xq-tab button.sel{background:#8fd9b4!important}
.xq-tab button.xeque{background:radial-gradient(circle,#ff6b5e 15%,#c93b30 80%)!important}
.xq-tab button.alvo::after{content:"";width:28%;height:28%;border-radius:50%;background:rgba(28,40,34,.34);position:absolute}
.xq-tab button.alvo.w::after,.xq-tab button.alvo.b::after{width:86%;height:86%;background:none;border:.9cqw solid rgba(28,40,34,.4)}
.xq-tab button em{position:absolute;font:900 2.3cqw Nunito,system-ui,sans-serif;font-style:normal;color:rgba(42,28,18,.55);text-shadow:none;pointer-events:none}
.xq-tab button em.l{left:3%;top:3%}.xq-tab button em.c{right:4%;bottom:2%}
.xq-cap{display:flex;flex-wrap:wrap;justify-content:flex-end;max-width:132px;font:400 15px/1 "Segoe UI Symbol","Noto Sans Symbols2","Apple Symbols","DejaVu Sans",sans-serif;color:#cfd3e4;letter-spacing:-1px}
.xq-cap img{width:17px;height:17px;margin-left:-4px}
.rd-toca{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:linear-gradient(120deg,rgba(242,184,75,.18),rgba(95,211,156,.12));border:1px solid rgba(242,184,75,.35)}
.rd-toca .eq{display:flex;align-items:flex-end;gap:3px;height:26px;flex:none}
.rd-toca .eq s{width:5px;border-radius:3px;background:#ffd066;animation:rdEq .9s ease-in-out infinite}
.rd-toca .eq s:nth-child(2){animation-delay:-.3s}.rd-toca .eq s:nth-child(3){animation-delay:-.6s}.rd-toca .eq s:nth-child(4){animation-delay:-.15s}
.rd-toca.mudo .eq s{animation:none;height:5px}
@keyframes rdEq{0%,100%{height:6px}50%{height:26px}}
.rd-toca div{min-width:0;flex:1}.rd-toca b{display:block;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-toca span{color:#9aa0b8;font-size:12.5px;font-weight:700}
.rd-vol{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.05);color:#f3f1ea;font-weight:800;font-size:13.5px;white-space:nowrap}.rd-vol[hidden],.rd-nota[hidden]{display:none}.rd-vol input{flex:1;min-width:0;height:22px;accent-color:#f2b84b}
.rd-chips{display:flex;gap:7px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.rd-chips button{flex:none;border-radius:999px;padding:8px 14px;font:900 13.5px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.07);color:#cfd3e4}
.rd-chips button.on{background:#f2b84b;color:#231a05}
.rd-busca{width:100%;border-radius:13px;padding:11px 14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);color:#f3f1ea;font:700 15px Nunito,system-ui,sans-serif}
.rd-lista{display:flex;flex-direction:column;gap:6px;max-height:min(38vh,320px);overflow-y:auto;padding-right:2px}
.rd-lista button{display:flex;align-items:center;gap:11px;text-align:left;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.05);color:#f3f1ea}
.rd-lista button:hover{background:rgba(255,255,255,.11)}.rd-lista button.on{background:rgba(242,184,75,.2);box-shadow:inset 0 0 0 1.5px #f2b84b}
.rd-lista i{font-style:normal;flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:#2c3352;font-size:15px}
.rd-lista b{display:block;font-weight:800;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-lista span{color:#9aa0b8;font-size:12px;font-weight:700}
.rd-lista div{min-width:0}.rd-vazio{color:#9aa0b8;text-align:center;font-weight:700;padding:18px 6px;font-size:14px}
.rd-abas{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;border-radius:14px;background:rgba(0,0,0,.28)}
.rd-abas button{border-radius:11px;padding:9px;font:900 14px Nunito,system-ui,sans-serif;background:none;color:#9aa0b8}.rd-abas button.on{background:#f2b84b;color:#231a05}
.rd-pag{display:flex;flex-direction:column;gap:12px}.rd-pag[hidden]{display:none}
.rd-linha{display:flex;gap:8px}.rd-linha input{flex:1;min-width:0}.rd-linha button{flex:none}
.rd-nota{margin:0;color:#9aa0b8;font-size:13px;font-weight:700;line-height:1.45}
#spDoca{position:absolute;left:12px;bottom:96px;z-index:16;width:min(340px,calc(100vw - 24px));border-radius:16px;overflow:hidden;background:#14161f;border:1px solid rgba(30,215,96,.5);box-shadow:0 14px 34px rgba(0,0,0,.5);animation:jgSobe2 .3s ease both}
@keyframes jgSobe2{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
#spDoca>div{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 12px;font:800 12.5px Nunito,system-ui,sans-serif;color:#f3f1ea}
#spDoca>div b{color:#1ed760;white-space:nowrap}#spDoca>div span{flex:1;min-width:0;color:#9aa0b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#spDoca>div button{flex:none;width:26px;height:26px;border-radius:8px;background:rgba(255,255,255,.08);color:#cfd3e4;font-size:13px}
#spDoca iframe{display:block;width:100%;height:152px;border:0}
#spDoca.chama{animation:jgSobe2 .3s ease both,spChama 1.1s ease-in-out .3s 6}
@keyframes spChama{0%,100%{box-shadow:0 14px 34px rgba(0,0,0,.5),0 0 0 0 rgba(30,215,96,.75)}50%{box-shadow:0 14px 34px rgba(0,0,0,.5),0 0 0 9px rgba(30,215,96,0)}}
#spDoca .spDica{display:block;padding:7px 12px;background:#1ed760;color:#06210f;font:900 13px Nunito,system-ui,sans-serif;text-align:center}
@media (max-width:760px){#spDoca{left:8px;right:8px;width:auto;bottom:auto;top:104px}#spDoca iframe{height:80px}}
#rdChip{position:absolute;left:12px;top:64px;z-index:15;display:flex;align-items:center;gap:4px;max-width:min(340px,calc(100vw - 24px));padding:5px 6px 5px 4px;border-radius:999px;background:rgba(20,22,31,.9);border:1px solid rgba(242,184,75,.45);color:#f3f1ea;font:800 12.5px Nunito,system-ui,sans-serif}
#rdChip button{display:flex;align-items:center;gap:8px;min-width:0;padding:4px 8px;border-radius:999px;background:none;color:inherit;font:inherit}
#rdChip button.v{flex:none;width:28px;height:28px;justify-content:center;padding:0;background:rgba(255,255,255,.1);font-size:17px;font-weight:900}#rdChip button.v:hover{background:rgba(242,184,75,.35)}
#rdChip em{flex:none;min-width:36px;text-align:center;font-style:normal;color:#ffd066;font-variant-numeric:tabular-nums}
#rdChip span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rdChip i{font-style:normal;color:#ffd066}
body:has(>#jogo) #fjDica{display:none!important}      /* o convite para pôr foto espera o jogo acabar */
@media (prefers-reduced-motion:reduce){#jogo,.jg,#jgPerto,.rd-toca .eq s{animation:none}}
`;
document.head.append(css);

// ---------- estado das mesas ----------
function mesa(id) {
  let m = mesas.get(id); const k = String(id).split('@')[0];
  if (!m && TIPOS[k]) { m = { id, k, v: 0, de: '', st: TIPOS[k].novo() }; mesas.set(id, m); }
  return m;
}
// ---- a mesa fica como estava: quem sai e volta (ou recarrega) encontra a mesma partida, por até 24 horas ----
const GUARDA = { chess: 1, pool: 1, foos: 1, arcade: 1, pcg_F: 1, flip2: 30 }, chaveMesas = () => 'mesas.' + ((S.predioId && S.predioId()) || 'demo') + '.' + (S.map() || {}).id; let guardaT = 0;
function guardaMesas() { clearTimeout(guardaT); guardaT = setTimeout(() => { if (!eu()) return; const o = {}; mesas.forEach((m) => { if (GUARDA[m.k] && m.v > 0) o[m.id] = { v: m.v, st: m.st, eu: eu().id, t: Date.now() }; }); store.set(chaveMesas(), o); }, 500); }
function devolveMesas() {
  const o = store.get(chaveMesas(), {}) || {}; for (const id in o) { const g = o[id], m = g && g.st && Date.now() - g.t < 864e5 * (GUARDA[id.split('@')[0]] || 1) ? mesa(id) : null; if (!m || !GUARDA[m.k] || m.v > 0) continue; const st = g.st, estava = Array.isArray(st.j) && st.j.some((q) => q && q.id === g.eu);
    if (Array.isArray(st.j)) st.j = st.j.map((q) => (q && q.id === g.eu && m.k !== 'foos' ? { id: eu().id, n: eu().name } : q && q.id === 'cpu' && estava && m.k !== 'foos' ? q : null)); m.st = Object.assign(TIPOS[m.k].novo(), st); m.v = g.v; publica(m); }
}
function mudou(m) { if (GUARDA[m.k]) guardaMesas(); const T = TIPOS[m.k]; if (T.chegou) T.chegou(m); if (aberto && aberto.m === m && aberto.ui.pinta) aberto.ui.pinta(); }
function publica(m) { if (!eu()) return; m.v++; m.de = eu().id; S.send({ k: 'jg', m: m.id, t: 'st', v: m.v, st: m.st }); mudou(m); }
function manda(m, d) { S.send(Object.assign({ k: 'jg', m: m.id }, d)); }
S.on('msg', (d, p) => {
  if (!d || d.k !== 'jg') return;
  if (d.t === '?') { setTimeout(() => mesas.forEach((m) => { if (m.v > 0 && Date.now() - (m.visto || 0) > 1300) S.send({ k: 'jg', m: m.id, t: 'st', v: m.v, st: m.st, r: 1 }); }), 150 + Math.random() * 900); return; }
  const m = mesa(d.m); if (!m) return;
  if (d.t === 'st') {
    m.visto = Date.now();
    if (!d.st || typeof d.st !== 'object' || !(d.v > m.v || (d.v === m.v && String(d.f) > String(m.de)))) return;
    m.v = d.v; m.de = String(d.f); m.st = d.st; mudou(m);
  } else if (TIPOS[m.k].msg) TIPOS[m.k].msg(m, d, p);
});

// ---------- chegar perto ----------
function pontos() {
  const mp = S.map(); if (!mp || !mp.cena || !mp.cena.extra) return [];
  const n = Object.keys(TIPOS).length + (mp.cena.walls ? 1000 : 0);
  if (!mp._jg || mp._jgN !== n) { mp._jgN = n; mp._jg = mp.cena.extra.filter((o) => TIPOS[o.k]).map((o) => ({ k: o.k, id: o.k + '@' + o.x + ',' + o.y, x: o.x, y: o.y + 1 - (o.fh || 1) / 2, tx: Math.floor(o.x), ty: o.y, fw: o.fw || 1, fh: o.fh || 1 }))
    .concat((mp.cena.walls || mp.cena.wall || []).filter((o) => TIPOS[o.k]).map((o) => ({ k: o.k, id: o.k + '@' + o.x + ',' + o.y, x: o.x, y: o.y + 1.25, tx: Math.floor(o.x), ty: o.y }))); }   // e o que fica pendurado na parede (o mural de cortiça)
  const OB = window.SALINHA_OBJ; if (OB && OB.pontos) { try { return mp._jg.concat(OB.pontos(mp).filter((p) => TIPOS[p.k])); } catch (e) {} }   // objetos vivos (objetos.js)
  return mp._jg;
}
function ronda() {
  const me = eu(), game = $('#game'); if (!me || !game || game.hidden) { if (botao) { botao.remove(); botao = null; perto = null; } return; }
  let best = null, bd = 0;
  for (const p of pontos()) { const d = Math.hypot(p.x - (me.rx + 0.5), p.y - (me.ry + 0.5)) - (TIPOS[p.k].raio || 2.4); if (d < bd) { bd = d; best = p; } }
  if (aberto) best = null;
  if ((best && best.id) !== (perto && perto.id)) {
    perto = best; if (botao) { botao.remove(); botao = null; }
    if (best) {
      const T = TIPOS[best.k]; botao = el('button'); botao.id = 'jgPerto'; botao.type = 'button';
      botao.append(icone(T), T.acao, el('kbd', null, 'E')); botao.onclick = () => abrir(best); game.append(botao);
    }
  }
  for (const k in TIPOS) if (TIPOS[k].ronda) TIPOS[k].ronda(me);
}
setInterval(ronda, 220);

// desenho do jogo em pixel art (jogos-icones.png); o que não tem desenho próprio segue com o símbolo
function icone(T) { const i = el('i', T.pix == null ? null : 'jg-pix', T.pix == null ? T.icone : null); if (T.pix != null) i.style.backgroundPositionX = T.pix * 25 + '%'; return i; }
// ---------- janela do jogo ----------
function fechar() { if (!aberto) return; const a = aberto; aberto = null; try { if (a.ui.fecha) a.ui.fecha(); } catch (e) {} a.box.remove(); }
function abrir(p) {
  fechar(); S.closePops(); const T = TIPOS[p.k], m = mesa(p.id); if (!m) return;
  const box = el('div'); box.id = 'jogo';
  const jan = el('div', 'jg'), head = el('header'), x = el('button', null, '✕'), tt = el('div'), corpo = el('div', 'jg-corpo');
  jan.style.setProperty('--jgw', (T.largura || 520) + 'px'); x.type = 'button'; x.title = 'Fechar (Esc)'; x.onclick = fechar;
  tt.append(el('b', null, T.nome), el('small', null, T.sub || '')); head.append(icone(T), tt);
  if (T.comSom) { const sb = el('button', 'som', mudo ? '🔇' : '🔊'); sb.type = 'button'; sb.title = 'Som do jogo'; sb.onclick = () => { mudo = !mudo; store.set('jogoMudo', mudo ? 1 : 0); sb.textContent = mudo ? '🔇' : '🔊'; if (!mudo) efeito('peca'); }; head.append(sb); }
  head.append(x); jan.append(head, corpo); box.append(jan);
  box.addEventListener('pointerdown', (e) => { if (e.target === box) fechar(); });
  document.body.append(box);
  aberto = { m, T, box, ui: {} }; aberto.ui = T.monta(corpo, m, tt.lastChild) || {};
  if (aberto.ui.pinta) aberto.ui.pinta();
}
// enquanto um jogo está aberto, o teclado é dele (o boneco não anda nem pula)
const tecla = (e) => {
  if (!aberto) { if (e.type === 'keydown' && e.code === 'KeyE' && perto && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { const a = document.activeElement; if (!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable))) { e.preventDefault(); e.stopPropagation(); abrir(perto); } } return; }
  if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT') return;      // Enter num campo da janela confirma o campo (Spotify, TV)
  e.stopPropagation();
  if (e.type === 'keydown' && e.code === 'Escape') { fechar(); return; }
  const a = document.activeElement; if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
  if (aberto.ui.tecla) aberto.ui.tecla(e);
};
addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
S.on('enter', () => { clearTimeout(guardaT); fechar(); mesas.clear(); setTimeout(() => { if (eu()) devolveMesas(); }, 5200); setTimeout(() => S.send({ k: 'jg', t: '?' }), 2200); setTimeout(() => { if (![...mesas.values()].some((m) => m.v > 0)) S.send({ k: 'jg', t: '?' }); }, 7000); });

// ---------- peças comuns ----------
function rosto(j) {
  if (!j || j.id === 'cpu') return el('div', 'pc', j ? '🤖' : '·');
  const p = quem(j.id), cv = el('canvas'); cv.width = 68; cv.height = 84;
  try { const c = cv.getContext('2d'); c.setTransform(58, 0, 0, 58, 34, 80); window.SALINHA_AVATAR.draw(c, 0, 0, p ? p.look : null, 'down', 0, false); } catch (e) {}
  return cv;
}
// faixa de um jogador: rosto, nome, texto pequeno e algo à direita
function faixa(j, vez, sub, dir) {
  const f = el('div', 'jg-jog' + (vez ? ' vez' : '')), t = el('div'); t.style.minWidth = '0';
  t.append(el('b', null, j ? j.n : 'Lugar vago')); if (sub) t.append(el('span', null, sub)); t.firstChild.style.display = 'block';
  f.append(rosto(j), t); if (dir) { const d = el('div', 'dir'); d.append(...[].concat(dir)); f.append(d); }
  return f;
}
const bt = (txt, cls, fn) => { const b = el('button', 'jg-bt' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.onclick = fn; return b; };
const sentar = (m, i) => { m.st.j[i] = { id: eu().id, n: eu().name }; publica(m); };
// sons dos jogos, todos feitos na hora (sem arquivo de áudio); o botão de som no topo da janela desliga
let ctxSom = null, ruido = null, mudo = !!store.get('jogoMudo', 0);
function audio() { const A = window.AudioContext || window.webkitAudioContext; if (!ctxSom) ctxSom = new A(); if (ctxSom.state === 'suspended') ctxSom.resume(); return ctxSom; }
function estalo(freq, dur, vol, tipo, q) {          // ruído filtrado: estalos, batidas, torcida
  const a = audio(); if (!ruido) { ruido = a.createBuffer(1, Math.floor(a.sampleRate * 1.5), a.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const f = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; f.buffer = ruido; b.type = tipo || 'bandpass'; b.frequency.value = freq; b.Q.value = q || 1;
  g.gain.setValueAtTime(Math.max(0.0002, vol), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); f.connect(b); b.connect(g); g.connect(a.destination); f.start(t, Math.random() * 0.2, dur + 0.03);
}
function tom(freq, dur, vol, tipo, ate) {          // nota curta, com queda de tom opcional
  const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(freq, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(Math.max(0.0002, vol), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
}
const SONS = {
  taco: (v) => { estalo(950, 0.06, 0.55 * v, 'bandpass', 0.9); tom(180, 0.1, 0.4 * v, 'sine', 90); },
  bola: (v) => { estalo(2700, 0.035, 0.5 * v, 'bandpass', 3.5); tom(1950, 0.03, 0.13 * v, 'triangle'); },
  tabela: (v) => { tom(210, 0.07, 0.32 * v, 'sine', 120); estalo(520, 0.05, 0.16 * v, 'lowpass'); },
  cacapa: () => { tom(260, 0.17, 0.42, 'sine', 70); setTimeout(() => { try { estalo(360, 0.1, 0.32, 'lowpass'); tom(130, 0.13, 0.32, 'sine', 60); } catch (e) {} }, 110); toca([[784, 0.16, 0.12], [1175, 0.27, 0.3]]); },
  chute: (v) => { estalo(1500, 0.04, 0.45 * v, 'bandpass', 2); tom(330, 0.06, 0.28 * v, 'triangle', 170); },
  parede: (v) => { tom(190, 0.05, 0.2 * v, 'sine', 120); },
  gol: () => { estalo(1300, 1.5, 0.22, 'bandpass', 0.5); tom(2350, 0.42, 0.09, 'square'); setTimeout(() => { try { tom(2350, 0.5, 0.09, 'square', 2200); } catch (e) {} }, 480); },
  peca: () => { estalo(750, 0.05, 0.55, 'bandpass', 1.6); tom(270, 0.07, 0.32, 'triangle', 160); },
  captura: () => { SONS.peca(); setTimeout(() => { try { estalo(1100, 0.05, 0.5, 'bandpass', 2); tom(210, 0.08, 0.3, 'triangle', 120); } catch (e) {} }, 75); },
  xeque: () => { SONS.peca(); toca([[1319, 0.08, 0.12], [1760, 0.19, 0.28]]); },
  porta: () => { estalo(520, 0.22, 0.1, 'bandpass', 0.7); tom(150, 0.1, 0.07, 'sine', 95); }
};
function efeito(nome, v) { if (mudo) return; try { SONS[nome](v == null ? 1 : Math.max(0.12, Math.min(1, v))); } catch (e) {} }
function toca(notas) {
  if (mudo) return;
  try {
    const a = audio();
    notas.forEach(([f, t, d]) => { const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.13, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.05); });
  } catch (e) {}
}
// linha de status: modo 'minha' (bem grande, verde), 'dele', 'forte' ou vazio
function vezTxt(elm, modo, txt) { const c = 'jg-status' + (modo ? ' ' + modo : ''); if (elm.className !== c) elm.className = c; if (elm.textContent !== txt) elm.textContent = txt; }
// aviso grande e rápido por cima do tabuleiro ou da mesa ("Sua vez")
function anuncia(box, txt, mudo) { const v = box.querySelector(':scope > .jg-anuncio'); if (v) v.remove(); const a = el('div', 'jg-anuncio', txt); box.append(a); setTimeout(() => a.remove(), 1550); if (!mudo) toca([[880, 0, 0.13], [1175, 0.11, 0.24]]); }
// tela de fim de jogo por cima do tabuleiro ou da mesa; info nulo tira
function final(box, info, comSom) {
  let f = box.querySelector(':scope > .jg-fim'); if (!info) { if (f) f.remove(); return; }
  const k = info.titulo + '|' + (info.sub || ''); if (f && f.dataset.k === k) return; if (f) f.remove();
  f = el('div', 'jg-fim' + (info.venceu ? ' venceu' : info.perdeu ? ' perdeu' : '')); f.dataset.k = k;
  f.append(el('i', null, info.venceu ? '🏆' : info.empate ? '🤝' : info.perdeu ? '😵' : '🏁'), el('b', null, info.titulo), el('span', null, info.sub || ''));
  if (info.venceu) { const cores = ['#ffd066', '#5fd39c', '#ff6b5e', '#4d9bff', '#f3f1ea']; for (let i = 0; i < 28; i++) { const c = el('s'); c.style.left = (Math.random() * 100).toFixed(1) + '%'; c.style.background = cores[i % 5]; c.style.animationDelay = (Math.random() * 1.4).toFixed(2) + 's'; c.style.animationDuration = (1.9 + Math.random() * 1.6).toFixed(2) + 's'; f.append(c); } }
  box.append(f);
  if (comSom) toca(info.venceu ? [[784, 0, 0.14], [988, 0.13, 0.14], [1175, 0.26, 0.14], [1568, 0.4, 0.6]] : info.perdeu ? [[523, 0, 0.2], [440, 0.18, 0.2], [349, 0.36, 0.5]] : [[660, 0, 0.18], [660, 0.22, 0.4]]);
}

const SUGESTOES = [['Lo-fi para trabalhar', 'playlist/37i9dQZF1DWWQRwui0ExPn'], ['Top 50 Brasil', 'playlist/37i9dQZEVXbMXbN3EUUhlg'], ['Hits do momento', 'playlist/37i9dQZF1DXcBWIGoYBM5M'], ['Piano tranquilo', 'playlist/37i9dQZF1DX4sWSpwq3LiO']];
window.SALINHA_JOGOS = { TIPOS, mesa, publica, manda, abrir, fechar, vivo, lugar, quem, faixa, bt, sentar, rosto, toca, efeito, vezTxt, anuncia, final, pontos, guarda: guardaMesas, aberto: () => aberto, linkSpotify, SUGESTOES, spDeNovo: () => { spFechado = ''; chamarDoca = true; } };

// =====================================================================================================
// XADREZ — regras pela biblioteca chess.js (BSD), peças Chessnut (Apache 2.0), tabuleiro e adversário de computador feitos aqui
// =====================================================================================================
const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PECA = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }, VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
let Chess = null, cpuT = 0;
const regras = () => Chess ? Promise.resolve() : import(new URL('xadrez-regras.js', document.baseURI).href).then((L) => { Chess = L.Chess; });
// desenho de uma peça: imagem vetorial quando o arquivo de peças já chegou, senão o símbolo de texto
function peca(cor, tipo) {
  const P = window.SALINHA_PECAS, src = P && P[cor + tipo.toUpperCase()];
  if (!src) return document.createTextNode(PECA[tipo] + '︎');
  const i = el('img'); i.src = src; i.alt = ''; i.draggable = false; return i;
}
function avalia(g) {
  let s = 0; const B = g.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const c = B[r][f]; if (!c) continue;
    let v = VAL[c.type]; const centro = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5));
    if (c.type === 'p') v += (c.color === 'w' ? 6 - r : r - 1) * 7 + centro * 4; else if (c.type !== 'k' && c.type !== 'r') v += centro * 9;
    s += c.color === 'w' ? v : -v;
  }
  return s;
}
function busca(g, d, a, b) {
  if (d === 0) return avalia(g) * (g.turn() === 'w' ? 1 : -1);
  const ms = g.moves({ verbose: true }); if (!ms.length) return g.isCheckmate() ? -99999 - d : 0;
  ms.sort((x, y) => (y.captured ? VAL[y.captured] : 0) - (x.captured ? VAL[x.captured] : 0));
  let best = -1e9;
  for (const mv of ms) { g.move({ from: mv.from, to: mv.to, promotion: mv.promotion }); const v = -busca(g, d - 1, -b, -a); g.undo(); if (v > best) best = v; if (v > a) a = v; if (a >= b) break; }
  return best;
}
function melhorLance(fen) {
  const g = new Chess(fen), ms = g.moves({ verbose: true }); if (!ms.length) return null;
  const roda = (d) => { let best = null, bv = -1e9; for (const mv of ms) { g.move({ from: mv.from, to: mv.to, promotion: mv.promotion }); const v = -busca(g, d, -1e9, 1e9) + Math.random() * 14; g.undo(); if (v > bv) { bv = v; best = mv; } } return best; };
  const t = performance.now(); let best = roda(1); if (performance.now() - t < 70) best = roda(2);
  return best;
}
function lanca(m, mv) {
  const g = new Chess(m.st.fen); let r; try { r = g.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { return false; }
  if (!r) return false;
  m.st.fen = g.fen(); m.st.ult = [r.from, r.to]; m.st.n = (m.st.n || 0) + 1; publica(m); return true;
}
// o computador joga no aparelho de quem está sentado contra ele. Pensa num "worker" (o tabuleiro não trava)
// e leva um tempinho de gente: mais rápido com lance óbvio, mais demorado em posição complicada e no nível difícil.
const NIVEIS = { 1: 'fácil', 2: 'médio', 3: 'difícil' };
let motor = null, motorId = 0, motorCb = new Map(), cpuPensando = null;
function pedeLance(fen, nivel) {
  return new Promise((ok) => {
    if (motor === null) { try { motor = new Worker(new URL('xadrez-motor.js', document.baseURI).href, { type: 'module' }); motor.onmessage = (e) => { const f = motorCb.get(e.data.id); motorCb.delete(e.data.id); if (f) f(e.data.mv); }; motor.onerror = () => { motor = false; motorCb.forEach((f) => f(undefined)); motorCb.clear(); }; } catch (e) { motor = false; } }
    if (!motor) { ok(melhorLance(fen)); return; }
    const id = ++motorId; motorCb.set(id, (mv) => ok(mv === undefined ? melhorLance(fen) : mv)); motor.postMessage({ id, fen, nivel });
  });
}
function cpuPensa(m) {
  clearTimeout(cpuT); if (!Chess) return;
  const st = m.st, g = new Chess(st.fen), vez = g.turn() === 'w' ? 0 : 1, outro = st.j[1 - vez];
  if (!st.j[vez] || st.j[vez].id !== 'cpu' || !outro || !eu() || outro.id !== eu().id || g.isGameOver()) return;
  const fen = st.fen; if (cpuPensando === fen) return; cpuPensando = fen;
  const nivel = st.j[vez].nivel || 2, n = g.moves().length, lance = Number(fen.split(' ')[5] || 1);
  const [lo, hi] = n === 1 ? [650, 900] : lance <= 3 ? [800, 1500] : { 1: [900, 1900], 2: [1300, 2800], 3: [1700, 3600] }[nivel];
  const alvo = lo + Math.random() * (hi - lo) + (g.inCheck() ? 400 : 0) + Math.min(600, n * 12), t0 = performance.now();
  cpuT = setTimeout(() => {
    pedeLance(fen, nivel).then((mv) => {
      const falta = Math.max(0, alvo - (performance.now() - t0));
      setTimeout(() => { if (cpuPensando === fen) cpuPensando = null; if (m.st.fen !== fen || !mv) return; lanca(m, mv); }, falta);
    });
  }, 280);
}
TIPOS.chess = {
  nome: 'Xadrez', icone: '♞', pix: 2, acao: 'Jogar xadrez', comSom: true, sub: 'Brancas começam. Arraste a peça ou toque nela e depois na casa.', largura: 620,
  novo: () => ({ fen: INICIO, ult: null, n: 0, j: [null, null] }),
  chegou(m) { regras().then(() => cpuPensa(m)).catch(() => {}); },
  monta(corpo, m) {
    const topo = el('div'), palco = el('div', 'xq-palco'), tab = el('div', 'xq-tab'), base = el('div'), status = el('div', 'jg-status'), acoes = el('div', 'jg-acoes');
    palco.append(tab); corpo.append(topo, palco, base, status, acoes);
    let sel = null, alvos = [], eraMinha = false, fimVisto = false, fimEm = 0, nAntes = null, pecasAntes = 0, agora = null, v3 = null, fechou = false, quer3d = !!store.get('xq3d', 1);
    regras().then(() => { pinta(); cpuPensa(m); }).catch(() => { status.textContent = 'Não consegui carregar as regras do xadrez. Feche e abra de novo.'; });
    // tabuleiro em 3D (carrega à parte; se o aparelho não tiver 3D, fica o de sempre)
    function liga3d() {
      if (v3 || fechou) return;
      import(new URL('xadrez-3d.js', document.baseURI).href).then((L) => {
        if (fechou || v3 || !quer3d) return; let v = null; try { v = L.cria(palco, { aoClicar: clica }); } catch (e) { v = null; }
        if (!v) { quer3d = false; pinta(); return; }
        v3 = v; tab.hidden = true; palco.classList.add('tem3d'); pinta();
      }).catch(() => { quer3d = false; pinta(); });
    }
    function desliga3d() { if (v3) { v3.destroi(); v3 = null; } tab.hidden = false; palco.classList.remove('tem3d'); }
    if (quer3d) liga3d();
    function clica(sq) {
      if (!agora || !agora.minhaVez) return; const g = agora.g, pc = g.get(sq);
      if (sel && alvos.includes(sq)) { const de = sel; sel = null; alvos = []; lanca(m, { from: de, to: sq }); return; }
      if (pc && pc.color === g.turn()) { if (sel === sq) { sel = null; alvos = []; } else { sel = sq; alvos = g.moves({ square: sq, verbose: true }).map((x) => x.to); } efeito('peca', 0.35); } else { sel = null; alvos = []; }
      pinta();
    }
    function capturadas(g, cor) {           // peças da cor "cor" que já saíram do tabuleiro
      const tem = { p: 0, n: 0, b: 0, r: 0, q: 0 }; g.board().forEach((row) => row.forEach((c) => { if (c && c.color === cor && tem[c.type] != null) tem[c.type]++; }));
      const ini = { q: 1, r: 2, b: 2, n: 2, p: 8 }, box = el('span', 'xq-cap'); for (const t in ini) for (let i = tem[t]; i < ini[t]; i++) box.append(peca(cor, t));
      return box;
    }
    function pinta() {
      if (!Chess) { status.textContent = 'Arrumando as peças…'; return; }
      const st = m.st, g = new Chess(st.fen), meu = lugar(st), viro = meu === 1 && !(st.j[0] && st.j[0].id === eu().id), vez = g.turn() === 'w' ? 0 : 1;
      const j = st.j.map((q) => (vivo(q) ? q : null)), fim = g.isGameOver(), minhaVez = !fim && j[0] && j[1] && j[vez].id === eu().id, solo = j[0] && j[1] && j[0].id === j[1].id;
      if (sel && (!minhaVez || !g.get(sel))) { sel = null; alvos = []; }
      const pecas = st.fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').length;
      if (nAntes != null && st.n !== nAntes && st.n > 0) efeito(g.inCheck() ? 'xeque' : pecas < pecasAntes ? 'captura' : 'peca');
      nAntes = st.n; pecasAntes = pecas;
      const rei = g.inCheck() ? g.board().flat().find((c) => c && c.type === 'k' && c.color === g.turn()) : null;
      tab.textContent = '';
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const f = viro ? 7 - c : c, rk = viro ? r + 1 : 8 - r, sq = 'abcdefgh'[f] + rk, pc = g.get(sq), b = el('button'); b.type = 'button';
        let cl = (f + rk) % 2 ? '' : 'e'; if (pc) cl += ' ' + pc.color; if (st.ult && st.ult.includes(sq)) cl += ' ult'; if (sel === sq) cl += ' sel';
        if (alvos.includes(sq)) cl += ' alvo'; if (rei && rei.square === sq) cl += ' xeque';
        if (minhaVez && ((pc && pc.color === g.turn()) || alvos.includes(sq))) cl += ' pode';
        b.className = cl.trim(); if (pc) b.append(peca(pc.color, pc.type));
        if (c === 0) b.append(el('em', 'l', String(rk))); if (r === 7) b.append(el('em', 'c', 'abcdefgh'[f]));
        b.onclick = () => clica(sq);
        tab.append(b);
      }
      agora = { g, minhaVez };
      if (v3) {
        const lista = []; g.board().forEach((row) => row.forEach((c) => { if (c) lista.push({ sq: c.square, cor: c.color, tipo: c.type }); }));
        const pode = minhaVez ? lista.filter((p) => p.cor === g.turn()).map((p) => p.sq).concat(alvos) : [];
        v3.atualiza({ pecas: lista, viro, sel, alvos, ult: st.ult, xeque: rei ? rei.square : null, pode, reinicio: !st.n, mate: fim && g.isCheckmate() ? (g.board().flat().find((c) => c && c.type === 'k' && c.color === g.turn()) || {}).square : null, som: efeito });
      }
      const linha = (i) => { const cor = el('span', 'cor'); cor.style.background = i === 0 ? '#fffaf0' : '#20232e'; return faixa(j[i], !fim && vez === i && !!j[0] && !!j[1], i === 0 ? 'Brancas' : 'Pretas', [capturadas(g, i === 0 ? 'b' : 'w'), cor]); };
      topo.textContent = ''; base.textContent = ''; topo.append(linha(viro ? 0 : 1)); base.append(linha(viro ? 1 : 0));
      // fim de jogo: aviso grande por cima do tabuleiro
      if (fim) {
        const mate = g.isCheckmate(), ganhou = 1 - vez, nome = j[ganhou] ? j[ganhou].n : (ganhou ? 'Pretas' : 'Brancas'), euGanhei = mate && meu >= 0 && !solo && st.j[ganhou] && st.j[ganhou].id === eu().id, euPerdi = mate && meu >= 0 && !solo && !euGanhei;
        const mostraFim = (som) => final(palco, mate ? { titulo: euGanhei ? 'Você venceu!' : nome + ' venceu!', sub: 'Xeque-mate' + (euPerdi ? '. Peça a revanche!' : '.'), venceu: euGanhei, perdeu: euPerdi } : { titulo: 'Empate', sub: g.isStalemate() ? 'Rei afogado: ninguém pode mexer.' : 'A partida terminou empatada.', empate: true }, som);
        if (mate && v3 && !fimVisto) { const n = st.n; setTimeout(() => { if (!fechou && m.st.n === n && m.st.fen === st.fen) mostraFim(true); }, 3000); } else if (!(mate && v3 && !palco.querySelector('.jg-fim') && performance.now() - fimEm < 3000)) mostraFim(!fimVisto);
        if (!fimVisto) fimEm = performance.now();
        fimVisto = true; vezTxt(status, 'forte', mate ? 'Xeque-mate! ' + nome + ' venceu.' : 'Empate.');
      } else {
        final(palco, null); fimVisto = false;
        if (!j[0] && !j[1]) vezTxt(status, '', 'Sente para jogar: chame alguém ou enfrente o computador.');
        else if (!j[0] || !j[1]) vezTxt(status, '', 'Falta um jogador. Quem estiver na sala pode sentar.');
        else if (minhaVez) vezTxt(status, 'minha', solo ? 'Vez das ' + (vez ? 'pretas' : 'brancas') : 'Sua vez' + (g.inCheck() ? ' · xeque!' : ''));
        else if (j[vez].id === 'cpu') vezTxt(status, 'dele pensa', (g.inCheck() ? 'Xeque! ' : '') + 'Computador pensando');
        else vezTxt(status, 'dele', 'Vez de ' + j[vez].n + (g.inCheck() ? ' · xeque!' : ''));
        if (minhaVez && !eraMinha && !solo && st.n > 0) anuncia(palco, g.inCheck() ? 'Xeque! Sua vez' : 'Sua vez');
      }
      eraMinha = !!minhaVez;
      acoes.textContent = '';
      if (meu < 0) {
        if (!j[0]) acoes.append(bt('Sentar de brancas', 'ouro', () => sentar(m, 0)));
        if (!j[1]) acoes.append(bt('Sentar de pretas', j[0] ? 'ouro' : '', () => sentar(m, 1)));
      } else {
        const livre = j.findIndex((q) => !q);
        if (livre >= 0) {
          const nv = Number(store.get('xqNivel', 2)) || 2;
          acoes.append(bt('Contra o computador', 'ouro', () => { m.st.j[livre] = { id: 'cpu', n: 'Computador (' + NIVEIS[nv] + ')', nivel: nv }; publica(m); }),
            bt('Nível: ' + NIVEIS[nv], 'nivel', () => { store.set('xqNivel', nv % 3 + 1); pinta(); }),
            bt('Jogar dos dois lados', '', () => { m.st.j[livre] = { id: eu().id, n: eu().name }; publica(m); }));
        }
        if (st.n > 0 || fim) acoes.append(bt('Nova partida', fim ? 'ouro' : '', () => { m.st.fen = INICIO; m.st.ult = null; m.st.n = 0; publica(m); }));
        acoes.append(bt('Levantar', 'verm', () => { m.st.j = m.st.j.map((q) => (q && (q.id === eu().id || q.id === 'cpu') ? null : q)); publica(m); }));
      }
      acoes.append(bt(v3 ? 'Ver em 2D' : 'Ver em 3D', 'nivel', () => { quer3d = !v3; store.set('xq3d', quer3d ? 1 : 0); if (quer3d) liga3d(); else { desliga3d(); pinta(); } }));
    }
    return { pinta, fecha() { fechou = true; desliga3d(); } };
  }
};

// =====================================================================================================
// MÚSICA DO LOUNGE — rádios do catálogo aberto Radio Browser ou um link do Spotify; vale para quem está na sala da jukebox
// =====================================================================================================
const ESTILOS = [['Lo-fi', 'lofi', ''], ['MPB', 'mpb', 'BR'], ['Sertanejo', 'sertanejo', 'BR'], ['Pagode e samba', 'samba', 'BR'], ['Pop', 'pop', 'BR'], ['Rock', 'rock', 'BR'], ['Funk', 'funk', 'BR'], ['Gospel', 'gospel', 'BR'], ['Eletrônica', 'electronic', ''], ['Jazz', 'jazz', ''], ['Clássica', 'classical', ''], ['Relax', 'chillout', '']];
const som = new Audio(); som.preload = 'none';
let srvs = null, vol = Math.min(1, Math.max(0, Number(store.get('radioVol', 0.4)) || 0)), tocando = '', travado = false, chip = null, falhou = '', situacao = '', tentou = 0, vigia = 0, painelRd = null, spAtual = '', spFechado = '', doca = null, chamarDoca = false;
const cacheRd = new Map(); let filaRd = [], filaDe = null, alvoId = '';      // rádios seguintes da lista: se a escolhida não responde, tenta a próxima sozinho
// liga uma rádio agora (chamado direto do clique, para o navegador liberar o som na hora)
function liga(u, denovo) {
  tocando = u; travado = false; situacao = 'carregando'; if (!denovo) { falhou = ''; tentou = 0; }
  try { som.src = u; som.volume = vol; const p = som.play(); if (p && p.catch) p.catch((e) => { if (tocando === u && e && e.name === 'NotAllowedError') { travado = true; situacao = 'travado'; if (painelRd) painelRd(); } }); } catch (e) {}
  clearTimeout(vigia); vigia = setTimeout(() => { if (tocando === u && situacao === 'carregando') { if (tentou < 1) { tentou++; liga(u, true); } else rdFalhou(u); } }, 7000);
  if (painelRd) painelRd();
}
function rdFalhou(u) {
  if (filaDe && filaDe.st.u === u && filaRd.length) { const r = filaRd.shift(); S.toast('Essa rádio não respondeu. Trocando para ' + r.n + '…', 4000); filaDe.st = { u: r.u, n: r.n, por: eu().name, sp: '' }; liga(r.u); publica(filaDe); return; }
  situacao = 'erro'; if (falhou !== u) { falhou = u; S.toast('Essa rádio não respondeu. Escolha outra na jukebox.', 5000); } if (painelRd) painelRd();
}
function desliga() { tocando = ''; travado = false; situacao = ''; clearTimeout(vigia); try { som.pause(); som.removeAttribute('src'); som.load(); } catch (e) {} if (painelRd) painelRd(); }
som.addEventListener('playing', () => { situacao = 'tocando'; travado = false; if (painelRd) painelRd(); });
som.addEventListener('waiting', () => { if (tocando && situacao !== 'travado') { situacao = 'carregando'; if (painelRd) painelRd(); } });
som.addEventListener('error', () => {
  if (!tocando) return; const u = tocando;
  if (tentou < 1) { tentou++; setTimeout(() => { if (tocando === u) liga(u, true); }, 900); return; }
  rdFalhou(u);
});
async function servidores() {
  if (srvs) return srvs;
  try { const r = await fetch('https://all.api.radio-browser.info/json/servers'); const l = await r.json(); srvs = [...new Set(l.map((x) => x.name).filter((n) => /^[a-z0-9.-]+\.radio-browser\.info$/.test(n)))].sort(() => Math.random() - 0.5); } catch (e) { srvs = []; }
  ['de1.api.radio-browser.info', 'de2.api.radio-browser.info', 'fi1.api.radio-browser.info'].forEach((n) => { if (!srvs.includes(n)) srvs.push(n); });
  return srvs;
}
async function radios(q) {
  const chave = JSON.stringify(q); if (cacheRd.has(chave)) return cacheRd.get(chave);
  const par = new URLSearchParams(Object.assign({ limit: '40', hidebroken: 'true', is_https: 'true', order: 'clickcount', reverse: 'true' }, q));
  for (const s of await servidores()) {
    try {
      const r = await fetch('https://' + s + '/json/stations/search?' + par); if (!r.ok) continue;
      const vistos = new Set(), l = (await r.json()).filter((x) => x && x.url_resolved && /^https:/.test(x.url_resolved) && !x.hls && /^(mp3|aac|aac\+)$/i.test(x.codec || '') && !vistos.has(x.name.trim().toLowerCase()) && vistos.add(x.name.trim().toLowerCase()))
        .slice(0, 24).map((x) => ({ u: x.url_resolved, n: String(x.name).trim().slice(0, 60), id: x.stationuuid, d: [x.countrycode, x.bitrate ? x.bitrate + ' kbps' : ''].filter(Boolean).join(' · '), s }));
      cacheRd.set(chave, l); return l;
    } catch (e) {}
  }
  throw new Error('sem rádio');
}
// tocador do Spotify recém-escolhido: pisca e mostra onde apertar (some no primeiro toque ou em 12 segundos)
function destacaDoca() {
  chamarDoca = false; if (!doca) return; const d = doca;
  d.classList.add('chama'); if (!d.querySelector('.spDica')) { const dica = el('div', 'spDica', '▼ Aperte o ▶ do Spotify aqui embaixo'); d.insertBefore(dica, d.querySelector('iframe')); }
  const tira = () => { d.classList.remove('chama'); const q = d.querySelector('.spDica'); if (q) q.remove(); };
  d.addEventListener('pointerdown', tira, { once: true }); setTimeout(tira, 12000);
}
// aceita link (open.spotify.com/...), código spotify:tipo:id ou tipo/id; devolve "tipo/id" ou ''
function linkSpotify(t) {
  const s = String(t || '').trim(), a = s.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{10,40})/) || s.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{10,40})$/) || s.match(/^(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{10,40})$/);
  return a ? a[1] + '/' + a[2] : '';
}
const naSala = (p, me) => { if (p.k === 'n_dj') { const a = S.areaOf(p.tx, p.ty); return !!a && a === S.areaOf(me.x, me.y); } const z = S.zoneOf(p.tx, p.ty), mz = S.zoneOf(me.x, me.y); return z ? z === mz : Math.hypot(p.x - me.rx, p.y - me.ry) < 7; };
TIPOS.juke = {
  nome: 'Música do lounge', icone: '♫', acao: 'Escolher a música', sub: 'O que você escolher vale para todo mundo que estiver na sala.', largura: 480,
  novo: () => ({ u: '', n: '', por: '', sp: '' }),
  chegou(m) { const marca = m.st.u || m.st.sp; if (marca && m.de !== (eu() && eu().id) && m.avisei !== marca) { m.avisei = marca; const p = pontos().find((q) => q.id === m.id); if (p && eu() && naSala(p, eu())) S.toast('♫ ' + (m.st.por || 'Alguém') + ' colocou ' + (m.st.sp ? 'uma seleção do Spotify' : m.st.n), 4500); } },
  // liga e desliga o som conforme a pessoa entra e sai da sala
  ronda(me) {
    let alvo = null; for (const p of pontos()) if (p.k === 'juke' || p.k === 'jukebox2' || p.k === 'n_dj') { const m = mesas.get(p.id); if (m && (m.st.sp || (m.st.u && /^https:\/\//.test(m.st.u))) && naSala(p, me)) alvo = m; }
    alvoId = alvo ? alvo.id : ''; const u = alvo && !alvo.st.sp ? alvo.st.u : '', sp = alvo && alvo.st.sp ? linkSpotify(alvo.st.sp) : '';
    if (u !== tocando) { if (u) liga(u); else desliga(); }
    if (u && som.volume !== vol) som.volume = vol;
    const game = $('#game');
    if (u && !chip && game) {
      chip = el('div'); chip.id = 'rdChip'; const nome = el('button'), menos = el('button', 'v', '−'), mais = el('button', 'v', '+'), nivel = el('em');
      nome.type = menos.type = mais.type = 'button'; nome.append(el('i', null, '♫'), el('span')); menos.title = 'Diminuir o volume'; mais.title = 'Aumentar o volume';
      nome.onclick = () => { if (travado) { som.play().catch(() => {}); } else { const p = pontos().find((q) => alvoId === q.id); if (p) abrir(p); } };
      const muda = (d) => { vol = Math.max(0, Math.min(1, Math.round((vol + d) * 10) / 10)); store.set('radioVol', vol); som.volume = vol; if (painelRd) painelRd(); };
      menos.onclick = () => muda(-0.1); mais.onclick = () => muda(0.1); chip.append(nome, menos, nivel, mais); game.append(chip);
    }
    if (!u && chip) { chip.remove(); chip = null; }
    if (chip) { chip.firstChild.lastChild.textContent = travado ? 'Toque aqui para ouvir a música' : alvo.st.n; const pc = Math.round(vol * 100) + '%'; if (chip.children[2].textContent !== pc) chip.children[2].textContent = pc; }
    // Spotify: um tocador no canto para quem está na sala; cada pessoa dá o play no dela
    if (sp !== spAtual) { spAtual = sp; spFechado = ''; if (doca) { doca.remove(); doca = null; } }
    if (sp && !doca && game && spFechado !== sp) {
      doca = el('div'); doca.id = 'spDoca'; const topo = el('div'), x = el('button', null, '✕'), f = document.createElement('iframe');
      x.type = 'button'; x.title = 'Esconder'; x.onclick = () => { spFechado = sp; doca.remove(); doca = null; };
      topo.append(el('b', null, alvo.k === 'n_dj' ? '♫ Spotify do DJ' : '♫ Spotify do lounge'), el('span', null, alvo.st.por ? 'por ' + alvo.st.por : ''), x);
      f.src = 'https://open.spotify.com/embed/' + sp + '?utm_source=generator&theme=0'; f.loading = 'lazy'; f.title = 'Spotify do lounge'; f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      doca.append(topo, f); game.append(doca);
      if (chamarDoca) destacaDoca();
    }
  },
  monta(corpo, m) {
    const agora = el('div', 'rd-toca'), abas = el('div', 'rd-abas'), pRadio = el('div', 'rd-pag'), pSp = el('div', 'rd-pag');
    const volu = el('label', 'rd-vol', 'Volume'), rg = el('input'), chips = el('div', 'rd-chips'), busca = el('input', 'rd-busca'), lista = el('div', 'rd-lista');
    rg.type = 'range'; rg.min = '0'; rg.max = '100'; rg.value = String(Math.round(vol * 100)); rg.oninput = () => { vol = rg.value / 100; store.set('radioVol', vol); som.volume = vol; volu.firstChild.textContent = 'Volume da rádio · ' + Math.round(vol * 100) + '%'; }; volu.append(rg);
    busca.placeholder = 'Buscar rádio pelo nome'; busca.maxLength = 40; busca.autocomplete = 'off';
    pRadio.append(chips, busca, lista);
    // ---- aba do Spotify ----
    // o tocador do Spotify fica no canto da tela, fora desta janela: ao escolher, a janela fecha e o tocador pisca
    const spIn = el('input', 'rd-busca'), spBt = bt('Colocar no lounge', 'ouro', () => { const v = linkSpotify(spIn.value); if (!v) { S.toast('Cole um link do Spotify: abra a música ou playlist, toque em Compartilhar e em Copiar link.', 6000); return; } poeSp(v); spIn.value = ''; }), sug = el('div', 'rd-lista');
    spIn.placeholder = 'Cole o link de uma playlist, álbum ou música'; spIn.maxLength = 200; spIn.autocomplete = 'off'; spIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') spBt.click(); });
    const linhaSp = el('div', 'rd-linha'); linhaSp.append(spIn, spBt);
    function poeSp(v) {
      const mesmo = spAtual === v && doca; spFechado = ''; chamarDoca = true; desliga(); m.st = { u: '', n: '', por: eu().name, sp: v }; publica(m);
      fechar(); if (mesmo) destacaDoca();
      S.toast('Pronto! O tocador do Spotify apareceu no canto da tela: aperte ▶ nele para a música começar.', 7000);
    }
    SUGESTOES.forEach(([nome, v]) => { const b = el('button'), t = el('div'); b.type = 'button'; t.append(el('b', null, nome), el('span', null, 'Playlist do Spotify')); b.append(el('i', null, '▶'), t); b.onclick = () => poeSp(v); sug.append(b); });
    const comoSp = el('p', 'rd-nota'); comoSp.append(el('b', null, 'Como funciona: '), 'escolha uma playlist ou cole um link e esta janela fecha sozinha. O tocador do Spotify aparece no canto da tela: aperte ▶ nele para tocar. Cada pessoa do lounge dá o play no dela. Com a conta do Spotify aberta no navegador toca a música inteira; sem conta, só prévias.');
    pSp.append(linhaSp, comoSp, sug);
    let aba = store.get('radioAba', 'radio') === 'sp' ? 'sp' : 'radio';
    const bR = el('button', null, 'Rádios'), bS = el('button', null, 'Spotify'); bR.type = bS.type = 'button';
    const troca = (a) => { aba = a; store.set('radioAba', a); bR.classList.toggle('on', a === 'radio'); bS.classList.toggle('on', a === 'sp'); pRadio.hidden = a !== 'radio'; pSp.hidden = a !== 'sp'; };
    bR.onclick = () => troca('radio'); bS.onclick = () => troca('sp'); abas.append(bR, bS);
    const volSp = el('p', 'rd-nota', 'O volume do Spotify é o do seu aparelho: o tocador do Spotify não deixa o site aumentar nem diminuir.');
    corpo.append(agora, volu, volSp, abas, pRadio, pSp); troca(m.st.sp ? 'sp' : aba);
    let atual = store.get('radioEstilo', 0) | 0, pedido = 0, espera = 0, itens = [];
    function carrega(q) {
      const n = ++pedido; lista.textContent = ''; lista.append(el('div', 'rd-vazio', 'Procurando rádios…'));
      radios(q).then((l) => { if (n !== pedido) return; itens = l; desenha(); }).catch(() => { if (n !== pedido) return; lista.textContent = ''; lista.append(el('div', 'rd-vazio', 'Não consegui falar com o catálogo de rádios agora. Tente de novo em instantes.')); });
    }
    function desenha() {
      lista.textContent = ''; if (!itens.length) { lista.append(el('div', 'rd-vazio', 'Nenhuma rádio encontrada. Tente outro estilo ou nome.')); return; }
      itens.forEach((r) => {
        const b = el('button', m.st.u === r.u ? 'on' : ''), t = el('div'); b.type = 'button'; t.append(el('b', null, r.n), el('span', null, r.d || 'Rádio online')); b.append(el('i', null, m.st.u === r.u ? '♫' : '▶'), t);
        b.onclick = () => { filaDe = m; filaRd = itens.slice(itens.indexOf(r) + 1, itens.indexOf(r) + 5); m.st = { u: r.u, n: r.n, por: eu().name, sp: '' }; liga(r.u); publica(m); try { fetch('https://' + r.s + '/json/url/' + encodeURIComponent(r.id)).catch(() => {}); } catch (e) {} };
        lista.append(b);
      });
    }
    ESTILOS.forEach(([nome, tag, pais], i) => { const b = el('button', i === atual ? 'on' : '', nome); b.type = 'button'; b.onclick = () => { atual = i; store.set('radioEstilo', i); busca.value = ''; [...chips.children].forEach((q, k) => q.classList.toggle('on', k === i)); carrega(Object.assign({ tag }, pais ? { countrycode: pais } : null)); }; chips.append(b); });
    busca.oninput = () => { clearTimeout(espera); const v = busca.value.trim(); espera = setTimeout(() => { if (v.length >= 2) { [...chips.children].forEach((q) => q.classList.remove('on')); carrega({ name: v }); } else if (!v) chips.children[atual].click(); }, 450); };
    const E0 = ESTILOS[atual] || ESTILOS[0]; carrega(Object.assign({ tag: E0[1] }, E0[2] ? { countrycode: E0[2] } : null));
    function pinta() {
      const st = m.st, ativo = !!(st.u || st.sp); agora.textContent = ''; agora.className = 'rd-toca' + (st.u && situacao === 'tocando' ? '' : ' mudo');
      const eq = el('div', 'eq'), t = el('div'); eq.append(el('s'), el('s'), el('s'), el('s'));
      const como = st.sp ? 'Spotify · dê o play no tocador do canto' : situacao === 'tocando' ? 'Tocando agora' : situacao === 'travado' ? 'O navegador segurou o som' : situacao === 'erro' ? 'Essa rádio não respondeu' : st.u ? 'Carregando a rádio…' : '';
      t.append(el('b', null, st.sp ? 'Seleção do Spotify' : st.u ? st.n : 'Nada tocando'), el('span', null, ativo ? como + (st.por ? ' · por ' + st.por : '') : 'Escolha uma rádio ou cole um link do Spotify'));
      agora.append(eq, t);
      if (st.u && situacao === 'travado') agora.append(bt('Ouvir', 'ouro', () => { som.play().catch(() => {}); }));
      if (ativo) agora.append(bt('Parar', 'verm', () => { desliga(); m.st = { u: '', n: '', por: '', sp: '' }; publica(m); }));
      volu.hidden = !!st.sp; volSp.hidden = !st.sp; if (document.activeElement !== rg) rg.value = String(Math.round(vol * 100)); volu.firstChild.textContent = 'Volume da rádio · ' + Math.round(vol * 100) + '%';
      if (itens.length) desenha();
    }
    painelRd = pinta;
    return { pinta, fecha() { painelRd = null; } };
  }
};

// sinuca e totó, o telão de vendas e as peças do xadrez ficam em outros arquivos, carregados depois deste
['portaria.js', 'planos.js', 'xadrez-pecas.js', 'jogos2.js', 'telao.js', 'reuniao.js', 'supremo.js', 'tutorial.js', 'voz.js', 'arquivos.js', 'fliperama.js', 'mural.js', 'equipe.js', 'campanhas.js', 'escritorios.js', 'tarefas-voz.js', 'objetos.js', 'vivos.js', 'termometro.js', 'agenda.js', 'escaninho.js', 'foto.js', 'editor-mapa.js', 'invisivel.js', 'topo.js', 'viagem.js', 'chamada.js', 'convite.js', 'guia.js', 'fotoja.js', 'uso.js', 'andar.js', 'gente.js', 'rosto.js', 'conversa.js'].forEach((f, i, l) => { const mais = document.createElement('script'); mais.src = f; mais.async = false; mais.onerror = () => {}; if (i === l.length - 1) mais.onload = mais.onerror = () => { window.SALINHA_MODULOS_OK = 1; }; document.head.append(mais); });
})();
