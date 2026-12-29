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
  'js/time.js',
  'js/needs.js',
  'js/academics.js',
  'js/story.js',
  'js/kovacapp.js',
  'js/save.js',
  'js/maps/map_helpers.js',
  'js/maps/campus.js',
  'js/maps/sectors_south.js',
  'js/maps/sectors_mid_north.js',
  'js/maps/special_buildings.js',
  'js/maps/plaza_san_justo.js',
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
  if (p.targetScene === 'dynamic_room' || p.targetScene === 'departamento') return;
  const interior = scenes[p.targetScene];
  if (!interior) return;
  const hasExitBack = interior.portals.some(function (ip) {
    return ip.targetScene === 'campus_exterior' || ip.targetScene === 'sector_600_com';
  });
  if (!hasExitBack) {
    fail('Edificio ' + p.targetScene + ' no tiene portal de regreso hacia el campus');
  }
});

// 4b. Verificar departamento y salida desde campus hacia departamento
const depto = scenes.departamento;
if (!depto) {
  fail('Falta escena departamento');
} else {
  const hasAptExit = depto.portals.some(function (p) { return p.isApartmentExit && p.targetScene === 'campus_exterior'; });
  if (!hasAptExit) fail('departamento debe tener puerta con isApartmentExit hacia campus_exterior');
  const campusToDepto = campus.portals.some(function (p) { return p.targetScene === 'departamento'; });
  if (!campusToDepto) fail('campus_exterior debe tener salida hacia departamento');
}

// 4c. Verificar ciclo día-noche UNLaM.Time
const Tm = ns.Time;
if (!Tm) {
  fail('Falta ns.Time');
} else {
  if (!(Tm.getLighting(6 * 60 + 30, true).alpha > 0.4)) fail('06:30 debería ser de noche (alpha > 0.4)');
  const dawn = Tm.getLighting(7 * 60 + 30, true);
  if (!(dawn.alpha > 0 && dawn.alpha < 0.45)) fail('07:30 debería estar en transición amanecer');
  if (Tm.getLighting(8 * 60, true).alpha !== 0) fail('08:00 debería ser día pleno (alpha === 0)');
  if (Tm.getLighting(17 * 60 + 59, true).alpha !== 0) fail('17:59 debería ser día pleno (alpha === 0)');
  const sunset = Tm.getLighting(18 * 60 + 45, true);
  if (!(sunset.alpha > 0 && sunset.r > sunset.b)) fail('18:45 debería bajar el sol con tono cálido');
  if (!(Tm.getLighting(21 * 60, true).alpha > 0.4)) fail('21:00 debería ser de noche (alpha > 0.4)');
  if (!Tm.isMorningRush(7 * 60 + 30)) fail('07:30 debería estar en horario de entrada (morning rush)');
  if (Tm.isMorningRush(9 * 60)) fail('09:00 NO debería estar en morning rush');
  if (Tm.isCurfew(22 * 60 + 59)) fail('22:59 NO debería activar curfew');
  if (!Tm.isCurfew(23 * 60)) fail('23:00 SÍ debería activar curfew');
  if (Tm.WAKE_MINUTES !== 5 * 60) fail('WAKE_MINUTES debe ser 300 (05:00)');
  if (!Tm.isCampusOpen(5 * 60)) fail('05:00 debería permitir salir hacia la UNLaM');
  if (!(Tm.BASE_MINUTES_PER_SEC <= 2.5)) fail('El tiempo debe pasar más lento (BASE_MINUTES_PER_SEC <= 2.5)');
}

// 4c2. Verificar Miziano Tesiano afuera del DIIT ("PCS es materia filtro"), colectivo y Biblioteca
const miziano = campus.npcs.find(function (n) { return n.name === 'Miziano Tesiano'; });
if (!miziano || String(miziano.dialog || '').indexOf('PCS es materia filtro') === -1) {
  fail('Falta NPC "Miziano Tesiano" afuera del DIIT con diálogo "PCS es materia filtro"');
}
// Verificar que aulas 134, 136 y 138 sean de ingreso (sin Arquitectura de Computadoras)
['aula_134', 'aula_136', 'aula_138'].forEach(function (rid) {
  const rm = World.getScene('dynamic_room', { id: rid, title: 'Aula ' + rid.split('_')[1], type: 'classroom' });
  if (!rm) { fail('No se pudo generar ' + rid); return; }
  const dump = rm.subtitle + ' ' + rm.labels.map(function (l) { return l.text; }).join(' ');
  if (dump.indexOf('Arquitectura de Computadoras') !== -1) {
    fail(rid + ' NO debe decir Arquitectura de Computadoras');
  }
  if (dump.indexOf('Ingreso') === -1) {
    fail(rid + ' debe corresponder al Ingreso');
  }
});
const hasBusExit = campus.portals.some(function (p) {
  return p.targetScene === 'departamento' && p.useBus === true;
});
if (!hasBusExit) {
  fail('Los portales de salida de Florencio Varela hacia departamento deben tener useBus: true');
}
const biblio = scenes.biblioteca;
if (!biblio || !biblio.props.some(function (p) { return p.kind === PROP.STUDY_TABLE && p.interact && p.interact.action === 'study'; })) {
  fail('biblioteca debe tener mesas de estudio con action: study');
}

