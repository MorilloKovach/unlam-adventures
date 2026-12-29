window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  const PROF_NAMES_M = ['Prof. Carlos Méndez', 'Prof. Hernán Acosta', 'Ing. Martín Pereyra', 'Lic. Gustavo Sosa', 'Dr. Pablo Ríos'];
  const PROF_NAMES_F = ['Prof. Laura Fernández', 'Prof. Claudia Vega', 'Ing. Sofía Navarro', 'Lic. Valeria Ortiz', 'Dra. Patricia Luna'];
  const STU_NAMES_M = ['Agustín', 'Matías', 'Julián', 'Enzo', 'Santi', 'Bruno', 'Gael', 'Renzo'];
  const STU_NAMES_F = ['Cami', 'Luli', 'Vicky', 'Mica', 'Belén', 'Sol', 'Pili', 'Agus'];

  function pick(arr, seed) {
    return arr[Math.abs(seed) % arr.length];
  }

  function makeProfConfig(isFemale, seed) {
    const hairColors = ['black', 'dkbrown', 'brown', 'silver'];
    const topColors = ['navy', 'burgundy', 'charcoal', 'unlam', 'white'];
    return {
      hairStyle: isFemale ? pick(['bun', 'long', 'wavy', 'bangs'], seed) : pick(['short', 'buzz', 'curly'], seed),
      hairColor: pick(hairColors, seed >> 2),
      glasses: (seed % 2 === 0) ? 'rect' : 'round',
      facialHair: !isFemale && (seed % 3 === 0) ? 'beard' : (!isFemale && seed % 3 === 1 ? 'stubble' : 'none'),
      topStyle: 'shirt',
      topColor: pick(topColors, seed >> 3),
      bottomStyle: 'jeans',
      bottomColor: pick(['black', 'khaki', 'denim'], seed >> 4),
      backpack: false
    };
  }

  function makeStudentConfig(isFemale, seed) {
    const hairColors = ['black', 'dkbrown', 'brown', 'blonde', 'red'];
    const topColors = ['unlam', 'navy', 'coral', 'mustard', 'lilac', 'white', 'charcoal', 'burgundy'];
    return {
      hairStyle: isFemale ? pick(['long', 'ponytail', 'wavy', 'bangs', 'curly'], seed) : pick(['short', 'curly', 'bangs', 'wavy'], seed),
      hairColor: pick(hairColors, seed >> 1),
      glasses: (seed % 4 === 0) ? 'rect' : 'none',
      topStyle: pick(['hoodie', 'tshirt', 'unlam_jacket'], seed >> 2),
      topColor: pick(topColors, seed >> 3),
      bottomStyle: isFemale ? pick(['jeans', 'skirt', 'joggers'], seed >> 4) : pick(['jeans', 'joggers'], seed >> 4),
      bottomColor: pick(['denim', 'black', 'gray'], seed >> 5),
      backpack: (seed % 3 !== 0)
    };
  }

  function getSubjectForRoom(spec, hash) {
    const id = String(spec.id || '').toLowerCase();
    const title = String(spec.title || '').toLowerCase();
    const numMatch = title.match(/\b(\d{3})\b/);
    const num = numMatch ? parseInt(numMatch[1], 10) : 0;

    if (id.indexOf('idiomas') !== -1) return 'Laboratorio de Idiomas';
    if (spec.type === 'computer_lab') {
      return pick([
        'Algoritmos y Programación',
        'Programación Avanzada',
        'Bases de Datos',
        'Redes de Computadoras',
        'Electrónica Digital',
        'Arquitectura de Software'
      ], hash);
    }
    if (spec.type === 'science_lab') {
      if (id.indexOf('kine') !== -1) return 'Kinesiología Aplicada';
      if (id.indexOf('dental') !== -1 || id.indexOf('odonto') !== -1) return 'Materiales Dentales';
      if (id.indexOf('micro') !== -1) return 'Microscopía Clínica';
      if (id.indexOf('fis') !== -1 || title.indexOf('física') !== -1) return 'Física Experimental';
      if (id.indexOf('quim') !== -1 || title.indexOf('química') !== -1) return 'Química General';
      return pick(['Física Experimental', 'Microscopía Clínica', 'Química General', 'Prácticas de Salud'], hash);
    }
    if (num === 134) return 'Matemática (Ingreso)';
    if (num === 136) return 'Geometría (Ingreso)';
    if (num === 138) return 'Seminario (Ingreso)';
    if (num >= 135 && num <= 140) {
      return pick([
        'Matemática (Ingreso)',
        'Geometría (Ingreso)',
        'Seminario (Ingreso)'
      ], hash);
    }
    if (num >= 101 && num <= 130) {
      return pick(['Historia Social', 'Sociología', 'Comunicación Social', 'Pedagogía', 'Filosofía'], hash);
    }
    if (num >= 201 && num <= 249) {
      return pick(['Inglés Transversal', 'Expresión Oral y Escrita', 'Taller de Proyectos', 'Diseño'], hash);
    }
    if (num >= 250 && num <= 269 || id.indexOf('taller') !== -1) {
      return pick(['Diseño Arquitectónico', 'Urbanismo', 'Estructuras I', 'Representación Gráfica'], hash);
    }
    if (num >= 301 && num <= 349) {
      return pick(['Microeconomía', 'Contabilidad Básica', 'Estadística Aplicada', 'Administración'], hash);
    }
    if (num >= 401 && num <= 421) {
      return pick(['Derecho Constitucional', 'Derecho Civil', 'Teoría Política', 'Derecho Penal'], hash);
    }
    if (num >= 501 && num <= 612) {
      return pick(['Anatomía', 'Salud Pública', 'Enfermería Clínica', 'Nutrición'], hash);
    }
    if (num >= 613 && num <= 620) {
      return pick(['Producción Audiovisual', 'Periodismo Digital', 'Guión y Narrativa', 'Comunicación'], hash);
    }
    if (num >= 701 && num <= 703) {
      return pick(['Odontología Preventiva', 'Prótesis Dental', 'Anatomía Dentaria'], hash);
    }
    return pick(['Matemática General', 'Metodología de Estudio', 'Seminario Universitario', 'Computación'], hash);
  }

  // Genera dinámicamente una sala interior jugable para cualquier aula/lab/oficina
  function buildDynamicRoom(spec) {
    const type = spec.type || 'classroom';
    const hash = H.hashString(spec.id || spec.title || 'room');

    if (type === 'computer_lab') {
      return buildComputerLab(spec, hash);
    }
    if (type === 'science_lab') {
      return buildScienceLab(spec, hash);
    }
    if (type === 'auditorium') {
      return buildAuditorium(spec, hash);
    }
    if (type === 'office') {
      return buildOffice(spec, hash);
    }
    if (type === 'buffet') {
      return buildBuffet(spec, hash);
    }
    if (type === 'studio') {
      return buildStudio(spec, hash);
    }
    if (type === 'restroom') {
      return buildRestroom(spec);
    }
    return buildClassroom(spec, hash);
  }

  function addDynamicExit(map, spec) {
    const ex = Math.floor(map.width / 2);
    const ey = map.height - 1;
    H.setTile(map, ex, ey, T.EXIT_MAT);
    H.clearPropsAt(map, ex, ey);
    H.clearPropsAt(map, ex, ey - 1);
    H.addPortal(map, {
      x: ex,
      y: ey,
      useReturn: true,
      targetScene: spec.parentScene || 'campus_exterior',
      label: 'Salir al pasillo'
    });
    H.addLabel(map, ex + 0.5, ey - 0.15, 'SALIDA', {
      color: '#f5b82e',
      bg: 'rgba(0,62,36,0.9)',
      size: 10
    });
    map.defaultSpawn = { x: ex, y: ey - 1, dir: DIR.UP };
  }

  function isSafeNPCSpot(map, x, y) {
    if (!H.isTileWalkable(map, x, y)) return false;
    if (map.defaultSpawn && map.defaultSpawn.x === x && map.defaultSpawn.y === y) return false;
    if (H.getPortalAt(map, x, y)) return false;
    return true;
  }

  // Aula convencional: Pizarra + escritorio docente + filas de sillas/pupitres (SIN computadoras)
  function buildClassroom(spec, hash) {
    const cols = 4 + (hash % 3); // 4, 5 o 6 pupitres de ancho
    const rows = 3 + ((hash >> 2) % 2); // 3 o 4 filas
    const w = Math.max(12, cols * 2 + 4);
    const h = Math.max(10, rows * 2 + 5);
    const subject = getSubjectForRoom(spec, hash);
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      (spec.subtitle || 'Aula convencional') + ' · Clase de ' + subject,
      w, h,
      T.FLOOR_CLASS,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_CLASS);

    // Pizarra verde centrada al frente
    const mid = Math.floor(w / 2);
    H.addProp(map, mid - 2, 0, PROP.CHALKBOARD_L, {
      solid: true,
      interact: { title: 'Pizarrón · ' + subject, text: 'Apuntes de ' + subject + ' escritos con tiza blanca y amarilla. "¡Parcial la próxima semana!"' }
    });
    H.addProp(map, mid - 1, 0, PROP.CHALKBOARD_R, {
      solid: true,
      interact: { title: 'Pizarrón · ' + spec.title, text: 'Esquemas y definiciones clave de ' + subject + '.' }
    });
    H.addProp(map, mid + 1, 0, PROP.CLOCK_WALL, {
      solid: true,
      interact: { title: 'Reloj del aula', text: 'Falta poco para el recreo. ¡A aprovechar para ir al Buffet!' }
    });

    // Escritorio del docente
    H.addProp(map, mid - 2, 2, PROP.TEACHER_DESK, {
      solid: true,
      interact: { title: 'Escritorio docente', text: 'Lista de asistencia, tizas y marcadores para la clase de ' + subject + '.' }
    });

    // Tacho y planta en esquina
    H.addProp(map, 1, 1, PROP.TRASH_BIN, { solid: true });
    H.addProp(map, w - 2, 1, PROP.PLANT_POT, { solid: true });

    // Filas de pupitres convencionales con pasillos cómodos
    const startX = Math.floor((w - (cols * 2 - 1)) / 2);
    const deskPositions = [];
    for (let r = 0; r < rows; r++) {
      const py = 4 + r * 2;
      for (let c = 0; c < cols; c++) {
        const px = startX + c * 2;
        if (py < h - 2) {
          H.addProp(map, px, py, PROP.STUDENT_DESK, {
            solid: true,
            interact: { action: 'sit_desk', title: 'Pupitre · ' + spec.title, text: 'Sentarse en el pupitre a tomar apuntes de ' + subject + '.' }
          });
          deskPositions.push({ x: px, y: py });
        }
      }
    }

    H.addLabel(map, mid + 0.5, 1.35, spec.title.toUpperCase() + ' · ' + subject.toUpperCase(), {
      color: '#f5b82e',
      bg: 'rgba(15,23,34,0.85)',
      size: 10
    });

    addDynamicExit(map, spec);

    if (spec.liucaMode) {
      // Salón vacío excepto Liuca y la chica
      const findRow2Spot = function (preferX, avoidX) {
        if (isSafeNPCSpot(map, preferX, 2) && preferX !== avoidX) return preferX;
        for (let tx = 1; tx < w - 1; tx++) {
          if (tx !== avoidX && isSafeNPCSpot(map, tx, 2)) return tx;
        }
        return preferX;
      };
      const liucaX = findRow2Spot(mid - 1, -1);
      const girlX = findRow2Spot(mid + 1, liucaX);

      H.addNPC(map, {
        x: liucaX, y: 2,
        name: 'Liuca',
        role: 'student',
        activity: '🗣️ six seveeeen',
        proximityRadius: 14,
        proximityText: 'six seveeeen',
        chatter: ['six seveeeen'],
        bubbleTimer: 0,
        gender: 'male',
        dir: DIR.RIGHT,
        idleDir: DIR.RIGHT,
        config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'hoodie', topColor: 'charcoal', bottomStyle: 'jeans', backpack: false },
        dialog: 'six seveeeen'
      });

      H.addNPC(map, {
        x: girlX, y: 2,
        name: 'Chica',
        role: 'student',
        activity: '😳 Escuchando',
        chatter: ['¿Qué decís? jaja'],
        gender: 'female',
        dir: DIR.LEFT,
        idleDir: DIR.LEFT,
        config: { hairStyle: 'long', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', bottomStyle: 'jeans', backpack: false },
        dialog: '...'
      });
      return map;
    }

    // Profesor/a dando clase frente al pizarrón
    const profFemale = (hash % 2 === 1);
    const profX = isSafeNPCSpot(map, mid, 2) ? mid : (isSafeNPCSpot(map, mid + 1, 2) ? mid + 1 : mid - 1);
    const patrol = [];
    if (isSafeNPCSpot(map, mid - 1, 2)) patrol.push({ x: mid - 1, y: 2 });
    if (isSafeNPCSpot(map, mid + 2, 2)) patrol.push({ x: mid + 2, y: 2 });
    if (patrol.length < 2 && isSafeNPCSpot(map, mid + 1, 2)) patrol.push({ x: mid + 1, y: 2 });

    H.addNPC(map, {
      x: profX, y: 2,
      name: pick(profFemale ? PROF_NAMES_F : PROF_NAMES_M, hash),
      role: 'professor',
      activity: '📝 Dando clase',
      chatter: ['Hoy vemos ' + subject, '¡Esto entra en el parcial!', '¿Alguna duda?'],
      gender: profFemale ? 'female' : 'male',
      dir: DIR.DOWN,
      idleDir: DIR.DOWN,
      speed: 40,
      pause: 1.6,
      patrol: patrol.length >= 2 ? patrol : null,
      config: makeProfConfig(profFemale, hash),
      dialog: '¡Hola! Tomá asiento, estamos en plena clase de ' + subject + ' en el ' + spec.title + '.'
    });

    // Estudiantes cursando detrás de pupitres (sin bloquear spawn ni salida)
    let placed = 0;
    for (let i = 0; i < deskPositions.length && placed < 4; i++) {
      const idx = (i * 3 + (hash % 5)) % deskPositions.length;
      const d = deskPositions[idx];
      const sx = d.x;
      const sy = d.y + 1;
      if (!isSafeNPCSpot(map, sx, sy)) continue;
      if (map.npcs.some(function (n) { return n.x === sx && n.y === sy; })) continue;
      const stFemale = ((hash + placed) % 2 === 0);
      H.addNPC(map, {
        x: sx, y: sy,
        name: pick(stFemale ? STU_NAMES_F : STU_NAMES_M, hash + placed * 7),
        role: 'student',
        activity: '✍️ Cursando',
        gender: stFemale ? 'female' : 'male',
        dir: DIR.UP,
        config: makeStudentConfig(stFemale, hash + placed * 13),
        dialog: 'Shhh, estoy copiando todo lo de ' + subject + ' del pizarrón.'
      });
      placed++;
    }

    return map;
  }

  // Laboratorio de computación: Mesadas con PCs encendidas, pizarra blanca, PC docente y rack de servidores
  function buildComputerLab(spec, hash) {
    const w = 16;
    const h = 13 + (hash % 2 === 0 ? 0 : 1);
    const subject = getSubjectForRoom(spec, hash);
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      (spec.subtitle || 'Laboratorio con PCs') + ' · ' + subject,
      w, h,
      T.FLOOR_LAB_PC,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_LAB_PC);

    const mid = Math.floor(w / 2);
    H.addProp(map, mid - 2, 0, PROP.WHITEBOARD_L, {
      solid: true,
      interact: { title: 'Pizarra · ' + subject, text: 'Diagramas y consignas del trabajo práctico de ' + subject + '.' }
    });
    H.addProp(map, mid - 1, 0, PROP.WHITEBOARD_R, {
      solid: true,
      interact: { title: 'Pizarra · ' + spec.title, text: 'Recordatorio: "Apagar los monitores y cerrar sesión antes de retirarse".' }
    });
    H.addProp(map, 2, 0, PROP.AC_UNIT, { solid: true });
    H.addProp(map, w - 3, 0, PROP.AC_UNIT, { solid: true });

    H.addProp(map, w - 2, 1, PROP.SERVER_RACK, {
      solid: true,
      interact: { title: 'Rack de Red', text: 'Luces verdes y cyan parpadeando. Conectando las máquinas del laboratorio.' }
    });
    H.addProp(map, w - 2, 2, PROP.SERVER_RACK, { solid: true });

    H.addProp(map, 3, 2, PROP.TEACHER_PC_DESK, {
      solid: true,
      interact: { title: 'PC Docente', text: 'Estación principal del profesor con proyector y acceso a la red local.' }
    });

    const rowYs = [4, 7, 10];
    rowYs.forEach(function (ry) {
      if (ry >= h - 2) return;
      [2, 3, 4, 10, 11, 12].forEach(function (rx) {
        H.addProp(map, rx, ry, PROP.PC_DESK, {
          solid: true,
          interact: {
            title: 'Computadora del Lab',
            text: 'Monitor encendido con terminal y editor listo para ' + subject + ' en ' + spec.title + '.'
          }
        });
      });
    });

    H.addLabel(map, mid + 0.5, 1.35, spec.title.toUpperCase(), {
      color: '#7ef5ff',
      bg: 'rgba(10,36,44,0.9)',
      size: 11
    });

    addDynamicExit(map, spec);

    // Profesor/a de laboratorio
    const profFemale = (hash % 2 === 0);
    H.addNPC(map, {
      x: 7, y: 2,
      name: pick(profFemale ? PROF_NAMES_F : PROF_NAMES_M, hash + 3),
      role: 'professor',
      activity: '💻 Dando clase',
      chatter: ['¡Compilen y prueben!', 'Práctica de ' + subject, 'Revisen la consola'],
      gender: profFemale ? 'female' : 'male',
      dir: DIR.DOWN,
      idleDir: DIR.DOWN,
      speed: 42,
      pause: 1.5,
      patrol: [{ x: 6, y: 2 }, { x: 9, y: 2 }],
      config: makeProfConfig(profFemale, hash + 5),
      dialog: '¡Bienvenido al ' + spec.title + '! Hoy estamos con el TP de ' + subject + '.'
    });

    // Estudiantes programando frente a los monitores
    const labSeats = [[2, 5], [4, 5], [11, 5], [10, 8]];
    labSeats.forEach(function (pos, i) {
      if (!isSafeNPCSpot(map, pos[0], pos[1])) return;
      const stFemale = ((hash + i) % 2 === 1);
      H.addNPC(map, {
        x: pos[0], y: pos[1],
        name: pick(stFemale ? STU_NAMES_F : STU_NAMES_M, hash + i * 11),
        role: 'student',
        activity: '💻 Programando',
        gender: stFemale ? 'female' : 'male',
        dir: DIR.UP,
        config: makeStudentConfig(stFemale, hash + i * 17),
        dialog: '¡Por fin me compiló el ejercicio de ' + subject + '!'
      });
    });

    return map;
  }

  // Laboratorio de ciencias / salud / física
  function buildScienceLab(spec, hash) {
    const w = 15;
    const h = 12;
    const subject = getSubjectForRoom(spec, hash);
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      (spec.subtitle || 'Laboratorio de Ciencias') + ' · ' + subject,
      w, h,
      T.FLOOR_LAB_SCI,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_LAB_SCI);

    const mid = Math.floor(w / 2);
    H.addProp(map, mid - 2, 0, PROP.WHITEBOARD_L, { solid: true });
    H.addProp(map, mid - 1, 0, PROP.WHITEBOARD_R, { solid: true });
    H.addProp(map, 1, 1, PROP.SINK, { solid: true });
    H.addProp(map, w - 2, 1, PROP.LOCKER, { solid: true });
    H.addProp(map, 3, 2, PROP.TEACHER_PC_DESK, {
      solid: true,
      interact: { title: 'Estación de análisis', text: 'Computadora conectada al instrumental de ' + spec.title + '.' }
    });

    [4, 7].forEach(function (ry) {
      [2, 3, 4, 9, 10, 11].forEach(function (rx, idx) {
        const kind = idx % 2 === 0 ? PROP.SCI_BENCH : PROP.MICROSCOPE;
        H.addProp(map, rx, ry, kind, {
          solid: true,
          interact: { title: spec.title, text: 'Mesada equipada con microscopios, probetas e insumos de práctica.' }
        });
      });
    });

    H.addLabel(map, mid + 0.5, 1.35, spec.title.toUpperCase(), {
      color: '#95f5d8',
      bg: 'rgba(12,42,34,0.9)',
      size: 11
    });

    addDynamicExit(map, spec);

    const profFemale = (hash % 2 === 0);
    H.addNPC(map, {
      x: 7, y: 2,
      name: pick(profFemale ? PROF_NAMES_F : PROF_NAMES_M, hash + 2),
      role: 'professor',
      activity: '🔬 Dando clase',
      chatter: ['Anoten las mediciones', 'Clase de ' + subject],
      gender: profFemale ? 'female' : 'male',
      dir: DIR.DOWN,
      idleDir: DIR.DOWN,
      speed: 40,
      pause: 1.5,
      patrol: [{ x: 6, y: 2 }, { x: 9, y: 2 }],
      config: makeProfConfig(profFemale, hash + 6),
      dialog: '¡Cuidado con el instrumental! Estamos en la práctica de ' + subject + '.'
    });

    [[3, 5], [10, 5], [4, 8]].forEach(function (pos, i) {
      if (!isSafeNPCSpot(map, pos[0], pos[1])) return;
      const stFemale = ((hash + i) % 2 === 0);
      H.addNPC(map, {
        x: pos[0], y: pos[1],
        name: pick(stFemale ? STU_NAMES_F : STU_NAMES_M, hash + i * 9),
        role: 'student',
        activity: '🧪 Practicando',
        gender: stFemale ? 'female' : 'male',
        dir: DIR.UP,
        config: makeStudentConfig(stFemale, hash + i * 19),
        dialog: '¡Mirá cómo se ve la muestra en el microscopio!'
      });
    });

    return map;
  }

  function buildAuditorium(spec, hash) {
    const w = 18;
    const h = 14;
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      spec.subtitle || 'Auditorio / Salón de actos',
      w, h,
      T.FLOOR_AUDITORIUM,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_AUDITORIUM);
    H.fillRect(map, 2, 1, w - 4, 3, T.FLOOR_WOOD);
    for (let x = 2; x < w - 2; x++) {
      H.addProp(map, x, 0, PROP.STAGE_CURTAIN, { solid: true });
    }
    const mid = Math.floor(w / 2);
    H.addProp(map, mid, 2, PROP.PODIUM, {
      solid: true,
      interact: { title: spec.title, text: 'Atril principal listo para conferencias, colaciones y eventos de la UNLaM.' }
    });

    for (let r = 0; r < 5; r++) {
      const y = 5 + r * 2;
      if (y >= h - 2) break;
      for (let x = 2; x < w - 2; x++) {
        if (x === mid - 1 || x === mid) continue;
        H.addProp(map, x, y, PROP.AUDIT_SEAT, { solid: true });
      }
    }

    H.addLabel(map, mid + 0.5, 1.35, spec.title.toUpperCase(), {
      color: '#f5b82e',
      bg: 'rgba(40,12,18,0.88)',
      size: 11
    });
    addDynamicExit(map, spec);

    const profFemale = (hash % 2 === 1);
    if (isSafeNPCSpot(map, mid, 3)) {
      H.addNPC(map, {
        x: mid, y: 3,
        name: pick(profFemale ? PROF_NAMES_F : PROF_NAMES_M, hash),
        role: 'professor',
        activity: '🎤 Conferencia',
        chatter: ['Gracias por venir', 'Abrimos preguntas'],
        gender: profFemale ? 'female' : 'male',
        dir: DIR.DOWN,
        config: makeProfConfig(profFemale, hash),
        dialog: '¡Bienvenidos a la charla magistral en ' + spec.title + '!'
      });
    }
    [[1, 7], [w - 2, 7]].forEach(function (pos, i) {
      if (!isSafeNPCSpot(map, pos[0], pos[1])) return;
      H.addNPC(map, {
        x: pos[0], y: pos[1],
        name: pick(i === 0 ? STU_NAMES_F : STU_NAMES_M, hash + i),
        role: 'student',
        activity: '👏 Escuchando',
        gender: i === 0 ? 'female' : 'male',
        dir: DIR.UP,
        config: makeStudentConfig(i === 0, hash + i * 5),
        dialog: 'Muy buena la conferencia de hoy.'
      });
    });

    return map;
  }

  function buildOffice(spec, hash) {
    const w = 12;
    const h = 10;
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      spec.subtitle || 'Oficina y atención académica',
      w, h,
      T.FLOOR_TILE_LIGHT,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_TILE_LIGHT);

    H.addProp(map, 2, 2, PROP.OFFICE_DESK, {
      solid: true,
      interact: { title: spec.title, text: 'Acá podés consultar información académica, horarios y trámites del sector.' }
    });
    H.addProp(map, w - 3, 2, PROP.OFFICE_DESK, { solid: true });
    H.addProp(map, 1, 1, PROP.BOOKSHELF, { solid: true });
    H.addProp(map, w - 2, 1, PROP.BOOKSHELF, { solid: true });
    H.addProp(map, 4, 4, PROP.RECEPTION, { solid: true });
    H.addProp(map, 5, 4, PROP.RECEPTION, { solid: true });
    H.addProp(map, 6, 4, PROP.RECEPTION, { solid: true });
    H.addProp(map, 1, h - 3, PROP.SOFA, { solid: true });
    H.addProp(map, w - 2, h - 3, PROP.PLANT_POT, { solid: true });

    H.addLabel(map, w / 2, 1.25, spec.title.toUpperCase(), {
      color: '#f5b82e',
      bg: 'rgba(15,23,34,0.88)',
      size: 11
    });
    addDynamicExit(map, spec);

    if (isSafeNPCSpot(map, 5, 3)) {
      const f = hash % 2 === 0;
      H.addNPC(map, {
        x: 5, y: 3,
        name: 'Atención · ' + spec.title.slice(0, 14),
        role: 'staff',
        activity: '📋 Atendiendo',
        gender: f ? 'female' : 'male',
        dir: DIR.DOWN,
        config: makeProfConfig(f, hash + 4),
        dialog: '¡Hola! Estás en ' + spec.title + '. ¿En qué trámite o consulta te podemos ayudar hoy?'
      });
    }

    if (spec.id === 'dir_alumnos' && isSafeNPCSpot(map, 2, h - 3)) {
      H.addNPC(map, {
        x: 2, y: h - 3,
        name: 'Fabri',
        role: 'student',
        kovacId: 'fabri',
        activity: '📱 Injustice 2',
        proximityRadius: 4.5,
        proximityText: 'Vine a cargar Wi-Fi para jugar al Injustice 2 en el celu',
        chatter: [
          'Vine a cargar Wi-Fi para jugar al Injustice 2 en el celu',
          '¡Acá en Alumnos vuela el Wi-Fi!',
          '¡Toma súper movimiento!'
        ],
        interactionKind: 'fabri_injustice',
        gender: 'male',
        dir: DIR.RIGHT,
        config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'hoodie', topColor: 'navy', bottomStyle: 'jeans', backpack: true },
        dialog: 'Che, ¿todo bien? Yo vine acá a Dirección de Alumnos a cargar Wi-Fi para jugar al Injustice 2 en el celu. En Económicas agarra a full la señal.'
      });
    }
    return map;
  }

  function buildBuffet(spec, hash) {
    const w = 14;
    const h = 11;
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      spec.subtitle || 'Buffet / Comedor Universitario',
      w, h,
      T.FLOOR_WOOD,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_BRICK, T.FLOOR_WOOD);
    for (let x = 2; x < w - 2; x++) {
      H.addProp(map, x, 2, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: { action: 'shop', shop: 'buffet', title: 'Mostrador · ' + spec.title, text: 'Comprar café, medialunas, sándwiches o menú universitario.' }
      });
    }
    [[2, 5], [5, 5], [8, 5], [11, 5], [2, 8], [5, 8], [8, 8], [11, 8]].forEach(function (pos) {
      H.addProp(map, pos[0], pos[1], PROP.CAFE_TABLE, { solid: true });
    });
    H.addLabel(map, w / 2, 1.2, spec.title.toUpperCase(), {
      color: '#f5b82e',
      bg: 'rgba(40,26,16,0.9)',
      size: 11
    });
    addDynamicExit(map, spec);

    H.addNPC(map, {
      x: 6, y: 3,
      name: 'Personal del Buffet',
      role: 'staff',
      activity: '☕ Comprar comida',
      chatter: ['¡Saliendo un café!', 'Hay medialunas'],
      action: 'shop',
      shop: 'buffet',
      gender: 'female',
      dir: DIR.DOWN,
      config: makeProfConfig(true, hash),
      dialog: '¿Qué te sirvo? Tenemos café, sándwiches de miga y menú del día.'
    });
    [[3, 6], [9, 6]].forEach(function (pos, i) {
      if (!isSafeNPCSpot(map, pos[0], pos[1])) return;
      H.addNPC(map, {
        x: pos[0], y: pos[1],
        name: pick(i === 0 ? STU_NAMES_M : STU_NAMES_F, hash + i),
        role: 'student',
        activity: '🥐 Merendando',
        gender: i === 0 ? 'male' : 'female',
        dir: i === 0 ? DIR.LEFT : DIR.RIGHT,
        config: makeStudentConfig(i === 1, hash + i * 7),
        dialog: 'Un café rápido antes de volver a cursar.'
      });
    });
    return map;
  }

  function buildStudio(spec, hash) {
    const w = 13;
    const h = 10;
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      spec.subtitle || 'Estudio de Grabación · Artes y Medios',
      w, h,
      T.FLOOR_AUDITORIUM,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_AUDITORIUM);
    H.addProp(map, 4, 2, PROP.STUDIO_CONSOLE, {
      solid: true,
      interact: { title: 'Consola de Mezcla', text: '¡ON AIR! Control de audio, cámaras y luces del estudio.' }
    });
    H.addProp(map, 5, 2, PROP.STUDIO_CONSOLE, { solid: true });
    H.addProp(map, 8, 2, PROP.TEACHER_PC_DESK, { solid: true });
    H.addProp(map, 3, 5, PROP.MIC_STAND, { solid: true });
    H.addProp(map, 6, 5, PROP.MIC_STAND, { solid: true });
    H.addProp(map, 9, 5, PROP.MIC_STAND, { solid: true });
    H.addLabel(map, w / 2, 1.2, spec.title.toUpperCase(), {
      color: '#ff96a3',
      bg: 'rgba(28,16,22,0.9)',
      size: 11
    });
    addDynamicExit(map, spec);

    H.addNPC(map, {
      x: 5, y: 3,
      name: 'Operador de Estudio',
      role: 'staff',
      activity: '🎬 Grabando',
      chatter: ['¡Grabando!', 'Silencio en estudio'],
      gender: 'male',
      dir: DIR.DOWN,
      config: makeProfConfig(false, hash),
      dialog: '¡Estamos grabando una práctica en ' + spec.title + '!'
    });
    if (isSafeNPCSpot(map, 3, 6)) {
      H.addNPC(map, {
        x: 3, y: 6,
        name: pick(STU_NAMES_F, hash),
        role: 'student',
        activity: '🎙️ Locutando',
        gender: 'female',
        dir: DIR.UP,
        config: makeStudentConfig(true, hash + 5),
        dialog: 'Probando micrófonos para el programa de Comunicación.'
      });
    }
    return map;
  }

  function buildRestroom(spec) {
    const w = 10;
    const h = 8;
    const map = H.createMap(
      'room_' + spec.id,
      spec.title,
      spec.subtitle || 'Sanitarios',
      w, h,
      T.FLOOR_BATH,
      { campusZone: spec.campusZone || null }
    );
    H.buildInteriorShell(map, T.WALL_WHITE, T.FLOOR_BATH);
    [2, 3, 6, 7].forEach(function (x) {
      H.addProp(map, x, 1, PROP.SINK, { solid: true });
    });
    [2, 4, 6, 7].forEach(function (x) {
      H.addProp(map, x, 4, PROP.TOILET, {
        solid: true,
        interact: { action: 'toilet', title: 'Baño', text: 'Usar el baño (recupera 100%).' }
      });
    });
    addDynamicExit(map, spec);
    return map;
  }

  ns.Maps.buildDynamicRoom = buildDynamicRoom;
})(window.UNLaM);
