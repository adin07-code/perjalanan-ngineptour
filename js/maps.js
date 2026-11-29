/* =========================================================
   PERJALANAN NGINEPTOUR — Interconnected World Maps
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Maps = (function () {
  const SOLID_TILES = new Set([
    '~', 'T', 'R', 'B', 'H', 'D', 'S', 'F', '#', '*', 'W', 'L', 't', '+'
  ]);

  const TILE_MAP = {
    '.': 'grass',
    ',': 'tallgrass',
    'f': 'flower',
    'p': 'path',
    '~': 'water',
    '=': 'bridge',
    'T': 'tree',
    'R': 'roof_red',
    'B': 'roof_blue',
    'H': 'house_wall',
    'D': 'door',
    'S': 'sign',
    'F': 'fountain',
    '_': 'cave_floor',
    '#': 'cave_wall',
    '*': 'crystal',
    'c': 'castle_floor',
    'r': 'carpet',
    'W': 'castle_wall',
    'L': 'lava',
    't': 'torch',
    'P': 'portal',
    '>': 'stairs',
    '+': 'shrine'
  };

  const MAPS = {
    desa_eldoria: {
      id: 'desa_eldoria',
      name: 'Desa Eldoria',
      subtitle: 'Desa Damai di Lembah Cahaya',
      bgm: 'village',
      battleBg: 'forest',
      encounterRate: 0,
      encounters: [],
      // 20 x 15
      layout: [
        'TTTTTTTTTppTTTTTTTTT',
        'T..f....pppp....f..T',
        'T..RRR..Spp...BBB..T',
        'T..HDH..pppp..HDH..T',
        'T..ppp..pppp..ppp..T',
        'T..pppppppppppppp..T',
        'T..p....pppp....p..T',
        'T..p.f..pFFp..f.p..T',
        'T..p....pppp....p..T',
        'T..pppppppppppppp..T',
        'T.f.....pppp.....f.T',
        'T..~~~..pppp..~~~..T',
        'T..~~~..pppp..~~~..T',
        'T..f....pppp....f..T',
        'TTTTTTTTTTTTTTTTTTTT'
      ],
      portals: [
        { x: 9, y: 0, toMap: 'hutan_zamrud', toX: 9, toY: 13, dir: 'up' },
        { x: 10, y: 0, toMap: 'hutan_zamrud', toX: 10, toY: 13, dir: 'up' }
      ],
      signs: [
        { x: 8, y: 2, text: 'Papan Petunjuk: Utara -> Hutan Zamrud. Waspada monster liar di semak tinggi!' },
        { x: 9, y: 7, text: 'Air Mancur Cahaya Eldoria. Airnya berkilau jernih dan menenangkan hati.' },
        { x: 10, y: 7, text: 'Air Mancur Cahaya Eldoria. Konon membawa keberuntungan bagi para petualang.' }
      ],
      chests: [
        {
          id: 'village_chest_1',
          x: 1,
          y: 12,
          reward: { gold: 45, items: [{ id: 'potion', qty: 2 }] },
          message: 'Menemukan 45 G dan 2x Ramuan HP di peti tersembunyi!'
        }
      ],
      npcs: [
        {
          id: 'elder_aldric',
          name: 'Tetua Aldric',
          style: 'elder',
          x: 9,
          y: 6,
          dir: 'down',
          type: 'elder'
        },
        {
          id: 'merchant_bram',
          name: 'Alice (Ramuan)',
          style: 'merchant',
          x: 4,
          y: 4,
          dir: 'down',
          type: 'shop'
        },
        {
          id: 'blacksmith_grunt',
          name: 'Pandai Besi Grunt',
          style: 'blacksmith',
          x: 6,
          y: 4,
          dir: 'down',
          type: 'shop'
        },
        {
          id: 'innkeeper_lyra',
          name: 'Bubble (Penginapan)',
          style: 'innkeeper',
          x: 15,
          y: 4,
          dir: 'down',
          type: 'inn'
        },
        {
          id: 'guard_garon',
          name: 'Penjaga Leon',
          style: 'guard',
          x: 12,
          y: 2,
          dir: 'left',
          type: 'talk',
          dialog: [
            'Hati-hati di luar sana, {name}! Hutan Zamrud sekarang dipenuhi Slime Biru, Torto, Wooly, dan Jamur Mushy!',
            'Jangan lupa pilih Pet & Tungganganmu di menu PET & MOUNT agar petualanganmu makin cepat dan seru!'
          ]
        }
      ]
    },

    hutan_zamrud: {
      id: 'hutan_zamrud',
      name: 'Hutan Zamrud',
      subtitle: 'Hutan Liar Penuh Monster',
      bgm: 'forest',
      battleBg: 'forest',
      encounterRate: 0.16,
      encounterTiles: [','],
      encounters: ['slime', 'goblin', 'wolf', 'mushroom'],
      // 22 x 15
      layout: [
        'TTTTTTTTTTPPTTTTTTTTTT',
        'T,,,...T..pp..T..,,,.T',
        'T,,..f.T.pppp.T.f,,,.T',
        'T..,,,...p,,p...,,,..T',
        'T..,,,,,pp,,pp~..,,,.T',
        'T.TT..pppppp..~...TT.T',
        'T..,,,p..,,,..=ppppp>T',
        'T..,,,p..,,,..=ppppp>T',
        'T..,,,p..f....~..,,,.T',
        'T...,,pppppp..~..,,,.T',
        'T.f.,,,,pp,,..~..,,,.T',
        'T..,,,,,pp,,..~..,,,.T',
        'T...,,,Spp....~...f..T',
        'T..f....pppp..~..,,,.T',
        'TTTTTTTTTppTTTTTTTTTTT'
      ],
      portals: [
        { x: 9, y: 14, toMap: 'desa_eldoria', toX: 9, toY: 1, dir: 'down' },
        { x: 10, y: 14, toMap: 'desa_eldoria', toX: 10, toY: 1, dir: 'down' },
        { x: 20, y: 6, toMap: 'gua_kristal', toX: 1, toY: 7, dir: 'right' },
        { x: 20, y: 7, toMap: 'gua_kristal', toX: 1, toY: 7, dir: 'right' },
        { x: 10, y: 0, toMap: 'kastil_kegelapan', toX: 9, toY: 13, dir: 'up', requiresItem: 'crystal_of_light' },
        { x: 11, y: 0, toMap: 'kastil_kegelapan', toX: 10, toY: 13, dir: 'up', requiresItem: 'crystal_of_light' }
      ],
      signs: [
        {
          x: 7,
          y: 12,
          text: 'Utara: Gerbang Kastil Kegelapan (Tersegel). Timur seberang jembatan: Gua Kristal.'
        }
      ],
      chests: [
        {
          id: 'forest_chest_1',
          x: 2,
          y: 2,
          reward: { gold: 70, items: [{ id: 'fire_bomb', qty: 2 }] },
          message: 'Menemukan 70 G dan 2x Bom Api!'
        },
        {
          id: 'forest_chest_2',
          x: 18,
          y: 12,
          reward: { items: [{ id: 'hi_potion', qty: 2 }, { id: 'ether', qty: 1 }] },
          message: 'Menemukan 2x Ramuan Super dan 1x Eter MP!'
        }
      ],
      npcs: []
    },

    gua_kristal: {
      id: 'gua_kristal',
      name: 'Gua Kristal',
      subtitle: 'Gua Purba Penyimpan Cahaya',
      bgm: 'dungeon',
      battleBg: 'cave',
      encounterRate: 0.13,
      encounterTiles: ['_'],
      encounters: ['bat', 'skeleton', 'golem'],
      // 20 x 15
      layout: [
        '####################',
        '#__*___####___*____#',
        '#______#__#________#',
        '#__##______##__**__#',
        '#__##__**__##______#',
        '#______##______##__#',
        '###____##______##__#',
        '>______________##__#',
        '###____##__________#',
        '#______####____##__#',
        '#__*___#__*____##__#',
        '#____+_#_______*___#',
        '#______#___________#',
        '#______###_____*___#',
        '####################'
      ],
      portals: [
        { x: 0, y: 7, toMap: 'hutan_zamrud', toX: 19, toY: 7, dir: 'left' }
      ],
      signs: [],
      shrines: [
        { x: 5, y: 11, text: 'Cahaya Kristal Suci memulihkan seluruh HP dan MP milikmu!' }
      ],
      chests: [
        {
          id: 'cave_chest_1',
          x: 4,
          y: 1,
          reward: { items: [{ id: 'crystal_sword', qty: 1 }] },
          message: 'Menemukan senjata langka: Pedang Kristal (ATK +26)! Jangan lupa pakai di menu Tas!'
        },
        {
          id: 'cave_chest_2',
          x: 14,
          y: 12,
          reward: { items: [{ id: 'silver_plate', qty: 1 }] },
          message: 'Menemukan zirah langka: Zirah Perak (DEF +20)! Jangan lupa pakai di menu Tas!'
        }
      ],
      npcs: [
        {
          id: 'boss_crystal_guardian',
          name: 'Penjaga Kristal',
          style: 'boss',
          x: 16,
          y: 2,
          dir: 'down',
          type: 'boss',
          enemyId: 'crystal_guardian',
          flagRequiredAbsent: 'crystalGuardianDefeated',
          preDialog: [
            'Gema suara purba menggema di dalam gua...',
            'PENJAGA KRISTAL: "Hanya pahlawan sejati yang layak membawa Kristal Cahaya. Buktikan kekuatanmu!"'
          ]
        }
      ]
    },

    kastil_kegelapan: {
      id: 'kastil_kegelapan',
      name: 'Kastil Kegelapan',
      subtitle: 'Takhta Raja Iblis Malakor',
      bgm: 'dungeon',
      battleBg: 'castle',
      encounterRate: 0.12,
      encounterTiles: ['c'],
      encounters: ['shadow_knight', 'dark_mage', 'golem'],
      // 20 x 15
      layout: [
        'WWWWWWWWWWWWWWWWWWWW',
        'WtcccWccrrccWccc+tWW',
        'WccccWccrrccWcccccWW',
        'WcccccccrrccccccccWW',
        'WccWWWccrrccWWWcccWW',
        'WccWLLccrrccLLWcccWW',
        'WccWLLccrrccLLWcccWW',
        'WcccccccrrccccccccWW',
        'WccWWWccrrccWWWcccWW',
        'WccWLLccrrccLLWcccWW',
        'WtcccccrrcccccccctWW',
        'WcccccccrrccccccccWW',
        'WccLLcccrrcccLLcccWW',
        'WcccccccrrccccccccWW',
        'WWWWWWWWWPPWWWWWWWWW'
      ],
      portals: [
        { x: 9, y: 14, toMap: 'hutan_zamrud', toX: 10, toY: 1, dir: 'down' },
        { x: 10, y: 14, toMap: 'hutan_zamrud', toX: 11, toY: 1, dir: 'down' }
      ],
      signs: [],
      shrines: [
        { x: 16, y: 1, text: 'Altar Aether Kuno menyelimutimu dengan cahaya! HP & MP pulih sepenuhnya!' }
      ],
      chests: [
        {
          id: 'castle_chest_1',
          x: 1,
          y: 7,
          reward: { items: [{ id: 'aether_blade', qty: 1 }] },
          message: 'Menemukan senjata legendaris: Pedang Aether (ATK +38)!'
        },
        {
          id: 'castle_chest_2',
          x: 17,
          y: 7,
          reward: { items: [{ id: 'aether_armor', qty: 1 }] },
          message: 'Menemukan zirah legendaris: Zirah Aether (DEF +30)!'
        },
        {
          id: 'castle_chest_3',
          x: 2,
          y: 2,
          reward: { items: [{ id: 'elixir', qty: 2 }] },
          message: 'Menemukan 2x Eliksir Aether!'
        }
      ],
      npcs: [
        {
          id: 'boss_malakor',
          name: 'Raja Iblis Malakor',
          style: 'boss',
          x: 9,
          y: 2,
          dir: 'down',
          type: 'boss',
          enemyId: 'malakor',
          flagRequiredAbsent: 'malakorDefeated',
          preDialog: [
            'MALAKOR: "Berani sekali manusia kecil menginjakkan kaki di takhtaku dengan membawa Kristal Cahaya!"',
            'MALAKOR: "NginepTour akan tenggelam dalam kegelapan abadi. Bersiaplah menghadapi kehancuranmu!"'
          ]
        }
      ]
    }
  };

  function getMap(id) {
    return MAPS[id];
  }

  function isSolid(tileChar) {
    return SOLID_TILES.has(tileChar);
  }

  function getTileName(tileChar) {
    return TILE_MAP[tileChar] || 'grass';
  }

  return { getMap, isSolid, getTileName };
})();
