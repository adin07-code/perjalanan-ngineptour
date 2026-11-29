/* =========================================================
   PERJALANAN NGINEPTOUR — HD Luna-Style Chibi & Fantasy Art Engine
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Sprites = (function () {
  const tileCache = {};
  const enemyCache = {};
  const charImages = {};
  const monsterImages = {};
  const petImages = {};
  const readyCallbacks = [];
  const TILE_RES = 64; // High-res smooth painted tiles

  const CHAR_FILES = {
    knight_male: 'assets/luna_chars/knight_male_front.png',
    knight_female: 'assets/luna_chars/knight_female_front.png',
    elf_male: 'assets/luna_chars/elf_male_front.png',
    elf_female: 'assets/luna_chars/elf_female_front.png',
    ninja_male: 'assets/luna_chars/ninja_male_front.png',
    ninja_female: 'assets/luna_chars/ninja_female_front.png',
    mage_male: 'assets/luna_chars/mage_male_front.png',
    mage_female: 'assets/luna_chars/mage_female_front.png',
    npc_elder: 'assets/luna_chars/npc_elder_front.png',
    npc_merchant: 'assets/luna_chars/npc_merchant_front.png',
    npc_blacksmith: 'assets/luna_chars/npc_blacksmith_front.png',
    npc_innkeeper: 'assets/luna_chars/npc_innkeeper_front.png',
    npc_guard: 'assets/luna_chars/npc_guard_front.png',
    npc_boss: 'assets/luna_chars/npc_boss_front.png'
  };

  const MONSTER_FILES = {
    slime: 'assets/monsters/slime.png',
    goblin: 'assets/monsters/goblin.png',
    wolf: 'assets/monsters/wolf.png',
    mushroom: 'assets/monsters/mushroom.png',
    bat: 'assets/monsters/bat.png',
    skeleton: 'assets/monsters/skeleton.png',
    golem: 'assets/monsters/golem.png',
    crystal_guardian: 'assets/monsters/crystal_guardian.png',
    shadow_knight: 'assets/monsters/shadow_knight.png',
    dark_mage: 'assets/monsters/dark_mage.png',
    malakor: 'assets/monsters/malakor.png'
  };

  const PET_FILES = {
    pet_bunny: 'assets/pets/pet_bunny.png',
    pet_dragon: 'assets/pets/pet_dragon.png',
    mount_bird: 'assets/pets/mount_bird.png',
    mount_sheep: 'assets/pets/mount_sheep.png'
  };

  function getCharKey(style, heroClass = 'knight', gender = 'male') {
    if (style === 'hero') return `${heroClass || 'knight'}_${gender || 'male'}`;
    if (HERO_STYLES[style]) return `${style}_${gender || 'male'}`;
    return `npc_${style}`;
  }

  function getCharImagePath(style, heroClass = 'knight', gender = 'male', pose = 'front') {
    const key = getCharKey(style, heroClass, gender);
    if (key.startsWith('npc_')) {
      return CHAR_FILES[key] || CHAR_FILES.npc_elder;
    }
    const safePose = ['front', 'side', 'back', 'attack'].includes(pose) ? pose : 'front';
    return `assets/luna_chars/${key}_${safePose}.png`;
  }

  function getMonsterImagePath(id) {
    return MONSTER_FILES[id] || MONSTER_FILES.slime;
  }

  function getPetImagePath(id) {
    return PET_FILES[id] || null;
  }

  // Preload all Luna Legacy Character, Monster, Pet & Mount PNGs cleanly
  Object.entries(CHAR_FILES).forEach(([key, src]) => {
    const im = new Image();
    im.onload = () => {
      charImages[key] = im;
      readyCallbacks.forEach((cb) => {
        try { cb(); } catch {}
      });
    };
    im.src = src + '?v=23';
  });

  Object.entries(MONSTER_FILES).forEach(([key, src]) => {
    const im = new Image();
    im.onload = () => {
      monsterImages[key] = im;
      delete enemyCache[key];
    };
    im.src = src + '?v=23';
  });

  Object.entries(PET_FILES).forEach(([key, src]) => {
    const im = new Image();
    im.onload = () => {
      petImages[key] = im;
    };
    im.src = src + '?v=23';
  });

  function onReady(cb) {
    readyCallbacks.push(cb);
  }

  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Hero visual presets inspired by Luna Online chibi classes
  const HERO_STYLES = {
    knight: {
      label: 'Ksatria Langit',
      hair: '#69b4ff',
      hairDark: '#2f6bb8',
      hairShine: '#d4ecff',
      eyes: '#1e88e5',
      skin: '#ffe1c9',
      outfit: '#2f68c4',
      outfitDark: '#193b7a',
      cloak: '#e84a5f',
      trim: '#ffd166',
      boot: '#6b4226',
      ears: 'elf',
      weapon: 'sword'
    },
    elf: {
      label: 'Elf Perak',
      hair: '#dce6f7',
      hairDark: '#8c9ec2',
      hairShine: '#ffffff',
      eyes: '#2ec4b6',
      skin: '#ffe6d5',
      outfit: '#2a9d8f',
      outfitDark: '#175e56',
      cloak: '#4cc9f0',
      trim: '#ffe699',
      boot: '#5c3d2e',
      ears: 'elf',
      weapon: 'crystal'
    },
    ninja: {
      label: 'Ninja Bayangan',
      hair: '#4a4e69',
      hairDark: '#22223b',
      hairShine: '#9a8c98',
      eyes: '#ff4d6d',
      skin: '#ffdfc8',
      outfit: '#25314d',
      outfitDark: '#111829',
      cloak: '#d9483b',
      trim: '#f4a261',
      boot: '#2b2d42',
      ears: 'human',
      weapon: 'blade'
    },
    mage: {
      label: 'Penyihir Sakura',
      hair: '#ffb3d9',
      hairDark: '#d66ba0',
      hairShine: '#fff0f7',
      eyes: '#9b5de5',
      skin: '#ffe4d1',
      outfit: '#392852',
      outfitDark: '#1c122b',
      cloak: '#ff70a6',
      trim: '#ffd166',
      boot: '#3c2a4d',
      ears: 'elf',
      weapon: 'staff'
    }
  };

  const NPC_STYLES = {
    elder: {
      hair: '#eef2f7', hairDark: '#a6b1c2', hairShine: '#ffffff',
      eyes: '#3a7ca5', skin: '#f7d5bc', outfit: '#5a4b81', outfitDark: '#322652',
      cloak: '#7c5cbf', trim: '#ffd166', boot: '#4a3222', ears: 'human', beard: true
    },
    merchant: {
      hair: '#8c5327', hairDark: '#542e12', hairShine: '#c78a52',
      eyes: '#2a9d8f', skin: '#ffe0c7', outfit: '#2a9d8f', outfitDark: '#176158',
      cloak: '#e9c46a', trim: '#fff3c4', boot: '#59361e', ears: 'human', hat: 'cap'
    },
    blacksmith: {
      hair: '#5c3317', hairDark: '#361c0b', hairShine: '#9e6238',
      eyes: '#3d2417', skin: '#f5cfb4', outfit: '#7f4f24', outfitDark: '#4a2b10',
      cloak: '#b08968', trim: '#e6ccb2', boot: '#3d2514', ears: 'human'
    },
    innkeeper: {
      hair: '#e06377', hairDark: '#9e3247', hairShine: '#ffb8c4',
      eyes: '#d64161', skin: '#ffe5d4', outfit: '#f4a261', outfitDark: '#c96f32',
      cloak: '#fff0db', trim: '#ffd166', boot: '#6b3e26', ears: 'elf'
    },
    guard: {
      hair: '#6c7a89', hairDark: '#3d4854', hairShine: '#c0ccd9',
      eyes: '#2980b9', skin: '#f7d6be', outfit: '#5c6f8c', outfitDark: '#2f3d52',
      cloak: '#3498db', trim: '#a8dadc', boot: '#2b303a', ears: 'human', helmet: true
    },
    boss: {
      hair: '#240046', hairDark: '#10002b', hairShine: '#9d4edd',
      eyes: '#ffbe0b', skin: '#c8a2f2', outfit: '#3c096c', outfitDark: '#10002b',
      cloak: '#9e0059', trim: '#ff0054', boot: '#10002b', horns: true
    }
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  // ---------- HD PAINTED WORLD TILES (64x64) ----------
  function makeTile(id, frame = 0) {
    const f = frame % 4;
    const key = `${id}_${f}`;
    if (tileCache[key]) return tileCache[key];
    const c = createCanvas(TILE_RES, TILE_RES);
    const ctx = c.getContext('2d');
    const S = TILE_RES;

    switch (id) {
      case 'grass': {
        const g = ctx.createLinearGradient(0, 0, S, S);
        g.addColorStop(0, '#58b352');
        g.addColorStop(1, '#439941');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        // Soft sunlit dappled patches
        ctx.fillStyle = 'rgba(175, 240, 120, 0.22)';
        ctx.beginPath();
        ctx.ellipse(18, 20, 14, 9, 0.3, 0, Math.PI * 2);
        ctx.ellipse(48, 46, 15, 10, -0.2, 0, Math.PI * 2);
        ctx.fill();
        // Painted grass blades
        ctx.strokeStyle = '#327a34';
        ctx.lineWidth = 2;
        [[10, 18], [38, 14], [24, 48], [52, 32]].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(bx - 3, by - 6, bx - 5, by - 9);
          ctx.moveTo(bx + 2, by);
          ctx.quadraticCurveTo(bx + 5, by - 6, bx + 6, by - 8);
          ctx.stroke();
        });
        break;
      }
      case 'tallgrass': {
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        const sway = Math.sin((f / 4) * Math.PI * 2) * 3;
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 4; col++) {
            const bx = 8 + col * 15 + (row % 2) * 4;
            const by = 20 + row * 18;
            ctx.strokeStyle = '#1f5e2c';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.quadraticCurveTo(bx + sway, by - 9, bx + sway * 1.4, by - 14);
            ctx.stroke();

            ctx.strokeStyle = '#7de066';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx + 2, by - 1);
            ctx.quadraticCurveTo(bx + 2 + sway, by - 9, bx + 3 + sway * 1.4, by - 13);
            ctx.stroke();
          }
        }
        break;
      }
      case 'flower': {
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        const bob = f % 2 === 0 ? 0 : 1.5;
        const blooms = [
          { x: 18, y: 20 + bob, p: '#ff85a2', c: '#ffe066' },
          { x: 46, y: 40 - bob, p: '#ffd166', c: '#fff' },
          { x: 26, y: 48 + bob, p: '#9bf6ff', c: '#ffd166' }
        ];
        blooms.forEach((b) => {
          ctx.fillStyle = '#2d7a36';
          ctx.fillRect(b.x - 1, b.y + 3, 2, 7);
          ctx.fillStyle = b.p;
          for (let a = 0; a < 5; a++) {
            const ang = (a * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(b.x + Math.cos(ang) * 4.5, b.y + Math.sin(ang) * 4.5, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = b.c;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'path': {
        // Luna Online Alker Harbor cobblestone plaza feel!
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#cfc4b4');
        g.addColorStop(1, '#b8ab9a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = 'rgba(110, 96, 82, 0.35)';
        ctx.lineWidth = 2;
        const stones = [
          [2, 2, 28, 28], [33, 2, 29, 28],
          [2, 33, 18, 29], [23, 33, 39, 29]
        ];
        stones.forEach(([x, y, w, h], idx) => {
          ctx.fillStyle = idx % 2 === 0 ? 'rgba(255,250,240,0.28)' : 'rgba(160,145,128,0.18)';
          roundRect(ctx, x, y, w, h, 5);
          ctx.fill();
          ctx.stroke();
        });
        break;
      }
      case 'water': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#2aa8e0');
        g.addColorStop(1, '#1a75bc');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        const shift = (f * 16) % S;
        ctx.strokeStyle = 'rgba(195, 245, 255, 0.55)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let row = 0; row < 3; row++) {
          const wy = 14 + row * 20;
          const wx = (shift + row * 22) % S - 10;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + 10, wy - 4, wx + 22, wy);
          ctx.stroke();
        }
        break;
      }
      case 'bridge': {
        ctx.drawImage(makeTile('water', f), 0, 0);
        const g = ctx.createLinearGradient(0, 6, 0, S - 6);
        g.addColorStop(0, '#c68b59');
        g.addColorStop(1, '#8c5327');
        ctx.fillStyle = g;
        ctx.fillRect(0, 6, S, S - 12);
        ctx.strokeStyle = '#5c3317';
        ctx.lineWidth = 2;
        for (let x = 0; x < S; x += 13) {
          ctx.beginPath();
          ctx.moveTo(x, 6);
          ctx.lineTo(x, S - 6);
          ctx.stroke();
        }
        // Wooden rails
        ctx.fillStyle = '#6e3f1d';
        ctx.fillRect(0, 4, S, 6);
        ctx.fillRect(0, S - 10, S, 6);
        ctx.fillStyle = '#e0aa77';
        ctx.fillRect(0, 5, S, 2);
        ctx.fillRect(0, S - 9, S, 2);
        break;
      }
      case 'tree': {
        // Lush Luna Online puffy rounded fantasy tree!
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        // Soft ground shadow
        ctx.fillStyle = 'rgba(18, 48, 22, 0.35)';
        ctx.beginPath();
        ctx.ellipse(32, 54, 24, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        // Curved warm wooden trunk with mossy vine
        const tg = ctx.createLinearGradient(22, 34, 42, 34);
        tg.addColorStop(0, '#9e6b43');
        tg.addColorStop(0.6, '#c48f5a');
        tg.addColorStop(1, '#6e4526');
        ctx.fillStyle = tg;
        roundRect(ctx, 23, 34, 18, 22, 5);
        ctx.fill();
        ctx.strokeStyle = '#523218';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Little green vine on trunk
        ctx.strokeStyle = '#63c74d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(26, 52);
        ctx.quadraticCurveTo(33, 45, 37, 38);
        ctx.stroke();
        // Fluffy layered emerald canopy
        const cg = ctx.createRadialGradient(26, 16, 4, 32, 24, 28);
        cg.addColorStop(0, '#a8eb65');
        cg.addColorStop(0.55, '#4eb842');
        cg.addColorStop(1, '#236e2c');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(32, 24, 22, 0, Math.PI * 2);
        ctx.arc(17, 29, 14, 0, Math.PI * 2);
        ctx.arc(47, 29, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1b5222';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(32, 24, 22, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        // Golden sunlit rim highlight
        ctx.fillStyle = 'rgba(235, 255, 160, 0.45)';
        ctx.beginPath();
        ctx.ellipse(26, 13, 12, 6, -0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'roof_red': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#e05355');
        g.addColorStop(1, '#9e262b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = 'rgba(70, 12, 16, 0.45)';
        ctx.lineWidth = 2;
        for (let y = 10; y < S; y += 14) {
          for (let x = (y % 28 === 10 ? 0 : -8); x < S; x += 16) {
            ctx.beginPath();
            ctx.arc(x + 8, y, 8, 0, Math.PI);
            ctx.stroke();
          }
        }
        ctx.fillStyle = '#5e1619';
        ctx.fillRect(0, S - 5, S, 5);
        break;
      }
      case 'roof_blue': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#4d8ce0');
        g.addColorStop(1, '#234a85');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = 'rgba(14, 30, 62, 0.45)';
        ctx.lineWidth = 2;
        for (let y = 10; y < S; y += 14) {
          for (let x = (y % 28 === 10 ? 0 : -8); x < S; x += 16) {
            ctx.beginPath();
            ctx.arc(x + 8, y, 8, 0, Math.PI);
            ctx.stroke();
          }
        }
        ctx.fillStyle = '#162f57';
        ctx.fillRect(0, S - 5, S, 5);
        break;
      }
      case 'house_wall': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#f5ebd6');
        g.addColorStop(1, '#dfd0b4');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        // Timber framing
        ctx.fillStyle = '#7d5130';
        ctx.fillRect(0, 0, 6, S);
        ctx.fillRect(S - 6, 0, 6, S);
        ctx.fillRect(0, S - 6, S, 6);
        // Cozy glowing arched window
        ctx.fillStyle = '#5c381d';
        roundRect(ctx, 18, 14, 28, 28, 6);
        ctx.fill();
        const wg = ctx.createLinearGradient(0, 16, 0, 40);
        wg.addColorStop(0, '#fff3b0');
        wg.addColorStop(1, '#ffd166');
        ctx.fillStyle = wg;
        roundRect(ctx, 21, 17, 22, 22, 4);
        ctx.fill();
        ctx.strokeStyle = '#5c381d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(32, 17); ctx.lineTo(32, 39);
        ctx.moveTo(21, 28); ctx.lineTo(43, 28);
        ctx.stroke();
        break;
      }
      case 'door': {
        ctx.drawImage(makeTile('house_wall', 0), 0, 0);
        ctx.fillStyle = '#5c341a';
        roundRect(ctx, 14, 10, 36, 54, [14, 14, 0, 0]);
        ctx.fill();
        const dg = ctx.createLinearGradient(16, 12, 48, 62);
        dg.addColorStop(0, '#9c6035');
        dg.addColorStop(1, '#6e3f1f');
        ctx.fillStyle = dg;
        roundRect(ctx, 18, 14, 28, 50, [11, 11, 0, 0]);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(40, 40, 3.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'sign': {
        ctx.drawImage(makeTile('grass', 0), 0, 0);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(32, 56, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(28, 34, 8, 22);
        ctx.fillStyle = '#c68b59';
        roundRect(ctx, 10, 12, 44, 26, 5);
        ctx.fill();
        ctx.strokeStyle = '#5e371c';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#4f2c15';
        ctx.fillRect(17, 20, 30, 3);
        ctx.fillRect(17, 28, 22, 3);
        break;
      }
      case 'fountain': {
        ctx.drawImage(makeTile('path', 0), 0, 0);
        ctx.fillStyle = '#b8c4d4';
        ctx.beginPath();
        ctx.ellipse(32, 36, 28, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6c7a89';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(32, 36, 22, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sparkling water plume
        const h = f % 2 === 0 ? 16 : 20;
        ctx.strokeStyle = '#e0f7ff';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(32, 36);
        ctx.lineTo(32, 36 - h);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.arc(32, 36 - h, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'cave_floor': {
        const g = ctx.createLinearGradient(0, 0, S, S);
        g.addColorStop(0, '#3a3954');
        g.addColorStop(1, '#2b2a40');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = 'rgba(130, 140, 210, 0.14)';
        ctx.beginPath();
        ctx.ellipse(18, 22, 10, 6, 0.2, 0, Math.PI * 2);
        ctx.ellipse(46, 48, 12, 7, -0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'cave_wall': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#444166');
        g.addColorStop(0.7, '#28263d');
        g.addColorStop(1, '#161524');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        roundRect(ctx, 5, 5, 25, 22, 6);
        ctx.fill();
        roundRect(ctx, 34, 8, 24, 20, 6);
        ctx.fill();
        break;
      }
      case 'crystal': {
        ctx.drawImage(makeTile('cave_floor', 0), 0, 0);
        const pulse = 0.25 + (f % 2) * 0.18;
        ctx.fillStyle = `rgba(76, 201, 240, ${pulse})`;
        ctx.beginPath();
        ctx.arc(32, 34, 24, 0, Math.PI * 2);
        ctx.fill();
        const cg = ctx.createLinearGradient(20, 8, 44, 54);
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(0.35, '#80ffdb');
        cg.addColorStop(1, '#0096c7');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(32, 6);
        ctx.lineTo(46, 28);
        ctx.lineTo(40, 54);
        ctx.lineTo(24, 54);
        ctx.lineTo(18, 28);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#caf0f8';
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
      }
      case 'castle_floor': {
        ctx.fillStyle = '#2d2b3d';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#39364d';
        ctx.fillRect(2, 2, 28, 28);
        ctx.fillRect(34, 34, 28, 28);
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, S - 2, S - 2);
        break;
      }
      case 'carpet': {
        const g = ctx.createLinearGradient(0, 0, S, 0);
        g.addColorStop(0, '#6e0d1d');
        g.addColorStop(0.2, '#b5172a');
        g.addColorStop(0.5, '#d62839');
        g.addColorStop(0.8, '#b5172a');
        g.addColorStop(1, '#6e0d1d');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(4, 0, 4, S);
        ctx.fillRect(S - 8, 0, 4, S);
        break;
      }
      case 'castle_wall': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#36324a');
        g.addColorStop(1, '#1b1829');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, 28, 18);
        ctx.strokeRect(32, 2, 30, 18);
        ctx.strokeRect(12, 22, 38, 18);
        ctx.strokeRect(2, 42, 28, 20);
        ctx.strokeRect(32, 42, 30, 20);
        break;
      }
      case 'lava': {
        const g = ctx.createLinearGradient(0, 0, 0, S);
        g.addColorStop(0, '#ff4d00');
        g.addColorStop(1, '#a4161a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
        const shift = (f * 14) % 44;
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.ellipse(12 + shift, 20, 12, 5, 0.2, 0, Math.PI * 2);
        ctx.ellipse(52 - shift, 46, 14, 6, -0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'torch': {
        ctx.drawImage(makeTile('castle_wall', 0), 0, 0);
        const flick = f % 2 === 0 ? 0 : 2;
        ctx.fillStyle = 'rgba(255, 165, 0, 0.35)';
        ctx.beginPath();
        ctx.arc(32, 24, 24 + flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(28, 30, 8, 22);
        ctx.fillStyle = '#ff6d00';
        ctx.beginPath();
        ctx.ellipse(32, 22 - flick * 0.5, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.ellipse(32, 24, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'portal': {
        ctx.fillStyle = '#120d26';
        ctx.fillRect(0, 0, S, S);
        const rad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
        rad.addColorStop(0, '#ffffff');
        rad.addColorStop(0.35, f % 2 === 0 ? '#80ffdb' : '#4cc9f0');
        rad.addColorStop(0.7, '#7209b7');
        rad.addColorStop(1, 'rgba(18,13,38,0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(32, 32, 28, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'stairs': {
        ctx.drawImage(makeTile('cave_floor', 0), 0, 0);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#a8b5cc' : '#7d8ba3';
          roundRect(ctx, 8, 8 + i * 12, 48, 10, 3);
          ctx.fill();
        }
        break;
      }
      case 'shrine': {
        ctx.drawImage(makeTile('castle_floor', 0), 0, 0);
        ctx.fillStyle = 'rgba(128, 255, 219, 0.25)';
        ctx.beginPath();
        ctx.arc(32, 30, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ced4da';
        roundRect(ctx, 14, 42, 36, 16, 4);
        ctx.fill();
        const sg = ctx.createLinearGradient(22, 8, 42, 44);
        sg.addColorStop(0, '#ffffff');
        sg.addColorStop(0.5, '#4cc9f0');
        sg.addColorStop(1, '#3a86ff');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(32, 6);
        ctx.lineTo(44, 24);
        ctx.lineTo(32, 44);
        ctx.lineTo(20, 24);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'chest_closed': {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(32, 54, 22, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        const cg = ctx.createLinearGradient(0, 18, 0, 52);
        cg.addColorStop(0, '#d9914c');
        cg.addColorStop(1, '#7f4419');
        ctx.fillStyle = cg;
        roundRect(ctx, 10, 18, 44, 34, 7);
        ctx.fill();
        ctx.strokeStyle = '#4a250a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(10, 32, 44, 6);
        roundRect(ctx, 27, 29, 10, 12, 3);
        ctx.fill();
        break;
      }
      case 'chest_open': {
        ctx.fillStyle = '#5c2f0e';
        roundRect(ctx, 10, 10, 44, 18, 6);
        ctx.fill();
        ctx.fillStyle = '#24181c';
        roundRect(ctx, 12, 24, 40, 12, 3);
        ctx.fill();
        ctx.fillStyle = '#9e5924';
        roundRect(ctx, 10, 30, 44, 22, 5);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(10, 36, 44, 4);
        break;
      }
      default: {
        ctx.fillStyle = '#4ca649';
        ctx.fillRect(0, 0, S, S);
      }
    }

    tileCache[key] = c;
    return c;
  }

  // ---------- LUNA ONLINE STYLE CHIBI CHARACTER RENDERER ----------
  function resolvePalette(style, heroClass = 'knight') {
    if (style === 'hero') return HERO_STYLES[heroClass] || HERO_STYLES.knight;
    if (HERO_STYLES[style]) return HERO_STYLES[style];
    return NPC_STYLES[style] || HERO_STYLES.knight;
  }

  function drawCharacter(ctx, x, y, size, style, dir = 'down', step = 0, heroClass = 'knight', gender = 'male') {
    const cKey = getCharKey(style, heroClass, gender);
    const loadedImg = charImages[cKey];
    if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
      const bounce = step % 2 === 1 ? -size * 0.05 : 0;
      const tilt = step % 2 === 1 ? 0.045 : 0;
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2 + bounce);
      if (dir === 'right') ctx.scale(-1, 1);
      if (tilt) ctx.rotate(tilt);
      ctx.drawImage(loadedImg, -size * 0.56, -size * 0.56, size * 1.12, size * 1.12);
      ctx.restore();
      return;
    }

    const pal = resolvePalette(style, heroClass);
    const isHero = style === 'hero' || !!HERO_STYLES[style];
    const isFemale = (isHero && gender === 'female') || style === 'innkeeper';
    const cx = x + size * 0.5;
    const s = size / 64; // normalized to 64px artboard
    const walkBounce = step % 2 === 1 ? -2.2 * s : 0;
    const legSwing = step % 2 === 1 ? 3 * s : 0;

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Ground soft shadow
    ctx.fillStyle = 'rgba(10, 18, 35, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, y + 58 * s, 18 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const oy = y + walkBounce;
    const headY = oy + 20 * s;
    const headR = 16 * s;

    // Female flowing long back hair / cute Luna twin-tails behind body!
    if (isFemale) {
      ctx.fillStyle = pal.hairDark;
      // Twin-tails on left & right
      ctx.beginPath();
      ctx.ellipse(cx - 19 * s, headY + 6 * s, 6.5 * s, 13 * s, 0.28, 0, Math.PI * 2);
      ctx.ellipse(cx + 19 * s, headY + 6 * s, 6.5 * s, 13 * s, -0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.hair;
      ctx.beginPath();
      ctx.ellipse(cx - 18.5 * s, headY + 5 * s, 5 * s, 11 * s, 0.25, 0, Math.PI * 2);
      ctx.ellipse(cx + 18.5 * s, headY + 5 * s, 5 * s, 11 * s, -0.25, 0, Math.PI * 2);
      ctx.fill();
      // Cute hair ribbons
      ctx.fillStyle = pal.cloak;
      ctx.beginPath();
      ctx.arc(cx - 16 * s, headY - 6 * s, 3.8 * s, 0, Math.PI * 2);
      ctx.arc(cx + 16 * s, headY - 6 * s, 3.8 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Back cape / cloak
    ctx.fillStyle = pal.cloak;
    ctx.beginPath();
    ctx.moveTo(cx - 12 * s, oy + 34 * s);
    ctx.quadraticCurveTo(cx - 17 * s, oy + 48 * s, cx - 13 * s, oy + 53 * s);
    ctx.lineTo(cx + 13 * s, oy + 53 * s);
    ctx.quadraticCurveTo(cx + 17 * s, oy + 48 * s, cx + 12 * s, oy + 34 * s);
    ctx.closePath();
    ctx.fill();

    // Boots (cute Luna chibi legs)
    ctx.fillStyle = pal.boot;
    roundRect(ctx, cx - 10 * s, oy + 46 * s + legSwing, 8 * s, 11 * s, 3.5 * s);
    ctx.fill();
    roundRect(ctx, cx + 2 * s, oy + 46 * s - legSwing * 0.5, 8 * s, 11 * s, 3.5 * s);
    ctx.fill();
    // Boot cuff trim
    ctx.fillStyle = pal.trim;
    ctx.fillRect(cx - 10 * s, oy + 47 * s + legSwing, 8 * s, 2 * s);
    ctx.fillRect(cx + 2 * s, oy + 47 * s - legSwing * 0.5, 8 * s, 2 * s);

    // Body / Fantasy Tunic (flared skirt hem for female, heroic tunic for male)
    const bodyGrad = ctx.createLinearGradient(cx, oy + 32 * s, cx, oy + 50 * s);
    bodyGrad.addColorStop(0, pal.outfit);
    bodyGrad.addColorStop(1, pal.outfitDark);
    ctx.fillStyle = bodyGrad;
    if (isFemale) {
      ctx.beginPath();
      ctx.moveTo(cx - 9 * s, oy + 33 * s);
      ctx.lineTo(cx + 9 * s, oy + 33 * s);
      ctx.lineTo(cx + 14.5 * s, oy + 49 * s);
      ctx.quadraticCurveTo(cx, oy + 52 * s, cx - 14.5 * s, oy + 49 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 20, 40, 0.65)';
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();
      // Cute skirt lace trim
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(cx - 13 * s, oy + 47.5 * s);
      ctx.quadraticCurveTo(cx, oy + 50 * s, cx + 13 * s, oy + 47.5 * s);
      ctx.stroke();
    } else {
      roundRect(ctx, cx - 11 * s, oy + 33 * s, 22 * s, 16 * s, 6 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 20, 40, 0.65)';
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();
    }

    // Belt + Gold Buckle
    ctx.fillStyle = '#3b2820';
    ctx.fillRect(cx - 10 * s, oy + 41 * s, 20 * s, 2.8 * s);
    ctx.fillStyle = pal.trim;
    roundRect(ctx, cx - 3 * s, oy + 40.3 * s, 6 * s, 4.2 * s, 1.5 * s);
    ctx.fill();

    // Cute Arms
    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(cx - 13 * s, oy + 42 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.arc(cx + 13 * s, oy + 42 * s, 3.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Weapon on side for hero
    if (isHero) {
      const wx = dir === 'left' ? cx - 18 * s : cx + 15 * s;
      ctx.save();
      ctx.translate(wx, oy + 40 * s);
      ctx.rotate(dir === 'left' ? -0.45 : 0.45);
      if (pal.weapon === 'staff') {
        ctx.fillStyle = '#8c5327';
        ctx.fillRect(-1.5 * s, -16 * s, 3 * s, 26 * s);
        ctx.fillStyle = '#ff70a6';
        ctx.beginPath();
        ctx.arc(0, -18 * s, 5 * s, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const bg = ctx.createLinearGradient(0, -18 * s, 0, 2 * s);
        bg.addColorStop(0, '#ffffff');
        bg.addColorStop(0.5, pal.weapon === 'crystal' ? '#80ffdb' : '#b8d8ff');
        bg.addColorStop(1, '#5c7fa3');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, -20 * s);
        ctx.lineTo(3.5 * s, 0);
        ctx.lineTo(-3.5 * s, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-5 * s, 0, 10 * s, 2.5 * s);
        ctx.fillStyle = '#5c3317';
        ctx.fillRect(-1.8 * s, 2.5 * s, 3.6 * s, 5 * s);
      }
      ctx.restore();
    }

    // Back hair volume (chibi big head!)
    ctx.fillStyle = pal.hairDark;
    ctx.beginPath();
    ctx.arc(cx, headY - 1 * s, headR + 2.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Elf ears (iconic Luna Online detail!)
    if (pal.ears === 'elf') {
      ctx.fillStyle = pal.skin;
      ctx.strokeStyle = 'rgba(120, 75, 55, 0.5)';
      ctx.lineWidth = 1.2 * s;
      // Left ear
      ctx.beginPath();
      ctx.moveTo(cx - 14 * s, headY);
      ctx.lineTo(cx - 23 * s, headY - 3 * s);
      ctx.lineTo(cx - 14 * s, headY + 5 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Right ear
      ctx.beginPath();
      ctx.moveTo(cx + 14 * s, headY);
      ctx.lineTo(cx + 23 * s, headY - 3 * s);
      ctx.lineTo(cx + 14 * s, headY + 5 * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Demon horns for Boss
    if (pal.horns) {
      ctx.fillStyle = '#ff0054';
      ctx.beginPath();
      ctx.moveTo(cx - 12 * s, headY - 11 * s);
      ctx.lineTo(cx - 21 * s, headY - 22 * s);
      ctx.lineTo(cx - 6 * s, headY - 14 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 12 * s, headY - 11 * s);
      ctx.lineTo(cx + 21 * s, headY - 22 * s);
      ctx.lineTo(cx + 6 * s, headY - 14 * s);
      ctx.closePath();
      ctx.fill();
    }

    // Face (smooth cel-shaded chibi head)
    const faceGrad = ctx.createRadialGradient(cx - 4 * s, headY - 4 * s, 2 * s, cx, headY, headR);
    faceGrad.addColorStop(0, '#fff2e6');
    faceGrad.addColorStop(0.75, pal.skin);
    faceGrad.addColorStop(1, '#e8bfa1');
    ctx.fillStyle = dir === 'up' ? pal.hair : faceGrad;
    ctx.beginPath();
    ctx.arc(cx, headY + 1 * s, headR - 1 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 35, 25, 0.55)';
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();

    // Big expressive Anime Eyes + Soft Blush (when facing down/left/right)
    if (dir !== 'up') {
      const lookX = dir === 'left' ? -3.5 * s : dir === 'right' ? 3.5 * s : 0;
      const eyeY = headY + 3.2 * s;
      const drawEye = (ex) => {
        // White sclera
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 3.8 * s, 4.6 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // Gradient colored iris
        const eg = ctx.createLinearGradient(ex, eyeY - 3 * s, ex, eyeY + 4 * s);
        eg.addColorStop(0, '#111827');
        eg.addColorStop(0.55, pal.eyes);
        eg.addColorStop(1, '#a5f3fc');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY + 0.5 * s, 3.0 * s, 3.8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // Dual anime shine highlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1.1 * s, eyeY - 1.3 * s, 1.3 * s, 0, Math.PI * 2);
        ctx.arc(ex + 1.1 * s, eyeY + 1.4 * s, 0.7 * s, 0, Math.PI * 2);
        ctx.fill();
        // Top eyelash curve (extra expressive wing lashes for female)
        ctx.strokeStyle = '#1f2937';
        ctx.lineWidth = (isFemale ? 2.0 : 1.5) * s;
        ctx.beginPath();
        ctx.arc(ex, eyeY, 4 * s, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
        if (isFemale) {
          ctx.beginPath();
          ctx.moveTo(ex + (ex < cx ? -3.8 * s : 3.8 * s), eyeY - 1.5 * s);
          ctx.lineTo(ex + (ex < cx ? -5.4 * s : 5.4 * s), eyeY - 3.0 * s);
          ctx.stroke();
        }
      };

      if (dir === 'down') {
        drawEye(cx - 6.2 * s);
        drawEye(cx + 6.2 * s);
      } else {
        drawEye(cx + lookX * 1.6);
      }

      // Rosy anime cheeks
      ctx.fillStyle = 'rgba(255, 115, 145, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx - 9.5 * s + lookX * 0.5, eyeY + 4.5 * s, 3.2 * s, 1.8 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 9.5 * s + lookX * 0.5, eyeY + 4.5 * s, 3.2 * s, 1.8 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute smile (or elder beard)
      if (pal.beard) {
        ctx.fillStyle = '#eef2f7';
        ctx.beginPath();
        ctx.moveTo(cx - 8 * s, eyeY + 5 * s);
        ctx.quadraticCurveTo(cx, eyeY + 16 * s, cx + 8 * s, eyeY + 5 * s);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = '#995848';
        ctx.lineWidth = 1.3 * s;
        ctx.beginPath();
        ctx.arc(cx + lookX, eyeY + 5.5 * s, 2.2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }

    // Fluffy Anime Hair Bangs & Halo Shine
    const hairGrad = ctx.createLinearGradient(cx, headY - 18 * s, cx, headY + 4 * s);
    hairGrad.addColorStop(0, pal.hairShine);
    hairGrad.addColorStop(0.45, pal.hair);
    hairGrad.addColorStop(1, pal.hairDark);
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(cx, headY - 2 * s, headR + 1.8 * s, Math.PI * 0.96, Math.PI * 2.04);
    // Spiky chibi bangs
    ctx.lineTo(cx + 14 * s, headY + 1 * s);
    ctx.lineTo(cx + 8 * s, headY - 4 * s);
    ctx.lineTo(cx + 4 * s, headY + 1 * s);
    ctx.lineTo(cx, headY - 5 * s);
    ctx.lineTo(cx - 5 * s, headY + 1 * s);
    ctx.lineTo(cx - 10 * s, headY - 4 * s);
    ctx.lineTo(cx - 15 * s, headY + 1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 25, 45, 0.55)';
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();

    // Glossy anime hair highlight arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.arc(cx, headY - 3 * s, 10.5 * s, Math.PI * 1.2, Math.PI * 1.75);
    ctx.stroke();

    ctx.restore();
  }

  // Generate crisp circular Hero Avatar Portrait for the Luna-style HUD
  function getAvatarDataURL(heroClass = 'knight', gender = 'male') {
    const c = createCanvas(84, 84);
    const ctx = c.getContext('2d');
    const bg = ctx.createRadialGradient(42, 36, 8, 42, 42, 42);
    bg.addColorStop(0, gender === 'female' ? '#ff99c8' : '#5ec2ff');
    bg.addColorStop(1, gender === 'female' ? '#5e2369' : '#1b3b7a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 84, 84);
    const cKey = getCharKey('hero', heroClass, gender);
    const loadedImg = charImages[cKey];
    if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
      // Zoom neatly onto the cute Luna Online anime face!
      ctx.drawImage(loadedImg, -22, -4, 128, 128);
    } else {
      drawCharacter(ctx, -4, 4, 92, 'hero', 'down', 0, heroClass, gender);
    }
    return c.toDataURL();
  }

  // ---------- HD CEL-SHADED FANTASY ENEMY ILLUSTRATIONS ----------
  function getEnemySprite(id) {
    if (enemyCache[id]) return enemyCache[id];
    const isBoss = id === 'malakor' || id === 'crystal_guardian';
    const W = isBoss ? 190 : 150;
    const H = isBoss ? 190 : 150;
    const c = createCanvas(W, H);
    const ctx = c.getContext('2d');
    if (monsterImages[id] && monsterImages[id].complete && monsterImages[id].naturalWidth > 0) {
      ctx.drawImage(monsterImages[id], 0, 0, W, H);
      enemyCache[id] = c;
      return c;
    }
    const cx = W / 2;
    const cy = H * 0.56;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const outline = (w = 3) => {
      ctx.strokeStyle = '#14182e';
      ctx.lineWidth = w;
      ctx.stroke();
    };

    switch (id) {
      case 'slime': {
        // Glossy cute Luna-style gelatinous slime!
        const g = ctx.createRadialGradient(cx - 18, cy - 18, 8, cx, cy, 56);
        g.addColorStop(0, '#c2fff5');
        g.addColorStop(0.45, '#38d9c0');
        g.addColorStop(1, '#0d7a8a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - 50, cy + 28);
        ctx.bezierCurveTo(cx - 56, cy - 34, cx + 56, cy - 34, cx + 50, cy + 28);
        ctx.quadraticCurveTo(cx, cy + 44, cx - 50, cy + 28);
        ctx.closePath();
        ctx.fill(); outline(3.5);
        // Gloss bubble
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(cx - 18, cy - 14, 14, 7, -0.45, 0, Math.PI * 2);
        ctx.fill();
        // Cute anime eyes
        [-16, 16].forEach((ox) => {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.ellipse(cx + ox, cy + 6, 6, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(cx + ox - 2, cy + 3, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
        // Blush & smile
        ctx.fillStyle = 'rgba(255,110,145,0.45)';
        ctx.beginPath();
        ctx.ellipse(cx - 28, cy + 14, 7, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 28, cy + 14, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy + 12, 6, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        break;
      }
      case 'goblin': {
        // Pointy ears
        ctx.fillStyle = '#52b788';
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy - 22); ctx.lineTo(cx - 56, cy - 34); ctx.lineTo(cx - 24, cy - 6); ctx.closePath();
        ctx.moveTo(cx + 24, cy - 22); ctx.lineTo(cx + 56, cy - 34); ctx.lineTo(cx + 24, cy - 6); ctx.closePath();
        ctx.fill(); outline(3);
        // Body armor
        ctx.fillStyle = '#8c5327';
        roundRect(ctx, cx - 26, cy + 4, 52, 42, 12);
        ctx.fill(); outline(3);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(cx - 26, cy + 26, 52, 7);
        // Dagger
        ctx.fillStyle = '#dbe4ee';
        ctx.beginPath();
        ctx.moveTo(cx + 34, cy - 16); ctx.lineTo(cx + 50, cy + 18); ctx.lineTo(cx + 30, cy + 22); ctx.closePath();
        ctx.fill(); outline(2.5);
        // Head
        const hg = ctx.createRadialGradient(cx - 8, cy - 26, 6, cx, cy - 18, 32);
        hg.addColorStop(0, '#95d5b2'); hg.addColorStop(1, '#2d6a4f');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(cx, cy - 18, 28, 0, Math.PI * 2);
        ctx.fill(); outline(3);
        // Fierce red eyes
        [-11, 11].forEach((ox) => {
          ctx.fillStyle = '#ffbe0b';
          ctx.beginPath(); ctx.ellipse(cx + ox, cy - 18, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#d00000';
          ctx.beginPath(); ctx.arc(cx + ox, cy - 18, 2.5, 0, Math.PI * 2); ctx.fill();
        });
        // Grin
        ctx.fillStyle = '#fff';
        roundRect(ctx, cx - 12, cy - 6, 24, 7, 3); ctx.fill(); outline(2);
        break;
      }
      case 'wolf': {
        // Dire Wolf
        ctx.fillStyle = '#5c6b73';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 14, 42, 26, 0, 0, Math.PI * 2);
        ctx.fill(); outline(3);
        // Fluffy silver mane
        ctx.fillStyle = '#c2dfe3';
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 8, 28, 0, Math.PI * 2);
        ctx.fill(); outline(3);
        // Ears
        ctx.fillStyle = '#4a5759';
        ctx.beginPath();
        ctx.moveTo(cx - 32, cy - 22); ctx.lineTo(cx - 38, cy - 52); ctx.lineTo(cx - 16, cy - 32); ctx.closePath();
        ctx.moveTo(cx + 2, cy - 26); ctx.lineTo(cx + 12, cy - 52); ctx.lineTo(cx + 18, cy - 22); ctx.closePath();
        ctx.fill(); outline(3);
        // Head
        const wg = ctx.createRadialGradient(cx - 16, cy - 20, 6, cx - 12, cy - 14, 28);
        wg.addColorStop(0, '#adb5bd'); wg.addColorStop(1, '#495057');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 14, 24, 0, Math.PI * 2);
        ctx.fill(); outline(3);
        // Glowing eyes
        ctx.fillStyle = '#ff4d6d';
        ctx.beginPath(); ctx.arc(cx - 21, cy - 16, 4.5, 0, Math.PI * 2); ctx.arc(cx - 3, cy - 16, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(cx - 22, cy - 17, 1.6, 0, Math.PI * 2); ctx.arc(cx - 4, cy - 17, 1.6, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'mushroom': {
        // Enchanted glowing fantasy mushroom
        ctx.fillStyle = '#f3e1c0';
        roundRect(ctx, cx - 22, cy, 44, 40, 14);
        ctx.fill(); outline(3);
        const capG = ctx.createRadialGradient(cx - 14, cy - 24, 8, cx, cy - 10, 54);
        capG.addColorStop(0, '#e0aaff'); capG.addColorStop(0.55, '#9d4edd'); capG.addColorStop(1, '#480ca8');
        ctx.fillStyle = capG;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 8, 52, 34, 0, Math.PI, 0);
        ctx.quadraticCurveTo(cx, cy + 10, cx - 52, cy - 8);
        ctx.closePath();
        ctx.fill(); outline(3.5);
        // Glowing spots
        ctx.fillStyle = '#fff0f6';
        [[-24, -18, 8], [6, -26, 9], [28, -14, 7]].forEach(([ox, oy, r]) => {
          ctx.beginPath(); ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); ctx.fill();
        });
        // Cute eyes
        [-10, 10].forEach((ox) => {
          ctx.fillStyle = '#1b1b2f';
          ctx.beginPath(); ctx.arc(cx + ox, cy + 18, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(cx + ox - 1.5, cy + 16.5, 1.6, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'bat': {
        // Winged violet cave bat
        ctx.fillStyle = '#5a189a';
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy - 6);
        ctx.quadraticCurveTo(cx - 64, cy - 42, cx - 60, cy + 10);
        ctx.quadraticCurveTo(cx - 38, cy + 2, cx - 18, cy + 14);
        ctx.closePath();
        ctx.moveTo(cx + 14, cy - 6);
        ctx.quadraticCurveTo(cx + 64, cy - 42, cx + 60, cy + 10);
        ctx.quadraticCurveTo(cx + 38, cy + 2, cx + 18, cy + 14);
        ctx.closePath();
        ctx.fill(); outline(3);
        const bg = ctx.createRadialGradient(cx - 6, cy - 8, 4, cx, cy, 26);
        bg.addColorStop(0, '#9d4edd'); bg.addColorStop(1, '#240046');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill(); outline(3);
        ctx.fillStyle = '#ff0054';
        ctx.beginPath(); ctx.arc(cx - 8, cy - 2, 4.5, 0, Math.PI * 2); ctx.arc(cx + 8, cy - 2, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(cx - 6, cy + 7); ctx.lineTo(cx - 3, cy + 14); ctx.lineTo(cx, cy + 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx, cy + 7); ctx.lineTo(cx + 3, cy + 14); ctx.lineTo(cx + 6, cy + 7); ctx.fill();
        break;
      }
      case 'skeleton': {
        // Armored Skeleton Knight
        ctx.fillStyle = '#495057';
        roundRect(ctx, cx - 26, cy + 2, 52, 44, 10); ctx.fill(); outline(3);
        // Glowing cyan sword
        ctx.fillStyle = '#80ffdb';
        ctx.beginPath();
        ctx.moveTo(cx - 42, cy - 44); ctx.lineTo(cx - 34, cy + 16); ctx.lineTo(cx - 48, cy + 16); ctx.closePath();
        ctx.fill(); outline(2.5);
        // Skull
        const sg = ctx.createRadialGradient(cx - 8, cy - 24, 5, cx, cy - 18, 28);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#adb5bd');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(cx, cy - 20, 26, 0, Math.PI * 2); ctx.fill(); outline(3);
        // Eye sockets with cyan flame
        [-10, 10].forEach((ox) => {
          ctx.fillStyle = '#111';
          ctx.beginPath(); ctx.arc(cx + ox, cy - 20, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#4cc9f0';
          ctx.beginPath(); ctx.arc(cx + ox, cy - 20, 3, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'golem': {
        // Rune Stone Golem
        const gg = ctx.createLinearGradient(cx - 45, cy - 45, cx + 45, cy + 45);
        gg.addColorStop(0, '#adb5bd'); gg.addColorStop(0.5, '#6c757d'); gg.addColorStop(1, '#343a40');
        ctx.fillStyle = gg;
        roundRect(ctx, cx - 44, cy - 32, 88, 72, 18); ctx.fill(); outline(3.5);
        // Huge fists
        roundRect(ctx, cx - 64, cy - 8, 24, 42, 10); ctx.fill(); outline(3);
        roundRect(ctx, cx + 40, cy - 8, 24, 42, 10); ctx.fill(); outline(3);
        // Glowing core rune
        ctx.fillStyle = '#4cc9f0';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + 14, cy + 10); ctx.lineTo(cx, cy + 26); ctx.lineTo(cx - 14, cy + 10); ctx.closePath();
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#80ffdb';
        ctx.fillRect(cx - 18, cy - 20, 12, 6);
        ctx.fillRect(cx + 6, cy - 20, 12, 6);
        break;
      }
      case 'crystal_guardian': {
        // Radiant Winged Crystal Guardian Mini-Boss!
        const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, 86);
        aura.addColorStop(0, 'rgba(128, 255, 219, 0.5)');
        aura.addColorStop(1, 'rgba(76, 201, 240, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(cx, cy, 86, 0, Math.PI * 2); ctx.fill();
        // Crystal Wings
        ctx.fillStyle = 'rgba(128, 255, 219, 0.85)';
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy - 10); ctx.lineTo(cx - 82, cy - 54); ctx.lineTo(cx - 66, cy + 12); ctx.closePath();
        ctx.moveTo(cx + 24, cy - 10); ctx.lineTo(cx + 82, cy - 54); ctx.lineTo(cx + 66, cy + 12); ctx.closePath();
        ctx.fill(); outline(3);
        // Floating Diamond Core Body
        const cg = ctx.createLinearGradient(cx - 34, cy - 64, cx + 34, cy + 56);
        cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.4, '#4cc9f0'); cg.addColorStop(1, '#3a0ca3');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 66); ctx.lineTo(cx + 42, cy - 6); ctx.lineTo(cx, cy + 58); ctx.lineTo(cx - 42, cy - 6); ctx.closePath();
        ctx.fill(); outline(3.5);
        // Golden Halo Eye
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(cx, cy - 10, 16, 0, Math.PI * 2); ctx.fill(); outline(2.5);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(cx, cy - 10, 7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'shadow_knight': {
        // Dark Purple Armored Knight
        ctx.fillStyle = '#3c096c';
        ctx.beginPath();
        ctx.moveTo(cx - 38, cy - 12); ctx.lineTo(cx - 48, cy + 48); ctx.lineTo(cx + 48, cy + 48); ctx.lineTo(cx + 38, cy - 12); ctx.closePath();
        ctx.fill(); outline(3);
        ctx.fillStyle = '#240046';
        roundRect(ctx, cx - 26, cy - 2, 52, 46, 12); ctx.fill(); outline(3);
        // Horned Helm
        ctx.fillStyle = '#5a189a';
        ctx.beginPath(); ctx.arc(cx, cy - 22, 24, 0, Math.PI * 2); ctx.fill(); outline(3);
        ctx.fillStyle = '#ff0054';
        ctx.fillRect(cx - 14, cy - 24, 10, 5);
        ctx.fillRect(cx + 4, cy - 24, 10, 5);
        break;
      }
      case 'dark_mage': {
        // Pointed Witch/Mage Hat & Floating Orb
        ctx.fillStyle = '#240046';
        ctx.beginPath();
        ctx.moveTo(cx - 32, cy + 48); ctx.lineTo(cx - 22, cy - 6); ctx.lineTo(cx + 22, cy - 6); ctx.lineTo(cx + 32, cy + 48); ctx.closePath();
        ctx.fill(); outline(3);
        // Hat
        ctx.fillStyle = '#5a189a';
        ctx.beginPath();
        ctx.moveTo(cx - 46, cy - 14); ctx.lineTo(cx, cy - 66); ctx.lineTo(cx + 46, cy - 14); ctx.closePath();
        ctx.fill(); outline(3);
        ctx.fillStyle = '#ffbe0b';
        ctx.beginPath(); ctx.arc(cx - 10, cy - 4, 4, 0, Math.PI * 2); ctx.arc(cx + 10, cy - 4, 4, 0, Math.PI * 2); ctx.fill();
        // Glowing Magic Orb
        const og = ctx.createRadialGradient(cx + 42, cy - 2, 3, cx + 42, cy - 2, 16);
        og.addColorStop(0, '#fff'); og.addColorStop(0.5, '#ff006e'); og.addColorStop(1, 'rgba(255,0,110,0)');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.arc(cx + 42, cy - 2, 16, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'malakor': {
        // Epic Demon Lord Malakor with fiery aura & wings!
        const aura = ctx.createRadialGradient(cx, cy, 18, cx, cy, 90);
        aura.addColorStop(0, 'rgba(255, 0, 84, 0.5)');
        aura.addColorStop(1, 'rgba(255, 0, 84, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(cx, cy, 90, 0, Math.PI * 2); ctx.fill();
        // Demon Wings
        ctx.fillStyle = '#590d22';
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy - 12); ctx.lineTo(cx - 88, cy - 64); ctx.lineTo(cx - 72, cy + 20); ctx.lineTo(cx - 26, cy + 16); ctx.closePath();
        ctx.moveTo(cx + 20, cy - 12); ctx.lineTo(cx + 88, cy - 64); ctx.lineTo(cx + 72, cy + 20); ctx.lineTo(cx + 26, cy + 16); ctx.closePath();
        ctx.fill(); outline(3.5);
        // Armor Torso
        const mg = ctx.createLinearGradient(cx, cy - 30, cx, cy + 64);
        mg.addColorStop(0, '#3c096c'); mg.addColorStop(1, '#10002b');
        ctx.fillStyle = mg;
        roundRect(ctx, cx - 36, cy - 10, 72, 68, 16); ctx.fill(); outline(3.5);
        // Fiery Chest Core
        ctx.fillStyle = '#ff6d00';
        ctx.beginPath(); ctx.arc(cx, cy + 18, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(cx, cy + 18, 7, 0, Math.PI * 2); ctx.fill();
        // Demon Head & Huge Horns
        ctx.fillStyle = '#ff0054';
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy - 34); ctx.lineTo(cx - 56, cy - 78); ctx.lineTo(cx - 8, cy - 46); ctx.closePath();
        ctx.moveTo(cx + 20, cy - 34); ctx.lineTo(cx + 56, cy - 78); ctx.lineTo(cx + 8, cy - 46); ctx.closePath();
        ctx.fill(); outline(3);
        ctx.fillStyle = '#240046';
        ctx.beginPath(); ctx.arc(cx, cy - 28, 28, 0, Math.PI * 2); ctx.fill(); outline(3.5);
        // Blazing Golden Eyes
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.ellipse(cx - 11, cy - 28, 6.5, 4.5, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 11, cy - 28, 6.5, 4.5, -0.25, 0, Math.PI * 2); ctx.fill();
        break;
      }
      default: {
        ctx.fillStyle = '#4cc9f0';
        ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill(); outline(3);
      }
    }

    enemyCache[id] = c;
    return c;
  }

  return {
    makeTile,
    drawCharacter,
    getEnemySprite,
    getAvatarDataURL,
    getCharImagePath,
    getMonsterImagePath,
    getPetImagePath,
    onReady,
    HERO_STYLES
  };
})();
