window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const T = ns.T;
  const PROP = ns.PROP;
  const C = ns.SECTOR_COLORS;
  const SIZE = ns.TILE; // 32px

  const tileCache = {};
  const propCache = {};

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w || SIZE;
    c.height = h || SIZE;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  function r(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawRoof(ctx, color) {
    r(ctx, 0, 0, 32, 32, color);
    r(ctx, 0, 0, 32, 2, 'rgba(255,255,255,0.22)');
    r(ctx, 0, 30, 32, 2, 'rgba(0,0,0,0.22)');
    r(ctx, 0, 15, 32, 2, 'rgba(0,0,0,0.08)');
    r(ctx, 15, 0, 2, 32, 'rgba(0,0,0,0.06)');
  }

  function buildTile(type) {
    const { c, ctx } = makeCanvas(32, 32);
    switch (type) {
      case T.VOID:
        r(ctx, 0, 0, 32, 32, '#111a16');
        break;
      case T.GRASS:
        r(ctx, 0, 0, 32, 32, '#5e9c49');
        r(ctx, 4, 6, 4, 2, '#4d8739');
        r(ctx, 20, 14, 4, 2, '#6fb058');
        r(ctx, 10, 24, 4, 2, '#4d8739');
        r(ctx, 24, 26, 2, 2, '#79bd62');
        break;
      case T.GRASS_LIGHT:
        r(ctx, 0, 0, 32, 32, '#76b55b');
        r(ctx, 6, 8, 4, 2, '#65a34b');
        r(ctx, 18, 22, 4, 2, '#86c76b');
        break;
      case T.FIELD_GREEN:
        r(ctx, 0, 0, 32, 32, '#2f7a38');
        r(ctx, 0, 0, 16, 32, '#35853f');
        r(ctx, 6, 12, 2, 2, '#2a6e32');
        break;
      case T.FIELD_LINE:
        r(ctx, 0, 0, 32, 32, '#35853f');
        r(ctx, 0, 14, 32, 4, '#eef5ef');
        break;
      case T.PATH_STONE:
        r(ctx, 0, 0, 32, 32, '#c8ccc8');
        r(ctx, 0, 0, 32, 2, '#dadfd9');
        r(ctx, 0, 30, 32, 2, '#aeb3ae');
        r(ctx, 15, 0, 2, 16, '#b4b9b4');
        r(ctx, 0, 15, 32, 2, '#b4b9b4');
        r(ctx, 30, 16, 2, 16, '#b4b9b4');
        break;
      case T.PATH_CENTRAL:
        r(ctx, 0, 0, 32, 32, '#ded9ce');
        r(ctx, 0, 0, 16, 16, '#e5e0d5');
        r(ctx, 16, 16, 16, 16, '#d6d0c4');
        r(ctx, 0, 15, 32, 1, '#c2bbb0');
        r(ctx, 15, 0, 1, 32, '#c2bbb0');
        break;
      case T.ROAD:
        r(ctx, 0, 0, 32, 32, '#3c424c');
        r(ctx, 6, 10, 4, 2, '#49505c');
        r(ctx, 22, 24, 4, 2, '#31363f');
        break;
      case T.SIDEWALK:
        r(ctx, 0, 0, 32, 32, '#cfd3d8');
        r(ctx, 0, 0, 32, 2, '#e2e6eb');
        r(ctx, 0, 30, 32, 2, '#a8afb8');
        r(ctx, 30, 0, 2, 32, '#b7bdc7');
        break;
      case T.PARKING:
        r(ctx, 0, 0, 32, 32, '#69707a');
        r(ctx, 8, 12, 2, 2, '#5c626b');
        r(ctx, 22, 22, 2, 2, '#78808c');
        break;
      case T.PARKING_LINE:
        r(ctx, 0, 0, 32, 32, '#69707a');
        r(ctx, 0, 14, 32, 4, '#edf0f5');
        break;
      case T.TRACK:
        r(ctx, 0, 0, 32, 32, '#d8b46c');
        r(ctx, 4, 8, 4, 2, '#c9a359');
        r(ctx, 20, 20, 6, 2, '#e3c37f');
        break;
      case T.SAND:
        r(ctx, 0, 0, 32, 32, '#f0e292');
        r(ctx, 6, 10, 2, 2, '#d9c871');
        r(ctx, 20, 24, 4, 2, '#f7edb0');
        break;
      case T.WATER:
        r(ctx, 0, 0, 32, 32, '#3d9be0');
        r(ctx, 4, 8, 8, 2, '#76c4fa');
        r(ctx, 18, 22, 10, 2, '#76c4fa');
        break;
      case T.POOL_WATER:
        r(ctx, 0, 0, 32, 32, '#35a9e8');
        r(ctx, 0, 0, 32, 2, '#5cc0f5');
        r(ctx, 6, 12, 10, 2, '#91d8ff');
        r(ctx, 14, 24, 10, 2, '#1e88c4');
        break;
      case T.RAIL_BED:
        r(ctx, 0, 0, 32, 32, '#9db078');
        r(ctx, 4, 6, 24, 20, '#807a70');
        r(ctx, 8, 10, 4, 4, '#9e978b');
        r(ctx, 20, 18, 4, 4, '#6b655c');
        break;
      case T.RAIL_TRACK:
        r(ctx, 0, 0, 32, 32, '#787168');
        r(ctx, 2, 4, 28, 4, '#543c2c');
        r(ctx, 2, 16, 28, 4, '#543c2c');
        r(ctx, 2, 28, 28, 4, '#543c2c');
        r(ctx, 6, 0, 4, 32, '#c5cbd4');
        r(ctx, 22, 0, 4, 32, '#c5cbd4');
        r(ctx, 7, 0, 2, 32, '#e6ebf2');
        r(ctx, 23, 0, 2, 32, '#e6ebf2');
        break;
      case T.FLOWER_BED:
        r(ctx, 0, 0, 32, 32, '#4c8c3f');
        r(ctx, 2, 2, 28, 28, '#5ca34d');
        r(ctx, 6, 6, 4, 4, '#f5c742');
        r(ctx, 20, 10, 4, 4, '#eb637e');
        r(ctx, 10, 20, 4, 4, '#fff2b0');
        r(ctx, 22, 22, 4, 4, '#f5c742');
        break;
      case T.WALL_EXT:
        r(ctx, 0, 0, 32, 32, '#d5d2c9');
        r(ctx, 0, 0, 32, 6, '#b8b3a8');
        r(ctx, 0, 24, 32, 8, '#8f8b82');
        r(ctx, 0, 22, 32, 2, '#6f6b64');
        r(ctx, 15, 6, 2, 16, '#c2beb4');
        break;
      case T.WALL_INT:
        r(ctx, 0, 0, 32, 32, '#d8cfb8');
        r(ctx, 0, 0, 32, 8, '#5b6675');
        r(ctx, 0, 8, 32, 2, '#8b96a6');
        r(ctx, 0, 28, 32, 4, '#9c927a');
        break;
      case T.WALL_BRICK:
        r(ctx, 0, 0, 32, 32, '#9e5c45');
        r(ctx, 0, 7, 32, 2, '#c7a494');
        r(ctx, 0, 15, 32, 2, '#c7a494');
        r(ctx, 0, 23, 32, 2, '#c7a494');
        r(ctx, 14, 0, 2, 8, '#c7a494');
        r(ctx, 6, 8, 2, 8, '#c7a494');
        r(ctx, 22, 8, 2, 8, '#c7a494');
        r(ctx, 14, 16, 2, 8, '#c7a494');
        break;
      case T.WALL_WHITE:
        r(ctx, 0, 0, 32, 32, '#e8ecf0');
        r(ctx, 0, 0, 32, 6, '#8793a3');
        r(ctx, 0, 28, 32, 4, '#b8c1cc');
        break;
      case T.WALL_WINDOW:
        r(ctx, 0, 0, 32, 32, '#d5d2c9');
        r(ctx, 0, 0, 32, 6, '#8f8b82');
        r(ctx, 4, 8, 24, 14, '#36495c');
        r(ctx, 6, 10, 20, 10, '#78c0e8');
        r(ctx, 8, 10, 4, 10, '#b5e5ff');
        r(ctx, 15, 8, 2, 14, '#36495c');
        r(ctx, 0, 24, 32, 8, '#8f8b82');
        break;
      case T.FLOOR_CORRIDOR:
        r(ctx, 0, 0, 32, 32, '#ecd28c');
        r(ctx, 0, 0, 16, 16, '#f2d996');
        r(ctx, 16, 16, 16, 16, '#e3c77f');
        r(ctx, 0, 31, 32, 1, '#cfb36d');
        r(ctx, 31, 0, 1, 32, '#cfb36d');
        break;
      case T.FLOOR_CLASS:
        r(ctx, 0, 0, 32, 32, '#e8dec5');
        r(ctx, 0, 0, 16, 16, '#efe6cf');
        r(ctx, 16, 16, 16, 16, '#ded3b8');
        r(ctx, 0, 31, 32, 1, '#c9be9e');
        break;
      case T.FLOOR_LAB_PC:
        r(ctx, 0, 0, 32, 32, '#cddae3');
        r(ctx, 0, 0, 16, 16, '#d9e5ed');
        r(ctx, 16, 16, 16, 16, '#c1d0db');
        r(ctx, 0, 31, 32, 1, '#a9bcc9');
        r(ctx, 31, 0, 1, 32, '#a9bcc9');
        break;
      case T.FLOOR_LAB_SCI:
        r(ctx, 0, 0, 32, 32, '#c8e8df');
        r(ctx, 0, 0, 16, 16, '#d5f0e8');
        r(ctx, 16, 16, 16, 16, '#b8ded3');
        r(ctx, 0, 31, 32, 1, '#9cc4b8');
        break;
      case T.FLOOR_WOOD:
        r(ctx, 0, 0, 32, 32, '#b88652');
        r(ctx, 0, 7, 32, 1, '#8c6135');
        r(ctx, 0, 15, 32, 1, '#8c6135');
        r(ctx, 0, 23, 32, 1, '#8c6135');
        r(ctx, 0, 31, 32, 1, '#8c6135');
        r(ctx, 16, 0, 1, 8, '#8c6135');
        r(ctx, 8, 8, 1, 8, '#8c6135');
        r(ctx, 24, 16, 1, 8, '#8c6135');
        break;
      case T.FLOOR_GYM:
        r(ctx, 0, 0, 32, 32, '#d9a452');
        r(ctx, 0, 0, 32, 16, '#e0ad5e');
        r(ctx, 0, 15, 32, 1, '#bd893c');
        r(ctx, 0, 31, 32, 1, '#bd893c');
        break;
      case T.FLOOR_AUDITORIUM:
        r(ctx, 0, 0, 32, 32, '#5c3c47');
        r(ctx, 0, 0, 32, 2, '#6e4956');
        r(ctx, 0, 30, 32, 2, '#472c36');
        break;
      case T.FLOOR_TILE_LIGHT:
        r(ctx, 0, 0, 32, 32, '#e6e8eb');
        r(ctx, 0, 0, 16, 16, '#eef0f2');
        r(ctx, 16, 16, 16, 16, '#dcdfe3');
        r(ctx, 0, 31, 32, 1, '#c5c9cf');
        break;
      case T.FLOOR_BATH:
        r(ctx, 0, 0, 32, 32, '#b9daf2');
        r(ctx, 0, 0, 16, 16, '#cde6f7');
        r(ctx, 16, 16, 16, 16, '#a5cde8');
        break;
      case T.FLOOR_CARPET_RED:
        r(ctx, 0, 0, 32, 32, '#a3313d');
        r(ctx, 4, 4, 24, 24, '#b83c49');
        break;
      case T.FLOOR_CARPET_GREEN:
        r(ctx, 0, 0, 32, 32, '#007345');
        r(ctx, 4, 4, 24, 24, '#008751');
        break;
      case T.FLOOR_PLAZA:
        r(ctx, 0, 0, 32, 32, '#d1d5db');
        r(ctx, 0, 0, 16, 16, '#dbdfe5');
        r(ctx, 16, 16, 16, 16, '#c4c9d1');
        r(ctx, 0, 31, 32, 1, '#b1b7c2');
        break;
      case T.FLOOR_DECK:
        r(ctx, 0, 0, 32, 32, '#c8d6e0');
        r(ctx, 0, 7, 32, 1, '#a9bcc9');
        r(ctx, 0, 15, 32, 1, '#a9bcc9');
        r(ctx, 0, 23, 32, 1, '#a9bcc9');
        break;
      case T.DOOR_BUILDING:
        r(ctx, 0, 0, 32, 32, '#803a2a');
        r(ctx, 2, 2, 28, 30, '#36211c');
        r(ctx, 4, 4, 11, 26, '#6cb8e6');
        r(ctx, 17, 4, 11, 26, '#6cb8e6');
        r(ctx, 6, 6, 3, 20, '#bce7ff');
        r(ctx, 19, 6, 3, 20, '#bce7ff');
        r(ctx, 13, 15, 2, 4, '#f5b82e');
        r(ctx, 17, 15, 2, 4, '#f5b82e');
        break;
      case T.DOOR_CLASS:
        r(ctx, 0, 0, 32, 32, '#d8cfb8');
        r(ctx, 4, 2, 24, 30, '#4a2e1a');
        r(ctx, 6, 4, 20, 26, '#8f5a34');
        r(ctx, 8, 6, 16, 10, '#a86f44');
        r(ctx, 8, 18, 16, 10, '#784826');
        r(ctx, 21, 16, 3, 3, '#f5b82e');
        break;
      case T.DOOR_LAB_PC:
        r(ctx, 0, 0, 32, 32, '#c8e0eb');
        r(ctx, 4, 2, 24, 30, '#134c54');
        r(ctx, 6, 4, 20, 26, '#239ca6');
        r(ctx, 9, 6, 14, 10, '#8ff0f7');
        r(ctx, 11, 8, 4, 6, '#d4fcff');
        r(ctx, 21, 17, 3, 3, '#f5b82e');
        break;
      case T.DOOR_LAB_SCI:
        r(ctx, 0, 0, 32, 32, '#c8e8df');
        r(ctx, 4, 2, 24, 30, '#165242');
        r(ctx, 6, 4, 20, 26, '#39b090');
        r(ctx, 9, 6, 14, 10, '#a8f2de');
        r(ctx, 21, 17, 3, 3, '#f5b82e');
        break;
      case T.DOOR_OFFICE:
        r(ctx, 0, 0, 32, 32, '#d8cfb8');
        r(ctx, 4, 2, 24, 30, '#2b394d');
        r(ctx, 6, 4, 20, 26, '#4b6282');
        r(ctx, 10, 8, 12, 8, '#a6c4e8');
        r(ctx, 21, 17, 3, 3, '#f5b82e');
        break;
      case T.DOOR_BATH:
        r(ctx, 0, 0, 32, 32, '#b9daf2');
        r(ctx, 4, 2, 24, 30, '#2b5f8c');
        r(ctx, 6, 4, 20, 26, '#5094cc');
        r(ctx, 12, 8, 8, 8, '#ffffff');
        break;
      case T.STAIRS_UP:
        r(ctx, 0, 0, 32, 32, '#8c7e65');
        for (let i = 0; i < 6; i++) {
          r(ctx, 2, i * 5 + 1, 28, 3, '#e0d3b8');
          r(ctx, 2, i * 5 + 4, 28, 1, '#5e5340');
        }
        r(ctx, 14, 4, 4, 8, '#008751');
        r(ctx, 12, 8, 8, 2, '#008751');
        break;
      case T.STAIRS_DOWN:
        r(ctx, 0, 0, 32, 32, '#695d4a');
        for (let i = 0; i < 6; i++) {
          r(ctx, 2, i * 5 + 1, 28, 3, '#b8ab92');
          r(ctx, 2, i * 5 + 4, 28, 1, '#473e31');
        }
        r(ctx, 14, 18, 4, 8, '#d96459');
        r(ctx, 12, 20, 8, 2, '#d96459');
        break;
      case T.ELEVATOR:
        r(ctx, 0, 0, 32, 32, '#8f98a6');
        r(ctx, 4, 2, 24, 28, '#4a5463');
        r(ctx, 6, 4, 9, 26, '#b8c4d4');
        r(ctx, 17, 4, 9, 26, '#b8c4d4');
        r(ctx, 15, 2, 2, 28, '#2b313b');
        r(ctx, 12, 1, 8, 3, '#f5b82e');
        break;
      case T.EXIT_MAT:
        r(ctx, 0, 0, 32, 32, '#e3c77f');
        r(ctx, 2, 6, 28, 20, '#006e42');
        r(ctx, 4, 8, 24, 16, '#008751');
        r(ctx, 14, 16, 4, 6, '#f5b82e');
        r(ctx, 10, 14, 12, 3, '#f5b82e');
        r(ctx, 12, 11, 8, 3, '#f5b82e');
        break;
      case T.FENCE:
        r(ctx, 0, 0, 32, 32, '#5e9c49');
        r(ctx, 0, 8, 32, 4, '#2b3330');
        r(ctx, 0, 22, 32, 4, '#2b3330');
        for (let x = 2; x < 32; x += 8) {
          r(ctx, x, 4, 4, 26, '#43524c');
        }
        break;
      case T.ROOF_100: drawRoof(ctx, C.s100); break;
      case T.ROOF_200: drawRoof(ctx, C.s200); break;
      case T.ROOF_220: drawRoof(ctx, C.s220); break;
      case T.ROOF_250: drawRoof(ctx, C.s250); break;
      case T.ROOF_300: drawRoof(ctx, C.s300); break;
      case T.ROOF_400: drawRoof(ctx, C.s400); break;
      case T.ROOF_500: drawRoof(ctx, C.s500); break;
      case T.ROOF_600: drawRoof(ctx, C.s600); break;
      case T.ROOF_700: drawRoof(ctx, C.s700); break;
      case T.ROOF_BIBLIO: drawRoof(ctx, C.biblio); break;
      case T.ROOF_DEPORTES: drawRoof(ctx, C.deportes); break;
      case T.ROOF_GRIS: drawRoof(ctx, C.gris); break;
      case T.ROOF_NATATORIO: drawRoof(ctx, C.natatorio); break;
      case T.ROOF_SALUD: drawRoof(ctx, C.salud); break;
      case T.ROOF_RADIO: drawRoof(ctx, C.radio); break;
      case T.ROOF_LABS_AB: drawRoof(ctx, C.labsab); break;
      case T.ROOF_ENFERMERIA: drawRoof(ctx, C.enfermeria); break;
      case T.ROOF_COPIADO: drawRoof(ctx, C.copiado); break;
      case T.ROOF_TEATRO: drawRoof(ctx, C.teatro); break;
      case T.ROOF_POLO: drawRoof(ctx, C.polo); break;
      default:
        r(ctx, 0, 0, 32, 32, '#ff00ff');
    }
    return c;
  }

  function buildProp(kind) {
    const { c, ctx } = makeCanvas(32, 32);
    switch (kind) {
      case PROP.TREE:
        r(ctx, 8, 22, 16, 8, 'rgba(0,0,0,0.22)');
        r(ctx, 13, 18, 6, 12, '#69462c');
        r(ctx, 15, 18, 2, 12, '#8a5d3b');
        r(ctx, 4, 4, 24, 16, '#235e2d');
        r(ctx, 6, 2, 20, 14, '#2f7a38');
        r(ctx, 8, 4, 10, 8, '#46a34f');
        r(ctx, 18, 8, 6, 6, '#398c42');
        break;
      case PROP.BUSH:
        r(ctx, 4, 18, 24, 10, 'rgba(0,0,0,0.2)');
        r(ctx, 4, 10, 24, 16, '#256130');
        r(ctx, 6, 8, 20, 14, '#368741');
        r(ctx, 8, 10, 8, 6, '#50ad57');
        r(ctx, 18, 14, 4, 4, '#f2c94c');
        break;
      case PROP.BENCH:
        r(ctx, 2, 20, 28, 6, 'rgba(0,0,0,0.18)');
        r(ctx, 4, 10, 24, 6, '#8f5d38');
        r(ctx, 4, 16, 24, 6, '#a67047');
        r(ctx, 4, 10, 24, 2, '#bf885a');
        r(ctx, 6, 22, 4, 6, '#2f353d');
        r(ctx, 22, 22, 4, 6, '#2f353d');
        break;
      case PROP.LAMP:
        r(ctx, 14, 10, 4, 20, '#303640');
        r(ctx, 10, 26, 12, 4, '#48515e');
        r(ctx, 10, 4, 12, 8, '#232830');
        r(ctx, 12, 6, 8, 6, '#ffe994');
        break;
      case PROP.SIGN_POST:
        r(ctx, 14, 16, 4, 14, '#59422f');
        r(ctx, 4, 6, 24, 14, '#006837');
        r(ctx, 6, 8, 20, 10, '#008751');
        r(ctx, 8, 10, 16, 2, '#f5b82e');
        r(ctx, 8, 14, 12, 2, '#ffffff');
        break;
      case PROP.FOUNTAIN:
        r(ctx, 2, 6, 28, 22, '#9ca5b0');
        r(ctx, 4, 8, 24, 18, '#3aa7e8');
        r(ctx, 8, 12, 16, 10, '#72caff');
        r(ctx, 13, 10, 6, 10, '#dfe6ed');
        r(ctx, 12, 6, 8, 4, '#c7f0ff');
        break;
      case PROP.CAR_RED:
      case PROP.CAR_BLUE:
      case PROP.CAR_WHITE:
      case PROP.CAR_YELLOW: {
        const colors = {
          car_red: ['#b8373e', '#db5a60'],
          car_blue: ['#2c5fa3', '#5287cc'],
          car_white: ['#dce2e8', '#ffffff'],
          car_yellow: ['#d4a428', '#f2c852']
        }[kind];
        r(ctx, 2, 10, 28, 18, 'rgba(0,0,0,0.22)');
        r(ctx, 4, 6, 24, 20, colors[0]);
        r(ctx, 6, 4, 20, 8, colors[1]);
        r(ctx, 8, 8, 16, 6, '#5ea1cc');
        r(ctx, 6, 18, 20, 6, colors[1]);
        r(ctx, 4, 22, 6, 4, '#1b1f26');
        r(ctx, 22, 22, 6, 4, '#1b1f26');
        r(ctx, 6, 24, 4, 2, '#ffe885');
        r(ctx, 22, 24, 4, 2, '#ffe885');
        break;
      }
      case PROP.CHALKBOARD_L:
      case PROP.CHALKBOARD_R:
        r(ctx, 0, 2, 32, 24, '#7d502e');
        r(ctx, 2, 4, 28, 18, '#1f4f38');
        r(ctx, 0, 24, 32, 4, '#9c6841');
        // Dibujos de tiza sutiles
        if (kind === PROP.CHALKBOARD_L) {
          r(ctx, 6, 8, 14, 2, '#e6f5ed');
          r(ctx, 6, 12, 18, 2, '#d1ede0');
          r(ctx, 6, 16, 10, 2, '#f5d76e');
        } else {
          r(ctx, 4, 8, 16, 2, '#e6f5ed');
          r(ctx, 4, 14, 20, 2, '#b8e6d1');
          r(ctx, 22, 22, 4, 2, '#ffffff'); // tiza
        }
        break;
      case PROP.WHITEBOARD_L:
      case PROP.WHITEBOARD_R:
        r(ctx, 0, 2, 32, 24, '#6d7887');
        r(ctx, 2, 4, 28, 18, '#f0f4f7');
        r(ctx, 0, 24, 32, 4, '#8c96a6');
        if (kind === PROP.WHITEBOARD_L) {
          r(ctx, 6, 8, 16, 2, '#2c6fb8');
          r(ctx, 6, 12, 12, 2, '#008751');
        } else {
          r(ctx, 4, 8, 18, 2, '#239ca6');
          r(ctx, 4, 14, 14, 2, '#e05a5a');
          r(ctx, 22, 22, 4, 2, '#2c6fb8');
        }
        break;
      case PROP.TEACHER_DESK:
        r(ctx, 2, 12, 28, 18, 'rgba(0,0,0,0.2)');
        r(ctx, 2, 8, 28, 16, '#8f5b34');
        r(ctx, 2, 8, 28, 4, '#b57b4e');
        r(ctx, 4, 22, 4, 8, '#5e391e');
        r(ctx, 24, 22, 4, 8, '#5e391e');
        // Libros y tizas
        r(ctx, 6, 10, 8, 6, '#3968a6');
        r(ctx, 20, 12, 6, 4, '#f2ede4');
        break;
      case PROP.TEACHER_PC_DESK:
        r(ctx, 2, 8, 28, 18, '#7a838f');
        r(ctx, 2, 8, 28, 4, '#9da7b5');
        r(ctx, 8, 2, 16, 12, '#1e2430');
        r(ctx, 10, 4, 12, 8, '#4cc9f0');
        r(ctx, 14, 14, 4, 2, '#3d4552');
        r(ctx, 8, 18, 12, 4, '#e2e8f0');
        r(ctx, 22, 19, 3, 3, '#cbd5e1');
        break;
      case PROP.STUDENT_DESK:
        // Pupitre convencional + silla detrás
        r(ctx, 4, 16, 24, 12, 'rgba(0,0,0,0.16)');
        // Mesa madera clara
        r(ctx, 3, 6, 26, 12, '#c99557');
        r(ctx, 3, 6, 26, 3, '#e0b072');
        r(ctx, 5, 18, 3, 6, '#434b57');
        r(ctx, 24, 18, 3, 6, '#434b57');
        // Silla escolar azul/metal
        r(ctx, 8, 20, 16, 6, '#386291');
        r(ctx, 8, 24, 16, 4, '#274566');
        // Cuaderno sobre el pupitre
        r(ctx, 10, 9, 8, 5, '#ffffff');
        r(ctx, 11, 11, 6, 1, '#5882b8');
        break;
      case PROP.STUDENT_CHAIR:
        r(ctx, 8, 8, 16, 16, '#386291');
        r(ctx, 8, 18, 16, 6, '#274566');
        r(ctx, 10, 24, 2, 6, '#434b57');
        r(ctx, 20, 24, 2, 6, '#434b57');
        break;
      case PROP.PC_DESK:
      case PROP.PC_DESK_LEFT:
        // Escritorio de laboratorio con computadora encendida!
        r(ctx, 0, 10, 32, 16, '#9099a6');
        r(ctx, 0, 10, 32, 3, '#b5bfcc');
        // Gabinete PC debajo
        r(ctx, 22, 16, 7, 10, '#2a303b');
        r(ctx, 24, 18, 2, 2, '#2ec4b6');
        // Monitor encendido (con código)
        r(ctx, 6, 1, 18, 13, '#1e2430');
        r(ctx, 8, 3, 14, 9, '#0f2e42');
        r(ctx, 9, 4, 8, 1, '#4ce0ff');
        r(ctx, 9, 6, 11, 1, '#7cf2c8');
        r(ctx, 9, 8, 6, 1, '#f5d76e');
        r(ctx, 9, 10, 9, 1, '#4ce0ff');
        r(ctx, 13, 14, 4, 2, '#3c4352');
        // Teclado + mouse
        r(ctx, 5, 17, 12, 3, '#e2e8f0');
        r(ctx, 6, 18, 10, 1, '#94a3b8');
        r(ctx, 19, 17, 2, 3, '#e2e8f0');
        // Silla giratoria negra
        r(ctx, 8, 22, 12, 6, '#2b323d');
        r(ctx, 9, 23, 10, 4, '#3e4756');
        r(ctx, 12, 28, 4, 2, '#1a1f26');
        break;
      case PROP.SERVER_RACK:
        r(ctx, 6, 2, 20, 28, '#232830');
        r(ctx, 8, 4, 16, 24, '#353c47');
        for (let y = 6; y <= 22; y += 4) {
          r(ctx, 10, y, 12, 2, '#1a1f26');
          r(ctx, 11, y, 2, 2, '#2ec4b6');
          r(ctx, 14, y, 2, 2, y === 14 ? '#f5b82e' : '#19b875');
        }
        break;
      case PROP.AC_UNIT:
        r(ctx, 2, 4, 28, 14, '#e6edf5');
        r(ctx, 4, 12, 24, 4, '#94a3b8');
        r(ctx, 24, 7, 3, 2, '#19b875');
        break;
      case PROP.SCI_BENCH:
        r(ctx, 0, 8, 32, 18, '#334047');
        r(ctx, 0, 8, 32, 4, '#506470');
        r(ctx, 4, 16, 24, 12, '#cfd8dc');
        // Tubos y frascos
        r(ctx, 6, 4, 4, 6, '#7ce8ff');
        r(ctx, 12, 3, 4, 7, '#a8f086');
        r(ctx, 20, 2, 6, 8, '#f0f4f7');
        r(ctx, 22, 4, 2, 4, '#2f353d');
        break;
      case PROP.MICROSCOPE:
        r(ctx, 0, 8, 32, 18, '#334047');
        r(ctx, 0, 8, 32, 4, '#506470');
        r(ctx, 10, 2, 12, 12, '#e8eef5');
        r(ctx, 12, 4, 4, 6, '#1e2430');
        r(ctx, 10, 12, 10, 2, '#3d4552');
        break;
      case PROP.BOOKSHELF:
        r(ctx, 2, 2, 28, 28, '#5e3c23');
        r(ctx, 4, 4, 24, 6, '#382213');
        r(ctx, 4, 12, 24, 6, '#382213');
        r(ctx, 4, 20, 24, 6, '#382213');
        // Libros coloridos
        r(ctx, 5, 5, 4, 5, '#c94c4c'); r(ctx, 10, 5, 3, 5, '#3b73b5'); r(ctx, 14, 5, 5, 5, '#e6b84c'); r(ctx, 20, 5, 6, 5, '#2e8b57');
        r(ctx, 5, 13, 5, 5, '#7a52a8'); r(ctx, 11, 13, 4, 5, '#e6b84c'); r(ctx, 16, 13, 4, 5, '#c94c4c'); r(ctx, 21, 13, 5, 5, '#3b73b5');
        r(ctx, 5, 21, 4, 5, '#2e8b57'); r(ctx, 10, 21, 6, 5, '#d96459'); r(ctx, 17, 21, 5, 5, '#5b78a1'); r(ctx, 23, 21, 4, 5, '#e6b84c');
        break;
      case PROP.STUDY_TABLE:
        r(ctx, 2, 8, 28, 16, '#b5804c');
        r(ctx, 2, 8, 28, 4, '#d19b64');
        r(ctx, 4, 24, 4, 6, '#6e4926');
        r(ctx, 24, 24, 4, 6, '#6e4926');
        r(ctx, 8, 12, 6, 6, '#f2ede4');
        r(ctx, 18, 12, 6, 6, '#699ad1');
        break;
      case PROP.AUDIT_SEAT:
        r(ctx, 4, 6, 24, 20, '#6e202c');
        r(ctx, 6, 8, 20, 12, '#9e3343');
        r(ctx, 6, 18, 20, 6, '#bd4859');
        r(ctx, 4, 14, 3, 10, '#362124');
        r(ctx, 25, 14, 3, 10, '#362124');
        break;
      case PROP.PODIUM:
        r(ctx, 8, 6, 16, 22, '#694429');
        r(ctx, 6, 4, 20, 8, '#8f5d38');
        r(ctx, 12, 2, 2, 6, '#232830');
        break;
      case PROP.STAGE_CURTAIN:
        r(ctx, 0, 0, 32, 32, '#7a1925');
        r(ctx, 4, 0, 6, 32, '#a32635');
        r(ctx, 16, 0, 6, 32, '#a32635');
        r(ctx, 26, 0, 4, 32, '#5e111b');
        break;
      case PROP.BUFFET_COUNTER:
        r(ctx, 0, 6, 32, 24, '#6e5038');
        r(ctx, 0, 6, 32, 8, '#dce2e8');
        r(ctx, 4, 8, 8, 5, '#f5c742');
        r(ctx, 18, 8, 8, 5, '#e0635e');
        break;
      case PROP.CAFE_TABLE:
        r(ctx, 6, 8, 20, 16, '#f0e9dc');
        r(ctx, 6, 8, 20, 4, '#ffffff');
        r(ctx, 14, 24, 4, 6, '#474e59');
        r(ctx, 10, 12, 4, 4, '#6e4526'); // café
        break;
      case PROP.RECEPTION:
        r(ctx, 0, 6, 32, 22, '#4a607a');
        r(ctx, 0, 6, 32, 6, '#d9d4c7');
        r(ctx, 12, 4, 10, 6, '#1e2430');
        r(ctx, 14, 5, 6, 4, '#4cc9f0');
        break;
      case PROP.OFFICE_DESK:
        r(ctx, 2, 8, 28, 18, '#876345');
        r(ctx, 2, 8, 28, 4, '#ab825e');
        r(ctx, 10, 4, 12, 8, '#1e2430');
        r(ctx, 12, 5, 8, 6, '#4cc9f0');
        break;
      case PROP.COPIER:
        r(ctx, 4, 6, 24, 22, '#cfd6de');
        r(ctx, 4, 6, 24, 8, '#e8eef5');
        r(ctx, 6, 16, 20, 4, '#47515e');
        r(ctx, 10, 22, 12, 4, '#ffffff');
        r(ctx, 22, 10, 4, 2, '#19b875');
        break;
      case PROP.BED_MED:
        r(ctx, 4, 2, 24, 28, '#9aa5b0');
        r(ctx, 6, 4, 20, 24, '#ffffff');
        r(ctx, 6, 4, 20, 6, '#cfe3f5');
        r(ctx, 6, 16, 20, 12, '#7db0de');
        break;
      case PROP.DENTAL_CHAIR:
        r(ctx, 6, 4, 20, 24, '#4a5568');
        r(ctx, 8, 6, 16, 16, '#4ecdc4');
        r(ctx, 8, 18, 16, 8, '#38b2ac');
        r(ctx, 2, 12, 4, 12, '#e2e8f0');
        break;
      case PROP.WEIGHTS:
        r(ctx, 2, 12, 28, 8, '#303640');
        r(ctx, 4, 6, 6, 20, '#1e2229');
        r(ctx, 22, 6, 6, 20, '#1e2229');
        r(ctx, 10, 14, 12, 4, '#9aa5b0');
        break;
      case PROP.MAT_GYM:
        r(ctx, 2, 4, 28, 24, '#2a5fa8');
        r(ctx, 4, 6, 24, 20, '#3e7bd1');
        break;
      case PROP.BASKET_HOOP:
        r(ctx, 6, 2, 20, 12, '#f0f4f7');
        r(ctx, 11, 6, 10, 6, '#d94c3d');
        r(ctx, 12, 12, 8, 8, '#e6e8eb');
        r(ctx, 14, 18, 4, 12, '#4a5568');
        break;
      case PROP.STUDIO_CONSOLE:
        r(ctx, 0, 8, 32, 20, '#2a303b');
        r(ctx, 2, 10, 28, 10, '#444f5e');
        for (let x = 4; x < 28; x += 4) {
          r(ctx, x, 12, 2, 6, x % 8 === 0 ? '#19b875' : '#f5b82e');
        }
        r(ctx, 10, 2, 12, 8, '#e5535b'); // ON AIR
        break;
      case PROP.MIC_STAND:
        r(ctx, 14, 8, 4, 20, '#2b3038');
        r(ctx, 10, 26, 12, 4, '#1b1f26');
        r(ctx, 12, 4, 8, 6, '#626c7a');
        break;
      case PROP.PLANT_POT:
        r(ctx, 10, 18, 12, 12, '#b86843');
        r(ctx, 8, 16, 16, 4, '#d17c54');
        r(ctx, 8, 6, 16, 12, '#2e7d3c');
        r(ctx, 10, 4, 10, 8, '#46ab57');
        break;
      case PROP.TRASH_BIN:
        r(ctx, 10, 10, 12, 18, '#386891');
        r(ctx, 8, 8, 16, 4, '#274d6e');
        break;
      case PROP.TOILET:
        r(ctx, 8, 4, 16, 10, '#f2f5f7');
        r(ctx, 9, 14, 14, 12, '#e3e8ed');
        r(ctx, 12, 16, 8, 6, '#a9c7de');
        break;
      case PROP.SINK:
        r(ctx, 6, 6, 20, 14, '#e6edf2');
        r(ctx, 9, 9, 14, 8, '#9ecdf0');
        r(ctx, 15, 4, 2, 6, '#7a8796');
        break;
      case PROP.FLAG_UNLAM:
        r(ctx, 14, 2, 3, 28, '#cbd5e1');
        r(ctx, 17, 4, 13, 12, '#008751');
        r(ctx, 17, 9, 13, 2, '#f5b82e');
        break;
      case PROP.LOCKER:
        r(ctx, 4, 2, 24, 28, '#4d6a87');
        r(ctx, 6, 4, 9, 24, '#6082a3');
        r(ctx, 17, 4, 9, 24, '#6082a3');
        r(ctx, 8, 7, 5, 2, '#233240');
        r(ctx, 19, 7, 5, 2, '#233240');
        break;
      case PROP.SOFA:
        r(ctx, 2, 10, 28, 16, '#396354');
        r(ctx, 4, 12, 24, 10, '#4a806d');
        r(ctx, 2, 18, 28, 6, '#2d4f43');
        break;
      case PROP.CLOCK_WALL:
        r(ctx, 8, 6, 16, 16, '#2d3540');
        r(ctx, 10, 8, 12, 12, '#ffffff');
        r(ctx, 15, 10, 2, 5, '#1e2430');
        r(ctx, 15, 14, 4, 2, '#1e2430');
        break;
      case PROP.BED_HOME:
        r(ctx, 2, 2, 28, 28, '#5c3c24');
        r(ctx, 4, 4, 24, 24, '#f2efe8');
        r(ctx, 5, 5, 10, 7, '#dce7f5');
        r(ctx, 17, 5, 10, 7, '#dce7f5');
        r(ctx, 4, 13, 24, 15, '#1b6b4d');
        r(ctx, 4, 13, 24, 4, '#29916a');
        r(ctx, 4, 25, 24, 3, '#144d37');
        break;
      case PROP.FRIDGE:
        r(ctx, 5, 2, 22, 28, '#cfd8e3');
        r(ctx, 7, 4, 18, 10, '#eef4fa');
        r(ctx, 7, 16, 18, 12, '#e1eaf2');
        r(ctx, 5, 14, 22, 2, '#8b99ab');
        r(ctx, 21, 7, 2, 5, '#596778');
        r(ctx, 21, 18, 2, 6, '#596778');
        break;
      case PROP.STOVE:
        r(ctx, 3, 6, 26, 24, '#c7cfd9');
        r(ctx, 5, 8, 22, 8, '#303742');
        r(ctx, 7, 10, 6, 4, '#1b1f26');
        r(ctx, 19, 10, 6, 4, '#1b1f26');
        r(ctx, 8, 11, 4, 2, '#4a5568');
        r(ctx, 20, 11, 4, 2, '#4a5568');
        r(ctx, 6, 19, 20, 9, '#232830');
        r(ctx, 8, 21, 16, 5, '#3b4352');
        r(ctx, 10, 17, 3, 2, '#f5b82e');
        r(ctx, 19, 17, 3, 2, '#f5b82e');
        break;
      case PROP.TV_STAND:
        r(ctx, 2, 16, 28, 12, '#69472e');
        r(ctx, 4, 18, 10, 8, '#4a311f');
        r(ctx, 18, 18, 10, 8, '#4a311f');
        r(ctx, 5, 2, 22, 14, '#181c24');
        r(ctx, 7, 4, 18, 10, '#2a4c6e');
        r(ctx, 9, 6, 8, 2, '#7ec8f2');
        r(ctx, 9, 9, 12, 2, '#53a6d4');
        r(ctx, 13, 16, 6, 2, '#2c3340');
        break;
      case PROP.WARDROBE:
        r(ctx, 3, 2, 26, 28, '#54351f');
        r(ctx, 5, 4, 10, 24, '#8c5a37');
        r(ctx, 17, 4, 10, 24, '#8c5a37');
        r(ctx, 5, 4, 10, 2, '#ab744b');
        r(ctx, 17, 4, 10, 2, '#ab744b');
        r(ctx, 13, 15, 2, 4, '#f5b82e');
        r(ctx, 17, 15, 2, 4, '#f5b82e');
        break;
      case PROP.RUG_HOME:
        r(ctx, 0, 2, 32, 28, '#7a2c38');
        r(ctx, 2, 4, 28, 24, '#a63e4e');
        r(ctx, 6, 8, 20, 16, '#c75c6b');
        r(ctx, 10, 12, 12, 8, '#e8c487');
        break;
      case PROP.WATER_DISPENSER:
        // Base dispenser
        r(ctx, 9, 12, 14, 18, '#dce4ed');
        r(ctx, 10, 13, 12, 15, '#eef3f8');
        r(ctx, 11, 20, 10, 6, '#394657');
        // Canillas roja (caliente) y azul (fría)
        r(ctx, 12, 16, 3, 3, '#e04f5f');
        r(ctx, 17, 16, 3, 3, '#3b9eff');
        r(ctx, 10, 29, 12, 2, '#64748b');
        // Bidón de agua celeste arriba
        r(ctx, 10, 2, 12, 10, '#72c5f2');
        r(ctx, 11, 3, 10, 8, '#9be0ff');
        r(ctx, 12, 4, 3, 5, '#d6f4ff');
        r(ctx, 12, 1, 8, 2, '#2d79c7');
        r(ctx, 10, 10, 12, 2, '#4ba3d9');
        break;
      case PROP.NOTICE_BOARD:
        // Postes y marco de madera
        r(ctx, 5, 22, 3, 9, '#5e3c23');
        r(ctx, 24, 22, 3, 9, '#5e3c23');
        r(ctx, 2, 4, 28, 19, '#4a2e1a');
        r(ctx, 4, 6, 24, 15, '#b8834a');
        r(ctx, 5, 7, 22, 13, '#c9945b');
        // Volantes y avisos de colores
        r(ctx, 6, 8, 6, 6, '#fffdf5');
        r(ctx, 7, 10, 4, 1, '#3b5b92');
        r(ctx, 7, 12, 3, 1, '#3b5b92');
        r(ctx, 8, 7, 2, 2, '#e04f5f');
        r(ctx, 14, 8, 5, 7, '#fef08a');
        r(ctx, 15, 10, 3, 1, '#854d0e');
        r(ctx, 15, 12, 3, 1, '#854d0e');
        r(ctx, 16, 7, 2, 2, '#2563eb');
        r(ctx, 21, 9, 5, 6, '#bbf7d0');
        r(ctx, 22, 11, 3, 1, '#166534');
        r(ctx, 22, 13, 3, 1, '#166534');
        r(ctx, 23, 8, 2, 2, '#f59e0b');
        r(ctx, 8, 15, 7, 4, '#fecdd3');
        r(ctx, 10, 14, 2, 2, '#16a34a');
        break;
      case PROP.COLLECTIBLE_PIN:
        // Sombra suave en el suelo
        r(ctx, 10, 25, 12, 3, 'rgba(0,0,0,0.28)');
        // Escudo dorado UNLaM coleccionable
        r(ctx, 9, 7, 14, 15, '#c48f18');
        r(ctx, 11, 22, 10, 2, '#c48f18');
        r(ctx, 13, 24, 6, 2, '#c48f18');
        // Interior verde brillante
        r(ctx, 11, 9, 10, 12, '#008751');
        r(ctx, 13, 21, 6, 2, '#008751');
        // Borde superior luminoso
        r(ctx, 10, 7, 12, 2, '#f5d76e');
        r(ctx, 10, 9, 1, 11, '#f5d76e');
        // Estrella central blanca/dorada
        r(ctx, 15, 11, 2, 8, '#fff7cc');
        r(ctx, 12, 14, 8, 2, '#fff7cc');
        r(ctx, 15, 14, 2, 2, '#ffffff');
        // Destello
        r(ctx, 21, 5, 2, 2, '#fff7cc');
        r(ctx, 22, 4, 1, 4, '#f5d76e');
        break;
      default:
        r(ctx, 8, 8, 16, 16, '#ff00ff');
    }
    return c;
  }

  ns.Tiles = {
    getTileCanvas: function (type) {
      if (!tileCache[type]) {
        tileCache[type] = buildTile(type);
      }
      return tileCache[type];
    },
    getPropCanvas: function (kind) {
      if (!propCache[kind]) {
        propCache[kind] = buildProp(kind);
      }
      return propCache[kind];
    }
  };
})(window.UNLaM);
