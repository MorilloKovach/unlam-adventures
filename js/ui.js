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
    const tabChapters = document.getElementById('tab-chapters');
    const tabQuests = document.getElementById('tab-quests');
    const tabBonds = document.getElementById('tab-bonds');
    const tabAchievements = document.getElementById('tab-achievements');
    const gameoverModal = document.getElementById('gameover-modal');
    const goTitle = document.getElementById('go-title');
    const goSubtitle = document.getElementById('go-subtitle');
    const goReason = document.getElementById('go-reason');
    const goStats = document.getElementById('go-stats');
    const btnGoRestart = document.getElementById('btn-go-restart');
    const arcadeModal = document.getElementById('arcade-modal');
    const arcadeTitle = document.getElementById('arcade-title');
    const arcadeSubtitle = document.getElementById('arcade-subtitle');
    const arcadeTimerEl = document.getElementById('arcade-timer');
    const arcadeBody = document.getElementById('arcade-body');
    const btnArcadeClose = document.getElementById('btn-arcade-close');
    const victoryModal = document.getElementById('victory-modal');
    const vicDiploma = document.getElementById('vic-diploma');
    const vicGrades = document.getElementById('vic-grades');
    const vicStats = document.getElementById('vic-stats');
    const btnVicContinue = document.getElementById('btn-vic-continue');
    const btnVicRestart = document.getElementById('btn-vic-restart');
    let arcadeTimerInt = null;
    let arcadeSpawnInt = null;
    let arcadeState = null;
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
    const btnMusic = document.getElementById('btn-music');
    const minigameModal = document.getElementById('minigame-modal');
    const mgTitle = document.getElementById('mg-title');
    const mgSubtitle = document.getElementById('mg-subtitle');
    const mgScoreEl = document.getElementById('mg-score');
    const mgShotsRow = document.getElementById('mg-shots-row');
    const mgTargetEl = document.getElementById('mg-target');
    const mgCursorEl = document.getElementById('mg-cursor');
    const mgFeedbackEl = document.getElementById('mg-feedback');
    const btnMgShoot = document.getElementById('btn-mg-shoot');
    const btnMgClose = document.getElementById('btn-mg-close');
    let mgState = null;
    let mgRaf = null;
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
                       !minigameModal.classList.contains('hidden') ||
                       !phoneModal.classList.contains('hidden') ||
                       !journalModal.classList.contains('hidden') ||
                       (arcadeModal && !arcadeModal.classList.contains('hidden')) ||
                       (victoryModal && !victoryModal.classList.contains('hidden')) ||
                       (gameoverModal && !gameoverModal.classList.contains('hidden')) ||
                       dialogueOpen;
      engine.setInputLocked(anyModal);
      const tc = document.getElementById('touch-controls');
      if (tc) {
        tc.classList.toggle('controls-hidden', anyModal || !started);
      }
    }

    function updateStoryUI(st) {
      if (!st) return;
      if (st.nextLocalChapter) {
        hudQuestText.textContent = '📖 Cap. ' + st.nextLocalChapter.num + ': ' + st.nextLocalChapter.title + ' · [Q]';
      } else if (st.activeLocalQuest) {
        hudQuestText.textContent = '📌 ' + st.activeLocalQuest.title + ' (' + st.activeLocalQuest.progress + ')';
      } else if (st.currentZoneLabel) {
        hudQuestText.textContent = '✅ ' + st.currentZoneLabel + ' al día · [Q]';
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
      if (tabChapters) tabChapters.classList.toggle('active', journalTab === 'chapters');
      tabQuests.classList.toggle('active', journalTab === 'quests');
      tabBonds.classList.toggle('active', journalTab === 'bonds');
      if (tabAchievements) tabAchievements.classList.toggle('active', journalTab === 'achievements');
      journalBody.innerHTML = '';

      if (journalTab === 'chapters') {
        const chList = data.chapters || [];
        const hdrCh = document.createElement('div');
        hdrCh.className = 'opt-label';
        hdrCh.textContent = 'Crónicas del Ingreso UNLaM · ' + (data.chaptersDoneCount || 0) + ' / ' + (data.chaptersTotal || chList.length) + ' capítulos';
        journalBody.appendChild(hdrCh);

        chList.forEach(function (ch) {
          const row = document.createElement('div');
          row.className = 'shop-row' + (ch.done ? ' quest-done' : (ch.availableNow ? '' : ' achievement-locked'));
          const statusHtml = ch.done
            ? '<span class="shop-price">Completado</span>'
            : ch.canPlayHere
              ? '<button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary btn-play-chapter">▶ Jugar</button>'
              : ch.availableNow
                ? '<span class="shop-price">📍 ' + (ch.locationLabel || 'Otro lugar') + '</span>'
                : '<span class="shop-price">Día ' + ch.triggerDay + ' 🔒</span>';
          row.innerHTML =
            '<div><div class="shop-row-name">' + (ch.done ? '✅ ' : (ch.canPlayHere ? '📖 ' : (ch.availableNow ? '📍 ' : '🔒 '))) + 'Cap. ' + ch.num + ' · ' + ch.title + '</div>' +
            '<div class="shop-row-desc">' + (ch.locationLabel ? ch.locationLabel + ' · ' : '') + ch.speaker + ' · ' + (ch.unlocked ? ch.text.slice(0, 90) + (ch.text.length > 90 ? '…' : '') : 'Se desbloquea el Día ' + ch.triggerDay + ' del Ingreso.') + '</div></div>' +
            '<div class="shop-row-right">' + statusHtml + '</div>';
          const playBtn = row.querySelector('.btn-play-chapter');
          if (playBtn) {
            playBtn.addEventListener('click', function () {
              ns.Audio.playInteract();
              journalModal.classList.add('hidden');
              updateLock();
              if (engine.triggerNextChapter) engine.triggerNextChapter();
            });
          }
          journalBody.appendChild(row);
        });
      } else if (journalTab === 'quests') {
        if (data.dailyChallenges && Array.isArray(data.dailyChallenges.list)) {
          const dc = data.dailyChallenges;
          const dcBox = document.createElement('div');
          dcBox.className = 'shop-row';
          dcBox.style.flexDirection = 'column';
          dcBox.style.alignItems = 'stretch';
          dcBox.style.gap = '4px';
          dcBox.innerHTML =
            '<div class="opt-label">🎯 Desafíos de Hoy (' + dc.doneCount + '/3 · +$800 c/u · +$1.500 por los 3)</div>' +
            dc.list.map(function (c) {
              return '<div class="shop-row-desc">' + (c.done ? '✅ ' : '⬜ ') + c.icon + ' ' + c.label + '</div>';
            }).join('');
          journalBody.appendChild(dcBox);
        }
        const localMain = Array.isArray(data.localMainQuests) ? data.localMainQuests : data.mainQuests;
        const localSide = Array.isArray(data.localSideQuests) ? data.localSideQuests : data.sideQuests;
        const zoneLbl = data.currentZoneLabel || '🏫 Campus UNLaM';

        if (localMain.length > 0) {
          const hdrMain = document.createElement('div');
          hdrMain.className = 'opt-label';
          hdrMain.textContent = 'Misiones principales en ' + zoneLbl;
          journalBody.appendChild(hdrMain);

          localMain.forEach(function (q) {
            const row = document.createElement('div');
            row.className = 'shop-row' + (q.done ? ' quest-done' : '');
            row.innerHTML =
              '<div><div class="shop-row-name">' + (q.done ? '✅ ' : '📌 ') + q.title + '</div>' +
              '<div class="shop-row-desc">' + q.desc + '</div></div>' +
              '<div class="shop-row-right"><span class="shop-price">' + (q.done ? 'Completa' : q.progress + ' · +$' + q.reward) + '</span></div>';
            journalBody.appendChild(row);
          });
        }

        const hdrSide = document.createElement('div');
        hdrSide.className = 'opt-label';
        hdrSide.style.marginTop = '8px';
        hdrSide.textContent = 'Misiones en ' + zoneLbl;
        journalBody.appendChild(hdrSide);

        if (localSide.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'shop-row-desc';
          empty.textContent = 'No hay misiones secundarias pendientes en este lugar.';
          journalBody.appendChild(empty);
        }
        localSide.forEach(function (q) {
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
          const romVal = c.romance || 0;
          const romStatus = c.romanceStatus || '👋 Amistad';
          const row = document.createElement('div');
          row.className = 'shop-row';
          row.innerHTML =
            '<div><div class="shop-row-name">' + c.icon + ' ' + c.name + ' · Rango ' + c.rank + '/3 · ' + romStatus + '</div>' +
            '<div class="shop-row-desc">' + c.location + ' · ' + (c.perkActive ? '✅ ' : '🔒 ') + c.perkLabel + '</div>' +
            '<div class="bond-bar"><div class="bond-fill" style="width:' + pct + '%"></div></div></div>' +
            '<div class="shop-row-right"><span class="shop-price">' + c.affinity + '/100<br>💘 ' + romVal + '</span></div>';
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
      } else if ((st.stage === 'game_over' || st.stage === 'disqualified') && st.currentSubject) {
        hudCourse.classList.add('exam-due');
        hudCourseText.textContent = '💀 GAME OVER · ' + st.currentSubject.name;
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

    function showGameOverModal(info, summary) {
      stopExamTimer();
      stopClassTimer();
      stopMinigameLoop();
      examState = null;
      classState = null;
      mgState = null;
      dialogueChoicesCb = null;
      dialogueOnClose = null;
      dialogueOpen = false;
      dialogueBox.classList.add('hidden');
      [examModal, classModal, homeModal, academicsModal, journalModal, phoneModal, shopModal, bagModal, mapModal, studyModal, minigameModal, arcadeModal, victoryModal, helpModal, creatorModal].forEach(function (m) {
        if (m) m.classList.add('hidden');
      });

      const subjName = (info && info.subject && info.subject.name) ? info.subject.name : 'el Ingreso';
      if (info && info.reason === 'failed_exam') {
        goTitle.innerHTML = '💀 EXAMEN <span class="title-accent">DESAPROBADO</span>';
        goSubtitle.textContent = 'No alcanzaste la nota mínima (4/10) en ' + subjName + '.';
        goReason.textContent = 'Desaprobaste ' + subjName + ' con ' + (info.grade !== undefined ? info.grade : 0) + '/10 (' + (info.correctCount || 0) + '/' + (info.totalQuestions || 5) + ' correctas). En este modo, desaprobar un examen termina la partida.';
      } else {
        goTitle.innerHTML = '💀 LIBRE POR <span class="title-accent">FALTAS</span>';
        goSubtitle.textContent = 'Superaste el límite permitido de inasistencias.';
        goReason.textContent = 'Acumulaste ' + ((info && info.absences) || 5) + ' faltas en ' + subjName + ' (máximo ' + ((info && info.maxAbsences) || 4) + '). Quedaste libre y tu partida terminó.';
      }

      const sum = summary || (engine.getRunSummary ? engine.getRunSummary() : null) || {};
      goStats.innerHTML =
        '<div class="gameover-stat"><span>📅 Días jugados</span><strong>' + (sum.day || 1) + '</strong></div>' +
        '<div class="gameover-stat"><span>📘 Materias aprobadas</span><strong>' + (sum.passedCount || 0) + ' / ' + (sum.totalSubjects || 3) + '</strong></div>' +
        '<div class="gameover-stat"><span>📖 Capítulos historia</span><strong>' + (sum.chaptersDone || 0) + ' / ' + (sum.chaptersTotal || 10) + '</strong></div>' +
        '<div class="gameover-stat"><span>🏆 Logros</span><strong>' + (sum.achievementsCount || 0) + ' / ' + (sum.achievementsTotal || 48) + '</strong></div>';

      if (gameoverModal) gameoverModal.classList.remove('hidden');
      updateLock();
    }

    function renderAcademicsModal(st) {
      const ac = st || engine.getAcademicsState();
      if (!ac) return;
      academicsList.innerHTML = '';
      ac.subjects.forEach(function (subj) {
        let badge = 'Bloqueada';
        if (subj.status === 'passed') badge = '✅ Aprobada (' + subj.grade + '/10)';
        else if (subj.status === 'game_over' || subj.status === 'disqualified') {
          badge = '💀 Fin de la partida';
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
          '<div class="shop-row-right"><span class="shop-price">' + badge + '</span></div>';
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
      const reqClasses = (engine.getAcademicsState() && engine.getAcademicsState().requiredClasses) || 6;
      examBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade ' + (res.passed ? '' : 'fail') + '">' + res.grade + ' / 10</div>' +
        '<div><strong>' + (res.passed ? '🎉 ¡APROBASTE ' + res.subject.name.toUpperCase() + '!' : '💀 DESAPROBASTE ' + res.subject.name.toUpperCase() + ' — GAME OVER') + '</strong></div>' +
        '<div class="modal-subtitle">Respuestas correctas: ' + res.correctCount + '/' + res.totalQuestions + ' (' + res.examPts + ' pts) + Biblioteca (+' + res.libBonus + ' pts) + Apuntes (+' + (res.classBonus || 0) + ' pts)</div>' +
        '<div class="home-status">' +
        (res.graduated ? '🎓 ¡Completaste todo el Ingreso Pre-Universitario de Ingeniería (Matemática, Geometría y Seminario)!' :
         res.passed ? 'Siguiente materia asignada: <strong>' + res.nextSubject.name + '</strong> en ' + res.nextSubject.roomLabel + ' (' + reqClasses + ' clases cada 2 días).' :
         '💀 No alcanzaste la nota mínima (4/10). ¡La partida ha terminado!') +
        '</div>' +
        '<button id="btn-exam-done" type="button" class="pixel-btn pixel-btn-primary">' + (res.graduated ? '🎓 Ver mi Diploma' : (res.passed ? 'Continuar' : '💀 Ver fin de la partida')) + '</button>' +
        '</div>';
      document.getElementById('btn-exam-done').addEventListener('click', function () {
        examModal.classList.add('hidden');
        examState = null;
        if (res.graduated) {
          if (ns.Audio.playAchievement) ns.Audio.playAchievement();
          showVictoryModal(res);
        } else if (res.passed) {
          ns.Audio.playInteract();
          updateLock();
        } else {
          showGameOverModal(res.gameOver, res.runSummary || (engine.getRunSummary ? engine.getRunSummary() : null));
        }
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
      const exTime = 25 + ((classState.session && classState.session.extraExerciseSec) || 0);
      classState.timeLeft = exTime;
      classTimerEl.textContent = exTime + 's';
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
          ? '📝 ¡Completaste las ' + res.required + ' clases! Tu examen es el <strong>Día ' + res.examDay + ' a las 08:00</strong> en ' + res.subject.roomLabel + '.'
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
        const photoBtn = document.createElement('button');
        photoBtn.type = 'button';
        photoBtn.className = 'pixel-btn pixel-btn-sm pixel-btn-primary';
        photoBtn.textContent = '📸 Sacar foto aquí ([F])';
        photoBtn.addEventListener('click', function () {
          phoneModal.classList.add('hidden');
          updateLock();
          if (engine.takeCampusPhoto) engine.takeCampusPhoto();
        });
        phoneBody.appendChild(photoBtn);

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

          const isStoryComp = ns.Story && ns.Story.COMPANIONS.some(function (sc) { return sc.id === c.id; });
          if (isStoryComp && engine.planHangout) {
            const planWrap = document.createElement('div');
            planWrap.className = 'kovac-composer';
            const pLbl = document.createElement('div');
            pLbl.className = 'opt-label';
            pLbl.textContent = 'Organizar plan con ' + c.name.split(' ')[0];
            planWrap.appendChild(pLbl);
            const pRow = document.createElement('div');
            pRow.className = 'chip-row';
            [
              { kind: 'friend_house', label: '🏡 Estudiar en su casa' },
              { kind: 'home_guest', label: '🔑 Invitar a mi depto' },
              { kind: 'biblioteca', label: '📚 Juntada Biblioteca' },
              { kind: 'plaza', label: '🌳 Ir a la Plaza' },
              { kind: 'bar', label: '🍕 Pizza en El Farol' },
              { kind: 'arcade', label: '🕹️ Arcade San Justo' },
              { kind: 'shopping', label: '🛍️ Shopping San Justo' },
              { kind: 'parque', label: '🌳 Parque & Truco' }
            ].forEach(function (pl) {
              const pb = document.createElement('button');
              pb.type = 'button';
              pb.className = 'chip-btn';
              pb.textContent = pl.label;
              pb.addEventListener('click', function () {
                ns.Audio.playDoor();
                phoneModal.classList.add('hidden');
                updateLock();
                engine.planHangout(pl.kind, c.id);
              });
              pRow.appendChild(pb);
            });
            planWrap.appendChild(pRow);
            phoneBody.appendChild(planWrap);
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

    function stopArcadeLoops() {
      if (arcadeTimerInt) { clearInterval(arcadeTimerInt); arcadeTimerInt = null; }
      if (arcadeSpawnInt) { clearInterval(arcadeSpawnInt); arcadeSpawnInt = null; }
    }

    function closeArcadeModal() {
      stopArcadeLoops();
      arcadeState = null;
      if (arcadeModal) arcadeModal.classList.add('hidden');
      updateLock();
    }

    function showVictoryModal(examRes) {
      const ac = engine.getAcademicsState();
      const grades = (ac && ac.grades) || {};
      const sum = (examRes && examRes.runSummary) || (engine.getRunSummary ? engine.getRunSummary() : {});
      const subjects = (ac && ac.subjects) || [
        { id: 'matematica', name: 'Matemática', icon: '📐' },
        { id: 'geometria', name: 'Geometría', icon: '📏' },
        { id: 'seminario', name: 'Seminario', icon: '📖' }
      ];
      let gSum = 0;
      let gCnt = 0;
      vicGrades.innerHTML = subjects.map(function (s) {
        const g = grades[s.id];
        if (typeof g === 'number') { gSum += g; gCnt += 1; }
        return '<div class="gameover-stat"><span>' + s.icon + ' ' + s.name + '</span><strong>' + (g !== undefined ? g + ' / 10' : '—') + '</strong></div>';
      }).join('');
      const avg = gCnt > 0 ? (Math.round((gSum / gCnt) * 10) / 10) : 0;
      vicDiploma.innerHTML =
        'Se certifica que <strong>' + (charCfg.name || 'Estudiante') + '</strong> completó satisfactoriamente el <strong>Ingreso Pre-Universitario de Ingeniería (DIIT)</strong> en la UNLaM.<br>' +
        'Promedio final: <strong class="title-accent">' + avg + ' / 10</strong>';
      vicStats.innerHTML =
        '<div class="gameover-stat"><span>📅 Días</span><strong>' + (sum.day || 1) + '</strong></div>' +
        '<div class="gameover-stat"><span>📖 Capítulos</span><strong>' + (sum.chaptersDone || 0) + ' / ' + (sum.chaptersTotal || 10) + '</strong></div>' +
        '<div class="gameover-stat"><span>🏆 Logros</span><strong>' + (sum.achievementsCount || 0) + ' / ' + (sum.achievementsTotal || 48) + '</strong></div>' +
        '<div class="gameover-stat"><span>💰 Dinero</span><strong>' + (ns.Needs ? ns.Needs.formatMoney(sum.money || 0) : ('$' + (sum.money || 0))) + '</strong></div>';
      if (victoryModal) victoryModal.classList.remove('hidden');
      updateLock();
    }

    function startArcadeModal(kind) {
      stopArcadeLoops();
      if (!arcadeModal) return;
      if (kind === 'truco') {
        const suits = ['⚔️', '🪵', '🪙', '🏆']; // Espada, Basto, Oro, Copa
        const rankMap = {
          '1⚔️': 14, '1🪵': 13, '7⚔️': 12, '7🪙': 11,
          '3': 10, '2': 9, '1': 8, '12': 7, '11': 6, '10': 5, '7': 4, '6': 3, '5': 2, '4': 1
        };
        const deck = [];
        [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].forEach(function (v) {
          suits.forEach(function (s) {
            const key = String(v) + s;
            const power = rankMap[key] !== undefined ? rankMap[key] : (rankMap[String(v)] || v);
            deck.push({ v, s, label: v + s, power });
          });
        });
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
        }
        arcadeState = {
          kind: 'truco',
          playerHand: deck.slice(0, 3),
          cpuHand: deck.slice(3, 6),
          pWins: 0,
          cWins: 0,
          doubled: false,
          history: [],
          lastMsg: '¡Elegí tu carta para jugar la primera mano!',
          finished: false
        };
        arcadeTitle.textContent = '🃏 Truco Argentino Express';
        arcadeSubtitle.textContent = 'Al mejor de 3 manos · Cantá TRUCO para x2 premio';
        arcadeTimerEl.textContent = '3M';
        arcadeTimerEl.classList.remove('urgent');
        arcadeModal.classList.remove('hidden');
        updateLock();
        renderArcadeTruco();
        return;
      }
      if (kind === 'rhythm') {
        const pads = [
          { icon: '🎸', freq: 261.63, label: 'Do' },
          { icon: '🥁', freq: 329.63, label: 'Mi' },
          { icon: '🎹', freq: 392.00, label: 'Sol' },
          { icon: '🎷', freq: 523.25, label: 'Do+' }
        ];
        arcadeState = {
          kind: 'rhythm',
          pads,
          seq: [],
          userIdx: 0,
          round: 0,
          playing: false,
          lit: -1,
          finished: false
        };
        arcadeTitle.textContent = '🎵 Ritmo en el Andén';
        arcadeSubtitle.textContent = 'Escuchá y repetí la secuencia (Ronda 5 = logro)';
        arcadeTimerEl.textContent = 'R1';
        arcadeTimerEl.classList.remove('urgent');
        arcadeModal.classList.remove('hidden');
        updateLock();
        nextRhythmRound();
        return;
      }
      if (kind === 'memory') {
        const syms = ['📐', '∫', 'π', '💻', '🧬', '🎓'];
        const deck = syms.concat(syms);
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
        }
        arcadeState = {
          kind: 'memory',
          deck,
          matched: {},
          open: [],
          lock: false,
          moves: 0,
          pairs: 0,
          timeLeft: 45,
          finished: false
        };
        arcadeTitle.textContent = '🃏 Memotest de Fórmulas UNLaM';
        arcadeSubtitle.textContent = 'Encontrá los 6 pares (45s · ≤10 mov. para logro)';
        arcadeTimerEl.textContent = '45s';
        arcadeTimerEl.classList.remove('urgent');
        arcadeModal.classList.remove('hidden');
        updateLock();
        renderArcadeMemory();
        arcadeTimerInt = setInterval(function () {
          if (!arcadeState || arcadeState.finished) { stopArcadeLoops(); return; }
          arcadeState.timeLeft -= 1;
          arcadeTimerEl.textContent = Math.max(0, arcadeState.timeLeft) + 's';
          arcadeTimerEl.classList.toggle('urgent', arcadeState.timeLeft <= 10);
          if (arcadeState.timeLeft <= 0) finishArcadeMemory(false);
        }, 1000);
        return;
      }
      if (kind === 'trivia') {
        const bank = (ns.Story && ns.Story.TRIVIA_BANK) ? ns.Story.TRIVIA_BANK.slice() : [];
        for (let i = bank.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = bank[i]; bank[i] = bank[j]; bank[j] = tmp;
        }
        arcadeState = {
          kind: 'trivia',
          questions: bank.slice(0, 5),
          idx: 0,
          correct: 0,
          timeLeft: 45,
          finished: false
        };
        arcadeTitle.textContent = '🧠 Trivia UNLaM Express';
        arcadeSubtitle.textContent = '5 preguntas sobre UNLaM, San Justo e Ingeniería';
        arcadeTimerEl.textContent = '45s';
        arcadeTimerEl.classList.remove('urgent');
        arcadeModal.classList.remove('hidden');
        updateLock();
        renderArcadeTrivia();
        arcadeTimerInt = setInterval(function () {
          if (!arcadeState || arcadeState.finished) { stopArcadeLoops(); return; }
          arcadeState.timeLeft -= 1;
          arcadeTimerEl.textContent = Math.max(0, arcadeState.timeLeft) + 's';
          arcadeTimerEl.classList.toggle('urgent', arcadeState.timeLeft <= 10);
          if (arcadeState.timeLeft <= 0) finishArcadeTrivia();
        }, 1000);
        return;
      }

      // Modo Caza-Bugs DIIT (grilla 3x3 por 20s)
      arcadeState = {
        kind: 'reflex',
        score: 0,
        timeLeft: 20,
        activeIdx: -1,
        activeType: 'bug',
        finished: false
      };
      arcadeTitle.textContent = '🕹️ Caza-Bugs DIIT';
      arcadeSubtitle.textContent = '🐛 +1 · 🌟 +2 · 💣 -1 (20 segundos)';
      arcadeTimerEl.textContent = '20s';
      arcadeTimerEl.classList.remove('urgent');
      arcadeModal.classList.remove('hidden');
      updateLock();
      renderArcadeReflex();
      const spawnNext = function () {
        if (!arcadeState || arcadeState.finished) return;
        arcadeState.activeIdx = Math.floor(Math.random() * 9);
        const r = Math.random();
        arcadeState.activeType = r < 0.2 ? 'bomb' : (r < 0.42 ? 'gold' : 'bug');
        renderArcadeReflex();
      };
      spawnNext();
      arcadeSpawnInt = setInterval(spawnNext, 700);
      arcadeTimerInt = setInterval(function () {
        if (!arcadeState || arcadeState.finished) { stopArcadeLoops(); return; }
        arcadeState.timeLeft -= 1;
        arcadeTimerEl.textContent = Math.max(0, arcadeState.timeLeft) + 's';
        arcadeTimerEl.classList.toggle('urgent', arcadeState.timeLeft <= 5);
        if (arcadeState.timeLeft <= 0) finishArcadeReflex();
      }, 1000);
    }

    function renderArcadeReflex() {
      if (!arcadeState || arcadeState.kind !== 'reflex') return;
      arcadeBody.innerHTML =
        '<div class="arcade-hud"><span>Puntos: ' + arcadeState.score + '</span><span>🐛 +1 · 🌟 +2 · 💣 -1</span></div>' +
        '<div class="arcade-grid"></div>';
      const grid = arcadeBody.querySelector('.arcade-grid');
      for (let i = 0; i < 9; i++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'arcade-cell';
        if (i === arcadeState.activeIdx) {
          if (arcadeState.activeType === 'gold') { cell.classList.add('arcade-cell-gold'); cell.textContent = '🌟'; }
          else if (arcadeState.activeType === 'bomb') { cell.classList.add('arcade-cell-bomb'); cell.textContent = '💣'; }
          else { cell.classList.add('arcade-cell-bug'); cell.textContent = '🐛'; }
        } else {
          cell.textContent = '·';
        }
        cell.addEventListener('click', function () {
          if (!arcadeState || arcadeState.finished || i !== arcadeState.activeIdx) return;
          if (arcadeState.activeType === 'bomb') {
            arcadeState.score = Math.max(0, arcadeState.score - 1);
            if (ns.Audio.playMiss) ns.Audio.playMiss();
          } else if (arcadeState.activeType === 'gold') {
            arcadeState.score += 2;
            if (ns.Audio.playSwish) ns.Audio.playSwish();
          } else {
            arcadeState.score += 1;
            ns.Audio.playClick();
          }
          arcadeState.activeIdx = -1;
          renderArcadeReflex();
        });
        grid.appendChild(cell);
      }
    }

    function finishArcadeReflex() {
      if (!arcadeState || arcadeState.finished) return;
      arcadeState.finished = true;
      stopArcadeLoops();
      const res = engine.completeArcadeReflex ? engine.completeArcadeReflex(arcadeState.score) : { prize: 0, newBest: false, best: arcadeState.score, firstToday: false };
      arcadeBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade">' + arcadeState.score + ' pts</div>' +
        '<div><strong>' + (arcadeState.score >= 12 ? '🔥 ¡Maestro Caza-Bugs!' : '🕹️ ¡Buena partida!') + '</strong></div>' +
        '<div class="modal-subtitle">' +
        (res.firstToday ? 'Premio hoy: +$' + res.prize : 'Ya cobraste el premio de hoy') +
        ' · Récord: ' + res.best + ' pts' + (res.newBest ? ' 🏆 ¡NUEVO RÉCORD!' : '') + '</div>' +
        '<button id="btn-arc-done" type="button" class="pixel-btn pixel-btn-primary">Cerrar</button>' +
        '</div>';
      document.getElementById('btn-arc-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        closeArcadeModal();
      });
    }

    function renderArcadeTrivia() {
      if (!arcadeState || arcadeState.kind !== 'trivia') return;
      const q = arcadeState.questions[arcadeState.idx];
      if (!q) { finishArcadeTrivia(); return; }
      arcadeBody.innerHTML =
        '<div class="arcade-hud"><span>Pregunta ' + (arcadeState.idx + 1) + ' / ' + arcadeState.questions.length + '</span><span>Aciertos: ' + arcadeState.correct + '</span></div>' +
        '<div class="exam-question"></div>' +
        '<div class="exam-options"></div>';
      arcadeBody.querySelector('.exam-question').textContent = q.q;
      const opts = arcadeBody.querySelector('.exam-options');
      q.options.forEach(function (optText, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pixel-btn pixel-btn-block';
        b.textContent = optText;
        b.addEventListener('click', function () {
          if (!arcadeState || arcadeState.finished) return;
          if (i === q.answer) {
            arcadeState.correct += 1;
            if (ns.Audio.playSwish) ns.Audio.playSwish();
          } else {
            if (ns.Audio.playMiss) ns.Audio.playMiss();
          }
          arcadeState.idx += 1;
          if (arcadeState.idx >= arcadeState.questions.length) finishArcadeTrivia();
          else renderArcadeTrivia();
        });
        opts.appendChild(b);
      });
    }

    function renderArcadeTruco() {
      if (!arcadeState || arcadeState.kind !== 'truco') return;
      const st = arcadeState;
      const trucoBtnHtml = !st.doubled
        ? '<button id="btn-truco-call" type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary">🔥 ¡Cantar TRUCO! (x2)</button>'
        : '<span class="shop-price">🔥 TRUCO x2 activo</span>';
      arcadeBody.innerHTML =
        '<div class="arcade-hud"><span>Vos: ' + st.pWins + ' · Cabezón: ' + st.cWins + '</span>' + trucoBtnHtml + '</div>' +
        '<div class="truco-table">' +
        '<div class="shop-row-desc">' + st.lastMsg + '</div>' +
        (st.history.length ? '<div class="shop-row-desc" style="margin-top:6px">' + st.history.join(' · ') + '</div>' : '') +
        '</div>' +
        '<div class="opt-label" style="margin:6px 0">Tus cartas</div>' +
        '<div class="truco-hand"></div>';
      const callBtn = document.getElementById('btn-truco-call');
      if (callBtn) {
        callBtn.addEventListener('click', function () {
          if (!arcadeState || arcadeState.finished || arcadeState.doubled) return;
          arcadeState.doubled = true;
          if (ns.Audio && ns.Audio.playSwish) ns.Audio.playSwish();
          arcadeState.lastMsg = '¡QUIERO RETRUCO! Premio duplicado a $3.000 si ganás.';
          renderArcadeTruco();
        });
      }
      const hand = arcadeBody.querySelector('.truco-hand');
      st.playerHand.forEach(function (card, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'truco-card-btn';
        b.innerHTML = '<strong>' + card.v + '</strong><span>' + card.s + '</span>';
        b.addEventListener('click', function () {
          if (!arcadeState || arcadeState.finished) return;
          ns.Audio.playClick();
          const pCard = st.playerHand.splice(idx, 1)[0];
          const cCard = st.cpuHand.shift();
          let roundTag = '';
          if (pCard.power > cCard.power) {
            st.pWins += 1;
            roundTag = '🟢 ' + pCard.label + ' > ' + cCard.label;
            st.lastMsg = '¡Ganaste la mano! Tu ' + pCard.label + ' mató al ' + cCard.label + ' de El Cabezón.';
          } else if (cCard.power > pCard.power) {
            st.cWins += 1;
            roundTag = '🔴 ' + pCard.label + ' < ' + cCard.label;
            st.lastMsg = 'Te la ganó El Cabezón: ' + cCard.label + ' superó a tu ' + pCard.label + '.';
          } else {
            roundTag = '🟡 Parda ' + pCard.label + '=' + cCard.label;
            st.lastMsg = '¡Parda! Empataron con ' + pCard.label + ' vs ' + cCard.label + '.';
          }
          st.history.push(roundTag);
          if (st.pWins >= 2 || st.cWins >= 2 || st.playerHand.length === 0) {
            finishArcadeTruco();
          } else {
            renderArcadeTruco();
          }
        });
        hand.appendChild(b);
      });
    }

    function finishArcadeTruco() {
      if (!arcadeState || arcadeState.finished) return;
      arcadeState.finished = true;
      const won = arcadeState.pWins > arcadeState.cWins || (arcadeState.pWins === arcadeState.cWins && arcadeState.doubled);
      const res = engine.completeArcadeTruco ? engine.completeArcadeTruco(won, arcadeState.doubled) : { prize: 0, wins: 0, firstToday: false };
      arcadeBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade ' + (won ? '' : 'fail') + '">' + (won ? '¡GANASTE!' : 'PERDISTE') + '</div>' +
        '<div><strong>' + arcadeState.pWins + ' - ' + arcadeState.cWins + (arcadeState.doubled ? ' (TRUCO x2)' : '') + '</strong></div>' +
        '<div class="modal-subtitle">' + arcadeState.history.join(' · ') + '</div>' +
        '<div class="modal-subtitle">' +
        (won ? (res.firstToday ? 'Premio hoy: +$' + res.prize : 'Ya cobraste el premio de hoy') : '¡Pedí la revancha en la mesa!') +
        ' · Victorias Truco: ' + res.wins + '</div>' +
        '<button id="btn-arc-done" type="button" class="pixel-btn pixel-btn-primary">Cerrar</button>' +
        '</div>';
      document.getElementById('btn-arc-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        closeArcadeModal();
      });
    }

    function nextRhythmRound() {
      if (!arcadeState || arcadeState.kind !== 'rhythm' || arcadeState.finished) return;
      arcadeState.seq.push(Math.floor(Math.random() * 4));
      arcadeState.userIdx = 0;
      arcadeState.playing = true;
      arcadeTimerEl.textContent = 'R' + arcadeState.seq.length;
      renderArcadeRhythm('Escuchá la secuencia...');
      const seqCopy = arcadeState.seq.slice();
      let step = 0;
      const playStep = function () {
        if (!arcadeState || arcadeState.kind !== 'rhythm' || arcadeState.finished) return;
        if (step >= seqCopy.length) {
          arcadeState.lit = -1;
          arcadeState.playing = false;
          renderArcadeRhythm('¡Tu turno! Repetí ' + seqCopy.length + ' nota(s)');
          return;
        }
        const padIdx = seqCopy[step];
        arcadeState.lit = padIdx;
        if (ns.Audio && ns.Audio.playNote) ns.Audio.playNote(arcadeState.pads[padIdx].freq, 0.24);
        renderArcadeRhythm('Escuchando (' + (step + 1) + '/' + seqCopy.length + ')');
        step += 1;
        setTimeout(function () {
          if (!arcadeState || arcadeState.kind !== 'rhythm' || arcadeState.finished) return;
          arcadeState.lit = -1;
          renderArcadeRhythm('Escuchando...');
          setTimeout(playStep, 160);
        }, 320);
      };
      setTimeout(playStep, 450);
    }

    function renderArcadeRhythm(msg) {
      if (!arcadeState || arcadeState.kind !== 'rhythm') return;
      arcadeBody.innerHTML =
        '<div class="arcade-hud"><span>Rondas superadas: ' + arcadeState.round + '</span><span>' + (msg || '') + '</span></div>' +
        '<div class="rhythm-grid"></div>';
      const grid = arcadeBody.querySelector('.rhythm-grid');
      arcadeState.pads.forEach(function (p, i) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rhythm-pad' + (arcadeState.lit === i ? ' rhythm-pad-lit' : '');
        b.disabled = arcadeState.playing;
        b.innerHTML = '<span>' + p.icon + '</span><small>' + p.label + '</small>';
        b.addEventListener('click', function () {
          if (!arcadeState || arcadeState.kind !== 'rhythm' || arcadeState.playing || arcadeState.finished) return;
          if (ns.Audio && ns.Audio.playNote) ns.Audio.playNote(p.freq, 0.18);
          if (arcadeState.seq[arcadeState.userIdx] === i) {
            arcadeState.userIdx += 1;
            if (arcadeState.userIdx >= arcadeState.seq.length) {
              arcadeState.round = arcadeState.seq.length;
              if (arcadeState.round >= 8) {
                finishArcadeRhythm();
              } else {
                arcadeState.playing = true;
                setTimeout(nextRhythmRound, 380);
              }
            }
          } else {
            if (ns.Audio && ns.Audio.playMiss) ns.Audio.playMiss();
            finishArcadeRhythm();
          }
        });
        grid.appendChild(b);
      });
    }

    function finishArcadeRhythm() {
      if (!arcadeState || arcadeState.finished) return;
      arcadeState.finished = true;
      stopArcadeLoops();
      const done = arcadeState.round;
      const res = engine.completeArcadeRhythm ? engine.completeArcadeRhythm(done) : { prize: 0, newBest: false, best: done, firstToday: false };
      arcadeBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade">' + done + ' rondas</div>' +
        '<div><strong>' + (done >= 5 ? '🎵 ¡Estrella del Andén!' : '🎶 ¡Buen ritmo!') + '</strong></div>' +
        '<div class="modal-subtitle">' +
        (res.firstToday ? 'Premio hoy: +$' + res.prize + ' · +20% energía' : 'Ya cobraste el premio de hoy') +
        ' · Récord: ' + res.best + ' rondas</div>' +
        '<button id="btn-arc-done" type="button" class="pixel-btn pixel-btn-primary">Cerrar</button>' +
        '</div>';
      document.getElementById('btn-arc-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        closeArcadeModal();
      });
    }

    function renderArcadeMemory() {
      if (!arcadeState || arcadeState.kind !== 'memory') return;
      arcadeBody.innerHTML =
        '<div class="arcade-hud"><span>Pares: ' + arcadeState.pairs + ' / 6</span><span>Movimientos: ' + arcadeState.moves + '</span></div>' +
        '<div class="memory-grid"></div>';
      const grid = arcadeBody.querySelector('.memory-grid');
      arcadeState.deck.forEach(function (sym, i) {
        const isMatched = !!arcadeState.matched[i];
        const isOpen = arcadeState.open.indexOf(i) !== -1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'memory-card' + (isMatched ? ' memory-card-matched' : (isOpen ? ' memory-card-open' : ''));
        btn.textContent = (isMatched || isOpen) ? sym : '?';
        btn.disabled = isMatched;
        btn.addEventListener('click', function () {
          if (!arcadeState || arcadeState.finished || arcadeState.lock || isMatched || isOpen) return;
          ns.Audio.playClick();
          arcadeState.open.push(i);
          if (arcadeState.open.length === 2) {
            arcadeState.moves += 1;
            const a = arcadeState.open[0];
            const b = arcadeState.open[1];
            if (arcadeState.deck[a] === arcadeState.deck[b]) {
              arcadeState.matched[a] = true;
              arcadeState.matched[b] = true;
              arcadeState.pairs += 1;
              arcadeState.open = [];
              if (ns.Audio.playSwish) ns.Audio.playSwish();
              if (arcadeState.pairs >= 6) {
                finishArcadeMemory(true);
                return;
              }
            } else {
              arcadeState.lock = true;
              renderArcadeMemory();
              setTimeout(function () {
                if (!arcadeState || arcadeState.finished) return;
                arcadeState.open = [];
                arcadeState.lock = false;
                renderArcadeMemory();
              }, 520);
              return;
            }
          }
          renderArcadeMemory();
        });
        grid.appendChild(btn);
      });
    }

    function finishArcadeMemory(won) {
      if (!arcadeState || arcadeState.finished) return;
      arcadeState.finished = true;
      stopArcadeLoops();
      if (!won) {
        arcadeBody.innerHTML =
          '<div class="exam-result">' +
          '<div class="exam-grade fail">' + arcadeState.pairs + ' / 6</div>' +
          '<div><strong>⏰ ¡Se terminó el tiempo!</strong></div>' +
          '<div class="modal-subtitle">Encontraste ' + arcadeState.pairs + ' pares en ' + arcadeState.moves + ' movimientos. ¡Probá de nuevo!</div>' +
          '<button id="btn-arc-done" type="button" class="pixel-btn pixel-btn-primary">Cerrar</button>' +
          '</div>';
        document.getElementById('btn-arc-done').addEventListener('click', closeArcadeModal);
        return;
      }
      const res = engine.completeArcadeMemory ? engine.completeArcadeMemory(arcadeState.moves) : { prize: 0, newBest: false, best: arcadeState.moves, firstToday: false, tutorBonus: 0 };
      arcadeBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade">' + arcadeState.moves + ' mov.</div>' +
        '<div><strong>' + (arcadeState.moves <= 10 ? '🃏 ¡Memoria Fotográfica!' : '🎉 ¡Completaste el Memotest!') + '</strong></div>' +
        '<div class="modal-subtitle">' +
        (res.firstToday ? 'Premio hoy: +$' + res.prize + (res.tutorBonus ? ' · +' + res.tutorBonus + ' pts comprensión' : '') : 'Ya cobraste el premio de hoy') +
        ' · Récord: ' + res.best + ' mov.</div>' +
        '<button id="btn-arc-done" type="button" class="pixel-btn pixel-btn-primary">Cerrar</button>' +
        '</div>';
      document.getElementById('btn-arc-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        closeArcadeModal();
      });
    }

    function finishArcadeTrivia() {
      if (!arcadeState || arcadeState.finished) return;
      arcadeState.finished = true;
      stopArcadeLoops();
      const total = arcadeState.questions.length || 5;
      const res = engine.completeArcadeTrivia ? engine.completeArcadeTrivia(arcadeState.correct, total) : { prize: 0, newBest: false, best: arcadeState.correct, firstToday: false, tutorBonus: 0 };
      arcadeBody.innerHTML =
        '<div class="exam-result">' +
        '<div class="exam-grade">' + arcadeState.correct + ' / ' + total + '</div>' +
        '<div><strong>' + (arcadeState.correct >= 4 ? '🧠 ¡Cerebro UNLaM!' : '📚 ¡Buen intento!') + '</strong></div>' +
        '<div class="modal-subtitle">' +
        (res.firstToday ? 'Premio hoy: +$' + res.prize + (res.tutorBonus ? ' · +' + res.tutorBonus + ' pts comprensión' : '') : 'Ya cobraste el premio de hoy') +
        ' · Récord: ' + res.best + '/' + total + '</div>' +
        '<button id="btn-arc-done" type="button" class="pixel-btn pixel-btn-primary">Cerrar</button>' +
        '</div>';
      document.getElementById('btn-arc-done').addEventListener('click', function () {
        ns.Audio.playInteract();
        closeArcadeModal();
      });
    }

    function stopMinigameLoop() {
      if (mgRaf) {
        cancelAnimationFrame(mgRaf);
        mgRaf = null;
      }
    }

    function renderMinigameUI() {
      if (!mgState) return;
      mgScoreEl.textContent = 'Aciertos: ' + mgState.hits + ' / ' + mgState.shots.length + ' (de 5)';
      mgShotsRow.innerHTML = mgState.shots.map(function (ok) { return ok ? '🟢' : '🔴'; }).join(' ') +
        ' ' + Array(Math.max(0, 5 - mgState.shots.length)).fill('⚪').join(' ');
      mgTargetEl.style.left = mgState.targetMin + '%';
      mgTargetEl.style.width = (mgState.targetMax - mgState.targetMin) + '%';
    }

    function tickMinigame() {
      if (!mgState || mgState.finished) { stopMinigameLoop(); return; }
      const now = performance.now();
      const dt = Math.min(0.05, (now - mgState.lastTs) / 1000);
      mgState.lastTs = now;
      mgState.pos += mgState.dir * mgState.speed * dt;
      if (mgState.pos >= 100) { mgState.pos = 100; mgState.dir = -1; }
      if (mgState.pos <= 0) { mgState.pos = 0; mgState.dir = 1; }
      mgCursorEl.style.left = mgState.pos + '%';
      mgRaf = requestAnimationFrame(tickMinigame);
    }

    function shootMinigame() {
      if (!mgState || mgState.finished) return;
      const hit = mgState.pos >= mgState.targetMin && mgState.pos <= mgState.targetMax;
      mgState.shots.push(hit);
      if (hit) {
        mgState.hits += 1;
        if (ns.Audio.playSwish) ns.Audio.playSwish();
        mgFeedbackEl.classList.remove('err');
        mgFeedbackEl.textContent = mgState.kind === 'penalty' ? '⚽ ¡GOLAZO!' : '🏀 ¡TRIPLE / ADENTRO!';
      } else {
        if (ns.Audio.playMiss) ns.Audio.playMiss();
        mgFeedbackEl.classList.add('err');
        mgFeedbackEl.textContent = mgState.kind === 'penalty' ? '¡Afuera / atajado!' : '¡Al aro, salió!';
      }
      // Achicar ligeramente la zona dorada y acelerar
      const half = Math.max(6, 12 - mgState.shots.length * 1.1);
      const center = 30 + Math.random() * 40;
      mgState.targetMin = Math.round(center - half);
      mgState.targetMax = Math.round(center + half);
      mgState.speed += 14;
      renderMinigameUI();

      if (mgState.shots.length >= 5) {
        mgState.finished = true;
        stopMinigameLoop();
        btnMgShoot.disabled = true;
        const res = engine.completeMinigame ? engine.completeMinigame(mgState.kind, mgState.hits, 5) : { prize: 0, newBest: false, firstToday: false };
        mgFeedbackEl.classList.remove('err');
        mgFeedbackEl.textContent =
          '¡Terminaste! ' + mgState.hits + '/5' +
          (res.firstToday ? ' · Premio hoy: +$' + res.prize : ' · Récord: ' + (res.best || mgState.hits) + '/5') +
          (res.newBest ? ' 🏆 ¡NUEVO RÉCORD!' : '');
      }
    }

    function startMinigameModal(kind) {
      stopMinigameLoop();
      mgState = {
        kind: kind === 'penalty' ? 'penalty' : 'hoops',
        pos: 5,
        dir: 1,
        speed: 78,
        targetMin: 38,
        targetMax: 62,
        shots: [],
        hits: 0,
        finished: false,
        lastTs: performance.now()
      };
      mgTitle.textContent = mgState.kind === 'penalty' ? '⚽ Penales · Cancha Norte' : '🏀 Tiros Libres · Fangio';
      mgSubtitle.textContent = 'Frená la barra en la zona dorada (5 intentos)';
      mgFeedbackEl.classList.remove('err');
      mgFeedbackEl.textContent = '¡Apretá Espacio o el botón cuando pase por el dorado!';
      btnMgShoot.disabled = false;
      renderMinigameUI();
      minigameModal.classList.remove('hidden');
      updateLock();
      mgRaf = requestAnimationFrame(tickMinigame);
    }

    function closeMinigameModal() {
      stopMinigameLoop();
      mgState = null;
      minigameModal.classList.add('hidden');
      updateLock();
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
      const sExtra = engine.getStoryState ? engine.getStoryState() : null;
      if (sExtra) {
        const extraRow = document.createElement('div');
        extraRow.className = 'bag-item';
        extraRow.innerHTML = '<span>🏅 Pines dorados UNLaM</span><strong>' + (sExtra.pinsCount || 0) + ' / ' + (sExtra.pinsTotal || 12) + '</strong>';
        bagItems.appendChild(extraRow);
        if (st.bankBalance > 0) {
          const bkRow = document.createElement('div');
          bkRow.className = 'bag-item';
          bkRow.innerHTML = '<span>🏦 Plazo Fijo UNLaM (+8%/día)</span><strong>' + st.bankBalanceFormatted + '</strong>';
          bagItems.appendChild(bkRow);
        }
        if (sExtra.trucoWins > 0) {
          const trRow = document.createElement('div');
          trRow.className = 'bag-item';
          trRow.innerHTML = '<span>🃏 Victorias Truco</span><strong>' + sExtra.trucoWins + '</strong>';
          bagItems.appendChild(trRow);
        }
        if (sExtra.levelInfo) {
          const lvRow = document.createElement('div');
          lvRow.className = 'bag-item';
          lvRow.innerHTML = '<span>⭐ Nivel ' + sExtra.levelInfo.level + ' · ' + sExtra.levelInfo.title + '</span><strong>' + sExtra.levelInfo.xpInLevel + '/' + sExtra.levelInfo.xpNext + ' XP</strong>';
          bagItems.appendChild(lvRow);
        }
        if (sExtra.pet && sExtra.pet.adopted) {
          const petRow = document.createElement('div');
          petRow.className = 'bag-item';
          petRow.innerHTML = '<span>🐱 Mascota en tu depto</span><strong>' + sExtra.pet.name + '</strong>';
          bagItems.appendChild(petRow);
        }
        if (sExtra.rhythmBest > 0) {
          const rhRow = document.createElement('div');
          rhRow.className = 'bag-item';
          rhRow.innerHTML = '<span>🎵 Récord Ritmo Andén</span><strong>Ronda ' + sExtra.rhythmBest + '</strong>';
          bagItems.appendChild(rhRow);
        }
        if (sExtra.club) {
          const clRow = document.createElement('div');
          clRow.className = 'bag-item';
          clRow.innerHTML = '<span>' + sExtra.club.icon + ' ' + sExtra.club.name + '</span><strong>Activo</strong>';
          bagItems.appendChild(clRow);
        }
        if (sExtra.streak && sExtra.streak.count > 0) {
          const stRow = document.createElement('div');
          stRow.className = 'bag-item';
          stRow.innerHTML = '<span>🔥 Racha diaria de estudio</span><strong>' + sExtra.streak.count + ' día(s)</strong>';
          bagItems.appendChild(stRow);
        }
        if (sExtra.memoryBest > 0) {
          const mmRow = document.createElement('div');
          mmRow.className = 'bag-item';
          mmRow.innerHTML = '<span>🃏 Récord Memotest</span><strong>' + sExtra.memoryBest + ' mov.</strong>';
          bagItems.appendChild(mmRow);
        }
        if (engine.isFitToday && engine.isFitToday()) {
          const fitRow = document.createElement('div');
          fitRow.className = 'bag-item';
          fitRow.innerHTML = '<span>💪 Buff En Forma activo</span><strong>-35% gasto hoy</strong>';
          bagItems.appendChild(fitRow);
        }
        if (sExtra.hoopsBest > 0) {
          const hr = document.createElement('div');
          hr.className = 'bag-item';
          hr.innerHTML = '<span>🏀/⚽ Récord deporte</span><strong>' + sExtra.hoopsBest + ' / 5</strong>';
          bagItems.appendChild(hr);
        }
      }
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
      const wkTxt = state.weekday ? (state.weekday.short + ' · ') : '';
      hudClockDay.textContent = wkTxt + 'Día ' + state.day + (state.isWeekend ? ' 🎉' : '') + ' · ' + state.phase.label + weatherTxt;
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
    document.getElementById('hud-quest').addEventListener('click', function () { ns.Audio.playClick(); toggleJournal(); });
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
    document.getElementById('btn-save').addEventListener('click', function () { ns.Audio.playInteract(); engine.saveGame(false); });
    if (tabChapters) {
      tabChapters.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'chapters'; renderJournal(engine.getStoryState()); });
    }
    tabQuests.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'quests'; renderJournal(engine.getStoryState()); });
    tabBonds.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'bonds'; renderJournal(engine.getStoryState()); });
    if (tabAchievements) {
      tabAchievements.addEventListener('click', function () { ns.Audio.playClick(); journalTab = 'achievements'; renderJournal(engine.getStoryState()); });
    }
    if (btnGoRestart) {
      btnGoRestart.addEventListener('click', function () {
        ns.Audio.playInteract();
        if (gameoverModal) gameoverModal.classList.add('hidden');
        if (engine.resetNewGame) engine.resetNewGame(charCfg);
        updateClockUI(engine.getClockState());
        updateNeedsUI(engine.getNeedsState());
        updateAcademicsUI(engine.getAcademicsState());
        updateStoryUI(engine.getStoryState());
        updateKovacUI(engine.getKovacState ? engine.getKovacState() : null);
        updateLock();
        showBanner('🔄 Nueva partida iniciada', '¡Suerte en este nuevo intento del Ingreso!');
      });
    }
    document.getElementById('hud-course').addEventListener('click', function () { ns.Audio.playClick(); toggleAcademics(); });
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
    if (btnMusic) {
      btnMusic.addEventListener('click', function () {
        const on = ns.Audio.toggleMusic ? ns.Audio.toggleMusic() : false;
        btnMusic.classList.toggle('music-on', on);
      });
    }
    if (btnMgShoot) btnMgShoot.addEventListener('click', shootMinigame);
    if (btnMgClose) btnMgClose.addEventListener('click', closeMinigameModal);
    if (btnArcadeClose) btnArcadeClose.addEventListener('click', closeArcadeModal);
    if (btnVicContinue) {
      btnVicContinue.addEventListener('click', function () {
        ns.Audio.playInteract();
        if (victoryModal) victoryModal.classList.add('hidden');
        updateLock();
        showBanner('🎓 ¡Modo libre activo!', 'Podés completar capítulos, pines, logros y relaciones.');
      });
    }
    if (btnVicRestart) {
      btnVicRestart.addEventListener('click', function () {
        ns.Audio.playInteract();
        if (victoryModal) victoryModal.classList.add('hidden');
        if (engine.resetNewGame) engine.resetNewGame(charCfg);
        updateClockUI(engine.getClockState());
        updateNeedsUI(engine.getNeedsState());
        updateAcademicsUI(engine.getAcademicsState());
        updateStoryUI(engine.getStoryState());
        updateKovacUI(engine.getKovacState ? engine.getKovacState() : null);
        updateLock();
        showBanner('🔄 Nueva partida iniciada', '¡Arrancás de nuevo en tu departamento!');
      });
    }
    document.getElementById('btn-help').addEventListener('click', function () {
      ns.Audio.playClick();
      helpModal.classList.remove('hidden');
      updateLock();
    });
    document.getElementById('btn-help-close').addEventListener('click', function () {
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
      const nonCampus = new Set(['departamento', 'plaza_san_justo', 'bar_san_justo', 'arcade_san_justo', 'shopping_san_justo', 'estacion_san_justo', 'parque_san_justo', 'casa_amigo']);
      if (!nonCampus.has(selectedEntry.sceneId) && st && !st.isCampusOpen) {
        closeMap();
        openDialogue('UNLaM cerrada', 'La facultad está cerrada hasta las 05:00. Podés dormir en tu departamento o ir a algún lugar de San Justo.');
        return;
      }
      closeMap();
      engine.fastTravel(selectedEntry);
    });

    // Controles táctiles en dispositivos táctiles o pantallas angostas
    const touchControlsEl = document.getElementById('touch-controls');
    const isMobileViewport = ('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 760;
    if (isMobileViewport && touchControlsEl) {
      touchControlsEl.classList.remove('hidden');
      touchControlsEl.classList.add('controls-hidden');
      document.querySelectorAll('.dpad-btn').forEach(function (btn) {
        const dir = btn.getAttribute('data-dir');
        const set = function (v, ev) { if (ev) ev.preventDefault(); engine.setTouchDir(dir, v); };
        btn.addEventListener('pointerdown', function (e) { set(true, e); });
        btn.addEventListener('pointerup', function (e) { set(false, e); });
        btn.addEventListener('pointercancel', function (e) { set(false, e); });
        btn.addEventListener('pointerleave', function (e) { set(false, e); });
      });
      const runBtn = document.getElementById('touch-run');
      if (runBtn) {
        runBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); engine.setTouchDir('run', true); });
        runBtn.addEventListener('pointerup', function () { engine.setTouchDir('run', false); });
        runBtn.addEventListener('pointercancel', function () { engine.setTouchDir('run', false); });
        runBtn.addEventListener('pointerleave', function () { engine.setTouchDir('run', false); });
      }
      document.getElementById('touch-interact').addEventListener('click', function () {
        if (dialogueOpen) closeDialogue();
        else engine.triggerInteract();
      });
    }
    interactHint.addEventListener('click', function () {
      if (started && !dialogueOpen) {
        engine.triggerInteract();
      }
    });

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
      onStartMinigame: startMinigameModal,
      onStartArcade: startArcadeModal,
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
      onGameOver: showGameOverModal,
      onHintChange: function (text) {
        if (text && !dialogueOpen && started) {
          interactHintText.textContent = text;
          interactHint.classList.remove('hidden');
        } else {
          interactHint.classList.add('hidden');
        }
      },
      handleGlobalKey: function (e) {
        if (gameoverModal && !gameoverModal.classList.contains('hidden')) {
          return true;
        }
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
          if (!minigameModal.classList.contains('hidden')) { closeMinigameModal(); return true; }
          if (arcadeModal && !arcadeModal.classList.contains('hidden')) { closeArcadeModal(); return true; }
          if (victoryModal && !victoryModal.classList.contains('hidden')) { victoryModal.classList.add('hidden'); updateLock(); return true; }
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
        if (!minigameModal.classList.contains('hidden')) {
          if (!e.repeat && (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter')) {
            e.preventDefault();
            shootMinigame();
          }
          return true;
        }
        if (!examModal.classList.contains('hidden') || !classModal.classList.contains('hidden')) return true;

        if (e.code === 'KeyF' && started && creatorModal.classList.contains('hidden') && !dialogueOpen && mapModal.classList.contains('hidden')) {
          e.preventDefault();
          if (engine.takeCampusPhoto) engine.takeCampusPhoto();
          return true;
        }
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
