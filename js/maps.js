/* =========================================================
   PERJALANAN NGINEPTOUR — Interconnected World Maps
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Maps = (function () {
  const SOLID_TILES = new Set([
    '~', 'T', 'R', 'B', 'O', 'H', 'D', 'S', 'F', '#', '*', 'W', 'L', 't', '+', 'b', 'M', 'y', 'n', 'G'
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
    'O': 'potion_shop',
    'H': 'house_wall',
    'D': 'door',
    'S': 'sign',
    'F': 'fountain',
    'b': 'boat',
    'M': 'windmill',
    'y': 'hay',
    'n': 'fence',
    'G': 'giant_mushroom',
    'm': 'rail',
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
      name: 'Alker Harbor Town',
      subtitle: 'Kota Pelabuhan Damai — Safe Zone',
      bgm: 'village',
      battleBg: 'forest',
      encounterRate: 0,
      encounters: [],
      // 20 x 15 — Alker Harbor with Central Fountain, Shops, Guild Hall, Docks & Sailboats
      layout: [
        'TTTTTTTTTPPTTTTTTTTT',
        'T..f....pppp....f..T',
        'T..RRR..Spp...BBB..T',
        'T..HDH..pppp..HDH..T',
        'T..ppp..pppp..ppp..T',
        'T..pppppppppppppp..T',
        'T..p....pppp....p..T',
        'T.Op.f..pFFp..f.p..T',
        'T..p....pppp....p..T',
        'T..pppppppppppppp..T',
        'T.f.....pppp.....f.T',
        'T.~~~=~~pppp~~=~~~.T',
        'T.~b~=~~pppp~~=~b~.T',
        'T.~~~~~~pppp~~~~~~.T',
        'TTTTTTTTTTTTTTTTTTTT'
      ],
      portals: [
        { x: 9, y: 0, toMap: 'hutan_zamrud', toX: 9, toY: 13, dir: 'up' },
        { x: 10, y: 0, toMap: 'hutan_zamrud', toX: 10, toY: 13, dir: 'up' }
      ],
      signs: [
        { x: 8, y: 2, text: 'Warp Portal Utara -> Green Hill Valley (Lv. 1–4 Field). Lanjut ke timur menuju Mushroom Forest & Crystal Cave!' },
        { x: 9, y: 7, text: 'Air Mancur Pusat Alker Harbor. Airnya berkilau jernih membawa keberuntungan bagi para petualang.' },
        { x: 10, y: 7, text: 'Alker Harbor Market Square — kunjungi Toko Senjata, Toko Ramuan & Guild Hall!' }
      ],
      chests: [
        {
          id: 'village_chest_1',
          x: 1,
          y: 9,
          reward: { gold: 45, items: [{ id: 'potion', qty: 2 }] },
          message: 'Menemukan 45 G dan 2x Ramuan HP di peti dermaga Alker Harbor!'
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
            'Selamat datang di Alker Harbor, {name}! Di utara ada Green Hill Valley yang dipenuhi Slime Biru & Domba Wooly.',
            'Jangan lupa pilih Pet & Mount di menu PET & MOUNT agar petualanganmu ke Mushroom Forest & Crystal Cave makin cepat!'
          ]
        }
      ]
    },

    hutan_zamrud: {
      id: 'hutan_zamrud',
      name: 'Green Hill Valley',
      subtitle: 'Lembah Kincir Angin — Lv. 1–4 Field',
      bgm: 'forest',
      battleBg: 'forest',
      encounterRate: 0.15,
      encounterTiles: [','],
      encounters: ['slime', 'goblin', 'wolf'],
      // 22 x 15 — Windmill Farm, River Crossing, Slime Spawns & Sheep Meadow
      layout: [
        'TTTTTTTTTTPPTTTTTTTTTT',
        'T..y...T..pp..T..y...T',
        'T..M.y.T.pppp.T..M.f.T',
        'T..nnn...p,,p...,,,..T',
        'T..,,,,,pp,,pp~..,,,.T',
        'T.yy..pppppp..~...f..T',
        'T..,,,p..,,,..=ppppp>T',
        'T..,,,p..,,,..=ppppp>T',
        'T..,,,p..f....~..nnn.T',
        'T...,,pppppp..~.n,,,nT',
        'T.f.,,,,pp,,..~.n,,,nT',
        'T..,,,,,pp,,..~.n,,,nT',
        'T...,,,Spp....~..f...T',
        'T..f....pppp..~..,,,.T',
        'TTTTTTTTTPPTTTTTTTTTTT'
      ],
      portals: [
        { x: 9, y: 14, toMap: 'desa_eldoria', toX: 9, toY: 1, dir: 'down' },
        { x: 10, y: 14, toMap: 'desa_eldoria', toX: 10, toY: 1, dir: 'down' },
        { x: 20, y: 6, toMap: 'hutan_jamur', toX: 1, toY: 6, dir: 'right' },
        { x: 20, y: 7, toMap: 'hutan_jamur', toX: 1, toY: 7, dir: 'right' },
        { x: 10, y: 0, toMap: 'kastil_kegelapan', toX: 9, toY: 13, dir: 'up', requiresItem: 'crystal_of_light' },
        { x: 11, y: 0, toMap: 'kastil_kegelapan', toX: 10, toY: 13, dir: 'up', requiresItem: 'crystal_of_light' }
      ],
      signs: [
        {
          x: 7,
          y: 12,
          text: 'Green Hill Valley — Selatan: Alker Harbor | Timur (Jembatan): Mushroom Forest | Utara: Kastil Kegelapan (Tersegel).'
        }
      ],
      chests: [
        {
          id: 'forest_chest_1',
          x: 1,
          y: 2,
          reward: { gold: 70, items: [{ id: 'fire_bomb', qty: 2 }] },
          message: 'Menemukan 70 G dan 2x Bom Api di dekat Kincir Angin!'
        },
        {
          id: 'forest_chest_2',
          x: 18,
          y: 13,
          reward: { items: [{ id: 'hi_potion', qty: 2 }, { id: 'ether', qty: 1 }] },
          message: 'Menemukan 2x Ramuan Super dan 1x Eter MP di Padang Domba!'
        }
      ],
      npcs: []
    },

    hutan_jamur: {
      id: 'hutan_jamur',
      name: 'Mushroom Forest',
      subtitle: 'Hutan Jamur Raksasa — Lv. 3–6 Field',
      bgm: 'forest',
      battleBg: 'forest',
      encounterRate: 0.16,
      encounterTiles: [','],
      encounters: ['mushroom', 'goblin', 'wolf', 'bat'],
      // 22 x 15 — Giant Spore Grove, Forest Stream, Hidden Pond & Dungeon Entrance Portal
      layout: [
        'TTTTTTTTTTTTTTTTTTTTTT',
        'T..G...,,.~..+..G..,.T',
        'T....f.,,,~..p....,,.T',
        'T..,,,G,,,~..pp..,,,.T',
        'T..,,,,,,,~..p,,,G,,.T',
        'T.pppppp..~..pppppp..T',
        '>ppppppppp=pppppppppp>',
        '>ppppppppp=pppppppppp>',
        'T..,,,p..f~..p..,,,..T',
        'T..G,,p,,,~..p..~~~..T',
        'T..,,,p,,,~..p.f~~~f.T',
        'T..,,,p..G~..p..~~~..T',
        'T...,,p..S~..pppp,,..T',
        'T..f..,,,,~.....,,,,.T',
        'TTTTTTTTTTTTTTTTTTTTTT'
      ],
      portals: [
        { x: 0, y: 6, toMap: 'hutan_zamrud', toX: 19, toY: 6, dir: 'left' },
        { x: 0, y: 7, toMap: 'hutan_zamrud', toX: 19, toY: 7, dir: 'left' },
        { x: 21, y: 6, toMap: 'gua_kristal', toX: 1, toY: 7, dir: 'right' },
        { x: 21, y: 7, toMap: 'gua_kristal', toX: 1, toY: 7, dir: 'right' }
      ],
      signs: [
        {
          x: 9,
          y: 12,
          text: 'Mushroom Forest — Barat: Green Hill Valley | Timur: Portal Dungeon Crystal Cave! Waspada Jamur Pemarah Mushy!'
        }
      ],
      shrines: [
        { x: 13, y: 1, text: 'Altar Spora Suci memulihkan seluruh HP & MP milikmu sebelum memasuki Crystal Cave!' }
      ],
      chests: [
        {
          id: 'mushroom_chest_1',
          x: 19,
          y: 2,
          reward: { gold: 120, items: [{ id: 'hi_potion', qty: 2 }, { id: 'fire_bomb', qty: 1 }] },
          message: 'Menemukan 120 G, 2x Ramuan Super & 1x Bom Api di balik Jamur Raksasa!'
        },
        {
          id: 'mushroom_chest_2',
          x: 1,
          y: 13,
          reward: { items: [{ id: 'ether', qty: 2 }, { id: 'elixir', qty: 1 }] },
          message: 'Menemukan 2x Eter MP & 1x Eliksir Aether di tepi Giant Spore Grove!'
        }
      ],
      npcs: []
    },

    gua_kristal: {
      id: 'gua_kristal',
      name: 'Crystal Cave',
      subtitle: 'Gua Kristal Purba — Dungeon',
      bgm: 'dungeon',
      battleBg: 'cave',
      encounterRate: 0.13,
      encounterTiles: ['_'],
      encounters: ['bat', 'skeleton', 'golem'],
      // 20 x 15 — Crystal Chasm, Mine Shaft Rails, Glow River & Crystal Boss Arena
      layout: [
        '####################',
        '#__*___####__*___+_#',
        '#______#__#____m___#',
        '#__**______##__m_**#',
        '#__##__**__##__m___#',
        '#______##__mmmmm___#',
        '###____##__m___##__#',
        '>mmmmmmm===m___##__#',
        '###____~___m_______#',
        '#______~###m___##__#',
        '#__*___~__*____##__#',
        '#____+_~_______*___#',
        '#______~___________#',
        '#______~##_____*___#',
        '####################'
      ],
      portals: [
        { x: 0, y: 7, toMap: 'hutan_jamur', toX: 20, toY: 7, dir: 'left' }
      ],
      signs: [],
      shrines: [
        { x: 5, y: 11, text: 'Cahaya Kristal Suci memulihkan seluruh HP dan MP milikmu!' },
        { x: 17, y: 1, text: 'Kristal Raksasa Boss Arena berkilau terang — energi purba memulihkan HP & MP kamu!' }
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
          name: 'Bayi Gryphon',
          style: 'boss',
          x: 16,
          y: 2,
          dir: 'down',
          type: 'boss',
          enemyId: 'crystal_guardian',
          flagRequiredAbsent: 'crystalGuardianDefeated',
          preDialog: [
            'Cahaya biru dan ungu memancar dari Crystal Boss Arena...',
            'BAYI GRYPHON (MINI BOSS): "Hanya pahlawan sejati yang layak membawa Kristal Cahaya. Buktikan kekuatanmu!"'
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
