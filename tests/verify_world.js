const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

// Simular window.UNLaM en Node.js
const sandbox = {
  window: {},
  console,
  Math,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Set,
  Uint8Array,
  Error
};
sandbox.window = sandbox;
vm.createContext(sandbox);

const scripts = [
  'js/constants.js',
  'js/maps/map_helpers.js',
  'js/maps/campus.js',
  'js/maps/sectors_south.js',
  'js/maps/sectors_mid_north.js',
  'js/maps/special_buildings.js',
  'js/maps/room_templates.js',
  'js/world.js'
];

scripts.forEach(function (rel) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
});

const ns = sandbox.UNLaM;
const H = ns.MapHelpers;
const PROP = ns.PROP;
const World = ns.World;

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function checkNPCs(map, label) {
  const sp = map.defaultSpawn;
  map.npcs.forEach(function (npc) {
    if (!H.isTileWalkable(map, npc.x, npc.y)) {
      fail(label + ': NPC "' + npc.name + '" en (' + npc.x + ',' + npc.y + ') NO es caminable');
    }
    if (sp && npc.x === sp.x && npc.y === sp.y) {
      fail(label + ': NPC "' + npc.name + '" pisa defaultSpawn (' + sp.x + ',' + sp.y + ')');
    }
    if (H.getPortalAt(map, npc.x, npc.y)) {
      fail(label + ': NPC "' + npc.name + '" pisa portal en (' + npc.x + ',' + npc.y + ')');
    }
    if (Array.isArray(npc.patrol)) {
      npc.patrol.forEach(function (wp, idx) {
        if (!H.isTileWalkable(map, wp.x, wp.y)) {
          fail(label + ': NPC "' + npc.name + '" patrol[' + idx + '] (' + wp.x + ',' + wp.y + ') NO es caminable');
        }
        if (sp && wp.x === sp.x && wp.y === sp.y) {
          fail(label + ': NPC "' + npc.name + '" patrol[' + idx + '] pisa defaultSpawn');
        }
        if (H.getPortalAt(map, wp.x, wp.y)) {
          fail(label + ': NPC "' + npc.name + '" patrol[' + idx + '] pisa portal en (' + wp.x + ',' + wp.y + ')');
        }
      });
    }
  });
}

// 1. Verificar todas las escenas estáticas
const scenes = World.getAllStaticScenes();
const sceneIds = Object.keys(scenes);
if (sceneIds.length < 20) {
  fail('Se esperaban al menos 20 escenas estáticas, hay ' + sceneIds.length);
}
if (scenes.centro_salud) {
  fail('centro_salud NO debe existir');
}

let totalPortals = 0;
let dynamicRoomCount = 0;
let totalStaticNPCs = 0;

sceneIds.forEach(function (sid) {
  const map = scenes[sid];
  totalStaticNPCs += map.npcs.length;
  if (!map.width || !map.height || map.tiles.length !== map.width * map.height) {
    fail(sid + ': dimensiones o longitud de tiles inválida');
  }
  const sp = map.defaultSpawn;
  if (!H.isTileWalkable(map, sp.x, sp.y)) {
    fail(sid + ': defaultSpawn (' + sp.x + ',' + sp.y + ') NO es caminable');
  }
  checkNPCs(map, sid);

  // 2 & 3. Verificar portales duplicados en la misma coordenada y spawns destino
  const seenPortals = new Set();
  map.portals.forEach(function (p) {
    totalPortals++;
    const pk = p.x + ',' + p.y;
    if (seenPortals.has(pk)) {
      fail(sid + ': portales duplicados en (' + pk + ') (label=' + p.label + ')');
    } else {
      seenPortals.add(pk);
    }
    if (p.useReturn) return;
    if (p.targetScene === 'dynamic_room') {
      dynamicRoomCount++;
      if (!p.targetRoom || !p.targetRoom.type || !p.targetRoom.title) {
        fail(sid + ': portal dinámico incompleto en (' + p.x + ',' + p.y + ')');
        return;
      }
      const rx = p.returnX !== undefined ? p.returnX : p.x;
      const ry = p.returnY !== undefined ? p.returnY : p.y;
      if (!H.isTileWalkable(map, rx, ry)) {
        fail(sid + ': returnPos (' + rx + ',' + ry + ') de ' + p.targetRoom.title + ' NO es caminable');
      }
      const roomMap = World.getScene('dynamic_room', p.targetRoom);
      if (!roomMap) {
        fail(sid + ': no se pudo construir sala dinámica ' + p.targetRoom.title);
      } else {
        if (!H.isTileWalkable(roomMap, roomMap.defaultSpawn.x, roomMap.defaultSpawn.y)) {
          fail(sid + ': spawn de sala dinámica ' + p.targetRoom.title + ' NO es caminable');
        }
        checkNPCs(roomMap, sid + '/' + p.targetRoom.id);
      }
      return;
    }

    const dest = scenes[p.targetScene];
    if (!dest) {
      fail(sid + ': portal apunta a escena inexistente "' + p.targetScene + '"');
      return;
    }
    const tx = p.targetX !== undefined ? p.targetX : dest.defaultSpawn.x;
    const ty = p.targetY !== undefined ? p.targetY : dest.defaultSpawn.y;
    if (!H.isTileWalkable(dest, tx, ty)) {
      fail(sid + ' -> ' + p.targetScene + ': target (' + tx + ',' + ty + ') NO es caminable (label=' + p.label + ')');
    }
  });
});

