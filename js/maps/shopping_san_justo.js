window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // San Justo Shopping · Ruta 3 & Arieta
  function buildShoppingSanJusto() {
    const w = 20;
    const h = 14;
    const map = H.createMap(
      'shopping_san_justo',
      'San Justo Shopping',
      'Ruta 3 & Arieta · Cine, Patio de Comidas y Tienda Tech',
      w, h,
      T.FLOOR_TILE_LIGHT,
      {
        campusZone: { x: 22, y: 110 },
        defaultSpawn: { x: 10, y: 12, dir: DIR.UP }
      }
    );

    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_TILE_LIGHT);

    // Cine San Justo (arriba izquierda)
    H.fillRect(map, 2, 2, 6, 3, T.FLOOR_CARPET_RED);
    H.addProp(map, 4, 3, PROP.RECEPTION, {
      solid: true,
      interact: {
        action: 'shopping_cinema',
        title: '🎬 Cine San Justo',
        text: 'Ver el estreno del día (-$2.200, +45% energía, 90 min).'
      }
    });
    H.addProp(map, 5, 3, PROP.RECEPTION, {
      solid: true,
      interact: {
        action: 'shopping_cinema',
        title: '🎬 Cine San Justo',
        text: 'Ver el estreno del día (-$2.200, +45% energía, 90 min).'
      }
    });
    H.addLabel(map, 5, 1.3, 'CINE SAN JUSTO', { color: '#fff', bg: 'rgba(130,22,40,0.9)', size: 9 });

    // Patio de Comidas (arriba derecha)
    [12, 13, 14, 15, 16].forEach(function (kx) {
      H.addProp(map, kx, 2, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'shopping_food',
          title: 'Patio de Comidas · Shopping',
          text: 'Hamburguesas, papas cheddar, licuado, brownie y Peluche del Shopping.'
        }
      });
    });
    H.addProp(map, 13, 6, PROP.CAFE_TABLE, { solid: true });
    H.addProp(map, 16, 6, PROP.CAFE_TABLE, { solid: true });
    H.addLabel(map, 14.5, 1.2, 'PATIO DE COMIDAS', { color: '#f5b82e', bg: 'rgba(20,30,48,0.9)', size: 9 });

    // Tienda Tech & Campus (abajo izquierda)
    [2, 3, 4].forEach(function (tx) {
      H.addProp(map, tx, 8, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'shopping_tech',
          title: 'Tienda Tech & Campus',
          text: 'Powerbank (+25% paga), Zapatillas (+18% vel.) y Reloj Smart (+12s examen).'
        }
      });
    });
    H.addLabel(map, 3.5, 7.2, 'TIENDA TECH', { color: '#7ef9ff', bg: 'rgba(12,24,42,0.9)', size: 8 });

    // Puesto Ruleta de Premios (centro)
    H.addProp(map, 9, 6, PROP.TV_STAND, {
      solid: true,
      interact: {
        action: 'shopping_wheel',
        title: '🎡 Ruleta del Shopping',
        text: '1 tirada gratis por día con premios al azar (plata, energía o peluche).'
      }
    });
    H.addLabel(map, 9.5, 5.1, 'RULETA GRATIS', { color: '#f5b82e', bg: 'rgba(62,20,76,0.9)', size: 8 });

    // Baño
    H.fillRect(map, 18, 10, 1, 2, T.FLOOR_BATH);
    H.addProp(map, 18, 11, PROP.TOILET, {
      solid: true,
      interact: { action: 'toilet', title: 'Baño del Shopping', text: 'Usar el baño (100%).' }
    });
    H.addLabel(map, 18.5, 9.5, 'BAÑO', { color: '#9ee0ff', bg: 'rgba(15,23,34,0.8)', size: 8 });

    // 10º Pin Dorado UNLaM
    H.addProp(map, 2, 11, PROP.COLLECTIBLE_PIN, {
      interact: {
        action: 'collect_pin',
        pinId: 'pin_shopping',
        title: 'Pin UNLaM · San Justo Shopping',
        text: '¡Encontraste el 10º pin dorado escondido en el Shopping!'
      }
    });

    // 6 NPCs
    H.addNPC(map, {
      x: 4, y: 4,
      name: 'Sofi (Boletería Cine)',
      role: 'staff',
      kovacId: 'sofi_cine',
      interactionKind: 'shopping_cinema',
      activity: '🎬 Estrenos',
      proximityRadius: 3.5,
      proximityText: '¡Hoy hay estreno en Cine San Justo!',
      chatter: ['¿Con pochoclos?', '¡Salas climatizadas!'],
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'wavy', hairColor: 'brown', topStyle: 'shirt', topColor: 'burgundy', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Bienvenidos a Cine San Justo! Por $2.200 te metés a ver el estreno del día y salís con +45% de energía.'
    });

    H.addNPC(map, {
      x: 14, y: 3,
      name: 'Vero (Patio de Comidas)',
      role: 'staff',
      action: 'shop',
      shop: 'shopping_food',
      activity: '🍔 Combos',
      chatter: ['¡20% OFF finde!', '¡Probá el brownie!'],
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Pasá por el Patio de Comidas! Combos, papas con cheddar, licuados y el Peluche del Shopping para regalar.'
    });

    H.addNPC(map, {
      x: 3, y: 9,
      name: 'Dami (Tienda Tech)',
      role: 'staff',
      action: 'shop',
      shop: 'shopping_tech',
      activity: '⚡ Gadgets',
      chatter: ['¡Powerbank y Reloj Smart!', '¡Zapatillas Pro!'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'navy', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Acá tenés tecnología útil para la cursada! Powerbank, Zapatillas Running Pro y el Reloj Inteligente.'
    });

    H.addNPC(map, {
      x: 10, y: 6,
      name: 'Beto (Ruleta Shopping)',
      role: 'staff',
      interactionKind: 'shopping_wheel',
      activity: '🎡 Ruleta',
      proximityRadius: 3.5,
      proximityText: '¡Tirada gratis de hoy disponible!',
      chatter: ['¡Girá y ganá!', '¡Hoy sale peluche!'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'curly', hairColor: 'dkbrown', topStyle: 'tshirt', topColor: 'mustard', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Una tirada gratis por día en la Ruleta del Shopping! Plata, energía, peluche de regalo o pts de estudio.'
    });

    H.addNPC(map, {
      x: 13, y: 7,
      sitting: true,
      name: 'Matu (Shopping)',
      role: 'student',
      activity: '🍔 Almorzando',
      chatter: ['¡Tremendas las papas!'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: 'El combo doble cheddar te resuelve el hambre por toda la tarde de cursada.'
    });

    H.addNPC(map, {
      x: 16, y: 7,
      sitting: true,
      name: 'Carla (Shopping)',
      role: 'student',
      activity: '🎬 Cine',
      chatter: ['¡Qué buen estreno!'],
      gender: 'female',
      dir: DIR.UP,
      config: { hairStyle: 'long', hairColor: 'black', topStyle: 'tshirt', topColor: 'lilac', backpack: true },
      dialog: 'Con unos amigos organizamos salida de cine por KovacApp y salimos re manija.'
    });

    // Salidas en colectivo (borde sur)
    H.addExitDoor(map, 8, h - 1, 'plaza_san_justo', 29, 14, DIR.LEFT, '🌳 PLAZA');
    H.addExitDoor(map, 10, h - 1, 'campus_exterior', 24, 108, DIR.UP, '🚌 UNLaM');
    H.addExitDoor(map, 12, h - 1, 'departamento', 7, 8, DIR.UP, '🏠 CASA');
    H.addExitDoor(map, 14, h - 1, 'estacion_san_justo', 9, 11, DIR.UP, '🚂 ESTACIÓN');
    map.portals.forEach(function (p) {
      if (p.targetScene === 'plaza_san_justo') p.useBusTo = 'plaza_san_justo';
      if (p.targetScene === 'campus_exterior') p.useBusTo = 'campus_exterior';
      if (p.targetScene === 'departamento') p.useBusTo = 'departamento';
      if (p.targetScene === 'estacion_san_justo') p.useBusTo = 'estacion_san_justo';
    });

    return map;
  }

  ns.Maps.buildShoppingSanJusto = buildShoppingSanJusto;
})(window.UNLaM);
