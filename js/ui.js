window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const C = ns.Character;
  const P = C.PALETTES;
  const DIR_NAMES = ['Frente', 'Izquierda', 'Derecha', 'Espalda'];

  function createUI(engine, initialChar, hasSavedChar) {
    let charCfg = Object.assign({}, initialChar);
    let previewSheet = C.buildCharacterSheet(charCfg);
    let previewDir = 0;
    let previewWalk = true;
    let previewTimer = 0;
    let started = false;
    let dialogueOpen = false;
    let dialogueOnClose = null;
    let dialogueChoicesCb = null;
    let journalTab = 'quests';
    let homeDoorMode = false;
    let activeFilter = 'all';
    let selectedEntry = null;
    let bannerTimer = null;

    // Refs DOM
    const hud = document.getElementById('hud');
    const hudPortrait = document.getElementById('hud-portrait');
    const hudName = document.getElementById('hud-player-name');
    const hudLocation = document.getElementById('hud-location');
    const banner = document.getElementById('location-banner');
    const bannerTitle = document.getElementById('banner-title');
    const bannerSub = document.getElementById('banner-subtitle');
    const interactHint = document.getElementById('interact-hint');
    const interactHintText = document.getElementById('interact-hint-text');
    const dialogueBox = document.getElementById('dialogue-box');
    const dialogueSpeaker = document.getElementById('dialogue-speaker');
    const dialogueText = document.getElementById('dialogue-text');
    const dialogueChoicesEl = document.getElementById('dialogue-choices');
    const dialogueFooter = document.getElementById('dialogue-footer');
    const continueBar = document.getElementById('continue-bar');
    const continueSummary = document.getElementById('continue-summary');
    const btnContinueGame = document.getElementById('btn-continue-game');
    const hudQuest = document.getElementById('hud-quest');
    const hudQuestText = document.getElementById('hud-quest-text');
    const journalModal = document.getElementById('journal-modal');
    const journalBody = document.getElementById('journal-body');
    const tabQuests = document.getElementById('tab-quests');
    const tabBonds = document.getElementById('tab-bonds');
    const tabAchievements = document.getElementById('tab-achievements');
    const classModal = document.getElementById('class-modal');
    const classTitle = document.getElementById('class-title');
    const classSubtitle = document.getElementById('class-subtitle');
    const classTimerEl = document.getElementById('class-timer');
    const classBody = document.getElementById('class-body');
    const phoneModal = document.getElementById('phone-modal');
    const phoneBody = document.getElementById('phone-body');
    const hudPhoneBadge = document.getElementById('hud-phone-badge');
    const tabKFeed = document.getElementById('tab-k-feed');
    const tabKChats = document.getElementById('tab-k-chats');
    const tabKContacts = document.getElementById('tab-k-contacts');
    const phoneDailyEventBtn = document.getElementById('phone-daily-event-btn');
    const btnHomePlaza = document.getElementById('btn-home-plaza');
    let phoneTab = 'feed';
    let activeChatId = null;
    let classInterval = null;
    let classState = null;

    const creatorModal = document.getElementById('creator-modal');
    const creatorPreview = document.getElementById('creator-preview');
    const creatorCloseX = document.getElementById('creator-close-x');
    const previewDirLabel = document.getElementById('preview-dir-label');
    const charNameInput = document.getElementById('char-name');
    const genderMaleBtn = document.getElementById('gender-male');
    const genderFemaleBtn = document.getElementById('gender-female');
    const backpackToggle = document.getElementById('opt-backpack-toggle');
    const startBtn = document.getElementById('btn-start-game');

    const mapModal = document.getElementById('map-modal');
    const minimapCanvas = document.getElementById('minimap-canvas');
    const mapSearch = document.getElementById('map-search');
    const mapResults = document.getElementById('map-results');
    const mapCurrentLabel = document.getElementById('map-current-label');
    const mapSelectedInfo = document.getElementById('map-selected-info');
    const fastTravelBtn = document.getElementById('btn-fast-travel');

    const helpModal = document.getElementById('help-modal');
    const homeModal = document.getElementById('home-modal');
    const homeSubtitle = document.getElementById('home-subtitle');
    const homeStatus = document.getElementById('home-status');
    const btnHomeLeave = document.getElementById('btn-home-leave');
    const hudClock = document.getElementById('hud-clock');
    const hudClockIcon = document.getElementById('hud-clock-icon');
    const hudClockTime = document.getElementById('hud-clock-time');
    const hudClockDay = document.getElementById('hud-clock-day');
    const btnClockSpeed = document.getElementById('btn-clock-speed');
    const shopModal = document.getElementById('shop-modal');
    const shopTitle = document.getElementById('shop-title');
    const shopSubtitle = document.getElementById('shop-subtitle');
    const shopMoney = document.getElementById('shop-money');
    const shopFeedback = document.getElementById('shop-feedback');
    const shopItems = document.getElementById('shop-items');
    const bagModal = document.getElementById('bag-modal');
    const bagMoney = document.getElementById('bag-money');
    const bagStats = document.getElementById('bag-stats');
    const bagItems = document.getElementById('bag-items');
    const studyModal = document.getElementById('study-modal');
    const studyItems = document.getElementById('study-items');
    const studyFeedback = document.getElementById('study-feedback');
    const studyEstimate = document.getElementById('study-estimate');
    const btnHomeSleepClass = document.getElementById('btn-home-sleep-class');
    const academicsModal = document.getElementById('academics-modal');
    const academicsList = document.getElementById('academics-list');
    const hudCourse = document.getElementById('hud-course');
    const hudCourseText = document.getElementById('hud-course-text');
    const examModal = document.getElementById('exam-modal');
    const examTitle = document.getElementById('exam-title');
    const examSubtitle = document.getElementById('exam-subtitle');
    const examTimerEl = document.getElementById('exam-timer');
    const examLateBanner = document.getElementById('exam-late-banner');
    const examBody = document.getElementById('exam-body');
    const soundIcon = document.getElementById('sound-icon');
    let currentShopType = null;
    let examInterval = null;
    let examState = null;

    function updateSoundIcon() {
      soundIcon.textContent = ns.Audio.isMuted() ? '🔇' : '🔊';
    }

    function renderSwatches(containerId, list, currentId, onPick) {
      const el = document.getElementById(containerId);
      el.innerHTML = '';
      list.forEach(function (item) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (item.id === currentId ? ' active' : '');
        b.style.background = item.base || item.hex;
        b.title = item.name;
        b.addEventListener('click', function () {
          ns.Audio.playClick();
          onPick(item.id);
          refreshCreatorUI();
        });
        el.appendChild(b);
      });
    }

    function renderChips(containerId, list, currentId, onPick) {
      const el = document.getElementById(containerId);
      el.innerHTML = '';
      list.forEach(function (item) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn' + (item.id === currentId ? ' active' : '');
        b.textContent = item.name;
        b.addEventListener('click', function () {
          ns.Audio.playClick();
          onPick(item.id);
          refreshCreatorUI();
        });
        el.appendChild(b);
      });
    }

    function refreshCreatorUI() {
      previewSheet = C.buildCharacterSheet(charCfg);
      charNameInput.value = charCfg.name || '';
      genderMaleBtn.classList.toggle('active', charCfg.gender === 'male');
      genderFemaleBtn.classList.toggle('active', charCfg.gender === 'female');
      backpackToggle.classList.toggle('active', !!charCfg.backpack);
      backpackToggle.textContent = charCfg.backpack ? 'Con mochila' : 'Sin mochila';

      renderSwatches('opt-skin', P.SKIN_TONES, charCfg.skin, function (id) { charCfg.skin = id; });
      renderChips('opt-hair-style', P.HAIR_STYLES, charCfg.hairStyle, function (id) { charCfg.hairStyle = id; });
      renderSwatches('opt-hair-color', P.HAIR_COLORS, charCfg.hairColor, function (id) { charCfg.hairColor = id; });
      renderSwatches('opt-eye-color', P.EYE_COLORS, charCfg.eyeColor, function (id) { charCfg.eyeColor = id; });
      renderChips('opt-glasses', P.GLASSES, charCfg.glasses, function (id) { charCfg.glasses = id; });
      renderChips('opt-facial-hair', P.FACIAL_HAIR, charCfg.facialHair, function (id) { charCfg.facialHair = id; });
      renderChips('opt-cheek', P.CHEEK_DETAILS, charCfg.cheekDetail, function (id) { charCfg.cheekDetail = id; });
      renderChips('opt-top-style', P.TOP_STYLES, charCfg.topStyle, function (id) { charCfg.topStyle = id; });
      renderSwatches('opt-top-color', P.TOP_COLORS, charCfg.topColor, function (id) { charCfg.topColor = id; });
      renderChips('opt-bottom-style', P.BOTTOM_STYLES, charCfg.bottomStyle, function (id) { charCfg.bottomStyle = id; });
      renderSwatches('opt-bottom-color', P.BOTTOM_COLORS, charCfg.bottomColor, function (id) { charCfg.bottomColor = id; });
      renderSwatches('opt-backpack-color', P.BACKPACK_COLORS, charCfg.backpackColor, function (id) { charCfg.backpackColor = id; });
    }

    function animatePreview() {
      if (!creatorModal.classList.contains('hidden')) {
        const ctx = creatorPreview.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, creatorPreview.width, creatorPreview.height);
        previewTimer += 0.05;
        const frame = previewWalk ? Math.floor(previewTimer * 2.8) % 4 : 0;
        // Scale 6x -> 144x192 centrado en 192x224
        C.drawCharacterFrame(ctx, previewSheet, previewDir, frame, 24, 16, 6);
        previewDirLabel.textContent = DIR_NAMES[previewDir];
      }
      if (!mapModal.classList.contains('hidden')) {
        renderMinimap();
      }
      requestAnimationFrame(animatePreview);
    }

    function applyCharacterToGame() {
      charCfg.name = (charNameInput.value || 'Estudiante').trim().slice(0, 20) || 'Estudiante';
      C.saveCharacter(charCfg);
      engine.setPlayerConfig(charCfg);
      hudName.textContent = charCfg.name;
      C.drawCharacterPortrait(hudPortrait, charCfg);
    }

    function updateLock() {
      const anyModal = !creatorModal.classList.contains('hidden') ||
                       !mapModal.classList.contains('hidden') ||
                       !helpModal.classList.contains('hidden') ||
                       !homeModal.classList.contains('hidden') ||
                       !shopModal.classList.contains('hidden') ||
                       !bagModal.classList.contains('hidden') ||
                       !studyModal.classList.contains('hidden') ||
                       !academicsModal.classList.contains('hidden') ||
                       !examModal.classList.contains('hidden') ||
                       !classModal.classList.contains('hidden') ||
                       !phoneModal.classList.contains('hidden') ||
                       !journalModal.classList.contains('hidden') ||
                       dialogueOpen;
      engine.setInputLocked(anyModal);
    }

    function updateStoryUI(st) {
      if (!st) return;
      if (st.activeMain) {
        hudQuestText.textContent = '📌 ' + st.activeMain.title + ' (' + st.activeMain.progress + ')';
      } else if (st.storyComplete) {
        hudQuestText.textContent = '🎓 ¡Historia del Ingreso completada! (Q)';
      }
      if (!journalModal.classList.contains('hidden')) {
        renderJournal(st);
      }
    }

    function renderJournal(st) {
      const data = st || engine.getStoryState();
      if (!data) return;
      tabQuests.classList.toggle('active', journalTab === 'quests');
      tabBonds.classList.toggle('active', journalTab === 'bonds');
      if (tabAchievements) tabAchievements.classList.toggle('active', journalTab === 'achievements');
      journalBody.innerHTML = '';

      if (journalTab === 'quests') {
        const hdrMain = document.createElement('div');
        hdrMain.className = 'opt-label';
        hdrMain.textContent = 'Misiones principales (Ingreso + Grupo de Estudio)';
        journalBody.appendChild(hdrMain);

        data.mainQuests.forEach(function (q) {
          const row = document.createElement('div');
          row.className = 'shop-row' + (q.done ? ' quest-done' : '');
          row.innerHTML =
            '<div><div class="shop-row-name">' + (q.done ? '✅ ' : '📌 ') + q.title + '</div>' +
            '<div class="shop-row-desc">' + q.desc + '</div></div>' +
            '<div class="shop-row-right"><span class="shop-price">' + (q.done ? 'Completa' : q.progress + ' · +$' + q.reward) + '</span></div>';
          journalBody.appendChild(row);
        });

        const hdrSide = document.createElement('div');
        hdrSide.className = 'opt-label';
        hdrSide.style.marginTop = '8px';
        hdrSide.textContent = 'Misiones secundarias';
        journalBody.appendChild(hdrSide);

        data.sideQuests.forEach(function (q) {
          const row = document.createElement('div');
          row.className = 'shop-row' + (q.done ? ' quest-done' : '');
          row.innerHTML =
            '<div><div class="shop-row-name">' + (q.done ? '✅ ' : '⭐ ') + q.title + '</div>' +
            '<div class="shop-row-desc">' + q.desc + '</div></div>' +
            '<div class="shop-row-right"><span class="shop-price">' + (q.done ? 'Completa' : q.progress + ' · +$' + q.reward) + '</span></div>';
          journalBody.appendChild(row);
        });
      } else if (journalTab === 'bonds') {
        data.companions.forEach(function (c) {
          const pct = Math.min(100, Math.round((c.affinity / 100) * 100));
          const row = document.createElement('div');
          row.className = 'shop-row';
          row.innerHTML =
            '<div><div class="shop-row-name">' + c.icon + ' ' + c.name + ' · Rango ' + c.rank + '/3</div>' +
            '<div class="shop-row-desc">' + c.location + ' · ' + (c.perkActive ? '✅ ' : '🔒 ') + c.perkLabel + '</div>' +
            '<div class="bond-bar"><div class="bond-fill" style="width:' + pct + '%"></div></div></div>' +
            '<div class="shop-row-right"><span class="shop-price">' + c.affinity + '/100</span></div>';
          journalBody.appendChild(row);
        });
      } else {
        const achList = data.achievements || [];
        const hdrAch = document.createElement('div');
        hdrAch.className = 'opt-label';
        hdrAch.textContent = (data.unlockedCount || 0) + ' / ' + achList.length + ' logros desbloqueados';
        journalBody.appendChild(hdrAch);

        achList.forEach(function (a) {
          const row = document.createElement('div');
          row.className = 'shop-row' + (a.unlocked ? ' quest-done' : ' achievement-locked');
          row.innerHTML =
            '<div><div class="shop-row-name">' + (a.unlocked ? '✅ ' + a.icon : '🔒') + ' ' + a.title + '</div>' +
            '<div class="shop-row-desc">' + a.desc + '</div></div>' +
            '<div class="shop-row-right"><span class="shop-price">' + (a.unlocked ? 'Obtenido' : 'Bloqueado') + '</span></div>';
          journalBody.appendChild(row);
        });
      }
    }

    function toggleJournal() {
      if (!started) return;
      if (journalModal.classList.contains('hidden')) {
        renderJournal(engine.getStoryState());
        journalModal.classList.remove('hidden');
        updateLock();
      } else {
        journalModal.classList.add('hidden');
        updateLock();
      }
    }

    function updateAcademicsUI(st) {
      if (!st) return;
      hudCourse.classList.remove('exam-due');
      if (st.stage === 'graduated') {
        hudCourseText.textContent = '🎓 ¡Ingreso de Ingeniería aprobado!';
      } else if (st.stage === 'disqualified' && st.currentSubject) {
        hudCourse.classList.add('exam-due');
        hudCourseText.textContent = '⛔ INHABILITADO · ' + st.currentSubject.name + ' (' + st.absences + '/' + st.maxAbsences + ' faltas) · [L]';
      } else if (st.stage === 'exam_scheduled' && st.currentSubject) {
        hudCourse.classList.add('exam-due');
        hudCourseText.textContent = '📝 EXAMEN ' + st.currentSubject.name + ' · Día ' + st.examDay + ' 08:00 · ' + st.currentSubject.roomLabel;
      } else if (st.currentSubject) {
        const clk = engine.getClockState();
        const isToday = clk && clk.day === st.nextClassDay && clk.minutes < ns.Academics.CLASS_END_MIN;
        hudCourseText.textContent = st.currentSubject.icon + ' ' +
          (isToday ? 'HOY 08–12 · ' : 'Próx Día ' + st.nextClassDay + ' · ') +
          st.currentSubject.name + ' ' + st.classesAttended + '/' + st.requiredClasses +
          ' · Faltas ' + st.absences + '/' + st.maxAbsences;
      }
      if (!academicsModal.classList.contains('hidden')) renderAcademicsModal(st);
      if (!studyModal.classList.contains('hidden')) renderStudyModal(st);
    }

    function renderStudyModal(st) {
      const ac = st || engine.getAcademicsState();
      const nd = engine.getNeedsState();
      if (!ac) return;
      const plan = engine.previewLibrarySession ? engine.previewLibrarySession() : null;
      if (studyEstimate && plan) {
        if (!plan.canStudy) {
          studyEstimate.textContent = '⚠️ ' + plan.reason;
        } else if (plan.cutShort) {
          studyEstimate.textContent = '⚠️ Solo ' + plan.actualHours + 'h (-' + plan.cost + '%) — corta por ' + plan.cutReason;
        } else {
          studyEstimate.textContent = 'Sesión disponible: 3h (-60% hambre, sueño y baño)';
        }
      }
      studyItems.innerHTML = '';
      ac.subjects.forEach(function (subj) {
        const hasApunte = !!(nd && nd.inventory.some(function (it) { return it.id === subj.apunteId; }));
        const row = document.createElement('div');
        row.className = 'shop-row';
        row.innerHTML =
          '<div>' +
          '<div class="shop-row-name">' + subj.icon + ' ' + subj.name + ' · Bonus examen: +' + subj.libBonus + ' pts</div>' +
          '<div class="shop-row-desc">Horas: ' + subj.libSessions + (hasApunte ? ' · ✅ Tenés apunte (x1.5)' : ' · Sin apunte de El Mástil') + '</div>' +
          '</div>' +
          '<div class="shop-row-right"><button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary">Estudiar</button></div>';
        const btn = row.querySelector('button');
        btn.disabled = !!(plan && !plan.canStudy);
        btn.addEventListener('click', function () {
          const res = engine.studyInLibrary(subj.id);
          if (res.ok) {
            ns.Audio.playInteract();
            studyFeedback.classList.remove('err');
            if (res.plan && res.plan.cutShort) {
              studyFeedback.textContent = 'Cortaste a las ' + res.hoursStudied + 'h por ' + res.plan.cutReason + ' (+' + res.bonusPoints + ' pts)';
            } else {
              studyFeedback.textContent = 'Estudiaste ' + res.hoursStudied + 'h de ' + subj.name + ' (+' + res.bonusPoints + ' pts)';
            }
            renderStudyModal(engine.getAcademicsState());
          } else {
            ns.Audio.playClick();
            studyFeedback.classList.add('err');
            studyFeedback.textContent = res.reason;
          }
        });
        studyItems.appendChild(row);
      });
    }

    function openStudyModal() {
      studyFeedback.textContent = '';
      studyFeedback.classList.remove('err');
      renderStudyModal(engine.getAcademicsState());
      studyModal.classList.remove('hidden');
      updateLock();
    }

    function renderAcademicsModal(st) {
      const ac = st || engine.getAcademicsState();
      if (!ac) return;
      academicsList.innerHTML = '';
      ac.subjects.forEach(function (subj) {
        let badge = 'Bloqueada';
        let extra = '';
        if (subj.status === 'passed') badge = '✅ Aprobada (' + subj.grade + '/10)';
        else if (subj.status === 'disqualified') {
          badge = '⛔ Inhabilitada (' + ac.absences + '/' + ac.maxAbsences + ')';
          extra = '<button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary btn-reenroll">Recursar</button>';
        } else if (subj.status === 'classes') {
          badge = ac.classesAttended + '/' + ac.requiredClasses + ' · Día ' + ac.nextClassDay + ' (08–12) · Faltas ' + ac.absences + '/' + ac.maxAbsences;
        } else if (subj.status === 'exam_scheduled') {
          badge = '📝 Examen Día ' + ac.examDay + ' 08:00';
        }
        const row = document.createElement('div');
        row.className = 'shop-row';
        row.innerHTML =
          '<div><div class="shop-row-name">' + subj.icon + ' ' + subj.name + '</div>' +
          '<div class="shop-row-desc">' + subj.roomLabel + ' · Biblio: ' + subj.libSessions + 'h (+' + subj.libBonus + ' pts) · Clase/Apuntes: +' + (subj.classBonus || 0) + ' pts (' + (subj.classNotesScore || 0) + 'p)</div></div>' +
          '<div class="shop-row-right"><span class="shop-price">' + badge + '</span>' + extra + '</div>';
        const reBtn = row.querySelector('.btn-reenroll');
        if (reBtn) {
          reBtn.addEventListener('click', function () {
            ns.Audio.playInteract();
            engine.reenrollCurrentSubject();
            renderAcademicsModal(engine.getAcademicsState());
          });
        }
        academicsList.appendChild(row);
      });
    }

    function toggleAcademics() {
      if (!started) return;
      if (academicsModal.classList.contains('hidden')) {
        renderAcademicsModal(engine.getAcademicsState());
        academicsModal.classList.remove('hidden');
        updateLock();
      } else {
        academicsModal.classList.add('hidden');
        updateLock();
      }
    }

    function stopExamTimer() {
      if (examInterval) {
        clearInterval(examInterval);
        examInterval = null;
      }
    }

    function startExamModal(access) {
      stopExamTimer();
      examState = {
        access,
        idx: 0,
        correct: 0,
        timeLeft: access.timeLimitSec,
        finished: false
      };
      examTitle.textContent = '📝 Examen · ' + access.subject.name;
      examSubtitle.textContent = access.subject.roomLabel + ' · Bonus Biblio: +' + access.libBonus + ' pts · Apuntes: +' + (access.classBonus || 0) + ' pts';
      if (access.lateMinutes > 0) {
        examLateBanner.textContent = '⏱ Llegaste ' + access.lateMinutes + ' min tarde — Tiempo reducido a ' + access.timeLimitSec + 's';
        examLateBanner.classList.remove('hidden');
      } else {
        examLateBanner.classList.add('hidden');
      }
      examTimerEl.textContent = examState.timeLeft + 's';
      examTimerEl.classList.toggle('urgent', examState.timeLeft <= 15);
      examModal.classList.remove('hidden');
      updateLock();
      renderExamQuestion();

      examInterval = setInterval(function () {
        if (!examState || examState.finished) { stopExamTimer(); return; }
        examState.timeLeft -= 1;
        examTimerEl.textContent = Math.max(0, examState.timeLeft) + 's';
        examTimerEl.classList.toggle('urgent', examState.timeLeft <= 15);
        if (examState.timeLeft <= 0) {
          finishExamUI();
        }
      }, 1000);
    }

    function renderExamQuestion() {
      if (!examState) return;
      const qs = examState.access.questions;
      const q = qs[examState.idx];
      if (!q) { finishExamUI(); return; }
      examBody.innerHTML =
        '<div class="opt-label">Pregunta ' + (examState.idx + 1) + ' de ' + qs.length + '</div>' +
        '<div class="exam-question"></div>' +
        (examState.access.showHints ? '<div class="exam-hint">📚 Pista Biblioteca: ' + q.hint + '</div>' : '') +
        '<div class="exam-options"></div>';
      examBody.querySelector('.exam-question').textContent = q.q;
      const optsEl = examBody.querySelector('.exam-options');
      q.options.forEach(function (optText, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pixel-btn pixel-btn-block';
        b.textContent = optText;
        b.addEventListener('click', function () {
          if (!examState || examState.finished) return;
          ns.Audio.playClick();
          if (i === q.answer) examState.correct += 1;
          examState.idx += 1;
          if (examState.idx >= qs.length) finishExamUI();
          else renderExamQuestion();
        });
        optsEl.appendChild(b);
      });
    }

    function finishExamUI() {
      if (!examState || examState.finished) return;
      examState.finished = true;
      stopExamTimer();
      const total = examState.access.questions.length;
      const res = engine.finishExam(examState.correct, total);
      examLateBanner.classList.add('hidden');
      if (!res) {
        examModal.classList.add('hidden');
        updateLock();
        return;
      }
      examBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade ' + (res.passed ? '' : 'fail') + '">' + res.grade + ' / 10</div>' +
        '<div><strong>' + (res.passed ? '🎉 ¡APROBASTE ' + res.subject.name.toUpperCase() + '!' : '😢 Desaprobaste ' + res.subject.name) + '</strong></div>' +
        '<div class="modal-subtitle">Respuestas correctas: ' + res.correctCount + '/' + res.totalQuestions + ' (' + res.examPts + ' pts) + Biblioteca (+' + res.libBonus + ' pts) + Apuntes (+' + (res.classBonus || 0) + ' pts)</div>' +
        '<div class="home-status">' +
        (res.graduated ? '🎓 ¡Completaste todo el Ingreso Pre-Universitario de Ingeniería (Matemática, Geometría y Seminario)!' :
         res.passed ? 'Siguiente materia asignada: <strong>' + res.nextSubject.name + '</strong> en ' + res.nextSubject.roomLabel + ' (16 clases).' :
         'Recuperatorio programado para el <strong>Día ' + res.retakeDay + ' a las 08:00</strong>. ¡Pasá por la Biblioteca!') +
        '</div>' +
        '<button id="btn-exam-done" type="button" class="pixel-btn pixel-btn-primary">Continuar</button>' +
        '</div>';
      document.getElementById('btn-exam-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        examModal.classList.add('hidden');
        examState = null;
        updateLock();
      });
    }

    function stopClassTimer() {
      if (classInterval) {
        clearInterval(classInterval);
        classInterval = null;
      }
    }

    function startClassModal(session) {
      if (!session) return;
      stopClassTimer();
      classState = {
        session,
        phase: 'notes',
        timeLeft: 15,
        pickedIdx: {},
        notesCorrect: 0,
        notesWrong: 0,
        exIdx: 0,
        exercisesCorrect: 0,
        finished: false
      };
      classTitle.textContent = session.subject.icon + ' ' + session.subject.name + ' · Clase ' + session.classNumber + '/' + session.totalClasses;
      classSubtitle.textContent = 'Tema: ' + session.topic;
      classTimerEl.textContent = classState.timeLeft + 's';
      classTimerEl.classList.remove('urgent');
      classModal.classList.remove('hidden');
      updateLock();
      renderClassNotesPhase();

      classInterval = setInterval(function () {
        if (!classState || classState.finished) { stopClassTimer(); return; }
        classState.timeLeft -= 1;
        classTimerEl.textContent = Math.max(0, classState.timeLeft) + 's';
        classTimerEl.classList.toggle('urgent', classState.timeLeft <= 5);
        if (classState.timeLeft <= 0) {
          if (classState.phase === 'notes') {
            enterClassExercisesPhase();
          } else {
            finishInteractiveClassUI();
          }
        }
      }, 1000);
    }

    function renderClassNotesPhase() {
      if (!classState) return;
      const s = classState.session;
      classBody.innerHTML =
        '<div class="class-phase-badge">FASE 1 · TOMAR APUNTES CLAVE (' + classState.notesCorrect + '/3)</div>' +
        '<div class="exam-question">Elegí rápido los 3 conceptos clave del pizarrón y evitá las distracciones:</div>' +
        '<div class="note-card-grid"></div>';
      const grid = classBody.querySelector('.note-card-grid');
      s.noteCards.forEach(function (card, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'note-card';
        if (classState.pickedIdx[idx] === 'ok') b.classList.add('picked-ok');
        if (classState.pickedIdx[idx] === 'bad') b.classList.add('picked-bad');
        b.disabled = !!classState.pickedIdx[idx];
        b.textContent = (classState.pickedIdx[idx] === 'ok' ? '✓ ' : classState.pickedIdx[idx] === 'bad' ? '✕ ' : '• ') + card.text;
        b.addEventListener('click', function () {
          if (!classState || classState.phase !== 'notes' || classState.pickedIdx[idx]) return;
          if (card.isKey) {
            ns.Audio.playInteract();
            classState.pickedIdx[idx] = 'ok';
            classState.notesCorrect += 1;
            if (classState.notesCorrect >= 3) {
              enterClassExercisesPhase();
              return;
            }
          } else {
            ns.Audio.playClick();
            classState.pickedIdx[idx] = 'bad';
            classState.notesWrong += 1;
          }
          renderClassNotesPhase();
        });
        grid.appendChild(b);
      });
    }

    function enterClassExercisesPhase() {
      if (!classState || classState.phase === 'exercises') return;
      classState.phase = 'exercises';
      classState.timeLeft = 25;
      classTimerEl.textContent = '25s';
      classTimerEl.classList.remove('urgent');
      renderClassExercise();
    }

    function renderClassExercise() {
      if (!classState) return;
      const exs = classState.session.exercises;
      const ex = exs[classState.exIdx];
      if (!ex) {
        finishInteractiveClassUI();
        return;
      }
      classBody.innerHTML =
        '<div class="class-phase-badge">FASE 2 · EJERCICIOS RÁPIDOS (' + (classState.exIdx + 1) + '/' + exs.length + ')</div>' +
        '<div class="exam-question"></div>' +
        '<div class="exam-options"></div>';
      classBody.querySelector('.exam-question').textContent = ex.q;
      const opts = classBody.querySelector('.exam-options');
      ex.options.forEach(function (optText, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pixel-btn pixel-btn-block';
        b.textContent = optText;
        b.addEventListener('click', function () {
          if (!classState || classState.finished) return;
          if (i === ex.answer) {
            ns.Audio.playInteract();
            classState.exercisesCorrect += 1;
          } else {
            ns.Audio.playClick();
          }
          classState.exIdx += 1;
          if (classState.exIdx >= exs.length) finishInteractiveClassUI();
          else renderClassExercise();
        });
        opts.appendChild(b);
      });
    }

    function finishInteractiveClassUI() {
      if (!classState || classState.finished) return;
      classState.finished = true;
      stopClassTimer();
      const totalEx = classState.session.exercises.length || 3;
      const speedBonus = (classState.phase === 'exercises' && classState.timeLeft >= 8 && classState.exercisesCorrect >= 2) ? 1 : 0;
      const rawPct = Math.round(((classState.notesCorrect / 3) * 0.4 + (classState.exercisesCorrect / totalEx) * 0.6) * 100);
      const perf = {
        notesCorrect: classState.notesCorrect,
        exercisesCorrect: classState.exercisesCorrect,
        speedBonus,
        comprehensionPct: rawPct
      };
      const res = engine.completeInteractiveClass ? engine.completeInteractiveClass(perf) : null;
      if (!res) {
        classModal.classList.add('hidden');
        classState = null;
        updateLock();
        return;
      }
      classBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade">' + rawPct + '%</div>' +
        '<div><strong>' + (rawPct >= 75 ? '🌟 ¡Clase sobresaliente!' : rawPct >= 50 ? '👍 Buena cursada' : '📝 A reforzar con Gabo o Biblioteca') + '</strong></div>' +
        '<div class="modal-subtitle">Apuntes clave: ' + classState.notesCorrect + '/3 · Ejercicios: ' + classState.exercisesCorrect + '/' + totalEx + (speedBonus ? ' · ⚡ Bonus velocidad +1' : '') + '</div>' +
        '<div class="home-status">' +
        'Sumaste <strong>+' + res.earnedPoints + ' pts</strong> de comprensión (Total: ' + res.classNotesScore + 'p · <strong>Bonus examen actual: +' + res.classBonus + ' pts</strong>).<br>' +
        (res.examJustScheduled
          ? '📝 ¡Completaste las 16 clases! Tu examen es el <strong>Día ' + res.examDay + ' a las 08:00</strong> en ' + res.subject.roomLabel + '.'
          : 'Clase ' + res.classesAttended + '/' + res.required + ' · Próxima: Día ' + res.nextClassDay + ' (08:00–12:00).') +
        '</div>' +
        '<button id="btn-class-done" type="button" class="pixel-btn pixel-btn-primary">Salir del aula</button>' +
        '</div>';
      document.getElementById('btn-class-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        classModal.classList.add('hidden');
        classState = null;
        updateLock();
      });
    }

    function updateKovacUI(kSt) {
      if (!kSt) return;
      if (hudPhoneBadge) {
        const unread = kSt.unreadCount || 0;
        hudPhoneBadge.textContent = String(unread);
        hudPhoneBadge.classList.toggle('hidden', unread <= 0);
      }
      if (!phoneModal.classList.contains('hidden')) {
        renderPhone(kSt);
      }
    }

    function renderPhone(kSt) {
      const data = kSt || (engine.getKovacState ? engine.getKovacState() : null);
      if (!data) return;
      tabKFeed.classList.toggle('active', phoneTab === 'feed');
      tabKChats.classList.toggle('active', phoneTab === 'chats');
      tabKContacts.classList.toggle('active', phoneTab === 'contacts');
      const clk = engine.getClockState();
      const sSt = engine.getStoryState();
      if (phoneDailyEventBtn && clk && ns.Story) {
        const hasPendingDaily = !(sSt && clk && engine.getStoryState && ns.Story.DAILY_EVENTS && sSt.dailyEventsCount > 999);
        phoneDailyEventBtn.classList.toggle('hidden', !hasPendingDaily);
        phoneDailyEventBtn.textContent = '🎲 Evento del Día ' + clk.day;
      }
      phoneBody.innerHTML = '';

      if (phoneTab === 'feed') {
        const comp = document.createElement('div');
        comp.className = 'kovac-composer';
        const lbl = document.createElement('div');
        lbl.className = 'opt-label';
        lbl.textContent = data.canPostToday ? 'Publicar en KovacApp (1 por día)' : '✓ Ya publicaste hoy en el muro';
        comp.appendChild(lbl);
        if (data.canPostToday) {
          const row = document.createElement('div');
          row.className = 'chip-row';
          data.postTemplates.forEach(function (tpl, idx) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'chip-btn';
            b.textContent = tpl;
            b.addEventListener('click', function () {
              const res = engine.publishKovacPost(idx);
              if (res && res.ok) {
                ns.Audio.playInteract();
                showBanner('📱 Publicado en KovacApp', 'Tus contactos ya están viendo tu estado');
                renderPhone(engine.getKovacState());
              }
            });
            row.appendChild(b);
          });
          comp.appendChild(row);
        }
        phoneBody.appendChild(comp);

        data.posts.forEach(function (p) {
          const card = document.createElement('div');
          card.className = 'kovac-post';
          card.innerHTML =
            '<div class="kovac-post-head"><span><strong>' + p.icon + ' ' + p.authorName + '</strong><span class="kovac-handle">' + p.handle + '</span></span><span class="kovac-handle">Día ' + p.day + '</span></div>' +
            '<div class="kovac-post-text"></div>' +
            '<div class="kovac-post-foot"><span class="kovac-handle"></span><button type="button" class="pixel-btn pixel-btn-sm">' + (p.liked ? '❤️ ' : '🤍 ') + p.likes + '</button></div>';
          card.querySelector('.kovac-post-text').textContent = p.text;
          const likeBtn = card.querySelector('button');
          likeBtn.disabled = !!p.liked;
          likeBtn.addEventListener('click', function () {
            ns.Audio.playClick();
            engine.likeKovacPost(p.id);
            renderPhone(engine.getKovacState());
          });
          phoneBody.appendChild(card);
        });
      } else if (phoneTab === 'chats') {
        const unlocked = data.contacts.filter(function (c) { return c.unlocked; });
        if (activeChatId && unlocked.some(function (c) { return c.id === activeChatId; })) {
          const c = unlocked.find(function (u) { return u.id === activeChatId; });
          const back = document.createElement('button');
          back.type = 'button';
          back.className = 'pixel-btn pixel-btn-sm';
          back.style.alignSelf = 'flex-start';
          back.textContent = '← Volver a chats · ' + c.icon + ' ' + c.name;
          back.addEventListener('click', function () { ns.Audio.playClick(); activeChatId = null; renderPhone(engine.getKovacState()); });
          phoneBody.appendChild(back);

          const thread = document.createElement('div');
          thread.className = 'kovac-chat-list';
          c.messages.forEach(function (m) {
            const b = document.createElement('div');
            b.className = 'kovac-chat-bubble' + (m.from === 'me' ? ' kovac-chat-me' : '');
            b.textContent = m.text;
            thread.appendChild(b);
          });
          phoneBody.appendChild(thread);

          if (c.pendingDM) {
            const dmWrap = document.createElement('div');
            dmWrap.className = 'kovac-composer';
            const dmL = document.createElement('div');
            dmL.className = 'opt-label';
            dmL.textContent = 'Responder: ' + c.dmPrompt;
            dmWrap.appendChild(dmL);
            c.dmChoices.forEach(function (ch) {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'pixel-btn pixel-btn-sm pixel-btn-block';
              btn.textContent = ch.label;
              btn.addEventListener('click', function () {
                ns.Audio.playInteract();
                engine.replyKovacDM(c.id, ch.idx);
                renderPhone(engine.getKovacState());
              });
              dmWrap.appendChild(btn);
            });
            phoneBody.appendChild(dmWrap);
          }

          if (c.canPingToday) {
            const pingBtn = document.createElement('button');
            pingBtn.type = 'button';
            pingBtn.className = 'pixel-btn pixel-btn-sm pixel-btn-primary';
            pingBtn.textContent = '👋 Mandar saludo (+8 afinidad)';
            pingBtn.addEventListener('click', function () {
              ns.Audio.playInteract();
              engine.pingKovacContact(c.id);
              renderPhone(engine.getKovacState());
            });
            phoneBody.appendChild(pingBtn);
          }
        } else {
          activeChatId = null;
          unlocked.forEach(function (c) {
            const row = document.createElement('div');
            row.className = 'shop-row';
            const last = c.messages[c.messages.length - 1];
            row.innerHTML =
              '<div><div class="shop-row-name">' + c.icon + ' ' + c.name + (c.pendingDM ? ' · 🔴' : '') + '</div>' +
              '<div class="shop-row-desc">' + (last ? last.text.slice(0, 62) : c.bio) + '</div></div>' +
              '<div class="shop-row-right"><button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary">Abrir</button></div>';
            row.querySelector('button').addEventListener('click', function () {
              ns.Audio.playClick();
              activeChatId = c.id;
              renderPhone(engine.getKovacState());
            });
            phoneBody.appendChild(row);
          });
        }
      } else {
        const hdr = document.createElement('div');
        hdr.className = 'opt-label';
        hdr.textContent = data.unlockedCount + ' / ' + data.totalContacts + ' contactos agregados';
        phoneBody.appendChild(hdr);
        data.contacts.forEach(function (c) {
          const row = document.createElement('div');
          row.className = 'shop-row' + (c.unlocked ? '' : ' achievement-locked');
          row.innerHTML =
            '<div><div class="shop-row-name">' + (c.unlocked ? c.icon : '🔒') + ' ' + c.name + ' <span class="kovac-handle">' + c.handle + '</span></div>' +
            '<div class="shop-row-desc">' + (c.unlocked ? c.bio : 'Conocelo/a en: ' + c.location) + '</div></div>' +
            '<div class="shop-row-right"><span class="shop-price">' + (c.unlocked ? 'Conectado' : 'Por conocer') + '</span></div>';
          phoneBody.appendChild(row);
        });
      }
    }

    function togglePhone() {
      if (!started) return;
      if (phoneModal.classList.contains('hidden')) {
        if (engine.markKovacRead) engine.markKovacRead();
        renderPhone(engine.getKovacState());
        phoneModal.classList.remove('hidden');
        updateLock();
      } else {
        phoneModal.classList.add('hidden');
        updateLock();
      }
    }

    function applyBar(idFill, idVal, idWrap, val) {
      const fill = document.getElementById(idFill);
      const valEl = document.getElementById(idVal);
      const wrap = document.getElementById(idWrap);
      if (!fill || !valEl || !wrap) return;
      fill.style.width = val + '%';
      valEl.textContent = String(val);
      fill.classList.remove('warn', 'crit');
      wrap.classList.remove('crit');
      if (val <= 20) {
        fill.classList.add('crit');
        wrap.classList.add('crit');
      } else if (val <= 45) {
        fill.classList.add('warn');
      }
    }

    function updateNeedsUI(state) {
      if (!state) return;
      applyBar('bar-hunger', 'val-hunger', 'need-hunger-wrap', state.hunger);
      applyBar('bar-energy', 'val-energy', 'need-energy-wrap', state.energy);
      applyBar('bar-bladder', 'val-bladder', 'need-bladder-wrap', state.bladder);
      const moneyEl = document.getElementById('hud-money');
      if (moneyEl) moneyEl.textContent = state.moneyFormatted;
      if (!shopModal.classList.contains('hidden')) {
        shopMoney.textContent = state.moneyFormatted;
      }
      if (!bagModal.classList.contains('hidden')) {
        renderBag(state);
      }
    }

    function openShop(shopType) {
      const shop = ns.Needs && ns.Needs.SHOPS[shopType];
      if (!shop) return;
      currentShopType = shopType;
      shopTitle.textContent = shop.title;
      shopSubtitle.textContent = shop.subtitle;
      shopFeedback.textContent = '';
      shopFeedback.classList.remove('err');
      renderShopItems(shop);
      const st = engine.getNeedsState();
      if (st) shopMoney.textContent = st.moneyFormatted;
      shopModal.classList.remove('hidden');
      updateLock();
    }

    function renderShopItems(shop) {
      const st = engine.getNeedsState();
      const sSt = engine.getStoryState ? engine.getStoryState() : null;
      const discount = (sSt && sSt.perks && sSt.perks.discount) ? 0.75 : 1;
      shopItems.innerHTML = '';
      shop.items.forEach(function (item) {
        const finalPrice = Math.round(item.price * discount);
        const row = document.createElement('div');
        row.className = 'shop-row';
        const canAfford = st && st.money >= finalPrice;
        row.innerHTML =
          '<div><div class="shop-row-name">' + item.icon + ' ' + item.name + '</div><div class="shop-row-desc">' + item.desc + (discount < 1 ? ' · (-25% Nahu)' : '') + '</div></div>' +
          '<div class="shop-row-right"><span class="shop-price">' + ns.Needs.formatMoney(finalPrice) + '</span>' +
          '<button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary">' + (canAfford ? 'Comprar' : 'Sin saldo') + '</button></div>';
        const btn = row.querySelector('button');
        btn.disabled = !canAfford;
        btn.addEventListener('click', function () {
          const res = engine.buyItem(currentShopType, item.id);
          if (res.ok) {
            ns.Audio.playInteract();
            shopFeedback.classList.remove('err');
            shopFeedback.textContent = '¡Compraste ' + item.name + '!';
            renderShopItems(shop);
          } else {
            ns.Audio.playClick();
            shopFeedback.classList.add('err');
            shopFeedback.textContent = res.reason;
          }
        });
        shopItems.appendChild(row);
      });
    }

    function closeShop() {
      shopModal.classList.add('hidden');
      currentShopType = null;
      updateLock();
    }

    function renderBag(st) {
      bagMoney.textContent = 'Dinero disponible: ' + st.moneyFormatted;
      bagStats.innerHTML =
        '<div class="bag-stat-card">🍔 Hambre<br><strong>' + st.hunger + '%</strong></div>' +
        '<div class="bag-stat-card">⚡ Sueño<br><strong>' + st.energy + '%</strong></div>' +
        '<div class="bag-stat-card">🚽 Baño<br><strong>' + st.bladder + '%</strong></div>';
      bagItems.innerHTML = '';
      if (st.hasMate) {
        const mateBar = document.createElement('div');
        mateBar.className = 'mate-action-bar';
        const btnMate = document.createElement('button');
        btnMate.type = 'button';
        btnMate.className = 'pixel-btn pixel-btn-sm pixel-btn-primary';
        btnMate.disabled = st.mateCharges <= 0;
        btnMate.textContent = st.mateCharges > 0
          ? '🧉 Tomar mate (' + st.mateCharges + '/3 cebadas)'
          : '🧉 Sin agua caliente (buscá un dispenser)';
        btnMate.addEventListener('click', function () {
          const res = engine.drinkMate ? engine.drinkMate() : { ok: false };
          if (res.ok) {
            showBanner('🧉 ¡Unos buenos mates!', 'Energía +16% · Hambre +8% (' + res.mateCharges + '/3 cebadas)');
            renderBag(engine.getNeedsState());
          } else if (res.reason) {
            showBanner('🧉 Termo vacío', res.reason);
          }
        });
        mateBar.appendChild(btnMate);
        bagItems.appendChild(mateBar);
      }
      if (!st.inventory || st.inventory.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'map-item-sub';
        empty.textContent = 'Todavía no compraste apuntes en El Mástil.';
        bagItems.appendChild(empty);
        return;
      }
      st.inventory.forEach(function (it) {
        const div = document.createElement('div');
        div.className = 'bag-item';
        div.innerHTML = '<span>' + it.icon + ' ' + it.name + '</span><strong>x' + it.qty + '</strong>';
        bagItems.appendChild(div);
      });
    }

    function toggleBag() {
      if (!started) return;
      if (bagModal.classList.contains('hidden')) {
        const st = engine.getNeedsState();
        if (st) renderBag(st);
        bagModal.classList.remove('hidden');
        updateLock();
      } else {
        bagModal.classList.add('hidden');
        updateLock();
      }
    }

    function updateClockUI(state) {
      if (!state) return;
      hudClockIcon.textContent = state.phase.icon;
      hudClockTime.textContent = state.formatted;
      const weatherTxt = state.weather ? (' · ' + state.weather.icon + ' ' + state.weather.label) : '';
      hudClockDay.textContent = 'Día ' + state.day + ' · ' + state.phase.label + weatherTxt;
      btnClockSpeed.textContent = state.speedMult === 0 ? '⏸' : (state.speedMult + 'x');
      hudClock.classList.remove('phase-dawn', 'phase-sunset', 'phase-night', 'phase-curfew');
      if (state.isCurfew || state.isCurfewWarning) {
        hudClock.classList.add('phase-curfew');
      } else if (state.phase.id === 'dawn') {
        hudClock.classList.add('phase-dawn');
      } else if (state.phase.id === 'sunset') {
        hudClock.classList.add('phase-sunset');
      } else if (state.phase.id === 'night') {
        hudClock.classList.add('phase-night');
      }
      if (!homeModal.classList.contains('hidden')) {
        refreshHomeModal(state);
      }
    }

    function refreshHomeModal(state) {
      const st = state || engine.getClockState();
      if (!st) return;
      const ac = engine.getAcademicsState();
      homeSubtitle.textContent = 'Son las ' + st.formatted + ' · Día ' + st.day + ' (' + st.phase.label + ')';
      if (btnHomeSleepClass) {
        if (ac && ac.targetDay && ac.targetDay > st.day && (ac.stage === 'classes' || ac.stage === 'exam_scheduled')) {
          const kind = ac.stage === 'exam_scheduled' ? 'examen' : 'clase';
          btnHomeSleepClass.textContent = '📅 Dormir hasta Día ' + ac.targetDay + ' (' + kind + ' · 05:00)';
          btnHomeSleepClass.classList.remove('hidden');
        } else {
          btnHomeSleepClass.classList.add('hidden');
        }
      }
      if (st.isCampusOpen) {
        btnHomeLeave.disabled = false;
        if (st.isMorningRush) {
          homeStatus.textContent = '🌅 Es horario de entrada (07:00–08:00): ¡la puerta de la UNLaM se está llenando de alumnos!';
        } else if (st.isCurfewWarning) {
          homeStatus.textContent = '⚠ Ya casi son las 23:00. Si salís ahora vas a tener pocos minutos antes del cierre.';
        } else if (ac && ac.stage === 'classes' && st.day === ac.nextClassDay && st.minutes < ns.Academics.CLASS_END_MIN) {
          homeStatus.textContent = '📐 Hoy tenés clase de ' + ac.currentSubject.name + ' de 08:00 a 12:00 en ' + ac.currentSubject.roomLabel + '.';
        } else {
          homeStatus.textContent = '¿Querés salir hacia la UNLaM o quedarte un rato en tu departamento?';
        }
      } else {
        btnHomeLeave.disabled = true;
        homeStatus.textContent = '🌙 La UNLaM está cerrada (abre de 05:00 a 23:00). Podés dormir hasta mañana (05:00) o pasar el tiempo en casa.';
      }
    }

    function openHomeModal(state, fromDoor) {
      homeDoorMode = !!fromDoor;
      refreshHomeModal(state);
      homeModal.classList.remove('hidden');
      updateLock();
    }

    function closeHomeModal(stayAtDoor) {
      homeModal.classList.add('hidden');
      if (stayAtDoor && homeDoorMode) {
        engine.stayInApartment();
      }
      homeDoorMode = false;
      updateLock();
    }

    function showBanner(title, sub) {
      bannerTitle.textContent = title;
      bannerSub.textContent = sub || '';
      banner.classList.remove('hidden');
      if (bannerTimer) clearTimeout(bannerTimer);
      bannerTimer = setTimeout(function () {
        banner.classList.add('hidden');
      }, 2800);
    }

    function openCreator() {
      creatorCloseX.classList.toggle('hidden', !started);
      if (continueBar) {
        const hasSave = !started && ns.Save && ns.Save.hasSave();
        continueBar.classList.toggle('hidden', !hasSave);
        if (hasSave) {
          continueSummary.textContent = ns.Save.getSummary() || '';
        }
      }
      startBtn.textContent = started ? 'Guardar cambios' : '¡Nueva partida!';
      creatorModal.classList.remove('hidden');
      refreshCreatorUI();
      updateLock();
    }

    function closeCreator() {
      creatorModal.classList.add('hidden');
      hud.classList.remove('hidden');
      started = true;
      updateLock();
    }

    function openDialogue(speaker, text, onClose) {
      dialogueOpen = true;
      dialogueOnClose = typeof onClose === 'function' ? onClose : null;
      dialogueChoicesCb = null;
      dialogueChoicesEl.classList.add('hidden');
      dialogueChoicesEl.innerHTML = '';
      dialogueFooter.classList.remove('hidden');
      dialogueSpeaker.textContent = speaker;
      dialogueText.textContent = text;
      dialogueBox.classList.remove('hidden');
      interactHint.classList.add('hidden');
      updateLock();
    }

    function openChoiceDialogue(interaction, onPick) {
      dialogueOpen = true;
      dialogueOnClose = null;
      dialogueChoicesCb = { interaction, onPick };
      dialogueSpeaker.textContent = interaction.speaker;
      dialogueText.textContent = interaction.text;
      dialogueChoicesEl.innerHTML = '';
      dialogueChoicesEl.classList.remove('hidden');
      dialogueFooter.classList.add('hidden');
      interaction.choices.forEach(function (ch, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pixel-btn dialogue-choice-btn';
        b.disabled = !!ch.locked;
        b.innerHTML = '<kbd>' + (idx + 1) + '</kbd> <span></span>';
        b.querySelector('span').textContent = ch.label + (ch.locked ? ' (sin saldo)' : '');
        b.addEventListener('click', function () {
          if (ch.locked) return;
          const cbPick = onPick;
          dialogueChoicesCb = null;
          dialogueOpen = false;
          dialogueChoicesEl.classList.add('hidden');
          dialogueFooter.classList.remove('hidden');
          dialogueBox.classList.add('hidden');
          updateLock();
          if (cbPick) cbPick(ch.idx);
        });
        dialogueChoicesEl.appendChild(b);
      });
      dialogueBox.classList.remove('hidden');
      interactHint.classList.add('hidden');
      updateLock();
    }

    function closeDialogue() {
      if (!dialogueOpen || dialogueChoicesCb) return;
      const cbClose = dialogueOnClose;
      dialogueOnClose = null;
      dialogueOpen = false;
      dialogueBox.classList.add('hidden');
      updateLock();
      if (cbClose) cbClose();
    }

    // --- MAPA INTERACTIVO ---
    function renderMinimap() {
      const campus = ns.World.getCampusMap();
      const ctx = minimapCanvas.getContext('2d');
      const W = minimapCanvas.width;
      const H = minimapCanvas.height;
      const sx = W / campus.width;
      const sy = H / campus.height;

      ctx.fillStyle = '#e5ece4';
      ctx.fillRect(0, 0, W, H);

      // Calles perimetrales
      ctx.fillStyle = '#47515e';
      ctx.fillRect(0, 0, W, 3 * sy);
      ctx.fillRect(0, 110 * sy, W, 4 * sy);
      ctx.fillRect(0, 0, 4 * sx, H);

      // Canchas y zonas verdes
      ctx.fillStyle = '#6db361';
      ctx.fillRect(5 * sx, 4 * sy, 58 * sx, 19 * sy);
      ctx.fillStyle = '#2d823b';
      ctx.fillRect(14 * sx, 6 * sy, 15 * sx, 10 * sy);
      ctx.fillRect(36 * sx, 6 * sy, 18 * sx, 10 * sy);
      ctx.fillRect(39 * sx, 40 * sy, 12 * sx, 16 * sy);
      ctx.fillStyle = '#d9b96f';
      ctx.fillRect(12 * sx, 17 * sy, 19 * sx, 5 * sy);

      // Estacionamientos
      ctx.fillStyle = '#9ea6b2';
      ctx.fillRect(6 * sx, 25 * sy, 14 * sx, 17 * sy);
      ctx.fillRect(6 * sx, 43 * sy, 11 * sx, 11 * sy);
      ctx.fillRect(36 * sx, 22 * sy, 18 * sx, 11 * sy);

      // Corredor central
      ctx.fillStyle = '#ded7c7';
      ctx.fillRect(27 * sx, 56 * sy, 7 * sx, 37 * sy);
      ctx.fillRect(22 * sx, 92 * sy, 6 * sx, 18 * sy);

      // Vías del tren
      ctx.strokeStyle = '#3b3730';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(76 * sx, 26 * sy);
      ctx.quadraticCurveTo(64 * sx, 56 * sy, 66 * sx, H);
      ctx.stroke();

      // Edificios
      campus.buildings.forEach(function (b) {
        const isSel = selectedEntry && (
          selectedEntry.sceneId === b.id ||
          (selectedEntry.campusZone && selectedEntry.campusZone.x >= b.x && selectedEntry.campusZone.x <= b.x + b.w &&
           selectedEntry.campusZone.y >= b.y && selectedEntry.campusZone.y <= b.y + b.h)
        );
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
        ctx.strokeStyle = isSel ? '#f5b82e' : '#2c3645';
        ctx.lineWidth = isSel ? 3 : 1;
        ctx.strokeRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
      });

      // Etiquetas principales
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LA PAZ', W / 2, 10);
      ctx.fillText('FLORENCIO VARELA · ENTRADA', W / 2, H - 6);
      ctx.fillText('RUGBY', 21 * sx, 11 * sy);
      ctx.fillText('FÚTBOL', 45 * sx, 11 * sy);
      ctx.fillText('100s', 39 * sx, 101 * sy);
      ctx.fillText('200s', 20 * sx, 89 * sy);
      ctx.fillText('300s', 20 * sx, 63 * sy);
      ctx.fillText('400s', 42 * sx, 75 * sy);
      ctx.fillText('500s', 42 * sx, 65 * sy);
      ctx.fillText('600s', 45 * sx, 57 * sy);
      ctx.fillText('BIBLIO', 42 * sx, 82 * sy);
      ctx.fillText('700s', 9 * sx, 57 * sy);

      // Marcador destino seleccionado
      if (selectedEntry && selectedEntry.campusZone) {
        const tx = selectedEntry.campusZone.x * sx;
        const ty = selectedEntry.campusZone.y * sy;
        ctx.strokeStyle = '#f5b82e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tx, ty, 8, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Marcador "Estás acá" titilante
      const pos = engine.getCampusPosition();
      const pulse = 5 + Math.sin(performance.now() / 180) * 2.5;
      ctx.fillStyle = 'rgba(239,68,68,0.35)';
      ctx.beginPath();
      ctx.arc(pos.x * sx, pos.y * sy, pulse + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(pos.x * sx, pos.y * sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function renderMapResults() {
      const q = (mapSearch.value || '').trim().toLowerCase();
      const all = ns.World.getDirectory();
      const filtered = all.filter(function (entry) {
        if (activeFilter !== 'all' && entry.category !== activeFilter) return false;
        if (!q) return true;
        return (entry.title + ' ' + entry.subtitle).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 80);

      mapResults.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'map-item-sub';
        empty.style.padding = '10px';
        empty.textContent = 'No se encontraron resultados para "' + q + '".';
        mapResults.appendChild(empty);
        return;
      }

      const badgeNames = {
        sector: 'Sector',
        building: 'Edificio',
        lab: 'Lab',
        room: 'Aula'
      };

      filtered.forEach(function (entry) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'map-item' + (selectedEntry && selectedEntry.id === entry.id ? ' active' : '');
        btn.innerHTML =
          '<div><div class="map-item-title"></div><div class="map-item-sub"></div></div>' +
          '<span class="map-badge badge-' + entry.category + '">' + badgeNames[entry.category] + '</span>';
        btn.querySelector('.map-item-title').textContent = entry.title;
        btn.querySelector('.map-item-sub').textContent = entry.subtitle;
        btn.addEventListener('click', function () {
          ns.Audio.playClick();
          selectedEntry = entry;
          mapSelectedInfo.textContent = entry.title + ' — ' + entry.subtitle;
          fastTravelBtn.disabled = false;
          renderMapResults();
          renderMinimap();
        });
        mapResults.appendChild(btn);
      });
    }

    function openMap() {
      const cur = engine.getCurrentScene();
      mapCurrentLabel.textContent = cur.name;
      mapModal.classList.remove('hidden');
      renderMapResults();
      renderMinimap();
      updateLock();
      setTimeout(function () { mapSearch.focus(); }, 30);
    }

    function closeMap() {
      mapModal.classList.add('hidden');
      updateLock();
    }

    function toggleMap() {
      if (!started) return;
      if (mapModal.classList.contains('hidden')) openMap();
      else closeMap();
    }

    // --- CLICK EN MINIMAPA ---
    minimapCanvas.addEventListener('click', function (e) {
      const rect = minimapCanvas.getBoundingClientRect();
      const campus = ns.World.getCampusMap();
      const tx = ((e.clientX - rect.left) / rect.width) * campus.width;
      const ty = ((e.clientY - rect.top) / rect.height) * campus.height;
      const hit = campus.buildings.find(function (b) {
        return tx >= b.x && tx <= b.x + b.w && ty >= b.y && ty <= b.y + b.h;
      });
      if (hit && hit.targetScene) {
        const match = ns.World.getDirectory().find(function (d) { return d.sceneId === hit.targetScene && !d.openRoom; });
        if (match) {
          ns.Audio.playClick();
          selectedEntry = match;
          mapSelectedInfo.textContent = match.title + ' — ' + match.subtitle;
          fastTravelBtn.disabled = false;
          renderMapResults();
          renderMinimap();
        }
      }
    });

    // --- LISTENERS CREADOR ---
    genderMaleBtn.addEventListener('click', function () {
      ns.Audio.playClick();
      charCfg.gender = 'male';
      if (charCfg.bottomStyle === 'skirt') charCfg.bottomStyle = 'jeans';
      if (charCfg.hairStyle === 'long' || charCfg.hairStyle === 'ponytail' || charCfg.hairStyle === 'bun') {
        charCfg.hairStyle = 'short';
      }
      refreshCreatorUI();
    });
    genderFemaleBtn.addEventListener('click', function () {
      ns.Audio.playClick();
      charCfg.gender = 'female';
      charCfg.facialHair = 'none';
      if (charCfg.hairStyle === 'short' || charCfg.hairStyle === 'buzz') {
        charCfg.hairStyle = 'long';
      }
      refreshCreatorUI();
    });
    backpackToggle.addEventListener('click', function () {
      ns.Audio.playClick();
      charCfg.backpack = !charCfg.backpack;
      refreshCreatorUI();
    });
    document.getElementById('btn-randomize').addEventListener('click', function () {
      ns.Audio.playClick();
      charCfg = C.randomizeCharacter(charNameInput.value);
      refreshCreatorUI();
    });
    document.getElementById('preview-rot-left').addEventListener('click', function () {
      ns.Audio.playClick();
      const order = [0, 2, 3, 1];
      previewDir = order[(order.indexOf(previewDir) + 1) % 4];
    });
    document.getElementById('preview-rot-right').addEventListener('click', function () {
      ns.Audio.playClick();
      const order = [0, 1, 3, 2];
      previewDir = order[(order.indexOf(previewDir) + 1) % 4];
    });
    document.getElementById('preview-walk-toggle').addEventListener('click', function (e) {
      ns.Audio.playClick();
      previewWalk = !previewWalk;
      e.target.textContent = previewWalk ? 'Caminar' : 'Quieto';
    });
    if (btnContinueGame) {
      btnContinueGame.addEventListener('click', function () {
        ns.Audio.playInteract();
        if (engine.loadSavedGame && engine.loadSavedGame()) {
          const savedChar = ns.Save && ns.Save.load() ? ns.Save.load().character : null;
          if (savedChar) {
            charCfg = Object.assign({}, savedChar);
            hudName.textContent = charCfg.name || 'Estudiante';
            C.drawCharacterPortrait(hudPortrait, charCfg);
          }
          closeCreator();
          updateClockUI(engine.getClockState());
          updateNeedsUI(engine.getNeedsState());
          updateAcademicsUI(engine.getAcademicsState());
          updateStoryUI(engine.getStoryState());
          updateKovacUI(engine.getKovacState ? engine.getKovacState() : null);
          showBanner('▶ Partida cargada', engine.getCurrentScene().name);
        }
      });
    }
    startBtn.addEventListener('click', function () {
      ns.Audio.playInteract();
      applyCharacterToGame();
      const firstTime = !started;
      if (firstTime && engine.resetNewGame) {
        engine.resetNewGame(charCfg);
      }
      closeCreator();
      if (firstTime) {
        const cur = engine.getCurrentScene();
        const st = engine.getClockState();
        updateClockUI(st);
        updateNeedsUI(engine.getNeedsState());
        updateAcademicsUI(engine.getAcademicsState());
        updateStoryUI(engine.getStoryState());
        updateKovacUI(engine.getKovacState ? engine.getKovacState() : null);
        showBanner('¡Bienvenido/a a ' + cur.name + '!', 'Hablá con el grupo afuera del DIIT o abrí KovacApp [P]');
      }
    });
    creatorCloseX.addEventListener('click', function () {
      ns.Audio.playClick();
      closeCreator();
    });

    // --- LISTENERS HUD Y MODALES ---
    document.getElementById('hud-avatar-btn').addEventListener('click', function () { ns.Audio.playClick(); openCreator(); });
    document.getElementById('btn-char').addEventListener('click', function () { ns.Audio.playClick(); openCreator(); });
    document.getElementById('hud-quest').addEventListener('click', function () { ns.Audio.playClick(); toggleJournal(); });
    document.getElementById('btn-journal').addEventListener('click', function () { ns.Audio.playClick(); toggleJournal(); });
    document.getElementById('btn-phone').addEventListener('click', function () { ns.Audio.playClick(); togglePhone(); });
    document.getElementById('btn-phone-close').addEventListener('click', function () { ns.Audio.playClick(); phoneModal.classList.add('hidden'); updateLock(); });
    tabKFeed.addEventListener('click', function () { ns.Audio.playClick(); phoneTab = 'feed'; activeChatId = null; renderPhone(engine.getKovacState()); });
    tabKChats.addEventListener('click', function () { ns.Audio.playClick(); phoneTab = 'chats'; renderPhone(engine.getKovacState()); });
    tabKContacts.addEventListener('click', function () { ns.Audio.playClick(); phoneTab = 'contacts'; activeChatId = null; renderPhone(engine.getKovacState()); });
    if (phoneDailyEventBtn) {
      phoneDailyEventBtn.addEventListener('click', function () {
        ns.Audio.playClick();
        phoneModal.classList.add('hidden');
        updateLock();
        if (engine.triggerDailyEvent && !engine.triggerDailyEvent()) {
          showBanner('🎲 Evento del día', 'Ya resolviste el evento de hoy. ¡Mañana habrá otro!');
        }
      });
    }
    if (btnHomePlaza) {
      btnHomePlaza.addEventListener('click', function () {
        ns.Audio.playDoor();
        closeHomeModal(false);
        if (engine.goToPlazaFromHome) engine.goToPlazaFromHome();
      });
    }
    document.getElementById('btn-journal-close').addEventListener('click', function () { ns.Audio.playClick(); journalModal.classList.add('hidden'); updateLock(); });
    document.getElementById('btn-journal-save').addEventListener('click', function () { ns.Audio.playInteract(); engine.saveGame(false); });
    document.getElementById('btn-save').addEventListener('click', function () { ns.Audio.playInteract(); engine.saveGame(false); });
    tabQuests.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'quests'; renderJournal(engine.getStoryState()); });
    tabBonds.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'bonds'; renderJournal(engine.getStoryState()); });
    if (tabAchievements) {
      tabAchievements.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'achievements'; renderJournal(engine.getStoryState()); });
    }
    document.getElementById('hud-course').addEventListener('click', function () { ns.Audio.playClick(); toggleAcademics(); });
    document.getElementById('btn-academics').addEventListener('click', function () { ns.Audio.playClick(); toggleAcademics(); });
    document.getElementById('btn-academics-close').addEventListener('click', function () { ns.Audio.playClick(); academicsModal.classList.add('hidden'); updateLock(); });
    document.getElementById('btn-study-close').addEventListener('click', function () { ns.Audio.playClick(); studyModal.classList.add('hidden'); updateLock(); });
    document.getElementById('btn-bag').addEventListener('click', function () { ns.Audio.playClick(); toggleBag(); });
    document.getElementById('btn-bag-close').addEventListener('click', function () { ns.Audio.playClick(); bagModal.classList.add('hidden'); updateLock(); });
    document.getElementById('btn-shop-close').addEventListener('click', function () { ns.Audio.playClick(); closeShop(); });
    document.getElementById('btn-map').addEventListener('click', function () { ns.Audio.playClick(); toggleMap(); });
    document.getElementById('btn-map-close').addEventListener('click', function () { ns.Audio.playClick(); closeMap(); });
    document.getElementById('btn-sound').addEventListener('click', function () {
      ns.Audio.toggleMute();
      updateSoundIcon();
    });
    document.getElementById('btn-help').addEventListener('click', function () {
      ns.Audio.playClick();
      helpModal.classList.remove('hidden');
      updateLock();
    });
    document.getElementById('btn-help-close').addEventListener('click', function () {
      helpModal.classList.add('hidden');
      updateLock();
    });
    document.getElementById('btn-help-ok').addEventListener('click', function () {
      helpModal.classList.add('hidden');
      updateLock();
    });
    document.getElementById('dialogue-close').addEventListener('click', function () {
      ns.Audio.playClick();
      closeDialogue();
    });
    btnClockSpeed.addEventListener('click', function () {
      ns.Audio.playClick();
      engine.cycleTimeSpeed();
    });
    document.getElementById('btn-home-close').addEventListener('click', function () {
      ns.Audio.playClick();
      closeHomeModal(true);
    });
    document.getElementById('btn-home-stay').addEventListener('click', function () {
      ns.Audio.playClick();
      closeHomeModal(true);
    });
    btnHomeLeave.addEventListener('click', function () {
      const st = engine.getClockState();
      if (!st || !st.isCampusOpen) return;
      ns.Audio.playDoor();
      closeHomeModal(false);
      engine.goToCampusFromHome();
    });
    document.getElementById('btn-home-wait').addEventListener('click', function () {
      ns.Audio.playClick();
      engine.passHours(1);
      refreshHomeModal(engine.getClockState());
    });
    document.getElementById('btn-home-sleep').addEventListener('click', function () {
      ns.Audio.playInteract();
      const bonus = engine.sleepToMorning();
      closeHomeModal(true);
      const st = engine.getClockState();
      showBanner('🌅 Día ' + st.day + ' · ' + st.formatted, 'Dormiste bien (energía 100%)' + (bonus ? ' · Viático +$' + bonus : ''));
    });
    if (btnHomeSleepClass) {
      btnHomeSleepClass.addEventListener('click', function () {
        ns.Audio.playInteract();
        const bonus = engine.sleepToNextClassDay();
        closeHomeModal(true);
        const st = engine.getClockState();
        showBanner('📅 Día ' + st.day + ' · ' + st.formatted, 'Listo para ir a cursar/rendir' + (bonus ? ' · Viático +$' + bonus : ''));
      });
    }

    mapSearch.addEventListener('input', renderMapResults);
    document.querySelectorAll('.map-filter-tabs .chip-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ns.Audio.playClick();
        document.querySelectorAll('.map-filter-tabs .chip-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        renderMapResults();
      });
    });
    fastTravelBtn.addEventListener('click', function () {
      if (!selectedEntry) return;
      const st = engine.getClockState();
      if (selectedEntry.sceneId !== 'departamento' && st && !st.isCampusOpen) {
        closeMap();
        openDialogue('UNLaM cerrada', 'La facultad está cerrada hasta las 05:00. Podés dormir en tu departamento o pasar el tiempo para ir más tarde.');
        return;
      }
      closeMap();
      engine.fastTravel(selectedEntry);
    });

    // Controles táctiles en dispositivos con pantalla táctil
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      document.getElementById('touch-controls').classList.remove('hidden');
      document.querySelectorAll('.dpad-btn').forEach(function (btn) {
        const dir = btn.getAttribute('data-dir');
        const set = function (v, ev) { ev.preventDefault(); engine.setTouchDir(dir, v); };
        btn.addEventListener('touchstart', function (e) { set(true, e); }, { passive: false });
        btn.addEventListener('touchend', function (e) { set(false, e); });
        btn.addEventListener('mousedown', function (e) { set(true, e); });
        btn.addEventListener('mouseup', function (e) { set(false, e); });
        btn.addEventListener('mouseleave', function (e) { set(false, e); });
      });
      const runBtn = document.getElementById('touch-run');
      runBtn.addEventListener('touchstart', function (e) { e.preventDefault(); engine.setTouchDir('run', true); }, { passive: false });
      runBtn.addEventListener('touchend', function () { engine.setTouchDir('run', false); });
      document.getElementById('touch-interact').addEventListener('click', function () {
        if (dialogueOpen) closeDialogue();
        else engine.triggerInteract();
      });
    }

    updateSoundIcon();
    refreshCreatorUI();
    C.drawCharacterPortrait(hudPortrait, charCfg);
    animatePreview();

    return {
      onSceneChange: function (scene) {
        hudLocation.textContent = scene.name + (scene.subtitle ? ' · ' + scene.subtitle : '');
        if (started) {
          showBanner(scene.name, scene.subtitle);
        }
      },
      onInteract: openDialogue,
      onChoiceDialogue: openChoiceDialogue,
      onStoryUpdate: updateStoryUI,
      onKovacUpdate: updateKovacUI,
      onStartClass: startClassModal,
      onBanner: showBanner,
      onClockUpdate: updateClockUI,
      onNeedsUpdate: updateNeedsUI,
      onAcademicsUpdate: updateAcademicsUI,
      onOpenStudy: openStudyModal,
      onStartExam: startExamModal,
      onOpenShop: openShop,
      onPassOutRescue: function (speaker, text, onDone) {
        openDialogue(speaker, text, onDone);
      },
      onApartmentDoor: function (state) { openHomeModal(state, true); },
      onBedInteract: function (state) { openHomeModal(state, false); },
      onWardrobeInteract: openCreator,
      onGuardCatch: function (speaker, text, onDone) {
        openDialogue(speaker, text, onDone);
      },
      onHintChange: function (text) {
        if (text && !dialogueOpen && started) {
          interactHintText.textContent = text;
          interactHint.classList.remove('hidden');
        } else {
          interactHint.classList.add('hidden');
        }
      },
      handleGlobalKey: function (e) {
        // No interceptar teclas mientras escribe en inputs
        const tag = (e.target && e.target.tagName) || '';
        const typing = tag === 'INPUT' || tag === 'TEXTAREA';

        if (dialogueOpen && dialogueChoicesCb) {
          const idx = e.key === '1' ? 0 : (e.key === '2' ? 1 : (e.key === '3' ? 2 : -1));
          if (idx >= 0) {
            const btns = dialogueChoicesEl.querySelectorAll('button');
            if (btns[idx] && !btns[idx].disabled) {
              e.preventDefault();
              btns[idx].click();
            }
          }
          return true;
        }
        if (dialogueOpen && (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) {
          if (e.repeat) {
            e.preventDefault();
            return true;
          }
          e.preventDefault();
          closeDialogue();
          return true;
        }
        if (e.code === 'Escape') {
          if (!examModal.classList.contains('hidden')) return true; // no cancelar examen en curso
          if (!classModal.classList.contains('hidden')) return true; // no cancelar clase en curso
          if (!phoneModal.classList.contains('hidden')) { phoneModal.classList.add('hidden'); updateLock(); return true; }
          if (!journalModal.classList.contains('hidden')) { journalModal.classList.add('hidden'); updateLock(); return true; }
          if (!studyModal.classList.contains('hidden')) { studyModal.classList.add('hidden'); updateLock(); return true; }
          if (!academicsModal.classList.contains('hidden')) { academicsModal.classList.add('hidden'); updateLock(); return true; }
          if (!shopModal.classList.contains('hidden')) { closeShop(); return true; }
          if (!bagModal.classList.contains('hidden')) { bagModal.classList.add('hidden'); updateLock(); return true; }
          if (!homeModal.classList.contains('hidden')) { closeHomeModal(true); return true; }
          if (!mapModal.classList.contains('hidden')) { closeMap(); return true; }
          if (!helpModal.classList.contains('hidden')) { helpModal.classList.add('hidden'); updateLock(); return true; }
          if (started && !creatorModal.classList.contains('hidden')) { closeCreator(); return true; }
          return false;
        }
        if (typing) return false;
        if (!examModal.classList.contains('hidden') || !classModal.classList.contains('hidden')) return true;

        if (e.code === 'KeyP' && started && creatorModal.classList.contains('hidden')) {
          e.preventDefault();
          togglePhone();
          return true;
        }
        if (e.code === 'KeyQ' && started && creatorModal.classList.contains('hidden') && shopModal.classList.contains('hidden')) {
          e.preventDefault();
          toggleJournal();
          return true;
        }
        if (e.code === 'KeyG' && started && creatorModal.classList.contains('hidden')) {
          e.preventDefault();
          ns.Audio.playInteract();
          engine.saveGame(false);
          return true;
        }

        if (e.code === 'KeyL' && started && creatorModal.classList.contains('hidden') && shopModal.classList.contains('hidden')) {
          e.preventDefault();
          toggleAcademics();
          return true;
        }
        if (e.code === 'KeyI' && started && creatorModal.classList.contains('hidden') && shopModal.classList.contains('hidden')) {
          e.preventDefault();
          toggleBag();
          return true;
        }
        if (e.code === 'KeyM' && started && creatorModal.classList.contains('hidden') && shopModal.classList.contains('hidden')) {
          e.preventDefault();
          toggleMap();
          return true;
        }
        if (e.code === 'KeyC' && started && mapModal.classList.contains('hidden')) {
          e.preventDefault();
          if (creatorModal.classList.contains('hidden')) openCreator();
          else closeCreator();
          return true;
        }
        if (e.key === '?' && started) {
          helpModal.classList.toggle('hidden');
          updateLock();
          return true;
        }
        return false;
      },
      openInitial: function () {
        if (hasSavedChar) {
          // Mostrar igual el creador para que el usuario pueda ver o elegir Masculino/Femenino al entrar
          openCreator();
        } else {
          openCreator();
        }
      }
    };
  }

  ns.createUI = createUI;
})(window.UNLaM);
