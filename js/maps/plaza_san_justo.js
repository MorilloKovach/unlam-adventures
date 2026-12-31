window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Plaza General San Martín de San Justo · Peatonal Arieta
  function buildPlazaSanJusto() {
    const W = 34;
    const H_MAP = 28;
    const map = H.createMap(
      'plaza_san_justo',
      'Plaza de San Justo',
      'Plaza Gral. San Martín · Peatonal Arieta',
      W, H_MAP,
      T.GRASS,
      {
        isOutdoor: true,
        campusZone: { x: 22, y: 110 },
        defaultSpawn: { x: 29, y: 14, dir: DIR.LEFT }
      }
    );

    // Calles perimetrales (Villegas, Arieta, Almafuerte, Yrigoyen)
    H.fillRect(map, 0, 0, W, 2, T.ROAD);
    H.fillRect(map, 0, H_MAP - 2, W, 2, T.ROAD);
    H.fillRect(map, 0, 0, 2, H_MAP, T.ROAD);
    H.fillRect(map, W - 2, 0, 2, H_MAP, T.ROAD);

    // Veredas perimetrales
    H.fillRect(map, 2, 2, W - 4, 1, T.SIDEWALK);
    H.fillRect(map, 2, H_MAP - 3, W - 4, 1, T.SIDEWALK);
    H.fillRect(map, 2, 2, 1, H_MAP - 4, T.SIDEWALK);
    H.fillRect(map, W - 3, 2, 1, H_MAP - 4, T.SIDEWALK);

    // Fachadas simbólicas (no bloquean la plaza ni las paradas)
    H.fillRect(map, 11, 0, 12, 2, T.WALL_EXT);
    for (let wx = 12; wx < 22; wx += 2) H.setTile(map, wx, 1, T.WALL_WINDOW);
    H.addLabel(map, 17, 1, 'CATEDRAL DE SAN JUSTO', { color: '#fff', bg: 'rgba(20,28,42,0.88)', size: 9 });

    H.fillRect(map, 0, 10, 2, 8, T.WALL_WHITE);
    H.addLabel(map, 3.6, 10.5, 'MUNICIPALIDAD', { color: '#111827', bg: 'rgba(255,255,255,0.85)', size: 8 });

    // Caminos interiores en cruz y explanada central
    H.fillRect(map, 3, 13, 28, 2, T.PATH_STONE);
    H.fillRect(map, 16, 3, 2, 22, T.PATH_STONE);
    H.fillRect(map, 13, 11, 8, 6, T.FLOOR_PLAZA);

    // Diagonales suaves de baldosa
    for (let i = 0; i < 6; i++) {
      H.setTile(map, 6 + i, 5 + i, T.PATH_STONE);
      H.setTile(map, 7 + i, 5 + i, T.PATH_STONE);
      H.setTile(map, 27 - i, 5 + i, T.PATH_STONE);
      H.setTile(map, 26 - i, 5 + i, T.PATH_STONE);
      H.setTile(map, 6 + i, 22 - i, T.PATH_STONE);
      H.setTile(map, 7 + i, 22 - i, T.PATH_STONE);
      H.setTile(map, 27 - i, 22 - i, T.PATH_STONE);
      H.setTile(map, 26 - i, 22 - i, T.PATH_STONE);
    }

    // Canteros de flores
    H.fillRect(map, 14, 12, 1, 1, T.FLOWER_BED);
    H.fillRect(map, 19, 12, 1, 1, T.FLOWER_BED);
    H.fillRect(map, 14, 15, 1, 1, T.FLOWER_BED);
    H.fillRect(map, 19, 15, 1, 1, T.FLOWER_BED);

    // Monumento central (fuente + mástil)
    H.addProp(map, 16, 13, PROP.FOUNTAIN, {
      solid: true,
      interact: { title: 'Monumento Plaza San Martín', text: 'El corazón de San Justo. Punto de encuentro de estudiantes, músicos y vecinos.' }
    });
    H.addProp(map, 17, 13, PROP.FLAG_UNLAM, { solid: true });
    H.addLabel(map, 17, 11.7, 'PLAZA SAN MARTÍN', { color: '#f5b82e', bg: 'rgba(0,62,36,0.9)', size: 9 });

    // Peatonal Arieta · Kiosco & Heladería
    H.fillRect(map, 13, 21, 8, 4, T.FLOOR_PLAZA);
    [15, 16, 17].forEach(function (kx) {
      H.addProp(map, kx, 22, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'kiosco_plaza',
          title: 'Kiosco & Heladería La Peatonal',
          text: 'Alfajores, facturas, café al paso, helados y Termo y Mate UNLaM.'
        }
      });
    });
    H.addLabel(map, 16.5, 24.5, 'PEATONAL ARIETA · KIOSCO LA PEATONAL', { color: '#fff', bg: 'rgba(130,38,72,0.88)', size: 9 });

    // Dispenser de agua caliente y cartelera
    H.addProp(map, 13, 15, PROP.WATER_DISPENSER, {
      solid: true,
      interact: { action: 'water_dispenser', title: 'Dispenser de Agua Caliente', text: 'Recargá tu termo para unos mates en la plaza.' }
    });
    H.addProp(map, 26, 12, PROP.NOTICE_BOARD, {
      solid: true,
      interact: { action: 'notice_board', title: 'Cartelera San Justo', text: 'Avisos de la plaza, la facu y KovacApp.' }
    });
    H.addProp(map, 6, 8, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_plaza', title: 'Pin UNLaM · Plaza San Justo', text: '¡Encontraste el pin dorado escondido en la Plaza!' }
    });

    // Bancos, faroles y árboles
    [[11, 12], [21, 12], [12, 16], [20, 16]].forEach(function (b) {
      H.addProp(map, b[0], b[1], PROP.BENCH, { solid: true });
    });
    [[13, 9], [21, 9], [13, 17], [21, 17], [27, 15], [7, 12]].forEach(function (l) {
      H.addProp(map, l[0], l[1], PROP.LAMP, { solid: true });
    });
    [[5, 5], [8, 6], [26, 5], [28, 7], [5, 21], [27, 21], [5, 16], [28, 19]].forEach(function (tr) {
      H.addProp(map, tr[0], tr[1], PROP.TREE, { solid: true });
    });

    // Entradas sobre Peatonal Arieta (Arcade & Ciber + Pizzería & Bar El Farol)
    H.addExitDoor(map, 8, 25, 'arcade_san_justo', 9, 11, DIR.UP, '🕹️ ARCADE', T.DOOR_BUILDING);
    H.addExitDoor(map, 25, 25, 'bar_san_justo', 8, 10, DIR.UP, '🍕 EL FAROL', T.DOOR_BUILDING);

    // Paradas de colectivo (lado Este)
    H.addExitDoor(map, 31, 4, 'parque_san_justo', 11, 13, DIR.UP, '🌳 PARQUE');
    H.addExitDoor(map, 31, 7, 'estacion_san_justo', 9, 11, DIR.UP, '🚂 ESTACIÓN');
    H.addExitDoor(map, 31, 10, 'shopping_san_justo', 10, 12, DIR.UP, '🛍️ SHOPPING');
    H.addExitDoor(map, 31, 13, 'campus_exterior', 24, 108, DIR.UP, '🚌 BONDI A UNLaM');
    H.addExitDoor(map, 31, 16, 'departamento', 7, 8, DIR.UP, '🏠 VOLVER A CASA');
    map.portals.forEach(function (p) {
      if (p.targetScene === 'parque_san_justo') p.useBusTo = 'parque_san_justo';
      if (p.targetScene === 'estacion_san_justo') p.useBusTo = 'estacion_san_justo';
      if (p.targetScene === 'shopping_san_justo') p.useBusTo = 'shopping_san_justo';
      if (p.targetScene === 'campus_exterior') p.useBusTo = 'campus_exterior';
      if (p.targetScene === 'departamento') p.useBusTo = 'departamento';
    });

    // 8 NPCs con historia, contactos KovacApp y actividades
    H.addNPC(map, {
      x: 12, y: 11,
      name: 'Kovac',
      role: 'student',
      storyId: 'kovac',
      kovacId: 'kovac',
      activity: '📱 KovacApp',
      proximityRadius: 4,
      proximityText: '¡Che! ¿Ya tenés KovacApp en el celu?',
      chatter: ['¡Apretá [P] para abrir KovacApp!', 'La armé para conectar a la UNLaM'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'curly', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'unlam', bottomStyle: 'jeans', backpack: true },
      dialog: '¡Qué hacés! Soy Kovac, el creador de KovacApp. Apretá [P] para abrir el celu, ver el muro y escribirle a toda la gente que conozcas.'
    });

    H.addNPC(map, {
      x: 10, y: 7,
      name: 'Brenda (Arquitectura)',
      role: 'student',
      storyId: 'brenda',
      kovacId: 'brenda',
      activity: '🎨 Croquis',
      chatter: ['¡Qué fachada la de la Catedral!', 'Amo dibujar al aire libre'],
      gender: 'female',
      dir: DIR.UP,
      config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'shirt', topColor: 'mustard', bottomStyle: 'jeans', backpack: true },
      dialog: 'Estoy haciendo un croquis de la Catedral de San Justo para un TP. ¡Después agregame en KovacApp!'
    });

    H.addNPC(map, {
      x: 20, y: 10,
      name: 'Gabo (Tutor Matemática)',
      role: 'student',
      storyId: 'gabo',
      kovacId: 'gabo',
      interactionKind: 'tutor_gabo',
      activity: '📐 Repaso Plaza',
      proximityRadius: 3.5,
      proximityText: '¿Necesitás repasar ejercicios para el examen?',
      chatter: ['¡Repasemos ejercicios!', 'Pitágoras no falla nunca'],
      gender: 'male',
      dir: DIR.LEFT,
      config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'round', topStyle: 'shirt', topColor: 'navy', bottomStyle: 'jeans', backpack: true },
      dialog: '¡Buenas! Doy repasos rápidos de ejercicios del Ingreso acá en la plaza para sumar comprensión al examen.'
    });

    H.addNPC(map, {
      x: 16, y: 17,
      name: 'Santi (Músico)',
      role: 'student',
      kovacId: 'santi',
      interactionKind: 'santi_music',
      activity: '🎸 Tocando',
      chatter: ['♪ Acordes de tarde ♪', '¡Buena onda en San Justo!'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'wavy', hairColor: 'brown', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'jeans', backpack: false },
      dialog: '♪ ¡Qué onda! Me vengo a tocar la guitarra un rato a la plaza para bajar el estrés de los parciales.'
    });

    H.addNPC(map, {
      x: 11, y: 18,
      name: 'Rolo (Ajedrecista)',
      role: 'student',
      kovacId: 'rolo',
      interactionKind: 'rolo_chess',
      activity: '♟️ Ajedrez',
      chatter: ['Jaque en 3...', '¿Un café y una partida?'],
      gender: 'male',
      dir: DIR.RIGHT,
      config: { hairStyle: 'buzz', hairColor: 'silver', glasses: 'round', facialHair: 'mustache', topStyle: 'shirt', topColor: 'white', bottomStyle: 'khaki', backpack: false },
      dialog: 'El ajedrez te afila la cabeza para Matemática y Geometría. ¿Te animás a una partida rápida?'
    });

    H.addNPC(map, {
      x: 16, y: 21,
      name: 'Meli (La Peatonal)',
      role: 'staff',
      action: 'shop',
      shop: 'kiosco_plaza',
      activity: '🍦 Kiosco Arieta',
      chatter: ['¡Helado y café!', '¡Pasá por La Peatonal!'],
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'unlam', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Bienvenidos a La Peatonal! Alfajores, facturas, helado y café al paso sobre Arieta.'
    });

    H.addNPC(map, {
      x: 22, y: 23,
      name: 'Fede (Feria Arieta)',
      role: 'staff',
      action: 'shop',
      shop: 'bazar_arieta',
      activity: '🛒 Mejoras Depto',
      chatter: ['¡Cafetera, bici y notebook!', '¡Equipá tu depto!'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'hoodie', topColor: 'mustard', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Pasá! Tengo mejoras permanentes para tu depto y bicicleta urbana para moverte volando.'
    });

    H.addNPC(map, {
      x: 8, y: 14,
      name: 'Tomi (San Justo)',
      role: 'student',
      activity: '🛹 Paseando',
      chatter: ['¡Qué tarde!', 'Nos vemos en el 620'],
      gender: 'male',
      dir: DIR.DOWN,
      speed: 58,
      pause: 0.9,
      patrol: [{ x: 8, y: 14 }, { x: 8, y: 20 }],
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'hoodie', topColor: 'charcoal', bottomStyle: 'joggers', backpack: true },
      dialog: '¡Un ratito de aire en la plaza antes de volver a casa o cruzar a la UNLaM!'
    });

    H.addNPC(map, {
      x: 24, y: 9,
      name: 'Agus (Mateando)',
      role: 'student',
      activity: '🧉 Mateando',
      chatter: ['¿Salió un mate?', '¡El mejor plan!'],
      gender: 'female',
      dir: DIR.DOWN,
      speed: 48,
      pause: 1.1,
      patrol: [{ x: 24, y: 9 }, { x: 24, y: 18 }],
      config: { hairStyle: 'bangs', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', bottomStyle: 'jeans', backpack: false },
      dialog: 'Cuando no tengo clase en el DIIT me vengo a caminar por la Plaza de San Justo y cargar agua caliente.'
    });

    // Más gente paseando y sentada en la Plaza
    H.addNPC(map, {
      x: 21, y: 11, sitting: true, name: 'Vicky (Plaza)', role: 'student', activity: '📖 Leyendo al sol',
      chatter: ['Qué linda tarde en Arieta'],
      gender: 'female', dir: DIR.LEFT,
      config: { hairStyle: 'long', hairColor: 'brown', topStyle: 'shirt', topColor: 'lilac', backpack: false },
      dialog: 'Siempre vengo a leer un capítulo acá cuando bajan las revoluciones de la semana.'
    });
    H.addNPC(map, {
      x: 12, y: 17, sitting: true, name: 'Alan (San Justo)', role: 'student', activity: '🍦 Helado',
      chatter: ['¡Tramposo el dulce de leche!'],
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'tshirt', topColor: 'coral', backpack: false },
      dialog: 'Me compré dos bochas en La Peatonal y me vine a mirar pasar la gente.'
    });
    H.addNPC(map, {
      x: 20, y: 17, sitting: true, name: 'Luli (Plaza)', role: 'student', activity: '💬 Charlando',
      chatter: ['¿Viste el muro de KovacApp?'],
      gender: 'female', dir: DIR.LEFT,
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'hoodie', topColor: 'mustard', backpack: true },
      dialog: 'Re bueno que ahora se puedan armar juntadas por KovacApp.'
    });
    H.addNPC(map, {
      x: 6, y: 13, name: 'Ema (Paseando)', role: 'student', activity: '🚶 Paseando',
      chatter: ['¡Hola veci!'],
      gender: 'female', dir: DIR.RIGHT, speed: 52, pause: 0.9,
      patrol: [{ x: 6, y: 13 }, { x: 14, y: 13 }],
      config: { hairStyle: 'wavy', hairColor: 'dkbrown', topStyle: 'tshirt', topColor: 'unlam', backpack: true },
      dialog: 'Nada como dar una vuelta por Plaza San Martín antes de ir a cursar.'
    });

    return map;
  }

  ns.Maps.buildPlazaSanJusto = buildPlazaSanJusto;
})(window.UNLaM);
