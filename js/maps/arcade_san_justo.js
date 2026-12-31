window.UNLaM = window.UNLaM || {};
window.UNLaM.Maps = window.UNLaM.Maps || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const DIR = ns.DIR;
  const H = ns.MapHelpers;

  // Arcade & Ciber San Justo · Peatonal Arieta
  function buildArcadeSanJusto() {
    const w = 18;
    const h = 13;
    const map = H.createMap(
      'arcade_san_justo',
      'Arcade & Ciber San Justo',
      'Peatonal Arieta · Minijuegos, Trivia y Kiosco Gamer',
      w, h,
      T.FLOOR_LAB_PC,
      {
        campusZone: { x: 22, y: 110 },
        defaultSpawn: { x: 9, y: 11, dir: DIR.UP }
      }
    );

    H.buildInteriorShell(map, T.WALL_INT, T.FLOOR_LAB_PC);

    // Máquinas de Caza-Bugs DIIT (izquierda)
    [[2, 3], [4, 3], [2, 6], [4, 6]].forEach(function (pos) {
      H.addProp(map, pos[0], pos[1], PROP.PC_DESK, {
        solid: true,
        interact: {
          action: 'minigame_arcade',
          title: '🕹️ Caza-Bugs DIIT',
          text: 'Atrapá los bugs en la grilla 3×3 antes de que termine el tiempo (20s).'
        }
      });
    });

    // Estación de Trivia UNLaM Express (derecha)
    [[13, 3], [15, 3]].forEach(function (pos) {
      H.addProp(map, pos[0], pos[1], PROP.PC_DESK, {
        solid: true,
        interact: {
          action: 'minigame_trivia',
          title: '🧠 Trivia UNLaM Express',
          text: 'Respondé 5 preguntas rápidas sobre la UNLaM, San Justo y tecnología.'
        }
      });
    });
    H.addProp(map, 14, 1, PROP.TV_STAND, {
      solid: true,
      interact: {
        action: 'minigame_trivia',
        title: '🧠 Trivia UNLaM Express',
        text: 'Respondé 5 preguntas rápidas sobre la UNLaM, San Justo y tecnología.'
      }
    });

    // Barra Kiosco Gamer & Mejoras (arriba centro)
    [7, 8, 9, 10].forEach(function (kx) {
      H.addProp(map, kx, 2, PROP.BUFFET_COUNTER, {
        solid: true,
        interact: {
          action: 'shop',
          shop: 'arcade_kiosco',
          title: 'Kiosco Gamer & Mejoras',
          text: 'Snacks gamer, regalos, Auriculares Noise-Canceling y Mochila XL.'
        }
      });
    });

    // Mesas decorativas
    H.addProp(map, 7, 7, PROP.CAFE_TABLE, { solid: true });
    H.addProp(map, 11, 7, PROP.CAFE_TABLE, { solid: true });

    // Baño del local
    H.fillRect(map, 16, 9, 1, 2, T.FLOOR_BATH);
    H.addProp(map, 16, 10, PROP.TOILET, {
      solid: true,
      interact: { action: 'toilet', title: 'Baño del Arcade', text: 'Usar el baño (100%).' }
    });
    H.addLabel(map, 16.5, 8.6, 'BAÑO', { color: '#9ee0ff', bg: 'rgba(15,23,34,0.8)', size: 8 });

    // Pin coleccionable
    H.addProp(map, 2, 10, PROP.COLLECTIBLE_PIN, {
      interact: {
        action: 'collect_pin',
        pinId: 'pin_arcade',
        title: 'Pin UNLaM · Arcade San Justo',
        text: '¡Encontraste el pin dorado escondido en el Arcade & Ciber!'
      }
    });

    // Etiquetas
    H.addLabel(map, 3.5, 1.4, 'CAZA-BUGS', { color: '#7ef9ff', bg: 'rgba(12,24,40,0.88)', size: 8 });
    H.addLabel(map, 9, 1.1, 'KIOSCO GAMER', { color: '#f5b82e', bg: 'rgba(20,30,48,0.9)', size: 9 });
    H.addLabel(map, 14.5, 2.2, 'TRIVIA UNLaM', { color: '#ffcf70', bg: 'rgba(42,20,54,0.88)', size: 8 });

    // 5 NPCs
    H.addNPC(map, {
      x: 8, y: 3,
      name: 'Nacho (Encargado Ciber)',
      role: 'staff',
      action: 'shop',
      shop: 'arcade_kiosco',
      activity: '🛒 Kiosco Gamer',
      chatter: ['¡Pasá por los auriculares!', '¿A cuántos bugs llegás?'],
      gender: 'male',
      dir: DIR.DOWN,
      config: { hairStyle: 'short', hairColor: 'black', glasses: 'rect', topStyle: 'hoodie', topColor: 'unlam', bottomStyle: 'jeans', backpack: false },
      dialog: '¡Bienvenido al Arcade & Ciber San Justo! Tengo bebidas gamer, regalos y mejoras permanentes para estudiar más rápido y correr sin cansarte.'
    });

    H.addNPC(map, {
      x: 3, y: 4,
      name: 'Kira (Speedrunner)',
      role: 'student',
      kovacId: 'kira',
      interactionKind: 'arcade_reflex',
      activity: '🕹️ Caza-Bugs',
      proximityRadius: 3.5,
      proximityText: '¿Te animás a romper mi récord en Caza-Bugs?',
      chatter: ['¡12 bugs es mi marca!', 'Cuidado con las bombas'],
      gender: 'female',
      dir: DIR.UP,
      config: { hairStyle: 'ponytail', hairColor: 'red', topStyle: 'tshirt', topColor: 'coral', bottomStyle: 'jeans', backpack: true },
      dialog: '¡En Caza-Bugs DIIT tenés 20 segundos para aplastar bugs antes de que se escapen! Los dorados valen doble.'
    });

    H.addNPC(map, {
      x: 14, y: 4,
      name: 'Lucho (Trivia Master)',
      role: 'student',
      kovacId: 'lucho',
      interactionKind: 'arcade_trivia',
      activity: '🧠 Trivia',
      proximityRadius: 3.5,
      proximityText: '¿Sabés tanto de la UNLaM como decís?',
      chatter: ['5 preguntas en 45s', '¡Si acertás 4 te llevás bonus!'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'curly', hairColor: 'brown', glasses: 'round', topStyle: 'shirt', topColor: 'navy', bottomStyle: 'jeans', backpack: true },
      dialog: '¡Probá Trivia UNLaM Express! Si metés 4 o más correctas ganás premio extra y puntos de comprensión para tu materia.'
    });

    H.addNPC(map, {
      x: 2, y: 7,
      sitting: true,
      name: 'Fede (CS 1.6)',
      role: 'student',
      activity: '🎮 LAN San Justo',
      chatter: ['¡Rush B en Dust 2!'],
      gender: 'male',
      dir: DIR.UP,
      config: { hairStyle: 'buzz', hairColor: 'dkbrown', topStyle: 'hoodie', topColor: 'charcoal', backpack: false },
      dialog: 'Cuando salimos temprano del 100s nos venimos al ciber a tirar unas rondas LAN como en los viejos tiempos.'
    });

    H.addNPC(map, {
      x: 12, y: 7,
      sitting: true,
      name: 'Cami (Retro Gamer)',
      role: 'student',
      activity: '👾 Retro',
      chatter: ['Los auriculares te salvan la cursada'],
      gender: 'female',
      dir: DIR.LEFT,
      config: { hairStyle: 'bangs', hairColor: 'dkbrown', topStyle: 'tshirt', topColor: 'lilac', backpack: true },
      dialog: 'Tip posta: ahorrá para los Auriculares Noise-Canceling de Nacho. Estudiar con eso rinde un montón más.'
    });

    H.addExitDoor(map, 9, h - 1, 'plaza_san_justo', 8, 24, DIR.UP, 'SALIR A ARIETA');
    return map;
  }

  ns.Maps.buildArcadeSanJusto = buildArcadeSanJusto;
})(window.UNLaM);
