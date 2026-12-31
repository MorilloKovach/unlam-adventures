window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Parque & Polideportivo San Justo · Mesas de Truco, Choripán y Freestyle
  function buildParqueSanJusto() {
    const w = 22;
    const h = 16;
    const map = H.createMap(
      'parque_san_justo',
      'Parque & Polideportivo San Justo',
      'Mesas de Truco, Choripán al Paso y Glorieta Freestyle',
      w, h,
      T.GRASS,
      {
        isOutdoor: true,
        campusZone: { x: 22, y: 110 },
        defaultSpawn: { x: 11, y: 13, dir: DIR.UP }
      }
    );

    // Calles y vereda sur
    H.fillRect(map, 0, 14, w, 2, T.ROAD);
    H.fillRect(map, 0, 13, w, 1, T.SIDEWALK);

    // Cerco perimetral
    for (let x = 0; x < w; x++) H.setTile(map, x, 0, T.FENCE);
    for (let y = 0; y < 13; y++) {
      H.setTile(map, 0, y, T.FENCE);
      H.setTile(map, w - 1, y, T.FENCE);
    }

    // Caminos en cruz y glorieta central
    H.fillRect(map, 2, 6, 18, 2, T.PATH_STONE);
    H.fillRect(map, 10, 2, 2, 11, T.PATH_STONE);
    H.fillRect(map, 8, 5, 6, 4, T.FLOOR_PLAZA);

    // Mesas de Truco Argentino (izquierda)
    H.addProp(map, 4, 5, PROP.CAFE_TABLE, {
      solid: true,
      interact: {
        action: 'minigame_truco',
        title: '🃏 Mesa de Truco Argentino',
        text: 'Jugá una mano a 3 rondas con cartas españolas contra El Cabezón.'
      }
    });
    H.addProp(map, 4, 8, PROP.CAFE_TABLE, {
      solid: true,
      interact: {
        action: 'minigame_truco',
        title: '🃏 Mesa de Truco Argentino',
        text: 'Jugá una mano a 3 rondas con cartas españolas contra El Cabezón.'
      }
    });
    H.addLabel(map, 4.5, 4, 'MESAS DE TRUCO', { color: '#f5b82e', bg: 'rgba(20,30,48,0.9)', size: 8 });

    // Parrilla Don Tito (arriba derecha)
    [15, 16, 17].forEach(function (px) {
      H.addProp(map, px, 3, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'parrilla_parque',
          title: '🍖 Parrilla Don Tito',
          text: 'Choripán completo, sándwich de bondiola, empanadas y Mate Imperial.'
        }
      });
    });
    H.addLabel(map, 16.5, 2.1, 'PARRILLA DON TITO', { color: '#fff', bg: 'rgba(110,36,18,0.92)', size: 8 });

    // Glorieta de Freestyle (centro)
    H.addProp(map, 11, 6, PROP.PODIUM, {
      solid: true,
      interact: {
        action: 'freestyle_battle',
        title: '🎤 Batalla de Freestyle',
        text: 'Competí en 3 versos improvisados con Klan sobre la UNLaM y San Justo.'
      }
    });
    H.addLabel(map, 11, 4.4, 'GLORIETA FREESTYLE', { color: '#ffcf70', bg: 'rgba(42,18,58,0.9)', size: 8 });

    // Árboles, bancos y faroles
    [[2, 2], [7, 2], [13, 2], [19, 2], [2, 10], [19, 7]].forEach(function (tr) {
      H.addProp(map, tr[0], tr[1], PROP.TREE, { solid: true });
    });
    [[8, 9], [13, 9]].forEach(function (b) {
      H.addProp(map, b[0], b[1], PROP.BENCH, { solid: true });
    });
    [[7, 5], [14, 5], [7, 12], [16, 12]].forEach(function (l) {
      H.addProp(map, l[0], l[1], PROP.LAMP, { solid: true });
    });

    // 12º Pin Dorado UNLaM
    H.addProp(map, 19, 10, PROP.COLLECTIBLE_PIN, {
      interact: {
        action: 'collect_pin',
        pinId: 'pin_parque',
        title: 'Pin UNLaM · Parque San Justo',
        text: '¡Encontraste el 12º pin dorado en el Parque & Polideportivo!'
      }
    });

    // 5 NPCs
    H.addNPC(map, {
      x: 5, y: 5,
      name: 'El Cabezón (Truco)',
      role: 'student',
      kovacId: 'cabezon_truco',
      interactionKind: 'arcade_truco',
      activity: '🃏 Truco',
      proximityRadius: 3.5,
      proximityText: '¿Sale una manito de Truco?',
      chatter: ['¡Envido está primero!', '¡Te canto Truco!'],
      gender: 'male',
      dir: DIR.LEFT,
      config: { hairStyle: 'buzz', hairColor: 'dkbrown', facialHair: 'mustache', topStyle: 'tshirt', topColor: 'unlam', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Sentate campeón/a! Jugamos una mano a 3 rondas con cartas españolas. Si te animás, ¡cantá Truco para duplicar el premio!'
    });

    H.addNPC(map, {
      x: 16, y: 4,
      name: 'Don Tito (Parrillero)',
      role: 'staff',
      action: 'shop',
      shop: 'parrilla_parque',
      activity: '🍖 Choripán',
      chatter: ['¡Bondiola recién salida!', '¡Con chimi picante!'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'silver', facialHair: 'beard', topStyle: 'tshirt', topColor: 'white', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Acercate al humo! Choripán completo, bondiola a la parrilla y el Mate Imperial de calabaza para regalar.'
    });

    H.addNPC(map, {
      x: 10, y: 7,
      name: 'Klan (Freestyler)',
      role: 'student',
      kovacId: 'klan_free',
      interactionKind: 'freestyle_battle',
      activity: '🎤 Freestyle',
      proximityRadius: 3.5,
      proximityText: '¿Te animás a tirar 3 barras?',
      chatter: ['¡Rima en San Justo!', '¡Agarrá el mic!'],
      gender: 'male',
      dir: DIR.RIGHT,
      config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'hoodie', topColor: 'charcoal', bottomStyle: 'joggers', backpack: false },
      dialog: '¡Acá en la glorieta mandan las rimas! Meté 2 de 3 versos en la batalla y te llevás plata, energía y el respeto del parque.'
    });

    H.addNPC(map, {
      x: 13, y: 8,
      sitting: true,
      name: 'Bauti (Mateando)',
      role: 'student',
      activity: '🧉 Mateando',
      chatter: ['¡Qué paz este parque!'],
      gender: 'male',
      dir: DIR.LEFT,
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: 'Me encanta venir los findes a ver las batallas de freestyle y jugar unas manos de Truco con El Cabezón.'
    });

    H.addNPC(map, {
      x: 7, y: 11,
      name: 'Sofi M. (Corriendo)',
      role: 'athlete',
      activity: '🏃 Trote',
      chatter: ['¡Una vuelta más!', 'Cardio del parque'],
      gender: 'female',
      dir: DIR.RIGHT,
      speed: 72,
      pause: 0.5,
      patrol: [{ x: 7, y: 11 }, { x: 16, y: 11 }],
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'joggers', backpack: false },
      dialog: '¡El mejor circuito de San Justo para despejar la cabeza entre parciales!'
    });

    // Paradas de colectivo (fila 14)
    H.addExitDoor(map, 8, 14, 'plaza_san_justo', 29, 14, DIR.LEFT, '🌳 PLAZA');
    H.addExitDoor(map, 11, 14, 'campus_exterior', 24, 108, DIR.UP, '🚌 UNLaM');
    H.addExitDoor(map, 14, 14, 'estacion_san_justo', 9, 11, DIR.UP, '🚂 ESTACIÓN');
    map.portals.forEach(function (p) {
      if (p.targetScene === 'plaza_san_justo') p.useBusTo = 'plaza_san_justo';
      if (p.targetScene === 'campus_exterior') p.useBusTo = 'campus_exterior';
      if (p.targetScene === 'estacion_san_justo') p.useBusTo = 'estacion_san_justo';
    });

    return map;
  }

  ns.Maps.buildParqueSanJusto = buildParqueSanJusto;
})(window.UNLaM);
