window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const TILE = ns.TILE;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  function createEngine(canvas, callbacks) {
    const ctx = canvas.getContext('2d');
    const cb = callbacks || {};

    let currentScene = ns.World.getScene('departamento') || ns.World.getCampusMap();
    const clock = ns.Time ? ns.Time.createClock() : null;
    const needs = ns.Needs ? ns.Needs.createNeeds() : null;
    const academics = ns.Academics ? ns.Academics.createAcademics() : null;
    const story = ns.Story ? ns.Story.createStory() : null;
    const kovac = ns.KovacApp ? ns.KovacApp.createKovacApp() : null;
    let currentRoomSpec = null;
    let dailyEventTimer = null;
    let liucaSeq = null; // { phase: 'six_seven'|'notice'|'approach'|'dialogue', timer, liuca, girl, roomTitle }
    if (story && ns.World && ns.World.pickRandomLiucaRoomId) {
      story.initLiucaRoom(ns.World.pickRandomLiucaRoomId(), false);
    }
    let warnedCurfewDay = -1;
    let warnedLow = { hunger: false, energy: false, bladder: false };
    let guardSeq = null;   // { npc, phase: 'approach'|'dialogue' }
    let passOutSeq = null; // { phase: 'collapse'|'surround'|'dialogue', timer, rescuers: [] }
    let commuteSeq = null; // { dir: 'to_unlam'|'to_home', elapsed, duration, startMin, totalMin, targetScene, targetX, targetY, targetDir }
    let rushNPCs = [];     // Alumnos llenando la entrada entre 07:00 y 08:00
    let rushSpawnTimer = 0;
    let clockEmitTimer = 0;
    let lastPetDogDay = -1;
    let noticeIdx = 0;
    const raindrops = [];
    for (let r = 0; r < 72; r++) {
      raindrops.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        len: 10 + Math.random() * 10,
        speed: 360 + Math.random() * 180
      });
    }
    let player = {
      x: currentScene.defaultSpawn.x * TILE,
      y: currentScene.defaultSpawn.y * TILE,
      dir: currentScene.defaultSpawn.dir,
      frame: 0,
      walkTimer: 0,
      moving: false
    };
    let playerConfig = ns.Character.defaultCharacter('male');
    let playerSheet = ns.Character.buildCharacterSheet(playerConfig);

    // Pila de retorno al entrar a aulas/labs dinámicos
    const returnStack = [];

    // Control de portales para evitar ping-pong
    let ignorePortalTile = null;
    let portalCooldown = 0;

    // Transición fade
    let transition = null; // { phase: 'out'|'in', alpha: 0..1, target: fn }

    // Cámara
    let camX = 0;
    let camY = 0;

    // Input
    const keys = {};
    const touchInput = { up: false, down: false, left: false, right: false, run: false };
    let inputLocked = true;
    let running = false;
    let lastTime = 0;
    let activeInteract = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }

    function setPlayerConfig(cfg) {
      playerConfig = Object.assign({}, cfg);
      playerSheet = ns.Character.buildCharacterSheet(playerConfig);
    }

    function ensureNPCSheets(scene) {
      if (!scene.npcs) return;
      scene.npcs.forEach(function (npc) {
        if (!npc.sheet) {
          npc.sheet = ns.Character.buildCharacterSheet(npc.config);
        }
      });
    }

    function getCurrentTilePos() {
      return {
        tx: Math.floor((player.x + TILE / 2) / TILE),
        ty: Math.floor((player.y + TILE * 0.7) / TILE)
      };
    }

    function loadScene(sceneId, opts) {
      const o = opts || {};
      const next = ns.World.getScene(sceneId, o.roomSpec);
      if (!next) return;
      ensureNPCSheets(next);
      currentScene = next;
      currentRoomSpec = (sceneId === 'dynamic_room' && o.roomSpec) ? Object.assign({}, o.roomSpec) : null;

      let sx = o.x !== undefined ? o.x : next.defaultSpawn.x;
      let sy = o.y !== undefined ? o.y : next.defaultSpawn.y;
      let sdir = o.dir !== undefined ? o.dir : next.defaultSpawn.dir;

      player.x = sx * TILE;
      player.y = sy * TILE;
      player.dir = sdir;
      player.frame = 0;
      ignorePortalTile = { tx: sx, ty: sy };
      portalCooldown = 0.25;
      if (next.id !== 'campus_exterior') {
        rushNPCs = [];
      }

      snapCamera();
      if (cb.onSceneChange) {
        cb.onSceneChange(currentScene, getCampusPosition());
      }
      if (clock && cb.onClockUpdate) {
        cb.onClockUpdate(clock.getState());
      }
      if (needs && cb.onNeedsUpdate) {
        cb.onNeedsUpdate(needs.getState());
      }
      if (academics && cb.onAcademicsUpdate) {
        cb.onAcademicsUpdate(academics.getState());
      }
      if (story && cb.onStoryUpdate) {
        cb.onStoryUpdate(getStorySnapshot());
      }
      if (kovac && cb.onKovacUpdate) {
        cb.onKovacUpdate(getKovacSnapshot());
      }
      if (next.id === 'biblioteca' && story) {
        const buchuNpc = next.npcs.find(function (n) { return n.interactionKind === 'buchu_arc'; });
        if (buchuNpc) {
          buchuNpc.proximityText = story.getBuchuState().gotTenSeen
            ? '¡Saqué 10 en PEB!'
            : 'Maldicion viejo, no puedo hallar el area bajo esta malnacida curva';
        }
      }
      if (sceneId === 'dynamic_room' && o.roomSpec && o.roomSpec.liucaMode) {
        const liucaNpc = next.npcs.find(function (n) { return n.name === 'Liuca'; });
        const girlNpc = next.npcs.find(function (n) { return n.name === 'Chica'; });
        if (liucaNpc && girlNpc) {
          liucaNpc.proximityText = 'six seveeeen';
          liucaNpc.proximityRadius = 14;
          player.moving = false;
          player.frame = 0;
          liucaSeq = {
            phase: 'six_seven',
            timer: 1.5,
            liuca: liucaNpc,
            girl: girlNpc,
            roomTitle: next.name
          };
        }
      }
      if (next.id === 'plaza_san_justo' && story) {
        story.recordAction('visited_plaza', 1);
        grantAchievement('plaza_visit');
        syncQuestsAndNotify();
      }
      if ((next.id === 'campus_exterior' || next.id === 'plaza_san_justo') && clock && story && !story.isDailyEventDone(clock.getDay())) {
        if (dailyEventTimer) clearTimeout(dailyEventTimer);
        dailyEventTimer = setTimeout(function () {
          dailyEventTimer = null;
          if (!inputLocked && !transition && !commuteSeq && !passOutSeq && !guardSeq) {
            triggerDailyEvent();
          }
        }, 650);
      }
    }

    function transitionTo(sceneId, opts) {
      if (transition) return;
      ns.Audio.playDoor();
      transition = {
        phase: 'out',
        alpha: 0,
        apply: function () {
          loadScene(sceneId, opts);
        }
      };
    }

    function fastTravel(entry) {
      if (entry.openRoom) {
        if (story && story.isRoomLocked(entry.openRoom.id)) {
          ns.Audio.playClick();
          if (cb.onInteract) {
            cb.onInteract('🚪 Salón bloqueado', 'Este salón quedó cerrado con llave para siempre después de que Liuca te sacó.');
          }
          return;
        }
        returnStack.length = 0;
        returnStack.push({
          sceneId: entry.sceneId,
          x: entry.x,
          y: entry.y,
          dir: entry.dir !== undefined ? entry.dir : DIR.DOWN
        });
        const spec = (story && !story.getLiucaState().triggered && story.getLiucaState().roomId === entry.openRoom.id)
          ? Object.assign({}, entry.openRoom, { liucaMode: true })
          : entry.openRoom;
        transitionTo('dynamic_room', { roomSpec: spec });
        return;
      }
      returnStack.length = 0;
      transitionTo(entry.sceneId, {
        x: entry.x,
        y: entry.y,
        dir: entry.dir !== undefined ? entry.dir : DIR.UP
      });
    }

    function getCampusPosition() {
      if (currentScene.isOutdoor) {
        const tp = getCurrentTilePos();
        return { x: tp.tx, y: tp.ty };
      }
      return currentScene.campusZone || { x: 24, y: 108 };
    }

    function snapCamera() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mw = currentScene.width * TILE;
      const mh = currentScene.height * TILE;
      if (mw <= vw) {
        camX = (mw - vw) / 2;
      } else {
        camX = Math.max(0, Math.min(mw - vw, player.x + TILE / 2 - vw / 2));
      }
      if (mh <= vh) {
        camY = (mh - vh) / 2;
      } else {
        camY = Math.max(0, Math.min(mh - vh, player.y + TILE / 2 - vh / 2));
      }
    }

    function getFootBox(px, py, pad) {
      const p = pad || 0;
      return {
        l: px + 6 - p,
        r: px + TILE - 7 + p,
        t: py + 14 - p,
        b: py + TILE - 2 + p
      };
    }

    function rectsOverlap(a, b) {
      return a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
    }

    function canStandAt(px, py) {
      // Hitbox compacta en los pies del personaje para caminar suave por puertas de 1 tile
      const nextBox = getFootBox(px, py, 0);
      const corners = [
        [nextBox.l, nextBox.t],
        [nextBox.r, nextBox.t],
        [nextBox.l, nextBox.b],
        [nextBox.r, nextBox.b]
      ];
      for (let i = 0; i < corners.length; i++) {
        const tx = Math.floor(corners[i][0] / TILE);
        const ty = Math.floor(corners[i][1] / TILE);
        if (!H.isTileWalkable(currentScene, tx, ty)) return false;
      }

      // Colisión AABB en píxeles con NPCs + regla anti-deadlock:
      // si el jugador ya estaba solapado con ese NPC, permitirle salir libremente.
      const curBox = getFootBox(player.x, player.y, 0);
      for (let n = 0; n < currentScene.npcs.length; n++) {
        const npc = currentScene.npcs[n];
        const nx = npc.px !== undefined ? npc.px : npc.x * TILE;
        const ny = npc.py !== undefined ? npc.py : npc.y * TILE;
        const npcBox = getFootBox(nx, ny, 0);
        if (rectsOverlap(curBox, npcBox)) continue;
        if (rectsOverlap(nextBox, npcBox)) return false;
      }
      return true;
    }

    function checkPortal() {
      if (portalCooldown > 0 || transition) return;
      const tp = getCurrentTilePos();
      if (ignorePortalTile && tp.tx === ignorePortalTile.tx && tp.ty === ignorePortalTile.ty) {
        return;
      }
      ignorePortalTile = null;
      const portal = H.getPortalAt(currentScene, tp.tx, tp.ty);
      if (!portal) return;

      if (portal.useBusTo) {
        startBusCommute(portal.useBusTo);
        return;
      }

      if (portal.useBus) {
        startBusCommute('to_home');
        return;
      }

      if (portal.isApartmentExit) {
        if (cb.onApartmentDoor && clock) {
          cb.onApartmentDoor(clock.getState());
        } else {
          transitionTo('campus_exterior', { x: 24, y: 108, dir: DIR.UP });
        }
        return;
      }

      if (portal.useReturn) {
        const prev = returnStack.pop();
        if (prev) {
          transitionTo(prev.sceneId, { x: prev.x, y: prev.y, dir: prev.dir });
        } else {
          transitionTo('campus_exterior', { x: 24, y: 108, dir: DIR.UP });
        }
        return;
      }

      if (portal.targetScene === 'dynamic_room') {
        const room = portal.targetRoom;
        if (story && room && story.isRoomLocked(room.id)) {
          ns.Audio.playClick();
          ignorePortalTile = { tx: tp.tx, ty: tp.ty };
          if (cb.onInteract) {
            cb.onInteract('🚪 Salón bloqueado', 'Este salón quedó cerrado con llave para siempre después de que Liuca te sacó.');
          }
          return;
        }
        returnStack.push({
          sceneId: currentScene.id,
          x: portal.returnX !== undefined ? portal.returnX : tp.tx,
          y: portal.returnY !== undefined ? portal.returnY : tp.ty,
          dir: portal.returnDir !== undefined ? portal.returnDir : DIR.DOWN
        });
        const spec = (story && room && !story.getLiucaState().triggered && story.getLiucaState().roomId === room.id)
          ? Object.assign({}, room, { liucaMode: true })
          : room;
        transitionTo('dynamic_room', { roomSpec: spec });
        return;
      }

      transitionTo(portal.targetScene, {
        x: portal.targetX,
        y: portal.targetY,
        dir: portal.targetDir
      });
    }

    function findInteractable() {
      const tp = getCurrentTilePos();
      const offsets = {
        [DIR.DOWN]: [0, 1],
        [DIR.UP]: [0, -1],
        [DIR.LEFT]: [-1, 0],
        [DIR.RIGHT]: [1, 0]
      };
      const fwd = offsets[player.dir] || [0, 1];
      const targets = [
        [tp.tx + fwd[0], tp.ty + fwd[1]],
        [tp.tx, tp.ty],
        [tp.tx + 1, tp.ty],
        [tp.tx - 1, tp.ty],
        [tp.tx, tp.ty + 1],
        [tp.tx, tp.ty - 1]
      ];

      // Priorizar NPCs cercanos en píxeles (primero frente al jugador, luego radio cómodo)
      const pCx = player.x + TILE / 2;
      const pCy = player.y + TILE * 0.65;
      const fwdCx = pCx + fwd[0] * TILE * 0.85;
      const fwdCy = pCy + fwd[1] * TILE * 0.85;
      let bestNpc = null;
      let bestScore = Infinity;
      const allNPCs = currentScene.isOutdoor && rushNPCs.length ? currentScene.npcs.concat(rushNPCs) : currentScene.npcs;
      for (let n = 0; n < allNPCs.length; n++) {
        const npc = allNPCs[n];
        const nCx = (npc.px !== undefined ? npc.px : npc.x * TILE) + TILE / 2;
        const nCy = (npc.py !== undefined ? npc.py : npc.y * TILE) + TILE * 0.65;
        const distPlayer = Math.hypot(nCx - pCx, nCy - pCy);
        if (distPlayer > TILE * 1.35) continue;
        const distFwd = Math.hypot(nCx - fwdCx, nCy - fwdCy);
        const score = distFwd < TILE * 0.85 ? distFwd : distPlayer + TILE;
        if (score < bestScore) {
          bestScore = score;
          bestNpc = npc;
        }
      }
      const inAssignedRoom = academics && academics.isAssignedRoom(currentScene.id);
      const curSubj = academics ? academics.getCurrentSubject() : null;
      const acState = academics ? academics.getState() : null;
      const assignedHint = (inAssignedRoom && curSubj && acState)
        ? (acState.stage === 'exam_scheduled'
            ? 'Rendir examen de ' + curSubj.name
            : 'Cursar ' + curSubj.name + ' (' + acState.classesAttended + '/' + acState.requiredClasses + ')')
        : null;

      if (bestNpc) {
        const isProfHere = inAssignedRoom && bestNpc.role === 'professor';
        return {
          speaker: bestNpc.name,
          text: bestNpc.dialog,
          hint: isProfHere ? assignedHint :
                bestNpc.interactionKind === 'fabri_injustice' ? 'Charlar con Fabri (Injustice 2)' :
                bestNpc.interactionKind === 'pet_dog' ? 'Acariciar a Firulais' :
                bestNpc.interactionKind === 'buchu_arc' ? 'Hablar con Buchu' :
                bestNpc.interactionKind === 'tutor_gabo' ? 'Repasar ejercicios · Gabo' :
                bestNpc.interactionKind === 'santi_music' ? 'Escuchar guitarra · Santi' :
                bestNpc.interactionKind === 'rolo_chess' ? 'Ajedrez · Rolo' :
                bestNpc.storyId ? 'Historia · ' + bestNpc.name :
                bestNpc.action === 'shop' ? 'Comprar · ' + bestNpc.name :
                bestNpc.action === 'study' ? 'Estudiar en Biblioteca' :
                'Hablar con ' + bestNpc.name,
          npc: bestNpc,
          action: isProfHere ? 'attend_class' : (bestNpc.action || null),
          shop: bestNpc.shop || null
        };
      }

      for (let i = 0; i < targets.length; i++) {
        const tx = targets[i][0];
        const ty = targets[i][1];
        // Sign invisible sobre tile
        for (let s = 0; s < currentScene.signs.length; s++) {
          const sign = currentScene.signs[s];
          if (sign.x === tx && sign.y === ty) {
            return { speaker: sign.title, text: sign.text, hint: 'Leer ' + sign.title };
          }
        }
        // Prop interactivo
        for (let p = 0; p < currentScene.props.length; p++) {
          const prop = currentScene.props[p];
          if (prop.x === tx && prop.y === ty && prop.interact) {
            const isClassBoard = inAssignedRoom && (
              prop.kind === ns.PROP.CHALKBOARD_L ||
              prop.kind === ns.PROP.CHALKBOARD_R ||
              prop.kind === ns.PROP.TEACHER_DESK ||
              prop.kind === ns.PROP.STUDENT_DESK
            );
            return {
              speaker: prop.interact.title,
              text: prop.interact.text,
              hint: isClassBoard ? (prop.kind === ns.PROP.STUDENT_DESK ? '🪑 Sentarse · ' + assignedHint : assignedHint) :
                    prop.interact.action === 'study' ? 'Estudiar en Biblioteca' :
                    prop.interact.action === 'shop' ? 'Comprar · ' + prop.interact.title :
                    prop.interact.action === 'toilet' ? 'Usar baño' :
                    prop.interact.action === 'eat_home' ? 'Comer en casa' :
                    prop.interact.action === 'water_dispenser' ? 'Recargar termo' :
                    prop.interact.action === 'notice_board' ? 'Leer cartelera' :
                    prop.interact.action === 'sit_desk' ? 'Sentarse a tomar apuntes' :
                    'Ver ' + prop.interact.title,
              action: isClassBoard ? 'attend_class' : (prop.interact.action || null),
              shop: prop.interact.shop || null
            };
          }
        }
      }
      return null;
    }

    function syncAcademicsAndNotify() {
      if (!academics || !clock) return;
      const events = academics.syncSchedule(clock.getDay(), clock.getMinutes());
      if (events && events.length > 0) {
        if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        const last = events[events.length - 1];
        if (last.disqualified) {
          if (cb.onBanner) {
            cb.onBanner('⛔ Inhabilitado · ' + last.subject.name, 'Superaste las 4 faltas (' + last.absences + '/4). Abrí tu Libreta [L] para recursar.');
          }
        } else if (cb.onBanner) {
          cb.onBanner('⚠ Falta registrada · ' + last.subject.name, 'Faltas: ' + last.absences + '/' + last.maxAbsences + ' · Próxima clase: Día ' + academics.getState().nextClassDay + ' (08:00–12:00)');
        }
      }
    }

    function getStoryContext() {
      return {
        academics: academics ? academics.getState() : null,
        needs: needs ? needs.getState() : null
      };
    }

    function getStorySnapshot() {
      return story ? story.getState(getStoryContext()) : null;
    }

    function getKovacSnapshot() {
      return kovac ? kovac.getState(clock ? clock.getDay() : 1) : null;
    }

    function unlockKovacContact(contactId) {
      if (!kovac || !contactId) return;
      const added = kovac.unlockContact(contactId, clock ? clock.getDay() : 1);
      if (added) {
        const kSt = getKovacSnapshot();
        if (story && kSt) {
          story.recordAction('kovac_contacts', kSt.unlockedCount);
          if (kSt.unlockedCount >= 5) grantAchievement('kovacapp_5');
          syncQuestsAndNotify();
        }
        if (cb.onBanner) {
          cb.onBanner('📱 Nuevo contacto en KovacApp', added.icon + ' ' + added.name + ' (' + added.handle + ') · Abrí [P]');
        }
        if (cb.onKovacUpdate) cb.onKovacUpdate(kSt);
      }
    }

    function applyEffectBundle(eff) {
      if (!eff) return;
      if (needs && (eff.money || eff.hunger || eff.energy || eff.bladder)) {
        needs.adjustStats(eff);
        warnedLow.hunger = needs.getState().lowHunger;
        warnedLow.energy = needs.getState().lowEnergy;
        warnedLow.bladder = needs.getState().lowBladder;
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
      }
      if (clock && eff.minutes) {
        clock.addMinutes(eff.minutes);
        syncAcademicsAndNotify();
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
      }
      if (academics && eff.libraryBoostSubject && eff.libraryBoostHours) {
        academics.studyInLibrary(eff.libraryBoostSubject, false, eff.libraryBoostHours);
        if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
      }
      if (academics && eff.tutorPts) {
        const cs = academics.getCurrentSubject();
        if (cs) {
          academics.addTutorBoost(cs.id, eff.tutorPts);
          if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        }
      }
    }

    function triggerDailyEvent() {
      if (!story || !clock || !cb.onChoiceDialogue) return false;
      const d = clock.getDay();
      const info = story.getDailyEvent(d);
      if (!info || info.done) return false;
      const ev = info.event;
      ns.Audio.playInteract();
      cb.onChoiceDialogue({
        speaker: ev.icon + ' Evento del Día ' + d + ' · ' + ev.title,
        text: ev.text,
        choices: ev.choices.map(function (ch, idx) {
          return { idx, label: ch.label, locked: false };
        })
      }, function (choiceIdx) {
        const res = story.resolveDailyEvent(d, choiceIdx);
        if (!res) return;
        applyEffectBundle(res.effects);
        if (res.dailyEventsCount >= 3) grantAchievement('daily_survivor');
        syncQuestsAndNotify();
        saveGame(true);
        if (cb.onInteract) {
          cb.onInteract(res.title, res.reply);
        }
      });
      return true;
    }

    function grantAchievement(id) {
      if (!story || !story.unlockAchievement) return;
      const ach = story.unlockAchievement(id);
      if (!ach) return;
      if (ns.Audio && ns.Audio.playAchievement) ns.Audio.playAchievement();
      if (cb.onBanner) {
        cb.onBanner('🏆 ¡Logro: ' + ach.icon + ' ' + ach.title + '!', ach.desc);
      }
      if (cb.onStoryUpdate) cb.onStoryUpdate(getStorySnapshot());
      saveGame(true);
    }

    function syncQuestsAndNotify() {
      if (!story) return;
      const res = story.evaluateQuests(getStoryContext());
      if (res && res.newlyCompleted && res.newlyCompleted.length > 0) {
        if (needs && res.totalReward > 0) {
          needs.addMoney(res.totalReward);
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        const first = res.newlyCompleted[0];
        if (cb.onBanner) {
          cb.onBanner('✅ Misión cumplida: ' + first.title, 'Recompensa: +$' + first.reward + (res.newlyCompleted.length > 1 ? ' (+' + (res.newlyCompleted.length - 1) + ' más)' : ''));
        }
        saveGame(true);
      }
      if (cb.onStoryUpdate) cb.onStoryUpdate(getStorySnapshot());
    }

    function exportSaveData() {
      const tp = getCurrentTilePos();
      return {
        version: 1,
        savedAt: Date.now(),
        character: Object.assign({}, playerConfig),
        scene: {
          sceneId: currentRoomSpec ? 'dynamic_room' : currentScene.id,
          sceneName: currentScene.name,
          roomSpec: currentRoomSpec ? Object.assign({}, currentRoomSpec) : null,
          x: tp.tx,
          y: tp.ty,
          dir: player.dir,
          returnStack: returnStack.slice()
        },
        clock: clock ? clock.serialize() : null,
        needs: needs ? needs.serialize() : null,
        academics: academics ? academics.serialize() : null,
        story: story ? story.serialize() : null,
        kovac: kovac ? kovac.serialize() : null
      };
    }

    function saveGame(silent) {
      if (!ns.Save) return false;
      const ok = ns.Save.save(exportSaveData());
      if (ok && !silent && cb.onBanner) {
        cb.onBanner('💾 Partida guardada', 'Día ' + (clock ? clock.getDay() : 1) + ' · ' + (clock ? clock.getState().formatted : ''));
      }
      return ok;
    }

    function importSaveData(data) {
      if (!data || typeof data !== 'object') return false;
      if (data.character) {
        setPlayerConfig(data.character);
      }
      if (clock && data.clock) clock.restore(data.clock);
      if (needs && data.needs) needs.restore(data.needs);
      if (academics && data.academics) academics.restore(data.academics);
      if (story && data.story) story.restore(data.story);
      if (kovac && data.kovac) kovac.restore(data.kovac);
      warnedCurfewDay = -1;
      warnedLow = { hunger: false, energy: false, bladder: false };
      guardSeq = null;
      passOutSeq = null;
      commuteSeq = null;
      liucaSeq = null;
      returnStack.length = 0;
      if (data.scene && Array.isArray(data.scene.returnStack)) {
        data.scene.returnStack.forEach(function (r) { returnStack.push(r); });
      }
      const sc = data.scene || {};
      loadScene(sc.sceneId || 'departamento', {
        roomSpec: sc.roomSpec || null,
        x: sc.x,
        y: sc.y,
        dir: sc.dir
      });
      if (cb.onStoryUpdate) cb.onStoryUpdate(getStorySnapshot());
      return true;
    }

    function resetNewGame(cfg) {
      if (ns.Save) ns.Save.clear();
      if (cfg) setPlayerConfig(cfg);
      if (clock) clock.restore({ day: 1, minutes: ns.Time.WAKE_MINUTES, speedMult: 1 });
      if (needs) needs.restore({ hunger: 100, energy: 100, bladder: 100, money: 12000, inventory: [] });
      if (academics) {
        academics.restore({
          subjectIdx: 0,
          classesAttended: 0,
          stage: 'classes',
          nextClassDay: 1,
          lastAttendedDay: null,
          absences: 0,
          examDay: null,
          librarySessions: { matematica: 0, geometria: 0, seminario: 0 },
          grades: {}
        });
      }
      if (story) {
        const fresh = ns.Story.createStory().serialize();
        story.restore(fresh);
        if (ns.World && ns.World.pickRandomLiucaRoomId) {
          story.initLiucaRoom(ns.World.pickRandomLiucaRoomId(), true);
        }
      }
      if (kovac) {
        const freshK = ns.KovacApp.createKovacApp().serialize();
        kovac.restore(freshK);
      }
      warnedCurfewDay = -1;
      warnedLow = { hunger: false, energy: false, bladder: false };
      guardSeq = null;
      passOutSeq = null;
      commuteSeq = null;
      liucaSeq = null;
      returnStack.length = 0;
      loadScene('departamento', { x: 7, y: 8, dir: DIR.UP });
      if (cb.onStoryUpdate) cb.onStoryUpdate(getStorySnapshot());
    }

    function handleAttendOrExam() {
      if (!academics || !clock) return;
      syncAcademicsAndNotify();
      const acState = academics.getState();
      const day = clock.getDay();
      const min = clock.getMinutes();

      if (acState.stage === 'disqualified') {
        if (cb.onInteract) {
          cb.onInteract(
            '⛔ Inhabilitado para rendir',
            'Faltaste más de 4 veces a ' + acState.currentSubject.name + ' (' + acState.absences + '/' + acState.maxAbsences + '). Abrí tu Libreta [L] para recursar la materia.'
          );
        }
        return;
      }

      if (acState.stage === 'classes') {
        const access = academics.getClassAccess(day, min);
        if (!access.canAttend) {
          if (access.reason === 'already_attended_today') {
            if (cb.onInteract) {
              cb.onInteract('Clase ya tomada', 'Ya cursaste tu clase de hoy de ' + access.subject.name + '. Solo se puede tomar una clase por día; la próxima es el Día ' + access.nextClassDay + ' de 08:00 a 12:00.');
            }
          } else if (access.reason === 'not_class_day') {
            if (cb.onInteract) {
              cb.onInteract('Hoy no hay cursada', 'La próxima clase de ' + access.subject.name + ' es el Día ' + access.nextClassDay + ' de 08:00 a 12:00 (se cursa cada 3 días). ¡Aprovechá para ir a la Biblioteca!');
            }
          } else if (access.reason === 'too_early') {
            if (cb.onInteract) {
              cb.onInteract('Aún no empezó la clase', 'La clase de ' + access.subject.name + ' es hoy de 08:00 a 12:00 (ingreso desde 07:45).');
            }
          } else if (access.reason === 'missed_today') {
            syncAcademicsAndNotify();
          }
          return;
        }
        if (needs && needs.getState().energy <= 10) {
          if (cb.onInteract) {
            cb.onInteract('Muy cansado/a', 'Necesitás más de 10% de sueño/energía para cursar. Tomá un café en el Buffet o descansá.');
          }
          return;
        }
        if (cb.onStartClass) {
          const session = academics.getClassSessionData();
          if (session) {
            ns.Audio.playInteract();
            cb.onStartClass(session);
            return;
          }
        }
        completeInteractiveClass(null);
        return;
      }

      if (acState.stage === 'exam_scheduled') {
        const forceHints = !!(story && story.hasPerk('exam_hints'));
        const access = academics.getExamAccess(day, min, forceHints);
        if (access.canTake) {
          // Si llegó un poquito antes (07:45–07:59), esperar a las 08:00 en punto
          if (min < ns.Academics.EXAM_START_MIN) {
            clock.setMinutes(ns.Academics.EXAM_START_MIN);
            if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
          }
          ns.Audio.playInteract();
          if (cb.onStartExam) cb.onStartExam(access);
          return;
        }
        if (access.reason === 'missed') {
          academics.rescheduleExam(day + 1);
          if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
          if (cb.onInteract) {
            cb.onInteract(
              'Examen cerrado',
              'Llegaste fuera de horario (la mesa era a las 08:00, cierre 09:50). Se reprogramó tu examen de ' + access.subject.name + ' para el Día ' + (day + 1) + ' a las 08:00 en ' + access.subject.roomLabel + '.'
            );
          }
          return;
        }
        if (access.reason === 'future_day' || access.reason === 'too_early') {
          if (cb.onInteract) {
            cb.onInteract(
              'Próximo examen',
              'Tu examen de ' + access.subject.name + ' es el Día ' + access.examDay + ' a las 08:00 en ' + access.subject.roomLabel + '. ¡Aprovechá para repasar en la Biblioteca Leopoldo Marechal!'
            );
          }
        }
      }
    }

    function completeInteractiveClass(performance) {
      if (!academics || !clock) return null;
      const day = clock.getDay();
      const min = clock.getMinutes();
      const res = academics.attendClass(day, min, performance || undefined);
      if (!res || !res.ok) return null;
      const durationMin = Math.max(30, ns.Academics.CLASS_END_MIN - Math.max(min, ns.Academics.CLASS_START_MIN));
      clock.setMinutes(ns.Academics.CLASS_END_MIN);
      if (needs) {
        needs.advance(durationMin, { isRunning: false, isNight: false });
        warnedLow.hunger = needs.getState().lowHunger;
        warnedLow.energy = needs.getState().lowEnergy;
        warnedLow.bladder = needs.getState().lowBladder;
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
      }
      if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
      if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
      grantAchievement('first_class');
      if (performance && performance.comprehensionPct >= 75) {
        if (story) story.recordAction('class_ace', 1);
        grantAchievement('class_ace');
        if (kovac) kovac.addSystemPost('miziano', '¡Tremendos apuntes metiste hoy en ' + res.subject.name + '! 💪', day);
      }
      if (res.examJustScheduled && kovac) {
        kovac.addSystemPost('mica', '¡Completaste las 16 clases de ' + res.subject.name + '! Nos vemos en el examen del Día ' + res.examDay + ' 📝', day);
      }
      if (kovac && cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
      syncQuestsAndNotify();
      saveGame(true);
      ns.Audio.playInteract();

      if (!performance) {
        if (res.examJustScheduled && cb.onInteract) {
          cb.onInteract(
            '📝 ¡Cursada completa! (16/16)',
            'Completaste las 16 clases de ' + res.subject.name + '. Tu examen es el Día ' + res.examDay + ' a las 08:00 en ' + res.subject.roomLabel + '.'
          );
        } else if (cb.onBanner) {
          cb.onBanner(
            res.subject.icon + ' Clase ' + res.classesAttended + '/' + res.required + ' · ' + res.subject.name,
            'Cursaste hasta las 12:00 · Próxima: Día ' + res.nextClassDay + ' (08:00–12:00)'
          );
        }
      }
      return res;
    }

    function triggerInteract() {
      const target = findInteractable();
      if (!target) return false;
      if (target.action === 'attend_class') {
        handleAttendOrExam();
        return true;
      }
      if (target.action === 'study' && cb.onOpenStudy) {
        ns.Audio.playClick();
        cb.onOpenStudy();
        return true;
      }
      if (target.action === 'shop' && target.shop && cb.onOpenShop) {
        ns.Audio.playClick();
        cb.onOpenShop(target.shop);
        return true;
      }
      if (target.action === 'toilet' && needs) {
        needs.useToilet();
        warnedLow.bladder = false;
        ns.Audio.playInteract();
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        if (cb.onBanner) cb.onBanner('🚽 ¡Alivio!', 'Necesidad de baño al 100%');
        return true;
      }
      if (target.action === 'eat_home' && needs) {
        const hadMateBefore = needs.getState().hasMate;
        const prevCharges = needs.getState().mateCharges;
        needs.eatHome();
        let refilledMsg = '';
        if (hadMateBefore && prevCharges < 3) {
          needs.refillMate();
          refilledMsg = ' · Termo recargado (3/3)';
        }
        warnedLow.hunger = false;
        ns.Audio.playInteract();
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        if (cb.onBanner) cb.onBanner('🍳 Comiste en casa', 'Hambre recuperada (+45%)' + refilledMsg);
        return true;
      }
      if (target.action === 'water_dispenser' && needs) {
        const res = needs.refillMate();
        if (res.ok) {
          ns.Audio.playInteract();
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
          if (cb.onBanner) cb.onBanner('🧉 ¡Termo recargado!', '3/3 cebadas de agua caliente listas. Abrí Mochila [I] para tomar.');
        } else if (cb.onInteract) {
          ns.Audio.playClick();
          cb.onInteract('Dispenser de Agua Caliente', res.reason);
        }
        return true;
      }
      if (target.action === 'notice_board' && cb.onInteract) {
        const w = clock ? clock.getState().weather : { icon: '☀️', label: 'Soleado' };
        const notices = [
          '📌 Recordatorio DIIT: Las clases del Ingreso (Matemática, Geometría y Seminario) son de 08:00 a 12:00 cada 3 días. Máximo 4 faltas.',
          '📶 Chisme en Económicas: Dicen que un chico llamado Fabri descubrió que el Wi-Fi de Dirección de Alumnos es ideal para jugar al Injustice 2.',
          '🧉 Nuevo en el Buffet: ¡Llegó el Termo y Mate UNLaM! Se recarga gratis en los dispensers de agua caliente del campus.',
          '🐶 Se busca dueño o galletitas: Firulais anda paseando por la explanada sur. Si lo acariciás una vez al día te levanta el ánimo (+10% energía).',
          w.icon + ' Pronóstico para hoy en San Justo: ' + w.label + '. ¡La UNLaM cierra a las 23:00!',
          '⚠️ Aviso: PCS sigue siendo materia filtro (firmado: Miziano Tesiano).'
        ];
        const msg = notices[noticeIdx % notices.length];
        noticeIdx += 1;
        ns.Audio.playInteract();
        cb.onInteract(target.speaker || 'Cartelera UNLaM', msg);
        return true;
      }
      if (target.action === 'bed' && cb.onBedInteract && clock) {
        ns.Audio.playClick();
        cb.onBedInteract(clock.getState());
        return true;
      }
      if (target.action === 'wardrobe' && cb.onWardrobeInteract) {
        ns.Audio.playClick();
        cb.onWardrobeInteract();
        return true;
      }
      if (target.action === 'sit_desk' && cb.onInteract) {
        ns.Audio.playClick();
        cb.onInteract(target.speaker || 'Pupitre', target.text || 'Te sentaste un rato a repasar tus apuntes.');
        return true;
      }
      if (cb.onInteract) {
        if (target.npc) {
          const opp = {
            [DIR.DOWN]: DIR.UP,
            [DIR.UP]: DIR.DOWN,
            [DIR.LEFT]: DIR.RIGHT,
            [DIR.RIGHT]: DIR.LEFT
          };
          target.npc.dir = opp[player.dir] !== undefined ? opp[player.dir] : DIR.DOWN;
          target.npc.frame = 0;
          if (target.npc.kovacId) {
            unlockKovacContact(target.npc.kovacId);
          }
        }
        // Buchu (curva -> PEB -> Saqué 10)
        if (target.npc && target.npc.interactionKind === 'buchu_arc' && story) {
          const curDay = clock ? clock.getDay() : 1;
          const inter = story.getBuchuInteraction(curDay);
          if (!inter.choices || !cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            cb.onInteract(inter.speaker, inter.text);
            return true;
          }
          ns.Audio.playInteract();
          cb.onChoiceDialogue(inter, function (choiceIdx) {
            const res = story.applyBuchuChoice(curDay, choiceIdx);
            if (!res) return;
            if (res.gotTen) {
              target.npc.proximityText = '¡Saqué 10 en PEB!';
              grantAchievement('buchu_ten');
              if (kovac) {
                kovac.addSystemPost('buchu', 'Confirmado: Saqué 10 en el parcial de PEB 💯🔥', curDay);
                if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
              }
            }
            saveGame(true);
            cb.onInteract(res.speaker, res.reply);
          });
          return true;
        }
        // Gabo (Tutor de ejercicios en Plaza de San Justo)
        if (target.npc && target.npc.interactionKind === 'tutor_gabo' && cb.onChoiceDialogue) {
          const isFree = !!(story && story.hasPerk('free_tutor'));
          const cost = isFree ? 0 : 1200;
          const canPay = !needs || needs.getState().money >= cost;
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: 'Gabo · Tutor en Plaza de San Justo',
            text: target.npc.dialog + ' ¿Qué querés hacer hoy?',
            choices: [
              { idx: 0, label: isFree ? '📐 Repasar ejercicios GRATIS (+6 pts comprensión, 45 min)' : '📐 Repasar ejercicios (-$1.200, +6 pts comprensión, 45 min)', locked: !canPay },
              { idx: 1, label: '💬 Charlar con Gabo (Historia y vínculos)', locked: false }
            ]
          }, function (cIdx) {
            if (cIdx === 0) {
              const cs = academics ? academics.getCurrentSubject() : null;
              if (!cs) {
                cb.onInteract('Gabo', '¡Ya aprobaste todo el Ingreso! Sos crack.');
                return;
              }
              applyEffectBundle({ money: -cost, energy: -8, minutes: 45, tutorPts: 6 });
              const b = academics.getClassBonus(cs.id);
              cb.onInteract('Gabo', '¡Buenísima práctica de ' + cs.name + '! Sumaste +6 pts de comprensión (Bonus actual de cursada/ejercicios: +' + b + ' pts en el examen).');
            } else if (story) {
              const nSt = needs ? needs.getState() : { money: 0 };
              const inter = story.getInteraction('gabo', { day: clock ? clock.getDay() : 1, money: nSt.money });
              if (inter && inter.choices) {
                cb.onChoiceDialogue(inter, function (chIdx) {
                  const res = story.applyChoice('gabo', chIdx, inter.eventKey, clock ? clock.getDay() : 1);
                  if (!res) return;
                  applyEffectBundle(res.effects);
                  syncQuestsAndNotify();
                  saveGame(true);
                  cb.onInteract(res.speaker, res.reply + ' (+' + res.affinityGain + ' afinidad)' + (res.rankUp ? ' · 🎉 ¡Rango ' + res.newRank + '!' : '') + (res.perkUnlocked ? ' · ⭐ ' + res.perkUnlocked : ''));
                });
              } else if (inter) {
                cb.onInteract(inter.speaker, inter.text);
              }
            }
          });
          return true;
        }
        // Santi (Músico en Plaza de San Justo)
        if (target.npc && target.npc.interactionKind === 'santi_music' && cb.onChoiceDialogue) {
          const canTip = !needs || needs.getState().money >= 500;
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: 'Santi · Plaza de San Justo',
            text: target.npc.dialog,
            choices: [
              { idx: 0, label: '🎶 Escuchar un tema acústico (+15% energía, 20 min)', locked: false },
              { idx: 1, label: '💸 Dejar propina y pedir tema (-$500, +25% energía)', locked: !canTip }
            ]
          }, function (cIdx) {
            if (cIdx === 0) {
              applyEffectBundle({ energy: 15, minutes: 20 });
              cb.onInteract('Santi', '♪ Qué lindo tocar con gente buena onda. ¡Te recargaste de energía!');
            } else {
              applyEffectBundle({ money: -500, energy: 25, minutes: 25 });
              if (kovac) kovac.addSystemPost('santi', '¡Gracias por bancar la música en Plaza de San Justo! 🎸✨', clock ? clock.getDay() : 1);
              if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
              cb.onInteract('Santi', '¡Mil gracias! Me alegraste la tarde, ahí te dediqué un post en KovacApp 🎸');
            }
          });
          return true;
        }
        // Rolo (Ajedrecista en Plaza de San Justo)
        if (target.npc && target.npc.interactionKind === 'rolo_chess' && cb.onChoiceDialogue) {
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: 'Rolo · Ajedrez en la Plaza',
            text: target.npc.dialog,
            choices: [
              { idx: 0, label: '♟️ Jugar partida rápida (+3 pts comprensión, 25 min)', locked: false },
              { idx: 1, label: '💬 Charlar sobre San Justo', locked: false }
            ]
          }, function (cIdx) {
            if (cIdx === 0) {
              applyEffectBundle({ tutorPts: 3, energy: -6, minutes: 25 });
              cb.onInteract('Rolo', '¡Gran partida! Pensar dos jugadas adelante te sirve igual para los exámenes (+3 pts comprensión).');
            } else {
              cb.onInteract('Rolo', 'Hace décadas que vengo a esta plaza. Desde acá a la UNLaM estás en 15 minutos en bondi.');
            }
          });
          return true;
        }
        // Perrito Firulais
        if (target.npc && target.npc.interactionKind === 'pet_dog') {
          if (ns.Audio && ns.Audio.playDogBark) ns.Audio.playDogBark();
          grantAchievement('pet_dog');
          const curDay = clock ? clock.getDay() : 1;
          if (lastPetDogDay !== curDay) {
            lastPetDogDay = curDay;
            if (needs) {
              needs.adjustStats({ energy: 10 });
              warnedLow.energy = needs.getState().lowEnergy;
              if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
            }
            if (cb.onBanner) cb.onBanner('🐶 ¡Acariciaste a Firulais!', 'Te levantó el ánimo (+10% energía).');
          } else if (cb.onBanner) {
            cb.onBanner('🐶 Firulais mueve la cola feliz', '¡Qué buen perrito del campus!');
          }
          return true;
        }
        // Fabri en Dirección de Alumnos (Wi-Fi + Injustice 2)
        if (target.npc && target.npc.interactionKind === 'fabri_injustice') {
          if (story) story.recordAction('met_fabri', 1);
          syncQuestsAndNotify();
          grantAchievement('fabri_wifi');
          if (cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            cb.onChoiceDialogue({
              speaker: 'Fabri · Dirección de Alumnos',
              text: target.npc.dialog + ' ¿Te prendés a una pelea rápida? Elegí personaje:',
              choices: [
                { idx: 0, label: '🦇 Batman (táctico y con gadgets)', locked: false },
                { idx: 1, label: '🦸 Superman (full poder)', locked: false },
                { idx: 2, label: '⚡ Flash (velocidad infinita)', locked: false }
              ]
            }, function (choiceIdx) {
              const replies = [
                '¡UF, tremendo combo con Batman! Me ganaste en el último segundo… ¡pero el Wi-Fi de Alumnos no falla nunca!',
                '¡JAJA, terrible láser con Superman! Casi se me reinicia el celu con ese súper movimiento. ¡Alta partida!',
                '¡No lo podía ni tocar a Flash! ¡Revancha cuando vengas a hacer trámites!'
              ];
              if (needs) {
                needs.adjustStats({ energy: 8 });
                warnedLow.energy = needs.getState().lowEnergy;
                if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
              }
              if (clock) {
                clock.addMinutes(10);
                syncAcademicsAndNotify();
                if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
              }
              cb.onInteract('Fabri', (replies[choiceIdx] || replies[0]) + ' (+8% energía)');
            });
            return true;
          }
          ns.Audio.playInteract();
          cb.onInteract('Fabri', target.npc.dialog);
          return true;
        }
        // Compañeros del Grupo de Estudio (Modo Historia con decisiones)
        if (target.npc && target.npc.storyId && story) {
          const nSt = needs ? needs.getState() : { money: 0, inventory: [] };
          const interaction = story.getInteraction(target.npc.storyId, {
            day: clock ? clock.getDay() : 1,
            money: nSt.money
          });
          if (interaction && interaction.choices && cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            cb.onChoiceDialogue(interaction, function (choiceIdx) {
              const res = story.applyChoice(interaction.storyId, choiceIdx, interaction.eventKey, clock ? clock.getDay() : 1);
              if (!res) return;
              const eff = res.effects || {};
              if (needs && (eff.money || eff.hunger || eff.energy || eff.bladder)) {
                needs.adjustStats(eff);
                warnedLow.hunger = needs.getState().lowHunger;
                warnedLow.energy = needs.getState().lowEnergy;
                warnedLow.bladder = needs.getState().lowBladder;
                if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
              }
              if (clock && eff.minutes) {
                clock.addMinutes(eff.minutes);
                syncAcademicsAndNotify();
                if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
              }
              if (academics && eff.libraryBoostSubject && eff.libraryBoostHours) {
                academics.studyInLibrary(eff.libraryBoostSubject, false, eff.libraryBoostHours);
                if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
              }
              syncQuestsAndNotify();
              saveGame(true);
              let extra = ' (+' + res.affinityGain + ' afinidad)';
              if (res.rankUp) extra += ' · 🎉 ¡Rango ' + res.newRank + '!';
              if (res.perkUnlocked) extra += ' · ⭐ Ventaja desbloqueada: ' + res.perkUnlocked;
              cb.onInteract(res.speaker, res.reply + extra);
            });
            return true;
          }
          if (interaction) {
            ns.Audio.playInteract();
            cb.onInteract(interaction.speaker, interaction.text);
            return true;
          }
        }
        ns.Audio.playInteract();
        cb.onInteract(target.speaker, target.text);
        return true;
      }
      return false;
    }

    function updateNPCs(dt) {
      if (!currentScene.npcs) return;
      for (let i = 0; i < currentScene.npcs.length; i++) {
        const npc = currentScene.npcs[i];
        if (npc.px === undefined) npc.px = npc.x * TILE;
        if (npc.py === undefined) npc.py = npc.y * TILE;

        // Rotar globos de frases
        if (npc.chatter && npc.chatter.length > 0) {
          npc.bubbleTimer = (npc.bubbleTimer || 0) + dt;
          if (npc.bubbleTimer >= 4.5) {
            npc.bubbleTimer = 0;
            npc.bubbleIdx = ((npc.bubbleIdx || 0) + 1) % npc.chatter.length;
          }
        }

        // Patrulla / movimiento
        if (!npc.patrol || npc.patrol.length < 2) {
          npc.frame = 0;
          continue;
        }

        if (npc.pauseTimer > 0) {
          npc.pauseTimer -= dt;
          npc.frame = 0;
          if (npc.idleDir !== undefined) npc.dir = npc.idleDir;
          continue;
        }

        const wp = npc.patrol[npc.patrolIdx % npc.patrol.length];
        const tx = wp.x * TILE;
        const ty = wp.y * TILE;
        const ddx = tx - npc.px;
        const ddy = ty - npc.py;
        const dist = Math.hypot(ddx, ddy);

        if (dist <= 2) {
          npc.px = tx;
          npc.py = ty;
          npc.x = wp.x;
          npc.y = wp.y;
          npc.patrolIdx = (npc.patrolIdx + 1) % npc.patrol.length;
          npc.pauseTimer = npc.pause !== undefined ? npc.pause : 1.0;
          npc.frame = 0;
          if (npc.idleDir !== undefined) npc.dir = npc.idleDir;
          continue;
        }

        const spd = npc.speed || 48;
        const step = Math.min(dist, spd * dt);
        const mx = (ddx / dist) * step;
        const my = (ddy / dist) * step;
        const npx = npc.px + mx;
        const npy = npc.py + my;

        // Detenerse antes de invadir la hitbox del jugador (margen AABB de 2px)
        if (rectsOverlap(getFootBox(npx, npy, 2), getFootBox(player.x, player.y, 0))) {
          npc.frame = 0;
          continue;
        }

        npc.px = npx;
        npc.py = npy;
        npc.x = Math.round(npc.px / TILE);
        npc.y = Math.round(npc.py / TILE);
        if (Math.abs(ddx) >= Math.abs(ddy)) {
          npc.dir = ddx < 0 ? DIR.LEFT : DIR.RIGHT;
        } else {
          npc.dir = ddy < 0 ? DIR.UP : DIR.DOWN;
        }
        npc.walkTimer = (npc.walkTimer || 0) + dt * (spd > 80 ? 1.45 : 1.0);
        npc.frame = Math.floor(npc.walkTimer * 6) % 4;
      }
    }

    const RUSH_PHRASES = [
      '¡Buen día!',
      '¡Qué sueño!',
      '¿Trajiste mate?',
      'Arranca turno mañana',
      '¡Llegamos justo!',
      'Hola, ¿qué cursás?'
    ];
    const RUSH_NAMES = ['Lauti', 'Mati', 'Cande', 'Vicky', 'Tomi', 'Santi', 'Pili', 'Nati', 'Fede', 'Sofi', 'Agus', 'Javi'];
    const RUSH_GOALS = [
      [{ x: 39, y: 106 }],
      [{ x: 20, y: 92 }],
      [{ x: 29, y: 94 }, { x: 29, y: 78 }],
      [{ x: 31, y: 94 }, { x: 31, y: 66 }],
      [{ x: 18, y: 94 }, { x: 15, y: 106 }],
      [{ x: 29, y: 94 }, { x: 42, y: 84 }]
    ];

    function spawnRushStudent() {
      const startX = 12 + Math.floor(Math.random() * 25);
      const startY = 110 + (Math.random() < 0.5 ? 0 : 1);
      const gateX = 22 + Math.floor(Math.random() * 6);
      const goalTail = RUSH_GOALS[Math.floor(Math.random() * RUSH_GOALS.length)];
      const waypoints = [{ x: gateX, y: 109 }, { x: gateX, y: 102 }, { x: 25, y: 94 }].concat(goalTail);
      const gender = Math.random() < 0.5 ? 'female' : 'male';
      const cfg = ns.Character.randomizeCharacter(null, gender);
      const phrase = RUSH_PHRASES[Math.floor(Math.random() * RUSH_PHRASES.length)];
      const name = RUSH_NAMES[Math.floor(Math.random() * RUSH_NAMES.length)];
      rushNPCs.push({
        x: startX,
        y: startY,
        px: startX * TILE,
        py: startY * TILE,
        dir: DIR.UP,
        name: name + ' (Turno mañana)',
        role: 'student',
        activity: '🌅 Llegando',
        chatter: [phrase],
        waypoints,
        wpIdx: 0,
        speed: 68 + Math.random() * 24,
        frame: 0,
        walkTimer: Math.random() * 2,
        bubbleTimer: Math.random() * 4.5,
        bubbleIdx: 0,
        dialog: phrase + ' ¡Qué lindo cómo se llena la puerta de la UNLaM entre las 7 y las 8!',
        config: cfg,
        sheet: ns.Character.buildCharacterSheet(cfg)
      });
    }

    function updateMorningRush(dt) {
      if (!clock || !currentScene.isOutdoor) {
        if (rushNPCs.length) rushNPCs = [];
        return;
      }
      const m = clock.getMinutes();
      const rushActive = ns.Time.isMorningRush(m);
      if (rushActive) {
        // Pico alrededor de las 07:40 (hasta 14 alumnos en pantalla)
        const distPeak = Math.abs(m - 460);
        const targetCount = Math.max(4, Math.min(14, Math.round(14 - distPeak * 0.2)));
        rushSpawnTimer -= dt;
        if (rushNPCs.length < targetCount && rushSpawnTimer <= 0) {
          spawnRushStudent();
          rushSpawnTimer = 0.45 + Math.random() * 0.55;
        }
      }

      for (let i = rushNPCs.length - 1; i >= 0; i--) {
        const npc = rushNPCs[i];
        npc.bubbleTimer += dt;
        if (npc.bubbleTimer >= 4.5) npc.bubbleTimer = 0;

        const wp = npc.waypoints[npc.wpIdx];
        if (!wp) {
          rushNPCs.splice(i, 1);
          continue;
        }
        const tx = wp.x * TILE;
        const ty = wp.y * TILE;
        const ddx = tx - npc.px;
        const ddy = ty - npc.py;
        const dist = Math.hypot(ddx, ddy);
        if (dist <= 4) {
          npc.wpIdx++;
          if (npc.wpIdx >= npc.waypoints.length) {
            rushNPCs.splice(i, 1);
            continue;
          }
          continue;
        }
        const step = Math.min(dist, npc.speed * dt);
        npc.px += (ddx / dist) * step;
        npc.py += (ddy / dist) * step;
        npc.x = Math.round(npc.px / TILE);
        npc.y = Math.round(npc.py / TILE);
        if (Math.abs(ddx) >= Math.abs(ddy)) {
          npc.dir = ddx < 0 ? DIR.LEFT : DIR.RIGHT;
        } else {
          npc.dir = ddy < 0 ? DIR.UP : DIR.DOWN;
        }
        npc.walkTimer += dt * 1.15;
        npc.frame = Math.floor(npc.walkTimer * 6) % 4;
      }

      if (!rushActive && m > 495) {
        rushNPCs = [];
      }
    }

    function startBusCommute(direction, afterOpts) {
      if (commuteSeq || transition) return;
      const opts = afterOpts || {};
      let targetScene = 'departamento';
      let targetX = 7, targetY = 8, targetDir = DIR.UP;
      let totalMin = 40;
      let bannerTitle = '🏠 De vuelta en tu departamento';
      let bannerSub = 'Viaje en colectivo Línea 620 finalizado';

      if (direction === 'to_unlam' || direction === 'campus_exterior') {
        targetScene = 'campus_exterior';
        targetX = 24; targetY = 108; targetDir = DIR.UP;
        totalMin = direction === 'campus_exterior' ? 15 : 40;
        bannerTitle = '🏫 Llegaste a la UNLaM';
        bannerSub = 'Entrada Principal · Av. Florencio Varela';
      } else if (direction === 'plaza_san_justo') {
        targetScene = 'plaza_san_justo';
        targetX = 29; targetY = 14; targetDir = DIR.LEFT;
        totalMin = 15;
        bannerTitle = '🌳 Plaza de San Justo';
        bannerSub = 'Plaza Gral. San Martín · Peatonal Arieta';
      }

      commuteSeq = {
        dir: targetScene === 'departamento' ? 'to_home' : 'to_unlam',
        elapsed: 0,
        duration: totalMin <= 15 ? 2.8 : 4.2,
        startMin: clock ? clock.getMinutes() : 300,
        totalMin,
        appliedMin: 0,
        targetScene,
        targetX,
        targetY,
        targetDir,
        bannerTitle: opts.bannerTitle || bannerTitle,
        bannerSub: opts.bannerSub || bannerSub
      };
      player.moving = false;
      player.frame = 0;
      ns.Audio.playDoor();
      if (cb.onHintChange) cb.onHintChange(null);
    }

    function finishBusCommute() {
      if (!commuteSeq) return;
      const c = commuteSeq;
      const remaining = c.totalMin - c.appliedMin;
      if (clock && remaining > 0) {
        clock.addMinutes(remaining);
        if (needs) needs.advance(remaining, { isRunning: false, isNight: ns.Time.getPhase(clock.getMinutes()).id === 'night' });
      }
      commuteSeq = null;
      returnStack.length = 0;
      if (clock && cb.onClockUpdate) cb.onClockUpdate(clock.getState());
      if (needs && cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
      transitionTo(c.targetScene, { x: c.targetX, y: c.targetY, dir: c.targetDir });
      setTimeout(function () {
        if (cb.onBanner) cb.onBanner(c.bannerTitle, c.bannerSub);
      }, 420);
    }

    function updateBusCommute(dt) {
      if (!commuteSeq) return;
      commuteSeq.elapsed += dt;
      const progress = Math.min(1, commuteSeq.elapsed / commuteSeq.duration);
      const wantMin = progress * commuteSeq.totalMin;
      const stepMin = wantMin - commuteSeq.appliedMin;
      if (clock && stepMin > 0) {
        clock.addMinutes(stepMin);
        commuteSeq.appliedMin = wantMin;
        if (needs) needs.advance(stepMin, { isRunning: false, isNight: ns.Time.getPhase(clock.getMinutes()).id === 'night' });
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
        if (needs && cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
      }
      if (progress >= 1) {
        finishBusCommute();
      }
    }

    function renderBusCommute(vw, vh) {
      const c = commuteSeq;
      const progress = Math.min(1, c.elapsed / c.duration);
      const m = clock ? clock.getMinutes() : c.startMin;
      const light = ns.Time ? ns.Time.getLighting(m, true) : { r: 20, g: 30, b: 60, alpha: 0.4, lampsOn: true };

      // Cielo base (de día celeste, teñido con la iluminación real del horario)
      ctx.fillStyle = '#5eb0e5';
      ctx.fillRect(0, 0, vw, vh);
      if (light.alpha > 0.005) {
        ctx.fillStyle = 'rgba(' + light.r + ',' + light.g + ',' + light.b + ',' + Math.min(0.88, light.alpha * 1.45).toFixed(3) + ')';
        ctx.fillRect(0, 0, vw, vh);
      }

      // Estrellas de madrugada / noche
      if (light.alpha > 0.25) {
        ctx.fillStyle = 'rgba(255,255,235,' + Math.min(0.95, light.alpha * 1.5).toFixed(2) + ')';
        for (let i = 0; i < 36; i++) {
          const sx = ((i * 193) % Math.max(200, vw));
          const sy = ((i * 67) % Math.max(100, Math.floor(vh * 0.45)));
          ctx.fillRect(sx, sy, (i % 3 === 0 ? 3 : 2), (i % 3 === 0 ? 3 : 2));
        }
      }

      const roadY = Math.round(vh * 0.68);
      const scroll = Math.round(c.elapsed * (c.dir === 'to_unlam' ? 240 : -240));

      // Edificios de San Justo en parallax
      const bW = 90;
      const countB = Math.ceil(vw / bW) + 3;
      for (let i = -1; i < countB; i++) {
        const bx = ((i * bW - ((scroll * 0.35) % bW)) + vw + bW * 2) % (vw + bW * 2) - bW;
        const bh = 110 + ((Math.abs(i * 37) % 4) * 32);
        const by = roadY - 26 - bh;
        ctx.fillStyle = (Math.abs(i) % 2 === 0) ? '#3b4a5e' : '#4a5a6e';
        ctx.fillRect(Math.round(bx), by, bW - 8, bh);
        // Ventanas
        ctx.fillStyle = light.lampsOn ? '#ffe48f' : '#9ad3f5';
        for (let wy = by + 16; wy < roadY - 40; wy += 24) {
          for (let wx = bx + 12; wx < bx + bW - 24; wx += 22) {
            ctx.fillRect(Math.round(wx), wy, 10, 12);
          }
        }
      }

      // Vereda y pasto
      ctx.fillStyle = '#5e9c49';
      ctx.fillRect(0, roadY - 28, vw, 16);
      ctx.fillStyle = '#cbd2d9';
      ctx.fillRect(0, roadY - 12, vw, 14);

      // Faroles
      const lampGap = 190;
      const lCount = Math.ceil(vw / lampGap) + 2;
      for (let i = -1; i < lCount; i++) {
        const lx = ((i * lampGap - ((scroll * 0.8) % lampGap)) + vw + lampGap * 2) % (vw + lampGap * 2) - lampGap;
        ctx.fillStyle = '#2d3642';
        ctx.fillRect(Math.round(lx), roadY - 90, 6, 78);
        ctx.fillRect(Math.round(lx - 6), roadY - 92, 18, 6);
        if (light.lampsOn) {
          const grad = ctx.createRadialGradient(lx + 3, roadY - 86, 4, lx + 3, roadY - 86, 70);
          grad.addColorStop(0, 'rgba(255, 224, 128, 0.5)');
          grad.addColorStop(1, 'rgba(255, 224, 128, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lx + 3, roadY - 86, 70, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff3b0';
          ctx.fillRect(Math.round(lx - 2), roadY - 86, 10, 6);
        }
      }

      // Asfalto y líneas
      ctx.fillStyle = '#2f3540';
      ctx.fillRect(0, roadY, vw, vh - roadY);
      ctx.fillStyle = '#f5d76e';
      const dashGap = 100;
      for (let i = -1; i < Math.ceil(vw / dashGap) + 2; i++) {
        const dx = ((i * dashGap - (scroll % dashGap)) + vw + dashGap * 2) % (vw + dashGap * 2) - dashGap;
        ctx.fillRect(Math.round(dx), roadY + 46, 48, 6);
      }

      // Colectivo pixel-art Línea 620
      const busW = 300;
      const busH = 104;
      const busX = Math.round(vw / 2 - busW / 2);
      const bounce = Math.round(Math.sin(c.elapsed * 18) * 1.6);
      const busY = roadY - busH + 18 + bounce;

      // Sombra
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(busX + 10, roadY + 14, busW - 20, 12);

      // Carrocería
      ctx.fillStyle = '#e8eef5';
      ctx.fillRect(busX, busY, busW, busH);
      ctx.fillStyle = '#008751';
      ctx.fillRect(busX, busY + 56, busW, 30);
      ctx.fillStyle = '#f5b82e';
      ctx.fillRect(busX, busY + 52, busW, 5);
      ctx.fillStyle = '#1b2432';
      ctx.fillRect(busX, busY + 86, busW, 18);

      // Cartel luminoso 620 UNLaM
      ctx.fillStyle = '#101926';
      ctx.fillRect(busX + (c.dir === 'to_unlam' ? busW - 110 : 12), busY + 6, 98, 16);
      ctx.fillStyle = '#f5b82e';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.dir === 'to_unlam' ? '620 · UNLaM' : '620 · DEPTO', busX + (c.dir === 'to_unlam' ? busW - 61 : 61), busY + 14);

      // Ventanillas
      for (let w = 0; w < 5; w++) {
        const wx = busX + 16 + w * 54;
        const wy = busY + 26;
        ctx.fillStyle = '#243a4f';
        ctx.fillRect(wx, wy, 44, 24);
        ctx.fillStyle = light.lampsOn ? '#f9e39e' : '#85ccf2';
        ctx.fillRect(wx + 2, wy + 2, 40, 20);
        // Dibujar al protagonista real en la ventana del medio
        if (w === 2) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(wx + 2, wy + 2, 40, 20);
          ctx.clip();
          ctx.drawImage(playerSheet.canvas, 0, 0, playerSheet.fw, 16, wx + 8, wy + 2, 24, 18);
          ctx.restore();
        }
      }

      // Luz delantera
      const frontX = c.dir === 'to_unlam' ? busX + busW : busX - 8;
      ctx.fillStyle = '#fff5b8';
      ctx.fillRect(frontX, busY + 72, 8, 10);
      if (light.lampsOn) {
        ctx.fillStyle = 'rgba(255, 240, 170, 0.22)';
        ctx.beginPath();
        ctx.moveTo(frontX + (c.dir === 'to_unlam' ? 8 : 0), busY + 70);
        ctx.lineTo(frontX + (c.dir === 'to_unlam' ? 140 : -140), busY + 46);
        ctx.lineTo(frontX + (c.dir === 'to_unlam' ? 140 : -140), busY + 114);
        ctx.closePath();
        ctx.fill();
      }

      // Ruedas
      [busX + 66, busX + busW - 66].forEach(function (wx) {
        ctx.fillStyle = '#11161f';
        ctx.beginPath();
        ctx.arc(wx, busY + busH, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9aa5b4';
        ctx.beginPath();
        ctx.arc(wx, busY + busH, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Banner y barra de progreso
      const panelW = Math.min(460, vw - 32);
      const panelX = Math.round(vw / 2 - panelW / 2);
      const panelY = Math.round(vh * 0.16);
      ctx.fillStyle = 'rgba(12, 18, 28, 0.9)';
      ctx.fillRect(panelX, panelY, panelW, 74);
      ctx.strokeStyle = '#f5b82e';
      ctx.lineWidth = 2;
      ctx.strokeRect(panelX, panelY, panelW, 74);
      ctx.fillStyle = '#f5b82e';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c.dir === 'to_unlam' ? '🚌 Colectivo 620 · Yendo a la UNLaM' : '🚌 Colectivo 620 · Volviendo a casa', vw / 2, panelY + 22);
      ctx.fillStyle = '#dbe8f8';
      ctx.font = 'bold 12px "Courier New", monospace';
      const timeStr = clock ? clock.getState().formatted : '';
      ctx.fillText('Hora: ' + timeStr + ' · [Espacio] Saltar viaje', vw / 2, panelY + 42);
      ctx.fillStyle = '#1d2b3f';
      ctx.fillRect(panelX + 20, panelY + 54, panelW - 40, 10);
      ctx.fillStyle = '#19b875';
      ctx.fillRect(panelX + 20, panelY + 54, Math.round((panelW - 40) * progress), 10);
    }

    function startGuardSequence() {
      const pPos = getCurrentTilePos();
      let sx = pPos.tx;
      let sy = Math.min(currentScene.height - 2, pPos.ty + 5);
      // Buscar portal de salida para que entre por ahí si existe
      for (let i = 0; i < currentScene.portals.length; i++) {
        const pr = currentScene.portals[i];
        if (pr.useReturn || pr.targetScene === 'campus_exterior' || pr.targetScene === 'departamento') {
          sx = pr.x;
          sy = pr.y;
          break;
        }
      }
      if (Math.hypot(sx - pPos.tx, sy - pPos.ty) < 2.5) {
        sx = Math.max(1, Math.min(currentScene.width - 2, pPos.tx));
        sy = Math.min(currentScene.height - 2, pPos.ty + 5);
      }
      const guardCfg = Object.assign(ns.Character.defaultCharacter('male'), {
        hairStyle: 'buzz',
        hairColor: 'dkbrown',
        facialHair: 'mustache',
        topStyle: 'shirt',
        topColor: 'navy',
        bottomStyle: 'jeans',
        bottomColor: 'black',
        backpack: false
      });
      const guardNpc = {
        x: sx,
        y: sy,
        px: sx * TILE,
        py: sy * TILE,
        dir: DIR.UP,
        name: 'Guardia de Seguridad UNLaM',
        role: 'staff',
        activity: '🔦 Cerrando UNLaM',
        chatter: ['¡Son las 23:00!', '¡Cerramos la facultad!'],
        frame: 0,
        walkTimer: 0,
        bubbleTimer: 0,
        bubbleIdx: 0,
        dialog: '¡Buenas noches! Ya son las 23:00 y estamos cerrando la UNLaM. Te acompaño hasta la salida para que vuelvas a tu departamento.',
        config: guardCfg,
        sheet: ns.Character.buildCharacterSheet(guardCfg)
      };
      guardSeq = { npc: guardNpc, phase: 'approach' };
      player.moving = false;
      player.frame = 0;
      ns.Audio.playInteract();
      if (cb.onBanner) {
        cb.onBanner('🔦 23:00 · Cierre de la UNLaM', 'Un guardia de seguridad te está yendo a buscar...');
      }
    }

    function updateGuardSequence(dt) {
      if (!guardSeq) return;
      const g = guardSeq.npc;
      if (guardSeq.phase === 'approach') {
        const ddx = player.x - g.px;
        const ddy = player.y - g.py;
        const dist = Math.hypot(ddx, ddy);
        if (dist <= TILE * 1.1) {
          guardSeq.phase = 'dialogue';
          g.frame = 0;
          if (Math.abs(ddx) >= Math.abs(ddy)) {
            g.dir = ddx < 0 ? DIR.LEFT : DIR.RIGHT;
          } else {
            g.dir = ddy < 0 ? DIR.UP : DIR.DOWN;
          }
          if (cb.onGuardCatch) {
            cb.onGuardCatch(g.name, g.dialog, function () {
              guardSeq = null;
              returnStack.length = 0;
              if (clock) {
                clock.setMinutes(23 * 60 + 15);
                if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
              }
              startBusCommute('to_home', {
                bannerTitle: '🏠 De vuelta en tu departamento',
                bannerSub: 'El guardia cerró la UNLaM por hoy. Podés dormir hasta mañana a las 05:00.'
              });
            });
          } else {
            guardSeq = null;
            startBusCommute('to_home');
          }
          return;
        }
        const spd = 148;
        const step = Math.min(dist, spd * dt);
        g.px += (ddx / dist) * step;
        g.py += (ddy / dist) * step;
        g.x = Math.round(g.px / TILE);
        g.y = Math.round(g.py / TILE);
        if (Math.abs(ddx) >= Math.abs(ddy)) {
          g.dir = ddx < 0 ? DIR.LEFT : DIR.RIGHT;
        } else {
          g.dir = ddy < 0 ? DIR.UP : DIR.DOWN;
        }
        g.walkTimer += dt * 1.3;
        g.frame = Math.floor(g.walkTimer * 6) % 4;
      }
    }

    function startPassOutSequence() {
      if (currentScene.id === 'departamento') {
        // En el departamento se duerme en su propia cama/casa hasta el día siguiente
        if (clock) {
          clock.sleepToMorning();
          warnedCurfewDay = -1;
          if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
        }
        if (needs) {
          const allowance = needs.sleepRecovery(true);
          warnedLow = { hunger: false, energy: false, bladder: false };
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
          if (cb.onBanner) {
            cb.onBanner('😴 Te quedaste dormido/a en casa', 'Despertaste a las 05:00 al 100% energía' + (allowance ? ' (+$' + allowance + ')' : ''));
          }
        }
        transitionTo('departamento', { x: 3, y: 3, dir: DIR.DOWN });
        return;
      }

      // Dentro de la facultad: duerme en el lugar, lo rodea un equipo de 4 estudiantes y lo llevan a Enfermería
      player.moving = false;
      player.frame = 0;
      ns.Audio.playInteract();
      grantAchievement('pass_out');
      passOutSeq = { phase: 'collapse', timer: 1.15, rescuers: [] };
      if (cb.onBanner) {
        cb.onBanner('💤 ¡0% de sueño!', 'Te quedaste dormido/a en el lugar...');
      }
    }

    function spawnRescueTeam() {
      const tp = getCurrentTilePos();
      const offsets = [
        { sx: 0, sy: -4, gx: 0, gy: -1.15, name: 'Fede', phrase: '¡Se quedó dormido!' },
        { sx: 4, sy: 0, gx: 1.15, gy: 0, name: 'Camila', phrase: '¡Llamen a Enfermería!' },
        { sx: 0, sy: 4, gx: 0, gy: 1.15, name: 'Lucas', phrase: '¡Lo llevamos entre todos!' },
        { sx: -4, sy: 0, gx: -1.15, gy: 0, name: 'Sofía', phrase: '¡Agarrá de ahí!' }
      ];
      return offsets.map(function (o, idx) {
        const rx = Math.max(1, Math.min(currentScene.width - 2, tp.tx + o.sx));
        const ry = Math.max(1, Math.min(currentScene.height - 2, tp.ty + o.sy));
        const gender = idx % 2 === 1 ? 'female' : 'male';
        const cfg = ns.Character.randomizeCharacter(null, gender);
        return {
          x: rx,
          y: ry,
          px: rx * TILE,
          py: ry * TILE,
          goalX: Math.max(TILE, Math.min((currentScene.width - 2) * TILE, player.x + o.gx * TILE)),
          goalY: Math.max(TILE, Math.min((currentScene.height - 2) * TILE, player.y + o.gy * TILE)),
          dir: DIR.DOWN,
          name: o.name + ' (Rescate)',
          role: 'student',
          activity: '🚑 Ayudando',
          chatter: [o.phrase],
          bubbleTimer: 0.2,
          bubbleIdx: 0,
          frame: 0,
          walkTimer: 0,
          arrived: false,
          config: cfg,
          sheet: ns.Character.buildCharacterSheet(cfg)
        };
      });
    }

    function updatePassOutSequence(dt) {
      if (!passOutSeq) return;
      if (passOutSeq.phase === 'collapse') {
        passOutSeq.timer -= dt;
        if (passOutSeq.timer <= 0) {
          passOutSeq.rescuers = spawnRescueTeam();
          passOutSeq.phase = 'surround';
        }
        return;
      }

      if (passOutSeq.phase === 'surround') {
        let allArrived = true;
        for (let i = 0; i < passOutSeq.rescuers.length; i++) {
          const r = passOutSeq.rescuers[i];
          if (r.arrived) continue;
          const ddx = r.goalX - r.px;
          const ddy = r.goalY - r.py;
          const dist = Math.hypot(ddx, ddy);
          if (dist <= 4) {
            r.px = r.goalX;
            r.py = r.goalY;
            r.arrived = true;
            r.frame = 0;
            // Mirar hacia el jugador dormido
            const pdx = player.x - r.px;
            const pdy = player.y - r.py;
            if (Math.abs(pdx) >= Math.abs(pdy)) r.dir = pdx < 0 ? DIR.LEFT : DIR.RIGHT;
            else r.dir = pdy < 0 ? DIR.UP : DIR.DOWN;
            continue;
          }
          allArrived = false;
          const spd = 152;
          const step = Math.min(dist, spd * dt);
          r.px += (ddx / dist) * step;
          r.py += (ddy / dist) * step;
          r.x = Math.round(r.px / TILE);
          r.y = Math.round(r.py / TILE);
          if (Math.abs(ddx) >= Math.abs(ddy)) r.dir = ddx < 0 ? DIR.LEFT : DIR.RIGHT;
          else r.dir = ddy < 0 ? DIR.UP : DIR.DOWN;
          r.walkTimer += dt * 1.4;
          r.frame = Math.floor(r.walkTimer * 6) % 4;
        }
        if (allArrived) {
          passOutSeq.phase = 'dialogue';
          const text = '¡Ey, te quedaste dormido/a en el piso por el cansancio! No te preocupes, entre todos te cargamos y te llevamos ya mismo a la Sala Médica (Enfermería).';
          const onDone = function () {
            passOutSeq = null;
            returnStack.length = 0;
            if (clock) {
              const curM = clock.getMinutes();
              if (curM < 22 * 60 + 45) {
                clock.setMinutes(Math.min(22 * 60 + 45, curM + 45));
              }
              if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
            }
            if (needs) {
              needs.medicalRecovery();
              warnedLow.energy = false;
              if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
            }
            transitionTo('enfermeria', { x: 3, y: 3, dir: DIR.DOWN });
            setTimeout(function () {
              if (cb.onInteract) {
                cb.onInteract('Enf. Valeria', 'Un equipo de estudiantes te trajo desmayado/a por falta de sueño. Te recuperamos hasta 55% de energía; ¡tomate un café en el Buffet o andá a descansar a tu depto!');
              }
            }, 460);
          };
          if (cb.onPassOutRescue) {
            cb.onPassOutRescue('👥 Equipo de Estudiantes UNLaM', text, onDone);
          } else {
            onDone();
          }
        }
      }
    }

    function updateLiucaSequence(dt) {
      if (!liucaSeq) return;
      const l = liucaSeq.liuca;
      const g = liucaSeq.girl;

      if (liucaSeq.phase === 'six_seven') {
        liucaSeq.timer -= dt;
        if (liucaSeq.timer <= 0) {
          liucaSeq.phase = 'notice';
          liucaSeq.timer = 0.65;
          l.dir = DIR.DOWN;
          g.dir = DIR.DOWN;
          l.proximityText = '¡¿EH?! ¡Salí de acá!';
          g.proximityText = '¡Uh, entró alguien!';
          g.proximityRadius = 14;
          ns.Audio.playInteract();
        }
        return;
      }

      if (liucaSeq.phase === 'notice') {
        liucaSeq.timer -= dt;
        if (liucaSeq.timer <= 0) {
          liucaSeq.phase = 'approach';
        }
        return;
      }

      if (liucaSeq.phase === 'approach') {
        const ddx = player.x - l.px;
        const ddy = player.y - l.py;
        const dist = Math.hypot(ddx, ddy);
        if (dist <= TILE * 1.05) {
          liucaSeq.phase = 'dialogue';
          l.frame = 0;
          const rTitle = liucaSeq.roomTitle;
          const onDone = function () {
            liucaSeq = null;
            if (story) story.lockLiucaRoom();
            grantAchievement('liuca_six_seven');
            if (kovac) {
              kovac.addSystemPost('kovac', 'Rumores en el pasillo: Liuca trabó con llave el ' + rTitle + ' después del momento "six seveeeen" 🚪', clock ? clock.getDay() : 1);
              if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
            }
            saveGame(true);
            const prev = returnStack.pop();
            if (prev) {
              transitionTo(prev.sceneId, { x: prev.x, y: prev.y, dir: prev.dir });
            } else {
              transitionTo('campus_exterior', { x: 24, y: 108, dir: DIR.UP });
            }
            setTimeout(function () {
              if (cb.onBanner) {
                cb.onBanner('🔒 Salón bloqueado para siempre', 'Liuca cerró el ' + rTitle + ' desde adentro.');
              }
            }, 420);
          };
          if (cb.onInteract) {
            cb.onInteract('Liuca', '¡Ey! ¿Qué hacés acá? ¡Estábamos solos! ¡Salí ya de este salón y no vuelvas!', onDone);
          } else {
            onDone();
          }
          return;
        }
        const spd = 148;
        const step = Math.min(dist, spd * dt);
        l.px += (ddx / dist) * step;
        l.py += (ddy / dist) * step;
        l.x = Math.round(l.px / TILE);
        l.y = Math.round(l.py / TILE);
        if (Math.abs(ddx) >= Math.abs(ddy)) {
          l.dir = ddx < 0 ? DIR.LEFT : DIR.RIGHT;
        } else {
          l.dir = ddy < 0 ? DIR.UP : DIR.DOWN;
        }
        l.walkTimer = (l.walkTimer || 0) + dt * 1.4;
        l.frame = Math.floor(l.walkTimer * 6) % 4;
      }
    }

    function update(dt) {
      if (portalCooldown > 0) portalCooldown -= dt;

      if (transition) {
        if (transition.phase === 'out') {
          transition.alpha = Math.min(1, transition.alpha + dt * 5.2);
          if (transition.alpha >= 1) {
            transition.apply();
            transition.phase = 'in';
          }
        } else {
          transition.alpha = Math.max(0, transition.alpha - dt * 5.2);
          if (transition.alpha <= 0) {
            transition = null;
          }
        }
        return;
      }

      if (commuteSeq) {
        updateBusCommute(dt);
        return;
      }

      if (passOutSeq) {
        updatePassOutSequence(dt);
        return;
      }

      if (guardSeq) {
        updateGuardSequence(dt);
        return;
      }

      if (liucaSeq) {
        updateLiucaSequence(dt);
        return;
      }

      if (inputLocked) {
        player.moving = false;
        player.frame = 0;
        return;
      }

      const isRunningNow = !!(keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.run);

      if (clock) {
        const prevMin = clock.getMinutes();
        const wrapped = clock.advance(dt);
        if (wrapped && kovac) {
          kovac.pushDailyDM(clock.getDay());
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        const curMin = clock.getMinutes();
        const deltaMin = wrapped ? (1440 - prevMin + curMin) : (curMin - prevMin);
        if (needs && deltaMin > 0) {
          const ph = ns.Time.getPhase(curMin);
          needs.advance(deltaMin, {
            isRunning: player.moving && isRunningNow,
            isNight: ph.id === 'night'
          });
          const nst = needs.getState();
          if (nst.lowHunger && !warnedLow.hunger) {
            warnedLow.hunger = true;
            if (cb.onBanner) cb.onBanner('🍔 ¡Tenés hambre!', 'Pasá por el Buffet o comé en tu departamento.');
          } else if (!nst.lowHunger) warnedLow.hunger = false;
          if (nst.lowEnergy && !warnedLow.energy) {
            warnedLow.energy = true;
            if (cb.onBanner) cb.onBanner('💤 ¡Mucho sueño!', 'Tomá un café o dormí antes de llegar a 0%.');
          } else if (!nst.lowEnergy) warnedLow.energy = false;
          if (nst.lowBladder && !warnedLow.bladder) {
            warnedLow.bladder = true;
            if (cb.onBanner) cb.onBanner('🚽 ¡Necesitás ir al baño!', 'Buscá "baño" en el mapa [M] o andá a tu depto.');
          } else if (!nst.lowBladder) warnedLow.bladder = false;
        }
        clockEmitTimer += dt;
        if (clockEmitTimer >= 0.25) {
          clockEmitTimer = 0;
          syncAcademicsAndNotify();
          if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
          if (needs && cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        if (needs && needs.isExhausted()) {
          startPassOutSequence();
          return;
        }
        const m = clock.getMinutes();
        if (currentScene.id !== 'departamento' && currentScene.id !== 'plaza_san_justo') {
          if (ns.Time.isCurfewWarning(m) && warnedCurfewDay !== clock.getDay()) {
            warnedCurfewDay = clock.getDay();
            if (cb.onBanner) {
              cb.onBanner('⚠ 22:30 · Última media hora', 'La UNLaM cierra a las 23:00. Salí por Florencio Varela o te va a buscar el guardia.');
            }
          }
          if (ns.Time.isCurfew(m)) {
            startGuardSequence();
            return;
          }
        }
      }

      updateNPCs(dt);
      updateMorningRush(dt);

      // Lluvia dinámica en exterior
      if (clock && currentScene.isOutdoor) {
        const w = clock.getWeather ? clock.getWeather() : null;
        if (w && w.id === 'rain') {
          grantAchievement('rain_walker');
          const vwR = window.innerWidth || 1280;
          const vhR = window.innerHeight || 720;
          for (let r = 0; r < raindrops.length; r++) {
            const d = raindrops[r];
            d.x -= d.speed * 0.25 * dt;
            d.y += d.speed * dt;
            if (d.y > vhR + 20 || d.x < -20) {
              d.x = Math.random() * (vwR + 200);
              d.y = -20 - Math.random() * 60;
            }
          }
        }
      }

      let dx = 0;
      let dy = 0;
      if (keys['ArrowLeft'] || keys['KeyA'] || touchInput.left) dx -= 1;
      if (keys['ArrowRight'] || keys['KeyD'] || touchInput.right) dx += 1;
      if (keys['ArrowUp'] || keys['KeyW'] || touchInput.up) dy -= 1;
      if (keys['ArrowDown'] || keys['KeyS'] || touchInput.down) dy += 1;

      const isRunning = isRunningNow;
      const nState = needs ? needs.getState() : null;
      const tiredMul = nState && (nState.hunger <= 15 || nState.bladder <= 15) ? 0.85 : 1;
      const speed = (isRunning ? 210 : 128) * tiredMul;

      if (dx !== 0 || dy !== 0) {
        if (dx !== 0 && dy !== 0) {
          dx *= 0.7071;
          dy *= 0.7071;
        }
        if (Math.abs(dx) > Math.abs(dy)) {
          player.dir = dx < 0 ? DIR.LEFT : DIR.RIGHT;
        } else {
          player.dir = dy < 0 ? DIR.UP : DIR.DOWN;
        }

        const nx = player.x + dx * speed * dt;
        const ny = player.y + dy * speed * dt;
        let moved = false;

        if (canStandAt(nx, player.y)) {
          player.x = nx;
          moved = true;
        }
        if (canStandAt(player.x, ny)) {
          player.y = ny;
          moved = true;
        }

        player.moving = moved;
        if (moved) {
          player.walkTimer += dt * (isRunning ? 1.45 : 1);
          player.frame = Math.floor(player.walkTimer * 7) % 4;
          ns.Audio.playStep(!currentScene.isOutdoor);
          checkPortal();
        }
      } else {
        player.moving = false;
        player.frame = 0;
        player.walkTimer = 0;
      }

      // Hint contextual
      const interact = findInteractable();
      const hintText = interact ? interact.hint : null;
      if (hintText !== activeInteract) {
        activeInteract = hintText;
        if (cb.onHintChange) cb.onHintChange(hintText);
      }

      // Cámara suave
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mw = currentScene.width * TILE;
      const mh = currentScene.height * TILE;
      const targetX = mw <= vw ? (mw - vw) / 2 : Math.max(0, Math.min(mw - vw, player.x + TILE / 2 - vw / 2));
      const targetY = mh <= vh ? (mh - vh) / 2 : Math.max(0, Math.min(mh - vh, player.y + TILE / 2 - vh / 2));
      camX += (targetX - camX) * Math.min(1, dt * 10);
      camY += (targetY - camY) * Math.min(1, dt * 10);
    }

    function render() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (commuteSeq) {
        renderBusCommute(vw, vh);
        return;
      }
      ctx.fillStyle = currentScene.isOutdoor ? '#1d2b1f' : '#111824';
      ctx.fillRect(0, 0, vw, vh);

      const cx = Math.round(camX);
      const cy = Math.round(camY);

      ctx.save();
      ctx.translate(-cx, -cy);

      const startX = Math.max(0, Math.floor(cx / TILE) - 1);
      const endX = Math.min(currentScene.width - 1, Math.ceil((cx + vw) / TILE) + 1);
      const startY = Math.max(0, Math.floor(cy / TILE) - 1);
      const endY = Math.min(currentScene.height - 1, Math.ceil((cy + vh) / TILE) + 1);

      // Capa de tiles
      for (let y = startY; y <= endY; y++) {
        for (let x = startX; x <= endX; x++) {
          const t = currentScene.tiles[y * currentScene.width + x];
          const tc = ns.Tiles.getTileCanvas(t);
          ctx.drawImage(tc, x * TILE, y * TILE);
        }
      }

      // Lista de entidades ordenadas por Y para profundidad 2D
      const drawables = [];

      // Props
      for (let i = 0; i < currentScene.props.length; i++) {
        const p = currentScene.props[i];
        if (p.x < startX - 1 || p.x > endX + 1 || p.y < startY - 1 || p.y > endY + 1) continue;
        drawables.push({
          sortY: (p.y + 1) * TILE - (p.solid ? 0 : 100),
          draw: function () {
            const pc = ns.Tiles.getPropCanvas(p.kind);
            ctx.drawImage(pc, p.x * TILE, p.y * TILE);
          }
        });
      }

      // NPCs
      for (let i = 0; i < currentScene.npcs.length; i++) {
        const npc = currentScene.npcs[i];
        const npx = npc.px !== undefined ? npc.px : npc.x * TILE;
        const npy = npc.py !== undefined ? npc.py : npc.y * TILE;
        drawables.push({
          sortY: npy + TILE,
          draw: function () {
            if (npc.spriteKind === 'dog' && ns.Character.drawDogSprite) {
              ns.Character.drawDogSprite(ctx, npc.dir, npc.frame || 0, npx, npy + 4);
            } else {
              if (!npc.sheet) npc.sheet = ns.Character.buildCharacterSheet(npc.config);
              ns.Character.drawCharacterFrame(ctx, npc.sheet, npc.dir, npc.frame || 0, npx - 2, npy - 16, 1.5);
            }
          }
        });
      }

      // Alumnos de entrada 07:00–08:00
      if (currentScene.isOutdoor && rushNPCs.length > 0) {
        for (let i = 0; i < rushNPCs.length; i++) {
          const rnpc = rushNPCs[i];
          drawables.push({
            sortY: rnpc.py + TILE,
            draw: function () {
              ns.Character.drawCharacterFrame(ctx, rnpc.sheet, rnpc.dir, rnpc.frame || 0, rnpc.px - 2, rnpc.py - 16, 1.5);
            }
          });
        }
      }

      // Guardia de seguridad de las 23:00
      if (guardSeq && guardSeq.npc) {
        const g = guardSeq.npc;
        drawables.push({
          sortY: g.py + TILE,
          draw: function () {
            ns.Character.drawCharacterFrame(ctx, g.sheet, g.dir, g.frame || 0, g.px - 2, g.py - 16, 1.5);
          }
        });
      }

      // Equipo de estudiantes rescatando al jugador dormido (0% sueño)
      if (passOutSeq && passOutSeq.rescuers.length > 0) {
        for (let i = 0; i < passOutSeq.rescuers.length; i++) {
          const r = passOutSeq.rescuers[i];
          drawables.push({
            sortY: r.py + TILE,
            draw: function () {
              ns.Character.drawCharacterFrame(ctx, r.sheet, r.dir, r.frame || 0, r.px - 2, r.py - 16, 1.5);
            }
          });
        }
      }

      // Jugador (acostado dormido si passOutSeq está activo)
      drawables.push({
        sortY: player.y + TILE,
        draw: function () {
          if (passOutSeq) {
            ctx.save();
            ctx.translate(Math.round(player.x + 16), Math.round(player.y + 18));
            ctx.rotate(-Math.PI / 2);
            ns.Character.drawCharacterFrame(ctx, playerSheet, DIR.DOWN, 0, -18, -24, 1.5);
            ctx.restore();
            // Zzz flotantes
            const bob = Math.sin(performance.now() / 240) * 4;
            ctx.font = 'bold 13px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#0f1722';
            ctx.fillText('Zzz', Math.round(player.x + 17), Math.round(player.y - 10 + bob));
            ctx.fillStyle = '#7ef5ff';
            ctx.fillText('Zzz', Math.round(player.x + 16), Math.round(player.y - 11 + bob));
          } else {
            ns.Character.drawCharacterFrame(ctx, playerSheet, player.dir, player.frame, player.x - 2, player.y - 16, 1.5);
          }
        }
      });

      drawables.sort(function (a, b) {
        return a.sortY - b.sortY;
      });
      for (let i = 0; i < drawables.length; i++) {
        drawables[i].draw();
      }

      // Transición día-noche y halos cálidos de faroles (ANTES de etiquetas y globos para legibilidad)
      if (clock && ns.Time) {
        const light = ns.Time.getLighting(clock.getMinutes(), currentScene.isOutdoor);
        if (light.alpha > 0.005) {
          ctx.fillStyle = 'rgba(' + light.r + ',' + light.g + ',' + light.b + ',' + light.alpha.toFixed(3) + ')';
          ctx.fillRect(cx, cy, vw, vh);
        }
        if (light.lampsOn && currentScene.isOutdoor) {
          for (let i = 0; i < currentScene.props.length; i++) {
            const p = currentScene.props[i];
            if (p.kind !== ns.PROP.LAMP) continue;
            if (p.x < startX - 3 || p.x > endX + 3 || p.y < startY - 3 || p.y > endY + 3) continue;
            const lx = p.x * TILE + 16;
            const ly = p.y * TILE + 8;
            const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 78);
            grad.addColorStop(0, 'rgba(255, 224, 128, 0.34)');
            grad.addColorStop(1, 'rgba(255, 224, 128, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(lx, ly, 78, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Etiquetas de puertas y edificios
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < currentScene.labels.length; i++) {
        const lbl = currentScene.labels[i];
        const lx = lbl.x * TILE;
        const ly = lbl.y * TILE;
        if (lx < cx - 180 || lx > cx + vw + 180 || ly < cy - 80 || ly > cy + vh + 80) continue;
        const lines = String(lbl.text).split('\n');
        const fontSize = lbl.size || 11;
        ctx.font = 'bold ' + fontSize + 'px "Courier New", monospace';
        let maxW = 0;
        for (let l = 0; l < lines.length; l++) {
          const w = ctx.measureText(lines[l]).width;
          if (w > maxW) maxW = w;
        }
        const padX = 5;
        const lineH = fontSize + 3;
        const boxW = Math.round(maxW + padX * 2);
        const boxH = Math.round(lines.length * lineH + 4);
        ctx.fillStyle = lbl.bg || 'rgba(12,18,28,0.82)';
        ctx.fillRect(Math.round(lx - boxW / 2), Math.round(ly - boxH / 2), boxW, boxH);
        ctx.fillStyle = lbl.color || '#ffffff';
        for (let l = 0; l < lines.length; l++) {
          const ty = ly - boxH / 2 + 2 + lineH * l + lineH / 2;
          ctx.fillText(lines[l], Math.round(lx), Math.round(ty));
        }
      }

      ctx.restore();

      // Globos de diálogo y etiquetas de actividad para NPCs cercanos
      ctx.save();
      ctx.translate(-cx, -cy);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const bubbleList = currentScene.npcs.slice();
      if (currentScene.isOutdoor && rushNPCs.length > 0) {
        for (let i = 0; i < rushNPCs.length; i++) bubbleList.push(rushNPCs[i]);
      }
      if (guardSeq && guardSeq.npc) bubbleList.push(guardSeq.npc);
      if (passOutSeq && passOutSeq.rescuers.length > 0) {
        for (let i = 0; i < passOutSeq.rescuers.length; i++) bubbleList.push(passOutSeq.rescuers[i]);
      }
      for (let i = 0; i < bubbleList.length; i++) {
        const npc = bubbleList[i];
        const npx = (npc.px !== undefined ? npc.px : npc.x * TILE) + TILE / 2;
        const npy = (npc.py !== undefined ? npc.py : npc.y * TILE) - 22;
        if (npx < cx - 120 || npx > cx + vw + 120 || npy < cy - 60 || npy > cy + vh + 60) continue;
        const distTiles = Math.hypot((npx - (player.x + TILE / 2)) / TILE, ((npy + 22) - player.y) / TILE);
        if (distTiles > 11) continue;

        const showProximity = !!(npc.proximityText && distTiles <= (npc.proximityRadius || 4));
        const showChatter = npc.chatter && npc.chatter.length > 0 && (npc.bubbleTimer || 0) < 2.8;
        if (showProximity || showChatter) {
          const phrase = showProximity
            ? npc.proximityText
            : npc.chatter[(npc.bubbleIdx || 0) % npc.chatter.length];
          ctx.font = 'bold 10px "Courier New", monospace';
          const tw = Math.ceil(ctx.measureText(phrase).width);
          const bw = tw + 12;
          const bh = 18;
          const bx = Math.round(npx - bw / 2);
          const by = Math.round(npy - bh - 4 + (npc.spriteKind === 'dog' ? 18 : 0));
          ctx.fillStyle = '#182230';
          ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
          ctx.fillStyle = '#fffdf5';
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = '#182230';
          ctx.fillRect(Math.round(npx - 3), by + bh, 6, 3);
          ctx.fillStyle = '#fffdf5';
          ctx.fillRect(Math.round(npx - 2), by + bh - 1, 4, 3);
          ctx.fillStyle = '#111827';
          ctx.fillText(phrase, Math.round(npx), Math.round(by + bh / 2));
        } else if (npc.activity) {
          ctx.font = 'bold 9px "Courier New", monospace';
          const tw = Math.ceil(ctx.measureText(npc.activity).width);
          const bw = tw + 8;
          const bh = 14;
          const bx = Math.round(npx - bw / 2);
          const by = Math.round(npy - bh + 2 + (npc.spriteKind === 'dog' ? 18 : 0));
          ctx.fillStyle = npc.role === 'professor' ? 'rgba(0, 74, 45, 0.86)' : 'rgba(15, 23, 34, 0.72)';
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = npc.role === 'professor' ? '#f5d76e' : '#e6eef8';
          ctx.fillText(npc.activity, Math.round(npx), Math.round(by + bh / 2));
        }
      }
      ctx.restore();

      // Clima exterior (nublado / lluvia de San Justo)
      if (clock && currentScene.isOutdoor && clock.getWeather) {
        const w = clock.getWeather();
        if (w.id === 'cloudy') {
          ctx.fillStyle = 'rgba(110, 130, 155, 0.08)';
          ctx.fillRect(0, 0, vw, vh);
        } else if (w.id === 'rain') {
          ctx.fillStyle = 'rgba(40, 65, 105, 0.16)';
          ctx.fillRect(0, 0, vw, vh);
          ctx.strokeStyle = 'rgba(175, 215, 255, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let r = 0; r < raindrops.length; r++) {
            const d = raindrops[r];
            ctx.moveTo(Math.round(d.x), Math.round(d.y));
            ctx.lineTo(Math.round(d.x - d.len * 0.25), Math.round(d.y + d.len));
          }
          ctx.stroke();
        }
      }

      if (transition && transition.alpha > 0) {
        ctx.fillStyle = 'rgba(0,0,0,' + transition.alpha.toFixed(3) + ')';
        ctx.fillRect(0, 0, vw, vh);
      }

      // Cinta destacada si estás dentro de tu aula asignada del ingreso
      if (academics && academics.isAssignedRoom(currentScene.id)) {
        const ac = academics.getState();
        const s = ac.currentSubject;
        const txt = ac.stage === 'exam_scheduled'
          ? ('★ EXAMEN DE ' + s.name.toUpperCase() + ' · DÍA ' + ac.examDay + ' 08:00 · Hablá con el profe o el pizarrón')
          : ('★ TU AULA · ' + s.name.toUpperCase() + ' (' + ac.classesAttended + '/' + ac.requiredClasses + ') · Hablá con el profe o el pizarrón');
        ctx.font = 'bold 11px "Courier New", monospace';
        const tw = Math.ceil(ctx.measureText(txt).width);
        const bx = Math.round(vw / 2 - (tw + 20) / 2);
        const by = 114;
        ctx.fillStyle = 'rgba(0, 74, 45, 0.92)';
        ctx.fillRect(bx, by, tw + 20, 22);
        ctx.strokeStyle = '#f5b82e';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, tw + 20, 22);
        ctx.fillStyle = '#f5d76e';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, Math.round(vw / 2), by + 11);
      }
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTime) / 1000));
      lastTime = ts;
      update(dt);
      render();
      requestAnimationFrame(loop);
    }

    function start() {
      resize();
      ensureNPCSheets(currentScene);
      snapCamera();
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(loop);
      window.addEventListener('resize', resize);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      if (cb.onSceneChange) {
        cb.onSceneChange(currentScene, getCampusPosition());
      }
    }

    function onKeyDown(e) {
      keys[e.code] = true;
      if (commuteSeq && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        finishBusCommute();
        return;
      }
      if (cb.onKey && cb.onKey(e)) return;
      if (!e.repeat && !inputLocked && (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter')) {
        if (triggerInteract()) {
          e.preventDefault();
        }
      }
    }

    function onKeyUp(e) {
      keys[e.code] = false;
    }

    return {
      start,
      setPlayerConfig,
      setInputLocked: function (locked) {
        inputLocked = locked;
        if (locked) {
          Object.keys(keys).forEach(function (k) { keys[k] = false; });
        }
      },
      setTouchDir: function (dir, pressed) {
        touchInput[dir] = pressed;
      },
      triggerInteract,
      fastTravel,
      getCurrentScene: function () { return currentScene; },
      getCampusPosition,
      getClockState: function () { return clock ? clock.getState() : null; },
      cycleTimeSpeed: function () {
        if (!clock) return 1;
        const s = clock.cycleSpeed();
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
        return s;
      },
      sleepToMorning: function () {
        if (!clock) return 0;
        const prevDay = clock.getDay();
        clock.sleepToMorning();
        const isNewDay = clock.getDay() > prevDay;
        warnedCurfewDay = -1;
        syncAcademicsAndNotify();
        let bonus = 0;
        if (needs) {
          const extra = (story && story.hasPerk('extra_allowance')) ? 1500 : 0;
          bonus = needs.sleepRecovery(isNewDay, extra);
          warnedLow = { hunger: false, energy: false, bladder: false };
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
        if (kovac && isNewDay) {
          kovac.pushDailyDM(clock.getDay());
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        saveGame(true);
        return bonus;
      },
      sleepToNextClassDay: function () {
        if (!clock || !academics) return 0;
        const st = academics.getState();
        const target = st.targetDay;
        if (!target || target <= clock.getDay()) return 0;
        const prevDay = clock.getDay();
        clock.sleepToDay(target);
        const daysSlept = clock.getDay() - prevDay;
        warnedCurfewDay = -1;
        let bonus = 0;
        if (needs) {
          const extra = (story && story.hasPerk('extra_allowance')) ? 1500 : 0;
          bonus = needs.sleepRecovery(daysSlept > 0, extra);
          warnedLow = { hunger: false, energy: false, bladder: false };
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
        if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        if (kovac && daysSlept > 0) {
          kovac.pushDailyDM(clock.getDay());
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        saveGame(true);
        return bonus;
      },
      reenrollCurrentSubject: function () {
        if (!academics || !clock) return false;
        const ok = academics.reenrollSubject(clock.getDay());
        if (ok && cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        return ok;
      },
      passHours: function (h) {
        if (!clock) return;
        const hrs = h || 1;
        clock.addMinutes(hrs * 60);
        syncAcademicsAndNotify();
        if (needs) {
          for (let i = 0; i < hrs; i++) needs.restHour();
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
      },
      getNeedsState: function () { return needs ? needs.getState() : null; },
      buyItem: function (shopType, itemId) {
        if (!needs) return { ok: false, reason: 'Sistema no disponible' };
        let discount = 1;
        if (shopType === 'kiosco_plaza' && story && story.hasPerk('plaza_discount')) discount = 0.75;
        else if ((shopType === 'buffet' || shopType === 'copiado') && story && story.hasPerk('discount')) discount = 0.75;
        const res = needs.buyItem(shopType, itemId, discount);
        if (res.ok) {
          if (story) {
            story.recordAction((shopType === 'buffet' || shopType === 'kiosco_plaza') ? 'bought_buffet' : 'bought_apunte', 1);
            syncQuestsAndNotify();
          }
          warnedLow.hunger = needs.getState().lowHunger;
          warnedLow.energy = needs.getState().lowEnergy;
          warnedLow.bladder = needs.getState().lowBladder;
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        return res;
      },
      goToCampusFromHome: function () {
        startBusCommute('to_unlam');
      },
      goToPlazaFromHome: function () {
        startBusCommute('plaza_san_justo');
      },
      completeInteractiveClass,
      triggerDailyEvent,
      getKovacState: getKovacSnapshot,
      markKovacRead: function () {
        if (kovac) {
          kovac.markAllRead();
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
      },
      likeKovacPost: function (postId) {
        if (!kovac) return { ok: false };
        const res = kovac.likePost(postId);
        if (res.ok && story && res.authorId && res.authorId !== 'player') {
          story.boostAffinity(res.authorId, 2);
          if (cb.onStoryUpdate) cb.onStoryUpdate(getStorySnapshot());
        }
        if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        return res;
      },
      publishKovacPost: function (templateIdx) {
        if (!kovac) return { ok: false, reason: 'KovacApp no disponible' };
        const res = kovac.publishPlayerPost(templateIdx, playerConfig.name || 'Estudiante', clock ? clock.getDay() : 1);
        if (res.ok) {
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          saveGame(true);
        }
        return res;
      },
      replyKovacDM: function (contactId, choiceIdx) {
        if (!kovac) return { ok: false, reason: 'KovacApp no disponible' };
        const res = kovac.replyDM(contactId, choiceIdx, clock ? clock.getDay() : 1);
        if (res.ok) {
          applyEffectBundle(res.effects);
          if (story) story.boostAffinity(contactId, 10);
          syncQuestsAndNotify();
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          saveGame(true);
        }
        return res;
      },
      pingKovacContact: function (contactId) {
        if (!kovac) return { ok: false, reason: 'KovacApp no disponible' };
        const res = kovac.pingContact(contactId, clock ? clock.getDay() : 1);
        if (res.ok) {
          if (story) story.boostAffinity(contactId, res.affinityBonus || 8);
          syncQuestsAndNotify();
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          saveGame(true);
        }
        return res;
      },
      getAcademicsState: function () { return academics ? academics.getState() : null; },
      previewLibrarySession: function () {
        if (!needs || !clock || !ns.Needs.computeLibrarySession) return null;
        return ns.Needs.computeLibrarySession(needs.getState(), clock.getMinutes());
      },
      studyInLibrary: function (subjectId) {
        if (!academics || !clock || !needs) return { ok: false, reason: 'Sistema no disponible' };
        const plan = ns.Needs.computeLibrarySession(needs.getState(), clock.getMinutes());
        if (!plan.canStudy) {
          return { ok: false, reason: plan.reason };
        }
        const nSt = needs.getState();
        const curSubj = academics.getState().subjects.find(function (s) { return s.id === subjectId; });
        const hasApunte = !!(nSt && curSubj && nSt.inventory.some(function (it) { return it.id === curSubj.apunteId; }));
        const boostedHours = (story && story.hasPerk('library_boost')) ? Math.round(plan.actualHours * 1.2 * 10) / 10 : plan.actualHours;
        const res = academics.studyInLibrary(subjectId, hasApunte, boostedHours);
        if (res.ok) {
          clock.addMinutes(plan.durationMin);
          needs.applyLibraryCost(plan.cost, plan.limitingStat);
          if (story) {
            story.recordAction('studied_library', plan.actualHours);
            grantAchievement('library_rat');
            syncQuestsAndNotify();
          }
          warnedLow.hunger = needs.getState().lowHunger;
          warnedLow.energy = needs.getState().lowEnergy;
          warnedLow.bladder = needs.getState().lowBladder;
          syncAcademicsAndNotify();
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
          if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
          if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
          res.plan = plan;
          res.hoursStudied = plan.actualHours;
        }
        return res;
      },
      finishExam: function (correctCount, totalQuestions) {
        if (!academics || !clock) return null;
        const res = academics.submitExam(correctCount, totalQuestions, clock.getDay());
        clock.addMinutes(90);
        if (needs) {
          needs.advance(90, { isRunning: false, isNight: false });
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        if (cb.onClockUpdate) cb.onClockUpdate(clock.getState());
        if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        if (res && res.graduated) grantAchievement('ingreso_grad');
        syncQuestsAndNotify();
        saveGame(true);
        return res;
      },
      drinkMate: function () {
        if (!needs || !needs.drinkMate) return { ok: false, reason: 'Sistema no disponible' };
        const res = needs.drinkMate();
        if (res.ok) {
          ns.Audio.playInteract();
          grantAchievement('mate_lover');
          warnedLow.hunger = needs.getState().lowHunger;
          warnedLow.energy = needs.getState().lowEnergy;
          warnedLow.bladder = needs.getState().lowBladder;
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        return res;
      },
      getStoryState: getStorySnapshot,
      saveGame,
      loadSavedGame: function () {
        if (!ns.Save) return false;
        const data = ns.Save.load();
        if (!data) return false;
        return importSaveData(data);
      },
      resetNewGame,
      stayInApartment: function () {
        if (currentScene.id === 'departamento') {
          player.x = 7 * TILE;
          player.y = 9 * TILE;
          player.dir = DIR.UP;
          player.frame = 0;
          ignorePortalTile = { tx: 7, ty: 9 };
          portalCooldown = 0.25;
        }
      }
    };
  }

  ns.createEngine = createEngine;
})(window.UNLaM);
