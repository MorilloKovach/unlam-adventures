window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Campus exterior fiel a https://ramirosanabria.dev/mapaunlam.html
  // Norte: LA PAZ | Sur: FLORENCIO VARELA (Entrada Principal) | Oeste: AV. PRESIDENTE PERÓN | Este: Vías del tren
  function buildCampus() {
    const W = 82;
    const H_MAP = 114;
    const map = H.createMap(
      'campus_exterior',
      'Campus UNLaM',
      'Universidad Nacional de La Matanza · San Justo',
      W, H_MAP,
      T.GRASS,
      {
        isOutdoor: true,
        defaultSpawn: { x: 24, y: 108, dir: DIR.UP }
      }
    );

    // Calles perimetrales
    H.fillRect(map, 0, 0, W, 3, T.ROAD);           // Norte: La Paz
    H.fillRect(map, 0, 3, W, 1, T.SIDEWALK);
    H.fillRect(map, 0, 110, W, 4, T.ROAD);        // Sur: Florencio Varela
    H.fillRect(map, 0, 109, W, 1, T.SIDEWALK);
    H.fillRect(map, 0, 0, 4, H_MAP, T.ROAD);      // Oeste: Av. Presidente Perón
    H.fillRect(map, 4, 3, 1, 107, T.SIDEWALK);

    // Borde perimetral con reja y portones
    H.fillRect(map, 5, 4, 62, 1, T.FENCE);
    H.fillRect(map, 5, 108, 62, 1, T.FENCE);
    H.fillRect(map, 5, 4, 1, 105, T.FENCE);

    // Vías dobles curvas del tren al Este
    for (let y = 26; y < H_MAP; y++) {
      const curve = y < 56 ? Math.round((56 - y) * 0.42) : 0;
      const rx = 64 + curve;
      if (rx + 7 < W) {
        H.fillRect(map, rx, y, 8, 1, T.RAIL_BED);
        H.setTile(map, rx + 2, y, T.RAIL_TRACK);
        H.setTile(map, rx + 5, y, T.RAIL_TRACK);
      } else {
        H.fillRect(map, rx, y, W - rx, 1, T.RAIL_BED);
        if (rx + 2 < W) H.setTile(map, rx + 2, y, T.RAIL_TRACK);
      }
    }

    // --- ZONA NORTE: DEPORTES Y ESTACIONAMIENTOS ---
    // Rugby (NO)
    H.fillRect(map, 14, 6, 15, 10, T.FIELD_GREEN);
    H.fillRect(map, 14, 10, 15, 1, T.FIELD_LINE);
    H.addLabel(map, 21.5, 11, 'RUGBY', { color: '#fff', bg: 'rgba(20,70,25,0.75)', size: 12 });

    // Pista de atletismo (ovalada simplificada bajo rugby)
    H.fillRect(map, 12, 17, 19, 5, T.TRACK);
    H.fillRect(map, 15, 18, 13, 3, T.GRASS_LIGHT);
    H.addLabel(map, 21.5, 19.5, 'PISTA DE ATLETISMO', { color: '#3b2c10', bg: 'rgba(255,244,204,0.8)', size: 9 });

    // Fútbol (NE)
    H.fillRect(map, 36, 6, 18, 10, T.FIELD_GREEN);
    H.fillRect(map, 45, 6, 1, 10, T.FIELD_LINE);
    H.addLabel(map, 45, 11, 'FÚTBOL', { color: '#fff', bg: 'rgba(20,70,25,0.75)', size: 12 });
    H.addProp(map, 45, 16, PROP.SIGN_POST, {
      solid: true,
      interact: { action: 'minigame_penalty', title: '⚽ Penales · Cancha Norte', text: 'Desafío de 5 penales con barra de precisión.' }
    });

    // Entrada Norte (La Paz)
    H.fillRect(map, 31, 3, 4, 24, T.PATH_STONE);
    H.addLabel(map, 33, 1.5, 'LA PAZ', { color: '#fff', bg: 'rgba(15,23,34,0.8)', size: 12 });
    H.addSign(map, 30, 5, 'Entrada La Paz', 'Acceso norte hacia canchas deportivas y estacionamientos.', true);

    // Estacionamiento Estudiantes (NO-medio)
    H.fillRect(map, 6, 25, 14, 17, T.PARKING);
    for (let py = 27; py <= 39; py += 4) {
      H.fillRect(map, 7, py, 12, 1, T.PARKING_LINE);
    }
    H.fillRect(map, 4, 34, 3, 3, T.PARKING); // portón Perón
    H.addLabel(map, 13, 31, 'ESTACIONAMIENTO\nESTUDIANTES', { color: '#fff', bg: 'rgba(30,60,110,0.85)', size: 9 });
    H.addProp(map, 8, 28, PROP.CAR_RED, { solid: true });
    H.addProp(map, 12, 28, PROP.CAR_WHITE, { solid: true });
    H.addProp(map, 16, 32, PROP.CAR_BLUE, { solid: true });
    H.addProp(map, 9, 36, PROP.CAR_YELLOW, { solid: true });

    // Estacionamiento Docentes y Administrativos
    H.fillRect(map, 6, 43, 11, 11, T.PARKING);
    H.fillRect(map, 4, 48, 3, 2, T.PARKING); // portón Perón
    H.addLabel(map, 11.5, 46, 'ESTAC. DOCENTES', { color: '#fff', bg: 'rgba(30,60,110,0.82)', size: 8 });
    H.addProp(map, 8, 49, PROP.CAR_WHITE, { solid: true });
    H.addProp(map, 13, 49, PROP.CAR_RED, { solid: true });

    // Estacionamiento Este + Quincho
    H.fillRect(map, 36, 22, 18, 11, T.PARKING);
    H.addLabel(map, 45, 27, 'ESTACIONAMIENTO (E)', { color: '#fff', bg: 'rgba(30,60,110,0.85)', size: 10 });
    H.addProp(map, 39, 25, PROP.CAR_BLUE, { solid: true });
    H.addProp(map, 48, 25, PROP.CAR_YELLOW, { solid: true });
    H.addProp(map, 42, 30, PROP.CAR_WHITE, { solid: true });

    H.fillRect(map, 46, 34, 8, 4, T.FLOOR_PLAZA);
    H.addLabel(map, 50, 36, 'QUINCHO', { color: '#111827', bg: 'rgba(255,255,255,0.85)', size: 9 });

    // Fútbol y Hockey + Cajón de arena
    H.fillRect(map, 39, 40, 12, 16, T.FIELD_GREEN);
    H.fillRect(map, 39, 48, 12, 1, T.FIELD_LINE);
    H.addLabel(map, 45, 48, 'FÚTBOL Y\nHOCKEY', { color: '#fff', bg: 'rgba(20,70,25,0.75)', size: 9 });

    H.fillRect(map, 52, 41, 6, 6, T.SAND);
    H.addLabel(map, 55, 44, 'CAJÓN\nARENA', { color: '#4a3d10', bg: 'rgba(255,248,200,0.85)', size: 8 });

    // Playón gris central-norte
    H.fillRect(map, 19, 39, 19, 17, T.FLOOR_PLAZA);
    H.fillRect(map, 20, 24, 16, 15, T.FLOOR_PLAZA);

    // --- CAMINOS Y CORREDORES DEL CAMPUS ---
    // Corredor central peatonal Norte-Sur (entre columnas Centro-Oeste y Centro-Este)
    H.fillRect(map, 27, 56, 7, 37, T.PATH_CENTRAL);
    // Canteros verdes en el corredor central
    H.fillRect(map, 30, 61, 1, 4, T.FLOWER_BED);
    H.fillRect(map, 30, 72, 1, 4, T.FLOWER_BED);
    H.fillRect(map, 30, 83, 1, 4, T.FLOWER_BED);

    // Paseo de conexión entre Perón, franja oeste y corredor central
    H.fillRect(map, 4, 66, 3, 2, T.PATH_STONE); // Portón Perón peatonal
    H.fillRect(map, 11, 56, 16, 2, T.PATH_STONE);
    H.fillRect(map, 11, 67, 16, 2, T.PATH_STONE);
    H.fillRect(map, 11, 78, 16, 2, T.PATH_STONE);
    H.fillRect(map, 11, 90, 22, 3, T.PATH_CENTRAL);

    // Explanada sur (desde Entrada Principal Florencio Varela)
    H.fillRect(map, 22, 92, 6, 19, T.PATH_CENTRAL);
    H.fillRect(map, 14, 93, 44, 3, T.PATH_STONE);
    H.fillRect(map, 28, 93, 3, 15, T.GRASS_LIGHT);
    H.fillRect(map, 5, 96, 17, 12, T.GRASS_LIGHT);
    H.fillRect(map, 46, 93, 12, 15, T.GRASS_LIGHT);
    H.fillRect(map, 34, 89, 25, 4, T.PATH_STONE);

    // Fuente circular en plaza central-sur y junto al Teatro
    H.addProp(map, 29, 91, PROP.FOUNTAIN, { solid: true });
    H.addProp(map, 7, 103, PROP.FOUNTAIN, { solid: true });

    // --- EDIFICIOS: FRANJA EXTREMO OESTE (de norte a sur) ---
    // 700s / Odontología (3 pisos)
    H.drawBuildingExterior(map, {
      id: 'sector_700_pb',
      name: 'Edificio 700s · Odontología',
      x: 6, y: 55, w: 6, h: 4,
      roofKey: 's700',
      label: '700s\nODONTO',
      labelSize: 8,
      targetScene: 'sector_700_pb',
      doors: [
        { x: 9, y: 58, targetScene: 'sector_700_pb', targetX: 9, targetY: 12, targetDir: DIR.UP, label: '700s PB' }
      ]
    });

    // Laboratorios A y B
    H.drawBuildingExterior(map, {
      id: 'labs_ab',
      name: 'Laboratorios A y B',
      x: 6, y: 60, w: 6, h: 5,
      roofKey: 'labsab',
      label: 'LABS\nA y B',
      labelSize: 9,
      targetScene: 'labs_ab',
      doors: [
        { x: 9, y: 64, targetScene: 'labs_ab', targetX: 8, targetY: 10, targetDir: DIR.UP, label: 'Labs A y B' }
      ]
    });

    // Sector Administrativo
    H.drawBuildingExterior(map, {
      id: 'sector_admin',
      name: 'Sector Administrativo',
      x: 6, y: 69, w: 6, h: 6,
      roofKey: 'gris',
      label: 'SECTOR\nADMIN.',
      labelSize: 8,
      targetScene: 'sector_admin',
      doors: [
        { x: 9, y: 74, targetScene: 'sector_admin', targetX: 7, targetY: 9, targetDir: DIR.UP, label: 'Admin' }
      ]
    });

    // Arquitectura / 251–263
    H.drawBuildingExterior(map, {
      id: 'sector_250_arq',
      name: 'Aulas 251–263 · Arquitectura y Labs',
      x: 6, y: 79, w: 6, h: 14,
      roofKey: 's250',
      label: '251–263\nARQ. / LABS',
      labelSize: 8,
      targetScene: 'sector_250_arq',
      doors: [
        { x: 9, y: 92, targetScene: 'sector_250_arq', targetX: 7, targetY: 29, targetDir: DIR.UP, label: '251-263' }
      ]
    });

    // --- EDIFICIOS: COLUMNA CENTRO-OESTE (al oeste del corredor central) ---
    // 309–349 Económicas y Auditorios
    H.drawBuildingExterior(map, {
      id: 'sector_300_econ',
      name: 'Aulas 309–349 · Económicas',
      x: 15, y: 58, w: 11, h: 9,
      roofKey: 's300',
      label: '309–349\nECONÓMICAS\nAUDITORIOS',
      labelSize: 9,
      targetScene: 'sector_300_econ',
      doors: [
        { x: 20, y: 66, targetScene: 'sector_300_econ', targetX: 11, targetY: 22, targetDir: DIR.UP, label: '309-349' }
      ]
    });

    // 220–243 / 301–308 Idiomas y Banco
    H.drawBuildingExterior(map, {
      id: 'sector_220_300',
      name: 'Aulas 220–243 / 301–308 · Idiomas y Banco',
      x: 15, y: 69, w: 11, h: 9,
      roofKey: 's220',
      label: '220–243 / 301–308\nIDIOMAS · BANCO',
      labelSize: 8,
      targetScene: 'sector_220_300',
      doors: [
        { x: 20, y: 77, targetScene: 'sector_220_300', targetX: 11, targetY: 20, targetDir: DIR.UP, label: '220-308' }
      ]
    });

    // Salón de las Américas
    H.drawBuildingExterior(map, {
      id: 'americas',
      name: 'Salón de las Américas',
      x: 15, y: 80, w: 11, h: 5,
      roofKey: 'gris',
      label: 'SALÓN DE LAS\nAMÉRICAS',
      labelSize: 9,
      targetScene: 'americas',
      doors: [
        { x: 21, y: 84, targetScene: 'americas', targetX: 9, targetY: 12, targetDir: DIR.UP, label: 'Américas' }
      ]
    });

    // 201–215 / Aula Magna / Buffet
    H.drawBuildingExterior(map, {
      id: 'sector_200_magna',
      name: 'Aulas 201–215 · Aula Magna · Buffet',
      x: 15, y: 86, w: 11, h: 6,
      roofKey: 's200',
      label: '201–215 · MAGNA\nBUFFET',
      labelSize: 8,
      targetScene: 'sector_200_magna',
      doors: [
        { x: 20, y: 91, targetScene: 'sector_200_magna', targetX: 12, targetY: 16, targetDir: DIR.UP, label: '201-215' }
      ]
    });

    // --- EDIFICIOS: COLUMNA CENTRO-ESTE (al este del corredor central) ---
    // Radio Universidad
    H.drawBuildingExterior(map, {
      id: 'radio',
      name: 'Radio Universidad',
      x: 34, y: 55, w: 4, h: 4,
      roofKey: 'radio',
      label: 'RADIO',
      labelSize: 8,
      targetScene: 'radio',
      doors: [
        { x: 36, y: 58, targetScene: 'radio', targetX: 6, targetY: 8, targetDir: DIR.UP, label: 'Radio' }
      ]
    });

    // 613–620 Artes y Medios + Acceso Planta Alta / Comedor
    H.drawBuildingExterior(map, {
      id: 'sector_600_com',
      name: '613–620 · Artes y Medios',
      x: 39, y: 55, w: 13, h: 4,
      roofKey: 's600',
      label: '613–620 · ARTES Y MEDIOS · ESTUDIOS',
      labelSize: 8,
      targetScene: 'sector_600_com',
      doors: [
        { x: 43, y: 58, targetScene: 'sector_600_com', targetX: 11, targetY: 10, targetDir: DIR.UP, label: '613-620' },
        { x: 48, y: 58, targetScene: 'planta_alta_deportes', targetX: 14, targetY: 12, targetDir: DIR.UP, label: 'Comedor / PA', tile: T.STAIRS_UP }
      ]
    });

    // 500–612 Ciencias de la Salud
    H.drawBuildingExterior(map, {
      id: 'sector_500_salud',
      name: 'Aulas 500–612 · Cs. de la Salud',
      x: 34, y: 60, w: 17, h: 10,
      roofKey: 's500',
      label: 'AULAS 501–612\nDTO. CS. DE LA SALUD\nLAB. KINESIOLOGÍA',
      labelSize: 9,
      targetScene: 'sector_500_salud',
      doors: [
        { x: 38, y: 69, targetScene: 'sector_500_salud', targetX: 12, targetY: 18, targetDir: DIR.UP, label: '500-612' }
      ]
    });

    // 401–421 Derecho y Ciencia Política
    H.drawBuildingExterior(map, {
      id: 'sector_400_der',
      name: 'Aulas 401–421 · Derecho y Cs. Política',
      x: 34, y: 71, w: 17, h: 8,
      roofKey: 's400',
      label: 'AULAS 401–421\nDERECHO Y CS. POLÍTICA\nLABS. CLÍNICOS',
      labelSize: 9,
      targetScene: 'sector_400_der',
      doors: [
        { x: 39, y: 78, targetScene: 'sector_400_der', targetX: 12, targetY: 14, targetDir: DIR.UP, label: '401-421' }
      ]
    });

    // Biblioteca Leopoldo Marechal
    H.drawBuildingExterior(map, {
      id: 'biblioteca',
      name: 'Biblioteca Leopoldo Marechal',
      x: 34, y: 80, w: 17, h: 4,
      roofKey: 'biblio',
      label: 'BIBLIOTECA LEOPOLDO MARECHAL',
      labelSize: 9,
      targetScene: 'biblioteca',
      doors: [
        { x: 42, y: 83, targetScene: 'biblioteca', targetX: 10, targetY: 13, targetDir: DIR.UP, label: 'Biblioteca' }
      ]
    });

    // Box de Entrenamiento & Gimnasio J. M. Fangio
    H.drawBuildingExterior(map, {
      id: 'gimnasio',
      name: 'Gimnasio Juan Manuel Fangio / Box',
      x: 34, y: 85, w: 17, h: 4,
      roofKey: 'deportes',
      label: 'GIMNASIO FANGIO · BOX ENTRENAMIENTO',
      labelSize: 8,
      targetScene: 'gimnasio',
      doors: [
        { x: 42, y: 88, targetScene: 'gimnasio', targetX: 10, targetY: 13, targetDir: DIR.UP, label: 'Gimnasio' }
      ]
    });

    // Natatorio y Vestuarios (flanco Este)
    H.fillRect(map, 52, 71, 6, 15, T.FLOOR_DECK);
    H.drawBuildingExterior(map, {
      id: 'natatorio',
      name: 'Natatorio y Vestuarios',
      x: 53, y: 75, w: 5, h: 9,
      roofKey: 'natatorio',
      label: 'NATATORIO',
      labelSize: 8,
      targetScene: 'natatorio',
      doors: [
        { x: 55, y: 83, targetScene: 'natatorio', targetX: 8, targetY: 12, targetDir: DIR.UP, label: 'Natatorio' }
      ]
    });

    // --- ZONA SUR (sobre Florencio Varela) ---
    // Enfermería & Centro de Copiado El Mástil (ARRIBA del Teatro)
    H.fillRect(map, 10, 99, 14, 2, T.PATH_STONE);
    H.drawBuildingExterior(map, {
      id: 'enfermeria',
      name: 'Enfermería',
      x: 11, y: 96, w: 4, h: 3,
      roofKey: 'enfermeria',
      label: '✚ ENF.',
      labelSize: 8,
      targetScene: 'enfermeria',
      doors: [
        { x: 13, y: 98, targetScene: 'enfermeria', targetX: 6, targetY: 8, targetDir: DIR.UP, label: 'Enfermería' }
      ]
    });

    H.drawBuildingExterior(map, {
      id: 'copiado',
      name: 'Centro de Copiado El Mástil',
      x: 16, y: 96, w: 4, h: 3,
      roofKey: 'copiado',
      label: 'COPIADO',
      labelSize: 7,
      targetScene: 'copiado',
      doors: [
        { x: 18, y: 98, targetScene: 'copiado', targetX: 6, targetY: 8, targetDir: DIR.UP, label: 'El Mástil' }
      ]
    });

    // Teatro Universidad (sobre Florencio Varela, debajo de Enfermería y Copiado)
    H.drawBuildingExterior(map, {
      id: 'teatro',
      name: 'Teatro Universidad',
      x: 11, y: 102, w: 9, h: 4,
      roofKey: 'teatro',
      label: 'TEATRO UNLaM',
      labelSize: 9,
      targetScene: 'teatro',
      doors: [
        { x: 15, y: 105, targetScene: 'teatro', targetX: 9, targetY: 13, targetDir: DIR.UP, label: 'Teatro' }
      ]
    });
    H.fillRect(map, 11, 106, 12, 2, T.PATH_STONE);

    // Edificio 100s / Rectorado / Humanidades e Ingeniería (DIIT)
    H.drawBuildingExterior(map, {
      id: 'sector_100',
      name: 'Edificio 100s · Humanidades e Ingeniería (DIIT)',
      x: 32, y: 95, w: 14, h: 11,
      roofKey: 's100',
      label: '101–133 · HUMANIDADES · DIIT\nRECTORADO · LABS 131–133\n(Piso arriba: 134–140 DIIT)',
      labelSize: 8,
      targetScene: 'sector_100',
      doors: [
        { x: 39, y: 105, targetScene: 'sector_100', targetX: 11, targetY: 18, targetDir: DIR.UP, label: '100s' },
        { x: 32, y: 100, targetScene: 'sector_100', targetX: 1, targetY: 16, targetDir: DIR.RIGHT, label: '100s Oeste' }
      ]
    });

    // Polo Tecnológico (SE)
    H.drawBuildingExterior(map, {
      id: 'polo_tecnologico',
      name: 'Polo Tecnológico',
      x: 49, y: 99, w: 8, h: 7,
      roofKey: 'polo',
      label: 'POLO\nTECNOLÓGICO',
      labelSize: 8,
      targetScene: 'polo_tecnologico',
      doors: [
        { x: 52, y: 105, targetScene: 'polo_tecnologico', targetX: 8, targetY: 11, targetDir: DIR.UP, label: 'Polo Tec.' }
      ]
    });

    // --- ENTRADA PRINCIPAL (FLORENCIO VARELA) ---
    H.fillRect(map, 22, 108, 6, 2, T.PATH_CENTRAL);
    // Salida voluntaria en colectivo hacia el departamento o Plaza de San Justo
    H.addExitDoor(map, 22, 111, 'plaza_san_justo', 29, 14, DIR.LEFT, '🌳 PLAZA SAN JUSTO');
    H.addExitDoor(map, 24, 111, 'departamento', 7, 8, DIR.UP, '🚌 COLECTIVO A CASA');
    H.addExitDoor(map, 25, 111, 'departamento', 7, 8, DIR.UP, null);
    H.addExitDoor(map, 27, 111, 'shopping_san_justo', 10, 12, DIR.UP, '🛍️ SHOPPING');
    map.portals.forEach(function (p) {
      if (p.targetScene === 'departamento') p.useBus = true;
      if (p.targetScene === 'plaza_san_justo') p.useBusTo = 'plaza_san_justo';
      if (p.targetScene === 'shopping_san_justo') p.useBusTo = 'shopping_san_justo';
    });
    H.addLabel(map, 25, 112.7, 'AV. FLORENCIO VARELA  ·  ENTRADA PRINCIPAL', {
      color: '#f5b82e',
      bg: 'rgba(0,70,40,0.92)',
      size: 11
    });
    H.addLabel(map, 2, 72, 'AV. PTE. PERÓN', {
      color: '#fff',
      bg: 'rgba(15,23,34,0.82)',
      size: 10
    });

    // Bandera UNLaM y carteles guía en entrada
    H.addProp(map, 21, 106, PROP.FLAG_UNLAM, { solid: true });
    H.addProp(map, 28, 106, PROP.FLAG_UNLAM, { solid: true });
    H.addProp(map, 27, 104, PROP.NOTICE_BOARD, {
      solid: true,
      interact: { action: 'notice_board', title: 'Cartelera UNLaM', text: 'Avisos y novedades del campus.' }
    });
    H.addProp(map, 27, 92, PROP.WATER_DISPENSER, {
      solid: true,
      interact: { action: 'water_dispenser', title: 'Dispenser de Agua Caliente', text: 'Recargá tu termo para el mate.' }
    });
    H.addSign(
      map, 23, 104,
      '¡Bienvenido/a a la UNLaM!',
      'Derecha: Edificio 100s (Humanidades, Rectorado y DIIT / Ingeniería arriba con aulas 134–140) y Polo Tecnológico. Izquierda: Teatro Universidad, y arriba del Teatro: Enfermería y Centro de Copiado El Mástil. Al frente: Corredor Central. ¡Usá [M] para abrir el mapa!',
      true
    );
    H.addSign(
      map, 28, 86,
      'Corredor Central UNLaM',
      'Oeste: 201–215 (Magna/Buffet), Américas, 220–308 (Idiomas/Banco), 309–349 (Económicas). Este: Gimnasio, Biblioteca, 401–421 (Derecho), 500–612 (Salud) y 613–620 (Medios).',
      true
    );

    // Árboles, bancos y faroles decorativos (sin bloquear caminos ni puertas)
    const trees = [
      [7, 7], [9, 14], [58, 8], [59, 18], [58, 30], [58, 56],
      [6, 94], [18, 106], [47, 94], [57, 94], [46, 107], [58, 105],
      [30, 96], [30, 104], [14, 103], [58, 66]
    ];
    trees.forEach(function (p) {
      if (H.getTile(map, p[0], p[1]) === T.GRASS || H.getTile(map, p[0], p[1]) === T.GRASS_LIGHT) {
        H.addProp(map, p[0], p[1], PROP.TREE, { solid: true });
      }
    });

    const benches = [[28, 63], [32, 63], [28, 74], [32, 74], [28, 84], [22, 95]];
    benches.forEach(function (p) {
      H.addProp(map, p[0], p[1], PROP.BENCH, { solid: true });
    });

    const lamps = [[23, 103], [27, 95], [27, 81], [33, 81], [27, 68], [33, 68], [27, 58], [33, 58]];
    lamps.forEach(function (p) {
      H.addProp(map, p[0], p[1], PROP.LAMP, { solid: true });
    });

    // NPCs estudiantes y actividades en todo el campus
    H.addNPC(map, {
      x: 23, y: 102,
      name: 'Prof. Laura (Clubes UNLaM)',
      role: 'professor',
      interactionKind: 'club_office',
      activity: '🏅 Clubes UNLaM',
      proximityRadius: 3.5,
      proximityText: '¿Ya te anotaste a un Club de la UNLaM?',
      chatter: ['¡Elegí tu club!', '¡Beneficios pasivos!'],
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'bun', hairColor: 'dkbrown', glasses: 'round', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: false },
      dialog: '¡Hola! Soy la Prof. Laura, coordinadora de Clubes Extracurriculares. Elegí tu club para sumar ventajas todos los días.'
    });

    H.addNPC(map, {
      x: 26, y: 105,
      name: 'Camila (Ingresante)',
      role: 'student',
      activity: '🗺️ Orientándose',
      gender: 'female',
      dir: DIR.LEFT,
      config: { hairStyle: 'ponytail', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: '¡Hola! ¿Primera vez en la facu? A la derecha está Humanidades e Ingeniería (DIIT): si subís la escalera llegás a las aulas 134 a 140. A la izquierda está el Teatro, y arriba tenés Enfermería y El Mástil.'
    });
    H.addNPC(map, {
      x: 36, y: 106,
      name: 'Tomás (Ingeniería · DIIT)',
      role: 'student',
      activity: '💻 DIIT',
      chatter: ['¿Te toca en la 134?', 'Voy al Lab 132'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'curly', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'navy' },
      dialog: 'En PB del 100s están los Laboratorios 131 a 133 con computadoras. ¡Y en el piso de arriba funciona el DIIT con las aulas 134 a 140!'
    });

    // Grupo de amigos charlando afuera del DIIT / 100s
    H.addNPC(map, {
      x: 41, y: 106,
      storyId: 'miziano',
      name: 'Miziano Tesiano',
      role: 'student',
      activity: '💬 Historia',
      chatter: ['PCS es materia filtro', 'Posta te digo...'],
      gender: 'male',
      dir: DIR.RIGHT,
      config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'hoodie', topColor: 'charcoal', backpack: true },
      dialog: 'PCS es materia filtro. Si no practicás código y diagramas desde el primer día, te pasa por arriba.'
    });
    H.addNPC(map, {
      x: 43, y: 106,
      storyId: 'mica',
      name: 'Mica (DIIT)',
      role: 'student',
      activity: '💬 Historia',
      chatter: ['¿Estudiaron en biblioteca?', 'Sube re bien la nota'],
      gender: 'female',
      dir: DIR.LEFT,
      config: { hairStyle: 'bangs', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: 'Coincido con Miziano Tesiano, PCS te liquida si te dormís. Para el ingreso de Ingeniería (Matemática, Geometría y Seminario), ir a la Biblioteca Leopoldo Marechal te mejora muchísimo la nota del examen.'
    });
    H.addNPC(map, {
      x: 42, y: 107,
      storyId: 'nahu',
      name: 'Nahu (DIIT)',
      role: 'student',
      activity: '💬 Historia',
      chatter: ['¡Arriba están 134 a 140!', 'A estudiar'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'tshirt', topColor: 'navy', backpack: true },
      dialog: 'Las aulas del ingreso de Ingeniería están acá arriba en el DIIT (134, 136 y 138). ¡No llegues tarde el día del examen porque te queda menos tiempo!'
    });
    H.addNPC(map, {
      x: 29, y: 89,
      storyId: 'lucia',
      name: 'Lucía (Comunicación)',
      role: 'student',
      activity: '📷 Historia',
      gender: 'female',
      dir: DIR.DOWN,
      config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'jeans' },
      dialog: 'En el 201–215 está el Buffet y el Aula Magna. ¡Y si caminás todo derecho al norte llegás al 613–620, los estudios de grabación y Radio Universidad!'
    });
    H.addNPC(map, {
      x: 32, y: 76,
      name: 'Martín (Derecho)',
      role: 'student',
      activity: '📚 Estudiando',
      gender: 'male',
      dir: DIR.LEFT,
      config: { hairStyle: 'short', hairColor: 'blonde', topStyle: 'shirt', topColor: 'white', facialHair: 'stubble' },
      dialog: 'La Biblioteca Leopoldo Marechal está justo al sur del bloque 400s. Un diez para estudiar antes de los parciales.'
    });
    H.addNPC(map, {
      x: 28, y: 65,
      name: 'Sofía (Económicas)',
      role: 'student',
      activity: '☕ Descanso',
      gender: 'female',
      dir: DIR.RIGHT,
      config: { hairStyle: 'bangs', hairColor: 'dkbrown', glasses: 'round', topStyle: 'hoodie', topColor: 'lilac' },
      dialog: 'Adentro de Económicas (309–349) están los auditorios Nicoletti y Martí, y Dirección de Alumnos. Enfrente tenés Salud (501–612)!'
    });
    H.addNPC(map, {
      x: 19, y: 100,
      name: 'Valentín (Deportes)',
      role: 'student',
      activity: '📄 Con apuntes',
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'buzz', hairColor: 'black', topStyle: 'tshirt', topColor: 'mustard', bottomStyle: 'shorts' },
      dialog: 'Acá arriba del Teatro están Enfermería y el Centro de Copiado El Mástil. ¡Y en el norte tenés la pista, rugby y fútbol!'
    });

    // Estudiantes mateando en la plaza verde sur (donde antes había edificios)
    H.addNPC(map, {
      x: 29, y: 99,
      name: 'Agustín',
      role: 'student',
      activity: '🧉 Mateando',
      chatter: ['¿Un mate?', '¡Qué lindo día en la facu!'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'dkbrown', topStyle: 'tshirt', topColor: 'unlam', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Pasá! Estamos tomando unos mates en el pasto antes de entrar a cursar.'
    });
    H.addNPC(map, {
      x: 30, y: 99,
      name: 'Micaela',
      role: 'student',
      activity: '🧉 Mateando',
      chatter: ['Después vamos al buffet', 'Falta poco para el parcial'],
      gender: 'female',
      dir: DIR.LEFT,
      config: { hairStyle: 'long', hairColor: 'blonde', topStyle: 'hoodie', topColor: 'mustard', bottomStyle: 'jeans', backpack: false },
      dialog: 'Nada le gana a unos mates al sol entre cursada y cursada.'
    });

    // Estudiantes caminando por el Corredor Central
    H.addNPC(map, {
      x: 29, y: 80,
      name: 'Nicolás',
      role: 'student',
      activity: '🚶 Yendo a cursar',
      chatter: ['¡Llego tarde!'],
      gender: 'male',
      dir: DIR.UP,
      speed: 62,
      pause: 0.6,
      patrol: [{ x: 29, y: 85 }, { x: 29, y: 60 }],
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'hoodie', topColor: 'charcoal', backpack: true },
      dialog: '¡Perdón, voy corriendo al 309 que ya pasó lista el profe!'
    });
    H.addNPC(map, {
      x: 31, y: 62,
      name: 'Florencia',
      role: 'student',
      activity: '🚶 Yendo a cursar',
      gender: 'female',
      dir: DIR.DOWN,
      speed: 58,
      pause: 0.8,
      patrol: [{ x: 31, y: 60 }, { x: 31, y: 86 }],
      config: { hairStyle: 'curly', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: '¡Qué largo es el corredor central cuando estás llegando justo!'
    });

    // Corredores en la Pista de Atletismo (NO)
    H.addNPC(map, {
      x: 13, y: 17,
      name: 'Ezequiel (Atletismo)',
      role: 'athlete',
      activity: '🏃 Corriendo',
      chatter: ['¡Una vuelta más!'],
      gender: 'male',
      dir: DIR.RIGHT,
      speed: 108,
      pause: 0,
      patrol: [{ x: 13, y: 17 }, { x: 29, y: 17 }, { x: 29, y: 21 }, { x: 13, y: 21 }],
      config: { hairStyle: 'buzz', hairColor: 'brown', topStyle: 'tshirt', topColor: 'unlam', bottomStyle: 'shorts', backpack: false },
      dialog: '¡Metiendo fondo en la pista de atletismo de la UNLaM!'
    });
    H.addNPC(map, {
      x: 29, y: 21,
      name: 'Julieta (Atletismo)',
      role: 'athlete',
      activity: '🏃 Corriendo',
      gender: 'female',
      dir: DIR.LEFT,
      speed: 102,
      pause: 0,
      patrol: [{ x: 29, y: 21 }, { x: 13, y: 21 }, { x: 13, y: 17 }, { x: 29, y: 17 }],
      config: { hairStyle: 'ponytail', hairColor: 'black', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'shorts', backpack: false },
      dialog: 'Entrenamos todas las tardes acá. ¡Sumate cuando quieras!'
    });

    // Futbolistas en cancha de Fútbol (NE)
    H.addNPC(map, {
      x: 38, y: 9,
      name: 'Lautaro (Fútbol)',
      role: 'athlete',
      activity: '⚽ Entrenando',
      chatter: ['¡Pasámela!', '¡Buena!'],
      gender: 'male',
      dir: DIR.RIGHT,
      speed: 92,
      pause: 0.3,
      patrol: [{ x: 38, y: 9 }, { x: 51, y: 9 }, { x: 51, y: 13 }, { x: 38, y: 13 }],
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'tshirt', topColor: 'unlam', bottomStyle: 'shorts', backpack: false },
      dialog: '¡Estamos preparando el torneo interuniversitario de fútbol 11!'
    });
    H.addNPC(map, {
      x: 50, y: 12,
      name: 'Mateo (Fútbol)',
      role: 'athlete',
      activity: '⚽ Entrenando',
      gender: 'male',
      dir: DIR.LEFT,
      speed: 88,
      pause: 0.4,
      patrol: [{ x: 50, y: 12 }, { x: 39, y: 12 }, { x: 39, y: 8 }, { x: 50, y: 8 }],
      config: { hairStyle: 'curly', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'navy', bottomStyle: 'shorts', backpack: false },
      dialog: '¡Corriendo a dos puntas en la cancha norte!'
    });

    // Rugbiers en cancha de Rugby (NO)
    H.addNPC(map, {
      x: 16, y: 8,
      name: 'Bautista (Rugby)',
      role: 'athlete',
      activity: '🏉 Entrenando',
      chatter: ['¡Formación!'],
      gender: 'male',
      dir: DIR.RIGHT,
      speed: 86,
      pause: 0.5,
      patrol: [{ x: 16, y: 8 }, { x: 27, y: 8 }, { x: 27, y: 13 }, { x: 16, y: 13 }],
      config: { hairStyle: 'short', hairColor: 'brown', topStyle: 'tshirt', topColor: 'burgundy', bottomStyle: 'shorts', backpack: false },
      dialog: '¡Entrenamiento físico en la cancha de rugby!'
    });
    H.addNPC(map, {
      x: 26, y: 14,
      name: 'Facundo (Rugby)',
      role: 'athlete',
      activity: '🏉 Entrenando',
      gender: 'male',
      dir: DIR.LEFT,
      speed: 84,
      pause: 0.5,
      patrol: [{ x: 26, y: 14 }, { x: 16, y: 14 }, { x: 16, y: 9 }, { x: 26, y: 9 }],
      config: { hairStyle: 'buzz', hairColor: 'dkbrown', topStyle: 'tshirt', topColor: 'charcoal', bottomStyle: 'shorts', backpack: false },
      dialog: '¡Pasadas de sprint antes del scrum!'
    });

    // Jugadora en cancha de Fútbol y Hockey
    H.addNPC(map, {
      x: 41, y: 44,
      name: 'Rocío (Hockey)',
      role: 'athlete',
      activity: '🏑 Hockey',
      chatter: ['¡Control y pase!'],
      gender: 'female',
      dir: DIR.DOWN,
      speed: 85,
      pause: 0.4,
      patrol: [{ x: 41, y: 43 }, { x: 48, y: 43 }, { x: 48, y: 52 }, { x: 41, y: 52 }],
      config: { hairStyle: 'ponytail', hairColor: 'brown', topStyle: 'tshirt', topColor: 'white', bottomStyle: 'skirt', backpack: false },
      dialog: '¡Estamos haciendo ejercicios de conducción con palo y bocha!'
    });

    // Perrito del campus UNLaM (acariciable)
    H.addNPC(map, {
      x: 25, y: 97,
      name: 'Firulais (Perro UNLaM)',
      role: 'pet',
      spriteKind: 'dog',
      activity: '🐾 Perrito UNLaM',
      proximityRadius: 3.5,
      proximityText: '¡Guau! *mueve la cola*',
      chatter: ['¡Guau!', '*olfatea medialunas*'],
      interactionKind: 'pet_dog',
      gender: 'male',
      dir: DIR.DOWN,
      speed: 44,
      pause: 1.4,
      patrol: [{ x: 25, y: 97 }, { x: 25, y: 102 }],
      dialog: '¡Guau guau! Firulais mueve la cola feliz.'
    });

    // Más estudiantes caminando y sentados en el campus
    H.addNPC(map, {
      x: 28, y: 64, sitting: true, name: 'Mateo', role: 'student', activity: '📖 Leyendo',
      chatter: ['Re lindo día para leer', '¿Ya viste el cronograma?'],
      gender: 'male', dir: DIR.RIGHT,
      config: { hairStyle: 'short', hairColor: 'brown', glasses: 'rect', topStyle: 'hoodie', topColor: 'navy', backpack: true },
      dialog: 'Me siento acá en el banco entre cursada y cursada. ¿Vos cursás en el 300 o en el DIIT?'
    });
    H.addNPC(map, {
      x: 32, y: 75, sitting: true, name: 'Clara', role: 'student', activity: '🎧 Música',
      chatter: ['♪ Temazo ♪', 'Repasando apuntes'],
      gender: 'female', dir: DIR.LEFT,
      config: { hairStyle: 'long', hairColor: 'black', topStyle: 'tshirt', topColor: 'lilac', backpack: true },
      dialog: 'Con auriculares y solcito de la tarde se repasa mucho mejor.'
    });
    H.addNPC(map, {
      x: 22, y: 96, sitting: true, name: 'Nacho', role: 'student', activity: '🚌 Esperando',
      chatter: ['¿Viene el 620?', 'Qué hambre che'],
      gender: 'male', dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'dkbrown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true },
      dialog: 'Me voy a pegar una vuelta por la Plaza de San Justo en el 620 antes de volver a casa.'
    });
    H.addNPC(map, {
      x: 15, y: 94, name: 'Lola (Arquitectura)', role: 'student', activity: '🚶 Caminando',
      chatter: ['¡Entrega mañana!', 'Voy al 250s'],
      gender: 'female', dir: DIR.RIGHT, speed: 58, pause: 0.7,
      patrol: [{ x: 15, y: 94 }, { x: 25, y: 94 }],
      config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'shirt', topColor: 'white', backpack: true },
      dialog: '¡Voy volando de 200s a 300s! Amo este campus cuando no llueve.'
    });
    H.addNPC(map, {
      x: 36, y: 89, name: 'Juani (Sistemas)', role: 'student', activity: '🚶 A Biblioteca',
      chatter: ['¿Hay lugar en la Marechal?'],
      gender: 'male', dir: DIR.RIGHT, speed: 60, pause: 0.7,
      patrol: [{ x: 36, y: 89 }, { x: 48, y: 89 }],
      config: { hairStyle: 'short', hairColor: 'black', topStyle: 'tshirt', topColor: 'charcoal', backpack: true },
      dialog: '¡Si juntás un grupo en la Biblioteca Marechal rinde el doble!'
    });
    H.addNPC(map, {
      x: 18, y: 46, name: 'Delfi (Deportes)', role: 'student', activity: '🚶 Paseando',
      chatter: ['¡Qué linda la pista!', 'Nos vemos en el Fangio'],
      gender: 'female', dir: DIR.RIGHT, speed: 64, pause: 0.8,
      patrol: [{ x: 18, y: 46 }, { x: 32, y: 46 }],
      config: { hairStyle: 'ponytail', hairColor: 'blonde', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'joggers', backpack: false },
      dialog: 'Vengo del playón norte. ¡Probaste los penales en la cancha o los tiros libres del Fangio?'
    });

    return map;
  }

  ns.Maps.buildCampus = buildCampus;
})(window.UNLaM);
