window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const REQUIRED_CLASSES = 16;
  const CLASS_START_MIN = 8 * 60;       // 08:00
  const CLASS_EARLY_MIN = 7 * 60 + 45;  // 07:45 (tolerancia de llegada)
  const CLASS_END_MIN = 12 * 60;        // 12:00 (fin de clase)
  const CLASS_INTERVAL_DAYS = 3;        // cada 3 días (Día 1, 4, 7, ...)
  const MAX_ABSENCES = 4;               // máximo 4 faltas; con 5 queda inhabilitado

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

  function bonusFromSessions(sessions) {
    if (sessions >= 11) return 4;
    if (sessions >= 8) return 3;
    if (sessions >= 5) return 2;
    if (sessions >= 2) return 1;
    return 0;
  }

  function createAcademics(opts) {
    const o = opts || {};
    const careerId = o.careerId || 'ingenieria_ingreso';
    const career = CAREERS[careerId] || CAREERS.ingenieria_ingreso;

    let subjectIdx = 0;
    let classesAttended = 0;
    let stage = 'classes'; // 'classes' | 'exam_scheduled' | 'disqualified' | 'graduated'
    let nextClassDay = 1;
    let lastAttendedDay = null;
    let absences = 0;
    let examDay = null;
    const librarySessions = {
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
          stage = 'disqualified';
        }
        events.push({
          day: missedDay,
          subject: subj,
          absences,
          maxAbsences: MAX_ABSENCES,
          disqualified: disq
        });
        if (disq) break;
      }
      return events;
    }

    function getClassAccess(day, minutes) {
      const subj = getCurrentSubject();
      if (stage === 'disqualified') {
        return { canAttend: false, reason: 'disqualified', subject: subj, absences, maxAbsences: MAX_ABSENCES };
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

    function attendClass(day, minutes) {
      syncSchedule(day, minutes);
      const access = getClassAccess(day, minutes);
      if (!access.canAttend) {
        return Object.assign({ ok: false }, access);
      }
      const subj = getCurrentSubject();
      lastAttendedDay = day;
      classesAttended += 1;
      nextClassDay = day + CLASS_INTERVAL_DAYS;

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

    function getExamAccess(day, minutes) {
      const subj = getCurrentSubject();
      if (stage === 'disqualified') {
        return { canTake: false, reason: 'disqualified', subject: subj, absences, maxAbsences: MAX_ABSENCES };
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

      return {
        canTake: true,
        lateMinutes,
        timeLimitSec,
        subject: subj,
        questions: (EXAM_QUESTIONS[subj.id] || []).slice(),
        libSessions,
        libBonus,
        showHints: libSessions >= 6
      };
    }

    function submitExam(correctCount, totalQuestions, day) {
      const subj = getCurrentSubject();
      if (!subj || stage === 'disqualified') return null;
      const total = Math.max(1, totalQuestions || 1);
      const examPts = Math.round((correctCount / total) * 6);
      const libBonus = getLibraryBonus(subj.id);
      const grade = Math.max(1, Math.min(10, examPts + libBonus));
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
        stage = 'exam_scheduled';
        examDay = (day || 1) + CLASS_INTERVAL_DAYS;
      }

      return {
        subject: subj,
        correctCount,
        totalQuestions: total,
        examPts,
        libBonus,
        grade,
        passed,
        nextSubject,
        graduated,
        retakeDay: passed ? null : examDay
      };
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
        librarySessions: Object.assign({}, librarySessions),
        grades: Object.assign({}, grades)
      };
    }

    return {
      getCurrentSubject,
      getLibraryBonus,
      studyInLibrary,
      isAssignedRoom,
      syncSchedule,
      getClassAccess,
      attendClass,
      reenrollSubject,
      rescheduleExam,
      getExamAccess,
      submitExam,
      getState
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
    bonusFromSessions,
    createAcademics
  };
})(window.UNLaM);