// 4c3. Verificar módulo académico UNLaM.Academics (Ingreso Ingeniería: Matemática, Geometría, Seminario)
const Ac = ns.Academics;
if (!Ac) {
  fail('Falta ns.Academics');
} else {
  const a = Ac.createAcademics();
  const st0 = a.getState();
  const expectedOrder = ['matematica', 'geometria', 'seminario'];
  const actualOrder = st0.subjects.map(function (s) { return s.id; });
  if (expectedOrder.join(',') !== actualOrder.join(',')) {
    fail('Orden de materias incorrecto: ' + actualOrder.join(','));
  }
  const expectedRooms = ['room_aula_134', 'room_aula_136', 'room_aula_138'];
  st0.subjects.forEach(function (s, idx) {
    if (s.roomId !== expectedRooms[idx]) {
      fail('Materia ' + s.id + ' esperaba aula ' + expectedRooms[idx] + ', tiene ' + s.roomId);
    }
  });

  // 16 clases de Matemática: 1 por día, 08:00–12:00, cada 3 días (Día 1, 4, 7, ..., 46)
  const firstClass = a.attendClass(1, 8 * 60);
  if (!firstClass.ok) fail('attendClass debería funcionar en Día 1 a las 08:00');
  const dupSameDay = a.attendClass(1, 9 * 60);
  if (dupSameDay.ok || dupSameDay.reason !== 'already_attended_today') {
    fail('NO debería permitir tomar 2 clases el mismo día');
  }
  const wrongDay = a.attendClass(2, 8 * 60);
  if (wrongDay.ok || wrongDay.reason !== 'not_class_day') {
    fail('NO debería permitir tomar clase fuera de cada 3 días');
  }
  for (let i = 2; i <= 16; i++) {
    const dayNum = 1 + (i - 1) * 3;
    const r = a.attendClass(dayNum, 8 * 60 + 10);
    if (!r.ok) fail('attendClass falló en clase ' + i + ' (Día ' + dayNum + ')');
  }
  const stEx = a.getState();
  const expectedExamDay = 1 + 16 * 3; // Día 49
  if (stEx.stage !== 'exam_scheduled' || stEx.examDay !== expectedExamDay) {
    fail('Luego de 16 clases debería pasar a exam_scheduled día ' + expectedExamDay);
  }
  const onTime = a.getExamAccess(expectedExamDay, 8 * 60);
  if (!onTime.canTake || onTime.timeLimitSec !== 60 || onTime.lateMinutes !== 0) {
    fail('Llegando puntual (08:00) debería tener 60s');
  }
  const late = a.getExamAccess(expectedExamDay, 8 * 60 + 45);
  if (!late.canTake || !(late.timeLimitSec < 60 && late.lateMinutes === 45)) {
    fail('Llegando tarde (08:45) debería tener menos de 60s');
  }
  const missed = a.getExamAccess(expectedExamDay, 10 * 60);
  if (missed.canTake || missed.reason !== 'missed') {
    fail('Después de las 09:50 debería figurar missed');
  }

  // Verificar límite de 4 faltas -> 5ª falta inhabilita -> recursar
  const aAbs = Ac.createAcademics();
  aAbs.syncSchedule(1, 12 * 60);   // falta 1 (Día 1)
  aAbs.syncSchedule(4, 12 * 60);   // falta 2 (Día 4)
  aAbs.syncSchedule(7, 12 * 60);   // falta 3 (Día 7)
  aAbs.syncSchedule(10, 12 * 60);  // falta 4 (Día 10)
  if (aAbs.getState().stage !== 'classes' || aAbs.getState().absences !== 4) {
    fail('Con 4 faltas todavía debe poder seguir cursando');
  }
  aAbs.syncSchedule(13, 12 * 60);  // falta 5 -> inhabilitado
  if (aAbs.getState().stage !== 'disqualified') {
    fail('Con 5 faltas debe quedar inhabilitado (disqualified)');
  }
  if (aAbs.getExamAccess(13, 8 * 60).canTake) {
    fail('Inhabilitado NO debe poder rendir el examen');
  }
  aAbs.reenrollSubject(13);
  if (aAbs.getState().stage !== 'classes' || aAbs.getState().absences !== 0) {
    fail('reenrollSubject debe restaurar stage=classes y absences=0');
  }

  // Verificar bonus de biblioteca en nota final
  const aNoLib = Ac.createAcademics();
  for (let i = 0; i < 16; i++) aNoLib.attendClass(1 + i * 3, 9 * 60);
  const resNoLib = aNoLib.submitExam(2, 5, expectedExamDay);

  const aWithLib = Ac.createAcademics();
  for (let i = 0; i < 16; i++) aWithLib.attendClass(1 + i * 3, 9 * 60);
  for (let i = 0; i < 4; i++) aWithLib.studyInLibrary('matematica', false, 3);
  const resWithLib = aWithLib.submitExam(2, 5, expectedExamDay);
  if (!(resWithLib.grade > resNoLib.grade)) {
    fail('Estudiar en biblioteca debería mejorar la nota del examen');
  }

  // Desaprobar -> recuperatorio; aprobar las 3 -> graduated
  const failRes = a.submitExam(0, 5, expectedExamDay);
  if (failRes.passed || failRes.retakeDay !== expectedExamDay + 3) {
    fail('Con 0/5 sin biblioteca debería desaprobar y reprogramar');
  }
  for (let i = 0; i < 4; i++) a.studyInLibrary('matematica', true, 3);
  const p1 = a.submitExam(5, 5, failRes.retakeDay);
  if (!p1.passed || a.getCurrentSubject().id !== 'geometria') fail('Aprobar Matemática debe pasar a Geometría');
  const gStart = a.getState().nextClassDay;
  for (let i = 0; i < 16; i++) a.attendClass(gStart + i * 3, 9 * 60);
  const p2 = a.submitExam(5, 5, a.getState().examDay);
  if (!p2.passed || a.getCurrentSubject().id !== 'seminario') fail('Aprobar Geometría debe pasar a Seminario');
  const sStart = a.getState().nextClassDay;
  for (let i = 0; i < 16; i++) a.attendClass(sStart + i * 3, 9 * 60);
  const p3 = a.submitExam(5, 5, a.getState().examDay);
  if (!p3.passed || !p3.graduated || a.getState().stage !== 'graduated') fail('Aprobar Seminario debe graduar el ingreso');
}

