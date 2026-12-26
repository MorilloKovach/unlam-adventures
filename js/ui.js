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
    const soundIcon = document.getElementById('sound-icon');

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
                       dialogueOpen;
      engine.setInputLocked(anyModal);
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
      startBtn.textContent = started ? 'Guardar cambios' : '¡Entrar a la UNLaM!';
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

    function openDialogue(speaker, text) {
      dialogueOpen = true;
      dialogueSpeaker.textContent = speaker;
      dialogueText.textContent = text;
      dialogueBox.classList.remove('hidden');
      interactHint.classList.add('hidden');
      updateLock();
    }

    function closeDialogue() {
      if (!dialogueOpen) return;
      dialogueOpen = false;
      dialogueBox.classList.add('hidden');
      updateLock();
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
    startBtn.addEventListener('click', function () {
      ns.Audio.playInteract();
      applyCharacterToGame();
      const firstTime = !started;
      closeCreator();
      if (firstTime) {
        const cur = engine.getCurrentScene();
        showBanner('¡Bienvenido/a a ' + cur.name + '!', 'Entrada Principal · Av. Florencio Varela');
      }
    });
    creatorCloseX.addEventListener('click', function () {
      ns.Audio.playClick();
      closeCreator();
    });

    // --- LISTENERS HUD Y MODALES ---
    document.getElementById('hud-avatar-btn').addEventListener('click', function () { ns.Audio.playClick(); openCreator(); });
    document.getElementById('btn-char').addEventListener('click', function () { ns.Audio.playClick(); openCreator(); });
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
          if (!mapModal.classList.contains('hidden')) { closeMap(); return true; }
          if (!helpModal.classList.contains('hidden')) { helpModal.classList.add('hidden'); updateLock(); return true; }
          if (started && !creatorModal.classList.contains('hidden')) { closeCreator(); return true; }
          return false;
        }
        if (typing) return false;

        if (e.code === 'KeyM' && started && creatorModal.classList.contains('hidden')) {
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
