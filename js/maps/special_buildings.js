window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  function buildBiblioteca() {
    const w = 20, h = 15;
    const zone = { x: 42, y: 82 };
    const map = H.createMap('biblioteca', 'Biblioteca Leopoldo Marechal', 'Sala de lectura · Estanterías · Terminales de consulta', w, h, T.FLOOR_WOOD, {
      campusZone: zone, defaultSpawn: { x: 10, y: 13, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_WOOD);
    // Estanterías arriba
    for (let x = 2; x < w - 2; x += 2) {
      H.addProp(map, x, 2, PROP.BOOKSHELF, { solid: true, interact: { action: 'study', title: 'Estudiar en Biblioteca', text: 'Potenciá tus materias de Ingeniería (Matemática, Geometría, Seminario).' } });
      if (x <= 10) H.addProp(map, x, 5, PROP.BOOKSHELF, { solid: true, interact: { action: 'study', title: 'Estudiar en Biblioteca', text: 'Potenciá tus materias de Ingeniería.' } });
    }
    // Sector de computadoras de consulta (derecha)
    [13, 15, 17].forEach(function (x) {
      H.addProp(map, x, 5, PROP.PC_DESK, { solid: true, interact: { action: 'study', title: 'Terminal de estudio', text: 'Estudiar para tu carrera en la Biblioteca.' } });
    });
    // Mesas de estudio
    [[3, 9], [7, 9], [12, 9], [16, 9]].forEach(function (p) {
      H.addProp(map, p[0], p[1], PROP.STUDY_TABLE, { solid: true, interact: { action: 'study', title: 'Mesa de estudio', text: 'Potenciá tus habilidades para el examen en la Biblioteca.' } });
    });
    H.addProp(map, 10, 11, PROP.RECEPTION, { solid: true, interact: { action: 'study', title: 'Biblioteca Leopoldo Marechal', text: 'Elegí qué materia estudiar para mejorar tu nota.' } });
    H.addProp(map, 1, 13, PROP.WATER_DISPENSER, {
      solid: true,
      interact: { action: 'water_dispenser', title: 'Dispenser de Agua Caliente', text: 'Recargá tu termo para el mate.' }
    });
    H.addProp(map, 2, 12, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_biblio', title: 'Pin UNLaM · Biblioteca', text: '¡Encontraste el pin dorado de la Leopoldo Marechal!' }
    });

    // NPCs
    H.addNPC(map, {
      x: 10, y: 10, name: 'Silvia (Bibliotecaria)', role: 'staff', activity: '📚 Potenciar materias',
      chatter: ['Shhh, sala de lectura', '¡Estudiá para el examen!'],
      action: 'study',
      gender: 'female', dir: DIR.DOWN,
      config: { hairStyle: 'bun', hairColor: 'silver', glasses: 'round', topStyle: 'shirt', topColor: 'burgundy', backpack: false },
      dialog: '¡Bienvenidos a la Biblioteca Leopoldo Marechal! Acá podés estudiar Matemática, Geometría y Seminario para mejorar la nota de tu examen.'
    });
    H.addNPC(map, {
      x: 3, y: 10, name: 'Ramiro', role: 'student', activity: '📖 Leyendo',
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'navy', backpack: false },
      dialog: 'Repasando los últimos capítulos antes del final.'
    });
    H.addNPC(map, {
      x: 16, y: 10, name: 'Valentina', role: 'student', activity: '📖 Estudiando',
      gender: 'female', dir: DIR.UP,
      config: { hairStyle: 'long', hairColor: 'brown', topStyle: 'tshirt', topColor: 'lilac', backpack: false },
      dialog: 'Acá hay silencio total y buen Wi-Fi para estudiar tranquilo.'
    });
    H.addNPC(map, {
      x: 15, y: 6, name: 'Joaquín', role: 'student', activity: '💻 Buscando libro',
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'blonde', topStyle: 'unlam_jacket', topColor: 'unlam' },
      dialog: 'Estoy buscando el catálogo de Física I para ver en qué estante está.'
    });
    H.addNPC(map, {
      x: 12, y: 10,
      name: 'Mili (Ayudante · Memotest)',
      role: 'student',
      interactionKind: 'arcade_memory',
      activity: '🃏 Memotest',
      proximityRadius: 3.5,
      proximityText: '¿Probaste el Memotest de Fórmulas?',
      chatter: ['¡Afilá la memoria!', '¡6 pares para ganar!'],
      gender: 'female',
      dir: DIR.UP,
      config: { hairStyle: 'ponytail', hairColor: 'black', glasses: 'round', topStyle: 'shirt', topColor: 'mustard', backpack: true },
      dialog: '¡Armé un Memotest de Fórmulas UNLaM! Si encontrás los 6 pares te llevás plata y puntos de comprensión.'
    });

    H.addNPC(map, {
      x: 7, y: 10,
      name: 'Buchu',
      role: 'student',
      kovacId: 'buchu',
      interactionKind: 'buchu_arc',
      activity: '📈 Integrales',
      proximityRadius: 3.5,
      proximityText: 'Maldicion viejo, no puedo hallar el area bajo esta malnacida curva',
      chatter: ['Maldicion viejo, no puedo hallar el area bajo esta malnacida curva'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'hoodie', topColor: 'burgundy', bottomStyle: 'jeans', backpack: true },
      dialog: 'Maldicion viejo, no puedo hallar el area bajo esta malnacida curva'
    });

    H.addExitDoor(map, 10, h - 1, 'campus_exterior', 42, 84, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildTeatro() {
    const w = 18, h = 15;
    const zone = { x: 15, y: 104 };
    const map = H.createMap('teatro', 'Teatro Universidad', 'Sala principal · Escenario y butacas', w, h, T.FLOOR_AUDITORIUM, {
      campusZone: zone, defaultSpawn: { x: 9, y: 13, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_BRICK, T.FLOOR_AUDITORIUM);
    H.fillRect(map, 2, 1, w - 4, 3, T.FLOOR_WOOD);
    for (let x = 2; x < w - 2; x++) {
      H.addProp(map, x, 0, PROP.STAGE_CURTAIN, { solid: true });
    }
    H.addProp(map, 9, 2, PROP.PODIUM, { solid: true, interact: { action: 'theater_show', title: 'Escenario · Teatro UNLaM', text: 'Mirá una función o actuá de extra en el Teatro Universidad.' } });
    for (let r = 0; r < 4; r++) {
      const y = 6 + r * 2;
      for (let x = 2; x < w - 2; x++) {
        if (x === 8 || x === 9) continue;
        H.addProp(map, x, y, PROP.AUDIT_SEAT, { solid: true });
      }
    }

    // Actores ensayando y director
    H.addNPC(map, {
      x: 5, y: 2, name: 'Camila (Actriz)', role: 'student', activity: '🎭 Ensayando',
      chatter: ['¡Desde arriba!', 'Más proyección de voz'],
      gender: 'female', dir: DIR.RIGHT, speed: 44, pause: 1.2, idleDir: DIR.DOWN,
      patrol: [{ x: 4, y: 2 }, { x: 7, y: 2 }],
      config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'shirt', topColor: 'burgundy', backpack: false },
      dialog: '¡Estamos ensayando para el estreno del fin de semana en el Teatro Universidad!'
    });
    H.addNPC(map, {
      x: 13, y: 2, name: 'Federico (Actor)', role: 'student', activity: '🎭 Ensayando',
      gender: 'male', dir: DIR.LEFT, speed: 44, pause: 1.2, idleDir: DIR.DOWN,
      patrol: [{ x: 11, y: 2 }, { x: 14, y: 2 }],
      config: { hairStyle: 'short', hairColor: 'dkbrown', topStyle: 'tshirt', topColor: 'charcoal', backpack: false },
      dialog: '¡Qué acústica tiene esta sala!'
    });
    H.addNPC(map, {
      x: 8, y: 8, name: 'Prof. Marcelo (Director)', role: 'professor', activity: '🎬 Función hoy',
      chatter: ['¡Otra vez la escena 2!', '¡Excelente luz!'],
      action: 'theater_show',
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'silver', glasses: 'rect', facialHair: 'beard', topStyle: 'shirt', topColor: 'white', backpack: false },
      dialog: '¡Excelente! Ajustemos las luces del escenario y pasamos el acto completo.'
    });

    H.addExitDoor(map, 9, h - 1, 'campus_exterior', 15, 106, DIR.DOWN, 'SALIR CAMPUS');
    H.addProp(map, 2, 13, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_teatro', title: 'Pin UNLaM · Teatro', text: '¡Encontraste el pin dorado del Teatro Universidad!' }
    });
    return map;
  }

  function buildAmericas() {
    const w = 18, h = 14;
    const zone = { x: 20, y: 82 };
    const map = H.createMap('americas', 'Salón de las Américas', 'Salón de actos y exposiciones', w, h, T.FLOOR_TILE_LIGHT, {
      campusZone: zone, defaultSpawn: { x: 9, y: 12, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_TILE_LIGHT);
    H.fillRect(map, 3, 1, w - 6, 3, T.FLOOR_CARPET_RED);
    H.addProp(map, 9, 2, PROP.PODIUM, { solid: true, interact: { action: 'americas_talk', title: 'Salón de las Américas', text: 'Asistí a la charla abierta del día (+1h Biblioteca y +3 pts comprensión).' } });
    for (let r = 0; r < 3; r++) {
      for (let x = 3; x < w - 3; x++) {
        if (x === 8 || x === 9) continue;
        H.addProp(map, x, 6 + r * 2, PROP.STUDENT_CHAIR, { solid: true });
      }
    }
    H.addNPC(map, {
      x: 8, y: 2, name: 'Dra. Elena Gómez', role: 'professor', activity: '🎤 Charla abierta',
      chatter: ['Probando micrófono...'],
      action: 'americas_talk',
      gender: 'female', dir: DIR.DOWN,
      config: { hairStyle: 'bun', hairColor: 'dkbrown', glasses: 'round', topStyle: 'shirt', topColor: 'navy', backpack: false },
      dialog: 'En minutos arrancamos la jornada abierta en el Salón de las Américas.'
    });
    H.addExitDoor(map, 9, h - 1, 'campus_exterior', 21, 85, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildGimnasio() {
    const w = 20, h = 15;
    const zone = { x: 42, y: 87 };
    const map = H.createMap('gimnasio', 'Gimnasio J. M. Fangio', 'Dirección de Deportes · Box de Entrenamiento', w, h, T.FLOOR_GYM, {
      campusZone: zone, defaultSpawn: { x: 10, y: 13, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_BRICK, T.FLOOR_GYM);
    // Líneas de cancha indoor
    H.fillRect(map, 2, 7, w - 4, 1, T.FIELD_LINE);
    H.addProp(map, 2, 3, PROP.BASKET_HOOP, { solid: true, interact: { action: 'minigame_hoops', title: '🏀 Tiros Libres · Fangio', text: 'Desafío de 5 tiros libres con barra de precisión.' } });
    H.addProp(map, w - 3, 3, PROP.BASKET_HOOP, { solid: true, interact: { action: 'minigame_hoops', title: '🏀 Tiros Libres · Fangio', text: 'Desafío de 5 tiros libres con barra de precisión.' } });
    H.addProp(map, 4, 10, PROP.MAT_GYM, { solid: false });
    H.addProp(map, 5, 10, PROP.MAT_GYM, { solid: false });
    H.addProp(map, 14, 10, PROP.WEIGHTS, { solid: true, interact: { action: 'workout', workoutKind: 'gym', title: 'Box de Entrenamiento', text: 'Entrená 45 min para obtener el buff "En Forma" hoy.' } });
    H.addProp(map, 16, 10, PROP.WEIGHTS, { solid: true, interact: { action: 'workout', workoutKind: 'gym', title: 'Box de Entrenamiento', text: 'Entrená 45 min para obtener el buff "En Forma" hoy.' } });

    H.addNPC(map, {
      x: 10, y: 5, name: 'Prof. Diego (Deportes)', role: 'professor', activity: '🏋️ Entrenar',
      chatter: ['¡Defensa arriba!', '¡Rotación y tiro!'],
      action: 'workout',
      gender: 'male', dir: DIR.DOWN, speed: 58, pause: 0.9,
      patrol: [{ x: 6, y: 5 }, { x: 14, y: 5 }],
      config: { hairStyle: 'buzz', hairColor: 'black', topStyle: 'tshirt', topColor: 'unlam', bottomStyle: 'joggers', backpack: false },
      dialog: '¡Arrancamos práctica de básquet y preparación física en el Gimnasio Fangio!'
    });
    H.addNPC(map, {
      x: 5, y: 10, name: 'Paula', role: 'athlete', activity: '🏋️ Entrenando',
      gender: 'female', dir: DIR.RIGHT,
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'joggers', backpack: false },
      dialog: 'Haciendo elongación y abdominales en las colchonetas.'
    });
    H.addNPC(map, {
      x: 15, y: 11, name: 'Franco', role: 'athlete', activity: '🏋️ Pesas',
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'tshirt', topColor: 'charcoal', bottomStyle: 'shorts', backpack: false },
      dialog: 'Metiendo una serie más en el Box de Entrenamiento.'
    });

    H.addExitDoor(map, 10, h - 1, 'campus_exterior', 42, 89, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildNatatorio() {
    const w = 16, h = 14;
    const zone = { x: 55, y: 79 };
    const map = H.createMap('natatorio', 'Natatorio y Vestuarios', 'Pileta climatizada UNLaM', w, h, T.FLOOR_DECK, {
      campusZone: zone, defaultSpawn: { x: 8, y: 12, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_DECK);
    H.fillRect(map, 3, 2, 10, 7, T.POOL_WATER);
    H.addProp(map, 1, 10, PROP.LOCKER, { solid: true });
    H.addProp(map, 2, 10, PROP.LOCKER, { solid: true });
    H.addProp(map, w - 2, 10, PROP.LOCKER, { solid: true });
    H.addProp(map, w - 3, 10, PROP.BENCH, { solid: true });

    H.addNPC(map, {
      x: 5, y: 9, name: 'Ignacio (Guardavidas)', role: 'staff', activity: '🏊 Nadar',
      chatter: ['¡No correr al borde!'],
      action: 'workout',
      gender: 'male', dir: DIR.RIGHT, speed: 42, pause: 1.0, idleDir: DIR.UP,
      patrol: [{ x: 4, y: 9 }, { x: 11, y: 9 }],
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'shorts', backpack: false },
      dialog: '¡Recordá pasar por la ducha antes de entrar a la pileta climatizada!'
    });
    H.addProp(map, 13, 12, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_natatorio', title: 'Pin UNLaM · Natatorio', text: '¡Encontraste el pin dorado del Natatorio!' }
    });

    H.addExitDoor(map, 8, h - 1, 'campus_exterior', 55, 84, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildEnfermeria() {
    const w = 12, h = 10;
    const zone = { x: 13, y: 97 };
    const map = H.createMap('enfermeria', 'Enfermería', 'Atención primaria de salud · Arriba del Teatro', w, h, T.FLOOR_TILE_LIGHT, {
      campusZone: zone, defaultSpawn: { x: 6, y: 8, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_TILE_LIGHT);
    H.addProp(map, 2, 2, PROP.BED_MED, { solid: true, interact: { title: 'Camilla', text: 'Atención de primeros auxilios dentro del campus.' } });
    H.addProp(map, 4, 2, PROP.BED_MED, { solid: true });
    H.addProp(map, 8, 2, PROP.RECEPTION, { solid: true });
    H.addProp(map, 9, 2, PROP.RECEPTION, { solid: true });

    H.addNPC(map, {
      x: 8, y: 3, name: 'Enf. Valeria', role: 'staff', activity: '✚ Guardia',
      chatter: ['¿Necesitás atención?'],
      gender: 'female', dir: DIR.DOWN,
      config: { hairStyle: 'ponytail', hairColor: 'dkbrown', topStyle: 'shirt', topColor: 'white', bottomStyle: 'joggers', backpack: false },
      dialog: '¡Hola! Acá estamos de guardia para cualquier urgencia o control básico dentro de la UNLaM.'
    });

    H.addExitDoor(map, 6, h - 1, 'campus_exterior', 13, 99, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildCopiado() {
    const w = 12, h = 10;
    const zone = { x: 18, y: 97 };
    const map = H.createMap('copiado', 'Centro de Copiado El Mástil', 'Apuntes, impresiones y librería · Arriba del Teatro', w, h, T.FLOOR_TILE_LIGHT, {
      campusZone: zone, defaultSpawn: { x: 6, y: 8, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_TILE_LIGHT);
    H.addProp(map, 2, 2, PROP.COPIER, { solid: true, interact: { action: 'shop', shop: 'copiado', title: 'Fotocopiadora · El Mástil', text: 'Comprar apuntes anillados y cuadernillos.' } });
    H.addProp(map, 4, 2, PROP.COPIER, { solid: true, interact: { action: 'shop', shop: 'copiado', title: 'Fotocopiadora · El Mástil', text: 'Comprar apuntes anillados y cuadernillos.' } });
    H.addProp(map, 6, 4, PROP.RECEPTION, { solid: true, interact: { action: 'shop', shop: 'copiado', title: 'Mostrador · El Mástil', text: 'Comprar apuntes anillados y cuadernillos.' } });
    H.addProp(map, 7, 4, PROP.RECEPTION, { solid: true, interact: { action: 'shop', shop: 'copiado', title: 'Mostrador · El Mástil', text: 'Comprar apuntes anillados y cuadernillos.' } });
    H.addProp(map, 9, 2, PROP.BOOKSHELF, { solid: true });

    H.addNPC(map, {
      x: 3, y: 3, name: 'Carlos (El Mástil)', role: 'staff', activity: '🖨️ Vender apuntes',
      chatter: ['¿Doble faz?', '¡Ya sale el anillado!'],
      action: 'shop',
      shop: 'copiado',
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'short', hairColor: 'black', glasses: 'rect', topStyle: 'tshirt', topColor: 'navy', backpack: false },
      dialog: '¿Buscás el cuadernillo de alguna materia? ¡Decime el código y te lo imprimo al toque!'
    });
    H.addNPC(map, {
      x: 7, y: 5, name: 'Meli', role: 'student', activity: '📄 Esperando apuntes',
      gender: 'female', dir: DIR.UP,
      config: { hairStyle: 'bangs', hairColor: 'brown', topStyle: 'hoodie', topColor: 'coral', backpack: true },
      dialog: 'Vine a retirar el apunte de Física antes de que arranque la clase.'
    });

    H.addExitDoor(map, 6, h - 1, 'campus_exterior', 18, 99, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildLabsAB() {
    const w = 16, h = 12;
    const zone = { x: 9, y: 62 };
    const map = H.createMap('labs_ab', 'Laboratorios A y B', 'Acceso a laboratorios con computadoras', w, h, T.FLOOR_LAB_PC, {
      campusZone: zone, defaultSpawn: { x: 8, y: 10, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_LAB_PC);
    H.addRoomDoor(map, {
      x: 5, y: 0, label: 'LAB A',
      room: { id: 'laboratorio_a', title: 'Laboratorio A (PC)', subtitle: 'Laboratorios A y B', type: 'computer_lab', campusZone: zone, parentScene: 'labs_ab' },
      returnX: 5, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 11, y: 0, label: 'LAB B',
      room: { id: 'laboratorio_b', title: 'Laboratorio B (PC)', subtitle: 'Laboratorios A y B', type: 'computer_lab', campusZone: zone, parentScene: 'labs_ab' },
      returnX: 11, returnY: 1, returnDir: DIR.DOWN
    });
    H.addProp(map, 2, 5, PROP.SERVER_RACK, { solid: true });
    H.addProp(map, 13, 5, PROP.PLANT_POT, { solid: true });

    H.addNPC(map, {
      x: 8, y: 4, name: 'Sebastián (Soporte IT)', role: 'staff', activity: '🔧 Soporte IT',
      chatter: ['Todo operativo'],
      gender: 'male', dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'tshirt', topColor: 'charcoal', backpack: false },
      dialog: 'Tanto el Laboratorio A como el B están equipados con computadoras listas para cursar.'
    });

    H.addExitDoor(map, 8, h - 1, 'campus_exterior', 9, 65, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildPoloTecnologico() {
    const w = 16, h = 13;
    const zone = { x: 52, y: 102 };
    const map = H.createMap('polo_tecnologico', 'Polo Tecnológico UNLaM', 'Desarrollo, innovación y laboratorios de computación', w, h, T.FLOOR_LAB_PC, {
      campusZone: zone, defaultSpawn: { x: 8, y: 11, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_LAB_PC);
    H.addProp(map, 6, 0, PROP.WHITEBOARD_L, { solid: true });
    H.addProp(map, 7, 0, PROP.WHITEBOARD_R, { solid: true });
    H.addProp(map, w - 2, 2, PROP.SERVER_RACK, { solid: true });
    H.addProp(map, w - 2, 3, PROP.SERVER_RACK, { solid: true });
    [3, 6].forEach(function (ry) {
      [2, 3, 4, 9, 10, 11].forEach(function (rx) {
        H.addProp(map, rx, ry, PROP.PC_DESK, { solid: true, interact: { action: 'polo_gig', title: 'Desafío Dev · Polo Tecnológico', text: 'Resolvé un acertijo rápido de lógica/programación y cobrá una mini-changa.' } });
      });
    });

    H.addNPC(map, {
      x: 3, y: 4, name: 'Julián (Dev)', role: 'student', activity: '💻 Desafío Dev',
      chatter: ['¡Compiló a la primera!'],
      action: 'polo_gig',
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'black', glasses: 'round', topStyle: 'hoodie', topColor: 'unlam', backpack: false },
      dialog: '¡Estamos desplegando el proyecto de investigación del Polo Tecnológico!'
    });
    H.addProp(map, 2, 10, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_polo', title: 'Pin UNLaM · Polo Tec.', text: '¡Encontraste el pin dorado del Polo Tecnológico!' }
    });
    H.addNPC(map, {
      x: 10, y: 7, name: 'Candela (Data)', role: 'student', activity: '💻 Programando',
      gender: 'female', dir: DIR.UP,
      config: { hairStyle: 'long', hairColor: 'purple', topStyle: 'tshirt', topColor: 'navy', backpack: false },
      dialog: 'Acá desarrollamos soluciones de software, IA y prototipos tecnológicos.'
    });

    H.addExitDoor(map, 8, h - 1, 'campus_exterior', 52, 106, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildRadio() {
    const w = 12, h = 10;
    const zone = { x: 36, y: 57 };
    const map = H.createMap('radio', 'Radio Universidad', 'Estudio de transmisión FM 89.1', w, h, T.FLOOR_AUDITORIUM, {
      campusZone: zone, defaultSpawn: { x: 6, y: 8, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_AUDITORIUM);
    H.addProp(map, 5, 2, PROP.STUDIO_CONSOLE, { solid: true, interact: { action: 'radio_gig', title: 'Radio Universidad FM 89.1', text: 'Participá en una columna en vivo y cobrá por tu colaboración.' } });
    H.addProp(map, 6, 2, PROP.STUDIO_CONSOLE, { solid: true, interact: { action: 'radio_gig', title: 'Radio Universidad FM 89.1', text: 'Participá en una columna en vivo.' } });
    H.addProp(map, 3, 5, PROP.MIC_STAND, { solid: true, interact: { action: 'radio_gig', title: 'Micrófono · FM 89.1', text: 'Hacé tu columna en vivo en Radio Universidad.' } });
    H.addProp(map, 8, 5, PROP.MIC_STAND, { solid: true, interact: { action: 'radio_gig', title: 'Micrófono · FM 89.1', text: 'Hacé tu columna en vivo en Radio Universidad.' } });

    H.addNPC(map, {
      x: 5, y: 3, name: 'Matías (Locutor)', role: 'staff', activity: '🎙️ Columna en vivo',
      chatter: ['¡Están al aire!', 'FM 89.1 UNLaM'],
      action: 'radio_gig',
      gender: 'male', dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'dkbrown', topStyle: 'shirt', topColor: 'burgundy', backpack: false },
      dialog: '¡Shhh, luz roja encendida! Estamos transmitiendo en vivo por Radio Universidad FM 89.1.'
    });

    H.addExitDoor(map, 6, h - 1, 'campus_exterior', 36, 59, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildSectorAdmin() {
    const w = 14, h = 11;
    const zone = { x: 9, y: 72 };
    const map = H.createMap('sector_admin', 'Sector Administrativo', 'Atención y gestión universitaria', w, h, T.FLOOR_TILE_LIGHT, {
      campusZone: zone, defaultSpawn: { x: 7, y: 9, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_TILE_LIGHT);
    [3, 5, 7, 9, 11].forEach(function (x) {
      H.addProp(map, x, 3, PROP.OFFICE_DESK, { solid: true });
    });
    H.addProp(map, 2, 7, PROP.SOFA, { solid: true });
    H.addProp(map, 11, 7, PROP.SOFA, { solid: true });

    H.addNPC(map, {
      x: 5, y: 4, name: 'Andrea (Administración)', role: 'staff', activity: '📋 Trámites',
      chatter: ['¿Número de turno?'],
      gender: 'female', dir: DIR.DOWN,
      config: { hairStyle: 'bangs', hairColor: 'black', glasses: 'rect', topStyle: 'shirt', topColor: 'white', backpack: false },
      dialog: '¡Hola! En este sector realizamos gestiones administrativas y consultas generales.'
    });

    H.addExitDoor(map, 7, h - 1, 'campus_exterior', 9, 75, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildDepartamento() {
    const w = 14, h = 11;
    const map = H.createMap('departamento', 'Mi Departamento', 'San Justo · Cerca de la UNLaM', w, h, T.FLOOR_WOOD, {
      campusZone: { x: 24, y: 109 },
      defaultSpawn: { x: 7, y: 8, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_WOOD);
    // Sector cocina (esquina superior derecha)
    H.fillRect(map, 9, 1, 4, 4, T.FLOOR_TILE_LIGHT);

    // Pared superior: reloj y biblioteca
    H.addProp(map, 7, 0, PROP.CLOCK_WALL, {
      solid: true,
      interact: { title: 'Reloj de pared', text: 'La UNLaM abre a la mañana (entrada fuerte de 07:00 a 08:00) y cierra a las 23:00.' }
    });
    H.addProp(map, 6, 1, PROP.BOOKSHELF, {
      solid: true,
      interact: { title: 'Apuntes y libros', text: 'Tus apuntes anillados de El Mástil y libros de la cursada.' }
    });

    // Zona dormitorio (izquierda)
    H.addProp(map, 2, 2, PROP.BED_HOME, {
      solid: true,
      interact: { action: 'bed', title: 'Tu cama', text: '¿Querés descansar o dormir hasta la mañana siguiente?' }
    });
    H.addProp(map, 1, 4, PROP.WARDROBE, {
      solid: true,
      interact: { action: 'wardrobe', title: 'Placard', text: 'Elegí tu look antes de salir a la facultad.' }
    });
    H.addProp(map, 4, 2, PROP.PC_DESK, {
      solid: true,
      interact: { action: 'home_pc', title: 'Tu PC · MIeL & Bazar Online', text: 'Estudiar desde casa (con Notebook) o comprar mejoras en Feria Arieta.' }
    });

    // Living (centro)
    H.addProp(map, 6, 5, PROP.RUG_HOME, { solid: false });
    H.addProp(map, 7, 5, PROP.RUG_HOME, { solid: false });
    H.addProp(map, 6, 4, PROP.TV_STAND, {
      solid: true,
      interact: { title: 'TV', text: 'Pronóstico para San Justo: buen día para ir a cursar y tomar mate en la plaza.' }
    });
    H.addProp(map, 6, 7, PROP.SOFA, { solid: true });
    H.addProp(map, 1, 8, PROP.PLANT_POT, { solid: true });

    // Cocina (derecha)
    H.addProp(map, 10, 2, PROP.SINK, { solid: true });
    H.addProp(map, 11, 2, PROP.FRIDGE, {
      solid: true,
      interact: { action: 'eat_home', title: 'Heladera (Comer gratis)', text: 'Preparar algo rápido en casa (+45% hambre).' }
    });
    H.addProp(map, 12, 2, PROP.STOVE, {
      solid: true,
      interact: { action: 'eat_home', title: 'Cocina (Preparar comida)', text: 'Cocinar algo casero (+45% hambre).' }
    });
    H.addProp(map, 11, 5, PROP.CAFE_TABLE, {
      solid: true,
      interact: { title: 'Mesa', text: 'Ideal para desayunar rápido antes de caminar hasta Florencio Varela.' }
    });

    // Pequeño baño del departamento (esquina inferior derecha)
    H.fillRect(map, 11, 7, 2, 2, T.FLOOR_BATH);
    H.addProp(map, 12, 8, PROP.TOILET, {
      solid: true,
      interact: { action: 'toilet', title: 'Baño del depto', text: 'Usar el baño (100%).' }
    });
    H.addLabel(map, 12, 6.7, 'BAÑO', { color: '#9ee0ff', bg: 'rgba(15,23,34,0.8)', size: 9 });

    H.addLabel(map, 2.5, 1.15, 'DORMITORIO', { color: '#f5d76e', bg: 'rgba(15,23,34,0.8)', size: 9 });
    H.addLabel(map, 11.2, 1.15, 'COCINA', { color: '#cfe8ff', bg: 'rgba(15,23,34,0.8)', size: 9 });

    // Puerta de salida: decide si salir a la UNLaM o quedarse
    H.setTile(map, 7, h - 1, T.EXIT_MAT);
    H.clearPropsAt(map, 7, h - 1);
    H.addPortal(map, {
      x: 7, y: h - 1,
      targetScene: 'campus_exterior',
      targetX: 24, targetY: 108, targetDir: DIR.UP,
      isApartmentExit: true,
      label: 'Decidir si salir a la UNLaM'
    });
    H.addLabel(map, 7.5, h - 1.2, 'PUERTA · SALIR', { color: '#f5b82e', bg: 'rgba(0,62,36,0.9)', size: 10 });

    return map;
  }

  ns.Maps.buildBiblioteca = buildBiblioteca;
  ns.Maps.buildTeatro = buildTeatro;
  ns.Maps.buildAmericas = buildAmericas;
  ns.Maps.buildGimnasio = buildGimnasio;
  ns.Maps.buildNatatorio = buildNatatorio;
  ns.Maps.buildEnfermeria = buildEnfermeria;
  ns.Maps.buildCopiado = buildCopiado;
  ns.Maps.buildLabsAB = buildLabsAB;
  ns.Maps.buildPoloTecnologico = buildPoloTecnologico;
  ns.Maps.buildRadio = buildRadio;
  ns.Maps.buildSectorAdmin = buildSectorAdmin;
  ns.Maps.buildDepartamento = buildDepartamento;
})(window.UNLaM);