// 4c4. Verificar Grupo de Estudio (4 compañeros con storyId), decisiones, perks, misiones y guardado round-trip
['miziano', 'mica', 'nahu', 'lucia'].forEach(function (sid) {
  if (!campus.npcs.some(function (n) { return n.storyId === sid; })) {
    fail('Falta NPC con storyId "' + sid + '" en campus_exterior');
  }
});

const St = ns.Story;
if (!St || !ns.Save) {
  fail('Falta ns.Story o ns.Save');
} else {
  const s = St.createStory();
  // Completar 3 eventos de rango por compañero hasta llegar a Rango 3
  ['miziano', 'mica', 'nahu', 'lucia'].forEach(function (cid) {
    for (let step = 0; step < 3; step++) {
      const inter = s.getInteraction(cid, { day: step + 1, money: 5000 });
      if (!inter || !Array.isArray(inter.choices) || inter.choices.length < 2) {
        fail('Evento ' + step + ' de ' + cid + ' debe devolver al menos 2 choices');
        break;
      }
      s.applyChoice(cid, 0, inter.eventKey, step + 1);
    }
  });
  if (!s.hasPerk('exam_hints') || !s.hasPerk('library_boost') || !s.hasPerk('discount') || !s.hasPerk('extra_allowance')) {
    fail('Los 4 perks deberían desbloquearse al alcanzar Rango 3 con los 4 compañeros');
  }
  const qRes = s.evaluateQuests({ academics: { grades: {}, classesAttended: 0, stage: 'classes' }, needs: { inventory: [] } });
  if (!qRes.newlyCompleted.some(function (q) { return q.id === 'q_meet_group'; })) {
    fail('q_meet_group debería completarse tras hablar con Miziano, Mica y Nahu');
  }

  // Round-trip de serialización JSON en los 4 módulos
  const c1 = ns.Time.createClock({ day: 7, minutes: 945, speedMult: 3 });
  const n1 = ns.Needs.createNeeds({ hunger: 62, energy: 48, bladder: 71, money: 8450, inventory: [{ id: 'apunte_analisis', name: 'Apunte', icon: '📄', qty: 1 }] });
  const a1 = ns.Academics.createAcademics();
  a1.attendClass(1, 8 * 60);
  a1.studyInLibrary('matematica', true, 3);

  const blob = JSON.parse(JSON.stringify({
    clock: c1.serialize(),
    needs: n1.serialize(),
    academics: a1.serialize(),
    story: s.serialize()
  }));

  const c2 = ns.Time.createClock(); c2.restore(blob.clock);
  const n2 = ns.Needs.createNeeds(); n2.restore(blob.needs);
  const a2 = ns.Academics.createAcademics(); a2.restore(blob.academics);
  const s2 = St.createStory(); s2.restore(blob.story);

  if (c2.getDay() !== 7 || c2.getMinutes() !== 945 || c2.getSpeedMult() !== 3) fail('Round-trip Time falló');
  if (n2.getState().money !== 8450 || n2.getState().hunger !== 62 || n2.getState().inventory.length !== 1) fail('Round-trip Needs falló');
  if (a2.getState().classesAttended !== 1 || a2.getState().nextClassDay !== 4 || a2.getState().librarySessions.matematica !== 4.5) fail('Round-trip Academics falló');
  if (!s2.hasPerk('discount') || !s2.getState({}).mainQuests[0].done) fail('Round-trip Story falló');
}

