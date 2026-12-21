// Trigésima primeira rodada: o som de quem compartilha a tela (vídeo, música, apresentação) chega a quem está na conversa.
// O compartilhamento passa a pedir o áudio também; quando ele vem, é misturado com o microfone num só canal de voz
// (assim chega pela mesma conexão de sempre, com o volume e o "silenciar" de cada pessoa valendo para ele também).
const R = String.raw;
export const app = [
// a faixa de áudio enviada: a mistura (microfone + som da tela) quando existe, senão o microfone
[R`const curVideo = () => scrTrack || camTrack || null;`,
 R`const curVideo = () => scrTrack || camTrack || null;
let scrAudio = null, mix = null;
const curAudio = () => (mix && mix.track) || micTrack || null;
function ligaMix() {
  desligaMix(true);
  if (!scrAudio || scrAudio.readyState === 'ended') return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), dest = ac.createMediaStreamDestination();
    const tela = ac.createMediaStreamSource(new MediaStream([scrAudio])); tela.connect(dest);
    if (micTrack) ac.createMediaStreamSource(new MediaStream([micTrack])).connect(dest);   // microfone mudo = silêncio na mistura
    if (ac.state !== 'running') ac.resume().catch(() => {});
    mix = { ac, track: dest.stream.getAudioTracks()[0] };
  } catch (e) { mix = null; }
  trocaAudio();
}
function desligaMix(calado) {
  if (!mix) return; const m = mix; mix = null;
  try { m.track.stop(); } catch (e) {} try { m.ac.close(); } catch (e) {}
  if (!calado) trocaAudio();
}
function trocaAudio() {
  const a = curAudio();
  for (const p of peers.values()) if (p.pc && !p.parado && p.aSender) p.aSender.replaceTrack(a).catch(() => { if (p.pc) callPeer(p); });
}`],
[R`  if (!micTrack) { await initMic(); if (micTrack) for (const p of peers.values()) if (p.pc) callPeer(p); }`,
 R`  if (!micTrack) { await initMic(); if (micTrack) { if (scrAudio) ligaMix(); for (const p of peers.values()) if (p.pc) callPeer(p); } }`],
[R`  if (scrTrack) { scrTrack.stop(); scrTrack = null; }
  else {
    try { const s = await navigator.mediaDevices.getDisplayMedia({ video: true }); scrTrack = s.getVideoTracks()[0]; try { scrTrack.contentHint = 'detail'; } catch (e) {} scrTrack.onended = () => { scrTrack = null; pushVideo(); }; }
    catch (e) { return; }
  }
  pushVideo();`,
 R`  const paraSom = () => { if (scrAudio) { try { scrAudio.stop(); } catch (e) {} scrAudio = null; } desligaMix(); };
  if (scrTrack) { scrTrack.stop(); scrTrack = null; paraSom(); }
  else {
    let s;
    try { s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, systemAudio: 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'include' }); }
    catch (e) { try { s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }); } catch (e2) { return; } }
    scrTrack = s.getVideoTracks()[0]; try { scrTrack.contentHint = 'detail'; } catch (e) {}
    scrAudio = s.getAudioTracks()[0] || null;
    scrTrack.onended = () => { scrTrack = null; paraSom(); pushVideo(); };
    if (scrAudio) { scrAudio.onended = () => { scrAudio = null; desligaMix(); }; ligaMix(); toast('Compartilhando a tela com o som.', 3000); }
    else toast('A tela está indo sem som. Para mostrar um vídeo com som, compartilhe uma aba do navegador e deixe marcado "Compartilhar áudio da aba".', 8000);
  }
  pushVideo();`],
[R`    p.aSender = pc.addTransceiver(micTrack || 'audio', { direction: 'sendrecv' }).sender;`,
 R`    p.aSender = pc.addTransceiver(curAudio() || 'audio', { direction: 'sendrecv' }).sender;`],
[R`      if (micTrack) pc.addTrack(micTrack);
      if (v) pc.addTrack(v);`,
 R`      if (curAudio()) pc.addTrack(curAudio());
      if (v) pc.addTrack(v);`],
[R`  try { if (p.aSender) p.aSender.replaceTrack(micTrack || null).catch(() => {}); const v = curVideo();`,
 R`  try { if (p.aSender) p.aSender.replaceTrack(curAudio()).catch(() => {}); const v = curVideo();`],
];