// 4. Verificar layout Zona Sur: sin centro_salud, enfermeria & copiado ARRIBA del teatro
const campus = World.getCampusMap();
const bById = {};
campus.buildings.forEach(function (b) { bById[b.id] = b; });
if (bById.centro_salud) {
  fail('campus.buildings NO debe contener centro_salud');
}
if (!bById.teatro || !bById.enfermeria || !bById.copiado) {
  fail('Faltan teatro, enfermeria o copiado en campus.buildings');
} else {
  if (!(bById.enfermeria.y < bById.teatro.y)) {
    fail('enfermeria debe estar ARRIBA (menor y) del teatro');
  }
  if (!(bById.copiado.y < bById.teatro.y)) {
    fail('copiado debe estar ARRIBA (menor y) del teatro');
  }
}

campus.portals.forEach(function (p) {
  if (p.targetScene === 'dynamic_room') return;
  const interior = scenes[p.targetScene];
  if (!interior) return;
  const hasExitBack = interior.portals.some(function (ip) {
    return ip.targetScene === 'campus_exterior' || ip.targetScene === 'sector_600_com';
  });
  if (!hasExitBack) {
    fail('Edificio ' + p.targetScene + ' no tiene portal de regreso hacia el campus');
  }
});

// 5. Verificar Humanidades (100s PB) y Piso 1 DIIT (aulas 134..140)
const s100 = scenes.sector_100;
const s100RoomIds = s100.portals.filter(function (p) { return p.targetRoom; }).map(function (p) { return p.targetRoom.id; });
if (s100RoomIds.indexOf('lab_134') !== -1) {
  fail('sector_100 PB NO debe tener lab_134 (la 134 va en el piso de arriba)');
}
['lab_131', 'lab_132', 'lab_133'].forEach(function (id) {
  if (s100RoomIds.indexOf(id) === -1) fail('sector_100 PB debe tener ' + id);
});

const s135 = scenes.sector_135_ing;
const s135RoomIds = s135.portals.filter(function (p) { return p.targetRoom; }).map(function (p) { return p.targetRoom.id; });
[134, 135, 136, 137, 138, 139, 140].forEach(function (n) {
  if (s135RoomIds.indexOf('aula_' + n) === -1) {
    fail('sector_135_ing (Piso 1 DIIT) debe tener aula_' + n);
  }
});
if (s135RoomIds.indexOf('aula_141') !== -1) {
  fail('sector_135_ing (Piso 1 DIIT) NO debe tener aula_141');
}
if (s135RoomIds.indexOf('dto_ing') === -1) {
  fail('sector_135_ing debe tener dto_ing (DIIT)');
}

// 6. Verificar cada plantilla de sala dinámica + profesores y alumnos
const templateTypes = ['classroom', 'computer_lab', 'science_lab', 'auditorium', 'office', 'buffet', 'studio', 'restroom'];
templateTypes.forEach(function (type) {
  const room = World.getScene('dynamic_room', {
    id: 'test_' + type,
    title: 'Test ' + type,
    type: type
  });
  if (!room) {
    fail('Plantilla ' + type + ' devolvió null');
    return;
  }
  const hasExit = room.portals.some(function (p) { return p.useReturn; });
  if (!hasExit) fail('Plantilla ' + type + ' no tiene portal de salida');
  if (!H.isTileWalkable(room, room.defaultSpawn.x, room.defaultSpawn.y)) {
    fail('Plantilla ' + type + ' spawn no caminable');
  }
  checkNPCs(room, 'template_' + type);

  const kinds = new Set(room.props.map(function (pr) { return pr.kind; }));
  if (type === 'classroom') {
    if (!kinds.has(PROP.CHALKBOARD_L) || !kinds.has(PROP.STUDENT_DESK)) {
      fail('classroom debe tener pizarra y pupitres');
    }
    if (kinds.has(PROP.PC_DESK) || kinds.has(PROP.PC_DESK_LEFT)) {
      fail('classroom NO debe tener computadoras de laboratorio');
    }
  }
  if (type === 'computer_lab') {
    if (!kinds.has(PROP.PC_DESK)) {
      fail('computer_lab debe tener mesas con computadoras');
    }
  }
  if (type === 'classroom' || type === 'computer_lab' || type === 'science_lab') {
    const hasProf = room.npcs.some(function (n) { return n.role === 'professor'; });
    const hasStu = room.npcs.some(function (n) { return n.role === 'student'; });
    if (!hasProf) fail('Plantilla ' + type + ' debe tener un profesor dando clase');
    if (!hasStu) fail('Plantilla ' + type + ' debe tener estudiantes');
  }
});

// 7. Verificar directorio de búsqueda
const dir = World.getDirectory();
if (dir.length <= 150) {
  fail('Se esperaban > 150 entradas en WORLD_DIRECTORY, hay ' + dir.length);
}
dir.forEach(function (entry) {
  if (entry.sceneId === 'centro_salud') {
    fail('WORLD_DIRECTORY NO debe contener centro_salud');
  }
  const sc = scenes[entry.sceneId];
  if (!sc) {
    fail('Directory entry "' + entry.title + '" apunta a escena inexistente ' + entry.sceneId);
  } else if (!H.isTileWalkable(sc, entry.x, entry.y)) {
    fail('Directory entry "' + entry.title + '" spawn (' + entry.x + ',' + entry.y + ') en ' + entry.sceneId + ' NO es caminable');
  }
});

if (errors.length > 0) {
  console.error('VERIFICATION FAILED (' + errors.length + ' errors):');
  errors.forEach(function (e) { console.error('  - ' + e); });
  process.exit(1);
}

console.log('ALL CHECKS PASSED');
console.log('Static scenes: ' + sceneIds.length);
console.log('Static NPCs: ' + totalStaticNPCs);
console.log('Total portals verified: ' + totalPortals);
console.log('Dynamic rooms verified: ' + dynamicRoomCount);
console.log('Directory entries: ' + dir.length);
