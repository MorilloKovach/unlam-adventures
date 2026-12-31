window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // --- SECTOR 220–243 / 301–308: Idiomas, Banco, Formación Continua ---
  function buildSector220_300() {
    const w = 24, h = 22;
    const zone = { x: 20, y: 74 };
    const map = H.createMap('sector_220_300', 'Sector 220–249 / 301–308 · Idiomas y Banco', 'Labs. de Idiomas · Formación Continua · Pedagogía · Banco', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 11, y: 20, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Norte: Formación Continua + 308, 306, 304, 302
    H.addRoomDoor(map, {
      x: 4, y: 0, label: 'F. CONT.',
      room: { id: 'form_continua', title: 'Escuela de Formación Continua', subtitle: 'Sector 220–308', type: 'office', campusZone: zone, parentScene: 'sector_220_300' },
      returnX: 4, returnY: 1, returnDir: DIR.DOWN
    });
    [308, 306, 304, 302].forEach(function (num, idx) {
      const x = 8 + idx * 3;
      H.addRoomDoor(map, {
        x, y: 0, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 301–308 · Idiomas', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
        returnX: x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // Pabellón central-norte: Pedagogía, Labs Idiomas, 307, 305, 303, 301
    H.buildPavilion(map, 3, 4, 18, 2, 'PAB. IDIOMAS · 301–307');
    H.addRoomDoor(map, {
      x: 4, y: 5, label: 'PEDAG.',
      room: { id: 'pedagogia', title: 'Dir. de Pedagogía Universitaria', subtitle: 'Sector 220–308', type: 'office', campusZone: zone, parentScene: 'sector_220_300' },
      returnX: 4, returnY: 6, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 7, y: 5, label: 'LAB IDIOM.',
      room: { id: 'lab_idiomas', title: 'Laboratorios de Idiomas', subtitle: 'Equipado con computadoras y audio', type: 'computer_lab', campusZone: zone, parentScene: 'sector_220_300' },
      returnX: 7, returnY: 6, returnDir: DIR.DOWN
    });
    [307, 305, 303, 301].forEach(function (num, idx) {
      const x = 10 + idx * 3;
      H.addRoomDoor(map, {
        x, y: 5, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 301–308', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
        returnX: x, returnY: 6, returnDir: DIR.DOWN
      });
    });

    // Oeste: Gremio Docente + 243, 245, 247, 249, 241
    H.addRoomDoor(map, {
      x: 0, y: 9, label: '241',
      room: { id: 'aula_241', title: 'Aula 241', subtitle: 'Sector 220–249', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
      returnX: 1, returnY: 9, returnDir: DIR.RIGHT
    });
    H.addRoomDoor(map, {
      x: 0, y: 11, label: 'GREMIO',
      room: { id: 'gremio_docente', title: 'Gremio Docente', subtitle: 'Sector 220–249', type: 'office', campusZone: zone, parentScene: 'sector_220_300' },
      returnX: 1, returnY: 11, returnDir: DIR.RIGHT
    });
    [243, 245, 247, 249].forEach(function (num, idx) {
      const y = 13 + idx * 2;
      H.addRoomDoor(map, {
        x: 0, y, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 220–249', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
        returnX: 1, returnY: y, returnDir: DIR.RIGHT
      });
    });

    // Este: Banco + 228, 226, 224, 222, 220 + 229..231
    H.addRoomDoor(map, {
      x: w - 1, y: 9, label: 'BANCO',
      room: { id: 'banco_unlam', title: 'Banco', subtitle: 'Sector 220–249', type: 'office', campusZone: zone, parentScene: 'sector_220_300' },
      returnX: w - 2, returnY: 9, returnDir: DIR.LEFT
    });
    [228, 226, 224, 222, 220].forEach(function (num, idx) {
      const y = 11 + idx * 2;
      H.addRoomDoor(map, {
        x: w - 1, y, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 220–249', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
        returnX: w - 2, returnY: y, returnDir: DIR.LEFT
      });
    });

    // Sur: pasillo de aulas 232..248
    [242, 244, 246, 248, 232, 234, 236, 238, 240].forEach(function (num, idx) {
      const x = 2 + idx * 2 + (idx >= 4 ? 3 : 0);
      if (x >= w - 1) return;
      H.addRoomDoor(map, {
        x, y: h - 1, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 220–249', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
        returnX: x, returnY: h - 2, returnDir: DIR.UP
      });
    });

    // Pabellón interno 233..239
    H.buildPavilion(map, 5, 11, 13, 2, 'PABELLÓN 233–239');
    [233, 235, 237, 239].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 6 + idx * 3, y: 12, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 220–249', type: 'classroom', campusZone: zone, parentScene: 'sector_220_300' },
        returnX: 6 + idx * 3, returnY: 13, returnDir: DIR.DOWN
      });
    });

    H.addExitDoor(map, 11, h - 1, 'campus_exterior', 20, 78, DIR.DOWN, 'SALIR CAMPUS');
    H.addNPC(map, {
      x: 21, y: 8,
      name: 'Esteban (Banco UNLaM)',
      role: 'staff',
      interactionKind: 'bank_atm',
      activity: '🏦 Plazo Fijo +8%',
      proximityRadius: 3.5,
      proximityText: '¡Plazo Fijo Estudiantil +8% diario!',
      chatter: ['¡Poné tus ahorros a rendir!', '+8% cada mañana'],
      gender: 'male',
      dir: DIR.LEFT,
      config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'shirt', topColor: 'navy', bottomStyle: 'khaki', backpack: false },
      dialog: '¡Buenas! En el Banco UNLaM podés abrir tu Plazo Fijo Estudiantil: cada mañana te acreditamos +8% de interés sobre tu saldo.'
    });
    H.addNPC(map, {
      x: 3, y: 7, name: 'Ailén (Idiomas)', role: 'student', activity: '🚶 Idiomas',
      chatter: ['Listening en Lab!', 'Hello!'],
      gender: 'female', dir: DIR.RIGHT, speed: 52, pause: 0.8,
      patrol: [{ x: 3, y: 7 }, { x: 20, y: 7 }],
      config: { hairStyle: 'bangs', hairColor: 'brown', topStyle: 'hoodie', topColor: 'lilac', backpack: true },
      dialog: 'El Lab de Idiomas del pabellón 301–307 está genial para practicar.'
    });
    H.addNPC(map, {
      x: 18, y: 16, sitting: true, name: 'Benja (Econ.)', role: 'student', activity: '📱 Celular',
      chatter: ['Esperando turno banco'],
      gender: 'male', dir: DIR.LEFT,
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'tshirt', topColor: 'navy', backpack: true },
      dialog: 'Haciendo tiempo en el banco mientras reviso KovacApp.'
    });
    return map;
  }

  // --- SECTOR 309–349: Económicas, Dirección de Alumnos, Auditorios Nicoletti y Martí ---
  function buildSector300Econ() {
    const w = 22, h = 24;
    const zone = { x: 20, y: 63 };
    const map = H.createMap('sector_300_econ', 'Sector 309–349 · Cs. Económicas', 'Dirección de Alumnos · Auditorio Nicoletti · Auditorio Martí', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 11, y: 22, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Norte: 333..326
    [333, 332, 331, 330, 329, 328, 327, 326].forEach(function (num, idx) {
      const x = 3 + idx * 2;
      H.addRoomDoor(map, {
        x, y: 0, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 309–349 · Económicas', type: 'classroom', campusZone: zone, parentScene: 'sector_300_econ' },
        returnX: x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // Oeste: 334, 337, 340, Dto Económicas, 345, 347, 349, Auditorio Nicoletti
    const west = [
      { y: 3, label: '334', title: 'Aula 334', type: 'classroom' },
      { y: 5, label: '337', title: 'Aula 337', type: 'classroom' },
      { y: 7, label: '340', title: 'Aula 340', type: 'classroom' },
      { y: 10, label: 'ECON.', title: 'Dto. de Ciencias Económicas', type: 'office' },
      { y: 13, label: '345', title: 'Aula 345', type: 'classroom' },
      { y: 15, label: '347', title: 'Aula 347', type: 'classroom' },
      { y: 17, label: '349', title: 'Aula 349', type: 'classroom' },
      { y: 20, label: 'NICOLETTI', title: 'Auditorio Nicoletti', type: 'auditorium' }
    ];
    west.forEach(function (e) {
      H.addRoomDoor(map, {
        x: 0, y: e.y, label: e.label,
        room: { id: 's300_' + e.label.toLowerCase(), title: e.title, subtitle: 'Sector 309–349 · Económicas', type: e.type, campusZone: zone, parentScene: 'sector_300_econ' },
        returnX: 1, returnY: e.y, returnDir: DIR.RIGHT
      });
    });

    // Este: 325..309 impares + Auditorio Martí
    const east = [
      { y: 3, label: '325', title: 'Aula 325', type: 'classroom' },
      { y: 5, label: '323', title: 'Aula 323', type: 'classroom' },
      { y: 7, label: '321', title: 'Aula 321', type: 'classroom' },
      { y: 9, label: '319', title: 'Aula 319', type: 'classroom' },
      { y: 11, label: '317', title: 'Aula 317', type: 'classroom' },
      { y: 13, label: '315', title: 'Aula 315', type: 'classroom' },
      { y: 15, label: '313', title: 'Aula 313', type: 'classroom' },
      { y: 17, label: '311', title: 'Aula 311', type: 'classroom' },
      { y: 19, label: '309', title: 'Aula 309', type: 'classroom' },
      { y: 21, label: 'MARTÍ', title: 'Auditorio Martí', type: 'auditorium' }
    ];
    east.forEach(function (e) {
      H.addRoomDoor(map, {
        x: w - 1, y: e.y, label: e.label,
        room: { id: 's300_' + e.label.toLowerCase(), title: e.title, subtitle: 'Sector 309–349 · Económicas', type: e.type, campusZone: zone, parentScene: 'sector_300_econ' },
        returnX: w - 2, returnY: e.y, returnDir: DIR.LEFT
      });
    });

    // Pabellón central Económicas (312–346) con puertas embebidas en sus muros
    H.buildPavilion(map, 8, 5, 6, 11, 'PAB. ECONÓMICAS');
    [[8, 6, 336, 7, DIR.LEFT], [13, 6, 324, 14, DIR.RIGHT], [8, 9, 338, 7, DIR.LEFT], [13, 9, 322, 14, DIR.RIGHT], [8, 12, 342, 7, DIR.LEFT], [13, 12, 318, 14, DIR.RIGHT], [8, 15, 346, 7, DIR.LEFT], [13, 15, 312, 14, DIR.RIGHT]].forEach(function (p) {
      H.addRoomDoor(map, {
        x: p[0], y: p[1], label: String(p[2]),
        room: { id: 'aula_' + p[2], title: 'Aula ' + p[2], subtitle: 'Sector 309–349', type: 'classroom', campusZone: zone, parentScene: 'sector_300_econ' },
        returnX: p[3], returnY: p[1], returnDir: p[4]
      });
    });

    // Pabellón Dirección de Alumnos
    H.buildPavilion(map, 9, 17, 4, 2, 'PAB. ALUMNOS');
    H.addRoomDoor(map, {
      x: 10, y: 18, label: 'ALUMNOS',
      room: { id: 'dir_alumnos', title: 'Dirección de Alumnos', subtitle: 'Sector 309–349', type: 'office', campusZone: zone, parentScene: 'sector_300_econ' },
      returnX: 10, returnY: 19, returnDir: DIR.DOWN
    });
    H.addProp(map, 18, 20, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_econ', title: 'Pin UNLaM · Económicas', text: '¡Encontraste el pin dorado del sector 309–349!' }
    });

    H.addProp(map, 3, 20, PROP.WATER_DISPENSER, {
      solid: true,
      interact: { action: 'water_dispenser', title: 'Dispenser de Agua Caliente', text: 'Recargá tu termo para el mate.' }
    });
    H.addProp(map, 7, 18, PROP.NOTICE_BOARD, {
      solid: true,
      interact: { action: 'notice_board', title: 'Cartelera Económicas', text: 'Avisos de Económicas y rumores del Wi-Fi en Alumnos.' }
    });

    H.addExitDoor(map, 11, h - 1, 'campus_exterior', 20, 67, DIR.DOWN, 'SALIR CAMPUS');
    H.addNPC(map, {
      x: 5, y: 12, name: 'Daniela (Económicas)', role: 'student', activity: '🚶 Yendo a cursar',
      chatter: ['¿Dónde es la 325?'],
      gender: 'female', dir: DIR.UP, speed: 50, pause: 1.0,
      patrol: [{ x: 5, y: 16 }, { x: 5, y: 5 }],
      config: { hairStyle: 'long', hairColor: 'brown', topStyle: 'shirt', topColor: 'lilac', backpack: true },
      dialog: 'Acá están Dirección de Alumnos y los auditorios Nicoletti y Martí.'
    });
    H.addNPC(map, {
      x: 16, y: 5, name: 'Fede (Contab.)', role: 'student', activity: '🚶 Económicas',
      chatter: ['¡Final de Contabilidad!'],
      gender: 'male', dir: DIR.DOWN, speed: 50, pause: 0.9,
      patrol: [{ x: 16, y: 5 }, { x: 16, y: 17 }],
      config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'shirt', topColor: 'white', backpack: true },
      dialog: '¿Viste a Fabri en Dirección de Alumnos? Vive colgado del Wi-Fi ahí.'
    });
    return map;
  }

  // --- SECTOR 401–421 / 501–507: Derecho y Ciencia Política + Labs Clínicos ---
  function buildSector400Der() {
    const w = 24, h = 16;
    const zone = { x: 42, y: 75 };
    const map = H.createMap('sector_400_der', 'Sector 401–421 · Derecho y Cs. Política', 'Labs. Microscopía · Habilidades Clínicas · 501–503 / 507', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 12, y: 14, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Norte: Labs + 501, 502, 503 + paso a 500s Salud + 507
    const north = [
      { x: 2, label: 'LAB 1', title: 'Laboratorio 1 (400s)', type: 'computer_lab' },
      { x: 4, label: 'LAB 2', title: 'Laboratorio 2 (400s)', type: 'computer_lab' },
      { x: 6, label: 'MICROSC.', title: 'Lab. de Microscopía', type: 'science_lab' },
      { x: 8, label: 'EXTENS.', title: 'Lab. de Extensión', type: 'science_lab' },
      { x: 10, label: 'MAT. ED.', title: 'Lab. Desarrollo de Materiales Educativos', type: 'computer_lab' },
      { x: 12, label: 'CLÍNICA', title: 'Lab. de Habilidades Clínicas', type: 'science_lab' },
      { x: 14, label: '501', title: 'Aula 501', type: 'classroom' },
      { x: 16, label: '502', title: 'Aula 502', type: 'classroom' },
      { x: 18, label: '503', title: 'Aula 503', type: 'classroom' },
      { x: 21, label: '507', title: 'Aula 507', type: 'classroom' }
    ];
    north.forEach(function (e) {
      H.addRoomDoor(map, {
        x: e.x, y: 0, label: e.label,
        room: { id: 's400_' + e.label.replace(/[\s.]+/g, '_').toLowerCase(), title: e.title, subtitle: 'Sector 400s', type: e.type, campusZone: zone, parentScene: 'sector_400_der' },
        returnX: e.x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // Pasillo conectado al norte hacia 500–612 Salud
    H.addExitDoor(map, 19, 0, 'sector_500_salud', 12, 18, DIR.UP, '↑ 500–612', T.DOOR_BUILDING);

    // Pabellón central: 401–407 (norte) y 416–410 (sur)
    H.buildPavilion(map, 2, 6, 15, 4, 'PABELLÓN 401–416');
    [401, 402, 403, 404, 405, 406, 407].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 3 + idx * 2, y: 6, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 401–421 · Derecho', type: 'classroom', campusZone: zone, parentScene: 'sector_400_der' },
        returnX: 3 + idx * 2, returnY: 5, returnDir: DIR.UP
      });
    });
    [416, 415, 414, 413, 412, 411, 410].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 3 + idx * 2, y: 9, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 401–421 · Derecho', type: 'classroom', campusZone: zone, parentScene: 'sector_400_der' },
        returnX: 3 + idx * 2, returnY: 10, returnDir: DIR.DOWN
      });
    });

    // Derecha: 408, 409, Dto Derecho y Cs Política
    H.addRoomDoor(map, {
      x: w - 1, y: 6, label: '408',
      room: { id: 'aula_408', title: 'Aula 408', subtitle: 'Sector 401–421', type: 'classroom', campusZone: zone, parentScene: 'sector_400_der' },
      returnX: w - 2, returnY: 6, returnDir: DIR.LEFT
    });
    H.addRoomDoor(map, {
      x: w - 1, y: 8, label: '409',
      room: { id: 'aula_409', title: 'Aula 409', subtitle: 'Sector 401–421', type: 'classroom', campusZone: zone, parentScene: 'sector_400_der' },
      returnX: w - 2, returnY: 8, returnDir: DIR.LEFT
    });
    H.addRoomDoor(map, {
      x: w - 1, y: 11, label: 'DERECHO',
      room: { id: 'dto_derecho', title: 'Dto. de Derecho y Ciencia Política', subtitle: 'Sector 401–421', type: 'office', campusZone: zone, parentScene: 'sector_400_der' },
      returnX: w - 2, returnY: 11, returnDir: DIR.LEFT
    });

    // Sur: 417–421
    [417, 418, 419, 420, 421].forEach(function (num, idx) {
      const x = 2 + idx * 2;
      H.addRoomDoor(map, {
        x, y: h - 1, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 401–421', type: 'classroom', campusZone: zone, parentScene: 'sector_400_der' },
        returnX: x, returnY: h - 2, returnDir: DIR.UP
      });
    });

    H.addRoomDoor(map, {
      x: 0, y: 8, label: 'BAÑOS',
      room: { id: 'bath_400', title: 'Baños Sector 400s', subtitle: 'Planta Baja', type: 'restroom', campusZone: zone, parentScene: 'sector_400_der' },
      returnX: 1, returnY: 8, returnDir: DIR.RIGHT
    });

    H.addExitDoor(map, 12, h - 1, 'campus_exterior', 39, 79, DIR.DOWN, 'SALIR CAMPUS');
    H.addNPC(map, {
      x: 6, y: 12, name: 'Ignacio (Derecho)', role: 'student', activity: '📄 Leyendo códigos',
      chatter: ['Repasando Constitucional'],
      gender: 'male', dir: DIR.RIGHT, speed: 46, pause: 1.2,
      patrol: [{ x: 4, y: 12 }, { x: 11, y: 12 }],
      config: { hairStyle: 'short', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'burgundy', backpack: true },
      dialog: 'Si seguís por el pasillo del fondo pasás directo al bloque 500–612 de Salud.'
    });
    H.addNPC(map, {
      x: 3, y: 3, name: 'Mora (Derecho)', role: 'student', activity: '🚶 Pasillo 400s',
      chatter: ['¿Dónde es la 404?'],
      gender: 'female', dir: DIR.RIGHT, speed: 50, pause: 0.9,
      patrol: [{ x: 3, y: 3 }, { x: 18, y: 3 }],
      config: { hairStyle: 'wavy', hairColor: 'black', topStyle: 'shirt', topColor: 'burgundy', backpack: true },
      dialog: 'En el pabellón 401–416 siempre estamos practicando para los orales.'
    });
    return map;
  }

  // --- SECTOR 500–612: Ciencias de la Salud, Call Center, Lab. Kinesiología ---
  function buildSector500Salud() {
    const w = 24, h = 20;
    const zone = { x: 42, y: 65 };
    const map = H.createMap('sector_500_salud', 'Sector 500–612 · Cs. de la Salud', 'Dto. Salud · Lab. Kinesiología · Call Center', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 12, y: 18, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Oeste: 611, 609, 607, 605, Dto Salud
    [611, 609, 607, 605].forEach(function (num, idx) {
      const y = 3 + idx * 2;
      H.addRoomDoor(map, {
        x: 0, y, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 500–612 · Salud', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
        returnX: 1, returnY: y, returnDir: DIR.RIGHT
      });
    });
    H.addRoomDoor(map, {
      x: 0, y: 12, label: 'SALUD',
      room: { id: 'dto_salud', title: 'Dto. de Ciencias de la Salud', subtitle: 'Sector 500–612', type: 'office', campusZone: zone, parentScene: 'sector_500_salud' },
      returnX: 1, returnY: 12, returnDir: DIR.RIGHT
    });

    // Pabellón central Salud (601–612 / 511–525) y pabellón este (510–524)
    H.buildPavilion(map, 6, 2, 6, 15, 'PAB. SALUD 511–612');
    [612, 610, 608, 606, 604, 603, 602, 601].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 6, y: 2 + idx * 2, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 500–612', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
        returnX: 5, returnY: 2 + idx * 2, returnDir: DIR.LEFT
      });
    });
    [525, 523, 521, 519, 517, 515, 513, 511].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 11, y: 2 + idx * 2, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 500–612', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
        returnX: 12, returnY: 2 + idx * 2, returnDir: DIR.RIGHT
      });
    });

    // Pabellón este: 524..510 pares
    H.buildPavilion(map, 17, 2, 2, 15, 'PAB. 510–524');
    [524, 522, 520, 518, 516, 514, 512, 510].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 17, y: 2 + idx * 2, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 500–612', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
        returnX: 16, returnY: 2 + idx * 2, returnDir: DIR.LEFT
      });
    });

    // Borde este: Call Center (PCs), 509, 508
    H.addRoomDoor(map, {
      x: w - 1, y: 7, label: 'CALL CTR',
      room: { id: 'call_center', title: 'Call Center (Puestos PC)', subtitle: 'Sector 500–612', type: 'computer_lab', campusZone: zone, parentScene: 'sector_500_salud' },
      returnX: w - 2, returnY: 7, returnDir: DIR.LEFT
    });
    H.addRoomDoor(map, {
      x: w - 1, y: 12, label: '509',
      room: { id: 'aula_509', title: 'Aula 509', subtitle: 'Sector 500–612', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
      returnX: w - 2, returnY: 12, returnDir: DIR.LEFT
    });
    H.addRoomDoor(map, {
      x: w - 1, y: 15, label: '508',
      room: { id: 'aula_508', title: 'Aula 508', subtitle: 'Sector 500–612', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
      returnX: w - 2, returnY: 15, returnDir: DIR.LEFT
    });

    // Sur: Lab Kinesiología, 504–506
    H.addRoomDoor(map, {
      x: 5, y: h - 1, label: 'KINESIOL.',
      room: { id: 'lab_kine', title: 'Laboratorio de Kinesiología', subtitle: 'Sector 500–612 · Salud', type: 'science_lab', campusZone: zone, parentScene: 'sector_500_salud' },
      returnX: 5, returnY: h - 2, returnDir: DIR.UP
    });
    [504, 505, 506].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 15 + idx * 2, y: h - 1, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 500–612', type: 'classroom', campusZone: zone, parentScene: 'sector_500_salud' },
        returnX: 15 + idx * 2, returnY: h - 2, returnDir: DIR.UP
      });
    });

    // Conexión al norte hacia 613–620 y al sur hacia 401–421
    H.addExitDoor(map, 12, 0, 'sector_600_com', 11, 10, DIR.UP, '↑ 613–620', T.DOOR_BUILDING);
    H.addExitDoor(map, 12, h - 1, 'campus_exterior', 38, 70, DIR.DOWN, 'SALIR CAMPUS');
    H.addExitDoor(map, 9, h - 1, 'sector_400_der', 19, 1, DIR.DOWN, '↓ 401–421', T.DOOR_BUILDING);
    H.addNPC(map, {
      x: 3, y: 9, name: 'Sol (Enfermería)', role: 'student', activity: '🩺 Cursando Salud',
      chatter: ['Práctica en Kinesiología'],
      gender: 'female', dir: DIR.DOWN, speed: 50, pause: 1.0,
      patrol: [{ x: 3, y: 5 }, { x: 3, y: 15 }],
      config: { hairStyle: 'bun', hairColor: 'dkbrown', topStyle: 'shirt', topColor: 'white', backpack: true },
      dialog: 'Abajo tenés el Lab. de Kinesiología y por la derecha el Call Center.'
    });
    H.addNPC(map, {
      x: 14, y: 4, name: 'Lautaro (Kine)', role: 'student', activity: '🚶 Salud',
      chatter: ['Clase de Anatomía'],
      gender: 'male', dir: DIR.DOWN, speed: 50, pause: 0.9,
      patrol: [{ x: 14, y: 4 }, { x: 14, y: 16 }],
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'tshirt', topColor: 'white', backpack: true },
      dialog: 'Entre el pabellón 511–612 y el 510–524 te cruzás a toda la carrera de Salud.'
    });
    return map;
  }

  // --- SECTOR 613–620: Artes y Medios de Comunicación + Estudios 1–3 ---
  function buildSector600Com() {
    const w = 24, h = 12;
    const zone = { x: 45, y: 57 };
    const map = H.createMap('sector_600_com', 'Sector 613–620 · Artes y Medios', 'Estudios de Grabación 1–3 · Escuela de Artes y Medios', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 11, y: 10, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Norte: Estudios 3, 2, 1 + 613, 619
    [
      { x: 3, label: 'ESTUDIO 3', title: 'Estudio 3 de Grabación', type: 'studio' },
      { x: 6, label: 'ESTUDIO 2', title: 'Estudio 2 de Grabación', type: 'studio' },
      { x: 9, label: 'ESTUDIO 1', title: 'Estudio 1 de Grabación', type: 'studio' },
      { x: 13, label: '613', title: 'Aula 613', type: 'classroom' },
      { x: 15, label: '614', title: 'Aula 614', type: 'classroom' },
      { x: 17, label: '615', title: 'Aula 615', type: 'classroom' },
      { x: 19, label: '616', title: 'Aula 616', type: 'classroom' },
      { x: 21, label: '619', title: 'Aula 619', type: 'classroom' }
    ].forEach(function (e) {
      H.addRoomDoor(map, {
        x: e.x, y: 0, label: e.label,
        room: { id: 's600_' + e.label.replace(/\s+/g, '_').toLowerCase(), title: e.title, subtitle: 'Artes y Medios', type: e.type, campusZone: zone, parentScene: 'sector_600_com' },
        returnX: e.x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // Sur/lados: Artes y Medios, Admin, 620, 617, 618, Baños
    H.addRoomDoor(map, {
      x: 3, y: h - 1, label: 'ARTES',
      room: { id: 'esc_artes', title: 'Escuela de Artes y Medios', subtitle: 'Sector 613–620', type: 'office', campusZone: zone, parentScene: 'sector_600_com' },
      returnX: 3, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 6, y: h - 1, label: 'ADMIN.',
      room: { id: 'admin_com', title: 'Sector Administrativo (Medios)', subtitle: 'Sector 613–620', type: 'office', campusZone: zone, parentScene: 'sector_600_com' },
      returnX: 6, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 14, y: h - 1, label: '620',
      room: { id: 'aula_620', title: 'Aula 620', subtitle: 'Sector 613–620', type: 'classroom', campusZone: zone, parentScene: 'sector_600_com' },
      returnX: 14, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 17, y: h - 1, label: '617',
      room: { id: 'aula_617', title: 'Aula 617', subtitle: 'Sector 613–620', type: 'classroom', campusZone: zone, parentScene: 'sector_600_com' },
      returnX: 17, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 19, y: h - 1, label: '618',
      room: { id: 'aula_618', title: 'Aula 618', subtitle: 'Sector 613–620', type: 'classroom', campusZone: zone, parentScene: 'sector_600_com' },
      returnX: 19, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 21, y: h - 1, label: 'BAÑOS',
      room: { id: 'bath_600', title: 'Baños 613–620', subtitle: 'Artes y Medios', type: 'restroom', campusZone: zone, parentScene: 'sector_600_com' },
      returnX: 21, returnY: h - 2, returnDir: DIR.UP
    });

    // Escalera / ascensor a Planta Alta y Deportes (Comedor)
    H.setTile(map, 1, 2, T.STAIRS_UP);
    H.addPortal(map, {
      x: 1, y: 2,
      targetScene: 'planta_alta_deportes', targetX: 14, targetY: 12, targetDir: DIR.UP,
      label: 'Planta Alta / Comedor'
    });
    H.addLabel(map, 1.5, 1.3, '↑ COMEDOR/PA', { color: '#f5b82e', bg: 'rgba(15,23,34,0.88)', size: 9 });

    H.addExitDoor(map, 11, h - 1, 'campus_exterior', 43, 59, DIR.DOWN, 'SALIR CAMPUS');
    H.addExitDoor(map, 8, h - 1, 'sector_500_salud', 12, 1, DIR.DOWN, '↓ 500–612', T.DOOR_BUILDING);
    H.addNPC(map, {
      x: 4, y: 6, name: 'Zoe (Producción)', role: 'student', activity: '🎬 Medios',
      chatter: ['¡Grabando en Estudio 1!'],
      gender: 'female', dir: DIR.RIGHT, speed: 52, pause: 0.8,
      patrol: [{ x: 4, y: 6 }, { x: 19, y: 6 }],
      config: { hairStyle: 'curly', hairColor: 'red', topStyle: 'hoodie', topColor: 'charcoal', backpack: true },
      dialog: 'Si te copa la radio, salí afuera a Radio Universidad FM 89.1 y sumate a una columna.'
    });
    return map;
  }

  // --- EDIFICIO 700s (3 PISOS): Odontología y Clínica ---
  function buildSector700PB() {
    const w = 18, h = 14;
    const zone = { x: 9, y: 57 };
    const map = H.createMap('sector_700_pb', '700s Planta Baja · Odontología', 'Aulas 701–703 · Lab. Materiales Dentales · Economato', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 9, y: 12, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_CORRIDOR);

    [701, 702, 703].forEach(function (num, idx) {
      H.addRoomDoor(map, {
        x: 3 + idx * 3, y: 0, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Edificio 700s · PB', type: 'classroom', campusZone: zone, parentScene: 'sector_700_pb' },
        returnX: 3 + idx * 3, returnY: 1, returnDir: DIR.DOWN
      });
    });
    H.addRoomDoor(map, {
      x: 13, y: 0, label: 'LAB. DENT.',
      room: { id: 'lab_dental', title: 'Lab. Materiales Dentales y Simulación', subtitle: 'Edificio 700s · PB', type: 'science_lab', campusZone: zone, parentScene: 'sector_700_pb' },
      returnX: 13, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 4, y: h - 1, label: 'ECONOM.',
      room: { id: 'economato', title: 'Economato', subtitle: 'Edificio 700s · PB', type: 'office', campusZone: zone, parentScene: 'sector_700_pb' },
      returnX: 4, returnY: h - 2, returnDir: DIR.UP
    });

    H.setTile(map, 15, 6, T.STAIRS_UP);
    H.addPortal(map, {
      x: 15, y: 6,
      targetScene: 'sector_700_p2', targetX: 15, targetY: 8, targetDir: DIR.UP,
      label: 'Subir a 2° Piso'
    });
    H.addLabel(map, 15.5, 5.2, '↑ 2° PISO', { color: '#7ef5ff', bg: 'rgba(12,38,48,0.9)', size: 9 });

    H.setTile(map, 15, 9, T.ELEVATOR);
    H.addPortal(map, {
      x: 15, y: 9,
      targetScene: 'sector_700_p3', targetX: 15, targetY: 9, targetDir: DIR.LEFT,
      label: 'Ascensor a Clínica (3°)'
    });
    H.addLabel(map, 15.5, 8.2, 'ASC. 3°', { color: '#f5b82e', bg: 'rgba(15,23,34,0.88)', size: 9 });

    H.addExitDoor(map, 9, h - 1, 'campus_exterior', 9, 59, DIR.DOWN, 'SALIR CAMPUS');
    return map;
  }

  function buildSector700P2() {
    const w = 18, h = 12;
    const zone = { x: 9, y: 57 };
    const map = H.createMap('sector_700_p2', '700s · Segundo Piso', 'Dto. Odontología', w, h, T.FLOOR_TILE_LIGHT, {
      campusZone: zone,
      defaultSpawn: { x: 15, y: 8, dir: DIR.LEFT }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_TILE_LIGHT);

    H.addRoomDoor(map, {
      x: 5, y: 0, label: 'DTO. ODONTO',
      room: { id: 'dto_odonto', title: 'Dto. de Odontología', subtitle: 'Edificio 700s · 2° Piso', type: 'office', campusZone: zone, parentScene: 'sector_700_p2' },
      returnX: 5, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 10, y: 0, label: 'SIMULAC.',
      room: { id: 'lab_sim_odonto', title: 'Sala de Simulación Odontológica', subtitle: 'Edificio 700s · 2° Piso', type: 'science_lab', campusZone: zone, parentScene: 'sector_700_p2' },
      returnX: 10, returnY: 1, returnDir: DIR.DOWN
    });

    H.setTile(map, 15, 3, T.STAIRS_UP);
    H.addPortal(map, { x: 15, y: 3, targetScene: 'sector_700_p3', targetX: 15, targetY: 5, targetDir: DIR.DOWN, label: 'Subir a 3° Piso' });
    H.addLabel(map, 15.5, 2.2, '↑ 3° CLÍNICA', { color: '#7ef5ff', bg: 'rgba(12,38,48,0.9)', size: 9 });

    H.setTile(map, 15, 9, T.STAIRS_DOWN);
    H.addPortal(map, { x: 15, y: 9, targetScene: 'sector_700_pb', targetX: 15, targetY: 7, targetDir: DIR.DOWN, label: 'Bajar a PB' });
    H.addLabel(map, 15.5, 8.2, '↓ PB 700s', { color: '#f5b82e', bg: 'rgba(40,24,12,0.9)', size: 9 });

    H.addProp(map, 4, 6, PROP.SOFA, { solid: true });
    H.addProp(map, 8, 6, PROP.PLANT_POT, { solid: true });
    return map;
  }

  function buildSector700P3() {
    const w = 18, h = 13;
    const zone = { x: 9, y: 57 };
    const map = H.createMap('sector_700_p3', '700s · Tercer Piso · Clínica', 'Clínica Odontológica UNLaM', w, h, T.FLOOR_LAB_SCI, {
      campusZone: zone,
      defaultSpawn: { x: 15, y: 5, dir: DIR.LEFT }
    });
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_LAB_SCI);

    [3, 6, 9, 12].forEach(function (x) {
      H.addProp(map, x, 3, PROP.DENTAL_CHAIR, {
        solid: true,
        interact: { title: 'Sillón Odontológico', text: 'Box equipado de la Clínica Odontológica en el 3° piso del edificio 700s.' }
      });
      H.addProp(map, x, 7, PROP.DENTAL_CHAIR, { solid: true });
    });
    H.addProp(map, 2, 1, PROP.SINK, { solid: true });
    H.addProp(map, 10, 1, PROP.SINK, { solid: true });

    H.setTile(map, 15, 9, T.STAIRS_DOWN);
    H.addPortal(map, { x: 15, y: 9, targetScene: 'sector_700_p2', targetX: 15, targetY: 4, targetDir: DIR.DOWN, label: 'Bajar a 2° Piso' });
    H.addLabel(map, 15.5, 8.2, '↓ 2° PISO', { color: '#f5b82e', bg: 'rgba(40,24,12,0.9)', size: 9 });
    return map;
  }

  // --- PLANTA ALTA Y DEPORTES: Comedor, Microestadio, Musculación, Labs ---
  function buildPlantaAltaDeportes() {
    const w = 28, h = 14;
    const zone = { x: 46, y: 57 };
    const map = H.createMap('planta_alta_deportes', 'Planta Alta y Deportes', 'Comedor Universitario · Microestadio · Laboratorios', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 14, y: 12, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Norte: Comedor Universitario, Canchas Auxiliares, Microestadio, SUM, Musculación
    H.addRoomDoor(map, {
      x: 4, y: 0, label: 'COMEDOR',
      room: { id: 'comedor_univ', title: 'Comedor Universitario', subtitle: 'Planta Alta y Deportes', type: 'buffet', campusZone: zone, parentScene: 'planta_alta_deportes' },
      returnX: 4, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 9, y: 0, label: 'PRÁCTICAS',
      room: { id: 'salon_practicas', title: 'Salón de Prácticas Académicas', subtitle: 'Planta Alta', type: 'classroom', campusZone: zone, parentScene: 'planta_alta_deportes' },
      returnX: 9, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 14, y: 0, label: 'MICROEST.',
      room: { id: 'microestadio', title: 'Microestadio UNLaM', subtitle: 'Planta Alta y Deportes', type: 'auditorium', campusZone: zone, parentScene: 'planta_alta_deportes' },
      returnX: 14, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 19, y: 0, label: 'SUM',
      room: { id: 'sum_deportes', title: 'Salón de Usos Múltiples', subtitle: 'Planta Alta y Deportes', type: 'classroom', campusZone: zone, parentScene: 'planta_alta_deportes' },
      returnX: 19, returnY: 1, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 24, y: 0, label: 'MUSCULAC.',
      room: { id: 'musculacion', title: 'Sala de Musculación', subtitle: 'Planta Alta y Deportes', type: 'office', campusZone: zone, parentScene: 'planta_alta_deportes' },
      returnX: 24, returnY: 1, returnDir: DIR.DOWN
    });

    // Sur: Laboratorios de Enfermería, Tecnología, Química, Física, Morfofisiología y Nutrición
    [
      { x: 6, label: 'LAB. ENF.', title: 'Laboratorio de Enfermería', type: 'science_lab' },
      { x: 10, label: 'LAB. TECN.', title: 'Laboratorio de Tecnología (PC)', type: 'computer_lab' },
      { x: 18, label: 'LAB. QUÍM.', title: 'Laboratorio de Química', type: 'science_lab' },
      { x: 22, label: 'LAB. FÍS.', title: 'Laboratorio de Física', type: 'science_lab' },
      { x: 25, label: 'LAB. NUTR.', title: 'Lab. Morfofisiología y Nutrición', type: 'science_lab' }
    ].forEach(function (e) {
      H.addRoomDoor(map, {
        x: e.x, y: h - 1, label: e.label,
        room: { id: 'pa_' + e.label.replace(/[\s.]+/g, '_').toLowerCase(), title: e.title, subtitle: 'Planta Alta y Deportes', type: e.type, campusZone: zone, parentScene: 'planta_alta_deportes' },
        returnX: e.x, returnY: h - 2, returnDir: DIR.UP
      });
    });

    // Escalera a campus y escalera a 613–620
    H.addExitDoor(map, 14, h - 1, 'campus_exterior', 48, 59, DIR.DOWN, '↓ CAMPUS', T.STAIRS_DOWN);
    H.addExitDoor(map, 2, h - 1, 'sector_600_com', 2, 2, DIR.RIGHT, '↓ 613–620', T.STAIRS_DOWN);
    H.addNPC(map, {
      x: 11, y: 6, name: 'Tiago', role: 'student', activity: '🍽️ Almorzando',
      chatter: ['¡Sale menú del comedor!'],
      gender: 'male', dir: DIR.LEFT, speed: 54, pause: 0.9,
      patrol: [{ x: 6, y: 6 }, { x: 20, y: 6 }],
      config: { hairStyle: 'short', hairColor: 'blonde', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: '¡Arriba está el Comedor Universitario, el Microestadio y todos los laboratorios de Ciencias!'
    });
    return map;
  }

  ns.Maps.buildSector220_300 = buildSector220_300;
  ns.Maps.buildSector300Econ = buildSector300Econ;
  ns.Maps.buildSector400Der = buildSector400Der;
  ns.Maps.buildSector500Salud = buildSector500Salud;
  ns.Maps.buildSector600Com = buildSector600Com;
  ns.Maps.buildSector700PB = buildSector700PB;
  ns.Maps.buildSector700P2 = buildSector700P2;
  ns.Maps.buildSector700P3 = buildSector700P3;
  ns.Maps.buildPlantaAltaDeportes = buildPlantaAltaDeportes;
})(window.UNLaM);
