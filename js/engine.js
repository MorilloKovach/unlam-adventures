window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const TILE = ns.TILE;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  function createEngine(canvas, callbacks) {
    const ctx = canvas.getContext('2d');
    const cb = callbacks || {};

    let currentScene = ns.World.getCampusMap();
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

      let sx = o.x !== undefined ? o.x : next.defaultSpawn.x;
      let sy = o.y !== undefined ? o.y : next.defaultSpawn.y;
      let sdir = o.dir !== undefined ? o.dir : next.defaultSpawn.dir;

      player.x = sx * TILE;
      player.y = sy * TILE;
      player.dir = sdir;
      player.frame = 0;
      ignorePortalTile = { tx: sx, ty: sy };
      portalCooldown = 0.25;

      snapCamera();
      if (cb.onSceneChange) {
        cb.onSceneChange(currentScene, getCampusPosition());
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
        returnStack.length = 0;
        returnStack.push({
          sceneId: entry.sceneId,
          x: entry.x,
          y: entry.y,
          dir: entry.dir !== undefined ? entry.dir : DIR.DOWN
        });
        transitionTo('dynamic_room', { roomSpec: entry.openRoom });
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
        returnStack.push({
          sceneId: currentScene.id,
          x: portal.returnX !== undefined ? portal.returnX : tp.tx,
          y: portal.returnY !== undefined ? portal.returnY : tp.ty,
          dir: portal.returnDir !== undefined ? portal.returnDir : DIR.DOWN
        });
        transitionTo('dynamic_room', { roomSpec: portal.targetRoom });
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
      for (let n = 0; n < currentScene.npcs.length; n++) {
        const npc = currentScene.npcs[n];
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
      if (bestNpc) {
        return { speaker: bestNpc.name, text: bestNpc.dialog, hint: 'Hablar con ' + bestNpc.name, npc: bestNpc };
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
            return { speaker: prop.interact.title, text: prop.interact.text, hint: 'Ver ' + prop.interact.title };
          }
        }
      }
      return null;
    }

    function triggerInteract() {
      const target = findInteractable();
      if (target && cb.onInteract) {
        if (target.npc) {
          const opp = {
            [DIR.DOWN]: DIR.UP,
            [DIR.UP]: DIR.DOWN,
            [DIR.LEFT]: DIR.RIGHT,
            [DIR.RIGHT]: DIR.LEFT
          };
          target.npc.dir = opp[player.dir] !== undefined ? opp[player.dir] : DIR.DOWN;
          target.npc.frame = 0;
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

      if (inputLocked) {
        player.moving = false;
        player.frame = 0;
        return;
      }

      updateNPCs(dt);

      let dx = 0;
      let dy = 0;
      if (keys['ArrowLeft'] || keys['KeyA'] || touchInput.left) dx -= 1;
      if (keys['ArrowRight'] || keys['KeyD'] || touchInput.right) dx += 1;
      if (keys['ArrowUp'] || keys['KeyW'] || touchInput.up) dy -= 1;
      if (keys['ArrowDown'] || keys['KeyS'] || touchInput.down) dy += 1;

      const isRunning = !!(keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.run);
      const speed = isRunning ? 210 : 128;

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
            if (!npc.sheet) npc.sheet = ns.Character.buildCharacterSheet(npc.config);
            ns.Character.drawCharacterFrame(ctx, npc.sheet, npc.dir, npc.frame || 0, npx - 2, npy - 16, 1.5);
          }
        });
      }

      // Jugador
      drawables.push({
        sortY: player.y + TILE,
        draw: function () {
          ns.Character.drawCharacterFrame(ctx, playerSheet, player.dir, player.frame, player.x - 2, player.y - 16, 1.5);
        }
      });

      drawables.sort(function (a, b) {
        return a.sortY - b.sortY;
      });
      for (let i = 0; i < drawables.length; i++) {
        drawables[i].draw();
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
      for (let i = 0; i < currentScene.npcs.length; i++) {
        const npc = currentScene.npcs[i];
        const npx = (npc.px !== undefined ? npc.px : npc.x * TILE) + TILE / 2;
        const npy = (npc.py !== undefined ? npc.py : npc.y * TILE) - 22;
        if (npx < cx - 120 || npx > cx + vw + 120 || npy < cy - 60 || npy > cy + vh + 60) continue;
        const distTiles = Math.hypot((npx - (player.x + TILE / 2)) / TILE, ((npy + 22) - player.y) / TILE);
        if (distTiles > 11) continue;

        const showChatter = npc.chatter && npc.chatter.length > 0 && (npc.bubbleTimer || 0) < 2.8;
        if (showChatter) {
          const phrase = npc.chatter[(npc.bubbleIdx || 0) % npc.chatter.length];
          ctx.font = 'bold 10px "Courier New", monospace';
          const tw = Math.ceil(ctx.measureText(phrase).width);
          const bw = tw + 12;
          const bh = 18;
          const bx = Math.round(npx - bw / 2);
          const by = Math.round(npy - bh - 4);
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
          const by = Math.round(npy - bh + 2);
          ctx.fillStyle = npc.role === 'professor' ? 'rgba(0, 74, 45, 0.86)' : 'rgba(15, 23, 34, 0.72)';
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = npc.role === 'professor' ? '#f5d76e' : '#e6eef8';
          ctx.fillText(npc.activity, Math.round(npx), Math.round(by + bh / 2));
        }
      }
      ctx.restore();

      if (transition && transition.alpha > 0) {
        ctx.fillStyle = 'rgba(0,0,0,' + transition.alpha.toFixed(3) + ')';
        ctx.fillRect(0, 0, vw, vh);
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
      getCampusPosition
    };
  }

  ns.createEngine = createEngine;
})(window.UNLaM);
