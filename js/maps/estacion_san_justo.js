window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Estación San Justo (Ramal Haedo–Temperley) · Feria de Libros Usados y Refugio
  function buildEstacionSanJusto() {
    const w = 18;
    const h = 14;
    const map = H.createMap(
      'estacion_san_justo',
      'Estación San Justo',
      'Ramal Haedo–Temperley · Feria de Libros Usados y Refugio',
      w, h,
      T.FLOOR_PLAZA,
      {
        isOutdoor: true,
        campusZone: { x: 22, y: 110 },
        defaultSpawn: { x: 9, y: 11, dir: DIR.UP }
      }
    );

    // Vías del tren al norte
    H.fillRect(map, 0, 0, w, 3, T.RAIL_BED);
    H.fillRect(map, 0, 1, w, 1, T.RAIL_TRACK);

    // Andén y calle sur
    H.fillRect(map, 0, 3, w, 8, T.FLOOR_PLAZA);
    H.fillRect(map, 0, 11, w, 1, T.SIDEWALK);
    H.fillRect(map, 0, 12, w, 2, T.ROAD);

    // Vallas laterales
    for (let y = 3; y <= 10; y++) {
      H.setTile(map, 0, y, T.FENCE);
      H.setTile(map, w - 1, y, T.FENCE);
    }

    // Feria de Libros Usados (izquierda)
    [2, 3, 4].forEach(function (bx) {
      H.addProp(map, bx, 4, PROP.BOOKSHELF, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'feria_libros',
          title: '📚 Feria de Libros Usados',
          text: 'Libros de estudio con boost inmediato y Vinilo Clásico para regalar.'
        }
      });
    });
    H.addLabel(map, 3.5, 3.1, 'FERIA DE LIBROS', { color: '#f5b82e', bg: 'rgba(32,22,12,0.9)', size: 8 });

    // Carrito de Churros & Café (derecha)
    [11, 12, 13].forEach(function (cx) {
      H.addProp(map, cx, 4, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'carrito_estacion',
          title: '🥐 Carrito de la Estación',
          text: 'Churros rellenos, chipá calentito y café al paso.'
        }
      });
    });
    H.addLabel(map, 12.5, 3.1, 'CHURROS & CAFÉ', { color: '#fff', bg: 'rgba(110,48,22,0.9)', size: 8 });

    H.addLabel(map, w / 2, 2.2, 'ESTACIÓN SAN JUSTO · ANDÉN', { color: '#f5b82e', bg: 'rgba(15,23,34,0.9)', size: 9 });

    // Bancos y faroles
    H.addProp(map, 6, 7, PROP.BENCH, { solid: true });
    H.addProp(map, 11, 7, PROP.BENCH, { solid: true });
    H.addProp(map, 2, 9, PROP.LAMP, { solid: true });
    H.addProp(map, 15, 9, PROP.LAMP, { solid: true });

    // 11º Pin Dorado UNLaM
    H.addProp(map, 15, 5, PROP.COLLECTIBLE_PIN, {
      interact: {
        action: 'collect_pin',
        pinId: 'pin_estacion',
        title: 'Pin UNLaM · Estación San Justo',
        text: '¡Encontraste el 11º pin dorado en el andén de San Justo!'
      }
    });

    // NPCs + Gatito Michi
    H.addNPC(map, {
      x: 3, y: 5,
      name: 'Don Jorge (Librero)',
      role: 'staff',
      action: 'shop',
      shop: 'feria_libros',
      activity: '📚 Libros Usados',
      chatter: ['¡Joyitas del ingreso!', '¡Vinilos clásicos!'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'silver', glasses: 'round', facialHair: 'mustache', topStyle: 'shirt', topColor: 'burgundy', backpack: false },
      dialog: '¡Pasá! Tengo libros usados que te suman estudio directo en Matemática, Geometría o Seminario, y vinilos de rock nacional.'
    });

    H.addNPC(map, {
      x: 12, y: 5,
      name: 'Pili (Churros & Café)',
      role: 'staff',
      action: 'shop',
      shop: 'carrito_estacion',
      activity: '🥐 Churros',
      chatter: ['¡Churros con DDL!', '¡Chipá calentito!'],
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'ponytail', hairColor: 'brown', topStyle: 'tshirt', topColor: 'coral', backpack: false },
      dialog: '¡Recién salidos! Churros con dulce de leche, chipá calentito y café bien cargado para arrancar el viaje.'
    });

    H.addNPC(map, {
      x: 8, y: 5,
      name: 'Mora (Cantautora)',
      role: 'student',
      kovacId: 'mora_tren',
      interactionKind: 'arcade_rhythm',
      activity: '🎵 Ritmo Andén',
      proximityRadius: 3.5,
      proximityText: '¿Seguís el ritmo en el andén?',
      chatter: ['♪ Do Mi Sol Do ♪', '¡Ronda 5 = logro!'],
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'hoodie', topColor: 'navy', backpack: true },
      dialog: '¡Hola! Estoy tocando acá en la estación. Si te prendés al juego Ritmo en el Andén ganás plata, energía y aplausos.'
    });

    H.addNPC(map, {
      x: 5, y: 8,
      name: 'Don Raúl (Refugio)',
      role: 'staff',
      interactionKind: 'adopt_pet',
      activity: '🐱 Adopción',
      proximityRadius: 3.5,
      proximityText: '¡Michi busca un hogar calentito!',
      chatter: ['¡Adoptá a Michi!'],
      gender: 'male',
      dir: DIR.RIGHT,
      config: { hairStyle: 'buzz', hairColor: 'silver', topStyle: 'shirt', topColor: 'unlam', backpack: false },
      dialog: 'Este gatito naranja siempre espera junto al banco del andén. Con $3.000 para comida y vacunas te lo llevás a vivir a tu depto.'
    });

    H.addNPC(map, {
      x: 6, y: 8,
      name: 'Michi (Gatito)',
      role: 'pet',
      spriteKind: 'cat',
      interactionKind: 'adopt_pet',
      activity: '🧡 Miau',
      proximityRadius: 3,
      proximityText: 'Miau~ *se frota*',
      chatter: ['Miau~', '*prrrr*'],
      gender: 'male',
      dir: DIR.LEFT,
      dialog: 'Miau~ Michi ronronea esperando irse a vivir a tu departamento.'
    });

    H.addNPC(map, {
      x: 14, y: 8,
      name: 'Enzo (Viajero)',
      role: 'student',
      activity: '🚂 Esperando tren',
      chatter: ['¿A qué hora pasa el Haedo?', 'Lindo andén'],
      gender: 'male',
      dir: DIR.DOWN,
      speed: 52,
      pause: 1.0,
      patrol: [{ x: 14, y: 8 }, { x: 14, y: 10 }],
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'hoodie', topColor: 'charcoal', backpack: true },
      dialog: 'Me encanta bajar en San Justo para comprar churros y revisar la feria de libros antes de cruzar al campus.'
    });

    // Paradas de colectivo (fila 12)
    H.addExitDoor(map, 6, 12, 'plaza_san_justo', 29, 14, DIR.LEFT, '🌳 PLAZA');
    H.addExitDoor(map, 9, 12, 'shopping_san_justo', 10, 12, DIR.UP, '🛍️ SHOPPING');
    H.addExitDoor(map, 12, 12, 'departamento', 7, 8, DIR.UP, '🏠 CASA');
    H.addExitDoor(map, 15, 12, 'parque_san_justo', 11, 13, DIR.UP, '🌳 PARQUE');
    map.portals.forEach(function (p) {
      if (p.targetScene === 'plaza_san_justo') p.useBusTo = 'plaza_san_justo';
      if (p.targetScene === 'shopping_san_justo') p.useBusTo = 'shopping_san_justo';
      if (p.targetScene === 'departamento') p.useBusTo = 'departamento';
      if (p.targetScene === 'parque_san_justo') p.useBusTo = 'parque_san_justo';
    });

    return map;
  }

  ns.Maps.buildEstacionSanJusto = buildEstacionSanJusto;
})(window.UNLaM);
