// Configuração da Salinha.
// Sem supabaseUrl/supabaseKey o app roda em modo demonstração
// (multiplayer só entre abas do mesmo navegador).
window.SALINHA_CONFIG = {
  supabaseUrl: "https://zatezrueqipewbipepet.supabase.co",
  supabaseKey: "sb_publishable_ZtXoNfuaEd5v9Guhksel0A_qKZAtYjV",
  // Pagamento dos planos (função do servidor que fala com a AZIRT). Vazio desliga o botão de assinar.
  pagamento: "salinha-azirt",
  // Para redes corporativas/4G restritas, adicione aqui um servidor TURN.
  iceServers: [
    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }
  ],
  // Mapas extras. Cada sala criada com b.room / b.zone vira uma chamada de voz própria.
  maps: [{
    id: "sede", name: "Sede", desc: "Mapa grande: escritórios, recepção, sala de jogos, reuniões, auditório, café, lounge e banheiros",
    w: 66, h: 44, theme: "office",
    build: function (b) {
      var T = b.T, n = 1;
      // Faixa de cima: dois escritórios, a sala de jogos, a recepção e um escritório pequeno
      var pisos = ["azul", "verde"];
      [0, 16].forEach(function (x0, i) {
        b.room("Escritório " + n++, x0, 0, 17, 12, [[x0 + 7, 11], [x0 + 8, 11]], pisos[i]);
        b.desks(x0 + 2, 3, 5); b.desks(x0 + 9, 3, 5); b.desks(x0 + 2, 7, 5); b.desks(x0 + 9, 7, 5);
        b.set(x0 + 15, 1, T.PLANT); b.set(x0 + 1, 1, T.CABINET); b.set(x0 + 1, 10, T.PRINTER); b.set(x0 + 15, 10, T.LAMP);
        b.fill(x0 + 3, 0, 3, 1, T.WINDOW); b.fill(x0 + 7, 0, 2, 1, T.BOARD); b.fill(x0 + 10, 0, 3, 1, T.WINDOW);
        b.fill(x0 + 7, 12, 2, 1, T.MAT); b.set(x0 + 4, 11, T.PICTURE); b.set(x0 + 12, 11, T.PICTURE);
      });
      b.room("Sala de jogos", 32, 0, 18, 12, [[39, 11], [40, 11]], "lilas"); b.fill(39, 12, 2, 1, T.MAT);
      b.fill(36, 0, 3, 1, T.WINDOW); b.set(33, 3, T.PUFF); b.set(34, 3, T.PUFF); b.set(43, 9, T.PUFF); b.set(46, 9, T.PUFF);
      b.set(48, 4, T.VENDING); b.set(48, 5, T.COOLER); b.set(33, 10, T.PLANT); b.set(48, 10, T.PLANT); b.set(36, 11, T.PICTURE); b.set(44, 11, T.PICTURE);
      b.room("Recepção", 49, 0, 9, 12, [[52, 11], [53, 11]], "areia"); b.fill(52, 12, 2, 1, T.MAT);
      b.fill(51, 4, 5, 1, T.COUNTER); b.set(53, 3, T.CHAIR); b.set(56, 1, T.PLANT);
      b.set(50, 8, T.SOFA); b.set(51, 8, T.TABLE); b.set(52, 8, T.SOFA); b.fill(54, 8, 2, 1, T.SOFA);
      b.set(50, 10, T.PLANT); b.set(56, 10, T.PLANT); b.set(55, 11, T.PICTURE);
      b.room("Escritório " + n++, 57, 0, 9, 12, [[61, 11], [62, 11]], "azul"); b.fill(61, 12, 2, 1, T.MAT);
      b.desks(59, 3, 4); b.desks(59, 7, 4);
      b.set(58, 1, T.CABINET); b.set(64, 1, T.PLANT); b.set(58, 10, T.PRINTER); b.set(64, 10, T.LAMP);
      b.fill(60, 0, 3, 1, T.WINDOW); b.set(59, 11, T.PICTURE);
      // Meio, à esquerda: duas salas de reunião
      b.room("Reunião A", 0, 16, 13, 7, [[6, 16]], "cinza"); b.meet(3, 19, 7); b.fill(8, 16, 3, 1, T.TV); b.fill(2, 16, 2, 1, T.BOARD);
      b.room("Reunião B", 0, 22, 13, 8, [[12, 26]], "rosa"); b.meet(3, 25, 7); b.fill(4, 22, 5, 1, T.TV); b.set(1, 28, T.PLANT); b.set(11, 23, T.COOLER);
      // Meio, à direita: auditório
      b.room("Auditório", 46, 16, 20, 14, [[46, 22], [46, 23]], "lilas"); b.fill(57, 16, 7, 1, T.TV); b.set(47, 17, T.PLANT); b.set(47, 28, T.PLANT);
      [18, 20, 22, 24, 26].forEach(function (y) { b.fill(49, y, 9, 1, T.CHAIR); });
      b.fill(60, 19, 4, 8, T.RUG); b.fill(64, 20, 1, 6, T.SHELF);
      // Praça central (aberta: conversa por proximidade)
      b.fill(16, 18, 7, 5, T.RUG); b.fill(17, 18, 5, 1, T.SOFA); b.fill(17, 22, 5, 1, T.SOFA); b.set(19, 20, T.TABLE);
      b.fill(36, 18, 7, 5, T.RUG); b.fill(37, 18, 5, 1, T.SOFA); b.fill(37, 22, 5, 1, T.SOFA); b.set(39, 20, T.TABLE);
      b.meet(28, 21, 3); b.fill(27, 17, 5, 1, T.COUNTER);
      [[16, 20], [22, 20], [36, 20], [42, 20], [19, 24], [39, 24]].forEach(function (p) { b.set(p[0], p[1], T.PUFF); });
      b.set(24, 17, T.LAMP); b.set(34, 17, T.LAMP); b.set(62, 30, T.COOLER); b.fill(63, 30, 2, 1, T.VENDING); b.set(1, 30, T.CABINET); b.set(2, 30, T.PRINTER);
      [[18, 26], [40, 26]].forEach(function (p) { b.set(p[0], p[1], T.TABLE); b.set(p[0] - 1, p[1], T.CHAIR); b.set(p[0] + 1, p[1], T.CHAIR); });
      // Faixa de baixo: café, lounge e mais um escritório
      b.room("Café", 0, 33, 22, 11, [[10, 33], [11, 33]], "areia"); b.fill(10, 32, 2, 1, T.MAT); b.set(14, 33, T.PICTURE); b.set(17, 33, T.PICTURE); b.set(19, 34, T.VENDING); b.set(18, 34, T.COOLER);
      b.fill(2, 34, 8, 1, T.SHELF); b.fill(2, 36, 8, 1, T.COUNTER);
      [[13, 37], [17, 37], [13, 40], [17, 40], [4, 40], [8, 40]].forEach(function (p) { b.set(p[0], p[1], T.TABLE); b.set(p[0] - 1, p[1], T.CHAIR); b.set(p[0] + 1, p[1], T.CHAIR); });
      b.room("Lounge", 21, 33, 23, 11, [[31, 33], [32, 33]], "verde"); b.fill(31, 32, 2, 1, T.MAT); b.fill(36, 33, 4, 1, T.TV); b.fill(24, 33, 3, 1, T.WINDOW); b.set(24, 38, T.PUFF); b.set(40, 38, T.PUFF); b.set(23, 36, T.LAMP); b.set(41, 36, T.LAMP);
      b.fill(26, 36, 13, 5, T.RUG); b.fill(27, 36, 11, 1, T.SOFA); b.fill(27, 40, 11, 1, T.SOFA); b.fill(30, 38, 5, 1, T.TABLE);
      b.room("Escritório " + n++, 43, 33, 13, 11, [[49, 33], [50, 33]], "azul"); b.fill(49, 32, 2, 1, T.MAT); b.fill(45, 33, 3, 1, T.BOARD); b.set(44, 34, T.CABINET); b.set(44, 42, T.PRINTER); b.set(54, 42, T.LAMP);
      b.desks(46, 36, 6); b.desks(46, 40, 6);
      // Banheiros: pia na frente, duas cabines no fundo (a divisória é parede)
      b.room("WC 1", 55, 33, 6, 11, [[56, 33]], "cinza"); b.set(58, 41, T.WALL); b.set(58, 42, T.WALL);
      b.room("WC 2", 60, 33, 6, 11, [[61, 33]], "cinza"); b.set(63, 41, T.WALL); b.set(63, 42, T.WALL);
      [[26, 19], [32, 19], [26, 24], [32, 24], [14, 17], [44, 17], [14, 28], [44, 28], [1, 13], [64, 13], [1, 31], [64, 31],
       [22, 34], [42, 34], [22, 42], [42, 42], [20, 42]].forEach(function (p) { b.set(p[0], p[1], T.PLANT); });
      b.spawn(53, 7); // todo mundo chega pela recepção (a porta dela dá para o pátio)
    }
  }, {
    id: "praia", name: "Praia", desc: "Até 20 pessoas: mar, píer, guarda-sóis, quiosques, vôlei, fogueira e rede",
    w: 66, h: 44, max: 20,
    theme: { floorA: "#ecd29b", floorB: "#e6ca90", zoneA: "#ecd29b", zoneB: "#e6ca90", wallTop: "#2f8fc9", wallFace: "#5cc3e0", rug: "#e5484d", sofa: "#4c8dff", chair: "#e9e4d6" },
    build: function (b) {
      // o mar, o píer, as pedras, os coqueiros e os quiosques são desenhados pelo cenário (cenario.js); aqui ficam só as conversas
      b.zone("Píer", 31, 2, 3, 8);
      b.zone("Quiosque", 3, 16, 9, 7);
      b.zone("Guarda-sol azul", 15, 13, 7, 6);
      b.zone("Guarda-sol vermelho", 24, 13, 7, 6);
      b.zone("Vôlei", 36, 19, 12, 9);
      b.zone("Fogueira", 52, 23, 6, 6);
      b.zone("Bar de coco", 45, 30, 10, 7);
      b.zone("Rede", 11, 30, 8, 5);
      b.spawn(33, 41);
    }
  }, {
    id: "restaurante", name: "Restaurante", desc: "Mesas com conversa própria, bar, reservado para jantar de negócios e cozinha",
    w: 34, h: 24,
    theme: { floorA: "#c99d6b", floorB: "#c0935f", zoneA: "#c99d6b", zoneB: "#c0935f", wallTop: "#43261f", wallFace: "#8a4b3c", rug: "#9c3b3b", sofa: "#9c3b3b", chair: "#6d4729" },
    build: function (b) {
      var T = b.T;
      b.room("Reservado", 0, 0, 11, 9, [[10, 4]], "rosa"); b.meet(2, 3, 7);
      b.set(1, 1, T.PLANT); b.set(9, 7, T.PLANT); b.set(5, 0, T.PICTURE);
      b.zone("Bar", 11, 1, 13, 7);
      b.fill(13, 4, 8, 1, T.COUNTER); [14, 16, 18, 20].forEach(function (x) { b.set(x, 5, T.CHAIR); });
      b.room("Cozinha", 24, 0, 10, 9, [[28, 8]], "cinza"); b.fill(27, 4, 4, 1, T.TABLE);
      // salão: quatro mesas para quatro (uma cadeira de cada lado) e cinco mesinhas para dois
      var n = 1;
      [1, 9, 17, 25].forEach(function (x0) {
        b.zone("Mesa " + n++, x0, 10, 6, 5);
        b.set(x0 + 3, 12, T.TABLE); [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) { b.set(x0 + 3 + d[0], 12 + d[1], T.CHAIR); });
      });
      [1, 7, 12, 17, 22].forEach(function (x0) {
        b.zone("Mesa " + n++, x0, 16, 5, 4);
        b.set(x0 + 2, 17, T.TABLE); b.set(x0 + 1, 17, T.CHAIR); b.set(x0 + 3, 17, T.CHAIR);
      });
      b.set(4, 8, T.PICTURE); b.set(8, 8, T.PICTURE); b.set(26, 8, T.PICTURE); b.set(31, 8, T.PICTURE);
      [[1, 15], [32, 9], [32, 20], [12, 20], [21, 20], [1, 21]].forEach(function (p) { b.set(p[0], p[1], T.PLANT); });
      // entrada
      b.set(16, 23, T.FLOOR); b.set(17, 23, T.FLOOR); b.fill(16, 22, 2, 1, T.MAT);
      b.spawn(16, 21);
    }
  }, {
    id: "lanhouse", name: "Lan house", desc: "PCs gamer em dois times, fliperama, sinuca, videogame no sofá e balcão de lanches",
    w: 32, h: 20,
    theme: { floorA: "#2d3044", floorB: "#292b3e", zoneA: "#33364d", zoneB: "#2f3247", wallTop: "#14151f", wallFace: "#2b2e4a", rug: "#3a3f6b", sofa: "#6a5ae0", chair: "#2a2d36" },
    build: function (b) {
      var T = b.T;
      b.room("Time Azul", 0, 0, 17, 10, [[7, 9], [8, 9]], "azul"); b.desks(2, 2, 10); b.desks(2, 6, 10);
      b.room("Time Vermelho", 16, 0, 16, 10, [[23, 9], [24, 9]], "rosa"); b.desks(18, 2, 10); b.desks(18, 6, 10);
      b.set(1, 8, T.PLANT); b.set(30, 8, T.PLANT); b.set(14, 8, T.COOLER); b.set(17, 8, T.COOLER);
      b.zone("Fliperama", 10, 11, 12, 7);
      b.zone("Videogame", 23, 11, 8, 7); b.fill(25, 15, 4, 1, T.SOFA); b.set(24, 15, T.PUFF); b.set(29, 15, T.PUFF);
      b.zone("Balcão", 1, 11, 8, 7); b.fill(2, 13, 3, 1, T.COUNTER);
      [[3, 16], [6, 16]].forEach(function (p) { b.set(p[0], p[1], T.TABLE); b.set(p[0] - 1, p[1], T.CHAIR); b.set(p[0] + 1, p[1], T.CHAIR); });
      [[1, 18], [30, 18], [9, 18], [22, 18]].forEach(function (p) { b.set(p[0], p[1], T.PLANT); });
      b.set(15, 19, T.FLOOR); b.set(16, 19, T.FLOOR); b.fill(15, 18, 2, 1, T.MAT);
      b.spawn(15, 17);
    }
  }, {
    id: "cobertura", name: "Cobertura", desc: "Festa no alto do prédio: pista com DJ, piscina, bar, palco e lounges com a cidade acesa atrás",
    w: 50, h: 32,
    theme: { floorA: "#6d7391", floorB: "#676d8a", zoneA: "#6d7391", zoneB: "#676d8a", wallTop: "#23244a", wallFace: "#3a3868", rug: "#3a3f6b", sofa: "#e9e0cc", chair: "#9a2f4f" },
    build: function (b) {
      b.zone("Piscina", 1, 7, 16, 11); b.zone("Pista", 19, 8, 12, 9); b.zone("Bar", 33, 7, 16, 9); b.zone("Lounge", 33, 18, 9, 8); b.zone("Lounge rosa", 42, 19, 7, 6); b.zone("Fotos", 36, 26, 11, 4); b.zone("Palco", 1, 20, 16, 11);
      b.spawn(24, 28);
    }
  }, {
    id: "parque", name: "Parque", desc: "Gramado com lago e ponte, fonte, coreto, piquenique, jardim e café ao ar livre",
    w: 56, h: 38,
    theme: { floorA: "#7cc06a", floorB: "#76b964", zoneA: "#7cc06a", zoneB: "#76b964", wallTop: "#3f7a3f", wallFace: "#5a9a50", rug: "#d9c19a", sofa: "#a8643a", chair: "#a8643a" },
    build: function (b) {
      b.zone("Fonte", 23, 14, 10, 9); b.zone("Coreto", 4, 3, 18, 12); b.zone("Café do parque", 41, 3, 13, 11); b.zone("Piquenique", 3, 24, 11, 12); b.zone("Jardim", 15, 25, 9, 9); b.zone("Lago", 34, 22, 19, 13);
      b.spawn(27, 25);
    }
  }]
};
// Chegada de viagem: este arquivo é o primeiro a rodar, então é ele que troca a capa lisa pela imagem do mapa de destino.
(function () {
  try {
    var c = document.getElementById("viagemCapa"), v = c && JSON.parse(sessionStorage.getItem("salinha.viagem") || "null");
    if (!v || !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v.im || "")) return;
    c.style.background = '#14163a url("' + v.im + '") center / cover no-repeat';
    [].forEach.call(c.children, function (q) { if (!q.textContent) return; q.style.padding = "8px 20px"; q.style.borderRadius = "14px"; q.style.background = "rgba(18,15,44,.82)"; q.style.opacity = "1"; });
  } catch (e) {}
})();
// Segurança: todo pedido ao servidor da Salinha leva a sessão de quem está logado. O servidor confere quem é e se a pessoa entrou no prédio.
(function salinhaSessao() {
  var C = window.SALINHA_CONFIG, vai = window.fetch; if (!C || !C.supabaseUrl || !C.supabaseKey || !vai) return;
  var base = C.supabaseUrl, chave = 'Bearer ' + C.supabaseKey, fn = /^\/functions\/v1\/salinha-(resumo|turn|campanhas|mural|arquivo|meta\/sincronizar)(?:[?\/]|$)/;
  var espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  async function sessao() {
    var s = null; try { s = JSON.parse(localStorage.getItem('salinha-conta') || 'null'); } catch (e) {}
    if (!s || !s.access_token) return null;
    if (!s.expires_at || s.expires_at * 1000 > Date.now() + 30000) return s.access_token;
    for (var i = 0; i < 20 && !window.SALINHA_CONTA; i++) await espera(100);      // venceu: o menu da conta renova
    try { return window.SALINHA_CONTA ? await Promise.race([window.SALINHA_CONTA.token(), espera(3000).then(function () { return null; })]) : null; } catch (e) { return null; }
  }
  window.fetch = async function (u, o) {
    var url = typeof u === 'string' ? u : (u && (u.url || u.href)) || '', resto = url.indexOf(base) === 0 ? url.slice(base.length) : '';
    if (!resto || typeof u !== 'string' || !(resto.indexOf('/rest/v1/rpc/salinha_') === 0 || fn.test(resto))) return vai.apply(window, arguments);
    var h = new Headers((o && o.headers) || {}), a = h.get('authorization'); if (a && a !== chave) return vai.apply(window, arguments);
    var t = await sessao(); if (!t) return vai.call(window, u, o);
    h.set('authorization', 'Bearer ' + t); var r = await vai.call(window, u, Object.assign({}, o, { headers: h }));
    return r.status === 401 ? vai.call(window, u, o) : r;
  };
})();