// 4d. Verificar sistema de necesidades, dinero, tiendas y recuperación
const Nd = ns.Needs;
if (!Nd) {
  fail('Falta ns.Needs');
} else {
  const n = Nd.createNeeds();
  const s0 = n.getState();
  if (s0.hunger !== 100 || s0.energy !== 100 || s0.bladder !== 100 || s0.money !== 12000) {
    fail('Estado inicial de Needs incorrecto: ' + JSON.stringify(s0));
  }
  n.advance(600, { isRunning: true, isNight: true });
  const sLow = n.getState();
  if (sLow.hunger >= 100 || sLow.energy >= 100 || sLow.bladder >= 100) {
    fail('Needs.advance debería bajar hunger, energy y bladder');
  }
  n.advance(5000, { isRunning: true, isNight: true });
  if (!n.isExhausted() || n.getState().energy !== 0) {
    fail('Needs debería clampear energy en 0 y marcar isExhausted()');
  }
  n.medicalRecovery();
  if (n.getState().energy !== 55) fail('medicalRecovery debería restaurar energy a 55');
  n.useToilet();
  if (n.getState().bladder !== 100) fail('useToilet debería restaurar bladder a 100');
  n.eatHome();
  if (n.getState().hunger <= 25) fail('eatHome debería subir hunger');

  const buyFood = n.buyItem('buffet', 'cafe');
  if (!buyFood.ok || n.getState().money !== 12000 - 1200) fail('Compra en buffet falló');
  const buyNote = n.buyItem('copiado', 'apunte_analisis');
  if (!buyNote.ok || n.getState().inventory.length !== 1) fail('Compra en copiado debe ir al inventario');

  const poor = Nd.createNeeds({ money: 100 });
  if (poor.buyItem('buffet', 'menu').ok) fail('Compra sin saldo debería devolver ok: false');
  const bonus = poor.sleepRecovery(true);
  if (bonus !== 3500 || poor.getState().money !== 3600 || poor.getState().energy !== 100) {
    fail('sleepRecovery(true) debería otorgar viático y restaurar energía a 100');
  }

  // Verificar duración de sesión en Biblioteca (3h = 60%, 40% baño -> corta a 2h)
  const libFull = Nd.computeLibrarySession({ hunger: 100, energy: 100, bladder: 100 }, 10 * 60);
  if (!libFull.canStudy || libFull.actualHours !== 3 || libFull.cost !== 60 || libFull.cutShort) {
    fail('Con 100% en todo, biblioteca debe durar 3h y costar 60%');
  }
  const libCut = Nd.computeLibrarySession({ hunger: 100, energy: 100, bladder: 40 }, 10 * 60);
  if (!libCut.canStudy || libCut.actualHours !== 2 || libCut.cost !== 40 || !libCut.cutShort || libCut.limitingStat !== 'bladder') {
    fail('Con 40% de baño, biblioteca debe cortar exactamente a las 2h (-40%)');
  }
}

