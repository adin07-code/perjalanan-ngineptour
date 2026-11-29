/* =========================================================
   PERJALANAN NGINEPTOUR — Game Data (Items, Spells, Enemies, Quests)
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Data = {
  ITEMS: {
    // Consumables
    potion: {
      id: 'potion',
      name: 'Ramuan HP',
      type: 'consumable',
      desc: 'Memulihkan 45 HP.',
      price: 20,
      healHp: 45,
      usableInExplore: true,
      usableInBattle: true
    },
    hi_potion: {
      id: 'hi_potion',
      name: 'Ramuan Super',
      type: 'consumable',
      desc: 'Memulihkan 120 HP.',
      price: 55,
      healHp: 120,
      usableInExplore: true,
      usableInBattle: true
    },
    ether: {
      id: 'ether',
      name: 'Eter MP',
      type: 'consumable',
      desc: 'Memulihkan 28 MP.',
      price: 35,
      healMp: 28,
      usableInExplore: true,
      usableInBattle: true
    },
    fire_bomb: {
      id: 'fire_bomb',
      name: 'Bom Api',
      type: 'consumable',
      desc: 'Meledakkan musuh sebesar 60 damage api.',
      price: 45,
      damage: 60,
      usableInExplore: false,
      usableInBattle: true
    },
    elixir: {
      id: 'elixir',
      name: 'Eliksir Aether',
      type: 'consumable',
      desc: 'Memulihkan HP dan MP sepenuhnya.',
      price: 160,
      fullRestore: true,
      usableInExplore: true,
      usableInBattle: true
    },

    // Weapons
    wooden_sword: {
      id: 'wooden_sword',
      name: 'Pedang Kayu',
      type: 'weapon',
      desc: 'Pedang latihan sederhana. ATK +4',
      price: 20,
      atk: 4
    },
    iron_sword: {
      id: 'iron_sword',
      name: 'Pedang Besi',
      type: 'weapon',
      desc: 'Pedang kokoh tempaan desa. ATK +10',
      price: 85,
      atk: 10
    },
    steel_blade: {
      id: 'steel_blade',
      name: 'Pedang Baja',
      type: 'weapon',
      desc: 'Bilah tajam untuk pemburu monster. ATK +17',
      price: 190,
      atk: 17
    },
    crystal_sword: {
      id: 'crystal_sword',
      name: 'Pedang Kristal',
      type: 'weapon',
      desc: 'Ditempa dari kristal murni Gua Aether. ATK +26',
      price: 340,
      atk: 26
    },
    aether_blade: {
      id: 'aether_blade',
      name: 'Pedang Aether',
      type: 'weapon',
      desc: 'Senjata legendaris penumpas kegelapan. ATK +38',
      price: 550,
      atk: 38
    },

    // Armors
    traveler_tunic: {
      id: 'traveler_tunic',
      name: 'Tunik Pengembara',
      type: 'armor',
      desc: 'Pakaian kain ringan. DEF +2',
      price: 15,
      def: 2
    },
    leather_armor: {
      id: 'leather_armor',
      name: 'Zirah Kulit',
      type: 'armor',
      desc: 'Pelindung kulit yang lentur. DEF +6',
      price: 70,
      def: 6
    },
    chainmail: {
      id: 'chainmail',
      name: 'Baju Rantai',
      type: 'armor',
      desc: 'Zirah rantai besi pelindung serangan. DEF +12',
      price: 170,
      def: 12
    },
    silver_plate: {
      id: 'silver_plate',
      name: 'Zirah Perak',
      type: 'armor',
      desc: 'Zirah berkilau penahan sihir gelap. DEF +20',
      price: 310,
      def: 20
    },
    aether_armor: {
      id: 'aether_armor',
      name: 'Zirah Aether',
      type: 'armor',
      desc: 'Zirah suci pelindung ksatria legendaris. DEF +30',
      price: 500,
      def: 30
    },

    // Key Items
    crystal_of_light: {
      id: 'crystal_of_light',
      name: 'Kristal Cahaya',
      type: 'key',
      desc: 'Artefak suci pembuka segel Kastil Kegelapan.',
      price: 0
    }
  },

  SHOP_STOCK: [
    'potion',
    'hi_potion',
    'ether',
    'fire_bomb',
    'elixir',
    'iron_sword',
    'steel_blade',
    'leather_armor',
    'chainmail'
  ],

  SPELLS: [
    {
      id: 'fireball',
      name: 'Bola Api',
      unlockLv: 1,
      mp: 6,
      type: 'attack',
      power: 1.75,
      color: '#ff6d00',
      desc: 'Melontarkan bola api panas ke musuh.'
    },
    {
      id: 'heal',
      name: 'Sembuh',
      unlockLv: 1,
      mp: 5,
      type: 'heal',
      power: 50,
      color: '#54f09d',
      usableInExplore: true,
      desc: 'Memulihkan HP dengan cahaya suci.'
    },
    {
      id: 'thunder',
      name: 'Petir Surgawi',
      unlockLv: 3,
      mp: 10,
      type: 'attack',
      power: 2.3,
      pierce: true,
      stunChance: 0.35,
      color: '#ffd166',
      desc: 'Menyambar musuh, menembus DEF & berpeluang melumpuhkan.'
    },
    {
      id: 'barrier',
      name: 'Perisai Cahaya',
      unlockLv: 4,
      mp: 8,
      type: 'buff',
      turns: 3,
      color: '#4cc9f0',
      desc: 'Meningkatkan pertahanan secara drastis selama 3 giliran.'
    },
    {
      id: 'meteor',
      name: 'Meteor Aether',
      unlockLv: 6,
      mp: 18,
      type: 'attack',
      power: 3.4,
      pierce: true,
      color: '#c77dff',
      desc: 'Memanggil hujan meteor bintang yang menghancurkan musuh!'
    }
  ],

  ENEMIES: {
    slime: {
      id: 'slime',
      name: 'Slime Biru',
      lv: 1,
      maxHp: 32,
      atk: 9,
      def: 2,
      exp: 14,
      gold: 12,
      skillName: 'Lompatan Jelly',
      skillChance: 0.25,
      skillMult: 1.35
    },
    goblin: {
      id: 'goblin',
      name: 'Kura-Kura Torto',
      lv: 2,
      maxHp: 46,
      atk: 13,
      def: 4,
      exp: 22,
      gold: 20,
      skillName: 'Tubrukan Tempurung',
      skillChance: 0.3,
      skillMult: 1.4
    },
    wolf: {
      id: 'wolf',
      name: 'Domba Liar Wooly',
      lv: 3,
      maxHp: 60,
      atk: 17,
      def: 5,
      exp: 30,
      gold: 26,
      skillName: 'Serudukan Wol',
      skillChance: 0.3,
      skillMult: 1.45
    },
    mushroom: {
      id: 'mushroom',
      name: 'Jamur Pemarah Mushy',
      lv: 3,
      maxHp: 56,
      atk: 15,
      def: 6,
      exp: 28,
      gold: 24,
      skillName: 'Spora Pemarah',
      skillChance: 0.35,
      skillMult: 1.4
    },
    bat: {
      id: 'bat',
      name: 'Gryphon Malam',
      lv: 4,
      maxHp: 74,
      atk: 21,
      def: 7,
      exp: 42,
      gold: 34,
      skillName: 'Sayap Gelap',
      skillChance: 0.3,
      skillMult: 1.4
    },
    skeleton: {
      id: 'skeleton',
      name: 'Torto Kristal Es',
      lv: 5,
      maxHp: 95,
      atk: 26,
      def: 11,
      exp: 58,
      gold: 48,
      skillName: 'Ledakan Es',
      skillChance: 0.32,
      skillMult: 1.45
    },
    golem: {
      id: 'golem',
      name: 'Torto Magma Purba',
      lv: 6,
      maxHp: 125,
      atk: 30,
      def: 16,
      exp: 75,
      gold: 62,
      skillName: 'Hantaman Gempa',
      skillChance: 0.35,
      skillMult: 1.5
    },
    crystal_guardian: {
      id: 'crystal_guardian',
      name: 'Bayi Gryphon (Mini Boss)',
      lv: 7,
      maxHp: 230,
      atk: 34,
      def: 15,
      exp: 160,
      gold: 180,
      isBoss: true,
      skillName: 'Sinar Prisma',
      skillChance: 0.4,
      skillMult: 1.55,
      chargeSkill: 'Ledakan Kristal Suci'
    },
    shadow_knight: {
      id: 'shadow_knight',
      name: 'Domba Bayangan',
      lv: 7,
      maxHp: 145,
      atk: 36,
      def: 17,
      exp: 95,
      gold: 85,
      skillName: 'Serudukan Gelap',
      skillChance: 0.35,
      skillMult: 1.5
    },
    dark_mage: {
      id: 'dark_mage',
      name: 'Mushy Kutukan',
      lv: 8,
      maxHp: 130,
      atk: 40,
      def: 13,
      exp: 105,
      gold: 95,
      skillName: 'Kutukan Spora Kelam',
      skillChance: 0.4,
      skillMult: 1.55
    },
    malakor: {
      id: 'malakor',
      name: 'Raja Gryphon Malakor',
      lv: 10,
      maxHp: 420,
      atk: 46,
      def: 20,
      exp: 500,
      gold: 999,
      isBoss: true,
      isFinalBoss: true,
      skillName: 'Cakaran Kehancuran',
      skillChance: 0.38,
      skillMult: 1.5,
      chargeSkill: 'Api Kegelapan Abadi'
    }
  },

  PETS: [
    {
      id: 'none',
      name: 'Tanpa Pet',
      desc: 'Berpetualang sendiri tanpa pendamping.',
      img: null
    },
    {
      id: 'bunny',
      name: 'Star Bunny',
      desc: 'Kelinci bintang menggemaskan! Mengikutimu berkeliling dunia (+1 DEF).',
      img: 'assets/pets/pet_bunny.png',
      bonusDef: 1
    },
    {
      id: 'dragon',
      name: 'Baby Dragon',
      desc: 'Naga mini penuh semangat! Mengikutimu berkeliling dunia (+2 ATK).',
      img: 'assets/pets/pet_dragon.png',
      bonusAtk: 2
    }
  ],

  MOUNTS: [
    {
      id: 'none',
      name: 'Jalan Kaki',
      desc: 'Kecepatan berjalan normal.',
      img: null,
      speed: 0.14
    },
    {
      id: 'bird',
      name: 'Burung Chubby',
      desc: 'Tunggangan burung Peco lincah! (+50% Kecepatan Jelajah)',
      img: 'assets/pets/mount_bird.png',
      speed: 0.21
    },
    {
      id: 'sheep',
      name: 'Domba Awan',
      desc: 'Tunggangan domba wol super empuk! (+50% Kecepatan Jelajah)',
      img: 'assets/pets/mount_sheep.png',
      speed: 0.21
    }
  ],

  QUESTS: [
    {
      id: 'talk_elder',
      title: 'Panggilan Tetua Alker Harbor',
      short: 'Bicara dengan Tetua Aldric di Alker Harbor Town',
      desc: 'Tetua Aldric menunggumu di dekat Air Mancur Pusat Alker Harbor Town. Temui beliau untuk memulai petualanganmu.'
    },
    {
      id: 'get_crystal',
      title: 'Kristal Cahaya di Crystal Cave',
      short: 'Jelajahi Green Hill -> Mushroom Forest -> Crystal Cave',
      desc: 'Keluar utara ke Green Hill Valley, seberangi jembatan timur ke Mushroom Forest, lalu masuk Dungeon Crystal Cave dan kalahkan Bayi Gryphon untuk merebut Kristal Cahaya!'
    },
    {
      id: 'defeat_malakor',
      title: 'Tantang Raja Gryphon Malakor',
      short: 'Masuki Kastil Kegelapan (Utara Green Hill) & kalahkan Malakor',
      desc: 'Dengan Kristal Cahaya di tanganmu, segel Kastil Kegelapan di utara Green Hill Valley kini terbuka. Kalahkan Raja Gryphon Malakor untuk menyelamatkan NginepTour!'
    },
    {
      id: 'completed',
      title: 'Pahlawan NginepTour',
      short: 'Kedamaian telah kembali ke NginepTour!',
      desc: 'Kamu telah mengalahkan Raja Gryphon Malakor dan mengembalikan cahaya ke seluruh negeri.'
    }
  ]
};
