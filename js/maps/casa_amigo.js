window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Departamento de estudio compartido de tus amigos en San Justo
  function buildCasaAmigo() {
    const w = 14;
    const h = 11;
    const map = H.createMap('casa_amigo', 'Casa de Amigos', 'San Justo · Depto del Grupo de Estudio', w, h, T.FLOOR_WOOD, {
      campusZone: { x: 23, y: 109 },
      defaultSpawn: { x: 7, y: 8, dir: DIR.UP }
    });
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_WOOD);
    // Rincón cocina
    H.fillRect(map, 10, 1, 3, 4, T.FLOOR_TILE_LIGHT);

    // Pizarrón y estanterías del grupo
    H.addProp(map, 6, 0, PROP.WHITEBOARD_L, {
      solid: true,
      interact: { action: 'friend_house_study', title: 'Pizarrón de estudio', text: 'Repasar ejercicios y apuntes en grupo (+2h Biblioteca y +5 pts comprensión).' }
    });
    H.addProp(map, 7, 0, PROP.WHITEBOARD_R, {
      solid: true,
      interact: { action: 'friend_house_study', title: 'Pizarrón de estudio', text: 'Repasar ejercicios y apuntes en grupo.' }
    });
    H.addProp(map, 2, 1, PROP.BOOKSHELF, { solid: true });
    H.addProp(map, 3, 1, PROP.BOOKSHELF, { solid: true });
    H.addProp(map, 2, 3, PROP.BED_HOME, { solid: true });

    // Mesa central de estudio en grupo
    H.addProp(map, 6, 5, PROP.STUDY_TABLE, {
      solid: true,
      interact: { action: 'friend_house_study', title: 'Mesa de estudio grupal', text: 'Estudiar en la casa de tu amigo (+2h Biblioteca, +5 pts comprensión y +18 afinidad).' }
    });
    H.addProp(map, 7, 5, PROP.STUDY_TABLE, {
      solid: true,
      interact: { action: 'friend_house_study', title: 'Mesa de estudio grupal', text: 'Estudiar en la casa de tu amigo.' }
    });

    // Living + TV
    H.addProp(map, 5, 4, PROP.RUG_HOME, { solid: false });
    H.addProp(map, 8, 4, PROP.RUG_HOME, { solid: false });
    H.addProp(map, 10, 4, PROP.TV_STAND, { solid: true });
    H.addProp(map, 10, 6, PROP.SOFA, { solid: true });
    H.addProp(map, 1, 8, PROP.PLANT_POT, { solid: true });

    // Cocina + heladera con snacks gratis
    H.addProp(map, 11, 2, PROP.FRIDGE, {
      solid: true,
      interact: { action: 'friend_house_snack', title: 'Heladera compartida', text: '¡Agarrar algo para picar mientras estudian!' }
    });
    H.addProp(map, 12, 2, PROP.STOVE, { solid: true });

    // Baño
    H.fillRect(map, 11, 7, 2, 2, T.FLOOR_BATH);
    H.addProp(map, 12, 8, PROP.TOILET, {
      solid: true,
      interact: { action: 'toilet', title: 'Baño de la casa', text: 'Usar el baño (100%).' }
    });
    H.addLabel(map, 12, 6.7, 'BAÑO', { color: '#9ee0ff', bg: 'rgba(15,23,34,0.8)', size: 9 });
    H.addLabel(map, 6.8, 3.8, 'MESA DE ESTUDIO', { color: '#f5d76e', bg: 'rgba(15,23,34,0.82)', size: 9 });

    H.addExitDoor(map, 7, h - 1, 'campus_exterior', 24, 108, DIR.UP, 'SALIR AL CAMPUS');
    return map;
  }

  ns.Maps.buildCasaAmigo = buildCasaAmigo;
})(window.UNLaM);
