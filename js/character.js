window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const STORAGE_KEY = 'unlam_adventures_character_v1';

  const SKIN_TONES = [
    { id: 's1', name: 'Muy claro', base: '#fde2d0', shade: '#e5b89e', light: '#fff2e8' },
    { id: 's2', name: 'Claro', base: '#f5cfa8', shade: '#d4a379', light: '#ffe6ca' },
    { id: 's3', name: 'Trigueño claro', base: '#e2b086', shade: '#be885e', light: '#f4cca5' },
    { id: 's4', name: 'Trigueño', base: '#c68a5c', shade: '#9e653c', light: '#dda476' },
    { id: 's5', name: 'Moreno', base: '#94613c', shade: '#6e4326', light: '#b27b52' },
    { id: 's6', name: 'Oscuro', base: '#623f2a', shade: '#422819', light: '#7d5338' }
  ];

  const HAIR_COLORS = [
    { id: 'black', name: 'Negro', base: '#1e2028', shade: '#101218', light: '#3b4152' },
    { id: 'dkbrown', name: 'Castaño osc.', base: '#4a2f21', shade: '#2f1c12', light: '#6e4835' },
    { id: 'brown', name: 'Castaño', base: '#7c4d30', shade: '#59331d', light: '#9f6946' },
    { id: 'blonde', name: 'Rubio', base: '#dcb45c', shade: '#b58d39', light: '#f2d385' },
    { id: 'red', name: 'Pelirrojo', base: '#b84b2a', shade: '#8a3017', light: '#db6c45' },
    { id: 'blue', name: 'Azul', base: '#2b5ca8', shade: '#1c3e75', light: '#4d82d4' },
    { id: 'purple', name: 'Violeta', base: '#7a45a8', shade: '#542a78', light: '#a36cd1' },
    { id: 'silver', name: 'Gris / Plata', base: '#a6aeb8', shade: '#7a838f', light: '#d0d7df' }
  ];

  const HAIR_STYLES = [
    { id: 'short', name: 'Corto' },
    { id: 'bangs', name: 'Flequillo' },
    { id: 'curly', name: 'Rulos' },
    { id: 'long', name: 'Largo lacio' },
    { id: 'ponytail', name: 'Colita' },
    { id: 'bun', name: 'Rodete' },
    { id: 'wavy', name: 'Ondas' },
    { id: 'buzz', name: 'Rapado' }
  ];

  const EYE_COLORS = [
    { id: 'brown', name: 'Marrón', hex: '#4f3220' },
    { id: 'black', name: 'Negro', hex: '#14171f' },
    { id: 'blue', name: 'Celeste', hex: '#3988c9' },
    { id: 'green', name: 'Verde', hex: '#2e8b57' },
    { id: 'hazel', name: 'Avellana', hex: '#8c6d2f' }
  ];

  const GLASSES = [
    { id: 'none', name: 'Sin' },
    { id: 'rect', name: 'Rectang.' },
    { id: 'round', name: 'Redondos' }
  ];

  const FACIAL_HAIR = [
    { id: 'none', name: 'Sin' },
    { id: 'stubble', name: 'Sombra' },
    { id: 'mustache', name: 'Bigote' },
    { id: 'beard', name: 'Barba' }
  ];

  const CHEEK_DETAILS = [
    { id: 'none', name: 'Natural' },
    { id: 'blush', name: 'Rubor' },
    { id: 'freckles', name: 'Pecas' }
  ];

  const TOP_STYLES = [
    { id: 'unlam_jacket', name: 'Campera UNLaM' },
    { id: 'hoodie', name: 'Buzo' },
    { id: 'tshirt', name: 'Remera' },
    { id: 'shirt', name: 'Camisa' }
  ];

  const TOP_COLORS = [
    { id: 'unlam', name: 'Verde UNLaM', base: '#008751', shade: '#005d37', light: '#28b87b' },
    { id: 'navy', name: 'Azul marino', base: '#28456e', shade: '#182b47', light: '#44689c' },
    { id: 'burgundy', name: 'Bordó', base: '#8c2d3f', shade: '#5e1a27', light: '#b8485c' },
    { id: 'mustard', name: 'Mostaza', base: '#d6a02a', shade: '#a67617', light: '#f0c04e' },
    { id: 'coral', name: 'Coral', base: '#d96459', shade: '#ab4239', light: '#f0897f' },
    { id: 'lilac', name: 'Lila', base: '#8267b5', shade: '#5d448c', light: '#a78fd4' },
    { id: 'white', name: 'Blanco', base: '#e6ebf0', shade: '#b8c3cf', light: '#ffffff' },
    { id: 'charcoal', name: 'Gris oscuro', base: '#3d4552', shade: '#242933', light: '#5c6678' }
  ];

  const BOTTOM_STYLES = [
    { id: 'jeans', name: 'Jean' },
    { id: 'joggers', name: 'Jogging' },
    { id: 'skirt', name: 'Pollera' },
    { id: 'shorts', name: 'Short' }
  ];

  const BOTTOM_COLORS = [
    { id: 'denim', name: 'Jean azul', base: '#365880', shade: '#223a57', light: '#5279a6' },
    { id: 'black', name: 'Negro', base: '#272c36', shade: '#161921', light: '#424957' },
    { id: 'khaki', name: 'Beige', base: '#a8926e', shade: '#7d6a4c', light: '#c7b28f' },
    { id: 'gray', name: 'Gris', base: '#626b78', shade: '#434a54', light: '#828d9c' },
    { id: 'olive', name: 'Verde oliva', base: '#4a6144', shade: '#31422c', light: '#688260' },
    { id: 'burgundy', name: 'Bordó', base: '#6e2e3d', shade: '#4a1b26', light: '#944658' }
  ];

  const BACKPACK_COLORS = [
    { id: 'orange', name: 'Naranja', base: '#d96b2b', shade: '#a34817', light: '#f28e50' },
    { id: 'green', name: 'Verde', base: '#1f7a53', shade: '#125236', light: '#3ba677' },
    { id: 'blue', name: 'Azul', base: '#2f5fa8', shade: '#1d4075', light: '#5184d1' },
    { id: 'red', name: 'Rojo', base: '#b8353f', shade: '#822028', light: '#db5863' },
    { id: 'black', name: 'Negro', base: '#2e3440', shade: '#1b1f26', light: '#4b5463' },
    { id: 'yellow', name: 'Amarillo', base: '#d9aa2b', shade: '#a67e16', light: '#f2cb57' }
  ];

  const PALETTES = {
    SKIN_TONES,
    HAIR_COLORS,
    HAIR_STYLES,
    EYE_COLORS,
    GLASSES,
    FACIAL_HAIR,
    CHEEK_DETAILS,
    TOP_STYLES,
    TOP_COLORS,
    BOTTOM_STYLES,
    BOTTOM_COLORS,
    BACKPACK_COLORS
  };

  function findById(list, id) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  function defaultCharacter(gender) {
    if (gender === 'female') {
      return {
        name: 'Estudiante',
        gender: 'female',
        skin: 's2',
        hairStyle: 'long',
        hairColor: 'dkbrown',
        eyeColor: 'brown',
        glasses: 'none',
        facialHair: 'none',
        cheekDetail: 'blush',
        topStyle: 'unlam_jacket',
        topColor: 'unlam',
        bottomStyle: 'skirt',
        bottomColor: 'denim',
        backpack: true,
        backpackColor: 'yellow'
      };
    }
    return {
      name: 'Estudiante',
      gender: 'male',
      skin: 's2',
      hairStyle: 'short',
      hairColor: 'dkbrown',
      eyeColor: 'brown',
      glasses: 'none',
      facialHair: 'none',
      cheekDetail: 'none',
      topStyle: 'unlam_jacket',
      topColor: 'unlam',
      bottomStyle: 'jeans',
      bottomColor: 'denim',
      backpack: true,
      backpackColor: 'orange'
    };
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)].id;
  }

  function randomizeCharacter(keepName, forceGender) {
    const gender = forceGender || (Math.random() < 0.5 ? 'male' : 'female');
    const femaleHairs = ['bangs', 'long', 'ponytail', 'bun', 'wavy', 'curly'];
    const maleHairs = ['short', 'curly', 'bangs', 'wavy', 'buzz'];
    const hairPool = gender === 'female' ? femaleHairs : maleHairs;
    const bottomPool = gender === 'female' ? ['jeans', 'skirt', 'shorts', 'joggers'] : ['jeans', 'joggers', 'shorts'];
    const facialPool = gender === 'male' ? ['none', 'none', 'stubble', 'beard', 'mustache'] : ['none'];
    return {
      name: keepName || 'Estudiante',
      gender,
      skin: pick(SKIN_TONES),
      hairStyle: hairPool[Math.floor(Math.random() * hairPool.length)],
      hairColor: pick(HAIR_COLORS),
      eyeColor: pick(EYE_COLORS),
      glasses: Math.random() < 0.35 ? (Math.random() < 0.5 ? 'rect' : 'round') : 'none',
      facialHair: facialPool[Math.floor(Math.random() * facialPool.length)],
      cheekDetail: gender === 'female' ? (Math.random() < 0.55 ? 'blush' : 'freckles') : (Math.random() < 0.25 ? 'freckles' : 'none'),
      topStyle: pick(TOP_STYLES),
      topColor: pick(TOP_COLORS),
      bottomStyle: bottomPool[Math.floor(Math.random() * bottomPool.length)],
      bottomColor: pick(BOTTOM_COLORS),
      backpack: Math.random() < 0.85,
      backpackColor: pick(BACKPACK_COLORS)
    };
  }

  function loadCharacter() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return Object.assign(defaultCharacter(parsed.gender || 'male'), parsed);
    } catch (err) {
      return null;
    }
  }

  function saveCharacter(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (err) {}
  }

  // Helper pixel rect
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  // Dibuja un frame de 24x32 píxeles lógicos
  // dir: 0=DOWN, 1=LEFT, 2=RIGHT, 3=UP
  // frame: 0=idle, 1=pasoA, 2=idle, 3=pasoB
  function drawSpriteFrame(ctx, ox, oy, cfg, dir, frame) {
    const skin = findById(SKIN_TONES, cfg.skin);
    const hair = findById(HAIR_COLORS, cfg.hairColor);
    const eye = findById(EYE_COLORS, cfg.eyeColor);
    const top = findById(TOP_COLORS, cfg.topColor);
    const bot = findById(BOTTOM_COLORS, cfg.bottomColor);
    const pack = findById(BACKPACK_COLORS, cfg.backpackColor);
    const isFemale = cfg.gender === 'female';
    const isWalk = frame === 1 || frame === 3;
    const stepA = frame === 1;
    const stepB = frame === 3;
    const bob = isWalk ? -1 : 0;

    const shoeBase = isFemale ? '#5a3a42' : '#2d3138';
    const shoeSole = '#15181f';
    const outline = '#18141c';
    const torsoW = isFemale ? 8 : 10;
    const torsoX = isFemale ? 8 : 7;

    ctx.save();
    ctx.translate(ox, oy);

    // Sombra bajo los pies
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(6, 29, 12, 2);
    ctx.fillRect(8, 28, 8, 1);

    // Espalda: pelo largo detrás del cuerpo si corresponde
    if (dir === 0 && (cfg.hairStyle === 'long' || cfg.hairStyle === 'wavy')) {
      px(ctx, 5, 10 + bob, 14, 10, hair.shade);
      px(ctx, 6, 11 + bob, 12, 9, hair.base);
      if (cfg.hairStyle === 'wavy') {
        px(ctx, 4, 14 + bob, 2, 5, hair.shade);
        px(ctx, 18, 14 + bob, 2, 5, hair.shade);
      }
    }

    // Si mira de frente o de costado, mochila atrás
    if (cfg.backpack && (dir === 1 || dir === 2)) {
      const bx = dir === 1 ? 15 : 4;
      px(ctx, bx, 15 + bob, 5, 9, outline);
      px(ctx, bx + 1, 16 + bob, 3, 7, pack.base);
      px(ctx, bx + 1, 16 + bob, 3, 2, pack.light);
      px(ctx, bx + 1, 21 + bob, 3, 2, pack.shade);
    }

    // --- PIERNAS Y ZAPATOS ---
    const lLegY = stepA ? 24 : stepB ? 22 : 23;
    const rLegY = stepA ? 22 : stepB ? 24 : 23;
    const isShortOrSkirt = cfg.bottomStyle === 'skirt' || cfg.bottomStyle === 'shorts';

    if (dir === 0 || dir === 3) {
      // Pierna izquierda
      px(ctx, 8, 22 + bob, 3, 6, outline);
      px(ctx, 8, 23, 3, lLegY - 23 + 3, isShortOrSkirt ? skin.base : bot.base);
      if (!isShortOrSkirt) px(ctx, 8, 23, 1, 3, bot.shade);
      px(ctx, 8, lLegY + 3, 3, 2, shoeBase);
      px(ctx, 8, lLegY + 4, 3, 1, shoeSole);

      // Pierna derecha
      px(ctx, 13, 22 + bob, 3, 6, outline);
      px(ctx, 13, 23, 3, rLegY - 23 + 3, isShortOrSkirt ? skin.base : bot.base);
      if (!isShortOrSkirt) px(ctx, 15, 23, 1, 3, bot.shade);
      px(ctx, 13, rLegY + 3, 3, 2, shoeBase);
      px(ctx, 13, rLegY + 4, 3, 1, shoeSole);

      // Prenda inferior (cintura / pollera / short / pantalón)
      if (cfg.bottomStyle === 'skirt') {
        px(ctx, 6, 21 + bob, 12, 4, outline);
        px(ctx, 7, 21 + bob, 10, 3, bot.base);
        px(ctx, 7, 23 + bob, 10, 1, bot.shade);
        px(ctx, 9, 21 + bob, 1, 3, bot.light);
        px(ctx, 14, 21 + bob, 1, 3, bot.light);
      } else if (cfg.bottomStyle === 'shorts') {
        px(ctx, 7, 21 + bob, 10, 4, outline);
        px(ctx, 8, 21 + bob, 8, 3, bot.base);
        px(ctx, 11, 23 + bob, 2, 2, outline);
      } else {
        px(ctx, 7, 21 + bob, 10, 3, bot.base);
        px(ctx, 7, 21 + bob, 10, 1, bot.shade);
        if (cfg.bottomStyle === 'joggers') {
          px(ctx, 8, lLegY + 2, 3, 1, bot.light);
          px(ctx, 13, rLegY + 2, 3, 1, bot.light);
        }
      }
    } else {
      // Perfil (LEFT / RIGHT)
      const legOffset = stepA ? 2 : stepB ? -2 : 0;
      // Pierna trasera
      px(ctx, 10 - legOffset, 23, 3, 4, isShortOrSkirt ? skin.shade : bot.shade);
      px(ctx, 10 - legOffset, 27, 4, 2, shoeSole);
      // Pierna delantera
      px(ctx, 10 + legOffset, 23, 3, 4, isShortOrSkirt ? skin.base : bot.base);
      px(ctx, 10 + legOffset, 27, 4, 2, shoeBase);
      if (cfg.bottomStyle === 'skirt') {
        px(ctx, 8, 21 + bob, 8, 4, outline);
        px(ctx, 9, 21 + bob, 6, 3, bot.base);
        px(ctx, 9, 23 + bob, 6, 1, bot.shade);
      } else {
        px(ctx, 9, 21 + bob, 6, 3, bot.base);
      }
    }

    // --- TORSO ---
    if (dir === 0 || dir === 3) {
      // Brazos
      const armShiftL = stepA ? -1 : stepB ? 1 : 0;
      const armShiftR = stepA ? 1 : stepB ? -1 : 0;
      const isShortSleeve = cfg.topStyle === 'tshirt';
      const armL = torsoX - 2;
      const armR = torsoX + torsoW;
      px(ctx, armL, 15 + bob + armShiftL, 2, 6, outline);
      px(ctx, armL, 15 + bob + armShiftL, 2, isShortSleeve ? 3 : 5, top.shade);
      px(ctx, armL, (isShortSleeve ? 18 : 20) + bob + armShiftL, 2, isShortSleeve ? 3 : 2, skin.base);

      px(ctx, armR, 15 + bob + armShiftR, 2, 6, outline);
      px(ctx, armR, 15 + bob + armShiftR, 2, isShortSleeve ? 3 : 5, top.shade);
      px(ctx, armR, (isShortSleeve ? 18 : 20) + bob + armShiftR, 2, isShortSleeve ? 3 : 2, skin.base);

      // Cuerpo prenda superior
      px(ctx, torsoX - 1, 14 + bob, torsoW + 2, 8, outline);
      px(ctx, torsoX, 15 + bob, torsoW, 6, top.base);
      px(ctx, torsoX, 15 + bob, torsoW, 1, top.light);
      px(ctx, torsoX, 20 + bob, torsoW, 1, top.shade);

      if (dir === 0) {
        if (cfg.topStyle === 'unlam_jacket') {
          // Campera UNLaM con cierre blanco y detalle dorado
          px(ctx, 11, 15 + bob, 2, 6, '#e8eef5');
          px(ctx, 11, 15 + bob, 1, 6, '#b7c2d1');
          px(ctx, torsoX + 1, 16 + bob, 2, 1, '#f5b82e');
          px(ctx, torsoX + torsoW - 3, 17 + bob, 2, 1, top.light);
        } else if (cfg.topStyle === 'hoodie') {
          // Cordones y bolsillo canguro
          px(ctx, 10, 15 + bob, 1, 3, '#f2f5fa');
          px(ctx, 13, 15 + bob, 1, 3, '#f2f5fa');
          px(ctx, torsoX + 1, 19 + bob, torsoW - 2, 1, top.shade);
        } else if (cfg.topStyle === 'shirt') {
          // Cuello camisa y botones
          px(ctx, 10, 15 + bob, 4, 1, '#ffffff');
          px(ctx, 11, 16 + bob, 1, 1, '#d8e0eb');
          px(ctx, 11, 18 + bob, 1, 1, '#d8e0eb');
        }
        // Tiras de mochila adelante
        if (cfg.backpack) {
          px(ctx, torsoX + 1, 15 + bob, 1, 5, pack.base);
          px(ctx, torsoX + torsoW - 2, 15 + bob, 1, 5, pack.base);
        }
      } else {
        // Espalda: si lleva mochila la dibujamos grande
        if (cfg.backpack) {
          px(ctx, 7, 15 + bob, 10, 9, outline);
          px(ctx, 8, 16 + bob, 8, 7, pack.base);
          px(ctx, 8, 16 + bob, 8, 2, pack.light);
          px(ctx, 9, 20 + bob, 6, 2, pack.shade);
          px(ctx, 11, 18 + bob, 2, 1, '#f5b82e'); // cierre
        } else if (cfg.topStyle === 'unlam_jacket') {
          px(ctx, 9, 17 + bob, 6, 2, '#f5b82e');
        }
      }
    } else {
      // Torso de perfil
      px(ctx, 8, 14 + bob, 8, 8, outline);
      px(ctx, 9, 15 + bob, 6, 6, top.base);
      px(ctx, 9, 15 + bob, 6, 1, top.light);
      const armX = 11 + (stepA ? 1 : stepB ? -1 : 0);
      px(ctx, armX, 16 + bob, 3, 5, top.shade);
      px(ctx, armX, 20 + bob, 2, 2, skin.base);
      if (cfg.backpack) {
        const strapX = dir === 1 ? 13 : 9;
        px(ctx, strapX, 15 + bob, 2, 5, pack.base);
      }
    }

    // --- CUELLO ---
    px(ctx, 10, 13 + bob, 4, 2, skin.shade);

    // --- CABEZA ---
    px(ctx, 6, 4 + bob, 12, 10, outline);
    px(ctx, 7, 5 + bob, 10, 8, skin.base);
    px(ctx, 7, 12 + bob, 10, 1, skin.shade);

    if (dir === 0) {
      // Orejas
      px(ctx, 6, 8 + bob, 1, 3, skin.shade);
      px(ctx, 17, 8 + bob, 1, 3, skin.shade);

      // Ojos (con más detalle / pestañas en femenino)
      px(ctx, 9, 8 + bob, 2, 2, '#ffffff');
      px(ctx, 13, 8 + bob, 2, 2, '#ffffff');
      px(ctx, 9, 8 + bob, 2, 2, eye.hex);
      px(ctx, 13, 8 + bob, 2, 2, eye.hex);
      px(ctx, 9, 8 + bob, 1, 1, '#ffffff'); // brillo
      px(ctx, 13, 8 + bob, 1, 1, '#ffffff');
      if (isFemale) {
        px(ctx, 8, 8 + bob, 1, 1, outline);
        px(ctx, 15, 8 + bob, 1, 1, outline);
        px(ctx, 9, 7 + bob, 2, 1, hair.shade);
        px(ctx, 13, 7 + bob, 2, 1, hair.shade);
      } else {
        px(ctx, 9, 7 + bob, 2, 1, hair.base);
        px(ctx, 13, 7 + bob, 2, 1, hair.base);
      }

      // Facciones: rubor / pecas
      if (cfg.cheekDetail === 'blush') {
        px(ctx, 8, 10 + bob, 2, 1, '#e88b92');
        px(ctx, 14, 10 + bob, 2, 1, '#e88b92');
      } else if (cfg.cheekDetail === 'freckles') {
        px(ctx, 8, 10 + bob, 1, 1, '#b57b58');
        px(ctx, 10, 10 + bob, 1, 1, '#b57b58');
        px(ctx, 13, 10 + bob, 1, 1, '#b57b58');
        px(ctx, 15, 10 + bob, 1, 1, '#b57b58');
      }

      // Boca
      px(ctx, 11, 11 + bob, 2, 1, isFemale ? '#c76470' : '#9c5a4c');

      // Vello facial
      if (cfg.facialHair === 'stubble') {
        px(ctx, 8, 12 + bob, 8, 1, 'rgba(30,24,20,0.35)');
        px(ctx, 10, 11 + bob, 4, 1, 'rgba(30,24,20,0.2)');
      } else if (cfg.facialHair === 'mustache') {
        px(ctx, 10, 10 + bob, 4, 1, hair.shade);
      } else if (cfg.facialHair === 'beard') {
        px(ctx, 7, 10 + bob, 1, 3, hair.base);
        px(ctx, 16, 10 + bob, 1, 3, hair.base);
        px(ctx, 8, 11 + bob, 8, 2, hair.base);
        px(ctx, 10, 12 + bob, 4, 1, hair.shade);
        px(ctx, 11, 11 + bob, 2, 1, '#a66256');
      }

      // Anteojos
      if (cfg.glasses === 'rect') {
        px(ctx, 8, 8 + bob, 4, 1, '#1e2430');
        px(ctx, 12, 8 + bob, 1, 1, '#1e2430');
        px(ctx, 13, 8 + bob, 3, 1, '#1e2430');
        px(ctx, 8, 10 + bob, 3, 1, '#1e2430');
        px(ctx, 13, 10 + bob, 3, 1, '#1e2430');
        px(ctx, 8, 8 + bob, 1, 3, '#1e2430');
        px(ctx, 15, 8 + bob, 1, 3, '#1e2430');
        px(ctx, 11, 8 + bob, 1, 3, '#1e2430');
        px(ctx, 12, 8 + bob, 1, 3, '#1e2430');
      } else if (cfg.glasses === 'round') {
        px(ctx, 9, 7 + bob, 2, 1, '#5a3d24');
        px(ctx, 13, 7 + bob, 2, 1, '#5a3d24');
        px(ctx, 8, 8 + bob, 1, 2, '#5a3d24');
        px(ctx, 11, 8 + bob, 2, 1, '#5a3d24');
        px(ctx, 15, 8 + bob, 1, 2, '#5a3d24');
        px(ctx, 9, 10 + bob, 2, 1, '#5a3d24');
        px(ctx, 13, 10 + bob, 2, 1, '#5a3d24');
      }
    } else if (dir === 1 || dir === 2) {
      // Perfil
      const eyeX = dir === 1 ? 8 : 14;
      px(ctx, eyeX, 8 + bob, 2, 2, eye.hex);
      px(ctx, eyeX, 8 + bob, 1, 1, '#ffffff');
      if (isFemale) px(ctx, eyeX + (dir === 1 ? -1 : 2), 8 + bob, 1, 1, outline);
      // Nariz
      px(ctx, dir === 1 ? 6 : 17, 9 + bob, 1, 2, skin.shade);
      // Boca
      px(ctx, dir === 1 ? 8 : 15, 11 + bob, 1, 1, '#9c5a4c');
      if (cfg.facialHair === 'beard') {
        px(ctx, dir === 1 ? 7 : 13, 11 + bob, 4, 2, hair.base);
      }
      if (cfg.glasses !== 'none') {
        px(ctx, dir === 1 ? 7 : 13, 8 + bob, 4, 1, '#1e2430');
        px(ctx, dir === 1 ? 10 : 12, 8 + bob, 3, 1, '#1e2430');
      }
    }

    // --- CABELLO ---
    drawHair(ctx, cfg.hairStyle, hair, dir, bob);

    ctx.restore();
  }

  function drawHair(ctx, style, hair, dir, bob) {
    const outline = '#18141c';
    if (style === 'buzz') {
      px(ctx, 7, 4 + bob, 10, 2, hair.base);
      px(ctx, 7, 5 + bob, 10, 1, hair.shade);
      if (dir === 3) px(ctx, 7, 5 + bob, 10, 7, hair.base);
      return;
    }

    // Casco superior común
    px(ctx, 6, 3 + bob, 12, 3, outline);
    px(ctx, 7, 3 + bob, 10, 3, hair.base);
    px(ctx, 8, 3 + bob, 6, 1, hair.light);

    if (dir === 3) {
      // Espalda: cubrir cabeza
      px(ctx, 6, 4 + bob, 12, 8, hair.base);
      px(ctx, 7, 4 + bob, 10, 1, hair.light);
      px(ctx, 6, 11 + bob, 12, 2, hair.shade);
      if (style === 'long' || style === 'wavy') {
        px(ctx, 5, 6 + bob, 14, 13, hair.base);
        px(ctx, 6, 6 + bob, 4, 11, hair.light);
        px(ctx, 5, 17 + bob, 14, 2, hair.shade);
      } else if (style === 'ponytail') {
        px(ctx, 10, 11 + bob, 4, 1, '#e85d72');
        px(ctx, 10, 12 + bob, 4, 7, hair.base);
        px(ctx, 11, 13 + bob, 2, 5, hair.light);
      } else if (style === 'bun') {
        px(ctx, 9, 1 + bob, 6, 4, outline);
        px(ctx, 10, 2 + bob, 4, 3, hair.base);
        px(ctx, 11, 2 + bob, 2, 1, hair.light);
      } else if (style === 'curly') {
        px(ctx, 5, 4 + bob, 14, 7, hair.base);
        px(ctx, 6, 2 + bob, 3, 2, hair.base);
        px(ctx, 11, 2 + bob, 4, 2, hair.light);
        px(ctx, 15, 2 + bob, 3, 2, hair.base);
      }
      return;
    }

    if (dir === 0) {
      if (style === 'short') {
        px(ctx, 6, 5 + bob, 12, 2, hair.base);
        px(ctx, 6, 6 + bob, 2, 3, hair.shade);
        px(ctx, 16, 6 + bob, 2, 3, hair.shade);
        px(ctx, 9, 6 + bob, 2, 1, hair.base);
      } else if (style === 'bangs') {
        px(ctx, 6, 4 + bob, 12, 3, hair.base);
        px(ctx, 6, 6 + bob, 12, 1, hair.shade);
        px(ctx, 6, 7 + bob, 2, 4, hair.base);
        px(ctx, 16, 7 + bob, 2, 4, hair.base);
      } else if (style === 'curly') {
        px(ctx, 5, 3 + bob, 14, 4, hair.base);
        px(ctx, 6, 2 + bob, 3, 2, hair.light);
        px(ctx, 11, 2 + bob, 4, 2, hair.base);
        px(ctx, 15, 2 + bob, 3, 2, hair.light);
        px(ctx, 5, 6 + bob, 2, 4, hair.shade);
        px(ctx, 17, 6 + bob, 2, 4, hair.shade);
      } else if (style === 'long') {
        px(ctx, 5, 4 + bob, 14, 3, hair.base);
        px(ctx, 5, 6 + bob, 2, 8, hair.base);
        px(ctx, 17, 6 + bob, 2, 8, hair.base);
        px(ctx, 7, 6 + bob, 3, 1, hair.base);
        px(ctx, 14, 6 + bob, 3, 1, hair.base);
      } else if (style === 'wavy') {
        px(ctx, 5, 4 + bob, 14, 3, hair.base);
        px(ctx, 5, 6 + bob, 2, 7, hair.base);
        px(ctx, 17, 6 + bob, 2, 7, hair.base);
        px(ctx, 8, 6 + bob, 4, 1, hair.base);
        px(ctx, 4, 9 + bob, 2, 4, hair.shade);
        px(ctx, 18, 9 + bob, 2, 4, hair.shade);
      } else if (style === 'ponytail') {
        px(ctx, 6, 4 + bob, 12, 3, hair.base);
        px(ctx, 6, 6 + bob, 2, 3, hair.shade);
        px(ctx, 16, 6 + bob, 2, 3, hair.shade);
        px(ctx, 17, 2 + bob, 3, 3, hair.base);
        px(ctx, 17, 4 + bob, 1, 1, '#e85d72');
      } else if (style === 'bun') {
        px(ctx, 9, 0 + bob, 6, 3, outline);
        px(ctx, 10, 1 + bob, 4, 2, hair.base);
        px(ctx, 11, 1 + bob, 2, 1, hair.light);
        px(ctx, 6, 5 + bob, 12, 2, hair.base);
        px(ctx, 6, 6 + bob, 2, 3, hair.shade);
        px(ctx, 16, 6 + bob, 2, 3, hair.shade);
      }
    } else {
      // Perfil izquierdo/derecho
      const backX = dir === 1 ? 14 : 6;
      px(ctx, 6, 4 + bob, 12, 3, hair.base);
      px(ctx, backX, 6 + bob, 4, 6, hair.base);
      if (style === 'long' || style === 'wavy') {
        px(ctx, backX, 9 + bob, 4, 9, hair.base);
      } else if (style === 'ponytail') {
        const pxTail = dir === 1 ? 18 : 3;
        px(ctx, pxTail, 6 + bob, 3, 8, hair.base);
        px(ctx, dir === 1 ? 17 : 6, 6 + bob, 1, 2, '#e85d72');
      } else if (style === 'bun') {
        const bx = dir === 1 ? 16 : 5;
        px(ctx, bx, 2 + bob, 3, 4, hair.base);
      } else if (style === 'curly') {
        px(ctx, 5, 2 + bob, 14, 4, hair.base);
      }
    }
  }

  function buildCharacterSheet(cfg) {
    const fw = 24;
    const fh = 32;
    const canvas = document.createElement('canvas');
    canvas.width = fw * 4;
    canvas.height = fh * 4;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let dir = 0; dir < 4; dir++) {
      for (let frame = 0; frame < 4; frame++) {
        drawSpriteFrame(ctx, frame * fw, dir * fh, cfg, dir, frame);
      }
    }
    return { canvas, fw, fh };
  }

  function drawCharacterFrame(ctx, sheet, dir, frame, dx, dy, scale) {
    const s = scale || 1.5;
    const dw = Math.round(sheet.fw * s);
    const dh = Math.round(sheet.fh * s);
    ctx.drawImage(
      sheet.canvas,
      (frame % 4) * sheet.fw,
      (dir % 4) * sheet.fh,
      sheet.fw,
      sheet.fh,
      Math.round(dx),
      Math.round(dy),
      dw,
      dh
    );
  }

  function drawCharacterPortrait(canvas, cfg) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const off = document.createElement('canvas');
    off.width = 24;
    off.height = 32;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;
    drawSpriteFrame(octx, 0, 0, cfg, 0, 0);
    ctx.drawImage(off, 4, 0, 16, 17, 0, 0, canvas.width, canvas.height);
  }

  function drawDogSprite(ctx, dir, frame, x, y) {
    const f = frame % 4;
    const step = (f === 1 || f === 3) ? (f === 1 ? -1 : 1) : 0;
    const tailBob = (f % 2 === 0) ? -1 : 1;
    const dx = Math.round(x);
    const dy = Math.round(y);
    const fur = '#d49a4a';
    const furLight = '#ecc078';
    const furShade = '#a66f2b';
    const ear = '#85521d';
    const collar = '#008751';
    const nose = '#231a14';

    ctx.save();
    ctx.translate(dx, dy);

    // Sombra suave
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(6, 26, 20, 4);

    if (dir === 1 || dir === 2) {
      // Perfil (izquierda o derecha)
      if (dir === 1) {
        ctx.translate(32, 0);
        ctx.scale(-1, 1);
      }
      // Cola alegre
      px(ctx, 3, 14 + tailBob, 4, 2, furShade);
      px(ctx, 2, 12 + tailBob, 2, 3, fur);
      // Patas traseras y delanteras animadas
      px(ctx, 8 - step, 22, 3, 5, furShade);
      px(ctx, 11 + step, 22, 3, 5, fur);
      px(ctx, 17 - step, 22, 3, 5, furShade);
      px(ctx, 20 + step, 22, 3, 5, fur);
      // Cuerpo
      px(ctx, 7, 15, 16, 8, fur);
      px(ctx, 8, 15, 14, 3, furLight);
      px(ctx, 7, 21, 16, 2, furShade);
      // Collar verde UNLaM
      px(ctx, 20, 14, 3, 5, collar);
      px(ctx, 22, 18, 2, 2, '#f5b82e');
      // Cabeza
      px(ctx, 19, 8, 10, 9, fur);
      px(ctx, 20, 8, 8, 3, furLight);
      // Hocico y nariz
      px(ctx, 26, 12, 4, 4, furLight);
      px(ctx, 29, 12, 2, 2, nose);
      // Oreja caída
      px(ctx, 19, 9, 4, 6, ear);
      // Ojo
      px(ctx, 25, 10, 2, 2, nose);
    } else if (dir === 3) {
      // Espalda
      px(ctx, 10 - step, 22, 3, 5, furShade);
      px(ctx, 19 + step, 22, 3, 5, furShade);
      px(ctx, 9, 13, 14, 10, fur);
      px(ctx, 10, 13, 12, 3, furLight);
      px(ctx, 15 + tailBob, 16, 3, 6, furShade);
      px(ctx, 10, 6, 12, 8, fur);
      px(ctx, 8, 7, 3, 5, ear);
      px(ctx, 21, 7, 3, 5, ear);
      px(ctx, 10, 13, 12, 2, collar);
    } else {
      // Frente
      px(ctx, 10 - step, 22, 3, 5, furShade);
      px(ctx, 19 + step, 22, 3, 5, furShade);
      px(ctx, 9, 15, 14, 8, fur);
      px(ctx, 11, 16, 10, 5, furLight);
      // Collar verde UNLaM + chapita
      px(ctx, 10, 14, 12, 2, collar);
      px(ctx, 15, 16, 2, 2, '#f5b82e');
      // Cola asomando atrás
      px(ctx, 22, 16 + tailBob, 3, 2, furShade);
      // Cabeza y orejas
      px(ctx, 9, 6, 14, 9, fur);
      px(ctx, 10, 6, 12, 3, furLight);
      px(ctx, 7, 7, 3, 6, ear);
      px(ctx, 22, 7, 3, 6, ear);
      // Ojos, hocico y nariz
      px(ctx, 12, 9, 2, 2, nose);
      px(ctx, 18, 9, 2, 2, nose);
      px(ctx, 13, 11, 6, 3, furLight);
      px(ctx, 15, 11, 2, 2, nose);
      px(ctx, 15, 13, 2, 1, '#e86f7c');
    }

    ctx.restore();
  }

  function drawCatSprite(ctx, dir, frame, x, y) {
    const step = (frame % 4 === 1) ? 1 : (frame % 4 === 3 ? -1 : 0);
    const tailBob = (frame % 2 === 0) ? -1 : 1;
    const fur = '#f09441';
    const furLight = '#ffd1a1';
    const furShade = '#b85c21';
    const earIn = '#f28b9a';
    const collar = '#2ec4b6';
    const eye = '#18202c';

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    // Sombra suave
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.fillRect(6, 23, 18, 4);

    // Colita parada moviéndose
    ctx.fillStyle = furShade;
    ctx.fillRect(4, 12 + tailBob, 3, 6);
    ctx.fillRect(3, 9 + tailBob, 3, 4);

    // Patitas animadas
    ctx.fillStyle = furLight;
    ctx.fillRect(9 - step, 21, 3, 3);
    ctx.fillRect(14 + step, 21, 3, 3);
    ctx.fillRect(19 - step, 21, 3, 3);

    // Cuerpo
    ctx.fillStyle = fur;
    ctx.fillRect(7, 14, 16, 8);
    ctx.fillStyle = furShade;
    ctx.fillRect(9, 14, 2, 3);
    ctx.fillRect(14, 14, 2, 3);
    ctx.fillStyle = furLight;
    ctx.fillRect(10, 18, 8, 4);

    // Collar celeste + cascabel dorado
    ctx.fillStyle = collar;
    ctx.fillRect(18, 14, 3, 5);
    ctx.fillStyle = '#f5b82e';
    ctx.fillRect(19, 18, 2, 2);

    // Cabeza y orejas puntiagudas
    ctx.fillStyle = fur;
    ctx.fillRect(16, 7, 11, 9);
    ctx.fillStyle = fur;
    ctx.fillRect(16, 4, 3, 4);
    ctx.fillRect(24, 4, 3, 4);
    ctx.fillStyle = earIn;
    ctx.fillRect(17, 5, 1, 2);
    ctx.fillRect(25, 5, 1, 2);

    if (dir !== 3) {
      // Ojos, nariz y bigotes
      ctx.fillStyle = eye;
      ctx.fillRect(18, 10, 2, 2);
      ctx.fillRect(23, 10, 2, 2);
      ctx.fillStyle = earIn;
      ctx.fillRect(21, 12, 2, 1);
      ctx.fillStyle = furLight;
      ctx.fillRect(19, 13, 6, 2);
    }

    ctx.restore();
  }

  ns.Character = {
    PALETTES,
    defaultCharacter,
    randomizeCharacter,
    loadCharacter,
    saveCharacter,
    buildCharacterSheet,
    drawCharacterFrame,
    drawCharacterPortrait,
    drawDogSprite,
    drawCatSprite
  };
})(window.UNLaM);
