window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const M = ns.Maps;
  const scenes = {};
  const dynamicCache = {};
  const directory = [];

  function registerAll() {
    const list = [
      M.buildCampus(),
      M.buildSector100(),
      M.buildSector135Ing(),
      M.buildSector200Magna(),
      M.buildSector250Arq(),
      M.buildSector220_300(),
      M.buildSector300Econ(),
      M.buildSector400Der(),
      M.buildSector500Salud(),
      M.buildSector600Com(),
      M.buildSector700PB(),
      M.buildSector700P2(),
      M.buildSector700P3(),
      M.buildPlantaAltaDeportes(),
      M.buildBiblioteca(),
      M.buildTeatro(),
      M.buildAmericas(),
      M.buildGimnasio(),
      M.buildNatatorio(),
      M.buildEnfermeria(),
      M.buildCopiado(),
      M.buildLabsAB(),
      M.buildPoloTecnologico(),
      M.buildRadio(),
      M.buildSectorAdmin(),
      M.buildDepartamento(),
      M.buildPlazaSanJusto(),
      M.buildCasaAmigo(),
      M.buildBarSanJusto(),
      M.buildArcadeSanJusto(),
      M.buildShoppingSanJusto(),
      M.buildEstacionSanJusto(),
      M.buildParqueSanJusto()
    ];

    list.forEach(function (map) {
      scenes[map.id] = map;
    });

    buildDirectory();
  }

  function buildDirectory() {
    directory.length = 0;

    // Campus Entrada Principal
    directory.push({
      id: 'dir_depto',
      title: '🏠 Mi Departamento',
      subtitle: 'Tu casa en San Justo · Dormir o salir a la UNLaM',
      category: 'building',
      sceneId: 'departamento',
      x: 7, y: 8, dir: ns.DIR.UP,
      campusZone: { x: 24, y: 109 }
    });
    directory.push({
      id: 'dir_plaza_san_justo',
      title: '🌳 Plaza de San Justo',
      subtitle: 'Plaza San Martín · Peatonal Arieta · KovacApp',
      category: 'building',
      sceneId: 'plaza_san_justo',
      x: 29, y: 14, dir: ns.DIR.LEFT,
      campusZone: { x: 22, y: 110 }
    });
    directory.push({
      id: 'dir_bar_san_justo',
      title: '🍕 Pizzería & Bar El Farol',
      subtitle: 'Peatonal Arieta · Comida, turno laboral y citas',
      category: 'building',
      sceneId: 'bar_san_justo',
      x: 8, y: 10, dir: ns.DIR.UP,
      campusZone: { x: 22, y: 110 }
    });
    directory.push({
      id: 'dir_arcade_san_justo',
      title: '🕹️ Arcade & Ciber San Justo',
      subtitle: 'Peatonal Arieta · Caza-Bugs, Trivia y Kiosco Gamer',
      category: 'building',
      sceneId: 'arcade_san_justo',
      x: 9, y: 11, dir: ns.DIR.UP,
      campusZone: { x: 22, y: 110 }
    });
    directory.push({
      id: 'dir_shopping_san_justo',
      title: '🛍️ San Justo Shopping',
      subtitle: 'Ruta 3 & Arieta · Cine, Patio de Comidas, Ruleta y Tienda Tech',
      category: 'building',
      sceneId: 'shopping_san_justo',
      x: 10, y: 12, dir: ns.DIR.UP,
      campusZone: { x: 22, y: 110 }
    });
    directory.push({
      id: 'dir_estacion_san_justo',
      title: '🚂 Estación San Justo & Feria',
      subtitle: 'Andén Haedo–Temperley · Libros usados, churros, ritmo y adopción',
      category: 'building',
      sceneId: 'estacion_san_justo',
      x: 9, y: 11, dir: ns.DIR.UP,
      campusZone: { x: 22, y: 110 }
    });
    directory.push({
      id: 'dir_parque_san_justo',
      title: '🌳 Parque & Truco San Justo',
      subtitle: 'Mesas de Truco, Parrilla Don Tito y Glorieta Freestyle',
      category: 'building',
      sceneId: 'parque_san_justo',
      x: 11, y: 13, dir: ns.DIR.UP,
      campusZone: { x: 22, y: 110 }
    });
    directory.push({
      id: 'dir_entrada',
      title: 'Entrada Principal (Florencio Varela)',
      subtitle: 'Campus exterior · Acceso principal',
      category: 'building',
      sceneId: 'campus_exterior',
      x: 24, y: 108, dir: ns.DIR.UP,
      campusZone: { x: 24, y: 108 }
    });

    const sectorIds = new Set([
      'sector_100', 'sector_135_ing', 'sector_200_magna', 'sector_250_arq',
      'sector_220_300', 'sector_300_econ', 'sector_400_der', 'sector_500_salud',
      'sector_600_com', 'sector_700_pb', 'sector_700_p2', 'sector_700_p3',
      'planta_alta_deportes'
    ]);

    Object.keys(scenes).forEach(function (sid) {
      if (sid === 'campus_exterior') return;
      const map = scenes[sid];
      const isSector = sectorIds.has(sid);
      const isLabBuilding = sid === 'labs_ab' || sid === 'polo_tecnologico';
      directory.push({
        id: 'scene_' + sid,
        title: map.name,
        subtitle: map.subtitle || 'Edificio UNLaM',
        category: isLabBuilding ? 'lab' : (isSector ? 'sector' : 'building'),
        sceneId: sid,
        x: map.defaultSpawn.x,
        y: map.defaultSpawn.y,
        dir: map.defaultSpawn.dir,
        campusZone: map.campusZone
      });

      // Indexar todas las puertas interiores (aulas, laboratorios, oficinas, estudios, baños, etc.)
      map.portals.forEach(function (p) {
        if (p.targetScene !== 'dynamic_room' || !p.targetRoom) return;
        const room = p.targetRoom;
        const isLab = room.type === 'computer_lab' || room.type === 'science_lab';
        const isBath = room.type === 'restroom';
        directory.push({
          id: 'door_' + sid + '_' + room.id,
          title: isBath ? '🚽 ' + room.title : room.title,
          subtitle: map.name + (room.type === 'computer_lab' ? ' · Laboratorio con PCs' : room.type === 'science_lab' ? ' · Lab. Ciencias' : isBath ? ' · Sanitarios' : ''),
          category: isLab ? 'lab' : (isBath ? 'building' : 'room'),
          sceneId: sid,
          x: p.returnX !== undefined ? p.returnX : p.x,
          y: p.returnY !== undefined ? p.returnY : p.y,
          dir: p.returnDir !== undefined ? p.returnDir : ns.DIR.UP,
          openRoom: room,
          campusZone: map.campusZone
        });
      });
    });
  }

  const EXCLUDED_LIUCA_ROOMS = new Set(['aula_134', 'aula_136', 'aula_138']);

  function getEligibleLiucaRoomIds() {
    const seen = new Set();
    Object.keys(scenes).forEach(function (sid) {
      const map = scenes[sid];
      map.portals.forEach(function (p) {
        if (p.targetScene !== 'dynamic_room' || !p.targetRoom) return;
        const r = p.targetRoom;
        if (r.type !== 'classroom' || !r.id) return;
        if (EXCLUDED_LIUCA_ROOMS.has(r.id)) return;
        seen.add(r.id);
      });
    });
    return Array.from(seen);
  }

  function pickRandomLiucaRoomId() {
    const list = getEligibleLiucaRoomIds();
    if (list.length === 0) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  function getScene(id, roomSpec) {
    if (id === 'dynamic_room' && roomSpec) {
      if (roomSpec.liucaMode) {
        return M.buildDynamicRoom(roomSpec);
      }
      const key = roomSpec.id || roomSpec.title;
      if (!dynamicCache[key]) {
        dynamicCache[key] = M.buildDynamicRoom(roomSpec);
      }
      return dynamicCache[key];
    }
    return scenes[id] || null;
  }

  function getAllStaticScenes() {
    return scenes;
  }

  function getDirectory() {
    return directory;
  }

  function getCampusMap() {
    return scenes.campus_exterior;
  }

  registerAll();

  ns.World = {
    getScene,
    getAllStaticScenes,
    getDirectory,
    getCampusMap,
    getEligibleLiucaRoomIds,
    pickRandomLiucaRoomId
  };
})(window.UNLaM);
