window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Pizzería & Bar El Farol · Peatonal Arieta, San Justo
  function buildBarSanJusto() {
    const w = 16;
    const h = 12;
    const map = H.createMap('bar_san_justo', 'Pizzería & Bar El Farol', 'Peatonal Arieta · San Justo · Pizza, turno laboral y citas', w, h, T.FLOOR_WOOD, {
      campusZone: { x: 22, y: 110 },
      defaultSpawn: { x: 8, y: 10, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_BRICK, T.FLOOR_WOOD);

    // Mostrador de la pizzería
    for (let x = 3; x <= 12; x++) {
      H.addProp(map, x, 2, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: { action: 'shop', shop: 'bar_el_farol', title: 'Pizzería & Bar El Farol', text: 'Pizza de muzzarella, fugazzeta rellena, limonada y picada.' }
      });
    }
    H.addProp(map, 13, 1, PROP.TV_STAND, { solid: true, interact: { title: 'TV del bar', text: 'Pasan el partido de la fecha y un resumen de deportes de La Matanza.' } });
    H.addProp(map, 1, 1, PROP.PLANT_POT, { solid: true });
    H.addProp(map, 14, 1, PROP.PLANT_POT, { solid: true });

    // Mesas
    [[3, 6], [6, 6], [10, 6], [13, 6], [3, 9], [13, 9]].forEach(function (pos) {
      H.addProp(map, pos[0], pos[1], PROP.CAFE_TABLE, { solid: true });
    });

    // Baño del bar
    H.fillRect(map, 14, 8, 1, 2, T.FLOOR_BATH);
    H.addProp(map, 14, 9, PROP.TOILET, {
      solid: true,
      interact: { action: 'toilet', title: 'Baño de El Farol', text: 'Usar el baño (100%).' }
    });
    H.addLabel(map, 14.5, 7.6, 'BAÑO', { color: '#9ee0ff', bg: 'rgba(15,23,34,0.8)', size: 8 });

    H.addLabel(map, w / 2, 1.2, 'PIZZERÍA EL FAROL · SAN JUSTO', {
      color: '#f5b82e',
      bg: 'rgba(92,28,22,0.9)',
      size: 10
    });

    // NPCs del bar
    H.addNPC(map, {
      x: 7, y: 3,
      name: 'Tano (Pizzero El Farol)',
      role: 'staff',
      kovacId: 'tano',
      interactionKind: 'bar_tano',
      activity: '🍕 Pizza / Turno',
      chatter: ['¡Sale muzza bien caliente!', '¿Buscás turno de mozo?'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'silver', facialHair: 'mustache', topStyle: 'tshirt', topColor: 'white', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Benvenuti a El Farol! Los fines de semana tenemos 20% OFF. ¿Venís a comer o te prendés a un turno?'
    });

    H.addNPC(map, {
      x: 3, y: 7,
      sitting: true,
      name: 'Majo (Graduada DIIT)',
      role: 'student',
      activity: '🎓 Egresada',
      chatter: ['¡Aguante el DIIT!', 'Se recibe el que insiste'],
      gender: 'female',
      dir: DIR.UP,
      config: { hairStyle: 'bun', hairColor: 'dkbrown', glasses: 'round', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: false },
      dialog: 'Ya me recibí en Ingeniería y todavía extraño El Farol. Consejo de oro: no dejes para mañana el ejercicio que podés practicar hoy (¡y cuidá las faltas!).'
    });

    H.addNPC(map, {
      x: 13, y: 7,
      sitting: true,
      name: 'Pablito (Cliente)',
      role: 'student',
      activity: '🍕 Cenando',
      chatter: ['La mejor fugazzeta de Arieta'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'hoodie', topColor: 'navy', backpack: true },
      dialog: 'Después de un día largo de cursada, venir por una fugazzeta acá te devuelve el alma al cuerpo.'
    });

    H.addNPC(map, {
      x: 5, y: 4,
      name: 'Juli (Moza)',
      role: 'staff',
      activity: '🍽️ Atendiendo',
      chatter: ['¡Enseguida sale la picada!'],
      gender: 'female',
      dir: DIR.RIGHT,
      speed: 52,
      pause: 0.9,
      patrol: [{ x: 5, y: 4 }, { x: 11, y: 4 }],
      config: { hairStyle: 'ponytail', hairColor: 'brown', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'jeans', backpack: false },
      dialog: 'Si necesitás un extra para los apuntes, pedile un turno de mozo/a al Tano.'
    });

    H.addExitDoor(map, 8, h - 1, 'plaza_san_justo', 25, 24, DIR.UP, 'SALIR A ARIETA');
    return map;
  }

  ns.Maps.buildBarSanJusto = buildBarSanJusto;
})(window.UNLaM);