// 4e. Verificar puntos clave de baño, tiendas y rescate en Enfermería
const enf = scenes.enfermeria;
if (!enf || !H.isTileWalkable(enf, 3, 3)) {
  fail('enfermeria (3,3) debe ser caminable para el rescate por sueño 0%');
}
if (!depto.props.some(function (p) { return p.kind === PROP.TOILET && p.interact && p.interact.action === 'toilet'; })) {
  fail('departamento debe tener PROP.TOILET con action: toilet');
}
if (!depto.props.some(function (p) { return p.kind === PROP.FRIDGE && p.interact && p.interact.action === 'eat_home'; })) {
  fail('departamento debe tener PROP.FRIDGE con action: eat_home');
}
const cop = scenes.copiado;
if (!cop || !cop.npcs.some(function (n) { return n.action === 'shop' && n.shop === 'copiado'; })) {
  fail('copiado debe tener vendedor con shop: copiado');
}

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
  if (type === 'buffet') {
    if (!room.npcs.some(function (n) { return n.action === 'shop' && n.shop === 'buffet'; })) {
      fail('buffet debe tener vendedor con shop: buffet');
    }
  }
  if (type === 'restroom') {
    if (!room.props.some(function (p) { return p.kind === PROP.TOILET && p.interact && p.interact.action === 'toilet'; })) {
      fail('restroom debe tener PROP.TOILET con action: toilet');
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

// 8. Verificar Fabri en Dirección de Alumnos (Wi-Fi + Injustice 2) y extras del campus
const dirAlumnos = World.getScene('dynamic_room', {
  id: 'dir_alumnos',
  title: 'Dirección de Alumnos',
  subtitle: 'Sector 309–349',
  type: 'office',
  parentScene: 'sector_300_econ'
});
if (!dirAlumnos) {
  fail('No se pudo construir room_dir_alumnos');
} else {
  const fabri = dirAlumnos.npcs.find(function (n) { return n.name === 'Fabri'; });
  if (!fabri) {
    fail('Falta NPC "Fabri" en room_dir_alumnos');
  } else {
    if (!H.isTileWalkable(dirAlumnos, fabri.x, fabri.y)) {
      fail('Fabri en room_dir_alumnos NO está en un tile caminable');
    }
    if (fabri.x === dirAlumnos.defaultSpawn.x && fabri.y === dirAlumnos.defaultSpawn.y) {
      fail('Fabri pisa defaultSpawn en room_dir_alumnos');
    }
    if (H.getPortalAt(dirAlumnos, fabri.x, fabri.y)) {
      fail('Fabri pisa portal de salida en room_dir_alumnos');
    }
    if (!fabri.proximityText || fabri.proximityText.indexOf('Wi-Fi') === -1 || fabri.proximityText.indexOf('Injustice 2') === -1) {
      fail('Fabri proximityText debe mencionar Wi-Fi e Injustice 2');
    }
    if (!fabri.dialog || fabri.dialog.indexOf('Wi-Fi') === -1 || fabri.dialog.indexOf('Injustice 2') === -1) {
      fail('Fabri dialog debe mencionar Wi-Fi e Injustice 2');
    }
    if (fabri.interactionKind !== 'fabri_injustice') {
      fail('Fabri debe tener interactionKind: fabri_injustice');
    }
  }
}

// Verificar Firulais, Cartelera y Dispenser en campus_exterior
const firulais = campus.npcs.find(function (n) { return n.name === 'Firulais (Perro UNLaM)'; });
if (!firulais || firulais.spriteKind !== 'dog' || firulais.interactionKind !== 'pet_dog') {
  fail('Falta NPC "Firulais (Perro UNLaM)" con spriteKind: dog e interactionKind: pet_dog en campus_exterior');
}
if (!campus.props.some(function (p) { return p.kind === PROP.NOTICE_BOARD && p.interact && p.interact.action === 'notice_board'; })) {
  fail('campus_exterior debe tener PROP.NOTICE_BOARD interactivo');
}
if (!campus.props.some(function (p) { return p.kind === PROP.WATER_DISPENSER && p.interact && p.interact.action === 'water_dispenser'; })) {
  fail('campus_exterior debe tener PROP.WATER_DISPENSER interactivo');
}
if (!scenes.sector_300_econ.props.some(function (p) { return p.kind === PROP.WATER_DISPENSER; })) {
  fail('sector_300_econ debe tener PROP.WATER_DISPENSER');
}
if (!scenes.sector_100.props.some(function (p) { return p.kind === PROP.WATER_DISPENSER; })) {
  fail('sector_100 debe tener PROP.WATER_DISPENSER');
}
if (!scenes.biblioteca.props.some(function (p) { return p.kind === PROP.WATER_DISPENSER; })) {
  fail('biblioteca debe tener PROP.WATER_DISPENSER');
}

// Verificar clima en ns.Time (WEATHERS y round-trip)
if (!Array.isArray(Tm.WEATHERS) || Tm.WEATHERS.length < 3) {
  fail('ns.Time.WEATHERS debe tener al menos 3 climas');
} else {
  const cw1 = Tm.createClock({ day: 2, minutes: 600, weather: 'rain' });
  if (cw1.getWeather().id !== 'rain' || cw1.getState().weather.id !== 'rain') {
    fail('Clock debe inicializar y exponer weather=rain');
  }
  const cw2 = Tm.createClock();
  cw2.restore(JSON.parse(JSON.stringify(cw1.serialize())));
  if (cw2.getWeather().id !== 'rain') {
    fail('Round-trip weather en ns.Time falló');
  }
}

// Verificar Termo y Mate en ns.Needs
const nm = Nd.createNeeds({ money: 10000, energy: 50, hunger: 50, bladder: 80 });
if (nm.refillMate().ok) fail('No debería poder recargar mate sin comprarlo');
const boughtMate = nm.buyItem('buffet', 'termo_mate');
if (!boughtMate.ok || !nm.getState().hasMate || nm.getState().mateCharges !== 3) {
  fail('Comprar termo_mate debe dejar hasMate=true y mateCharges=3');
}
if (nm.buyItem('buffet', 'termo_mate').ok) {
  fail('No debería permitir comprar termo_mate duplicado');
}
const drink1 = nm.drinkMate();
if (!drink1.ok || drink1.mateCharges !== 2 || nm.getState().energy !== 66) {
  fail('drinkMate debe bajar mateCharges a 2 y subir energía +16');
}
const nm2 = Nd.createNeeds();
nm2.restore(JSON.parse(JSON.stringify(nm.serialize())));
if (!nm2.getState().hasMate || nm2.getState().mateCharges !== 2) {
  fail('Round-trip mateCharges en ns.Needs falló');
}
nm2.drinkMate();
nm2.drinkMate();
if (nm2.drinkMate().ok) fail('Con 0 cebadas drinkMate debe devolver ok=false');
if (!nm2.refillMate().ok || nm2.getState().mateCharges !== 3) fail('refillMate debe restaurar mateCharges=3');

// Verificar logros y misión secundaria sq_fabri en ns.Story
if (!Array.isArray(St.ACHIEVEMENTS) || St.ACHIEVEMENTS.length < 8) {
  fail('ns.Story.ACHIEVEMENTS debe tener al menos 8 logros');
} else {
  const sa = St.createStory();
  const u1 = sa.unlockAchievement('fabri_wifi');
  const uDup = sa.unlockAchievement('fabri_wifi');
  if (!u1 || uDup !== null) fail('unlockAchievement debe desbloquear una sola vez');
  sa.recordAction('met_fabri', 1);
  const qFabri = sa.evaluateQuests({ academics: {}, needs: {} });
  if (!qFabri.newlyCompleted.some(function (q) { return q.id === 'sq_fabri'; })) {
    fail('sq_fabri debería completarse tras recordAction("met_fabri", 1)');
  }
  const sa2 = St.createStory();
  sa2.restore(JSON.parse(JSON.stringify(sa.serialize())));
  if (sa2.getState({}).unlockedCount !== 1 || !sa2.getState({}).sideQuests.some(function (q) { return q.id === 'sq_fabri' && q.done; })) {
    fail('Round-trip logros y sq_fabri en ns.Story falló');
  }
}

// 9. Verificar Plaza de San Justo, Clases interactivas, KovacApp y Eventos diarios
const plaza = scenes.plaza_san_justo;
if (!plaza) {
  fail('Falta escena plaza_san_justo');
} else {
  if (plaza.npcs.length < 8) {
    fail('plaza_san_justo debería tener al menos 8 NPCs, tiene ' + plaza.npcs.length);
  }
  ['Kovac', 'Brenda (Arquitectura)', 'Gabo (Tutor Matemática)', 'Santi (Músico)', 'Rolo (Ajedrecista)', 'Meli (La Peatonal)'].forEach(function (name) {
    if (!plaza.npcs.some(function (n) { return n.name === name; })) {
      fail('Falta NPC "' + name + '" en plaza_san_justo');
    }
  });
  if (!plaza.portals.some(function (p) { return p.useBusTo === 'campus_exterior'; })) {
    fail('plaza_san_justo debe tener parada con useBusTo: campus_exterior');
  }
  if (!plaza.portals.some(function (p) { return p.useBusTo === 'departamento'; })) {
    fail('plaza_san_justo debe tener parada con useBusTo: departamento');
  }
  if (!campus.portals.some(function (p) { return p.useBusTo === 'plaza_san_justo'; })) {
    fail('campus_exterior debe tener parada con useBusTo: plaza_san_justo');
  }
  if (!dir.some(function (e) { return e.sceneId === 'plaza_san_justo'; })) {
    fail('WORLD_DIRECTORY debe incluir plaza_san_justo');
  }
}

if (!Nd.SHOPS.kiosco_plaza || Nd.SHOPS.kiosco_plaza.items.length < 5) {
  fail('Falta tienda kiosco_plaza con productos en ns.Needs.SHOPS');
}

// Clases interactivas con apuntes y ejercicios + bonus en examen
const aCls = Ac.createAcademics();
const sData = aCls.getClassSessionData();
if (!sData || !sData.topic || sData.noteCards.length !== 6 || sData.exercises.length !== 3) {
  fail('getClassSessionData debe devolver tema, 6 noteCards y 3 ejercicios');
}
for (let i = 0; i < 16; i++) {
  const rr = aCls.attendClass(1 + i * 3, 8 * 60, { notesCorrect: 3, exercisesCorrect: 3, speedBonus: 1 });
  if (!rr.ok || rr.earnedPoints <= 0) fail('attendClass con performance falló en clase ' + (i + 1));
}
if (aCls.getClassBonus('matematica') !== 3) {
  fail('Con desempeño perfecto en 16 clases el classBonus debe ser 3, dio ' + aCls.getClassBonus('matematica'));
}
const aCls2 = Ac.createAcademics();
aCls2.restore(JSON.parse(JSON.stringify(aCls.serialize())));
if (aCls2.getClassBonus('matematica') !== 3) {
  fail('Round-trip classNotesScore en Academics falló');
}
const exWithClassBonus = aCls2.submitExam(1, 5, aCls2.getState().examDay);
if (!exWithClassBonus || exWithClassBonus.classBonus !== 3 || !exWithClassBonus.passed) {
  fail('submitExam debe sumar classBonus=3 en la nota final');
}
const tutorRes = aCls2.addTutorBoost('geometria', 12);
if (!tutorRes.ok || tutorRes.classBonus < 1) {
  fail('addTutorBoost debe incrementar classNotesScore y classBonus');
}

// KovacApp red social
if (!ns.KovacApp || ns.KovacApp.CONTACTS.length < 10) {
  fail('ns.KovacApp debe existir y tener al menos 10 contactos');
} else {
  const ka = ns.KovacApp.createKovacApp();
  if (!ka.unlockContact('fabri', 1)) fail('unlockContact("fabri") debería desbloquear nuevo contacto');
  if (ka.unlockContact('fabri', 1) !== null) fail('unlockContact duplicado debe devolver null');
  const lk = ka.likePost(ka.getState(1).posts[0].id);
  if (!lk.ok) fail('likePost debe funcionar en el primer like');
  const pp = ka.publishPlayerPost(0, 'Tester', 1);
  if (!pp.ok || ka.publishPlayerPost(1, 'Tester', 1).ok) fail('publishPlayerPost debe permitir 1 post por día');
  const dm = ka.replyDM('kovac', 0, 1);
  if (!dm.ok || ka.replyDM('kovac', 1, 1).ok) fail('replyDM debe funcionar una vez por día');
  const pg = ka.pingContact('fabri', 1);
  if (!pg.ok) fail('pingContact debe funcionar en contacto desbloqueado');
  const ka2 = ns.KovacApp.createKovacApp();
  ka2.restore(JSON.parse(JSON.stringify(ka.serialize())));
  if (ka2.getState(1).unlockedCount !== 2 || ka2.getState(1).posts[0].authorId !== 'player') {
    fail('Round-trip KovacApp falló');
  }
}

// Story ampliada: 7 compañeros, 12 eventos diarios, 12 logros
if (St.COMPANIONS.length < 7) fail('St.COMPANIONS debe tener al menos 7 compañeros');
if (!Array.isArray(St.DAILY_EVENTS) || St.DAILY_EVENTS.length < 12) fail('St.DAILY_EVENTS debe tener al menos 12 eventos diarios');
if (St.ACHIEVEMENTS.length < 12) fail('St.ACHIEVEMENTS debe tener al menos 12 logros');
const sDeep = St.createStory();
const de1 = sDeep.getDailyEvent(2);
if (!de1 || !de1.event || de1.done) fail('getDailyEvent(2) debe devolver evento pendiente');
const deRes = sDeep.resolveDailyEvent(2, 0);
if (!deRes || !sDeep.isDailyEventDone(2)) fail('resolveDailyEvent debe marcar el día como resuelto');
const sDeep2 = St.createStory();
sDeep2.restore(JSON.parse(JSON.stringify(sDeep.serialize())));
if (!sDeep2.isDailyEventDone(2) || sDeep2.getState({}).dailyEventsCount !== 1) {
  fail('Round-trip eventos diarios en Story falló');
}

// 10. Verificar Liuca (salón random vacío + bloqueo permanente) y Buchu (curva -> PEB -> Saqué 10)
const eligibleLiuca = World.getEligibleLiucaRoomIds();
if (!Array.isArray(eligibleLiuca) || eligibleLiuca.length < 50) {
  fail('World.getEligibleLiucaRoomIds() debe devolver > 50 salones elegibles');
}
['aula_134', 'aula_136', 'aula_138'].forEach(function (exId) {
  if (eligibleLiuca.indexOf(exId) !== -1) {
    fail('Liuca NO debe elegir el aula de Ingreso ' + exId);
  }
});
const sampleRoomId = eligibleLiuca[0];
const liucaRoom = World.getScene('dynamic_room', {
  id: sampleRoomId,
  title: 'Salón Random Test',
  type: 'classroom',
  liucaMode: true
});
if (!liucaRoom) {
  fail('No se pudo construir salón con liucaMode: true');
} else {
  if (liucaRoom.npcs.length !== 2) {
    fail('El salón de Liuca debe estar vacío excepto Liuca y la chica (2 NPCs), tiene ' + liucaRoom.npcs.length);
  }
  const lNpc = liucaRoom.npcs.find(function (n) { return n.name === 'Liuca'; });
  const gNpc = liucaRoom.npcs.find(function (n) { return n.name === 'Chica'; });
  if (!lNpc || lNpc.dialog !== 'six seveeeen' || lNpc.proximityText !== 'six seveeeen') {
    fail('Liuca debe estar presente diciendo "six seveeeen"');
  }
  if (!gNpc) {
    fail('La chica debe estar presente en el salón de Liuca');
  }
  checkNPCs(liucaRoom, 'liuca_room');
}

const sLB = St.createStory();
sLB.initLiucaRoom(sampleRoomId, true);
if (sLB.isRoomLocked(sampleRoomId)) fail('El salón de Liuca no debe estar bloqueado antes de entrar');
sLB.lockLiucaRoom();
if (!sLB.isRoomLocked(sampleRoomId)) fail('El salón de Liuca debe quedar bloqueado para siempre después de lockLiucaRoom');

// Buchu en biblioteca (NO en campus_exterior)
if (campus.npcs.some(function (n) { return n.name === 'Buchu'; })) {
  fail('Buchu NO debe estar en campus_exterior; tiene que estar en biblioteca');
}
const buchuNpc = scenes.biblioteca.npcs.find(function (n) { return n.name === 'Buchu'; });
if (!buchuNpc || String(buchuNpc.dialog || '').indexOf('Maldicion viejo, no puedo hallar el area bajo esta malnacida curva') === -1) {
  fail('Falta NPC "Buchu" en biblioteca con el diálogo de la malnacida curva');
}
sLB.setBuchuTriggerDay(4);
const bDay1 = sLB.getBuchuInteraction(1);
if (bDay1.phase !== 'curve' || bDay1.text.indexOf('malnacida curva') === -1) {
  fail('Buchu Día 1 debe hablar de la malnacida curva');
}
const bDay4 = sLB.getBuchuInteraction(4);
if (bDay4.phase !== 'peb_nervous' || !Array.isArray(bDay4.choices) || bDay4.choices.length < 2) {
  fail('Buchu en pebTriggerDay debe ofrecer opciones de diálogo');
}
const bAlt = sLB.applyBuchuChoice(4, 2);
if (bAlt.reply.indexOf('PEB') !== -1 || sLB.getBuchuState().pebAskedDay !== null) {
  fail('Si NO se pregunta por programación, Buchu debe dar otro diálogo y no avanzar el arco PEB');
}
const bProg = sLB.applyBuchuChoice(4, 0);
if (bProg.reply.indexOf('Mañana dan las notas del parcial de PEB') === -1 || bProg.reply.indexOf('Seguro me saqué un 2') === -1) {
  fail('Al preguntar por programación en pebTriggerDay debe responder sobre el parcial de PEB');
}
const bNext = sLB.applyBuchuChoice(5, 0);
if (!bNext.gotTen || bNext.reply !== 'Saqué 10') {
  fail('Al día siguiente al preguntar por programación debe responder "Saqué 10"');
}

const sLB2 = St.createStory();
sLB2.restore(JSON.parse(JSON.stringify(sLB.serialize())));
if (!sLB2.isRoomLocked(sampleRoomId) || !sLB2.getBuchuState().gotTenSeen) {
  fail('Round-trip Liuca/Buchu en Story falló');
}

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
