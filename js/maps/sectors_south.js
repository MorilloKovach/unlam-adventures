window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // --- SECTOR 100: Aulas 101–130, Rectorado, Humanidades, DIIT, Labs 131–133 ---
  function buildSector100() {
    const w = 24, h = 20;
    const zone = { x: 39, y: 100 };
    const map = H.createMap('sector_100', 'Edificio 100s PB · Humanidades y DIIT', 'Aulas 101–130 · Labs. 131–133 (PC) · Rectorado · Escalera a Piso 1 (134–140 DIIT)', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 11, y: 18, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Patios verdes interiores (como humanidades_100.svg)
    H.fillRect(map, 6, 6, 4, 8, T.GRASS_LIGHT);
    H.fillRect(map, 14, 6, 4, 8, T.GRASS_LIGHT);
    H.addProp(map, 7, 9, PROP.TREE, { solid: true });
    H.addProp(map, 15, 9, PROP.TREE, { solid: true });
    H.addProp(map, 13, 14, PROP.PLANT_POT, { solid: true });
    H.addProp(map, 2, 17, PROP.WATER_DISPENSER, {
      solid: true,
      interact: { action: 'water_dispenser', title: 'Dispenser de Agua Caliente', text: 'Recargá tu termo para el mate.' }
    });

    // Aulas norte: 108–119
    const northRooms = [108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119];
    northRooms.forEach(function (num, idx) {
      const x = 2 + idx + (idx >= 6 ? 1 : 0);
      H.addRoomDoor(map, {
        x, y: 0,
        label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 100s · Humanidades', type: 'classroom', campusZone: zone, parentScene: 'sector_100' },
        returnX: x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // Aulas oeste: 102–107
    [107, 106, 105, 104, 103, 102].forEach(function (num, idx) {
      const y = 4 + idx * 2;
      H.addRoomDoor(map, {
        x: 0, y,
        label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 100s · Humanidades', type: 'classroom', campusZone: zone, parentScene: 'sector_100' },
        returnX: 1, returnY: y, returnDir: DIR.RIGHT
      });
    });

    // Aulas este: 120–126
    [120, 121, 122, 123, 124, 125, 126].forEach(function (num, idx) {
      const y = 4 + idx * 2;
      H.addRoomDoor(map, {
        x: w - 1, y,
        label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 100s · Humanidades', type: 'classroom', campusZone: zone, parentScene: 'sector_100' },
        returnX: w - 2, returnY: y, returnDir: DIR.LEFT
      });
    });

    // Pabellón central de Laboratorios con computadoras (131–133) y Baños
    H.fillRect(map, 10, 6, 1, 7, T.FLOOR_LAB_PC);
    H.buildPavilion(map, 11, 6, 2, 9, 'PAB. LABS 131–133');
    [133, 132, 131].forEach(function (num, idx) {
      const y = 7 + idx * 2;
      H.addRoomDoor(map, {
        x: 11, y,
        label: 'LAB ' + num,
        room: { id: 'lab_' + num, title: 'Laboratorio ' + num, subtitle: 'Edificio 100s PB · Laboratorio con PCs', type: 'computer_lab', campusZone: zone, parentScene: 'sector_100' },
        returnX: 10, returnY: y, returnDir: DIR.LEFT
      });
    });

    // Oficinas y aulas sur: 101, Dto Humanidades, Rectorado, Gremio, Sala Prof, 127–130
    H.addRoomDoor(map, {
      x: 2, y: h - 1, label: '101',
      room: { id: 'aula_101', title: 'Aula 101', subtitle: 'Sector 100s', type: 'classroom', campusZone: zone, parentScene: 'sector_100' },
      returnX: 2, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 5, y: h - 1, label: 'HUMANID.',
      room: { id: 'dto_humanidades', title: 'Dto. de Humanidades y Cs. Sociales', subtitle: 'Sector 100s', type: 'office', campusZone: zone, parentScene: 'sector_100' },
      returnX: 5, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 8, y: h - 1, label: 'RECTOR.',
      room: { id: 'rectorado', title: 'Rectorado UNLaM', subtitle: 'Sector 100s', type: 'office', campusZone: zone, parentScene: 'sector_100' },
      returnX: 8, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 14, y: h - 1, label: 'BIENEST.',
      room: { id: 'dir_bienestar', title: 'Dirección de Bienestar', subtitle: 'Sector 100s', type: 'office', campusZone: zone, parentScene: 'sector_100' },
      returnX: 14, returnY: h - 2, returnDir: DIR.UP
    });
    [130, 129, 128, 127].forEach(function (num, idx) {
      const x = 16 + idx * 2;
      H.addRoomDoor(map, {
        x, y: h - 1, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 100s', type: 'classroom', campusZone: zone, parentScene: 'sector_100' },
        returnX: x, returnY: h - 2, returnDir: DIR.UP
      });
    });

    // Baños
    H.addRoomDoor(map, {
      x: 12, y: 14, label: 'BAÑOS',
      room: { id: 'bath_100', title: 'Baños Sector 100s', subtitle: 'Planta Baja', type: 'restroom', campusZone: zone, parentScene: 'sector_100' },
      returnX: 12, returnY: 15, returnDir: DIR.DOWN
    });

    // Escalera / Ascensor hacia Piso 1 DIIT (Ingeniería, aulas 134–140)
    H.setTile(map, 4, 3, T.STAIRS_UP);
    H.addPortal(map, {
      x: 4, y: 3,
      targetScene: 'sector_135_ing',
      targetX: 4, targetY: 10, targetDir: DIR.UP,
      label: 'Subir a Piso 1 · DIIT (134–140)'
    });
    H.addLabel(map, 4.5, 2.3, '↑ PISO 1 · DIIT (134–140)', { color: '#7ef5ff', bg: 'rgba(12,38,48,0.9)', size: 9 });

    H.setTile(map, 12, 3, T.ELEVATOR);
    H.addPortal(map, {
      x: 12, y: 3,
      targetScene: 'sector_135_ing',
      targetX: 12, targetY: 10, targetDir: DIR.UP,
      label: 'Ascensor DIIT'
    });

    // Salidas al campus
    H.addExitDoor(map, 11, h - 1, 'campus_exterior', 39, 106, DIR.DOWN, 'SALIR CAMPUS');
    H.addExitDoor(map, 0, 16, 'campus_exterior', 31, 100, DIR.LEFT, 'SALIR');

    H.addNPC(map, {
      x: 10, y: 16, name: 'Bedelía 100s', role: 'staff', activity: '📋 Informes',
      gender: 'female', dir: DIR.DOWN,
      config: { hairStyle: 'bun', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'shirt', topColor: 'white' },
      dialog: 'En PB tenés Humanidades, Rectorado y los Laboratorios 131 a 133 con computadoras. Subiendo la escalera o el ascensor llegás al Piso 1 del DIIT (Ingeniería), donde están las aulas 134 a 140 y el Auditorio Pérez Esquivel.'
    });
    H.addNPC(map, {
      x: 3, y: 13, name: 'Lucas (Humanidades)', role: 'student', activity: '🚶 Yendo a cursar',
      gender: 'male', dir: DIR.UP, speed: 52, pause: 0.9,
      patrol: [{ x: 3, y: 14 }, { x: 3, y: 5 }],
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'hoodie', topColor: 'burgundy', backpack: true },
      dialog: '¡Esta semana entrego el ensayo de Historia Social en la 106!'
    });
    H.addNPC(map, {
      x: 5, y: 16, sitting: true, name: 'Pato (Humanidades)', role: 'student', activity: '📖 Repasando',
      chatter: ['Resumiendo fotocopias'],
      gender: 'male', dir: DIR.RIGHT,
      config: { hairStyle: 'short', hairColor: 'black', glasses: 'round', topStyle: 'hoodie', topColor: 'navy', backpack: true },
      dialog: 'Qué paz leer acá cerca del patio interno antes del parcial.'
    });
    H.addNPC(map, {
      x: 18, y: 5, name: 'Mili (Humanidades)', role: 'student', activity: '🚶 Pasillo 100s',
      chatter: ['¿Dónde queda Rectorado?'],
      gender: 'female', dir: DIR.DOWN, speed: 50, pause: 0.9,
      patrol: [{ x: 18, y: 5 }, { x: 18, y: 16 }],
      config: { hairStyle: 'long', hairColor: 'brown', topStyle: 'tshirt', topColor: 'mustard', backpack: true },
      dialog: 'Recién salgo de la 124. ¿Ya probaste el agua caliente del dispenser?'
    });

    return map;
  }

  // --- PISO 1 DEL 100s: Ingeniería (DIIT) · Aulas 134 a 140 ---
  function buildSector135Ing() {
    const w = 22, h = 13;
    const zone = { x: 39, y: 100 };
    const map = H.createMap('sector_135_ing', 'Edificio 100s Piso 1 · Ingeniería (DIIT)', 'Aulas 134–140 · Depto. de Ingeniería e Inv. Tecnológicas (DIIT) · Aud. Pérez Esquivel', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 4, y: 10, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Aulas 134 a 140
    [134, 135, 136, 137, 138, 139, 140].forEach(function (num, idx) {
      const x = 3 + idx * 2;
      H.addRoomDoor(map, {
        x, y: 0,
        label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Piso 1 · Ingeniería (DIIT)', type: 'classroom', campusZone: zone, parentScene: 'sector_135_ing' },
        returnX: x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // DIIT (Dto Ingeniería) y Auditorio Pérez Esquivel
    H.addRoomDoor(map, {
      x: 7, y: h - 1, label: 'DIIT · ING.',
      room: { id: 'dto_ing', title: 'DIIT · Dto. de Ingeniería e Inv. Tecnológicas', subtitle: 'Edificio 100s · Piso 1', type: 'office', campusZone: zone, parentScene: 'sector_135_ing' },
      returnX: 7, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 15, y: h - 1, label: 'P. ESQUIVEL',
      room: { id: 'aud_perez_esquivel', title: 'Auditorio Pérez Esquivel', subtitle: 'Edificio 100s · Piso 1 (DIIT)', type: 'auditorium', campusZone: zone, parentScene: 'sector_135_ing' },
      returnX: 15, returnY: h - 2, returnDir: DIR.UP
    });

    // Escalera y ascensor de bajada a 100s PB
    H.setTile(map, 4, 11, T.STAIRS_DOWN);
    H.addPortal(map, {
      x: 4, y: 11,
      targetScene: 'sector_100', targetX: 4, targetY: 4, targetDir: DIR.DOWN,
      label: 'Bajar a PB 101–133'
    });
    H.addLabel(map, 4.5, 10.2, '↓ PB 101–133', { color: '#f5b82e', bg: 'rgba(40,24,12,0.9)', size: 9 });

    H.setTile(map, 12, 11, T.ELEVATOR);
    H.addPortal(map, {
      x: 12, y: 11,
      targetScene: 'sector_100', targetX: 12, targetY: 4, targetDir: DIR.DOWN,
      label: 'Ascensor a PB'
    });

    H.addProp(map, 10, 6, PROP.BENCH, { solid: true });
    H.addProp(map, 18, 6, PROP.PLANT_POT, { solid: true });
    H.addLabel(map, 11, 2.1, 'PABELLÓN DIIT · AULAS 134–140', { color: '#7ef5ff', bg: 'rgba(12,38,48,0.88)', size: 9 });
    H.addProp(map, 19, 3, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_diit', title: 'Pin UNLaM · DIIT', text: '¡Encontraste el pin dorado del Piso 1 de Ingeniería!' }
    });

    H.addNPC(map, {
      x: 8, y: 4, name: 'Ing. Roberto Díaz', role: 'professor', activity: '📝 Preparando clase',
      chatter: ['¿Listos para Análisis I?', 'Hoy vemos integrales'],
      gender: 'male', dir: DIR.RIGHT, speed: 46, pause: 1.5,
      patrol: [{ x: 6, y: 4 }, { x: 14, y: 4 }],
      config: { hairStyle: 'short', hairColor: 'silver', glasses: 'rect', facialHair: 'beard', topStyle: 'shirt', topColor: 'navy' },
      dialog: 'Bienvenido al piso de arriba de Humanidades: acá funciona el DIIT (Departamento de Ingeniería e Investigaciones Tecnológicas) con las aulas 134 a 140.'
    });
    H.addNPC(map, {
      x: 15, y: 8, name: 'Abril (Ing. Informática)', role: 'student', activity: '📄 Repasando',
      chatter: ['Me falta el punto 4 del TP'],
      gender: 'female', dir: DIR.LEFT,
      config: { hairStyle: 'bangs', hairColor: 'black', glasses: 'round', topStyle: 'unlam_jacket', topColor: 'unlam' },
      dialog: '¡Entrá a cualquier aula entre la 134 y la 140! Siempre hay algún profe dando clase de Análisis, Física o Álgebra.'
    });
    H.addNPC(map, {
      x: 10, y: 7, sitting: true, name: 'Gero (DIIT)', role: 'student', activity: '💻 Estudiando',
      chatter: ['¿Cómo era Bhaskara?'],
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'hoodie', topColor: 'charcoal', backpack: true },
      dialog: 'Dicen que si te sentás a tomar buenos apuntes en clase te suma hasta +3 en el examen.'
    });
    H.addNPC(map, {
      x: 2, y: 8, name: 'Cande (Ing. Ind.)', role: 'student', activity: '🚶 A cursar',
      chatter: ['Hoy toca la 138'],
      gender: 'female', dir: DIR.RIGHT, speed: 52, pause: 0.8,
      patrol: [{ x: 2, y: 8 }, { x: 16, y: 8 }],
      config: { hairStyle: 'ponytail', hairColor: 'dkbrown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: '¡Hola! ¿Cómo venís con el ingreso de Matemática, Geometría y Seminario?'
    });
    return map;
  }

  // --- SECTOR 200: Aulas 201–219, Aula Magna, Buffet, Socioculturales ---
  function buildSector200Magna() {
    const w = 24, h = 18;
    const zone = { x: 20, y: 89 };
    const map = H.createMap('sector_200_magna', 'Sector 201–219 · Aula Magna', 'Socioculturales · Buffet · Centro de Estudiantes · Graduados', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 12, y: 16, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Norte: 215, 214, 213, 212, 216, 217, 218, 219
    [215, 214, 213, 212, 216, 217, 218, 219].forEach(function (num, idx) {
      const x = 2 + idx * 2 + (idx >= 5 ? 2 : 0);
      H.addRoomDoor(map, {
        x, y: 0, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 200s · Magna', type: 'classroom', campusZone: zone, parentScene: 'sector_200_magna' },
        returnX: x, returnY: 1, returnDir: DIR.DOWN
      });
    });

    // Pabellón fila media: 211, 210, 209, 208
    H.buildPavilion(map, 9, 4, 12, 2, 'PABELLÓN 208–211');
    [211, 210, 209, 208].forEach(function (num, idx) {
      const x = 10 + idx * 3;
      H.addRoomDoor(map, {
        x, y: 5, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 200s', type: 'classroom', campusZone: zone, parentScene: 'sector_200_magna' },
        returnX: x, returnY: 6, returnDir: DIR.DOWN
      });
    });

    // Pabellón Aula Magna y Socioculturales (centro-oeste)
    H.buildPavilion(map, 3, 6, 7, 3, 'PAB. AULA MAGNA');
    H.addRoomDoor(map, {
      x: 4, y: 8, label: 'AULA MAGNA',
      room: { id: 'aula_magna', title: 'Aula Magna UNLaM', subtitle: 'Sector 200s', type: 'auditorium', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 4, returnY: 9, returnDir: DIR.DOWN
    });
    H.addRoomDoor(map, {
      x: 8, y: 8, label: 'SOCIOCULT.',
      room: { id: 'socioculturales', title: 'Socioculturales', subtitle: 'Sector 200s', type: 'office', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 8, returnY: 9, returnDir: DIR.DOWN
    });
    H.addProp(map, 21, 9, PROP.COLLECTIBLE_PIN, {
      interact: { action: 'collect_pin', pinId: 'pin_magna', title: 'Pin UNLaM · Aula Magna', text: '¡Encontraste el pin dorado del sector 200s!' }
    });

    // Sur: Centro Est, Buffet, 207, 206, Graduados, 204, 203, 202, 201
    H.addRoomDoor(map, {
      x: 2, y: h - 1, label: 'C. ESTUD.',
      room: { id: 'centro_estudiantes', title: 'Centro de Estudiantes', subtitle: 'Sector 200s', type: 'office', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 2, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 5, y: h - 1, label: 'BUFFET',
      room: { id: 'buffet_200', title: 'Buffet UNLaM', subtitle: 'Sector 200s', type: 'buffet', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 5, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 8, y: h - 1, label: '207',
      room: { id: 'aula_207', title: 'Aula 207', subtitle: 'Sector 200s', type: 'classroom', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 8, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 10, y: h - 1, label: '206',
      room: { id: 'aula_206', title: 'Aula 206', subtitle: 'Sector 200s', type: 'classroom', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 10, returnY: h - 2, returnDir: DIR.UP
    });
    H.addRoomDoor(map, {
      x: 14, y: h - 1, label: 'GRADUAD.',
      room: { id: 'graduados', title: 'Graduados', subtitle: 'Sector 200s', type: 'office', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 14, returnY: h - 2, returnDir: DIR.UP
    });
    [204, 203, 202, 201].forEach(function (num, idx) {
      const x = 16 + idx * 2;
      H.addRoomDoor(map, {
        x, y: h - 1, label: String(num),
        room: { id: 'aula_' + num, title: 'Aula ' + num, subtitle: 'Sector 200s', type: 'classroom', campusZone: zone, parentScene: 'sector_200_magna' },
        returnX: x, returnY: h - 2, returnDir: DIR.UP
      });
    });

    H.addRoomDoor(map, {
      x: 0, y: 12, label: 'BAÑOS',
      room: { id: 'bath_200', title: 'Baños Sector 200s', subtitle: 'Planta Baja', type: 'restroom', campusZone: zone, parentScene: 'sector_200_magna' },
      returnX: 1, returnY: 12, returnDir: DIR.RIGHT
    });

    H.addExitDoor(map, 12, h - 1, 'campus_exterior', 20, 92, DIR.DOWN, 'SALIR CAMPUS');
    H.addProp(map, 16, 11, PROP.BENCH, { solid: true });
    H.addProp(map, 19, 11, PROP.PLANT_POT, { solid: true });

    H.addNPC(map, {
      x: 15, y: 12, name: 'Bianca (Centro Est.)', role: 'student', activity: '☕ Recreo',
      chatter: ['¿Sale café del Buffet?'],
      gender: 'female', dir: DIR.LEFT,
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'hoodie', topColor: 'unlam', backpack: true },
      dialog: '¡Acá en el 200 tenés el Buffet y el Aula Magna! Justo estoy por entrar a la 203.'
    });
    H.addNPC(map, {
      x: 12, y: 10, name: 'Toto (200s)', role: 'student', activity: '🚶 Al Buffet',
      chatter: ['¿Salen empanadas?'],
      gender: 'male', dir: DIR.RIGHT, speed: 54, pause: 0.8,
      patrol: [{ x: 12, y: 10 }, { x: 21, y: 10 }],
      config: { hairStyle: 'short', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'coral', backpack: true },
      dialog: 'En el pabellón 208–211 siempre hay fila, mejor llegar temprano.'
    });
    return map;
  }

  // --- SECTOR 250: Arquitectura, Aulas 251–263, Labs 1–11, Lab. Física, Lab. Electrónica ---
  function buildSector250Arq() {
    const w = 14, h = 32;
    const zone = { x: 9, y: 86 };
    const map = H.createMap('sector_250_arq', 'Sector 251–263 · Arquitectura y Labs', 'Labs. 1 a 11 · 250–267 · Física · Electrónica · Aula Taller C', w, h, T.FLOOR_CORRIDOR, {
      campusZone: zone,
      defaultSpawn: { x: 7, y: 29, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CORRIDOR);

    // Oeste: aulas 251..263 impares (convencionales) + 265..267 + CAU + Física + 9 + Electrónica
    const westEntries = [
      { y: 2, label: '251', title: 'Aula 251', type: 'classroom' },
      { y: 4, label: '253', title: 'Aula 253', type: 'classroom' },
      { y: 6, label: '255', title: 'Aula 255', type: 'classroom' },
      { y: 8, label: '257', title: 'Aula 257', type: 'classroom' },
      { y: 10, label: '259', title: 'Aula 259', type: 'classroom' },
      { y: 12, label: 'LAB 261', title: 'Laboratorio 261', type: 'computer_lab' },
      { y: 14, label: '263', title: 'Aula 263', type: 'classroom' },
      { y: 16, label: 'LAB 265', title: 'Laboratorio 265', type: 'computer_lab' },
      { y: 18, label: 'LAB 266', title: 'Laboratorio 266', type: 'computer_lab' },
      { y: 20, label: 'LAB 267', title: 'Laboratorio 267', type: 'computer_lab' },
      { y: 22, label: 'CAU', title: 'CAU · Centro de Apoyo', type: 'office' },
      { y: 24, label: 'FÍSICA', title: 'Laboratorio de Física', type: 'science_lab' },
      { y: 26, label: 'LAB 9', title: 'Laboratorio 9', type: 'computer_lab' },
      { y: 28, label: 'ELECTR.', title: 'Laboratorio de Electrónica', type: 'computer_lab' }
    ];
    westEntries.forEach(function (e) {
      H.addRoomDoor(map, {
        x: 0, y: e.y, label: e.label,
        room: { id: 's250_' + e.label.replace(/\s+/g, '_').toLowerCase(), title: e.title, subtitle: 'Sector 250s · Arquitectura / Labs', type: e.type, campusZone: zone, parentScene: 'sector_250_arq' },
        returnX: 1, returnY: e.y, returnDir: DIR.RIGHT
      });
    });

    // Este: Labs 250..262 pares (con PCs) + Labs 1..11 + Dto Arquitectura / Taller C
    const eastEntries = [
      { y: 2, label: 'LAB 250', title: 'Laboratorio 250', type: 'computer_lab' },
      { y: 4, label: 'LAB 252', title: 'Laboratorio 252', type: 'computer_lab' },
      { y: 6, label: 'LAB 254', title: 'Laboratorio 254', type: 'computer_lab' },
      { y: 8, label: 'LAB 256', title: 'Laboratorio 256', type: 'computer_lab' },
      { y: 10, label: 'LAB 258', title: 'Laboratorio 258', type: 'computer_lab' },
      { y: 12, label: 'LAB 260', title: 'Laboratorio 260', type: 'computer_lab' },
      { y: 14, label: 'LAB 262', title: 'Laboratorio 262', type: 'computer_lab' },
      { y: 16, label: 'LAB 11', title: 'Laboratorio 11', type: 'computer_lab' },
      { y: 18, label: 'LAB 1', title: 'Laboratorio 1', type: 'computer_lab' },
      { y: 20, label: 'LAB 2', title: 'Laboratorio 2', type: 'computer_lab' },
      { y: 22, label: 'LAB 3-4', title: 'Laboratorios 3 y 4', type: 'computer_lab' },
      { y: 24, label: 'LAB 5-8', title: 'Laboratorios 5 a 8', type: 'computer_lab' },
      { y: 27, label: 'TALLER C', title: 'Dto. Arquitectura · Aula Taller "C"', type: 'classroom' }
    ];
    eastEntries.forEach(function (e) {
      H.addRoomDoor(map, {
        x: w - 1, y: e.y, label: e.label,
        room: { id: 's250_' + e.label.replace(/\s+/g, '_').toLowerCase(), title: e.title, subtitle: 'Sector 250s · Arquitectura / Labs', type: e.type, campusZone: zone, parentScene: 'sector_250_arq' },
        returnX: w - 2, returnY: e.y, returnDir: DIR.LEFT
      });
    });

    H.addExitDoor(map, 7, h - 1, 'campus_exterior', 9, 93, DIR.DOWN, 'SALIR CAMPUS');
    H.addLabel(map, 7, 1.5, 'PABELLÓN ARQUITECTURA & LABS', { color: '#f5d76e', bg: 'rgba(12,20,32,0.88)', size: 9 });
    H.addProp(map, 6, 15, PROP.BENCH, { solid: true });
    return map;
  }

  ns.Maps.buildSector100 = buildSector100;
  ns.Maps.buildSector135Ing = buildSector135Ing;
  ns.Maps.buildSector200Magna = buildSector200Magna;
  ns.Maps.buildSector250Arq = buildSector250Arq;
})(window.UNLaM);
