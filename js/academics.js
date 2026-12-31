window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const REQUIRED_CLASSES = 6;
  const CLASS_START_MIN = 8 * 60;       // 08:00
  const CLASS_EARLY_MIN = 7 * 60 + 45;  // 07:45 (tolerancia de llegada)
  const CLASS_END_MIN = 12 * 60;        // 12:00 (fin de clase)
  const CLASS_INTERVAL_DAYS = 2;        // cada 2 días (Día 1, 3, 5, ...)
  const MAX_ABSENCES = 4;               // máximo 4 faltas; con 5 -> Game Over

  const EXAM_START_MIN = 8 * 60;        // 08:00
  const EXAM_EARLY_MIN = 7 * 60 + 45;   // 07:45
  const EXAM_CUTOFF_MIN = 9 * 60 + 50;  // 09:50
  const BASE_EXAM_SECONDS = 60;

  const CAREERS = {
    ingenieria_ingreso: {
      id: 'ingenieria_ingreso',
      name: 'Ingreso Pre-Universitario · Ingeniería (DIIT)',
      shortName: 'Ingreso Ingeniería',
      subjects: [
        {
          id: 'matematica',
          name: 'Matemática',
          icon: '📐',
          roomId: 'room_aula_134',
          roomLabel: 'Aula 134 (DIIT Piso 1)',
          apunteId: 'apunte_analisis',
          apunteName: 'Apunte Análisis Matemático I'
        },
        {
          id: 'geometria',
          name: 'Geometría',
          icon: '📏',
          roomId: 'room_aula_136',
          roomLabel: 'Aula 136 (DIIT Piso 1)',
          apunteId: 'apunte_fisica',
          apunteName: 'Cuadernillo de Física I'
        },
        {
          id: 'seminario',
          name: 'Seminario',
          icon: '📖',
          roomId: 'room_aula_138',
          roomLabel: 'Aula 138 (DIIT Piso 1)',
          apunteId: 'apunte_historia',
          apunteName: 'Apunte Historia Social'
        }
      ]
    }
  };

  const EXAM_QUESTIONS = {
    matematica: [
      { q: '¿Cuál es el valor de x en 3x - 6 = 9?', options: ['x = 3', 'x = 5', 'x = 7'], answer: 1, hint: 'Sumá 6 a ambos lados y dividí por 3.' },
      { q: '¿Cuánto es (2³) × (2²)?', options: ['16', '32', '64'], answer: 1, hint: 'Al multiplicar potencias de igual base se suman los exponentes.' },
      { q: '¿Cuál es el dominio de f(x) = 1 / (x - 4)?', options: ['ℝ - {4}', 'ℝ - {-4}', 'ℝ'], answer: 0, hint: 'El denominador no puede valer cero.' },
      { q: '¿Qué resultado da √144 + 5?', options: ['15', '17', '19'], answer: 1, hint: '12 × 12 = 144.' },
      { q: 'Si f(x) = 2x + 1, ¿cuánto vale f(3)?', options: ['5', '6', '7'], answer: 2, hint: 'Reemplazá x por 3 y sumá 1.' }
    ],
    geometria: [
      { q: '¿Cuántos grados suman los ángulos interiores de un triángulo?', options: ['90°', '180°', '360°'], answer: 1, hint: 'Equivale a un ángulo llano.' },
      { q: '¿Cuál es el área de un rectángulo de base 6 y altura 4?', options: ['20', '24', '28'], answer: 1, hint: 'Área = base × altura.' },
      { q: 'Por Pitágoras, si los catetos miden 3 y 4, la hipotenusa mide:', options: ['5', '6', '7'], answer: 0, hint: '√(9 + 16) = √25.' },
      { q: '¿Cuál es el perímetro de un cuadrado de lado 7 cm?', options: ['14 cm', '28 cm', '49 cm'], answer: 1, hint: 'Tiene 4 lados iguales.' },
      { q: 'Un ángulo de 90° se llama:', options: ['Agudo', 'Recto', 'Obtuso'], answer: 1, hint: 'Forma una esquina perfecta.' }
    ],
    seminario: [
      { q: '¿En qué localidad se encuentra el campus principal de la UNLaM?', options: ['Morón', 'San Justo', 'Ramos Mejía'], answer: 1, hint: 'Sobre Av. Florencio Varela 1903.' },
      { q: '¿Qué significa la sigla DIIT en la UNLaM?', options: ['Dto. de Ingeniería e Inv. Tecnológicas', 'Dirección de Informática', 'Dto. de Idiomas'], answer: 0, hint: 'Está en el piso de arriba de Humanidades.' },
      { q: '¿Cuál es una técnica eficaz para comprender un texto académico?', options: ['Leer rápido sin anotar', 'Subrayar ideas principales y resumir', 'Estudiar solo 10 min antes'], answer: 1, hint: 'Sirve muchísimo para el Seminario.' },
      { q: '¿Cómo se llama la biblioteca central de la UNLaM?', options: ['Leopoldo Marechal', 'Jorge Luis Borges', 'Mariano Moreno'], answer: 0, hint: 'Está entre 400s y el Gimnasio Fangio.' },
      { q: '¿A qué hora cierra el campus de la UNLaM en el juego?', options: ['21:00', '22:00', '23:00'], answer: 2, hint: 'Después te busca el guardia de seguridad.' }
    ]
  };

  const CLASS_SYLLABUS = {
    matematica: [
      'Conjuntos numéricos y propiedades',
      'Operaciones con fracciones y potencias',
      'Radicación y racionalización',
      'Ecuaciones lineales de 1º grado',
      'Inecuaciones e intervalos reales',
      'Valor absoluto y distancia',
      'Polinomios: suma y producto',
      'Factorización y Ruffini',
      'Ecuaciones cuadráticas y Bhaskara',
      'Funciones: dominio e imagen',
      'Función lineal y pendiente',
      'Función cuadrática y vértice',
      'Sistemas de ecuaciones 2×2',
      'Logaritmos y exponenciales',
      'Funciones racionales y asíntotas',
      'Repaso integrador pre-examen'
    ],
    geometria: [
      'Punto, recta, semirrecta y plano',
      'Ángulos: clasificación y suplementos',
      'Rectas paralelas y transversales',
      'Triángulos y suma de ángulos',
      'Congruencia de triángulos',
      'Teorema de Pitágoras',
      'Cuadriláteros y propiedades',
      'Perímetro de polígonos regulares',
      'Área de triángulos y rectángulos',
      'Área de trapecios y rombos',
      'Circunferencia y círculo (π)',
      'Semejanza y Teorema de Tales',
      'Razones trigonométricas (sen/cos/tan)',
      'Volumen de prismas y cubos',
      'Cilindro, cono y esfera',
      'Repaso integrador pre-examen'
    ],
    seminario: [
      'Historia y vida universitaria en la UNLaM',
      'Estructura académica y el DIIT',
      'Lectura comprensiva de textos largos',
      'Ideas principales vs. secundarias',
      'Técnicas de subrayado y fichado',
      'Cuadros sinópticos y mapas conceptuales',
      'Resumen académico y paráfrasis',
      'Argumentación y tesis central',
      'Uso del campus virtual MIeL',
      'Búsqueda en Biblioteca Leopoldo Marechal',
      'Normas básicas de citación',
      'Organización del tiempo y cronograma',
      'Trabajo colaborativo en grupo',
      'Preparación oral y exposición',
      'Manejo del estrés pre-parcial',
      'Simulacro e integración final'
    ]
  };

  const CLASS_NOTES_BANK = {
    matematica: [
      { text: 'Al multiplicar potencias de igual base se suman exponentes', isKey: true },
      { text: 'El denominador de una fracción nunca puede ser cero', isKey: true },
      { text: 'En 2×2 se puede resolver por sustitución o igualación', isKey: true },
      { text: 'La vértice de una parábola se halla en x = -b / (2a)', isKey: true },
      { text: 'Cambiar el signo al pasar un factor negativo en inecuaciones', isKey: true },
      { text: 'Mirar memes en KovacApp durante la explicación', isKey: false },
      { text: 'Anotar el menú del Buffet en lugar de la fórmula', isKey: false },
      { text: 'Pensar si hoy llueve en San Justo', isKey: false },
      { text: 'Dibujar espirales en el margen de la hoja', isKey: false }
    ],
    geometria: [
      { text: 'Los ángulos interiores de un triángulo suman 180°', isKey: true },
      { text: 'Pitágoras: hipotenusa² = cateto₁² + cateto₂²', isKey: true },
      { text: 'Perímetro de la circunferencia: 2 × π × r', isKey: true },
      { text: 'Área del triángulo: (base × altura) / 2', isKey: true },
      { text: 'Semejanza mantiene ángulos iguales y lados proporcionales', isKey: true },
      { text: 'Sacarle foto al pizarrón borroso y no copiar nada', isKey: false },
      { text: 'Chatear por KovacApp con el grupo de la plaza', isKey: false },
      { text: 'Contar cuántos ventiladores hay en el Aula 136', isKey: false },
      { text: 'Planear qué helado pedir en Peatonal Arieta', isKey: false }
    ],
    seminario: [
      { text: 'Subrayar ideas principales antes de redactar el resumen', isKey: true },
      { text: 'Citar fuentes evita el plagio en trabajos prácticos', isKey: true },
      { text: 'Organizar el cronograma semanal evita llegar justo', isKey: true },
      { text: 'La Biblioteca Marechal ofrece libros y sala silenciosa', isKey: true },
      { text: 'Parafrasear es explicar con palabras propias sin perder sentido', isKey: true },
      { text: 'Leer solo el título y dar por sabido el texto', isKey: false },
      { text: 'Revisar el Wi-Fi de Alumnos para Injustice 2', isKey: false },
      { text: 'Anotar “después lo busco” en toda la carilla', isKey: false },
      { text: 'Distraerse con el partido en la cancha de fútbol', isKey: false }
    ]
  };

  const CLASS_EXERCISES = {
    matematica: [
      { q: 'Resolvé rápido: 2x + 4 = 12', options: ['x = 3', 'x = 4', 'x = 6'], answer: 1 },
      { q: '¿Cuánto es 3² + 4²?', options: ['14', '25', '49'], answer: 1 },
      { q: 'Si f(x) = x - 5, ¿cuánto es f(8)?', options: ['3', '13', '-3'], answer: 0 },
      { q: '¿Cuánto es (5/2) × 2?', options: ['2.5', '5', '10'], answer: 1 },
      { q: 'Simplificá: 6x / 3', options: ['2x', '3x', '18x'], answer: 0 },
      { q: '¿Cuál raíz cuadrada es exacta?', options: ['√18', '√49', '√50'], answer: 1 },
      { q: '¿Cuánto da (-3) × (-4)?', options: ['-12', '7', '12'], answer: 2 },
      { q: 'Si x + 7 = 2, entonces x vale:', options: ['-5', '5', '9'], answer: 0 },
      { q: '¿Cuánto es 10⁰?', options: ['0', '1', '10'], answer: 1 },
      { q: 'Pendiente de la recta y = 3x - 2:', options: ['-2', '3', '1'], answer: 1 },
      { q: '¿Qué número NO pertenece al dominio de 1/x?', options: ['-1', '0', '1'], answer: 1 }
    ],
    geometria: [
      { q: 'Área de un cuadrado de lado 5:', options: ['10', '20', '25'], answer: 2 },
      { q: 'Un triángulo tiene ángulos 50° y 60°. El tercero mide:', options: ['60°', '70°', '80°'], answer: 1 },
      { q: 'Perímetro de un triángulo equilátero de lado 6:', options: ['12', '18', '36'], answer: 1 },
      { q: 'Si el radio es 4, el diámetro mide:', options: ['2', '8', '16'], answer: 1 },
      { q: 'Un ángulo de 130° es:', options: ['Agudo', 'Recto', 'Obtuso'], answer: 2 },
      { q: 'Hipotenusa con catetos 6 y 8:', options: ['9', '10', '14'], answer: 1 },
      { q: 'Área de triángulo base 8, altura 5:', options: ['20', '40', '13'], answer: 0 },
      { q: 'Suma de ángulos de un cuadrilátero:', options: ['180°', '270°', '360°'], answer: 2 },
      { q: 'Volumen de un cubo de arista 3:', options: ['9', '18', '27'], answer: 2 },
      { q: 'Dos ángulos complementarios suman:', options: ['90°', '180°', '360°'], answer: 0 },
      { q: 'Base 10 y altura 3 de un rectángulo dan área:', options: ['13', '26', '30'], answer: 2 }
    ],
    seminario: [
      { q: '¿Qué conviene hacer primero ante un texto largo?', options: ['Memorizar la última línea', 'Lectura exploratoria (títulos)', 'Cerrar el apunte'], answer: 1 },
      { q: '¿Cuál herramienta organiza conceptos jerárquicamente?', options: ['Mapa conceptual', 'Lista de compras', 'Mensaje de audio'], answer: 0 },
      { q: '¿Qué departamento agrupa Ingeniería en UNLaM?', options: ['Salud', 'DIIT', 'Derecho'], answer: 1 },
      { q: 'Un resumen bien hecho debe ser:', options: ['Más largo que el original', 'Breve, fiel y con ideas clave', 'Copiado literal'], answer: 1 },
      { q: '¿Para qué sirve citar la bibliografía?', options: ['Dar crédito y evitar plagio', 'Gastar más hojas', 'No sirve'], answer: 0 },
      { q: '¿Cuántas faltas máximas tiene el Ingreso?', options: ['2 faltas', '4 faltas', '8 faltas'], answer: 1 },
      { q: 'Si llegás tarde a un examen:', options: ['Te dan más tiempo', 'Te queda menos tiempo', 'No pasa nada'], answer: 1 },
      { q: '¿Qué plataforma virtual usa la UNLaM?', options: ['MIeL', 'Paint', 'Bloc de notas'], answer: 0 },
      { q: '¿Qué barrio/localidad rodea el campus?', options: ['San Justo', 'Tigre', 'Quilmes'], answer: 0 },
      { q: 'Estudiar en grupo sirve más cuando:', options: ['Nadie leyó nada', 'Se reparten temas y se explican', 'Solo hablan de fútbol'], answer: 1 }
    ]
  };

  function bonusFromSessions(sessions) {
    if (sessions >= 11) return 4;
    if (sessions >= 8) return 3;
    if (sessions >= 5) return 2;
    if (sessions >= 2) return 1;
    return 0;
  }

  function bonusFromClassNotes(pts) {
    const p = pts || 0;
    if (p >= 24) return 3;
    if (p >= 15) return 2;
    if (p >= 7) return 1;
    return 0;
  }

  function shuffleCopy(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function createAcademics(opts) {
    const o = opts || {};
    const careerId = o.careerId || 'ingenieria_ingreso';
    const career = CAREERS[careerId] || CAREERS.ingenieria_ingreso;

    let subjectIdx = 0;
    let classesAttended = 0;
    let stage = 'classes'; // 'classes' | 'exam_scheduled' | 'game_over' | 'graduated'
    let nextClassDay = 1;
    let lastAttendedDay = null;
    let absences = 0;
    let examDay = null;
    let gameOver = null; // { reason: 'absences' | 'failed_exam', subject, ... }
    const librarySessions = {
      matematica: 0,
      geometria: 0,
      seminario: 0
    };
    const classNotesScore = {
      matematica: 0,
      geometria: 0,
      seminario: 0
    };
    const grades = {};

    function getCurrentSubject() {
      if (stage === 'graduated') return null;
      return career.subjects[subjectIdx] || null;
    }

    function getLibraryBonus(subjectId) {
      const s = librarySessions[subjectId] || 0;
      return bonusFromSessions(s);
    }

    function getClassBonus(subjectId) {
      return bonusFromClassNotes(classNotesScore[subjectId] || 0);
    }

    function getClassSessionData() {
      const subj = getCurrentSubject();
      if (!subj) return null;
      const classNumber = Math.min(REQUIRED_CLASSES, classesAttended + 1);
      const syllabus = CLASS_SYLLABUS[subj.id] || [];
      const topic = syllabus[(classNumber - 1) % Math.max(1, syllabus.length)] || ('Tema ' + classNumber);
      const bank = CLASS_NOTES_BANK[subj.id] || [];
      const keys = shuffleCopy(bank.filter(function (c) { return c.isKey; })).slice(0, 3);
      const distractors = shuffleCopy(bank.filter(function (c) { return !c.isKey; })).slice(0, 3);
      const noteCards = shuffleCopy(keys.concat(distractors));
      const exBank = CLASS_EXERCISES[subj.id] || [];
      const exercises = [];
      for (let i = 0; i < Math.min(3, exBank.length); i++) {
        exercises.push(exBank[(classNumber - 1 + i * 3) % exBank.length]);
      }
      return {
        subject: subj,
        classNumber,
        totalClasses: REQUIRED_CLASSES,
        topic,
        noteCards,
        exercises
      };
    }

    function addTutorBoost(subjectId, pts) {
      const subj = career.subjects.find(function (s) { return s.id === subjectId; }) || getCurrentSubject();
      if (!subj) return { ok: false, reason: 'Sin materia activa' };
      const add = pts !== undefined ? pts : 6;
      classNotesScore[subj.id] = Math.round(((classNotesScore[subj.id] || 0) + add) * 10) / 10;
      return {
        ok: true,
        subject: subj,
        score: classNotesScore[subj.id],
        classBonus: getClassBonus(subj.id)
      };
    }

    function studyInLibrary(subjectId, hasApunte, actualHours) {
      const subj = career.subjects.find(function (s) { return s.id === subjectId; });
      if (!subj) return { ok: false, reason: 'Materia inexistente' };
      const hrs = actualHours !== undefined ? actualHours : 3;
      const gain = Math.round(hrs * (hasApunte ? 1.5 : 1) * 10) / 10;
      librarySessions[subjectId] = Math.round(((librarySessions[subjectId] || 0) + gain) * 10) / 10;
      return {
        ok: true,
        subject: subj,
        hoursStudied: hrs,
        sessions: librarySessions[subjectId],
        bonusPoints: getLibraryBonus(subjectId),
        usedApunte: !!hasApunte
      };
    }

    function isAssignedRoom(sceneId) {
      const subj = getCurrentSubject();
      return !!(subj && subj.roomId === sceneId);
    }

    // Registra faltas automáticamente si pasó la ventana 08:00–12:00 del día de cursada
    function syncSchedule(day, minutes) {
      const events = [];
      const subj = getCurrentSubject();
      if (!subj) return events;
      while (stage === 'classes' && (day > nextClassDay || (day === nextClassDay && minutes >= CLASS_END_MIN))) {
        absences += 1;
        const missedDay = nextClassDay;
        nextClassDay += CLASS_INTERVAL_DAYS;
        const disq = absences > MAX_ABSENCES;
        if (disq) {
          stage = 'game_over';
          gameOver = {
            reason: 'absences',
            subject: { id: subj.id, name: subj.name, icon: subj.icon, roomLabel: subj.roomLabel },
            absences,
            maxAbsences: MAX_ABSENCES
          };
        }
        events.push({
          day: missedDay,
          subject: subj,
          absences,
          maxAbsences: MAX_ABSENCES,
          disqualified: disq,
          gameOver: disq,
          gameOverInfo: disq ? Object.assign({}, gameOver) : null
        });
        if (disq) break;
      }
      return events;
    }

    function getClassAccess(day, minutes) {
      const subj = getCurrentSubject();
      if (stage === 'game_over' || stage === 'disqualified') {
        return {
          canAttend: false,
          reason: 'game_over',
          subject: subj,
          absences,
          maxAbsences: MAX_ABSENCES,
          gameOver: gameOver ? Object.assign({}, gameOver) : null
        };
      }
      if (stage !== 'classes' || !subj) {
        return { canAttend: false, reason: 'not_in_classes', subject: subj, absences, maxAbsences: MAX_ABSENCES };
      }
      if (lastAttendedDay === day) {
        return { canAttend: false, reason: 'already_attended_today', subject: subj, nextClassDay, absences, maxAbsences: MAX_ABSENCES };
      }
      if (day < nextClassDay) {
        return { canAttend: false, reason: 'not_class_day', subject: subj, nextClassDay, absences, maxAbsences: MAX_ABSENCES };
      }
      if (day === nextClassDay && minutes < CLASS_EARLY_MIN) {
        return { canAttend: false, reason: 'too_early', subject: subj, nextClassDay, absences, maxAbsences: MAX_ABSENCES };
      }
      if (day === nextClassDay && minutes >= CLASS_END_MIN) {
        return { canAttend: false, reason: 'missed_today', subject: subj, nextClassDay, absences, maxAbsences: MAX_ABSENCES };
      }
      return { canAttend: true, reason: 'ok', subject: subj, nextClassDay, absences, maxAbsences: MAX_ABSENCES };
    }

    function attendClass(day, minutes, performance) {
      syncSchedule(day, minutes);
      const access = getClassAccess(day, minutes);
      if (!access.canAttend) {
        return Object.assign({ ok: false }, access);
      }
      const subj = getCurrentSubject();
      const syllabus = CLASS_SYLLABUS[subj.id] || [];
      const topic = syllabus[classesAttended % Math.max(1, syllabus.length)] || ('Clase ' + (classesAttended + 1));
      lastAttendedDay = day;
      classesAttended += 1;
      nextClassDay = day + CLASS_INTERVAL_DAYS;

      let earnedPoints = 0;
      if (performance && typeof performance === 'object') {
        const raw = (performance.notesCorrect || 0) + (performance.exercisesCorrect || 0) * 1.5 + (performance.speedBonus || 0);
        earnedPoints = Math.min(6, Math.round(raw * 10) / 10);
        classNotesScore[subj.id] = Math.round(((classNotesScore[subj.id] || 0) + earnedPoints) * 10) / 10;
      }

      let examJustScheduled = false;
      if (classesAttended >= REQUIRED_CLASSES) {
        classesAttended = REQUIRED_CLASSES;
        stage = 'exam_scheduled';
        examDay = nextClassDay;
        examJustScheduled = true;
      }
      return {
        ok: true,
        subject: subj,
        topic,
        earnedPoints,
        classNotesScore: classNotesScore[subj.id] || 0,
        classBonus: getClassBonus(subj.id),
        classesAttended,
        required: REQUIRED_CLASSES,
        nextClassDay,
        absences,
        maxAbsences: MAX_ABSENCES,
        examJustScheduled,
        examDay
      };
    }

    function reenrollSubject(currentDay) {
      const subj = getCurrentSubject();
      if (!subj) return false;
      classesAttended = 0;
      absences = 0;
      lastAttendedDay = null;
      stage = 'classes';
      examDay = null;
      nextClassDay = (currentDay || 1) + 1;
      return true;
    }

    function rescheduleExam(newDay) {
      if (stage === 'exam_scheduled') {
        examDay = newDay;
      }
    }

    function getExamAccess(day, minutes, forceHints) {
      const subj = getCurrentSubject();
      if (stage === 'game_over' || stage === 'disqualified') {
        return {
          canTake: false,
          reason: 'game_over',
          subject: subj,
          absences,
          maxAbsences: MAX_ABSENCES,
          gameOver: gameOver ? Object.assign({}, gameOver) : null
        };
      }
      if (stage !== 'exam_scheduled' || !subj) {
        return { canTake: false, reason: 'not_scheduled' };
      }
      if (day < examDay) {
        return { canTake: false, reason: 'future_day', examDay, subject: subj };
      }
      if (day === examDay && minutes < EXAM_EARLY_MIN) {
        return { canTake: false, reason: 'too_early', examDay, subject: subj };
      }
      if (day > examDay || (day === examDay && minutes > EXAM_CUTOFF_MIN)) {
        return { canTake: false, reason: 'missed', examDay, subject: subj };
      }

      const lateMinutes = Math.max(0, Math.floor(minutes - EXAM_START_MIN));
      const timeLimitSec = lateMinutes === 0
        ? BASE_EXAM_SECONDS
        : Math.max(12, Math.round(BASE_EXAM_SECONDS * (120 - lateMinutes) / 120));
      const libSessions = librarySessions[subj.id] || 0;
      const libBonus = getLibraryBonus(subj.id);
      const classBonus = getClassBonus(subj.id);

      return {
        canTake: true,
        lateMinutes,
        timeLimitSec,
        subject: subj,
        questions: (EXAM_QUESTIONS[subj.id] || []).slice(),
        libSessions,
        libBonus,
        classBonus,
        classNotesScore: classNotesScore[subj.id] || 0,
        showHints: libSessions >= 6 || !!forceHints
      };
    }

    function submitExam(correctCount, totalQuestions, day) {
      const subj = getCurrentSubject();
      if (!subj || stage === 'game_over' || stage === 'disqualified') return null;
      const total = Math.max(1, totalQuestions || 1);
      const examPts = Math.round((correctCount / total) * 6);
      const libBonus = getLibraryBonus(subj.id);
      const classBonus = getClassBonus(subj.id);
      const grade = Math.max(1, Math.min(10, examPts + libBonus + classBonus));
      const passed = grade >= 4;

      let nextSubject = null;
      let graduated = false;

      if (passed) {
        grades[subj.id] = grade;
        if (subjectIdx < career.subjects.length - 1) {
          subjectIdx += 1;
          classesAttended = 0;
          absences = 0;
          lastAttendedDay = null;
          stage = 'classes';
          examDay = null;
          nextClassDay = (day || 1) + CLASS_INTERVAL_DAYS;
          nextSubject = getCurrentSubject();
        } else {
          stage = 'graduated';
          examDay = null;
          graduated = true;
        }
      } else {
        stage = 'game_over';
        examDay = null;
        gameOver = {
          reason: 'failed_exam',
          subject: { id: subj.id, name: subj.name, icon: subj.icon, roomLabel: subj.roomLabel },
          grade,
          correctCount,
          totalQuestions: total
        };
      }

      return {
        subject: subj,
        correctCount,
        totalQuestions: total,
        examPts,
        libBonus,
        classBonus,
        grade,
        passed,
        nextSubject,
        graduated,
        retakeDay: null,
        gameOver: passed ? null : Object.assign({}, gameOver)
      };
    }

    function isGameOver() {
      return stage === 'game_over';
    }

    function getState() {
      const subj = getCurrentSubject();
      const targetDay = stage === 'exam_scheduled' ? examDay : (stage === 'classes' ? nextClassDay : null);
      return {
        careerId: career.id,
        careerName: career.name,
        careerShort: career.shortName,
        subjects: career.subjects.map(function (s, idx) {
          return Object.assign({}, s, {
            index: idx,
            libSessions: librarySessions[s.id] || 0,
            libBonus: getLibraryBonus(s.id),
            classNotesScore: classNotesScore[s.id] || 0,
            classBonus: getClassBonus(s.id),
            grade: grades[s.id] !== undefined ? grades[s.id] : null,
            status: grades[s.id] !== undefined ? 'passed' : (idx === subjectIdx && stage !== 'graduated' ? stage : 'locked')
          });
        }),
        subjectIdx,
        currentSubject: subj,
        classesAttended,
        requiredClasses: REQUIRED_CLASSES,
        nextClassDay,
        lastAttendedDay,
        absences,
        maxAbsences: MAX_ABSENCES,
        stage,
        examDay,
        targetDay,
        isGameOver: stage === 'game_over',
        gameOver: gameOver ? Object.assign({}, gameOver) : null,
        librarySessions: Object.assign({}, librarySessions),
        classNotesScore: Object.assign({}, classNotesScore),
        grades: Object.assign({}, grades)
      };
    }

    function serialize() {
      return {
        careerId: career.id,
        subjectIdx,
        classesAttended,
        stage,
        nextClassDay,
        lastAttendedDay,
        absences,
        examDay,
        gameOver: gameOver ? Object.assign({}, gameOver) : null,
        librarySessions: Object.assign({}, librarySessions),
        classNotesScore: Object.assign({}, classNotesScore),
        grades: Object.assign({}, grades)
      };
    }

    function restore(data) {
      if (!data || typeof data !== 'object') return;
      if (typeof data.subjectIdx === 'number') subjectIdx = Math.max(0, Math.min(career.subjects.length - 1, data.subjectIdx));
      if (typeof data.classesAttended === 'number') classesAttended = Math.max(0, data.classesAttended);
      if (typeof data.stage === 'string') {
        stage = data.stage === 'disqualified' ? 'game_over' : data.stage;
      }
      if (typeof data.nextClassDay === 'number') nextClassDay = data.nextClassDay;
      lastAttendedDay = data.lastAttendedDay !== undefined ? data.lastAttendedDay : null;
      if (typeof data.absences === 'number') absences = Math.max(0, data.absences);
      examDay = data.examDay !== undefined ? data.examDay : null;
      gameOver = (data.gameOver && typeof data.gameOver === 'object') ? Object.assign({}, data.gameOver) : null;
      if (stage === 'game_over' && !gameOver) {
        const cur = getCurrentSubject();
        gameOver = {
          reason: 'absences',
          subject: cur ? { id: cur.id, name: cur.name, icon: cur.icon, roomLabel: cur.roomLabel } : { id: 'matematica', name: 'Matemática', icon: '📐', roomLabel: 'Aula 134' },
          absences,
          maxAbsences: MAX_ABSENCES
        };
      }
      if (data.librarySessions && typeof data.librarySessions === 'object') {
        Object.keys(librarySessions).forEach(function (k) {
          librarySessions[k] = typeof data.librarySessions[k] === 'number' ? data.librarySessions[k] : 0;
        });
      }
      if (data.classNotesScore && typeof data.classNotesScore === 'object') {
        Object.keys(classNotesScore).forEach(function (k) {
          classNotesScore[k] = typeof data.classNotesScore[k] === 'number' ? data.classNotesScore[k] : 0;
        });
      }
      Object.keys(grades).forEach(function (k) { delete grades[k]; });
      if (data.grades && typeof data.grades === 'object') {
        Object.keys(data.grades).forEach(function (k) {
          grades[k] = data.grades[k];
        });
      }
    }

    return {
      getCurrentSubject,
      getLibraryBonus,
      getClassBonus,
      getClassSessionData,
      addTutorBoost,
      studyInLibrary,
      isAssignedRoom,
      syncSchedule,
      getClassAccess,
      attendClass,
      reenrollSubject,
      rescheduleExam,
      getExamAccess,
      submitExam,
      isGameOver,
      getState,
      serialize,
      restore
    };
  }

  ns.Academics = {
    REQUIRED_CLASSES,
    CLASS_START_MIN,
    CLASS_EARLY_MIN,
    CLASS_END_MIN,
    CLASS_INTERVAL_DAYS,
    MAX_ABSENCES,
    EXAM_START_MIN,
    EXAM_EARLY_MIN,
    EXAM_CUTOFF_MIN,
    BASE_EXAM_SECONDS,
    CAREERS,
    EXAM_QUESTIONS,
    CLASS_SYLLABUS,
    CLASS_EXERCISES,
    bonusFromSessions,
    bonusFromClassNotes,
    createAcademics
  };
})(window.UNLaM);
