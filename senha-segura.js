// Senha que já vazou em outros sites não pode ser usada aqui. Consulta a lista pública do Have I Been Pwned (Pwned Passwords).
// A senha nunca sai do aparelho: vai só um pedacinho (5 letras) do código embaralhado dela, e a comparação é feita aqui.
// Se a lista não responder em 3 segundos, a pessoa segue normalmente.
window.senhaVazou = function (senha) {
  if (!senha || !window.crypto || !crypto.subtle || !window.fetch) return Promise.resolve(false);
  var busca = crypto.subtle.digest('SHA-1', new TextEncoder().encode(senha)).then(function (b) {
    var h = Array.from(new Uint8Array(b)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase(), fim = h.slice(5);
    return fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), { headers: { 'Add-Padding': 'true' }, credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      return t.split('\n').some(function (l) { var p = l.trim().split(':'); return p[0] === fim && Number(p[1]) > 0; });
    });
  }).catch(function () { return false; });
  return Promise.race([busca, new Promise(function (ok) { setTimeout(function () { ok(false); }, 3000); })]);
};
