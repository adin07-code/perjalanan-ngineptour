/* =========================================================
   PERJALANAN NGINEPTOUR — Procedural 16-Bit Pixel-Art Renderer
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Sprites = (function () {
  const tileCache = {};
  const enemyCache = {};

  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Helper to draw pixel-art string grid using palette map
  function drawPixelGrid(ctx, grid, palette, ox = 0, oy = 0, scale = 1) {
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
      }
    }
  }

  // ---------- 16x16 WORLD TILES ----------
  function makeTile(id, frame = 0) {
    const key = `${id}_${frame}`;
    if (tileCache[key]) return tileCache[key];
    const c = createCanvas(16, 16);
    const ctx = c.getContext('2d');

    switch (id) {
      case 'grass': {
        ctx.fillStyle = '#3b8c47';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#47a153';
        ctx.fillRect(2, 3, 2, 1); ctx.fillRect(10, 8, 2, 1); ctx.fillRect(5, 13, 2, 1);
        ctx.fillStyle = '#2f7339';
        ctx.fillRect(12, 2, 1, 2); ctx.fillRect(3, 10, 1, 2);
        break;
      }
      case 'tallgrass': {
        ctx.fillStyle = '#2e7538';
        ctx.fillRect(0, 0, 16, 16);
        const shift = frame % 2 === 0 ? 0 : 1;
        ctx.fillStyle = '#1f5427';
        for (let y = 2; y < 15; y += 4) {
          for (let x = 1; x < 15; x += 4) {
            ctx.fillRect(x + shift, y, 2, 3);
          }
        }
        ctx.fillStyle = '#52b85f';
        for (let y = 1; y < 14; y += 4) {
          for (let x = 2; x < 15; x += 4) {
            ctx.fillRect(x + shift, y, 1, 2);
          }
        }
        break;
      }
      case 'flower': {
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        const fShift = frame % 2;
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(3 + fShift, 4, 2, 2);
        ctx.fillStyle = '#ff6b8b';
        ctx.fillRect(10, 9 + fShift, 2, 2);
        ctx.fillStyle = '#fff';
        ctx.fillRect(4 + fShift, 5, 1, 1);
        ctx.fillRect(11, 10 + fShift, 1, 1);
        break;
      }
      case 'path': {
        ctx.fillStyle = '#c49d68';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#d9b580';
        ctx.fillRect(2, 2, 3, 2); ctx.fillRect(10, 6, 3, 2); ctx.fillRect(5, 11, 4, 2);
        ctx.fillStyle = '#a37c49';
        ctx.fillRect(7, 3, 2, 1); ctx.fillRect(2, 9, 2, 1); ctx.fillRect(12, 13, 2, 1);
        break;
      }
      case 'water': {
        ctx.fillStyle = '#1f64b5';
        ctx.fillRect(0, 0, 16, 16);
        const off = (frame * 2) % 16;
        ctx.fillStyle = '#4895ef';
        ctx.fillRect((2 + off) % 14, 3, 4, 1);
        ctx.fillRect((8 + off) % 13, 9, 5, 1);
        ctx.fillRect((4 + off) % 14, 13, 4, 1);
        ctx.fillStyle = '#90e0ef';
        ctx.fillRect((3 + off) % 14, 3, 2, 1);
        break;
      }
      case 'bridge': {
        ctx.fillStyle = '#1f64b5';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#7f4f24';
        ctx.fillRect(0, 2, 16, 12);
        ctx.fillStyle = '#a66a35';
        for (let x = 1; x < 16; x += 4) {
          ctx.fillRect(x, 3, 3, 10);
        }
        ctx.fillStyle = '#582f0e';
        ctx.fillRect(0, 2, 16, 1);
        ctx.fillRect(0, 13, 16, 1);
        break;
      }
      case 'tree': {
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        // Trunk
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(6, 10, 4, 5);
        ctx.fillStyle = '#4a2d15';
        ctx.fillRect(9, 10, 1, 5);
        // Leaves
        ctx.fillStyle = '#1b4d2b';
        ctx.fillRect(2, 2, 12, 9);
        ctx.fillStyle = '#286e3b';
        ctx.fillRect(3, 1, 10, 9);
        ctx.fillStyle = '#3b944f';
        ctx.fillRect(4, 2, 7, 5);
        ctx.fillStyle = '#58b867';
        ctx.fillRect(5, 2, 3, 2);
        break;
      }
      case 'roof_red': {
        ctx.fillStyle = '#9e2a2b';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#c43e3f';
        for (let y = 0; y < 16; y += 4) {
          ctx.fillRect(0, y, 16, 2);
        }
        ctx.fillStyle = '#6b1819';
        ctx.fillRect(0, 14, 16, 2);
        break;
      }
      case 'roof_blue': {
        ctx.fillStyle = '#274c77';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3d6ea3';
        for (let y = 0; y < 16; y += 4) {
          ctx.fillRect(0, y, 16, 2);
        }
        ctx.fillStyle = '#18304d';
        ctx.fillRect(0, 14, 16, 2);
        break;
      }
      case 'house_wall': {
        ctx.fillStyle = '#e6d5b8';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(0, 0, 2, 16);
        ctx.fillRect(14, 0, 2, 16);
        ctx.fillRect(0, 14, 16, 2);
        // Window
        ctx.fillStyle = '#582f0e';
        ctx.fillRect(5, 4, 6, 6);
        ctx.fillStyle = '#8ecae6';
        ctx.fillRect(6, 5, 4, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, 5, 1, 2);
        break;
      }
      case 'door': {
        ctx.fillStyle = '#e6d5b8';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(3, 2, 10, 14);
        ctx.fillStyle = '#804a26';
        ctx.fillRect(4, 3, 8, 12);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(10, 9, 2, 2);
        break;
      }
      case 'sign': {
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(7, 9, 2, 6);
        ctx.fillStyle = '#b07d4f';
        ctx.fillRect(2, 3, 12, 7);
        ctx.fillStyle = '#5c3a1e';
        ctx.fillRect(4, 5, 8, 1);
        ctx.fillRect(4, 7, 6, 1);
        break;
      }
      case 'fountain': {
        ctx.drawImage(makeTile('path', 0), 0, 0);
        ctx.fillStyle = '#8d99ae';
        ctx.fillRect(1, 2, 14, 12);
        ctx.fillStyle = '#219ebc';
        ctx.fillRect(3, 4, 10, 8);
        ctx.fillStyle = frame % 2 === 0 ? '#caf0f8' : '#90e0ef';
        ctx.fillRect(7, 3, 2, 6);
        ctx.fillRect(5, 6, 6, 2);
        break;
      }
      case 'cave_floor': {
        ctx.fillStyle = '#383647';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#474459';
        ctx.fillRect(2, 3, 3, 2); ctx.fillRect(10, 10, 3, 2);
        ctx.fillStyle = '#292736';
        ctx.fillRect(9, 4, 2, 2); ctx.fillRect(3, 12, 2, 1);
        break;
      }
      case 'cave_wall': {
        ctx.fillStyle = '#1f1d2b';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#302d42';
        ctx.fillRect(1, 1, 14, 10);
        ctx.fillStyle = '#45415e';
        ctx.fillRect(2, 2, 6, 4); ctx.fillRect(9, 3, 4, 3);
        ctx.fillStyle = '#12101a';
        ctx.fillRect(0, 13, 16, 3);
        break;
      }
      case 'crystal': {
        ctx.drawImage(makeTile('cave_floor', 0), 0, 0);
        const glow = frame % 2 === 0 ? '#64dfdf' : '#80ffdb';
        ctx.fillStyle = '#00b4d8';
        ctx.fillRect(5, 3, 6, 11);
        ctx.fillStyle = glow;
        ctx.fillRect(6, 2, 4, 10);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(7, 3, 1, 5);
        break;
      }
      case 'castle_floor': {
        ctx.fillStyle = '#2c2a38';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3b384a';
        ctx.fillRect(0, 0, 7, 7);
        ctx.fillRect(8, 8, 7, 7);
        ctx.fillStyle = '#22202b';
        ctx.fillRect(7, 0, 1, 16);
        ctx.fillRect(0, 7, 16, 1);
        break;
      }
      case 'carpet': {
        ctx.fillStyle = '#780000';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#a4161a';
        ctx.fillRect(2, 0, 12, 16);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(1, 0, 1, 16);
        ctx.fillRect(14, 0, 1, 16);
        break;
      }
      case 'castle_wall': {
        ctx.fillStyle = '#191724';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#2d2a3e';
        ctx.fillRect(1, 1, 6, 5); ctx.fillRect(8, 1, 7, 5);
        ctx.fillRect(1, 7, 10, 5); ctx.fillRect(12, 7, 3, 5);
        ctx.fillStyle = '#403c57';
        ctx.fillRect(1, 1, 6, 1); ctx.fillRect(8, 1, 7, 1);
        break;
      }
      case 'lava': {
        ctx.fillStyle = '#c1121f';
        ctx.fillRect(0, 0, 16, 16);
        const s = (frame * 3) % 12;
        ctx.fillStyle = '#f77f00';
        ctx.fillRect(s, 3, 5, 3);
        ctx.fillRect((s + 7) % 12, 10, 5, 3);
        ctx.fillStyle = '#fcbf49';
        ctx.fillRect(s + 1, 4, 2, 1);
        break;
      }
      case 'torch': {
        ctx.drawImage(makeTile('castle_wall', 0), 0, 0);
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(7, 8, 2, 6);
        ctx.fillStyle = frame % 2 === 0 ? '#ff6d00' : '#ff9e00';
        ctx.fillRect(5, 3, 6, 5);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(6, 4 + (frame % 2), 4, 3);
        break;
      }
      case 'portal': {
        ctx.fillStyle = '#1b1633';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = frame % 2 === 0 ? '#7209b7' : '#9d4edd';
        ctx.fillRect(2, 2, 12, 12);
        ctx.fillStyle = frame % 2 === 0 ? '#4cc9f0' : '#80ffdb';
        ctx.fillRect(4, 4, 8, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, 6, 4, 4);
        break;
      }
      case 'stairs': {
        ctx.fillStyle = '#383647';
        ctx.fillRect(0, 0, 16, 16);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#8d99ae' : '#6c757d';
          ctx.fillRect(2, 2 + i * 3, 12, 3);
        }
        break;
      }
      case 'shrine': {
        ctx.drawImage(makeTile('castle_floor', 0), 0, 0);
        ctx.fillStyle = '#adb5bd';
        ctx.fillRect(3, 10, 10, 5);
        ctx.fillStyle = frame % 2 === 0 ? '#4cc9f0' : '#90e0ef';
        ctx.fillRect(5, 2, 6, 9);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(7, 3, 2, 6);
        break;
      }
      case 'chest_closed': {
        ctx.fillStyle = '#7f4f24';
        ctx.fillRect(2, 4, 12, 10);
        ctx.fillStyle = '#b07d4f';
        ctx.fillRect(3, 5, 10, 4);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(2, 8, 12, 2);
        ctx.fillRect(7, 7, 2, 4);
        break;
      }
      case 'chest_open': {
        ctx.fillStyle = '#582f0e';
        ctx.fillRect(2, 2, 12, 5);
        ctx.fillStyle = '#7f4f24';
        ctx.fillRect(2, 7, 12, 7);
        ctx.fillStyle = '#1b1b24';
        ctx.fillRect(3, 6, 10, 3);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(2, 9, 12, 1);
        break;
      }
      default: {
        ctx.fillStyle = '#3b8c47';
        ctx.fillRect(0, 0, 16, 16);
      }
    }

    tileCache[key] = c;
    return c;
  }

  // ---------- CHARACTER SPRITE (HERO & NPCS) ----------
  function drawCharacter(ctx, x, y, size, style, dir = 'down', step = 0) {
    const px = size / 16;
    const pal = {
      hero: { hair: '#2b4c8c', cloak: '#e63946', tunic: '#3a86ff', skin: '#ffcdb2', boot: '#3d2c2e', trim: '#ffd166' },
      elder: { hair: '#e5e5e5', cloak: '#6d597a', tunic: '#4a4e69', skin: '#f2ccb7', boot: '#3d2c2e', trim: '#ffd166' },
      merchant: { hair: '#7f4f24', cloak: '#2a9d8f', tunic: '#e9c46a', skin: '#ffcdb2', boot: '#4a2d15', trim: '#fff' },
      innkeeper: { hair: '#bc4749', cloak: '#f4a261', tunic: '#e76f51', skin: '#ffcdb2', boot: '#3d2c2e', trim: '#fff' },
      guard: { hair: '#adb5bd', cloak: '#495057', tunic: '#6c757d', skin: '#ffcdb2', boot: '#212529', trim: '#4cc9f0' },
      boss: { hair: '#10002b', cloak: '#5a189a', tunic: '#240046', skin: '#9d4edd', boot: '#10002b', trim: '#ff0054' }
    }[style] || { hair: '#2b4c8c', cloak: '#e63946', tunic: '#3a86ff', skin: '#ffcdb2', boot: '#3d2c2e', trim: '#ffd166' };

    const legOffset = step % 2 === 1 ? 1 : 0;
    const bob = step % 2 === 1 ? -0.5 : 0;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 3 * px, y + 13.5 * px, 10 * px, 2 * px);

    const dy = y + bob * px;

    // Hair / Helmet
    ctx.fillStyle = pal.hair;
    ctx.fillRect(x + 4 * px, dy + 1 * px, 8 * px, 4 * px);
    if (style === 'boss') {
      // Demon horns
      ctx.fillStyle = '#ff0054';
      ctx.fillRect(x + 2 * px, dy + 0 * px, 2 * px, 3 * px);
      ctx.fillRect(x + 12 * px, dy + 0 * px, 2 * px, 3 * px);
    }

    // Head / Face
    ctx.fillStyle = dir === 'up' ? pal.hair : pal.skin;
    ctx.fillRect(x + 4.5 * px, dy + 3.5 * px, 7 * px, 4 * px);

    // Eyes
    if (dir !== 'up') {
      ctx.fillStyle = style === 'boss' ? '#ffbe0b' : '#111';
      if (dir === 'down') {
        ctx.fillRect(x + 6 * px, dy + 5 * px, 1.2 * px, 1.4 * px);
        ctx.fillRect(x + 9 * px, dy + 5 * px, 1.2 * px, 1.4 * px);
      } else if (dir === 'left') {
        ctx.fillRect(x + 5 * px, dy + 5 * px, 1.2 * px, 1.4 * px);
      } else if (dir === 'right') {
        ctx.fillRect(x + 9.8 * px, dy + 5 * px, 1.2 * px, 1.4 * px);
      }
    }

    // Cloak / Shoulders
    ctx.fillStyle = pal.cloak;
    ctx.fillRect(x + 3 * px, dy + 7.5 * px, 10 * px, 4.5 * px);

    // Tunic
    ctx.fillStyle = pal.tunic;
    ctx.fillRect(x + 4.5 * px, dy + 7.5 * px, 7 * px, 4.5 * px);

    // Belt / Trim
    ctx.fillStyle = pal.trim;
    ctx.fillRect(x + 4.5 * px, dy + 10 * px, 7 * px, 1 * px);

    // Hero sword on side
    if (style === 'hero') {
      ctx.fillStyle = '#e5e5e5';
      if (dir === 'right') ctx.fillRect(x + 12.5 * px, dy + 8 * px, 2 * px, 4 * px);
      else ctx.fillRect(x + 2 * px, dy + 8 * px, 1.6 * px, 4 * px);
    }

    // Boots (animated walk)
    ctx.fillStyle = pal.boot;
    ctx.fillRect(x + 4.5 * px, dy + (12 + legOffset * 0.7) * px, 2.8 * px, 2.8 * px);
    ctx.fillRect(x + 8.7 * px, dy + (12 + (1 - legOffset) * 0.7) * px, 2.8 * px, 2.8 * px);
  }

  // ---------- DETAILED BATTLE ENEMY SPRITES (16x16 or 24x24 pixel grids) ----------
  const ENEMY_ART = {
    slime: {
      palette: { g: '#2ec4b6', l: '#80ffdb', d: '#1a759f', w: '#ffffff', k: '#0b132b' },
      grid: [
        '................',
        '......gggg......',
        '....ggllllgg....',
        '...gllwwllllg...',
        '..glwwgggglllg..',
        '..gggggggggggg..',
        '.gggggggggggggg.',
        '.gggkkggggkkggg.',
        '.gggkwggggkwggg.',
        '.gggggggggggggg.',
        '.gggggkkkkggggg.',
        '.ddddggggggdddd.',
        '..dddddddddddd..',
        '....dddddddd....',
        '................',
        '................'
      ]
    },
    goblin: {
      palette: { g: '#52b788', d: '#2d6a4f', r: '#e63946', b: '#7f4f24', s: '#ced4da', y: '#ffd166', k: '#111' },
      grid: [
        '................',
        '..g..........g..',
        '.ggg.gggggg.ggg.',
        '..gggggggggggg..',
        '...ggkggggkgg...',
        '...ggrgggggrg...',
        '...gggggggggg...',
        '....ggrrrrgg....',
        '...bbbbbbbbbb...',
        '..gbbbyyyybbbg..',
        '..gbbbbbbbbbbg.s',
        '...bbbbbbbbbb.ss',
        '....bbb..bbb.ss.',
        '....ddd..ddd....',
        '....kkk..kkk....',
        '................'
      ]
    },
    wolf: {
      palette: { g: '#6c757d', l: '#adb5bd', d: '#343a40', r: '#ff4d6d', w: '#ffffff', k: '#111' },
      grid: [
        '................',
        '..dd......dd....',
        '..dgd....dgd....',
        '..dggggggggd....',
        '.dggllllllggd...',
        '.dgrkggggkrgd...',
        '..ggggllllgg....',
        '...gglwwlgg.....',
        '..dgggggggggd...',
        '.dgglllllllggdd.',
        '.dggggggggggggd.',
        '..dggggggggggd..',
        '..ddd..dd..ddd..',
        '..dd...dd...dd..',
        '..kk...kk...kk..',
        '................'
      ]
    },
    mushroom: {
      palette: { p: '#9d4edd', m: '#c77dff', w: '#f8f9fa', s: '#e9d8a6', d: '#ca6702', k: '#111' },
      grid: [
        '................',
        '.....pppppp.....',
        '...ppmmwwmmpp...',
        '..pmmwwmmmmwwp..',
        '.ppmmmmmmmmmmpp.',
        '.pwwmmppppmmwwp.',
        '.pppppppppppppp.',
        '..dddddddddddd..',
        '....ssssssss....',
        '...ssskssskss...',
        '...ssssssssss...',
        '...sssskkssss...',
        '....ssssssss....',
        '...ddd....ddd...',
        '................',
        '................'
      ]
    },
    bat: {
      palette: { p: '#3c096c', v: '#7b2cbf', r: '#ff0054', w: '#ffffff', k: '#10002b' },
      grid: [
        '................',
        '......p..p......',
        '.....pppppp.....',
        '.pp..ppvvpp..pp.',
        'pppp.prpprp.pppp',
        'ppvvpppvvpppvvpp',
        'pvvvppvwwvppvvvp',
        'pvvppppvvppppvvp',
        '.pp...pppp...pp.',
        '......pppp......',
        '.......pp.......',
        '................',
        '................',
        '................',
        '................',
        '................'
      ]
    },
    skeleton: {
      palette: { w: '#f8f9fa', g: '#adb5bd', k: '#1b1b24', r: '#ff4d6d', s: '#4cc9f0', b: '#495057' },
      grid: [
        '......wwww......',
        '....wwwwwwww....',
        '...wwkkwwkkww...',
        '...wwrkwwrkww...',
        '....wwwwwwww....',
        '.....wkwwkw.....',
        '....gggggggg....',
        '..s.wwggggww.b..',
        '..s.w.wwww.w.bb.',
        '..s...wwww...bb.',
        '..s...gwwg...bb.',
        '......w..w......',
        '.....ww..ww.....',
        '.....gg..gg.....',
        '....ggg..ggg....',
        '................'
      ]
    },
    golem: {
      palette: { g: '#6c757d', l: '#adb5bd', d: '#343a40', c: '#4cc9f0', w: '#caf0f8' },
      grid: [
        '....dddddddd....',
        '...dggggggggd...',
        '..dggllllllggd..',
        '..dgdcwggwcdgd..',
        '..dggggggggggd..',
        '.ddggggccggggdd.',
        'dgggggccccgggggd',
        'dgglggccccgglggd',
        'dggggggggggggggd',
        'dddggggggggggddd',
        'ddd.dggggggd.ddd',
        '....dggddggd....',
        '...dggd..dggd...',
        '...dddd..dddd...',
        '..ddddd..ddddd..',
        '................'
      ]
    },
    crystal_guardian: {
      palette: { c: '#00b4d8', l: '#80ffdb', w: '#ffffff', b: '#03045e', p: '#7209b7', y: '#ffd166' },
      grid: [
        '.......ww.......',
        '......wllw......',
        '.....wlccwl.....',
        '...bbllccclbb...',
        '..bllccyyccllb..',
        '.bllccywwyccllb.',
        '.bcccppppppcccb.',
        'bbccppwwwwppccbb',
        'bcllppwllwppllcb',
        '.bcllppppppllcb.',
        '..bbccccccccbb..',
        '....bbccccbb....',
        '...bll....llb...',
        '..bccb....bccb..',
        '..bbbb....bbbb..',
        '................'
      ]
    },
    shadow_knight: {
      palette: { k: '#10002b', p: '#3c096c', v: '#9d4edd', r: '#ff0054', s: '#e0aaff', g: '#adb5bd' },
      grid: [
        '....k......k....',
        '....kkppppkk....',
        '....kppppppk....',
        '....kprkkrpk....',
        '....kppppppk....',
        '..vvkkkkkkkkvv..',
        '.vppkppvvppkppv.',
        '.vpkppvvvvppkpv.',
        '.vpkppppppppkpv.',
        '.ss.kppvvppk..g.',
        '.ss.kppppppk.gg.',
        '....kpp..ppk.g..',
        '....kkk..kkk....',
        '...kkkk..kkkk...',
        '................',
        '................'
      ]
    },
    dark_mage: {
      palette: { p: '#240046', v: '#7b2cbf', y: '#ffbe0b', r: '#ff006e', k: '#0b090a', c: '#4cc9f0' },
      grid: [
        '.......pp.......',
        '......pppp......',
        '.....ppvvpp.....',
        '....pppppppp....',
        '..ppppyyyypppp..',
        '....pkkkkkkp....',
        '....pkykkykp....',
        '....pkkkkkkp....',
        '...ppppvvpppp...',
        '..ppvvppppvvpp.c',
        '..ppvppppppvppcc',
        '..ppppvvvvpppp.y',
        '...pppppppppp..y',
        '...ppvvppvvpp..y',
        '..pppppppppppp..',
        '................'
      ]
    },
    malakor: {
      palette: { k: '#0d0221', d: '#3c096c', p: '#7b2cbf', r: '#ff0054', o: '#ff6d00', y: '#ffd166', w: '#ffffff' },
      grid: [
        'rr............rr',
        '.rr...kkkk...rr.',
        '..rr.kddddk.rr..',
        '...rkkddddkkr...',
        '..kkddryyrddkk..',
        '.kdddrwddwrdddk.',
        '.kddddddddddddk.',
        'kddppddrrddppddk',
        'kdpppddooddpppdk',
        'kdpkppdooodppkdk',
        'kdk.kppyyppk.kdk',
        'kk..kddddddk..kk',
        '....kddrrddk....',
        '...kddd..dddk...',
        '..kdddd..ddddk..',
        '..kkkk....kkkk..'
      ]
    }
  };

  function getEnemySprite(id) {
    if (enemyCache[id]) return enemyCache[id];
    const art = ENEMY_ART[id] || ENEMY_ART.slime;
    const scale = id === 'malakor' || id === 'crystal_guardian' ? 9 : 7;
    const c = createCanvas(16 * scale, 16 * scale);
    const ctx = c.getContext('2d');
    drawPixelGrid(ctx, art.grid, art.palette, 0, 0, scale);
    enemyCache[id] = c;
    return c;
  }

  return { makeTile, drawCharacter, getEnemySprite };
})();
