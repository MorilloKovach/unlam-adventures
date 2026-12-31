window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const SOLID_TILES = ns.SOLID_TILES;
  const PASSABLE_PROPS = ns.PASSABLE_PROPS;
  const DIR = ns.DIR;

  function createMap(id, name, subtitle, width, height, defaultFloor, options) {
    const opts = options || {};
    const tiles = new Uint8Array(width * height);
    tiles.fill(defaultFloor !== undefined ? defaultFloor : T.FLOOR_CORRIDOR);
    return {
      id,
      name,
      subtitle: subtitle || '',
      width,
      height,
      isOutdoor: !!opts.isOutdoor,
      campusZone: opts.campusZone || null, // { x, y } en el mapa exterior para mostrar "Estás acá"
      tiles,
      props: [],      // { x, y, kind, solid, interact? }
      portals: [],    // { x, y, targetScene, targetRoom?, targetX?, targetY?, targetDir?, label?, useReturn? }
      labels: [],     // { x, y, text, color?, bg?, size?, maxWidth? }
      signs: [],      // { x, y, title, text }
      npcs: [],       // { x, y, name, dialog, dir, config, sheet? }
      buildings: [],  // solo campus_exterior: { id, name, x, y, w, h, color, targetScene, label }
      defaultSpawn: opts.defaultSpawn || { x: Math.floor(width / 2), y: height - 3, dir: DIR.UP }
    };
  }

  function inBounds(map, x, y) {
    return x >= 0 && y >= 0 && x < map.width && y < map.height;
  }

  function getTile(map, x, y) {
    if (!inBounds(map, x, y)) return T.VOID;
    return map.tiles[y * map.width + x];
  }

  function setTile(map, x, y, tile) {
    if (!inBounds(map, x, y)) return;
    map.tiles[y * map.width + x] = tile;
  }

  function fillRect(map, x, y, w, h, tile) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        setTile(map, x + dx, y + dy, tile);
      }
    }
  }

  function borderRect(map, x, y, w, h, tile) {
    for (let dx = 0; dx < w; dx++) {
      setTile(map, x + dx, y, tile);
      setTile(map, x + dx, y + h - 1, tile);
    }
    for (let dy = 0; dy < h; dy++) {
      setTile(map, x, y + dy, tile);
      setTile(map, x + w - 1, y + dy, tile);
    }
  }

  function buildInteriorShell(map, wallTile, floorTile) {
    if (floorTile !== undefined) {
      fillRect(map, 0, 0, map.width, map.height, floorTile);
    }
    borderRect(map, 0, 0, map.width, map.height, wallTile !== undefined ? wallTile : T.WALL_INT);
    // Ventanas sutiles en pared superior
    for (let x = 3; x < map.width - 3; x += 5) {
      if (getTile(map, x, 0) === T.WALL_INT || getTile(map, x, 0) === T.WALL_WHITE) {
        setTile(map, x, 0, T.WALL_WINDOW);
      }
    }
  }

  // Construye un pabellón/bloque arquitectónico sólido para alojar puertas interiores reales
  function buildPavilion(map, x, y, w, h, label, wallTile) {
    fillRect(map, x, y, w, h, wallTile !== undefined ? wallTile : T.WALL_INT);
    if (label) {
      addLabel(map, x + w / 2, y + Math.min(0.65, h / 2), label, {
        color: '#f5d76e',
        bg: 'rgba(12, 20, 32, 0.9)',
        size: 9
      });
    }
  }

  function addProp(map, x, y, kind, options) {
    if (!inBounds(map, x, y)) return;
    const opts = options || {};
    const solid = opts.solid !== undefined ? opts.solid : !PASSABLE_PROPS.has(kind);
    map.props.push({
      x,
      y,
      kind,
      solid,
      interact: opts.interact || null
    });
  }

  function clearPropsAt(map, x, y) {
    map.props = map.props.filter(function (p) {
      return !(p.x === x && p.y === y);
    });
  }

  function addPortal(map, portal) {
    if (!inBounds(map, portal.x, portal.y)) return;
    map.portals.push(portal);
  }

  function addLabel(map, x, y, text, opts) {
    const o = opts || {};
    map.labels.push({
      x,
      y,
      text,
      color: o.color || '#ffffff',
      bg: o.bg || 'rgba(12, 18, 28, 0.78)',
      size: o.size || 11
    });
  }

  function addSign(map, x, y, title, text, withPost) {
    if (!inBounds(map, x, y)) return;
    if (withPost) {
      addProp(map, x, y, ns.PROP.SIGN_POST, {
        solid: true,
        interact: { title, text }
      });
    } else {
      map.signs.push({ x, y, title, text });
    }
  }

  function addNPC(map, spec) {
    const baseCfg = ns.Character && ns.Character.defaultCharacter
      ? ns.Character.defaultCharacter(spec.gender || 'male')
      : { gender: spec.gender || 'male' };
    const tile = ns.TILE || 32;
    map.npcs.push({
      x: spec.x,
      y: spec.y,
      px: spec.x * tile,
      py: spec.y * tile,
      dir: spec.dir !== undefined ? spec.dir : DIR.DOWN,
      idleDir: spec.idleDir !== undefined ? spec.idleDir : (spec.dir !== undefined ? spec.dir : DIR.DOWN),
      name: spec.name,
      role: spec.role || 'student',
      activity: spec.activity || null,
      chatter: Array.isArray(spec.chatter) ? spec.chatter : null,
      patrol: Array.isArray(spec.patrol) ? spec.patrol : null,
      speed: spec.speed || 48,
      pause: spec.pause !== undefined ? spec.pause : 1.0,
      frame: 0,
      walkTimer: 0,
      patrolIdx: 0,
      pauseTimer: 0,
      bubbleTimer: Math.random() * 4.5,
      bubbleIdx: Math.floor(Math.random() * Math.max(1, (spec.chatter || []).length)),
      dialog: spec.dialog,
      action: spec.action || null,
      shop: spec.shop || null,
      storyId: spec.storyId || null,
      kovacId: spec.kovacId || spec.storyId || null,
      proximityText: spec.proximityText || null,
      proximityRadius: spec.proximityRadius || 0,
      spriteKind: spec.spriteKind || null,
      interactionKind: spec.interactionKind || null,
      sitting: !!spec.sitting,
      config: Object.assign({}, baseCfg, spec.config || {})
    });
  }

  // Crea una puerta hacia un aula/lab/oficina genérica dentro de un sector
  function addRoomDoor(map, opts) {
    const doorTile = opts.doorTile || (
      opts.room.type === 'computer_lab' ? T.DOOR_LAB_PC :
      opts.room.type === 'science_lab' ? T.DOOR_LAB_SCI :
      opts.room.type === 'office' ? T.DOOR_OFFICE :
      opts.room.type === 'restroom' ? T.DOOR_BATH :
      T.DOOR_CLASS
    );
    setTile(map, opts.x, opts.y, doorTile);
    addPortal(map, {
      x: opts.x,
      y: opts.y,
      targetScene: 'dynamic_room',
      targetRoom: opts.room,
      label: opts.label || opts.room.title,
      returnX: opts.returnX !== undefined ? opts.returnX : opts.x,
      returnY: opts.returnY !== undefined ? opts.returnY : opts.y + 1,
      returnDir: opts.returnDir !== undefined ? opts.returnDir : DIR.DOWN
    });
    if (opts.label) {
      addLabel(map, opts.x + 0.5, opts.y - 0.15, opts.label, {
        color: opts.room.type === 'computer_lab' ? '#7ef5ff' :
               opts.room.type === 'science_lab' ? '#95f5d8' :
               opts.room.type === 'office' ? '#f5d76e' :
               '#ffffff',
        size: 10,
        bg: 'rgba(10, 16, 24, 0.84)'
      });
    }
  }

  // Salida estándar desde un edificio/sector hacia el campus o hacia otro sector
  function addExitDoor(map, x, y, targetScene, targetX, targetY, targetDir, label, tileType) {
    setTile(map, x, y, tileType || T.EXIT_MAT);
    clearPropsAt(map, x, y);
    addPortal(map, {
      x,
      y,
      targetScene,
      targetX,
      targetY,
      targetDir: targetDir !== undefined ? targetDir : DIR.DOWN,
      label: label || 'Salir al campus'
    });
    if (label) {
      addLabel(map, x + 0.5, y - 0.15, label, {
        color: '#f5b82e',
        size: 10,
        bg: 'rgba(0, 62, 36, 0.88)'
      });
    }
  }

  // Dibuja un bloque de edificio en el campus exterior
  function drawBuildingExterior(map, spec) {
    const roofTile = ns.ROOF_BY_KEY[spec.roofKey] || T.ROOF_GRIS;
    const x = spec.x, y = spec.y, w = spec.w, h = spec.h;
    // Techo
    fillRect(map, x, y, w, Math.max(1, h - 1), roofTile);
    // Fachada frontal (última fila)
    const wallY = y + h - 1;
    fillRect(map, x, wallY, w, 1, spec.wallTile || T.WALL_EXT);
    // Ventanas en la fachada
    for (let dx = 1; dx < w - 1; dx += 2) {
      setTile(map, x + dx, wallY, T.WALL_WINDOW);
    }
    // Etiqueta del edificio en el centro del techo
    if (spec.label) {
      addLabel(map, x + w / 2, y + (h - 1) / 2, spec.label, {
        color: '#111827',
        bg: 'rgba(255,255,255,0.86)',
        size: spec.labelSize || 11
      });
    }
    // Registrar para minimapa
    map.buildings.push({
      id: spec.id,
      name: spec.name || spec.label,
      x, y, w, h,
      color: ns.SECTOR_COLORS[spec.roofKey] || '#9aa3ad',
      targetScene: spec.targetScene || null
    });
    // Puertas de acceso
    if (Array.isArray(spec.doors)) {
      spec.doors.forEach(function (d) {
        const dx = d.x;
        const dy = d.y;
        setTile(map, dx, dy, d.tile || T.DOOR_BUILDING);
        addPortal(map, {
          x: dx,
          y: dy,
          targetScene: d.targetScene,
          targetX: d.targetX,
          targetY: d.targetY,
          targetDir: d.targetDir !== undefined ? d.targetDir : DIR.UP,
          label: d.label || spec.name
        });
      });
    }
  }

  function isTileWalkable(map, x, y) {
    if (!inBounds(map, x, y)) return false;
    const t = getTile(map, x, y);
    if (SOLID_TILES.has(t)) return false;
    for (let i = 0; i < map.props.length; i++) {
      const p = map.props[i];
      if (p.solid && p.x === x && p.y === y) return false;
    }
    return true;
  }

  function getPortalAt(map, x, y) {
    for (let i = 0; i < map.portals.length; i++) {
      const p = map.portals[i];
      if (p.x === x && p.y === y) return p;
    }
    return null;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  ns.MapHelpers = {
    createMap,
    inBounds,
    getTile,
    setTile,
    fillRect,
    borderRect,
    buildInteriorShell,
    buildPavilion,
    addProp,
    clearPropsAt,
    addPortal,
    addLabel,
    addSign,
    addNPC,
    addRoomDoor,
    addExitDoor,
    drawBuildingExterior,
    isTileWalkable,
    getPortalAt,
    hashString
  };
})(window.UNLaM);
