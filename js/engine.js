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
    let gameOverTriggered = false;
    let photoFlashAlpha = 0;
    let liucaSeq = null;
    let guestLeaveSeq = null; // { npc, goalX, goalY, onComplete }
    const floatingEmotes = [];

    function startGuestDeparture(npc, goodbyeText, doorX, doorY, onDone) {
      if (!npc || guestLeaveSeq) return;
      npc.sitting = false;
      npc.proximityText = goodbyeText || '¡Chau! La pasé genial, nos vemos 👋';
      npc.proximityRadius = 14;
      npc.interactionKind = null;
      guestLeaveSeq = {
        npc,
        goalX: doorX * TILE,
        goalY: doorY * TILE,
        onComplete: onDone || null
      };
    }

    function checkMoneyAndLoveMilestones() {
      if (needs && needs.getState().money >= 25000) {
        grantAchievement('millionaire_student');
      }
      if (story) {
        const st = getStorySnapshot();
        if (st && st.companions && st.companions.some(function (c) { return (c.romance || 0) >= 80; })) {
          grantAchievement('true_love');
        }
      }
    }

    const SOCIAL_APPEARANCES = {
      miziano: { gender: 'male', config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'rect', topStyle: 'hoodie', topColor: 'charcoal', backpack: true } },
      mica: { gender: 'female', config: { hairStyle: 'bangs', hairColor: 'brown', topStyle: 'unlam_jacket', topColor: 'unlam', backpack: true } },
      nahu: { gender: 'male', config: { hairStyle: 'curly', hairColor: 'black', topStyle: 'tshirt', topColor: 'navy', backpack: true } },
      lucia: { gender: 'female', config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'jeans' } },
      kovac: { gender: 'male', config: { hairStyle: 'curly', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'unlam', bottomStyle: 'jeans' } },
      brenda: { gender: 'female', config: { hairStyle: 'wavy', hairColor: 'red', topStyle: 'shirt', topColor: 'mustard', bottomStyle: 'jeans' } },
      gabo: { gender: 'male', config: { hairStyle: 'short', hairColor: 'dkbrown', glasses: 'round', topStyle: 'shirt', topColor: 'navy', bottomStyle: 'jeans' } }
    };

    function spawnEmote(x, y, text) {
      floatingEmotes.push({ x, y, text, timer: 1.4 });
    }

    function makeDynamicSocialNPC(compId, x, y, opts) {
      const def = story && story.getCompanionDef ? story.getCompanionDef(compId) : null;
      const app = SOCIAL_APPEARANCES[compId] || SOCIAL_APPEARANCES.miziano;
      const o = opts || {};
      const baseCfg = ns.Character && ns.Character.defaultCharacter ? ns.Character.defaultCharacter(app.gender) : {};
      const cfg = Object.assign({}, baseCfg, app.config);
      return {
        isDynamicSocial: true,
        storyId: compId,
        kovacId: compId,
        x, y,
        px: x * TILE,
        py: y * TILE,
        dir: o.dir !== undefined ? o.dir : DIR.DOWN,
        idleDir: o.dir !== undefined ? o.dir : DIR.DOWN,
        name: def ? def.name : compId,
        role: 'student',
        activity: o.activity || '💬 Visitando',
        proximityRadius: o.proximityRadius || 4,
        proximityText: o.proximityText || null,
        chatter: o.chatter || null,
        interactionKind: o.interactionKind || null,
        dialog: o.dialog || '¡Qué buen plan!',
        config: cfg,
        sheet: ns.Character.buildCharacterSheet(cfg),
        frame: 0,
        bubbleTimer: 0,
        bubbleIdx: 0
      };
    }

    function planHangout(kind, compId) {
      if (!story || !clock) return false;
      const day = clock.getDay();
      const targetId = compId || 'miziano';
      const def = story.getCompanionDef ? story.getCompanionDef(targetId) : null;
      if (!def) return false;
      returnStack.length = 0;
      if (kind === 'friend_house') {
        story.setFriendHouseHost(targetId);
        transitionTo('casa_amigo', { x: 7, y: 8, dir: DIR.UP });
        return true;
      }
      if (kind === 'home_guest') {
        story.setHomeGuest(targetId, day);
        transitionTo('departamento', { x: 7, y: 8, dir: DIR.UP });
        return true;
      }
      if (kind === 'biblioteca') {
        story.scheduleMeetup('biblioteca', targetId, day);
        transitionTo('biblioteca', { x: 10, y: 13, dir: DIR.UP });
        return true;
      }
      if (kind === 'plaza') {
        story.scheduleMeetup('plaza', targetId, day);
        transitionTo('plaza_san_justo', { x: 17, y: 15, dir: DIR.LEFT });
        return true;
      }
      if (kind === 'bar') {
        story.scheduleMeetup('bar', targetId, day);
        transitionTo('bar_san_justo', { x: 8, y: 10, dir: DIR.UP });
        return true;
      }
      if (kind === 'arcade') {
        story.scheduleMeetup('arcade', targetId, day);
        transitionTo('arcade_san_justo', { x: 9, y: 11, dir: DIR.UP });
        return true;
      }
      if (kind === 'shopping') {
        story.scheduleMeetup('shopping', targetId, day);
        transitionTo('shopping_san_justo', { x: 10, y: 12, dir: DIR.UP });
        return true;
      }
      if (kind === 'parque') {
        story.scheduleMeetup('parque', targetId, day);
        transitionTo('parque_san_justo', { x: 11, y: 13, dir: DIR.UP });
        return true;
      }
      return false;
    } // { phase: 'six_seven'|'notice'|'approach'|'dialogue', timer, liuca, girl, roomTitle }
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

    function clearAllInputs() {
      Object.keys(keys).forEach(function (k) { keys[k] = false; });
      touchInput.up = false;
      touchInput.down = false;
      touchInput.left = false;
      touchInput.right = false;
      touchInput.run = false;
    }

    function getViewportSize() {
      const vv = window.visualViewport;
      return {
        w: Math.round(vv ? vv.width : window.innerWidth),
        h: Math.round(vv ? vv.height : window.innerHeight)
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = getViewportSize();
      const w = vp.w;
      const h = vp.h;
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
      guestLeaveSeq = null;
      next.npcs = (next.npcs || []).filter(function (n) { return !n.isDynamicSocial; });
      if (story && clock) {
        const curDay = clock.getDay();
        if (next.id === 'departamento') {
          const guest = story.getHomeGuest(curDay);
          if (guest) {
            next.npcs.push(makeDynamicSocialNPC(guest.id, 8, 6, {
              dir: DIR.LEFT,
              activity: '🏠 De visita',
              interactionKind: 'home_guest',
              proximityText: '¡Qué lindo tu depto!',
              dialog: '¡Gracias por invitarme a tu depto! ¿Qué hacemos?'
            }));
          }
          if (story.hasPet && story.hasPet()) {
            next.npcs.push({
              isDynamicSocial: true,
              x: 4, y: 6, px: 4 * TILE, py: 6 * TILE,
              dir: DIR.DOWN,
              name: 'Michi (Tu Gatito)',
              role: 'pet',
              spriteKind: 'cat',
              interactionKind: 'pet_home_cat',
              activity: '🧡 En casa',
              proximityRadius: 3.5,
              proximityText: 'Miau~ *prrrr*',
              chatter: ['Miau~', '*prrrr*'],
              frame: 0,
              bubbleTimer: 0,
              bubbleIdx: 0,
              dialog: 'Miau~ Michi ronronea feliz en tu departamento.'
            });
          }
        } else if (next.id === 'estacion_san_justo') {
          if (story.hasPet && story.hasPet()) {
            next.npcs = next.npcs.filter(function (n) { return n.spriteKind !== 'cat'; });
          }
        } else if (next.id === 'casa_amigo') {
          const host = story.getFriendHouseHost();
          if (host) {
            next.npcs.push(makeDynamicSocialNPC(host.id, 6, 6, {
              dir: DIR.DOWN,
              activity: '📚 Estudiando juntos',
              interactionKind: 'friend_house_host',
              proximityText: '¡Ponete cómodo/a, arranquemos!',
              dialog: '¡Bienvenido/a a casa! Vamos a meterle a la mesa de estudio.'
            }));
          }
        } else if (next.id === 'biblioteca') {
          const meetup = story.getActiveMeetup(curDay);
          if (meetup && meetup.kind === 'biblioteca') {
            next.npcs.push(makeDynamicSocialNPC(meetup.companionId, 12, 10, {
              dir: DIR.UP,
              activity: '📚 Juntada!',
              interactionKind: 'meetup_biblioteca',
              proximityText: '¡Llegaste a la juntada de Biblioteca!',
              dialog: '¡Qué bien que pudiste venir a la juntada!'
            }));
            const buddyId = meetup.companionId === 'mica' ? 'miziano' : 'mica';
            next.npcs.push(makeDynamicSocialNPC(buddyId, 13, 10, {
              dir: DIR.UP,
              activity: '📚 Juntada!',
              interactionKind: 'meetup_biblioteca',
              dialog: '¡Ya abrimos todos los apuntes para repasar en grupo!'
            }));
          }
        } else if (next.id === 'plaza_san_justo') {
          const meetup = story.getActiveMeetup(curDay);
          if (meetup && meetup.kind === 'plaza') {
            next.npcs.push(makeDynamicSocialNPC(meetup.companionId, 15, 14, {
              dir: DIR.RIGHT,
              activity: '🌳 Salida Plaza!',
              interactionKind: 'meetup_plaza',
              proximityText: '¡Qué lindo plan venir a la Plaza!',
              dialog: '¡Qué bueno cortar un rato en Plaza San Martín!'
            }));
          }
        } else if (next.id === 'bar_san_justo') {
          const meetup = story.getActiveMeetup(curDay);
          if (meetup && meetup.kind === 'bar' && !meetup.done) {
            const barGuest = makeDynamicSocialNPC(meetup.companionId, 10, 7, {
              dir: DIR.UP,
              activity: '🍕 ¡Cita!',
              interactionKind: 'meetup_bar',
              proximityText: '¡Qué pinta tiene la pizza acá!',
              dialog: '¡Qué buen lugar elegiste para comer pizza!'
            });
            barGuest.sitting = true;
            next.npcs.push(barGuest);
          }
        } else if (next.id === 'arcade_san_justo') {
          const meetup = story.getActiveMeetup(curDay);
          if (meetup && meetup.kind === 'arcade' && !meetup.done) {
            next.npcs.push(makeDynamicSocialNPC(meetup.companionId, 11, 8, {
              dir: DIR.LEFT,
              activity: '🕹️ ¡Salida Arcade!',
              interactionKind: 'meetup_arcade',
              proximityText: '¡Qué buena idea venir al Arcade San Justo!',
              dialog: '¡Vamos a romperla en Caza-Bugs y Trivia!'
            }));
          }
        } else if (next.id === 'shopping_san_justo') {
          const meetup = story.getActiveMeetup(curDay);
          if (meetup && meetup.kind === 'shopping' && !meetup.done) {
            next.npcs.push(makeDynamicSocialNPC(meetup.companionId, 8, 9, {
              dir: DIR.RIGHT,
              activity: '🛍️ ¡Cita Shopping!',
              interactionKind: 'meetup_shopping',
              proximityText: '¡Qué lindo venir al Shopping juntos!',
              dialog: '¿Vemos el estreno del Cine o damos una vuelta por el Patio?'
            }));
          }
        } else if (next.id === 'parque_san_justo') {
          const meetup = story.getActiveMeetup(curDay);
          if (meetup && meetup.kind === 'parque' && !meetup.done) {
            next.npcs.push(makeDynamicSocialNPC(meetup.companionId, 8, 8, {
              dir: DIR.RIGHT,
              activity: '🌳 ¡Picnic Parque!',
              interactionKind: 'meetup_parque',
              proximityText: '¡Qué lindo día para picnic en el Parque!',
              dialog: '¡Traje mates y ganas de ver el freestyle!'
            }));
          }
        }
      }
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
      player.moving = false;
      ignorePortalTile = { tx: sx, ty: sy };
      portalCooldown = next.id === 'departamento' ? 0.5 : 0.3;
      clearAllInputs();
      if (dailyEventTimer) {
        clearTimeout(dailyEventTimer);
        dailyEventTimer = null;
      }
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
      if (next.id === 'shopping_san_justo' && story) {
        story.recordAction('visited_shopping', 1);
        syncQuestsAndNotify();
      }
      if (next.id === 'estacion_san_justo' && story) {
        story.recordAction('visited_estacion', 1);
        triggerDailyChallenge('dc_explore');
        syncQuestsAndNotify();
      }
      if (next.id === 'parque_san_justo' && story) {
        triggerDailyChallenge('dc_explore');
      }
      if (next.id === 'plaza_san_justo' || next.id === 'bar_san_justo' || next.id === 'arcade_san_justo' || next.id === 'shopping_san_justo') {
        triggerDailyChallenge('dc_explore');
      }
      if ((next.id === 'campus_exterior' || next.id === 'plaza_san_justo' || next.id === 'bar_san_justo' || next.id === 'arcade_san_justo' || next.id === 'shopping_san_justo' || next.id === 'estacion_san_justo' || next.id === 'parque_san_justo') && clock && story) {
        const curDay = clock.getDay();
        const curZone = ns.Story.getSceneZone ? ns.Story.getSceneZone(next.id) : null;
        const hasPendingChapter = !!(story.getNextPendingChapter && story.getNextPendingChapter(curDay, curZone));
        const dailyInfo = story.getDailyEvent ? story.getDailyEvent(curDay, curZone) : null;
        const hasPendingDaily = !!(dailyInfo && !dailyInfo.done && dailyInfo.event);
        if (hasPendingChapter || hasPendingDaily) {
          if (dailyEventTimer) clearTimeout(dailyEventTimer);
          dailyEventTimer = setTimeout(function () {
            dailyEventTimer = null;
            if (!gameOverTriggered && !inputLocked && !transition && !commuteSeq && !passOutSeq && !guardSeq) {
              if (!triggerNextChapter()) {
                triggerDailyEvent();
              }
            }
          }, 650);
        }
      }
    }

    function transitionTo(sceneId, opts) {
      if (transition) return;
      if (dailyEventTimer) {
        clearTimeout(dailyEventTimer);
        dailyEventTimer = null;
      }
      clearAllInputs();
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
        clearAllInputs();
        player.moving = false;
        player.frame = 0;
        ignorePortalTile = { tx: tp.tx, ty: tp.ty };
        portalCooldown = 0.45;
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
                bestNpc.interactionKind === 'home_guest' ? '🏠 Pasar el rato con ' + bestNpc.name :
                bestNpc.interactionKind === 'friend_house_host' ? '📚 Estudiar con ' + bestNpc.name :
                bestNpc.interactionKind === 'meetup_biblioteca' ? '📚 Arrancar juntada en Biblioteca' :
                bestNpc.interactionKind === 'meetup_plaza' ? '🌳 Disfrutar la Plaza juntos' :
                bestNpc.interactionKind === 'meetup_bar' ? '🍕 Compartir pizza juntos' :
                bestNpc.interactionKind === 'meetup_arcade' ? '🕹️ Jugar en el Arcade juntos' :
                bestNpc.interactionKind === 'meetup_shopping' ? '🛍️ Disfrutar el Shopping juntos' :
                bestNpc.interactionKind === 'bar_tano' ? '🍕 Pizza / Turno laboral · Tano' :
                bestNpc.interactionKind === 'arcade_reflex' ? '🕹️ Jugar Caza-Bugs DIIT' :
                bestNpc.interactionKind === 'arcade_trivia' ? '🧠 Jugar Trivia UNLaM' :
                bestNpc.interactionKind === 'arcade_memory' ? '🃏 Jugar Memotest de Fórmulas' :
                bestNpc.interactionKind === 'arcade_rhythm' ? '🎵 Jugar Ritmo en el Andén' :
                bestNpc.interactionKind === 'arcade_truco' ? '🃏 Jugar Truco Argentino' :
                bestNpc.interactionKind === 'freestyle_battle' ? '🎤 Batalla de Freestyle' :
                bestNpc.interactionKind === 'bank_atm' ? '🏦 Banco UNLaM · Plazo Fijo +8%' :
                bestNpc.interactionKind === 'meetup_parque' ? '🌳 Picnic en el Parque' :
                bestNpc.interactionKind === 'adopt_pet' ? '🐱 Adoptar a Michi' :
                bestNpc.interactionKind === 'pet_home_cat' ? '🧡 Mimar a Michi' :
                bestNpc.interactionKind === 'club_office' ? '🏅 Clubes UNLaM · Prof. Laura' :
                bestNpc.interactionKind === 'shopping_cinema' ? '🎬 Ver estreno · Cine San Justo' :
                bestNpc.interactionKind === 'shopping_wheel' ? '🎡 Girar Ruleta gratis' :
                bestNpc.storyId ? 'Social · ' + bestNpc.name :
                bestNpc.action === 'shop' ? 'Comprar · ' + bestNpc.name :
                bestNpc.action === 'study' ? 'Estudiar en Biblioteca' :
                bestNpc.action === 'workout' ? 'Entrenar (Buff En Forma)' :
                bestNpc.action === 'radio_gig' ? 'Columna en vivo · FM 89.1' :
                bestNpc.action === 'polo_gig' ? 'Desafío Dev · Polo Tec.' :
                bestNpc.action === 'theater_show' ? 'Función / Extra · Teatro' :
                bestNpc.action === 'americas_talk' ? 'Charla abierta · Américas' :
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
            if (prop.kind === ns.PROP.COLLECTIBLE_PIN && story && prop.interact.pinId && story.hasPin(prop.interact.pinId)) {
              continue;
            }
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
                    prop.interact.action === 'collect_pin' ? 'Agarrar Pin UNLaM' :
                    prop.interact.action === 'workout' ? 'Entrenar (Buff En Forma)' :
                    prop.interact.action === 'radio_gig' ? 'Columna en vivo · FM 89.1' :
                    prop.interact.action === 'polo_gig' ? 'Desafío Dev · Polo Tec.' :
                    prop.interact.action === 'minigame_hoops' ? '🏀 Jugar Tiros Libres' :
                    prop.interact.action === 'minigame_penalty' ? '⚽ Patear Penales' :
                    prop.interact.action === 'minigame_arcade' ? '🕹️ Jugar Caza-Bugs DIIT' :
                    prop.interact.action === 'minigame_trivia' ? '🧠 Jugar Trivia UNLaM' :
                    prop.interact.action === 'minigame_truco' ? '🃏 Mesa de Truco Argentino' :
                    prop.interact.action === 'freestyle_battle' ? '🎤 Batalla de Freestyle' :
                    prop.interact.action === 'shopping_cinema' ? '🎬 Cine San Justo' :
                    prop.interact.action === 'shopping_wheel' ? '🎡 Ruleta del Shopping' :
                    prop.interact.action === 'theater_show' ? '🎭 Teatro Universidad' :
                    prop.interact.action === 'americas_talk' ? '🎤 Charla abierta' :
                    prop.interact.action === 'home_pc' ? '💻 Tu PC · Estudiar / Bazar' :
                    prop.interact.action === 'friend_house_study' ? '📚 Estudiar en grupo' :
                    prop.interact.action === 'friend_house_snack' ? '🥪 Picar algo gratis' :
                    'Ver ' + prop.interact.title,
              action: isClassBoard ? 'attend_class' : (prop.interact.action || null),
              shop: prop.interact.shop || null,
              pinId: prop.interact.pinId || null,
              workoutKind: prop.interact.workoutKind || null
            };
          }
        }
      }
      return null;
    }

    function getRunSummary() {
      const acSt = academics ? academics.getState() : null;
      const stSt = getStorySnapshot();
      const grades = (acSt && acSt.grades) || {};
      return {
        day: clock ? clock.getDay() : 1,
        passedCount: Object.keys(grades).length,
        totalSubjects: acSt ? acSt.subjects.length : 3,
        grades,
        achievementsCount: stSt ? (stSt.unlockedCount || 0) : 0,
        achievementsTotal: stSt && stSt.achievements ? stSt.achievements.length : 32,
        chaptersDone: stSt ? (stSt.chaptersDoneCount || 0) : 0,
        chaptersTotal: stSt ? (stSt.chaptersTotal || 10) : 10,
        money: needs ? needs.getState().money : 0
      };
    }

    function triggerGameOver(goInfo) {
      if (gameOverTriggered) return;
      gameOverTriggered = true;
      inputLocked = true;
      keys.clear();
      if (dailyEventTimer) {
        clearTimeout(dailyEventTimer);
        dailyEventTimer = null;
      }
      if (ns.Audio && ns.Audio.playGameOver) ns.Audio.playGameOver();
      if (ns.Save) ns.Save.clear();
      if (cb.onGameOver) {
        cb.onGameOver(goInfo || (academics && academics.getState().gameOver) || { reason: 'absences', subject: { name: 'Ingreso' }, absences: 5, maxAbsences: 4 }, getRunSummary());
      }
    }

    function syncAcademicsAndNotify() {
      if (!academics || !clock) return;
      const events = academics.syncSchedule(clock.getDay(), clock.getMinutes());
      if (events && events.length > 0) {
        if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        const last = events[events.length - 1];
        if (last.gameOver || last.disqualified || (academics.isGameOver && academics.isGameOver())) {
          triggerGameOver(last.gameOverInfo || academics.getState().gameOver);
        } else if (cb.onBanner) {
          cb.onBanner('⚠ Falta registrada · ' + last.subject.name, 'Faltas: ' + last.absences + '/' + last.maxAbsences + ' · Próxima clase: Día ' + academics.getState().nextClassDay + ' (08:00–12:00)');
        }
      }
    }

    function getStoryContext() {
      const scId = currentScene ? currentScene.id : 'departamento';
      return {
        day: clock ? clock.getDay() : 1,
        sceneId: scId,
        sceneZone: (ns.Story && ns.Story.getSceneZone) ? ns.Story.getSceneZone(scId) : 'campus',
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
        checkMoneyAndLoveMilestones();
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

    function triggerDailyChallenge(type) {
      if (!story || !clock || !story.completeDailyChallenge) return;
      const res = story.completeDailyChallenge(type, clock.getDay());
      if (!res) return;
      const total = res.reward + res.bonusAll;
      if (needs) {
        needs.addMoney(total);
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
      }
      awardXP(15);
      if (res.allThreeNow) grantAchievement('daily_hat_trick');
      if (cb.onBanner) {
        cb.onBanner(
          res.allThreeNow ? '🎯 ¡HAT-TRICK DIARIO (3/3)!' : ('🎯 Desafío cumplido (' + res.doneCount + '/3)'),
          res.completed.icon + ' ' + res.completed.label + ' · +$' + total
        );
      }
      if (cb.onStoryUpdate) cb.onStoryUpdate(getStorySnapshot());
    }

    function awardXP(amount) {
      if (!story || !story.addXP) return;
      const res = story.addXP(amount);
      if (res && res.leveledUp) {
        const bonus = 1500 * res.levelsGained;
        if (needs) {
          needs.addMoney(bonus);
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        if (ns.Audio && ns.Audio.playAchievement) ns.Audio.playAchievement();
        if (cb.onBanner) {
          cb.onBanner('⭐ ¡Subiste a Nivel ' + res.level + '!', res.title + ' · Beca +$' + bonus);
        }
        if (res.level >= 5) grantAchievement('unlam_legend');
      }
    }

    function triggerNextChapter() {
      if (!story || !clock || !cb.onChoiceDialogue || !story.getNextPendingChapter) return false;
      const d = clock.getDay();
      const zone = (ns.Story && ns.Story.getSceneZone && currentScene) ? ns.Story.getSceneZone(currentScene.id) : null;
      const ch = story.getNextPendingChapter(d, zone);
      if (!ch) return false;
      const curMoney = needs ? needs.getState().money : 0;
      const totalCh = (ns.Story && ns.Story.STORY_CHAPTERS) ? ns.Story.STORY_CHAPTERS.length : 15;
      ns.Audio.playInteract();
      cb.onChoiceDialogue({
        speaker: ch.icon + ' Cap. ' + ch.num + '/' + totalCh + ' · ' + ch.title + ' (' + ch.speaker + ')',
        text: ch.text,
        choices: ch.choices.map(function (c, idx) {
          return {
            idx,
            label: c.label,
            locked: !!(c.requiresMoney && curMoney < c.requiresMoney)
          };
        })
      }, function (choiceIdx) {
        const res = story.resolveChapter(ch.id, choiceIdx);
        if (!res) return;
        applyEffectBundle(res.effects);
        if (res.kovacPost && kovac) {
          kovac.addSystemPost(res.kovacPost.authorId, res.kovacPost.text, d);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        if (res.chaptersCompletedCount >= 5) grantAchievement('story_master');
        awardXP(35);
        syncQuestsAndNotify();
        saveGame(true);
        if (cb.onInteract) {
          cb.onInteract(ch.icon + ' Cap. ' + ch.num + ' · ' + ch.title, res.reply);
        }
      });
      return true;
    }

    function triggerDailyEvent() {
      if (!story || !clock || !cb.onChoiceDialogue) return false;
      const d = clock.getDay();
      const zone = (ns.Story && ns.Story.getSceneZone && currentScene) ? ns.Story.getSceneZone(currentScene.id) : null;
      const info = story.getDailyEvent(d, zone);
      if (!info || info.done || !info.event) return false;
      const ev = info.event;
      ns.Audio.playInteract();
      cb.onChoiceDialogue({
        speaker: ev.icon + ' Evento del Día ' + d + ' · ' + ev.title,
        text: ev.text,
        choices: ev.choices.map(function (ch, idx) {
          return { idx, label: ch.label, locked: false };
        })
      }, function (choiceIdx) {
        const res = story.resolveDailyEvent(d, choiceIdx, zone);
        if (!res) return;
        applyEffectBundle(res.effects);
        if (res.dailyEventsCount >= 3) grantAchievement('daily_survivor');
        awardXP(15);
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
      gameOverTriggered = false;
      guardSeq = null;
      passOutSeq = null;
      commuteSeq = null;
      liucaSeq = null;
      guestLeaveSeq = null;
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
      if (academics && academics.isGameOver && academics.isGameOver()) {
        triggerGameOver(academics.getState().gameOver);
      }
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
          gameOver: null,
          librarySessions: { matematica: 0, geometria: 0, seminario: 0 },
          classNotesScore: { matematica: 0, geometria: 0, seminario: 0 },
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
      gameOverTriggered = false;
      inputLocked = false;
      guardSeq = null;
      passOutSeq = null;
      commuteSeq = null;
      liucaSeq = null;
      guestLeaveSeq = null;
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

      if (acState.stage === 'game_over' || acState.stage === 'disqualified') {
        triggerGameOver(acState.gameOver);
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
              cb.onInteract('Hoy no hay cursada', 'La próxima clase de ' + access.subject.name + ' es el Día ' + access.nextClassDay + ' de 08:00 a 12:00 (se cursa cada 2 días). ¡Aprovechá para ir a la Biblioteca o vivir un capítulo de la historia!');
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
            if (needs && needs.hasUpgrade('reloj_smart')) session.extraExerciseSec = 12;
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
          if (needs && needs.hasUpgrade('reloj_smart')) {
            access.timeLimitSec += 12;
            access.hasSmartWatch = true;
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
      if (story) {
        if (story.hasClub('prog')) {
          academics.addTutorBoost(res.subject.id, 2);
          if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        }
        const stRes = story.recordProductiveDay(day);
        if (stRes.reached5) grantAchievement('streak_5');
        awardXP(30);
        triggerDailyChallenge('dc_study');
      }
      if (res.examJustScheduled && kovac) {
        kovac.addSystemPost('mica', '¡Completaste las ' + res.required + ' clases de ' + res.subject.name + '! Nos vemos en el examen del Día ' + res.examDay + ' 📝', day);
      }
      if (kovac && cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
      syncQuestsAndNotify();
      saveGame(true);
      ns.Audio.playInteract();

      if (!performance) {
        if (res.examJustScheduled && cb.onInteract) {
          cb.onInteract(
            '📝 ¡Cursada completa! (' + res.classesAttended + '/' + res.required + ')',
            'Completaste las ' + res.required + ' clases de ' + res.subject.name + '. Tu examen es el Día ' + res.examDay + ' a las 08:00 en ' + res.subject.roomLabel + '.'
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
        const eatRes = needs.eatHome();
        let refilledMsg = '';
        if (hadMateBefore && prevCharges < 3) {
          needs.refillMate();
          refilledMsg = ' · Termo recargado (3/3)';
        }
        const cafeMsg = eatRes && eatRes.hadCafetera ? ' · +30% energía (Cafetera)' : '';
        warnedLow.hunger = false;
        if (eatRes && eatRes.hadCafetera) warnedLow.energy = false;
        ns.Audio.playInteract();
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        if (cb.onBanner) cb.onBanner('🍳 Comiste en casa', 'Hambre recuperada (+45%)' + cafeMsg + refilledMsg);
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
        const day = clock ? clock.getDay() : 1;
        const notices = [
          '📌 Recordatorio DIIT: Las clases del Ingreso (Matemática, Geometría y Seminario) son 6 clases de 08:00 a 12:00 cada 2 días. Máximo 4 faltas (si superás 4 o desaprobás un examen, ¡se termina la partida!).',
          '📶 Chisme en Económicas: Dicen que un chico llamado Fabri descubrió que el Wi-Fi de Dirección de Alumnos es ideal para jugar al Injustice 2.',
          '🧉 Nuevo en el Buffet: ¡Llegó el Termo y Mate UNLaM! Se recarga gratis en los dispensers de agua caliente del campus.',
          '🕹️ ¡Abrió el Arcade & Ciber San Justo en Peatonal Arieta! Tiene Caza-Bugs DIIT, Trivia UNLaM, regalos y Auriculares Noise-Canceling.',
          '🐶 Se busca dueño o galletitas: Firulais anda paseando por la explanada sur. Si lo acariciás una vez al día te levanta el ánimo (+10% energía).',
          w.icon + ' Pronóstico para hoy en San Justo: ' + w.label + '. ¡La UNLaM cierra a las 23:00!',
          '⚠️ Aviso: PCS sigue siendo materia filtro (firmado: Miziano Tesiano).'
        ];
        if (cb.onChoiceDialogue && story && story.getDailyJobs) {
          const canJob = story.canDoActivity('job', day);
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: target.speaker || 'Cartelera UNLaM',
            text: '¿Querés leer los avisos o tomar una changa del día?',
            choices: [
              { idx: 0, label: '📌 Leer avisos y chismes del campus', locked: false },
              {
                idx: 1,
                label: canJob ? '💼 Tablón de Changas del día (ganar plata extra)' : '💼 Ya hiciste tu changa de hoy (volvé mañana)',
                locked: !canJob
              }
            ]
          }, function (mIdx) {
            if (mIdx === 0) {
              const msg = notices[noticeIdx % notices.length];
              noticeIdx += 1;
              cb.onInteract(target.speaker || 'Cartelera UNLaM', msg);
              return;
            }
            if (!canJob) return;
            const jobs = story.getDailyJobs(day);
            const jIdxPicked = function (jIdx) {
              const picked = jobs[jIdx] || jobs[0];
              story.markActivityDone('job', day);
              story.recordAction('job_done', 1);
              const effCopy = Object.assign({}, picked.effects);
              if (effCopy.money && needs && needs.hasUpgrade('powerbank')) {
                effCopy.money = Math.round(effCopy.money * 1.25);
              }
              applyEffectBundle(effCopy);
              if (picked.effects && picked.effects.affinityAll) {
                ['miziano', 'mica', 'nahu', 'lucia', 'kovac', 'brenda', 'gabo'].forEach(function (cid) {
                  story.boostAffinity(cid, picked.effects.affinityAll);
                });
              }
              const sNow = getStorySnapshot();
              if (sNow && sNow.jobsCompleted >= 3) grantAchievement('campus_hustler');
              awardXP(20);
              triggerDailyChallenge('dc_study');
              syncQuestsAndNotify();
              saveGame(true);
              cb.onInteract(picked.icon + ' ' + picked.title, picked.reply + (needs && needs.hasUpgrade('powerbank') ? ' (⚡ +25% Powerbank)' : ''));
            };
            cb.onChoiceDialogue({
              speaker: '💼 Tablón de Changas · Día ' + day,
              text: 'Elegí un encargo rápido para hacer hoy:',
              choices: jobs.map(function (jb, idx) {
                return { idx, label: jb.icon + ' ' + jb.title + ' (' + jb.desc + ')', locked: false };
              })
            }, jIdxPicked);
          });
          return true;
        }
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
      if ((target.action === 'minigame_hoops' || target.action === 'minigame_penalty') && cb.onStartMinigame) {
        ns.Audio.playInteract();
        cb.onStartMinigame(target.action === 'minigame_penalty' ? 'penalty' : 'hoops');
        return true;
      }
      if ((target.action === 'minigame_arcade' || target.action === 'minigame_trivia') && cb.onStartArcade) {
        ns.Audio.playInteract();
        cb.onStartArcade(target.action === 'minigame_trivia' ? 'trivia' : 'reflex');
        return true;
      }
      if (target.action === 'minigame_truco' && cb.onStartArcade) {
        ns.Audio.playInteract();
        cb.onStartArcade('truco');
        return true;
      }
      if (target.action === 'freestyle_battle' && story && clock && cb.onChoiceDialogue) {
        const day = clock.getDay();
        if (!story.canDoActivity('freestyle', day)) {
          ns.Audio.playClick();
          cb.onInteract('Klan (Freestyler)', '¡Ya rompiste el mic hoy! Volvé mañana para otra batalla.');
          return true;
        }
        const rounds = [
          { line: '“En la 620 me subo rumbo a la UNLaM,”', opts: ['“y con el grupo firme apruebo sin drama”', '“me gusta la lluvia y el helado de crema”', '“me compro una pizza en el bar de la esquina”'], ans: 0 },
          { line: '“Saliendo de Arieta con la compu y el mate,”', opts: ['“voy caminando solo mirando el paisaje”', '“en el parcial meto diez y nadie me abate”', '“tengo mucha hambre y poco tiempo”'], ans: 1 },
          { line: '“Desde el andén hasta el patio del DIIT,”', opts: ['“cada código compila y la rompo aquí”', '“tengo sueño temprano y me voy a dormir”', '“el profe explica rápido en el pizarrón”'], ans: 0 }
        ];
        let rIdx = 0;
        let score = 0;
        const askRound = function () {
          const r = rounds[rIdx];
          cb.onChoiceDialogue({
            speaker: '🎤 Freestyle vs Klan · Ronda ' + (rIdx + 1) + '/3',
            text: r.line + ' ¿Qué barra tirás?',
            choices: r.opts.map(function (o, i) { return { idx: i, label: o, locked: false }; })
          }, function (pick) {
            if (pick === r.ans) score += 1;
            rIdx += 1;
            if (rIdx < rounds.length) {
              askRound();
            } else {
              story.markActivityDone('freestyle', day);
              triggerDailyChallenge('dc_game');
              if (score >= 2) {
                story.recordAction('freestyle_win', 1);
                applyEffectBundle({ money: 2200, energy: 20, minutes: 25 });
                grantAchievement('freestyle_king');
                awardXP(25);
                if (kovac) {
                  kovac.addSystemPost('klan_free', '¡Tremenda batalla en Parque San Justo! Me clavaron ' + score + '/3 barras 🔥🎤', day);
                  if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
                }
                syncQuestsAndNotify();
                saveGame(true);
                cb.onInteract('Klan (Freestyler)', '¡WOOO! El parque gritó tus rimas (' + score + '/3). Ganaste +$2.200 y +20% energía.');
              } else {
                applyEffectBundle({ energy: 8, minutes: 20 });
                saveGame(true);
                cb.onInteract('Klan (Freestyler)', '¡Buena onda igual (' + score + '/3)! Practicá las rimas y volvé mañana.');
              }
            }
          });
        };
        ns.Audio.playInteract();
        askRound();
        return true;
      }
      if (target.action === 'shopping_cinema' && story && clock) {
        const day = clock.getDay();
        const canMovie = story.canDoActivity('cinema', day);
        const canAfford = !needs || needs.getState().money >= 2200;
        if (!canMovie) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('🎬 Cine San Justo', 'Ya fuiste al estreno de hoy. ¡Mañana cambia la cartelera!');
          return true;
        }
        if (cb.onChoiceDialogue) {
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '🎬 Cine San Justo',
            text: '¡Estreno en cartelera! ¿Querés sacar entrada?',
            choices: [
              { idx: 0, label: '🎟️ Ver película (-$2.200, +45% energía, 90 min)', locked: !canAfford },
              { idx: 1, label: 'Quizás más tarde', locked: false }
            ]
          }, function (idx) {
            if (idx !== 0) return;
            story.markActivityDone('cinema', day);
            story.recordAction('movie_watched', 1);
            applyEffectBundle({ money: -2200, energy: 45, minutes: 90 });
            grantAchievement('movie_buff');
            if (kovac) {
              kovac.addSystemPost('sofi_cine', '¡Sala llena en Cine San Justo hoy! Tremendo estreno 🎬🍿', day);
              if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
            }
            syncQuestsAndNotify();
            saveGame(true);
            cb.onInteract('Sofi (Boletería Cine)', '¡Qué peliculón! Saliste renovado/a y de buen humor (+45% energía).');
          });
          return true;
        }
      }
      if (target.action === 'shopping_wheel' && story && clock) {
        const day = clock.getDay();
        if (!story.canDoActivity('wheel', day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('🎡 Ruleta del Shopping', 'Ya usaste tu tirada gratis de hoy. ¡Volvé mañana!');
          return true;
        }
        story.markActivityDone('wheel', day);
        const roll = Math.floor(Math.random() * 4);
        let msg = '';
        if (roll === 0) {
          applyEffectBundle({ money: 2500 });
          msg = '🎉 ¡Cayó en PREMIO MAYOR! Ganaste +$2.500.';
        } else if (roll === 1) {
          applyEffectBundle({ money: 1200, energy: 20 });
          msg = '✨ ¡Genial! Ganaste +$1.200 y un voucher de café (+20% energía).';
        } else if (roll === 2 && needs && needs.grantGift) {
          needs.grantGift('peluche_shopping');
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
          msg = '🧸 ¡INCREÍBLE! ¡Te ganaste un Peluche del Shopping GRATIS para regalar!';
        } else {
          applyEffectBundle({ tutorPts: 4 });
          msg = '📚 ¡Ganaste un cuadernillo bonus! (+4 pts comprensión para tu materia).';
        }
        if (ns.Audio.playAchievement) ns.Audio.playAchievement();
        saveGame(true);
        if (cb.onInteract) cb.onInteract('🎡 ¡Ruleta del Shopping!', msg);
        return true;
      }
      if (target.action === 'theater_show' && story && clock) {
        const day = clock.getDay();
        if (!story.canDoActivity('theater', day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('🎭 Teatro Universidad', 'Ya participaste en la función de hoy. ¡Mañana hay nueva obra!');
          return true;
        }
        if (cb.onChoiceDialogue) {
          const canTicket = !needs || needs.getState().money >= 1000;
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '🎭 Teatro Universidad',
            text: '¡Función especial de hoy! ¿Qué preferís hacer?',
            choices: [
              { idx: 0, label: '🎟️ Ver la obra (-$1.000, +35% energía, 45 min)', locked: !canTicket },
              { idx: 1, label: '🎬 Actuar de extra (+$1.800, -10% energía, 50 min)', locked: false },
              { idx: 2, label: 'Pasar en otro momento', locked: false }
            ]
          }, function (idx) {
            if (idx === 2) return;
            story.markActivityDone('theater', day);
            grantAchievement('theater_star');
            if (idx === 0) {
              applyEffectBundle({ money: -1000, energy: 35, minutes: 45 });
              cb.onInteract('Prof. Marcelo', '¡Qué obra increíble! Saliste renovado/a y de excelente humor (+35% energía).');
            } else {
              applyEffectBundle({ money: 1800, energy: -10, minutes: 50 });
              if (kovac) {
                kovac.addSystemPost('lucia', '¡Estuvo genial el elenco de hoy en el Teatro Universidad! 🎭✨', day);
                if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
              }
              cb.onInteract('Prof. Marcelo', '¡Brillante actuación de extra! Acá tenés tu cachet de +$1.800.');
            }
            saveGame(true);
          });
          return true;
        }
      }
      if (target.action === 'americas_talk' && story && clock) {
        const day = clock.getDay();
        if (!story.canDoActivity('americas', day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('🎤 Salón de las Américas', 'Ya asististe a la charla abierta de hoy. ¡Volvé mañana!');
          return true;
        }
        if (cb.onChoiceDialogue) {
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '🎤 Salón de las Américas',
            text: 'Arranca la jornada abierta para ingresantes. ¿Te quedás a escuchar?',
            choices: [
              { idx: 0, label: '📝 Asistir (40 min → +1h Biblioteca y +3 pts comprensión)', locked: false },
              { idx: 1, label: 'Quizás mañana', locked: false }
            ]
          }, function (idx) {
            if (idx !== 0) return;
            story.markActivityDone('americas', day);
            grantAchievement('scholar_talk');
            const cs = academics ? academics.getCurrentSubject() : null;
            if (cs && academics) {
              academics.studyInLibrary(cs.id, false, 1);
              academics.addTutorBoost(cs.id, 3);
              if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
            }
            applyEffectBundle({ energy: -6, minutes: 40 });
            saveGame(true);
            cb.onInteract('Dra. Elena Gómez', '¡Excelente participación! Te llevaste +1h de Biblioteca y +3 pts de comprensión para ' + (cs ? cs.name : 'tus materias') + '.');
          });
          return true;
        }
      }
      if (target.action === 'home_pc' && needs && story && clock) {
        const day = clock.getDay();
        const hasNb = needs.hasUpgrade('notebook');
        const canStudyHome = hasNb && story.canDoActivity('home_study', day);
        if (cb.onChoiceDialogue) {
          ns.Audio.playClick();
          cb.onChoiceDialogue({
            speaker: '💻 Tu PC · MIeL & Bazar Online',
            text: '¿Qué querés abrir en tu escritorio?',
            choices: [
              {
                idx: 0,
                label: hasNb
                  ? (canStudyHome ? '📚 Estudiar en casa (1h → +1.5h Biblio y +2 pts)' : '📚 Ya estudiaste desde casa hoy')
                  : '🔒 Estudiar en casa (Requiere Notebook de Feria Arieta)',
                locked: !canStudyHome
              },
              { idx: 1, label: '🛒 Feria & Bazar Arieta Online (Mejoras depto/bici)', locked: false }
            ]
          }, function (idx) {
            if (idx === 1 && cb.onOpenShop) {
              cb.onOpenShop('bazar_arieta');
              return;
            }
            if (idx === 0 && canStudyHome) {
              story.markActivityDone('home_study', day);
              const cs = academics ? academics.getCurrentSubject() : null;
              const hpBonus = needs.hasUpgrade('auriculares') ? 1.25 : 1;
              const studyH = Math.round(1.5 * hpBonus * 10) / 10;
              if (cs && academics) {
                academics.studyInLibrary(cs.id, false, studyH);
                academics.addTutorBoost(cs.id, 2);
                if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
              }
              applyEffectBundle({ energy: -8, hunger: -5, minutes: 60 });
              if (story) {
                const stRes = story.recordProductiveDay(day);
                if (stRes.reached5) grantAchievement('streak_5');
              }
              saveGame(true);
              cb.onInteract('💻 Notebook de Estudio', '¡Aprovechaste 1 hora estudiando desde casa! (+' + studyH + 'h Biblioteca y +2 pts comprensión' + (hpBonus > 1 ? ' · 🎧 +25%' : '') + ').');
            }
          });
          return true;
        }
      }
      if (target.action === 'friend_house_snack' && needs) {
        needs.adjustStats({ hunger: 25, energy: 8 });
        warnedLow.hunger = needs.getState().lowHunger;
        ns.Audio.playInteract();
        if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        if (cb.onBanner) cb.onBanner('🥪 ¡Algo para picar!', 'Hambre +25% · Energía +8%');
        return true;
      }
      if (target.action === 'friend_house_study' && story && clock && academics) {
        const day = clock.getDay();
        const host = story.getFriendHouseHost();
        if (!story.canStudyAtFriendHouse(day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('🏡 Casa de ' + (host ? host.shortName : 'tu amigo'), 'Ya hicieron una sesión intensa de estudio acá hoy. ¡Mañana pueden seguir!');
          return true;
        }
        story.markFriendHouseStudied(day);
        const cs = academics.getCurrentSubject();
        if (cs) {
          academics.studyInLibrary(cs.id, true, 2);
          academics.addTutorBoost(cs.id, 5);
          if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
        }
        if (host) {
          story.boostAffinity(host.id, 18);
          story.boostRomance(host.id, 10);
        }
        applyEffectBundle({ energy: -18, hunger: -18, minutes: 90 });
        grantAchievement('friend_house_study');
        if (kovac && host) {
          kovac.addSystemPost(host.id, '¡Tremenda sesión de estudio hoy en casa! Ya casi estamos listos para el examen 📚✨', day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        syncQuestsAndNotify();
        saveGame(true);
        if (cb.onInteract) cb.onInteract('📚 ¡Estudio en grupo!', 'Estudiaste 90 min en lo de ' + (host ? host.name : 'tu amigo') + ': +2h Biblioteca, +5 pts comprensión, +18 afinidad y +10 romance.');
        return true;
      }
      if (target.action === 'sit_desk' && cb.onInteract) {
        ns.Audio.playClick();
        cb.onInteract(target.speaker || 'Pupitre', target.text || 'Te sentaste un rato a repasar tus apuntes.');
        return true;
      }
      if (target.action === 'collect_pin' && target.pinId && story) {
        const res = story.collectPin(target.pinId);
        if (res.ok) {
          const reward = 800 + (res.completedAll ? 5000 : 0);
          if (needs) {
            needs.addMoney(reward);
            if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
          }
          if (ns.Audio && ns.Audio.playAchievement) ns.Audio.playAchievement();
          if (res.count >= 4) grantAchievement('pin_hunter');
          syncQuestsAndNotify();
          saveGame(true);
          if (cb.onBanner) {
            cb.onBanner(
              '🏅 ¡Pin UNLaM encontrado! (' + res.count + '/' + res.total + ')',
              (res.completedAll ? '¡COMPLETASTE LA COLECCIÓN! Bonus +$' : 'Recompensa: +$') + reward
            );
          }
        }
        return true;
      }
      if (target.action === 'workout' && story && clock) {
        const day = clock.getDay();
        if (!story.canDoActivity('workout', day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('💪 Ya entrenaste hoy', 'Tu buff "En Forma" ya está activo por hoy (35% menos gasto de hambre y energía).');
          return true;
        }
        if (cb.onChoiceDialogue) {
          ns.Audio.playInteract();
          const isSwim = target.workoutKind === 'swim' || currentScene.id === 'natatorio';
          cb.onChoiceDialogue({
            speaker: isSwim ? '🏊 Natatorio UNLaM' : '🏋️ Gimnasio J. M. Fangio',
            text: isSwim ? '¿Querés nadar 45 min en la pileta climatizada?' : '¿Querés entrenar 45 min en el Box de Entrenamiento?',
            choices: [
              { idx: 0, label: '💪 Sí (-12% energía, -14% hambre → Buff "En Forma" hoy)', locked: false },
              { idx: 1, label: 'Quizás más tarde', locked: false }
            ]
          }, function (idx) {
            if (idx !== 0) return;
            story.markActivityDone('workout', day);
            applyEffectBundle({ energy: -12, hunger: -14, minutes: 45 });
            grantAchievement('gym_bro');
            saveGame(true);
            if (cb.onBanner) cb.onBanner('💪 ¡En Forma!', 'Hoy gastás 35% menos hambre y energía al caminar/correr.');
          });
          return true;
        }
      }
      if (target.action === 'radio_gig' && story && clock) {
        const day = clock.getDay();
        if (!story.canDoActivity('radio', day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('🎙️ Radio Universidad FM 89.1', 'Ya participaste en la columna de hoy. ¡Volvé mañana al aire!');
          return true;
        }
        if (cb.onChoiceDialogue) {
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '🎙️ Radio Universidad · FM 89.1',
            text: '¡Luz roja encendida! ¿Qué columna querés hacer hoy al aire?',
            choices: [
              { idx: 0, label: '💻 Cómo sobrevivir al ingreso del DIIT (+$2.200)', locked: false },
              { idx: 1, label: '🌳 Crónica de la tarde en Plaza San Justo (+$1.800)', locked: false },
              { idx: 2, label: '☕ Top 3 tips para no dormirse en clase (+$2.600)', locked: false }
            ]
          }, function (idx) {
            const payouts = [2200, 1800, 2600];
            const titles = ['supervivencia en el DIIT', 'la tarde en Plaza San Justo', 'tips para no dormirse'];
            let pay = payouts[idx] || 2000;
            if (needs && needs.hasUpgrade('powerbank')) pay = Math.round(pay * 1.25);
            story.markActivityDone('radio', day);
            story.boostAffinity('lucia', 8);
            applyEffectBundle({ money: pay, energy: -8, minutes: 35 });
            grantAchievement('radio_star');
            if (kovac) {
              kovac.addSystemPost('lucia', '¡Qué temazo en FM 89.1 hoy sobre ' + (titles[idx] || titles[0]) + '! 🎙️', day);
              if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
            }
            saveGame(true);
            if (cb.onInteract) cb.onInteract('Matías (Locutor)', '¡Excelente al aire! La audiencia se re prendió. Acá tenés tu pago de +$' + pay + ' (+8 afinidad con Lucía).');
          });
          return true;
        }
      }
      if (target.action === 'polo_gig' && story && clock) {
        const day = clock.getDay();
        if (!story.canDoActivity('polo', day)) {
          ns.Audio.playClick();
          if (cb.onInteract) cb.onInteract('💻 Polo Tecnológico', 'Ya completaste el desafío dev de hoy. ¡Mañana habrá uno nuevo!');
          return true;
        }
        if (cb.onChoiceDialogue) {
          const puzzles = [
            { q: 'En binario, ¿qué número decimal representa 1010?', opts: ['8', '10', '12'], ans: 1 },
            { q: '¿Qué estructura sigue el orden LIFO (último en entrar, primero en salir)?', opts: ['Cola (Queue)', 'Pila (Stack)', 'Lista'], ans: 1 },
            { q: 'Si un arreglo tiene índices 0..4, ¿cuántos elementos contiene?', opts: ['4', '5', '6'], ans: 1 },
            { q: 'En lógica booleana, ¿cuánto da (true && false) || true?', opts: ['true', 'false', 'null'], ans: 0 },
            { q: '¿Cuál es el resultado de 17 % 5 (operador módulo)?', opts: ['1', '2', '3'], ans: 1 }
          ];
          const pz = puzzles[day % puzzles.length];
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '💻 Desafío Dev · Polo Tecnológico',
            text: pz.q,
            choices: pz.opts.map(function (o, i) { return { idx: i, label: o, locked: false }; })
          }, function (idx) {
            story.markActivityDone('polo', day);
            const ok = idx === pz.ans;
            let pay = ok ? 2500 : 800;
            if (needs && needs.hasUpgrade('powerbank')) pay = Math.round(pay * 1.25);
            const tPts = (ok ? 4 : 2) + (story.hasClub('prog') ? 2 : 0);
            applyEffectBundle({ money: pay, energy: -10, minutes: 45, tutorPts: tPts });
            grantAchievement('polo_dev');
            if (kovac && ok) {
              kovac.addSystemPost('miziano', '¡Crack! Resolviste el desafío dev del Polo Tecnológico 💻🔥', day);
              if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
            }
            saveGame(true);
            if (cb.onInteract) {
              cb.onInteract(
                'Julián (Dev)',
                ok
                  ? '¡Compiló y pasó todos los tests! Cobrás +$2.500 y sumaste +4 pts de comprensión.'
                  : 'Casi, pero igual aprendiste un montón. Cobrás +$800 y sumaste +2 pts de comprensión.'
              );
            }
          });
          return true;
        }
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
        // Kira, Lucho, Mili, Mora & El Cabezón (Arcade / Trivia / Memotest / Ritmo / Truco)
        if (target.npc && (target.npc.interactionKind === 'arcade_reflex' || target.npc.interactionKind === 'arcade_trivia' || target.npc.interactionKind === 'arcade_memory' || target.npc.interactionKind === 'arcade_rhythm' || target.npc.interactionKind === 'arcade_truco') && cb.onStartArcade) {
          ns.Audio.playInteract();
          const mKind = target.npc.interactionKind === 'arcade_trivia' ? 'trivia' :
                        target.npc.interactionKind === 'arcade_memory' ? 'memory' :
                        target.npc.interactionKind === 'arcade_rhythm' ? 'rhythm' :
                        target.npc.interactionKind === 'arcade_truco' ? 'truco' : 'reflex';
          cb.onStartArcade(mKind);
          return true;
        }
        // Banco UNLaM · Plazo Fijo Estudiantil (+8% diario)
        if (target.npc && target.npc.interactionKind === 'bank_atm' && needs && cb.onChoiceDialogue) {
          const nSt = needs.getState();
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '🏦 Banco UNLaM · Plazo Fijo (+8%/día)',
            text: 'Billetera: ' + nSt.moneyFormatted + ' · Plazo Fijo: ' + nSt.bankBalanceFormatted + ' · Interés ganado: $' + (nSt.bankInterestEarned || 0),
            choices: [
              { idx: 0, label: '💵 Depositar $2.000', locked: nSt.money < 2000 },
              { idx: 1, label: '💰 Depositar $5.000', locked: nSt.money < 5000 },
              { idx: 2, label: '🏧 Retirar todo el Plazo Fijo', locked: (nSt.bankBalance || 0) <= 0 }
            ]
          }, function (bIdx) {
            let res = null;
            if (bIdx === 0) res = needs.bankDeposit(2000);
            else if (bIdx === 1) res = needs.bankDeposit(5000);
            else res = needs.bankWithdraw();
            if (res && res.ok) {
              if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
              saveGame(true);
              const msg = bIdx === 2
                ? 'Retiraste ' + ns.Needs.formatMoney(res.amount) + ' a tu billetera.'
                : 'Depositaste ' + ns.Needs.formatMoney(res.amount) + '. ¡Cada mañana te suma +8%!';
              cb.onInteract('Esteban (Banco UNLaM)', msg + ' Saldo Plazo Fijo: ' + ns.Needs.formatMoney(res.bankBalance) + '.');
            }
          });
          return true;
        }
        // Batalla de Freestyle (Klan en Parque San Justo)
        if (target.npc && target.npc.interactionKind === 'freestyle_battle' && story && clock && cb.onChoiceDialogue) {
          const day = clock.getDay();
          if (!story.canDoActivity('freestyle', day)) {
            ns.Audio.playClick();
            cb.onInteract('Klan (Freestyler)', '¡Ya rompiste el mic hoy! Volvé mañana para otra batalla.');
            return true;
          }
          const rounds = [
            { line: '“En la 620 me subo rumbo a la UNLaM,”', opts: ['“y con el grupo firme apruebo sin drama”', '“me gusta la lluvia y el helado de crema”', '“me compro una pizza en el bar de la esquina”'], ans: 0 },
            { line: '“Saliendo de Arieta con la compu y el mate,”', opts: ['“voy caminando solo mirando el paisaje”', '“en el parcial meto diez y nadie me abate”', '“tengo mucha hambre y poco tiempo”'], ans: 1 },
            { line: '“Desde el andén hasta el patio del DIIT,”', opts: ['“cada código compila y la rompo aquí”', '“tengo sueño temprano y me voy a dormir”', '“el profe explica rápido en el pizarrón”'], ans: 0 }
          ];
          let rIdx = 0;
          let score = 0;
          const askR = function () {
            const r = rounds[rIdx];
            cb.onChoiceDialogue({
              speaker: '🎤 Freestyle vs Klan · Ronda ' + (rIdx + 1) + '/3',
              text: r.line + ' ¿Qué barra tirás?',
              choices: r.opts.map(function (o, i) { return { idx: i, label: o, locked: false }; })
            }, function (pick) {
              if (pick === r.ans) score += 1;
              rIdx += 1;
              if (rIdx < rounds.length) askR();
              else {
                story.markActivityDone('freestyle', day);
                triggerDailyChallenge('dc_game');
                if (score >= 2) {
                  story.recordAction('freestyle_win', 1);
                  applyEffectBundle({ money: 2200, energy: 20, minutes: 25 });
                  grantAchievement('freestyle_king');
                  awardXP(25);
                  if (kovac) {
                    kovac.addSystemPost('klan_free', '¡Tremenda batalla en Parque San Justo! Me clavaron ' + score + '/3 barras 🔥🎤', day);
                    if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
                  }
                  syncQuestsAndNotify();
                  saveGame(true);
                  cb.onInteract('Klan (Freestyler)', '¡WOOO! El parque gritó tus rimas (' + score + '/3). Ganaste +$2.200 y +20% energía.');
                } else {
                  applyEffectBundle({ energy: 8, minutes: 20 });
                  saveGame(true);
                  cb.onInteract('Klan (Freestyler)', '¡Buena onda igual (' + score + '/3)! Practicá las rimas y volvé mañana.');
                }
              }
            });
          };
          ns.Audio.playInteract();
          askR();
          return true;
        }
        // Picnic en Parque San Justo
        if (target.npc && target.npc.interactionKind === 'meetup_parque' && story) {
          const day = clock ? clock.getDay() : 1;
          const pkGuest = target.npc;
          const mu = story.getActiveMeetup(day);
          if (!mu || mu.done) {
            ns.Audio.playClick();
            cb.onInteract(pkGuest.name, '¡Qué buen picnic metimos hoy en el Parque!');
            return true;
          }
          story.completeMeetup(day);
          story.boostAffinity(mu.companionId, 22);
          const rRes = story.boostRomance(mu.companionId, 20);
          if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
          checkMoneyAndLoveMilestones();
          applyEffectBundle({ energy: 25, hunger: 25, minutes: 45 });
          triggerDailyChallenge('dc_social');
          spawnEmote(pkGuest.px + 16, pkGuest.py - 26, '🌳');
          if (kovac) {
            kovac.addSystemPost(mu.companionId, '¡Tardaza de mates, chori y truco en Parque San Justo! 🌳🧉', day);
            if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          }
          syncQuestsAndNotify();
          saveGame(true);
          cb.onInteract(pkGuest.name, '¡Qué paz este picnic en el Parque! (+22 afinidad, +20 romance, +25% energía/hambre).', function () {
            startGuestDeparture(pkGuest, '¡Chau! Hermosa tarde en el Parque 🌳', 11, 14, function () {
              if (cb.onBanner) cb.onBanner('👋 ' + pkGuest.name.split(' ')[0] + ' se despidió', 'Picnic en Parque San Justo completado.');
            });
          });
          return true;
        }
        // Adopción de Michi en Estación San Justo
        if (target.npc && target.npc.interactionKind === 'adopt_pet' && story) {
          if (story.hasPet && story.hasPet()) {
            ns.Audio.playClick();
            cb.onInteract('Don Raúl (Refugio)', '¡Qué alegría saber que Michi ya está calentito en tu depto!');
            return true;
          }
          const canAdopt = !needs || needs.getState().money >= 3000;
          if (cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            cb.onChoiceDialogue({
              speaker: '🐱 Refugio de Estación San Justo',
              text: 'Michi busca una familia que lo cuide. Con $3.000 cubrís vacunas y comida para llevártelo a tu departamento.',
              choices: [
                { idx: 0, label: '🧡 Adoptar a Michi (-$3.000 · energía diaria en casa)', locked: !canAdopt },
                { idx: 1, label: 'Volver otro día', locked: false }
              ]
            }, function (idx) {
              if (idx !== 0) return;
              applyEffectBundle({ money: -3000 });
              story.adoptPet('Michi');
              currentScene.npcs = currentScene.npcs.filter(function (n) { return n.spriteKind !== 'cat'; });
              grantAchievement('pet_parent');
              awardXP(30);
              if (kovac) {
                kovac.addSystemPost('mora_tren', '¡Qué hermoso gesto! Adoptaron a Michi en Estación San Justo 🐱🧡', clock ? clock.getDay() : 1);
                if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
              }
              syncQuestsAndNotify();
              saveGame(true);
              cb.onInteract('Don Raúl (Refugio)', '¡Gracias de corazón! Ya te espera ronroneando en tu departamento.');
            });
            return true;
          }
        }
        // Mimar a Michi en casa
        if (target.npc && target.npc.interactionKind === 'pet_home_cat' && story && clock) {
          const day = clock.getDay();
          spawnEmote(target.npc.px + 16, target.npc.py - 20, '🧡');
          if (ns.Audio && ns.Audio.playSwish) ns.Audio.playSwish();
          if (story.canDoActivity('pet_cat', day)) {
            story.markActivityDone('pet_cat', day);
            applyEffectBundle({ energy: 18 });
            cb.onInteract('Michi (Tu Gatito)', 'Miau~ *prrrr* Michi se acurruca cerca tuyo (+18% energía).');
          } else {
            cb.onInteract('Michi (Tu Gatito)', '*prrrr* Michi sigue durmiendo feliz en el piso.');
          }
          return true;
        }
        // Prof. Laura · Clubes Extracurriculares UNLaM
        if (target.npc && target.npc.interactionKind === 'club_office' && story && cb.onChoiceDialogue) {
          const curClub = story.getClub();
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: '🏅 Prof. Laura · Clubes UNLaM',
            text: curClub
              ? 'Actualmente estás en ' + curClub.icon + ' ' + curClub.name + '. ¿Querés cambiar de club?'
              : '¡Elegí tu Club Extracurricular! Cada uno te da una ventaja pasiva distinta:',
            choices: ns.Story.CLUBS.map(function (cl, i) {
              return { idx: i, label: cl.icon + ' ' + cl.shortName + ' — ' + cl.desc, locked: false };
            })
          }, function (cIdx) {
            const chosen = ns.Story.CLUBS[cIdx] || ns.Story.CLUBS[0];
            story.setClub(chosen.id);
            grantAchievement('club_member');
            syncQuestsAndNotify();
            saveGame(true);
            cb.onInteract('Prof. Laura', '¡Bienvenido/a al ' + chosen.icon + ' ' + chosen.name + '! Ya tenés activo: ' + chosen.desc);
          });
          return true;
        }
        // Cine & Ruleta en Shopping San Justo (NPCs Sofi & Beto)
        if (target.npc && target.npc.interactionKind === 'shopping_cinema' && story && clock) {
          const day = clock.getDay();
          const canMovie = story.canDoActivity('cinema', day);
          const canAfford = !needs || needs.getState().money >= 2200;
          if (!canMovie) {
            ns.Audio.playClick();
            cb.onInteract('Sofi (Boletería Cine)', 'Ya fuiste al estreno de hoy. ¡Mañana hay nueva película!');
            return true;
          }
          if (cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            cb.onChoiceDialogue({
              speaker: '🎬 Cine San Justo · Sofi',
              text: target.npc.dialog,
              choices: [
                { idx: 0, label: '🎟️ Sacar entrada (-$2.200, +45% energía, 90 min)', locked: !canAfford },
                { idx: 1, label: 'Otro día', locked: false }
              ]
            }, function (idx) {
              if (idx !== 0) return;
              story.markActivityDone('cinema', day);
              story.recordAction('movie_watched', 1);
              applyEffectBundle({ money: -2200, energy: 45, minutes: 90 });
              grantAchievement('movie_buff');
              if (kovac) {
                kovac.addSystemPost('sofi_cine', '¡Sala llena en Cine San Justo hoy! Tremendo estreno 🎬🍿', day);
                if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
              }
              syncQuestsAndNotify();
              saveGame(true);
              cb.onInteract('Sofi (Boletería Cine)', '¡A disfrutar! (+45% energía).');
            });
            return true;
          }
        }
        if (target.npc && target.npc.interactionKind === 'shopping_wheel' && story && clock) {
          const day = clock.getDay();
          if (!story.canDoActivity('wheel', day)) {
            ns.Audio.playClick();
            cb.onInteract('Beto (Ruleta Shopping)', 'Ya giraste la ruleta hoy. ¡Volvé mañana por otra tirada gratis!');
            return true;
          }
          story.markActivityDone('wheel', day);
          const roll = Math.floor(Math.random() * 4);
          let msg = '';
          if (roll === 0) {
            applyEffectBundle({ money: 2500 });
            msg = '🎉 ¡PREMIO MAYOR! Ganaste +$2.500.';
          } else if (roll === 1) {
            applyEffectBundle({ money: 1200, energy: 20 });
            msg = '✨ ¡Ganaste +$1.200 y un café (+20% energía)!';
          } else if (roll === 2 && needs && needs.grantGift) {
            needs.grantGift('peluche_shopping');
            if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
            msg = '🧸 ¡GANASTE un Peluche del Shopping GRATIS para regalar!';
          } else {
            applyEffectBundle({ tutorPts: 4 });
            msg = '📚 ¡Ganaste un cuadernillo bonus! (+4 pts comprensión).';
          }
          if (ns.Audio.playAchievement) ns.Audio.playAchievement();
          saveGame(true);
          cb.onInteract('🎡 ¡Ruleta del Shopping!', msg);
          return true;
        }
        // Cita en San Justo Shopping
        if (target.npc && target.npc.interactionKind === 'meetup_shopping' && story) {
          const day = clock ? clock.getDay() : 1;
          const shopGuest = target.npc;
          const mu = story.getActiveMeetup(day);
          if (!mu || mu.done) {
            ns.Audio.playClick();
            cb.onInteract(shopGuest.name, '¡Qué buen paseo nos dimos hoy por el Shopping!');
            return true;
          }
          story.completeMeetup(day);
          story.recordAction('movie_watched', 1);
          story.boostAffinity(mu.companionId, 25);
          const rRes = story.boostRomance(mu.companionId, 25);
          if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
          checkMoneyAndLoveMilestones();
          applyEffectBundle({ energy: 30, minutes: 60 });
          grantAchievement('movie_buff');
          spawnEmote(shopGuest.px + 16, shopGuest.py - 26, '🛍️');
          if (kovac) {
            kovac.addSystemPost(mu.companionId, '¡Tremenda tarde de cine y compras en San Justo Shopping! 🎬🛍️❤️', day);
            if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          }
          syncQuestsAndNotify();
          saveGame(true);
          cb.onInteract(shopGuest.name, '¡La pasé increíble en el Shopping con vos! (+25 afinidad, +25 romance, +30% energía).', function () {
            startGuestDeparture(shopGuest, '¡Chau! Hermosa tarde en el Shopping 🛍️', 10, 13, function () {
              if (cb.onBanner) cb.onBanner('👋 ' + shopGuest.name.split(' ')[0] + ' se despidió', 'Salida a San Justo Shopping completada.');
            });
          });
          return true;
        }
        // Salida al Arcade & Ciber San Justo
        if (target.npc && target.npc.interactionKind === 'meetup_arcade' && story) {
          const day = clock ? clock.getDay() : 1;
          const arcGuest = target.npc;
          const mu = story.getActiveMeetup(day);
          if (!mu || mu.done) {
            ns.Audio.playClick();
            cb.onInteract(arcGuest.name, '¡Qué buena partida nos echamos hoy en el Arcade!');
            return true;
          }
          story.completeMeetup(day);
          story.boostAffinity(mu.companionId, 20);
          const rRes = story.boostRomance(mu.companionId, 18);
          if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
          checkMoneyAndLoveMilestones();
          applyEffectBundle({ energy: 20, minutes: 40 });
          spawnEmote(arcGuest.px + 16, arcGuest.py - 26, '🕹️');
          if (kovac) {
            kovac.addSystemPost(mu.companionId, '¡Tardaza de Arcade y Trivia en San Justo! Revancha asegurada 🕹️✨', day);
            if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          }
          syncQuestsAndNotify();
          saveGame(true);
          cb.onInteract(arcGuest.name, '¡Me re divertí jugando en el Arcade con vos! (+20 afinidad, +18 romance, +20% energía).', function () {
            startGuestDeparture(arcGuest, '¡Chau! Nos vemos para la revancha 🕹️', 9, 12, function () {
              if (cb.onBanner) cb.onBanner('👋 ' + arcGuest.name.split(' ')[0] + ' se despidió', 'Salida al Arcade San Justo completada.');
            });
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
        // Invitado en tu departamento (después del plan se despide y se va caminando por la puerta)
        if (target.npc && target.npc.interactionKind === 'home_guest' && story && cb.onChoiceDialogue) {
          const guestId = target.npc.storyId;
          const guestNpc = target.npc;
          const day = clock ? clock.getDay() : 1;
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: guestNpc.name + ' · En tu departamento',
            text: '¡Qué cómodo tu depto! ¿Qué plan pintamos ahora?',
            choices: [
              { idx: 0, label: '🎬 Ver una peli en la TV (+25% energía, +15 afinidad, +12 romance)', locked: false },
              { idx: 1, label: '🍳 Cocinar juntos (+40% hambre, +12 afinidad, +10 romance)', locked: false },
              { idx: 2, label: '💘 Charlar cerquita en el sillón (+20 romance, +10 afinidad)', locked: false }
            ]
          }, function (idx) {
            grantAchievement('home_host');
            const affs = [15, 12, 10];
            const roms = [12, 10, 20];
            story.boostAffinity(guestId, affs[idx] || 12);
            const rRes = story.boostRomance(guestId, roms[idx] || 10);
            if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
            checkMoneyAndLoveMilestones();
            if (idx === 0) applyEffectBundle({ energy: 25, minutes: 45 });
            else if (idx === 1) applyEffectBundle({ hunger: 40, energy: 10, minutes: 40 });
            else applyEffectBundle({ energy: 15, minutes: 30 });
            spawnEmote(guestNpc.px + 16, guestNpc.py - 26, idx === 2 ? '❤️' : '💕');
            if (kovac) {
              kovac.addSystemPost(guestId, '¡Qué buen rato pasamos en tu depto! Tenemos que repetir pronto 🏠✨', day);
              if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
            }
            story.clearHomeGuest();
            syncQuestsAndNotify();
            saveGame(true);
            const msg = idx === 2
              ? 'Me re gustó pasar este rato así con vos… ya me voy yendo que se hace tarde 💕'
              : '¡Alto plan! Me encantó venir a tu depto. Ya me voy yendo así descansás, ¡chau!';
            cb.onInteract(guestNpc.name, msg, function () {
              startGuestDeparture(guestNpc, '¡Chau! Nos vemos en la facu 👋', 7, 10, function () {
                if (cb.onBanner) cb.onBanner('👋 ' + guestNpc.name.split(' ')[0] + ' se fue a casa', 'Podés volver a invitar a alguien otro día.');
              });
            });
          });
          return true;
        }
        // Tano en Pizzería & Bar El Farol (Comprar pizza o trabajar turno laboral)
        if (target.npc && target.npc.interactionKind === 'bar_tano' && cb.onChoiceDialogue) {
          const day = clock ? clock.getDay() : 1;
          const canShift = !!(story && story.canDoActivity('bar_shift', day));
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: 'Tano · Pizzería & Bar El Farol',
            text: target.npc.dialog,
            choices: [
              { idx: 0, label: '🍕 Ver carta de pizzas y bebidas', locked: false },
              {
                idx: 1,
                label: canShift ? '💼 Trabajar turno 1.5h (+$3.500, -18% energía, -10% hambre)' : '💼 Ya hiciste tu turno de hoy',
                locked: !canShift
              }
            ]
          }, function (idx) {
            if (idx === 0 && cb.onOpenShop) {
              cb.onOpenShop('bar_el_farol');
              return;
            }
            if (idx === 1 && canShift && story) {
              story.markActivityDone('bar_shift', day);
              story.recordAction('bar_shift', 1);
              let barPay = 3500;
              if (needs && needs.hasUpgrade('powerbank')) barPay = Math.round(barPay * 1.25);
              applyEffectBundle({ money: barPay, energy: -18, hunger: -10, minutes: 90 });
              grantAchievement('bar_worker');
              syncQuestsAndNotify();
              saveGame(true);
              cb.onInteract('Tano', '¡Laburaste bárbaro, campeón/a! Acá tenés tu pago de +$' + barPay + '. ¡Cuando quieras volvés!');
            }
          });
          return true;
        }
        // Cita de pizza en El Farol (después de cenar también se despide y se va)
        if (target.npc && target.npc.interactionKind === 'meetup_bar' && story) {
          const day = clock ? clock.getDay() : 1;
          const barGuest = target.npc;
          const mu = story.getActiveMeetup(day);
          if (!mu || mu.done) {
            ns.Audio.playClick();
            cb.onInteract(barGuest.name, '¡Qué rica estuvo la pizza! Ya me voy yendo.');
            return true;
          }
          story.completeMeetup(day);
          story.recordAction('pizza_date', 1);
          story.boostAffinity(mu.companionId, 22);
          const rRes = story.boostRomance(mu.companionId, 22);
          if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
          checkMoneyAndLoveMilestones();
          applyEffectBundle({ hunger: 35, energy: 20, minutes: 45 });
          grantAchievement('pizza_date');
          spawnEmote(barGuest.px + 16, barGuest.py - 26, '❤️');
          if (kovac) {
            kovac.addSystemPost(mu.companionId, '¡Mejor pizza de San Justo en El Farol con la mejor compañía! 🍕❤️', day);
            if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          }
          syncQuestsAndNotify();
          saveGame(true);
          cb.onInteract(barGuest.name, '¡Qué buena noche en El Farol! La muzza increíble y vos aún mejor ❤️ (+22 afinidad, +22 romance).', function () {
            startGuestDeparture(barGuest, '¡Chau! Hermosa salida 🍕❤️', 8, 11, function () {
              if (cb.onBanner) cb.onBanner('👋 ' + barGuest.name.split(' ')[0] + ' se despidió', 'Salida a Pizzería El Farol completada.');
            });
          });
          return true;
        }
        // Anfitrión en casa de amigo
        if (target.npc && target.npc.interactionKind === 'friend_house_host' && story && cb.onChoiceDialogue) {
          ns.Audio.playInteract();
          cb.onChoiceDialogue({
            speaker: target.npc.name + ' · En su casa',
            text: '¡Ya tengo los apuntes en la mesa! ¿Qué hacemos?',
            choices: [
              { idx: 0, label: '📚 Estudiar en la mesa (+2h Biblio, +5 pts, +18 afinidad)', locked: false },
              { idx: 1, label: '💘 Tirar onda mientras toman mate', locked: false }
            ]
          }, function (idx) {
            if (idx === 0) {
              const day = clock ? clock.getDay() : 1;
              if (!story.canStudyAtFriendHouse(day)) {
                cb.onInteract(target.npc.name, 'Ya estudiamos un montón acá hoy. ¡Mañana seguimos!');
                return;
              }
              story.markFriendHouseStudied(day);
              const cs = academics ? academics.getCurrentSubject() : null;
              if (cs && academics) {
                academics.studyInLibrary(cs.id, true, 2);
                academics.addTutorBoost(cs.id, 5);
                if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
              }
              story.boostAffinity(target.npc.storyId, 18);
              story.boostRomance(target.npc.storyId, 10);
              applyEffectBundle({ energy: -18, hunger: -18, minutes: 90 });
              grantAchievement('friend_house_study');
              syncQuestsAndNotify();
              saveGame(true);
              cb.onInteract(target.npc.name, '¡Tremendo avance! +2h Biblioteca, +5 pts comprensión y +18 afinidad.');
            } else {
              const fl = story.applyFlirt(target.npc.storyId, 2, clock ? clock.getDay() : 1);
              if (fl) {
                spawnEmote(target.npc.px + 16, target.npc.py - 26, '💕');
                if (fl.unlockedSpecial) grantAchievement('campus_romance');
                syncQuestsAndNotify();
                saveGame(true);
                cb.onInteract(fl.speaker, fl.reply);
              }
            }
          });
          return true;
        }
        // Juntada en Biblioteca
        if (target.npc && target.npc.interactionKind === 'meetup_biblioteca' && story) {
          const day = clock ? clock.getDay() : 1;
          const mu = story.getActiveMeetup(day);
          if (!mu || mu.done) {
            ns.Audio.playClick();
            cb.onInteract(target.npc.name, '¡Ya hicimos la juntada de hoy en la Biblioteca! Podés seguir estudiando en las mesas.');
            return true;
          }
          story.completeMeetup(day);
          const cs = academics ? academics.getCurrentSubject() : null;
          if (cs && academics) {
            academics.studyInLibrary(cs.id, true, 2.5);
            academics.addTutorBoost(cs.id, 6);
            if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
          }
          story.boostAffinity(mu.companionId, 18);
          story.boostAffinity('mica', 12);
          applyEffectBundle({ energy: -20, hunger: -16, bladder: -14, minutes: 90 });
          grantAchievement('library_squad');
          spawnEmote(target.npc.px + 16, target.npc.py - 26, '✨');
          if (kovac) {
            kovac.addSystemPost(mu.companionId, '¡Qué buen grupo armamos hoy en la Biblioteca Leopoldo Marechal! 📚💪', day);
            if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          }
          syncQuestsAndNotify();
          saveGame(true);
          cb.onInteract('📚 ¡Juntada completada!', 'Estudiaron 90 min en grupo: +2.5h Biblioteca, +6 pts comprensión y afinidad grupal arriba.');
          return true;
        }
        // Salida a Plaza de San Justo
        if (target.npc && target.npc.interactionKind === 'meetup_plaza' && story) {
          const day = clock ? clock.getDay() : 1;
          const mu = story.getActiveMeetup(day);
          if (!mu || mu.done) {
            ns.Audio.playClick();
            cb.onInteract(target.npc.name, '¡Qué lindo ratito pasamos hoy en la Plaza de San Justo!');
            return true;
          }
          story.completeMeetup(day);
          story.boostAffinity(mu.companionId, 18);
          const rRes = story.boostRomance(mu.companionId, 14);
          if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
          applyEffectBundle({ energy: 25, hunger: 10, minutes: 45 });
          spawnEmote(target.npc.px + 16, target.npc.py - 26, '💕');
          if (kovac) {
            kovac.addSystemPost(mu.companionId, '¡Tarde inolvidable en la Plaza de San Justo! 🌳🧉', day);
            if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          }
          syncQuestsAndNotify();
          saveGame(true);
          cb.onInteract(target.npc.name, '¡Me re encantó venir a despejar a la Plaza con vos! (+25% energía, +18 afinidad, +14 romance).');
          return true;
        }
        // Compañeros del Grupo de Estudio (Modo Historia + Charla profunda + Coquetear + Planes)
        if (target.npc && target.npc.storyId && story) {
          const cid = target.npc.storyId;
          const day = clock ? clock.getDay() : 1;
          const nSt = needs ? needs.getState() : { money: 0, inventory: [] };
          const interaction = story.getInteraction(cid, { day, money: nSt.money });
          const openStoryInteraction = function () {
            if (interaction && interaction.choices && cb.onChoiceDialogue) {
              cb.onChoiceDialogue(interaction, function (choiceIdx) {
                const res = story.applyChoice(interaction.storyId, choiceIdx, interaction.eventKey, day);
                if (!res) return;
                applyEffectBundle(res.effects);
                syncQuestsAndNotify();
                saveGame(true);
                let extra = ' (+' + res.affinityGain + ' afinidad)';
                if (res.rankUp) extra += ' · 🎉 ¡Rango ' + res.newRank + '!';
                if (res.perkUnlocked) extra += ' · ⭐ Ventaja desbloqueada: ' + res.perkUnlocked;
                cb.onInteract(res.speaker, res.reply + extra);
              });
            } else if (story.getDeepChatTopics) {
              const deep = story.getDeepChatTopics(cid);
              cb.onChoiceDialogue(deep, function (idx) {
                const ch = deep.choices[idx] || deep.choices[0];
                story.boostAffinity(cid, ch.aff || 8);
                syncQuestsAndNotify();
                saveGame(true);
                cb.onInteract(deep.speaker, ch.reply + ' (+' + (ch.aff || 8) + ' afinidad)');
              });
            }
          };

          if (interaction && interaction.isRankEvent && cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            openStoryInteraction();
            return true;
          }

          if (cb.onChoiceDialogue) {
            ns.Audio.playInteract();
            triggerDailyChallenge('dc_social');
            const gifts = needs && needs.getGifts ? needs.getGifts() : [];
            const menuChoices = [
              { idx: 0, label: '💬 Charlar / Encuentro del día', locked: false },
              { idx: 1, label: '💘 Coquetear / Tirar onda', locked: false },
              { idx: 2, label: '📅 Planes (Casa / Depto / Biblio / Plaza / Bar / Arcade)', locked: false }
            ];
            if (gifts.length > 0) {
              menuChoices.push({ idx: 3, label: '🎁 Dar un regalo (' + gifts.length + ' disp.)', locked: false });
            }
            cb.onChoiceDialogue({
              speaker: target.npc.name,
              text: '¿Qué querés hacer con ' + target.npc.name.split(' ')[0] + '?',
              choices: menuChoices
            }, function (menuIdx) {
              if (menuIdx === 0) {
                openStoryInteraction();
              } else if (menuIdx === 1) {
                const flOpts = story.getFlirtOptions(cid);
                cb.onChoiceDialogue(flOpts, function (fIdx) {
                  const fl = story.applyFlirt(cid, fIdx, day);
                  if (!fl) return;
                  spawnEmote(target.npc.px + 16, target.npc.py - 26, '💕');
                  if (fl.unlockedSpecial) grantAchievement('campus_romance');
                  checkMoneyAndLoveMilestones();
                  if (ns.Audio.playSwish) ns.Audio.playSwish();
                  syncQuestsAndNotify();
                  saveGame(true);
                  cb.onInteract(fl.speaker, fl.reply);
                });
              } else if (menuIdx === 3 && gifts.length > 0) {
                cb.onChoiceDialogue({
                  speaker: '🎁 Elegí un regalo para ' + target.npc.name.split(' ')[0],
                  text: '¿Qué obsequio de tu mochila querés darle?',
                  choices: gifts.map(function (g, gIdx) {
                    return { idx: gIdx, label: g.icon + ' ' + g.name + ' (x' + g.qty + ' · +' + g.affinity + ' afinidad, +' + g.romance + ' romance)', locked: false };
                  })
                }, function (gIdx) {
                  const gift = gifts[gIdx] || gifts[0];
                  const cons = needs.consumeItem(gift.id);
                  if (!cons.ok) return;
                  story.boostAffinity(cid, gift.affinity);
                  const rRes = story.boostRomance(cid, gift.romance);
                  story.recordAction('gift_given', 1);
                  grantAchievement('gift_giver');
                  if (rRes && rRes.unlockedSpecial) grantAchievement('campus_romance');
                  checkMoneyAndLoveMilestones();
                  spawnEmote(target.npc.px + 16, target.npc.py - 26, '🎁');
                  if (ns.Audio.playAchievement) ns.Audio.playAchievement();
                  if (kovac) {
                    kovac.addSystemPost(cid, '¡Me acaban de regalar ' + gift.icon + ' ' + gift.name + '! Qué buen detalle ❤️', day);
                    if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
                  }
                  if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
                  syncQuestsAndNotify();
                  saveGame(true);
                  cb.onInteract(target.npc.name, '¡Nooo, qué hermoso detalle! Me encantó el ' + gift.name + ' 💕 (+' + gift.affinity + ' afinidad, +' + gift.romance + ' romance).');
                });
              } else {
                cb.onChoiceDialogue({
                  speaker: '📅 Organizar plan con ' + target.npc.name.split(' ')[0],
                  text: '¿Adónde vamos hoy?',
                  choices: [
                    { idx: 0, label: '🏡 Estudiar en su casa (+2h Biblio, +5 pts)', locked: false },
                    { idx: 1, label: '🔑 Invitar a mi departamento', locked: false },
                    { idx: 2, label: '📚 Biblio / 🌳 Plaza / 🍕 El Farol / 🕹️ Arcade', locked: false }
                  ]
                }, function (pIdx) {
                  if (pIdx === 0) planHangout('friend_house', cid);
                  else if (pIdx === 1) planHangout('home_guest', cid);
                  else {
                    cb.onChoiceDialogue({
                      speaker: 'Elegir destino',
                      text: '¿Qué plan elegís?',
                      choices: [
                        { idx: 0, label: '📚 Juntada en Biblioteca Leopoldo Marechal', locked: false },
                        { idx: 1, label: '🌳 Salida a la Plaza de San Justo', locked: false },
                        { idx: 2, label: '🍕 Pizza en El Farol / 🕹️ Arcade San Justo', locked: false }
                      ]
                    }, function (dIdx) {
                      if (dIdx === 0) planHangout('biblioteca', cid);
                      else if (dIdx === 1) planHangout('plaza', cid);
                      else {
                        cb.onChoiceDialogue({
                          speaker: 'San Justo · Salidas',
                          text: '¿Adónde vamos?',
                          choices: [
                            { idx: 0, label: '🍕 Pizzería & Bar El Farol', locked: false },
                            { idx: 1, label: '🕹️ Arcade & Ciber San Justo', locked: false },
                            { idx: 2, label: '🛍️ San Justo Shopping (Cine)', locked: false }
                          ]
                        }, function (aIdx) {
                          planHangout(aIdx === 0 ? 'bar' : (aIdx === 1 ? 'arcade' : 'shopping'), cid);
                        });
                      }
                    });
                  }
                });
              }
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
      if (commuteSeq) return;
      if (transition) {
        if (transition.phase === 'in') {
          transition = null;
        } else {
          return;
        }
      }
      if (dailyEventTimer) {
        clearTimeout(dailyEventTimer);
        dailyEventTimer = null;
      }
      clearAllInputs();
      const opts = afterOpts || {};
      let targetScene = 'departamento';
      let targetX = 7, targetY = 8, targetDir = DIR.UP;
      let totalMin = 40;
      let bannerTitle = '🏠 De vuelta en tu departamento';
      let bannerSub = 'Viaje en colectivo Línea 620 finalizado';

      const hasBike = !!(needs && needs.hasUpgrade && needs.hasUpgrade('bicicleta'));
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
      } else if (direction === 'shopping_san_justo') {
        targetScene = 'shopping_san_justo';
        targetX = 10; targetY = 12; targetDir = DIR.UP;
        totalMin = 15;
        bannerTitle = '🛍️ San Justo Shopping';
        bannerSub = 'Ruta 3 & Arieta · Cine, Comidas y Tech';
      } else if (direction === 'estacion_san_justo') {
        targetScene = 'estacion_san_justo';
        targetX = 9; targetY = 11; targetDir = DIR.UP;
        totalMin = 15;
        bannerTitle = '🚂 Estación San Justo';
        bannerSub = 'Andén Haedo–Temperley · Feria de Libros y Refugio';
      } else if (direction === 'parque_san_justo') {
        targetScene = 'parque_san_justo';
        targetX = 11; targetY = 13; targetDir = DIR.UP;
        totalMin = 15;
        bannerTitle = '🌳 Parque San Justo';
        bannerSub = 'Truco, Parrilla Don Tito y Glorieta Freestyle';
      }
      if (hasBike) {
        totalMin = Math.max(8, Math.round(totalMin / 2));
        bannerSub = '🚲 Viaje rápido con tu Bicicleta · ' + bannerSub;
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
        if (needs) {
          needs.advance(remaining, { isRunning: false, isNight: ns.Time.getPhase(clock.getMinutes()).id === 'night' });
          if (needs.getState().energy <= 0) needs.adjustStats({ energy: 1 });
        }
      }
      commuteSeq = null;
      transition = null;
      clearAllInputs();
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
        if (needs) {
          needs.advance(stepMin, { isRunning: false, isNight: ns.Time.getPhase(clock.getMinutes()).id === 'night' });
          if (needs.getState().energy <= 0) needs.adjustStats({ energy: 1 });
        }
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
      ctx.fillText(c.bannerTitle ? ('🚌 Colectivo 620 · ' + c.bannerTitle.replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*/u, '')) : '🚌 Colectivo 620', vw / 2, panelY + 22);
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
        transition = null;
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
      if (photoFlashAlpha > 0) photoFlashAlpha = Math.max(0, photoFlashAlpha - dt * 2.8);
      for (let e = floatingEmotes.length - 1; e >= 0; e--) {
        floatingEmotes[e].y -= dt * 28;
        floatingEmotes[e].timer -= dt;
        if (floatingEmotes[e].timer <= 0) floatingEmotes.splice(e, 1);
      }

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
            isNight: ph.id === 'night',
            isFit: !!(story && story.isFitToday(clock.getDay())),
            isSportClub: !!(story && story.hasClub('deporte'))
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
        if (currentScene.id !== 'departamento' && currentScene.id !== 'plaza_san_justo' && currentScene.id !== 'bar_san_justo' && currentScene.id !== 'arcade_san_justo' && currentScene.id !== 'shopping_san_justo' && currentScene.id !== 'estacion_san_justo' && currentScene.id !== 'parque_san_justo' && currentScene.id !== 'casa_amigo') {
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

      // Si hay un invitado despidiéndose, caminar hacia la puerta y desaparecer
      if (guestLeaveSeq) {
        const gn = guestLeaveSeq.npc;
        const gdx = guestLeaveSeq.goalX - gn.px;
        const gdy = guestLeaveSeq.goalY - gn.py;
        const gdist = Math.hypot(gdx, gdy);
        if (gdist <= 6) {
          if (ns.Audio && ns.Audio.playDoor) ns.Audio.playDoor();
          const idxRemove = currentScene.npcs.indexOf(gn);
          if (idxRemove !== -1) currentScene.npcs.splice(idxRemove, 1);
          const doneCb = guestLeaveSeq.onComplete;
          guestLeaveSeq = null;
          if (doneCb) doneCb();
        } else {
          const step = Math.min(gdist, 118 * dt);
          gn.px += (gdx / gdist) * step;
          gn.py += (gdy / gdist) * step;
          gn.x = Math.round(gn.px / TILE);
          gn.y = Math.round(gn.py / TILE);
          if (Math.abs(gdx) >= Math.abs(gdy)) gn.dir = gdx < 0 ? DIR.LEFT : DIR.RIGHT;
          else gn.dir = gdy < 0 ? DIR.UP : DIR.DOWN;
          gn.walkTimer = (gn.walkTimer || 0) + dt * 1.2;
          gn.frame = Math.floor(gn.walkTimer * 6) % 4;
        }
      } else if (currentScene.id === 'departamento' && clock && clock.getMinutes() >= 22 * 60 + 15) {
        // Si ya son las 22:15 el invitado se va solo a su casa para no quedarse a dormir
        const lateGuest = currentScene.npcs.find(function (n) { return n.interactionKind === 'home_guest'; });
        if (lateGuest) {
          if (story) story.clearHomeGuest();
          startGuestDeparture(lateGuest, '¡Se hicieron las 22:15! Me tomo el 620, chau 👋', 7, 10, function () {
            if (cb.onBanner) cb.onBanner('👋 Tu visita se fue por la hora', 'Ya son las 22:15, mejor descansar pronto.');
          });
        }
      }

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
      const bikeMul = (currentScene.isOutdoor && needs && needs.hasUpgrade && needs.hasUpgrade('bicicleta')) ? 1.22 : 1;
      const shoeMul = (needs && needs.hasUpgrade && needs.hasUpgrade('zapatillas')) ? 1.18 : 1;
      const speed = (isRunning ? 210 : 128) * tiredMul * bikeMul * shoeMul;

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
        if (p.kind === ns.PROP.COLLECTIBLE_PIN && story && p.interact && p.interact.pinId && story.hasPin(p.interact.pinId)) continue;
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
            } else if (npc.spriteKind === 'cat' && ns.Character.drawCatSprite) {
              ns.Character.drawCatSprite(ctx, npc.dir, npc.frame || 0, npx, npy + 6);
            } else {
              if (!npc.sheet) npc.sheet = ns.Character.buildCharacterSheet(npc.config);
              const sitOffset = npc.sitting ? 5 : 0;
              ns.Character.drawCharacterFrame(ctx, npc.sheet, npc.dir, npc.frame || 0, npx - 2, npy - 16 + sitOffset, 1.5);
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
      for (let i = 0; i < floatingEmotes.length; i++) {
        const em = floatingEmotes[i];
        ctx.font = '18px sans-serif';
        ctx.globalAlpha = Math.max(0, Math.min(1, em.timer));
        ctx.fillText(em.text, Math.round(em.x), Math.round(em.y));
        ctx.globalAlpha = 1;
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
      if (photoFlashAlpha > 0.01) {
        ctx.fillStyle = 'rgba(255,255,255,' + photoFlashAlpha.toFixed(3) + ')';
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
      window.addEventListener('orientationchange', resize);
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', resize);
      }
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', clearAllInputs);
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
          clearAllInputs();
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
          const extra = ((story && story.hasPerk('extra_allowance')) ? 1500 : 0) + ((story && story.hasClub('arte')) ? 1000 : 0);
          bonus = needs.sleepRecovery(isNewDay, extra);
          const interest = needs.getLastBankInterest ? needs.getLastBankInterest() : 0;
          if (interest > 0 && story) {
            story.recordAction('bank_interest', interest);
            if (needs.getState().bankInterestEarned >= 1000) grantAchievement('smart_investor');
            syncQuestsAndNotify();
            if (cb.onBanner) cb.onBanner('🏦 Interés Plazo Fijo (+8%)', 'Tu cuenta en el Banco UNLaM ganó +$' + interest);
          }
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
          const extra = ((story && story.hasPerk('extra_allowance')) ? 1500 : 0) + ((story && story.hasClub('arte')) ? 1000 : 0);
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
        const isWeekend = !!(clock && clock.getState().isWeekend);
        if (shopType === 'kiosco_plaza' && story && story.hasPerk('plaza_discount')) discount = 0.75;
        else if ((shopType === 'buffet' || shopType === 'copiado') && story && story.hasPerk('discount')) discount = 0.75;
        if (isWeekend && (shopType === 'kiosco_plaza' || shopType === 'bar_el_farol' || shopType === 'arcade_kiosco' || shopType === 'shopping_food' || shopType === 'parrilla_parque')) {
          discount = Math.min(discount, 0.8);
        }
        const res = needs.buyItem(shopType, itemId, discount);
        if (res.ok) {
          if (res.item && res.item.effects) triggerDailyChallenge('dc_food');
          if (story) {
            if (shopType === 'feria_libros' && res.item.kind === 'gear' && academics) {
              const subjMap = { libro_algebra: 'matematica', libro_geometria: 'geometria', libro_oratoria: 'seminario' };
              const sid = subjMap[res.item.id];
              if (sid) {
                academics.studyInLibrary(sid, false, 2);
                academics.addTutorBoost(sid, 4);
                if (cb.onAcademicsUpdate) cb.onAcademicsUpdate(academics.getState());
              }
              story.recordAction('book_bought', 1);
              grantAchievement('bookworm');
              awardXP(25);
            } else if (shopType === 'bazar_arieta' || ((shopType === 'arcade_kiosco' || shopType === 'shopping_tech') && res.item.kind === 'gear')) {
              story.recordAction('bought_upgrade', 1);
              grantAchievement('home_upgrades');
            } else if (res.item.kind !== 'gift') {
              story.recordAction((shopType === 'buffet' || shopType === 'kiosco_plaza' || shopType === 'arcade_kiosco' || shopType === 'shopping_food' || shopType === 'carrito_estacion') ? 'bought_buffet' : 'bought_apunte', 1);
            }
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
      planHangout,
      completeArcadeReflex: function (score) {
        if (!story || !clock) return { prize: 0, newBest: false, best: score || 0, firstToday: false };
        const day = clock.getDay();
        const s = Math.max(0, Math.floor(score || 0));
        const bestInfo = story.recordArcadeScore(s);
        if (s >= 12) grantAchievement('arcade_king');
        const firstToday = story.canDoActivity('arcade', day);
        let prize = 0;
        if (firstToday) {
          story.markActivityDone('arcade', day);
          prize = 1000 + s * 150;
          applyEffectBundle({ money: prize, energy: 8, minutes: 20 });
        } else {
          applyEffectBundle({ energy: 4, minutes: 10 });
        }
        if (kovac && s >= 12) {
          kovac.addSystemPost('kira', '¡Nuevo crack en Caza-Bugs DIIT! Metió ' + s + ' pts en el Arcade de San Justo 🕹️🔥', day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        syncQuestsAndNotify();
        saveGame(true);
        return { prize, newBest: bestInfo.newBest, best: bestInfo.best, firstToday };
      },
      completeArcadeTrivia: function (correct, total) {
        if (!story || !clock) return { prize: 0, newBest: false, best: correct || 0, firstToday: false, tutorBonus: 0 };
        const day = clock.getDay();
        const c = Math.max(0, Math.floor(correct || 0));
        const bestInfo = story.recordTriviaScore(c);
        if (c >= 4) grantAchievement('trivia_champ');
        const firstToday = story.canDoActivity('trivia', day);
        let prize = 0;
        let tutorBonus = 0;
        if (firstToday) {
          story.markActivityDone('trivia', day);
          prize = 800 + c * 450;
          tutorBonus = c >= 4 ? 3 : (c >= 2 ? 1 : 0);
          applyEffectBundle({ money: prize, energy: 6, tutorPts: tutorBonus, minutes: 20 });
        } else {
          applyEffectBundle({ energy: 4, minutes: 10 });
        }
        if (kovac && c >= 4) {
          kovac.addSystemPost('lucho', '¡Impresionante ' + c + '/' + (total || 5) + ' en Trivia UNLaM Express! Cerebro de oro 🧠✨', day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        syncQuestsAndNotify();
        saveGame(true);
        return { prize, newBest: bestInfo.newBest, best: bestInfo.best, firstToday, tutorBonus };
      },
      completeArcadeMemory: function (moves) {
        if (!story || !clock) return { prize: 0, newBest: false, best: moves || 0, firstToday: false, tutorBonus: 0 };
        const day = clock.getDay();
        const bestInfo = story.recordMemoryWin(moves);
        if (moves <= 10) grantAchievement('memory_master');
        const firstToday = story.canDoActivity('memory', day);
        let prize = 0;
        let tutorBonus = 0;
        if (firstToday) {
          story.markActivityDone('memory', day);
          prize = 1400 + (moves <= 10 ? 800 : 0);
          tutorBonus = 3;
          applyEffectBundle({ money: prize, energy: 8, tutorPts: tutorBonus, minutes: 20 });
        } else {
          applyEffectBundle({ energy: 4, minutes: 10 });
        }
        const stRes = story.recordProductiveDay(day);
        if (stRes.reached5) grantAchievement('streak_5');
        awardXP(20);
        syncQuestsAndNotify();
        saveGame(true);
        return { prize, newBest: bestInfo.newBest, best: bestInfo.best, firstToday, tutorBonus };
      },
      completeArcadeRhythm: function (round) {
        if (!story || !clock) return { prize: 0, newBest: false, best: round || 0, firstToday: false };
        const day = clock.getDay();
        const r = Math.max(0, Math.floor(round || 0));
        const bestInfo = story.recordRhythmScore(r);
        if (r >= 5) grantAchievement('rhythm_star');
        const firstToday = story.canDoActivity('rhythm', day);
        let prize = 0;
        if (firstToday) {
          story.markActivityDone('rhythm', day);
          prize = 800 + r * 350;
          applyEffectBundle({ money: prize, energy: 20, minutes: 20 });
        } else {
          applyEffectBundle({ energy: 8, minutes: 10 });
        }
        awardXP(20);
        triggerDailyChallenge('dc_game');
        if (kovac && r >= 5) {
          kovac.addSystemPost('mora_tren', '¡Tremendo oído en Estación San Justo! Llegó a Ronda ' + r + ' en Ritmo en el Andén 🎵🔥', day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        syncQuestsAndNotify();
        saveGame(true);
        return { prize, newBest: bestInfo.newBest, best: bestInfo.best, firstToday };
      },
      completeArcadeTruco: function (won, doubled) {
        if (!story || !clock) return { prize: 0, wins: 0, firstToday: false };
        const day = clock.getDay();
        let wins = story.getState(getStoryContext()).trucoWins || 0;
        if (won) {
          story.recordAction('truco_win', 1);
          wins += 1;
          if (wins >= 2) grantAchievement('truco_master');
        }
        const firstToday = story.canDoActivity('truco', day);
        let prize = 0;
        if (firstToday && won) {
          story.markActivityDone('truco', day);
          prize = doubled ? 3000 : 1500;
          applyEffectBundle({ money: prize, energy: 12, minutes: 20 });
        } else {
          applyEffectBundle({ energy: won ? 8 : 3, minutes: 15 });
        }
        awardXP(won ? 20 : 8);
        triggerDailyChallenge('dc_game');
        if (kovac && won) {
          kovac.addSystemPost('cabezon_truco', '¡Me ganaron una mano de Truco en el Parque' + (doubled ? ' cantando TRUCO!' : '!'), day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        syncQuestsAndNotify();
        saveGame(true);
        return { prize, wins, firstToday };
      },
      completeMinigame: function (kind, score, total) {
        if (!story || !clock) return { prize: 0, newBest: false, firstToday: false };
        const day = clock.getDay();
        const bestInfo = story.recordHoopsScore(score);
        if (score >= 3) grantAchievement('hoops_champ');
        const firstToday = story.canDoActivity('hoops', day);
        let prize = 0;
        if (firstToday) {
          story.markActivityDone('hoops', day);
          prize = 1200 + (score >= 4 ? 800 : 0) + (score === 5 ? 500 : 0) + (story.hasClub('deporte') ? 500 : 0);
          applyEffectBundle({ money: prize, energy: 12, minutes: 20 });
        } else {
          applyEffectBundle({ energy: 6, minutes: 10 });
        }
        if (kovac && score >= 4) {
          const sportLabel = kind === 'penalty' ? 'penales en Cancha Norte ⚽' : 'tiros libres en el Fangio 🏀';
          kovac.addSystemPost('nahu', '¡Bestia! Metió ' + score + '/' + total + ' en ' + sportLabel, day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
        }
        syncQuestsAndNotify();
        saveGame(true);
        return { prize, newBest: bestInfo.newBest, best: bestInfo.best, firstToday };
      },
      takeCampusPhoto: function () {
        photoFlashAlpha = 0.9;
        if (ns.Audio && ns.Audio.playShutter) ns.Audio.playShutter();
        grantAchievement('campus_photographer');
        triggerDailyChallenge('dc_photo');
        const day = clock ? clock.getDay() : 1;
        if (kovac && story && story.canDoActivity('photo', day)) {
          story.markActivityDone('photo', day);
          kovac.addSystemPost('player', '📸 Foto desde ' + currentScene.name + ' · ¡Qué lindo día en el barrio!', day);
          if (cb.onKovacUpdate) cb.onKovacUpdate(getKovacSnapshot());
          if (cb.onBanner) cb.onBanner('📸 ¡Foto publicada en KovacApp!', currentScene.name);
          saveGame(true);
          return { posted: true };
        }
        if (cb.onBanner) cb.onBanner('📸 ¡Click!', 'Foto guardada (' + currentScene.name + ')');
        return { posted: false };
      },
      triggerDailyEvent,
      triggerNextChapter,
      getRunSummary,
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
        let mult = 1;
        if (story && story.hasPerk('library_boost')) mult *= 1.2;
        if (needs.hasUpgrade('auriculares')) mult *= 1.25;
        const boostedHours = Math.round(plan.actualHours * mult * 10) / 10;
        const res = academics.studyInLibrary(subjectId, hasApunte, boostedHours);
        if (res.ok) {
          clock.addMinutes(plan.durationMin);
          needs.applyLibraryCost(plan.cost, plan.limitingStat);
          if (story) {
            story.recordAction('studied_library', plan.actualHours);
            grantAchievement('library_rat');
            const stRes = story.recordProductiveDay(clock.getDay());
            if (stRes.reached5) grantAchievement('streak_5');
            awardXP(25);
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
        if (res && !res.passed) {
          gameOverTriggered = true;
          if (ns.Audio && ns.Audio.playGameOver) ns.Audio.playGameOver();
          if (ns.Save) ns.Save.clear();
          res.runSummary = getRunSummary();
          return res;
        }
        if (res && res.graduated) {
          grantAchievement('ingreso_grad');
          res.runSummary = getRunSummary();
        }
        if (res && res.passed) awardXP(60);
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
          triggerDailyChallenge('dc_food');
          warnedLow.hunger = needs.getState().lowHunger;
          warnedLow.energy = needs.getState().lowEnergy;
          warnedLow.bladder = needs.getState().lowBladder;
          if (cb.onNeedsUpdate) cb.onNeedsUpdate(needs.getState());
        }
        return res;
      },
      getStoryState: getStorySnapshot,
      isFitToday: function () {
        return !!(story && clock && story.isFitToday(clock.getDay()));
      },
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
