/* =========================================================
   PERJALANAN NGINEPTOUR — Main Exploration, UI & Game Loop Engine
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Game = (function () {
  const Audio = window.RPG.Audio;
  const Sprites = window.RPG.Sprites;
  const R3D = window.RPG.Renderer3D;
  const Data = window.RPG.Data;
  const Maps = window.RPG.Maps;
  const Battle = window.RPG.Battle;

  const TILE = 48; // 16px pixel-art scaled 3x
  const SAVE_KEY = 'perjalanan_ngineptour_save_v1';

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;

  // Game modes: 'title' | 'prologue' | 'nickname' | 'explore' | 'dialog' | 'battle' | 'pause' | 'shop' | 'help' | 'end' | 'exit'
  let mode = 'title';
  let prevModeBeforeHelp = 'title';
  let frameTick = 0;
  let prologueActive = false;
  let prologueShowHero = false;

  // Player & World State
  let state = null;
  let currentMap = null;
  let stepGrace = 0;

  // Smooth tile movement interpolation
  const move = {
    active: false,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
    progress: 0,
    speed: 0.14
  };

  // Input state
  const keys = { up: false, down: false, left: false, right: false };

  // Dialog state
  let dialogQueue = [];
  let dialogCurrent = null;
  let dialogCharIndex = 0;
  let dialogTypeTimer = 0;
  let dialogOnComplete = null;
  let dialogChoices = null;

  // Shop state
  let shopMode = 'buy';

  // Pause tab state
  let pauseTab = 'status';

  // Zone banner timer
  let zoneBannerTimer = null;

  // DOM Elements
  const els = {
    titleScreen: document.getElementById('title-screen'),
    btnNewGame: document.getElementById('btn-new-game'),
    btnContinue: document.getElementById('btn-continue'),
    btnTitleHelp: document.getElementById('btn-title-help'),
    btnDeleteSave: document.getElementById('btn-delete-save'),
    btnExitGame: document.getElementById('btn-exit-game'),
    exitScreen: document.getElementById('exit-screen'),
    btnReenterGame: document.getElementById('btn-reenter-game'),
    btnAudio: document.getElementById('btn-audio'),
    btnMenu: document.getElementById('btn-menu'),
    btnHelp: document.getElementById('btn-help'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    btnForceLandscape: document.getElementById('btn-force-landscape'),
    btnStayPortrait: document.getElementById('btn-stay-portrait'),
    touchDpad: document.getElementById('touch-dpad'),
    analogKnob: document.getElementById('analog-knob'),
    btnMobileMenu: document.getElementById('btn-mobile-menu'),
    btnMobileSave: document.getElementById('btn-mobile-save'),
    exploreHud: document.getElementById('explore-hud'),
    hudAvatar: document.getElementById('hud-avatar'),
    hudName: document.getElementById('hud-name'),
    hudLv: document.getElementById('hud-lv'),
    hudHpBar: document.getElementById('hud-hp-bar'),
    hudHpText: document.getElementById('hud-hp-text'),
    hudMpBar: document.getElementById('hud-mp-bar'),
    hudMpText: document.getElementById('hud-mp-text'),
    hudGold: document.getElementById('hud-gold'),
    hudExp: document.getElementById('hud-exp'),
    hudQuestText: document.getElementById('hud-quest-text'),
    minimapCanvas: document.getElementById('minimap-canvas'),
    zoneBanner: document.getElementById('zone-banner'),
    zoneBannerName: document.getElementById('zone-banner-name'),
    zoneBannerSub: document.getElementById('zone-banner-sub'),
    dialogBox: document.getElementById('dialog-box'),
    dialogSpeaker: document.getElementById('dialog-speaker'),
    dialogText: document.getElementById('dialog-text'),
    dialogChoices: document.getElementById('dialog-choices'),
    dialogNext: document.getElementById('dialog-next-indicator'),
    pauseMenu: document.getElementById('pause-menu'),
    pauseContent: document.getElementById('pause-content'),
    btnClosePause: document.getElementById('btn-close-pause'),
    shopModal: document.getElementById('shop-modal'),
    shopGold: document.getElementById('shop-gold'),
    shopList: document.getElementById('shop-list'),
    shopFeedback: document.getElementById('shop-feedback'),
    shopTabBuy: document.getElementById('shop-tab-buy'),
    shopTabSell: document.getElementById('shop-tab-sell'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    helpModal: document.getElementById('help-modal'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    nicknameModal: document.getElementById('nickname-modal'),
    nicknameForm: document.getElementById('nickname-form'),
    nicknameInput: document.getElementById('nickname-input'),
    btnCancelNickname: document.getElementById('btn-cancel-nickname'),
    endScreen: document.getElementById('end-screen'),
    endIcon: document.getElementById('end-icon'),
    endTitle: document.getElementById('end-title'),
    endDesc: document.getElementById('end-desc'),
    endStats: document.getElementById('end-stats'),
    btnEndReload: document.getElementById('btn-end-reload'),
    btnEndTitle: document.getElementById('btn-end-title'),
    screenFx: document.getElementById('screen-fx')
  };

  function createFreshState() {
    return {
      hero: {
        name: 'Kael',
        heroClass: 'knight',
        gender: 'male',
        lv: 1,
        hp: 65,
        maxHp: 65,
        mp: 24,
        maxMp: 24,
        atk: 11,
        def: 6,
        exp: 0,
        nextExp: 30,
        gold: 60,
        weapon: 'wooden_sword',
        armor: 'traveler_tunic',
        pet: 'bunny',
        mount: 'none',
        inventory: {
          potion: 3,
          ether: 1
        },
        defeatedCount: 0,
        steps: 0
      },
      mapId: 'desa_eldoria',
      x: 9,
      y: 10,
      dir: 'up',
      questId: 'talk_elder',
      openedChests: {},
      flags: {}
    };
  }

  function hasSave() {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }

  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      updateContinueButton();
      return true;
    } catch {
      return false;
    }
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      state = JSON.parse(raw);
      if (state && state.hero) {
        if (state.hero.pet === undefined) state.hero.pet = 'bunny';
        if (state.hero.mount === undefined) state.hero.mount = 'none';
      }
      return true;
    } catch {
      return false;
    }
  }

  function deleteSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem('legenda_aetheria_save_v1');
      updateContinueButton();
      return true;
    } catch {
      return false;
    }
  }

  function updateContinueButton() {
    const saved = hasSave();
    els.btnContinue.disabled = !saved;
    if (els.btnDeleteSave) {
      els.btnDeleteSave.classList.toggle('hidden', !saved);
      els.btnDeleteSave.textContent = '▶ HAPUS SIMPANAN';
      delete els.btnDeleteSave.dataset.confirm;
      if (!saved && els.btnDeleteSave.classList.contains('active')) {
        els.btnDeleteSave.classList.remove('active');
        els.btnNewGame.classList.add('active');
      }
    }
  }

  // ---------- SCREEN FX ----------
  function flashScreen(color = '#ffffff', duration = 260) {
    els.screenFx.style.background = color;
    els.screenFx.style.opacity = '0.9';
    setTimeout(() => {
      els.screenFx.style.opacity = '0';
    }, duration);
  }

  function showZoneBanner(name, sub) {
    els.zoneBannerName.textContent = name;
    els.zoneBannerSub.textContent = sub || '';
    els.zoneBanner.classList.remove('hidden');
    if (zoneBannerTimer) clearTimeout(zoneBannerTimer);
    zoneBannerTimer = setTimeout(() => {
      els.zoneBanner.classList.add('hidden');
    }, 2600);
  }

  // ---------- START / PROLOGUE / LOAD FLOW ----------
  function startNewGame() {
    Audio.unlock();
    Audio.sfx('confirm');
    state = createFreshState();
    startPrologue();
  }

  function startPrologue() {
    prologueActive = true;
    prologueShowHero = false;
    els.titleScreen.classList.add('hidden');
    els.endScreen.classList.add('hidden');
    if (els.exitScreen) els.exitScreen.classList.add('hidden');
    els.helpModal.classList.add('hidden');
    els.exploreHud.classList.add('hidden');
    flashScreen('#0b1026', 280);
    Audio.playBGM('village');

    openDialog(
      [
        {
          speaker: 'Tetua Aldric',
          text: 'Selamat datang, pengembara muda... Namaku Tetua Aldric, penjaga Desa Eldoria.'
        },
        {
          speaker: 'Tetua Aldric',
          text: 'Dahulu Dunia NginepTour hidup damai di bawah sinar Kristal Cahaya. Namun Raja Iblis Malakor bangkit di utara dan menebar kegelapan.'
        },
        {
          speaker: 'Tetua Aldric',
          text: 'Kami menantikan seorang pahlawan pemberani untuk menyelamatkan negeri ini. Sebelum perjalananmu dimulai, siapa namamu?'
        }
      ],
      () => openNicknameModal()
    );
  }

  let selectedHeroClass = 'knight';
  let selectedHeroGender = 'male';

  function renderClassPreviews() {
    document.querySelectorAll('.class-preview').forEach((cv) => {
      const cls = cv.dataset.class || 'knight';
      const pctx = cv.getContext('2d');
      pctx.clearRect(0, 0, cv.width, cv.height);
      pctx.imageSmoothingEnabled = true;
      Sprites.drawCharacter(pctx, 0, 2, 54, 'hero', 'down', 0, cls, selectedHeroGender);
    });
  }

  function openNicknameModal() {
    mode = 'nickname';
    selectedHeroClass = 'knight';
    selectedHeroGender = 'male';
    document.querySelectorAll('#gender-picker .gender-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.gender === selectedHeroGender);
    });
    document.querySelectorAll('#class-picker .class-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.class === selectedHeroClass);
    });
    renderClassPreviews();
    els.nicknameModal.style.zIndex = '999';
    els.nicknameModal.classList.remove('hidden');
    els.nicknameInput.value = '';
  }

  function confirmNickname(rawName) {
    const cleaned = (rawName || '').trim().replace(/\s+/g, ' ').slice(0, 12);
    state.hero.name = cleaned || 'Kael';
    state.hero.heroClass = selectedHeroClass || 'knight';
    state.hero.gender = selectedHeroGender || 'male';
    prologueShowHero = true;
    els.nicknameModal.classList.add('hidden');
    Audio.sfx('levelup');
    saveGame();

    openDialog(
      [
        {
          speaker: 'Tetua Aldric',
          text: `Ah, jadi namamu ${state.hero.name}! Sungguh nama yang gagah dan penuh harapan!`
        },
        {
          speaker: 'Tetua Aldric',
          text: `Bangunlah di Desa Eldoria, ${state.hero.name}. Temui aku di dekat air mancur pusat desa untuk menerima bekal dan misi pertamamu!`
        }
      ],
      () => {
        prologueActive = false;
        prologueShowHero = false;
        flashScreen('#ffffff', 280);
        enterWorld(false);
      }
    );
  }

  function continueGame() {
    Audio.unlock();
    if (!loadGame()) return;
    Audio.sfx('confirm');
    prologueActive = false;
    enterWorld(false);
  }

  function enterWorld(isIntro) {
    prologueActive = false;
    els.titleScreen.classList.add('hidden');
    els.endScreen.classList.add('hidden');
    if (els.exitScreen) els.exitScreen.classList.add('hidden');
    els.helpModal.classList.add('hidden');
    els.pauseMenu.classList.add('hidden');
    els.shopModal.classList.add('hidden');
    els.nicknameModal.classList.add('hidden');
    els.exploreHud.classList.remove('hidden');
    mode = 'explore';
    loadMap(state.mapId, state.x, state.y, state.dir, false);
    updateExploreHUD();

    if (isIntro) {
      openDialog(
        [
          {
            speaker: 'Narasi',
            text: 'Kegelapan mulai menyelimuti Dunia NginepTour sejak Raja Iblis Malakor bangkit di utara.'
          },
          {
            speaker: 'Narasi',
            text: 'Sebagai ksatria muda dari Desa Eldoria, temuilah Tetua Aldric di dekat air mancur untuk memulai misimu!'
          }
        ],
        null
      );
    }
  }

  function loadMap(mapId, x, y, dir, playTransition = true) {
    currentMap = Maps.getMap(mapId);
    state.mapId = mapId;
    state.x = x;
    state.y = y;
    state.dir = dir || 'down';
    move.active = false;
    stepGrace = 4;

    if (playTransition) {
      flashScreen('#000000', 220);
      Audio.sfx('portal');
    }

    Audio.playBGM(currentMap.bgm);
    showZoneBanner(currentMap.name, currentMap.subtitle);
  }

  // ---------- HUD UPDATE ----------
  let lastAvatarKey = null;
  function updateExploreHUD() {
    if (!state) return;
    const h = state.hero;
    const hClass = h.heroClass || 'knight';
    const hGender = h.gender || 'male';
    const avKey = `${hClass}_${hGender}`;
    if (els.hudAvatar && lastAvatarKey !== avKey) {
      els.hudAvatar.src = Sprites.getAvatarDataURL(hClass, hGender);
      lastAvatarKey = avKey;
    }
    els.hudName.textContent = h.name;
    els.hudLv.textContent = `LV ${h.lv}`;
    const hpPct = Math.max(0, (h.hp / h.maxHp) * 100);
    const mpPct = Math.max(0, (h.mp / h.maxMp) * 100);
    els.hudHpBar.style.width = `${hpPct}%`;
    els.hudHpBar.classList.toggle('low', hpPct < 30);
    els.hudHpText.textContent = `${h.hp}/${h.maxHp}`;
    els.hudMpBar.style.width = `${mpPct}%`;
    els.hudMpText.textContent = `${h.mp}/${h.maxMp}`;
    els.hudGold.textContent = `🪙 ${h.gold} G`;
    els.hudExp.textContent = `EXP ${h.exp}/${h.nextExp}`;

    const q = Data.QUESTS.find((qObj) => qObj.id === state.questId) || Data.QUESTS[0];
    els.hudQuestText.textContent = q.short;
  }

  // ---------- DIALOG SYSTEM ----------
  function openDialog(entries, onComplete, choices = null) {
    mode = 'dialog';
    dialogQueue = entries.map((e) => (typeof e === 'string' ? { speaker: '', text: e } : e));
    dialogOnComplete = onComplete;
    dialogChoices = choices;
    els.dialogBox.classList.remove('hidden');
    els.dialogChoices.classList.add('hidden');
    els.dialogChoices.innerHTML = '';
    nextDialogLine();
  }

  function nextDialogLine() {
    if (dialogQueue.length === 0) {
      if (dialogChoices && dialogChoices.length > 0) {
        renderDialogChoices();
        return;
      }
      closeDialog();
      return;
    }
    dialogCurrent = dialogQueue.shift();
    dialogCharIndex = 0;
    dialogTypeTimer = 0;

    if (dialogCurrent.speaker) {
      els.dialogSpeaker.textContent = dialogCurrent.speaker;
      els.dialogSpeaker.classList.remove('hidden');
    } else {
      els.dialogSpeaker.classList.add('hidden');
    }
    els.dialogText.textContent = '';
    els.dialogNext.classList.add('hidden');
  }

  function renderDialogChoices() {
    els.dialogNext.classList.add('hidden');
    els.dialogChoices.classList.remove('hidden');
    els.dialogChoices.innerHTML = '';
    dialogChoices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.className = 'dialog-choice-btn' + (idx === 0 ? ' selected' : '');
      btn.textContent = ch.label;
      btn.addEventListener('click', () => {
        Audio.sfx('confirm');
        const action = ch.action;
        dialogChoices = null;
        closeDialog(false);
        if (action) action();
      });
      els.dialogChoices.appendChild(btn);
    });
  }

  function advanceDialog() {
    if (mode !== 'dialog') return;
    if (!dialogCurrent) return;
    // If waiting for choice click, ignore enter or pick first
    if (!els.dialogChoices.classList.contains('hidden')) return;

    if (dialogCharIndex < dialogCurrent.text.length) {
      dialogCharIndex = dialogCurrent.text.length;
      els.dialogText.textContent = dialogCurrent.text;
      if (dialogQueue.length === 0 && dialogChoices) {
        renderDialogChoices();
      } else {
        els.dialogNext.classList.remove('hidden');
      }
    } else {
      Audio.sfx('select');
      nextDialogLine();
    }
  }

  function closeDialog(runCallback = true) {
    els.dialogBox.classList.add('hidden');
    els.dialogChoices.classList.add('hidden');
    dialogCurrent = null;
    dialogQueue = [];
    mode = 'explore';
    const cb = dialogOnComplete;
    dialogOnComplete = null;
    if (runCallback && cb) cb();
  }

  // ---------- INTERACTION SYSTEM ----------
  function getFacingTile() {
    const offsets = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [dx, dy] = offsets[state.dir] || [0, 1];
    return { x: state.x + dx, y: state.y + dy };
  }

  function getActiveNPCs() {
    if (!currentMap) return [];
    return (currentMap.npcs || []).filter((n) => {
      if (n.flagRequiredAbsent && state.flags[n.flagRequiredAbsent]) return false;
      return true;
    });
  }

  function interact() {
    if (mode === 'dialog') {
      advanceDialog();
      return;
    }
    if (mode !== 'explore' || move.active) return;

    const target = getFacingTile();

    // 1. Check NPCs
    const npc = getActiveNPCs().find((n) => n.x === target.x && n.y === target.y);
    if (npc) {
      Audio.sfx('select');
      handleNPC(npc);
      return;
    }

    // 2. Check Chests
    const chest = (currentMap.chests || []).find((c) => c.x === target.x && c.y === target.y);
    if (chest) {
      if (state.openedChests[chest.id]) {
        openDialog(['Peti ini sudah kosong.']);
      } else {
        state.openedChests[chest.id] = true;
        Audio.sfx('chest');
        if (chest.reward.gold) state.hero.gold += chest.reward.gold;
        if (chest.reward.items) {
          chest.reward.items.forEach((it) => {
            addItem(it.id, it.qty);
          });
        }
        updateExploreHUD();
        openDialog([{ speaker: 'Peti Harta', text: chest.message }]);
      }
      return;
    }

    // 3. Check Shrines
    const shrine = (currentMap.shrines || []).find((s) => s.x === target.x && s.y === target.y);
    if (shrine) {
      Audio.sfx('heal');
      state.hero.hp = state.hero.maxHp;
      state.hero.mp = state.hero.maxMp;
      flashScreen('#80ffdb', 240);
      updateExploreHUD();
      openDialog([{ speaker: 'Altar Suci', text: shrine.text }]);
      return;
    }

    // 4. Check Signs / Fountain
    const sign = (currentMap.signs || []).find((s) => s.x === target.x && s.y === target.y);
    if (sign) {
      Audio.sfx('select');
      openDialog([sign.text]);
      return;
    }

    // 5. Nothing to talk to -> perform a snappy 3D sword slash!
    if (R3D && R3D.isReady() && R3D.triggerWorldSlash) {
      Audio.sfx('hit');
      R3D.triggerWorldSlash();
    }
  }

  function handleNPC(npc) {
    const heroName = state.hero.name || 'Kael';
    if (npc.type === 'elder') {
      if (state.questId === 'talk_elder') {
        state.questId = 'get_crystal';
        addItem('potion', 2);
        updateExploreHUD();
        Audio.sfx('chest');
        openDialog([
          { speaker: npc.name, text: `Syukurlah kau datang, ${heroName}! Kegelapan dari utara semakin menguat setiap hari.` },
          { speaker: npc.name, text: 'Raja Gryphon Malakor menyegel gerbang kastilnya. Hanya Kristal Cahaya yang dapat membuka segel itu.' },
          { speaker: npc.name, text: 'Keluar ke utara menuju Green Hill Valley, lewati Mushroom Forest di timur, lalu masuki Crystal Cave!' },
          { speaker: npc.name, text: 'Ambillah 2x Ramuan HP ini sebagai bekal awalmu. Berhati-hatilah dan tingkatkan kekuatanmu!' }
        ]);
      } else if (state.questId === 'get_crystal') {
        openDialog([
          { speaker: npc.name, text: 'Dari Green Hill Valley, seberangi jembatan ke timur menuju Mushroom Forest, lalu masuk ke Crystal Cave!' },
          { speaker: npc.name, text: 'Beli ramuan di Alice atau senjata kuat dari Pandai Besi Grunt sebelum masuk dungeon!' }
        ]);
      } else if (state.questId === 'defeat_malakor') {
        openDialog([
          { speaker: npc.name, text: 'Luar biasa! Kau telah memperoleh Kristal Cahaya!' },
          { speaker: npc.name, text: 'Kini gerbang Kastil Kegelapan di utara Hutan Zamrud dapat kau buka. Nasib NginepTour ada di tanganmu!' }
        ]);
      } else {
        openDialog([
          { speaker: npc.name, text: 'Pahlawan NginepTour! Namamu akan dikenang sepanjang masa di Desa Eldoria!' }
        ]);
      }
      return;
    }

    if (npc.type === 'shop') {
      openDialog(
        [{ speaker: npc.name, text: 'Selamat datang di Toko Eldoria! Butuh ramuan, pedang, atau zirah baru?' }],
        () => openShop()
      );
      return;
    }

    if (npc.type === 'inn') {
      const cost = 15;
      openDialog(
        [{ speaker: npc.name, text: `Selamat datang di Penginapan Cahaya! Ingin beristirahat untuk memulihkan HP & MP penuh seharga ${cost} G?` }],
        null,
        [
          {
            label: `Ya, Menginap (${cost} G)`,
            action: () => {
              if (state.hero.gold < cost) {
                Audio.sfx('cancel');
                openDialog([{ speaker: npc.name, text: 'Maaf, emasmu belum cukup. Kumpulkan emas dari monster di hutan dulu ya!' }]);
              } else {
                state.hero.gold -= cost;
                state.hero.hp = state.hero.maxHp;
                state.hero.mp = state.hero.maxMp;
                Audio.sfx('inn');
                flashScreen('#090d24', 550);
                saveGame();
                updateExploreHUD();
                setTimeout(() => {
                  openDialog([{ speaker: npc.name, text: 'Pagi yang cerah! HP & MP kamu pulih sepenuhnya, dan progresmu otomatis tersimpan!' }]);
                }, 400);
              }
            }
          },
          {
            label: 'Lain kali saja',
            action: () => {
              openDialog([{ speaker: npc.name, text: `Semoga perjalananmu selalu aman, ${heroName}!` }]);
            }
          }
        ]
      );
      return;
    }

    if (npc.type === 'boss') {
      openDialog(
        npc.preDialog.map((t) => ({ speaker: npc.name, text: t })),
        () => triggerBattle(npc.enemyId, npc)
      );
      return;
    }

    // Normal talk NPC
    openDialog(
      (npc.dialog || ['Halo petualang!']).map((t) => ({
        speaker: npc.name,
        text: t.replace(/\{name\}/g, heroName)
      }))
    );
  }

  // ---------- INVENTORY HELPERS ----------
  function addItem(itemId, qty = 1) {
    state.hero.inventory[itemId] = (state.hero.inventory[itemId] || 0) + qty;
  }

  function hasItem(itemId) {
    return (state.hero.inventory[itemId] || 0) > 0;
  }

  function getTotalAtk() {
    const w = Data.ITEMS[state.hero.weapon];
    const pet = (Data.PETS || []).find((p) => p.id === state.hero.pet);
    return state.hero.atk + (w ? w.atk : 0) + (pet && pet.bonusAtk ? pet.bonusAtk : 0);
  }

  function getTotalDef() {
    const a = Data.ITEMS[state.hero.armor];
    const pet = (Data.PETS || []).find((p) => p.id === state.hero.pet);
    return state.hero.def + (a ? a.def : 0) + (pet && pet.bonusDef ? pet.bonusDef : 0);
  }

  // ---------- MOVEMENT & COLLISION ----------
  function isBlocked(x, y) {
    if (!currentMap) return true;
    const rows = currentMap.layout;
    if (y < 0 || y >= rows.length || x < 0 || x >= rows[0].length) return true;
    const ch = rows[y][x];
    if (Maps.isSolid(ch)) return true;

    // NPCs block movement
    if (getActiveNPCs().some((n) => n.x === x && n.y === y)) return true;

    // Chests block movement
    if ((currentMap.chests || []).some((c) => c.x === x && c.y === y)) return true;

    return false;
  }

  function tryMove(dir) {
    if (mode !== 'explore' || move.active) return;
    state.dir = dir;
    const offsets = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [dx, dy] = offsets[dir];
    const nx = state.x + dx;
    const ny = state.y + dy;

    if (isBlocked(nx, ny)) return;

    move.active = true;
    move.fromX = state.x;
    move.fromY = state.y;
    move.toX = nx;
    move.toY = ny;
    move.progress = 0;
    const activeMount = (Data.MOUNTS || []).find((m) => m.id === state.hero.mount);
    move.speed = activeMount && activeMount.speed ? activeMount.speed : 0.14;
  }

  function onStepComplete() {
    state.x = move.toX;
    state.y = move.toY;
    state.hero.steps = (state.hero.steps || 0) + 1;
    move.active = false;

    // Check Portal
    const portal = (currentMap.portals || []).find((p) => p.x === state.x && p.y === state.y);
    if (portal) {
      if (portal.requiresItem && !hasItem(portal.requiresItem)) {
        Audio.sfx('cancel');
        // Step back one tile south
        state.y = Math.min(currentMap.layout.length - 2, state.y + 1);
        state.dir = 'down';
        openDialog([
          {
            speaker: 'Gerbang Tersegel',
            text: 'Segel sihir gelap menghalangi jalan! Kamu membutuhkan Kristal Cahaya dari Gua Kristal di sebelah timur Hutan Zamrud.'
          }
        ]);
        return;
      }
      loadMap(portal.toMap, portal.toX, portal.toY, portal.dir, true);
      return;
    }

    // Check Random Encounters
    if (stepGrace > 0) {
      stepGrace--;
      return;
    }
    if (currentMap.encounterRate > 0 && currentMap.encounters.length > 0) {
      const tileChar = currentMap.layout[state.y][state.x];
      const allowed = !currentMap.encounterTiles || currentMap.encounterTiles.includes(tileChar);
      if (allowed && Math.random() < currentMap.encounterRate) {
        const pool = currentMap.encounters;
        const enemyId = pool[Math.floor(Math.random() * pool.length)];
        triggerBattle(enemyId, null);
      }
    }
  }

  // ---------- BATTLE TRIGGER & OUTCOME ----------
  function triggerBattle(enemyId, bossNpc) {
    mode = 'battle';
    keys.up = keys.down = keys.left = keys.right = false;
    flashScreen('#ffffff', 280);
    els.exploreHud.classList.add('hidden');

    Battle.start(state.hero, enemyId, currentMap.battleBg, (outcome, defeatedEnemy) => {
      if (outcome === 'defeat') {
        showEndScreen(false);
        return;
      }

      mode = 'explore';
      els.exploreHud.classList.remove('hidden');
      stepGrace = 5;
      updateExploreHUD();
      Audio.playBGM(currentMap.bgm);

      if (outcome === 'victory' && bossNpc) {
        if (bossNpc.enemyId === 'crystal_guardian') {
          state.flags.crystalGuardianDefeated = true;
          addItem('crystal_of_light', 1);
          state.questId = 'defeat_malakor';
          saveGame();
          updateExploreHUD();
          Audio.sfx('chest');
          openDialog([
            {
              speaker: 'Penjaga Kristal',
              text: '"Kau telah membuktikan keberanianmu, pahlawan... Ambillah Kristal Cahaya ini dan hancurkan Malakor!"'
            },
            {
              speaker: 'Artefak Diperoleh',
              text: '✨ Memperoleh KRISTAL CAHAYA! Segel Kastil Kegelapan di utara Hutan Zamrud kini terbuka!'
            }
          ]);
        } else if (bossNpc.enemyId === 'malakor') {
          state.flags.malakorDefeated = true;
          state.questId = 'completed';
          saveGame();
          updateExploreHUD();
          openDialog(
            [
              {
                speaker: 'Raja Iblis Malakor',
                text: '"Tidak mungkin... Cahaya NginepTour... mengalahkanku... Aaargh!"'
              },
              {
                speaker: 'Narasi',
                text: 'Awan gelap di langit NginepTour terbelah, dan sinar mentari hangat kembali menyinari seluruh dunia!'
              }
            ],
            () => showEndScreen(true)
          );
        }
      }
    });
  }

  // ---------- END SCREEN (VICTORY / GAME OVER) ----------
  function showEndScreen(isVictory) {
    mode = 'end';
    els.exploreHud.classList.add('hidden');
    els.endScreen.classList.remove('hidden');

    if (isVictory) {
      Audio.playBGM('title');
      els.endIcon.textContent = '👑';
      els.endTitle.textContent = 'KEMENANGAN LEGENDARIS!';
      els.endDesc.textContent =
        `Selamat! ${state.hero.name} telah menumbangkan Raja Iblis Malakor dan mengembalikan kedamaian abadi ke Dunia NginepTour!`;
      els.endStats.classList.remove('hidden');
      els.endStats.innerHTML = `
        <div><b>Pahlawan:</b> ${state.hero.name} (Level ${state.hero.lv})</div>
        <div><b>Monster Dikalahkan:</b> ${state.hero.defeatedCount || 0}</div>
        <div><b>Total Emas:</b> ${state.hero.gold} G</div>
        <div><b>Langkah Petualangan:</b> ${state.hero.steps || 0}</div>
      `;
      els.btnEndReload.textContent = '▶ LANJUT JELAJAHI DUNIA';
    } else {
      Audio.stopBGM();
      els.endIcon.textContent = '💀';
      els.endTitle.textContent = 'GUGUR DI MEDAN PERANG';
      els.endDesc.textContent =
        'Kekuatanmu habis dalam pertempuran. Bangkitlah kembali dari Desa Eldoria dan coba lagi dengan strategi baru!';
      els.endStats.classList.add('hidden');
      els.btnEndReload.textContent = '▶ BANGKIT DI DESA ELDORIA';
    }
  }

  // ---------- PAUSE / CHARACTER MENU ----------
  function openPauseMenu(tab = 'status') {
    if (mode !== 'explore') return;
    Audio.sfx('confirm');
    mode = 'pause';
    pauseTab = tab;
    els.pauseMenu.classList.remove('hidden');
    renderPauseMenu();
  }

  function closePauseMenu() {
    els.pauseMenu.classList.add('hidden');
    if (mode !== 'pause') return;
    Audio.sfx('cancel');
    mode = 'explore';
    updateExploreHUD();
  }

  function renderPauseMenu() {
    document.querySelectorAll('#pause-menu .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === pauseTab);
    });

    const h = state.hero;
    const c = els.pauseContent;
    c.innerHTML = '';

    if (pauseTab === 'status') {
      const w = Data.ITEMS[h.weapon];
      const a = Data.ITEMS[h.armor];
      const petObj = (Data.PETS || []).find((p) => p.id === h.pet) || { name: 'Tanpa Pet' };
      const mountObj = (Data.MOUNTS || []).find((m) => m.id === h.mount) || { name: 'Jalan Kaki' };
      c.innerHTML = `
        <div class="stat-grid">
          <div class="info-panel">
            <h4>STATISTIK PAHLAWAN</h4>
            <div>Nama: <b>${h.name}</b> (${h.gender === 'female' ? '♀ Perempuan' : '♂ Laki-laki'})</div>
            <div>Level: <b>${h.lv}</b></div>
            <div>HP: <b>${h.hp} / ${h.maxHp}</b></div>
            <div>MP: <b>${h.mp} / ${h.maxMp}</b></div>
            <div>EXP: <b>${h.exp} / ${h.nextExp}</b></div>
            <div>Emas: <b>🪙 ${h.gold} G</b></div>
          </div>
          <div class="info-panel">
            <h4>KEKUATAN &amp; PERLENGKAPAN</h4>
            <div>Total ATK: <b>${getTotalAtk()}</b></div>
            <div>Total DEF: <b>${getTotalDef()}</b></div>
            <div style="margin-top:8px;">⚔️ Senjata: <b>${w ? w.name : '-'}</b></div>
            <div>🛡️ Zirah: <b>${a ? a.name : '-'}</b></div>
            <div>🐾 Pet: <b>${petObj.name}</b></div>
            <div>🐥 Mount: <b>${mountObj.name}</b></div>
            <div style="margin-top:6px; color:#a8b5d6;">Monster dikalahkan: ${h.defeatedCount || 0}</div>
          </div>
        </div>
      `;
    } else if (pauseTab === 'inventory') {
      const entries = Object.entries(h.inventory).filter(([, qty]) => qty > 0);
      if (entries.length === 0) {
        c.innerHTML = '<div class="info-panel">Tas kamu kosong.</div>';
        return;
      }
      entries.forEach(([id, qty]) => {
        const item = Data.ITEMS[id];
        if (!item) return;
        const row = document.createElement('div');
        row.className = 'item-row';

        let actionHtml = '';
        if (item.type === 'consumable' && item.usableInExplore) {
          actionHtml = `<button class="action-small-btn" data-use="${id}">PAKAI</button>`;
        } else if (item.type === 'weapon' || item.type === 'armor') {
          actionHtml = `<button class="action-small-btn" data-equip="${id}">PASANG</button>`;
        } else if (item.type === 'key') {
          actionHtml = `<span style="color:#ffd166;font-size:15px;">★ KUNCI</span>`;
        } else {
          actionHtml = `<span style="color:#a8b5d6;font-size:15px;">PERTARUNGAN</span>`;
        }

        row.innerHTML = `
          <div class="item-info">
            <span class="item-name">${item.name} <b>x${qty}</b></span>
            <span class="item-desc">${item.desc}</span>
          </div>
          ${actionHtml}
        `;
        c.appendChild(row);
      });

      c.querySelectorAll('[data-use]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.use;
          const item = Data.ITEMS[id];
          if (item.fullRestore) {
            h.hp = h.maxHp;
            h.mp = h.maxMp;
          } else if (item.healHp) {
            if (h.hp >= h.maxHp) return;
            h.hp = Math.min(h.maxHp, h.hp + item.healHp);
          } else if (item.healMp) {
            if (h.mp >= h.maxMp) return;
            h.mp = Math.min(h.maxMp, h.mp + item.healMp);
          }
          h.inventory[id]--;
          if (h.inventory[id] <= 0) delete h.inventory[id];
          Audio.sfx('heal');
          updateExploreHUD();
          renderPauseMenu();
        });
      });

      c.querySelectorAll('[data-equip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.equip;
          const item = Data.ITEMS[id];
          const slot = item.type; // 'weapon' or 'armor'
          const oldId = h[slot];
          if (oldId) addItem(oldId, 1);
          h[slot] = id;
          h.inventory[id]--;
          if (h.inventory[id] <= 0) delete h.inventory[id];
          Audio.sfx('confirm');
          renderPauseMenu();
        });
      });
    } else if (pauseTab === 'magic') {
      Data.SPELLS.forEach((sp) => {
        const unlocked = h.lv >= sp.unlockLv;
        const row = document.createElement('div');
        row.className = 'item-row';
        const canCast = unlocked && sp.usableInExplore && h.mp >= sp.mp && h.hp < h.maxHp;
        row.innerHTML = `
          <div class="item-info">
            <span class="item-name">✨ ${sp.name} <small style="color:#84c5ff;">(${sp.mp} MP)</small></span>
            <span class="item-desc">${unlocked ? sp.desc : `Terbuka pada Level ${sp.unlockLv}`}</span>
          </div>
          ${
            sp.usableInExplore && unlocked
              ? `<button class="action-small-btn" data-cast="${sp.id}" ${canCast ? '' : 'disabled'}>RAPAL</button>`
              : `<span style="color:#a8b5d6;font-size:15px;">${unlocked ? 'PERTARUNGAN' : `LV ${sp.unlockLv}`}</span>`
          }
        `;
        c.appendChild(row);
      });

      c.querySelectorAll('[data-cast]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sp = Data.SPELLS.find((s) => s.id === btn.dataset.cast);
          if (!sp || h.mp < sp.mp || h.hp >= h.maxHp) return;
          h.mp -= sp.mp;
          h.hp = Math.min(h.maxHp, h.hp + sp.power + h.lv * 10);
          Audio.sfx('heal');
          updateExploreHUD();
          renderPauseMenu();
        });
      });
    } else if (pauseTab === 'pet') {
      const petsHtml = (Data.PETS || [])
        .map((p) => {
          const active = (h.pet || 'none') === p.id;
          const imgHtml = p.img
            ? `<img class="pet-thumb" src="${p.img}?v=23" alt="${p.name}" />`
            : `<div class="pet-thumb-empty">🚫</div>`;
          return `
            <button type="button" class="pet-card ${active ? 'active' : ''}" data-pick-pet="${p.id}">
              ${imgHtml}
              <div class="pet-card-name">${active ? '★ ' : ''}${p.name}</div>
              <div class="pet-card-desc">${p.desc}</div>
            </button>
          `;
        })
        .join('');

      const mountsHtml = (Data.MOUNTS || [])
        .map((m) => {
          const active = (h.mount || 'none') === m.id;
          const imgHtml = m.img
            ? `<img class="pet-thumb" src="${m.img}?v=23" alt="${m.name}" />`
            : `<div class="pet-thumb-empty">🥾</div>`;
          return `
            <button type="button" class="pet-card ${active ? 'active' : ''}" data-pick-mount="${m.id}">
              ${imgHtml}
              <div class="pet-card-name">${active ? '★ ' : ''}${m.name}</div>
              <div class="pet-card-desc">${m.desc}</div>
            </button>
          `;
        })
        .join('');

      c.innerHTML = `
        <div class="info-panel">
          <div class="pet-mount-section-title">🐾 PILIH PET PENDAMPING (MENGIKUTI DI DUNIA)</div>
          <div class="pet-mount-grid">${petsHtml}</div>
          <div class="pet-mount-section-title">🐥 PILIH TUNGGANGAN / MOUNT (+50% KECEPATAN)</div>
          <div class="pet-mount-grid">${mountsHtml}</div>
        </div>
      `;

      c.querySelectorAll('[data-pick-pet]').forEach((btn) => {
        btn.addEventListener('click', () => {
          h.pet = btn.dataset.pickPet;
          Audio.sfx('confirm');
          renderPauseMenu();
        });
      });

      c.querySelectorAll('[data-pick-mount]').forEach((btn) => {
        btn.addEventListener('click', () => {
          h.mount = btn.dataset.pickMount;
          Audio.sfx('confirm');
          renderPauseMenu();
        });
      });
    } else if (pauseTab === 'quest') {
      const q = Data.QUESTS.find((qObj) => qObj.id === state.questId) || Data.QUESTS[0];
      const mapGallery = [
        { id: 'desa_eldoria', label: '1. Alker Harbor', img: 'assets/world/map_alker_harbor.jpg?v=23', info: 'Safe Zone: Air Mancur Pusat, Toko Senjata, Toko Ramuan, Guild Hall & Dermaga Kapal.' },
        { id: 'hutan_zamrud', label: '2. Green Hill', img: 'assets/world/map_green_hill.jpg?v=23', info: 'Lv. 1–4 Field: Kincir Angin, Jembatan Sungai, Slime Biru & Padang Domba Wooly.' },
        { id: 'hutan_jamur', label: '3. Mushroom Forest', img: 'assets/world/map_mushroom_forest.jpg?v=23', info: 'Lv. 3–6 Field: Giant Spore Grove, Jamur Pemarah Mushy, Kolam Tersembunyi & Portal Dungeon.' },
        { id: 'gua_kristal', label: '4. Crystal Cave', img: 'assets/world/map_crystal_cave.jpg?v=23', info: 'Dungeon: Crystal Chasm, Rel Tambang, Glow River & Crystal Boss Arena (Bayi Gryphon).' },
        { id: 'world', label: '🗺️ World Map', img: 'assets/world/world_map.jpg?v=23', info: 'Peta Keseluruhan Blue Land Region (Alker Harbor → Green Hill → Mushroom Forest → Crystal Cave).' }
      ];
      const activeCard = mapGallery.find((m) => m.id === state.mapId) || mapGallery[0];
      const pillsHtml = mapGallery
        .map((m) => `<button type="button" class="action-small-btn map-pick-btn" data-map-card="${m.id}" style="${m.id === activeCard.id ? 'background:#e8b938;color:#111;border-color:#fff;' : ''}">${m.label}</button>`)
        .join('');

      c.innerHTML = `
        <div class="info-panel">
          <h4>MISI UTAMA AKTIF</h4>
          <div style="font-size:22px; color:#ffd166; margin-bottom:6px;">${q.title}</div>
          <div>${q.desc}</div>
        </div>
        <div class="info-panel" style="margin-top:10px;">
          <h4>PETA AREA LUNA LEGACY (LOKASI: ${currentMap ? currentMap.name.toUpperCase() : ''})</h4>
          <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px;">${pillsHtml}</div>
          <img
            id="quest-map-preview"
            src="${activeCard.img}"
            alt="${activeCard.label}"
            style="width:100%; border-radius:6px; border:2px solid #ffd166; margin-bottom:6px; display:block;"
          />
          <div id="quest-map-caption" style="color:#d6e8ff;">${activeCard.info}</div>
        </div>
      `;

      c.querySelectorAll('[data-map-card]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = mapGallery.find((m) => m.id === btn.dataset.mapCard);
          if (!picked) return;
          Audio.sfx('select');
          const imgEl = document.getElementById('quest-map-preview');
          const capEl = document.getElementById('quest-map-caption');
          if (imgEl) imgEl.src = picked.img;
          if (capEl) capEl.textContent = picked.info;
          c.querySelectorAll('[data-map-card]').forEach((b) => {
            const on = b.dataset.mapCard === picked.id;
            b.style.background = on ? '#e8b938' : '';
            b.style.color = on ? '#111' : '';
            b.style.borderColor = on ? '#fff' : '';
          });
        });
      });
    } else if (pauseTab === 'system') {
      const savedExists = hasSave();
      c.innerHTML = `
        <div class="info-panel" style="display:flex; flex-direction:column; gap:10px;">
          <h4>SIMPAN &amp; PENGATURAN</h4>
          <p>Simpan atau hapus progres petualanganmu di browser kapan saja.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="btn-save-now" class="action-small-btn">💾 SIMPAN</button>
            <button id="btn-delete-save-menu" class="action-small-btn btn-danger" ${savedExists ? '' : 'disabled'}>🗑 HAPUS SIMPANAN</button>
            <button id="btn-back-title" class="action-small-btn" style="background:#4a3569;">🏠 LAYAR UTAMA</button>
            <button id="btn-exit-menu" class="action-small-btn" style="background:#3a3f5c;">🚪 KELUAR GAME</button>
          </div>
          <div id="save-status-msg" style="color:#54f09d; min-height:22px;"></div>
        </div>
      `;
      const msgEl = document.getElementById('save-status-msg');
      const delBtn = document.getElementById('btn-delete-save-menu');
      let confirmTimer = null;

      document.getElementById('btn-save-now').addEventListener('click', () => {
        const ok = saveGame();
        Audio.sfx(ok ? 'confirm' : 'cancel');
        msgEl.style.color = ok ? '#54f09d' : '#ff6b78';
        msgEl.textContent = ok
          ? '✔ Progres berhasil disimpan!'
          : '✖ Gagal menyimpan ke penyimpanan browser.';
        if (ok && delBtn) {
          delBtn.disabled = false;
          delBtn.textContent = '🗑 HAPUS SIMPANAN';
          delete delBtn.dataset.confirm;
        }
      });

      delBtn.addEventListener('click', () => {
        if (!delBtn.dataset.confirm) {
          delBtn.dataset.confirm = '1';
          delBtn.textContent = '⚠️ YAKIN? TEKAN LAGI';
          Audio.sfx('select');
          msgEl.style.color = '#ffd166';
          msgEl.textContent = 'Tekan sekali lagi untuk menghapus data simpanan secara permanen.';
          clearTimeout(confirmTimer);
          confirmTimer = setTimeout(() => {
            delete delBtn.dataset.confirm;
            delBtn.textContent = '🗑 HAPUS SIMPANAN';
          }, 4000);
          return;
        }
        clearTimeout(confirmTimer);
        const ok = deleteSave();
        Audio.sfx(ok ? 'cancel' : 'select');
        delete delBtn.dataset.confirm;
        delBtn.textContent = '🗑 HAPUS SIMPANAN';
        delBtn.disabled = !hasSave();
        msgEl.style.color = '#ff8fa3';
        msgEl.textContent = ok
          ? '✔ Data simpanan berhasil dihapus!'
          : '✖ Gagal menghapus simpanan.';
      });

      document.getElementById('btn-back-title').addEventListener('click', () => {
        closePauseMenu();
        returnToTitle();
      });

      document.getElementById('btn-exit-menu').addEventListener('click', () => {
        closePauseMenu();
        exitGame();
      });
    }
  }

  // ---------- SHOP MODAL ----------
  function openShop() {
    mode = 'shop';
    shopMode = 'buy';
    els.shopModal.classList.remove('hidden');
    els.shopFeedback.textContent = 'Pilih barang untuk dibeli atau dijual.';
    renderShop();
  }

  function closeShop() {
    els.shopModal.classList.add('hidden');
    if (mode !== 'shop') return;
    Audio.sfx('cancel');
    mode = 'explore';
    updateExploreHUD();
  }

  function renderShop() {
    els.shopGold.textContent = `🪙 ${state.hero.gold} G`;
    els.shopTabBuy.classList.toggle('active', shopMode === 'buy');
    els.shopTabSell.classList.toggle('active', shopMode === 'sell');
    els.shopList.innerHTML = '';

    if (shopMode === 'buy') {
      Data.SHOP_STOCK.forEach((id) => {
        const item = Data.ITEMS[id];
        const canAfford = state.hero.gold >= item.price;
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-name">${item.name}</span>
            <span class="item-desc">${item.desc}</span>
          </div>
          <button class="action-small-btn" ${canAfford ? '' : 'disabled'}>BELI (${item.price} G)</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          if (state.hero.gold < item.price) return;
          state.hero.gold -= item.price;
          addItem(id, 1);
          Audio.sfx('confirm');
          els.shopFeedback.textContent = `Berhasil membeli ${item.name}!`;
          updateExploreHUD();
          renderShop();
        });
        els.shopList.appendChild(row);
      });
    } else {
      const sellables = Object.entries(state.hero.inventory).filter(
        ([id, qty]) => qty > 0 && Data.ITEMS[id] && Data.ITEMS[id].type !== 'key'
      );
      if (sellables.length === 0) {
        els.shopList.innerHTML = '<div class="info-panel">Tidak ada barang yang bisa dijual di tasmu.</div>';
        return;
      }
      sellables.forEach(([id, qty]) => {
        const item = Data.ITEMS[id];
        const sellPrice = Math.max(5, Math.floor(item.price * 0.55));
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-name">${item.name} <b>x${qty}</b></span>
            <span class="item-desc">${item.desc}</span>
          </div>
          <button class="action-small-btn">JUAL (+${sellPrice} G)</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          state.hero.gold += sellPrice;
          state.hero.inventory[id]--;
          if (state.hero.inventory[id] <= 0) delete state.hero.inventory[id];
          Audio.sfx('confirm');
          els.shopFeedback.textContent = `Menjual ${item.name} seharga ${sellPrice} G!`;
          updateExploreHUD();
          renderShop();
        });
        els.shopList.appendChild(row);
      });
    }
  }

  // ---------- HELP MODAL & TITLE ----------
  function openHelp() {
    if (mode === 'help') return;
    prevModeBeforeHelp = mode;
    mode = 'help';
    if (prevModeBeforeHelp === 'title') {
      els.titleScreen.classList.add('hidden');
    }
    els.helpModal.style.zIndex = '999';
    els.helpModal.classList.remove('hidden');
    Audio.sfx('select');
  }

  function closeHelp() {
    els.helpModal.classList.add('hidden');
    if (prevModeBeforeHelp === 'title' && (!state || mode === 'help')) {
      els.titleScreen.classList.remove('hidden');
    }
    if (mode === 'help') {
      mode = prevModeBeforeHelp || (state ? 'explore' : 'title');
    }
    Audio.sfx('cancel');
  }

  function returnToTitle() {
    prologueActive = false;
    prologueShowHero = false;
    mode = 'title';
    els.exploreHud.classList.add('hidden');
    els.endScreen.classList.add('hidden');
    if (els.exitScreen) els.exitScreen.classList.add('hidden');
    els.dialogBox.classList.add('hidden');
    els.helpModal.classList.add('hidden');
    els.pauseMenu.classList.add('hidden');
    els.shopModal.classList.add('hidden');
    if (els.nicknameModal) els.nicknameModal.classList.add('hidden');
    els.titleScreen.classList.remove('hidden');
    updateContinueButton();
    Audio.playBGM('title');
  }

  function exitGame() {
    prologueActive = false;
    prologueShowHero = false;
    mode = 'exit';
    Audio.sfx('cancel');
    Audio.stopBGM();
    els.exploreHud.classList.add('hidden');
    els.titleScreen.classList.add('hidden');
    els.endScreen.classList.add('hidden');
    els.dialogBox.classList.add('hidden');
    els.helpModal.classList.add('hidden');
    els.pauseMenu.classList.add('hidden');
    els.shopModal.classList.add('hidden');
    if (els.nicknameModal) els.nicknameModal.classList.add('hidden');
    if (els.exitScreen) els.exitScreen.classList.remove('hidden');

    // Exit fullscreen & unlock orientation cleanly on mobile
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      screen.orientation?.unlock?.();
    } catch {
      // Ignore unsupported APIs
    }

    // Attempt to close window (works in installed PWA / popup windows)
    try {
      window.close();
    } catch {
      // Fallback stays on the clean Goodbye screen
    }
  }

  // ---------- RENDER EXPLORATION WORLD ----------
  function renderMinimap() {
    if (!els.minimapCanvas || !currentMap || !state) return;
    const mctx = els.minimapCanvas.getContext('2d');
    const W = els.minimapCanvas.width;
    const H = els.minimapCanvas.height;
    mctx.clearRect(0, 0, W, H);

    const rows = currentMap.layout;
    const mapH = rows.length;
    const mapW = rows[0].length;
    const cw = W / mapW;
    const ch = H / mapH;

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const c = rows[y][x];
        if (c === 'p' || c === 'r' || c === '=' || c === 'm') mctx.fillStyle = '#c4b49c';
        else if (c === '~' || c === 'b') mctx.fillStyle = currentMap.id === 'gua_kristal' ? '#48e5ff' : '#2ea3e0';
        else if (c === 'L') mctx.fillStyle = '#ff5714';
        else if (c === 'T' || c === '#' || c === 'W') mctx.fillStyle = '#1b3024';
        else if (c === 'R' || c === 'B' || c === 'O' || c === 'H' || c === 'D' || c === 'M') mctx.fillStyle = '#a84444';
        else if (c === 'G') mctx.fillStyle = '#e05348';
        else if (c === 'y' || c === 'n') mctx.fillStyle = '#d4a359';
        else if (c === '*' || c === '+') mctx.fillStyle = '#80ffdb';
        else if (c === 'P' || c === '>') mctx.fillStyle = '#66d9ff';
        else mctx.fillStyle = currentMap.id === 'gua_kristal' || currentMap.id === 'kastil_kegelapan' ? '#363352' : '#4a8f42';
        mctx.fillRect(x * cw, y * ch, Math.ceil(cw), Math.ceil(ch));
      }
    }

    // Chests (gold dots)
    (currentMap.chests || []).forEach((chest) => {
      if (state.openedChests[chest.id]) return;
      mctx.fillStyle = '#ffd166';
      mctx.fillRect(chest.x * cw, chest.y * ch, Math.max(3, cw), Math.max(3, ch));
    });

    // NPCs (cyan / red for bosses)
    getActiveNPCs().forEach((npc) => {
      mctx.fillStyle = npc.type === 'boss' ? '#ff2a55' : '#80ffdb';
      mctx.beginPath();
      mctx.arc((npc.x + 0.5) * cw, (npc.y + 0.5) * ch, npc.type === 'boss' ? 3.5 : 2.5, 0, Math.PI * 2);
      mctx.fill();
    });

    // Player (bright white-gold pulsing dot)
    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.arc((state.x + 0.5) * cw, (state.y + 0.5) * ch, 3.5, 0, Math.PI * 2);
    mctx.fill();
    mctx.strokeStyle = '#ffd166';
    mctx.lineWidth = 1.5;
    mctx.stroke();
  }

  function renderWorld() {
    if (!currentMap || !state) return;
    renderMinimap();

    if (R3D && R3D.isReady()) {
      const tx = move.active ? move.fromX + (move.toX - move.fromX) * move.progress : state.x;
      const ty = move.active ? move.fromY + (move.toY - move.fromY) * move.progress : state.y;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      R3D.renderWorld(currentMap, state, tx, ty, move.active);
      return;
    }

    const animFrame = Math.floor(frameTick / 20) % 4;
    const rows = currentMap.layout;
    const mapH = rows.length;
    const mapW = rows[0].length;

    // Interpolated player pixel coordinates
    const px = move.active
      ? (move.fromX + (move.toX - move.fromX) * move.progress) * TILE
      : state.x * TILE;
    const py = move.active
      ? (move.fromY + (move.toY - move.fromY) * move.progress) * TILE
      : state.y * TILE;

    // Camera centered on player, clamped to map edges
    let camX = px + TILE / 2 - canvas.width / 2;
    let camY = py + TILE / 2 - canvas.height / 2;
    camX = Math.max(0, Math.min(camX, Math.max(0, mapW * TILE - canvas.width)));
    camY = Math.max(0, Math.min(camY, Math.max(0, mapH * TILE - canvas.height)));

    ctx.fillStyle = '#090b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Tiles
    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const sx = Math.floor(x * TILE - camX);
        const sy = Math.floor(y * TILE - camY);
        if (sx + TILE < 0 || sy + TILE < 0 || sx > canvas.width || sy > canvas.height) continue;
        const tileName = Maps.getTileName(rows[y][x]);
        const tileCanvas = Sprites.makeTile(tileName, animFrame);
        ctx.drawImage(tileCanvas, sx, sy, TILE, TILE);
      }
    }

    // Draw Chests
    (currentMap.chests || []).forEach((chest) => {
      const sx = Math.floor(chest.x * TILE - camX);
      const sy = Math.floor(chest.y * TILE - camY);
      const opened = !!state.openedChests[chest.id];
      const sprite = Sprites.makeTile(opened ? 'chest_open' : 'chest_closed', 0);
      ctx.drawImage(sprite, sx, sy, TILE, TILE);
    });

    // Draw NPCs + Luna-style Nameplates
    getActiveNPCs().forEach((npc) => {
      const sx = Math.floor(npc.x * TILE - camX);
      const sy = Math.floor(npc.y * TILE - camY);
      Sprites.drawCharacter(ctx, sx - 5, sy - 10, TILE + 10, npc.style, npc.dir || 'down', 0);

      // Subtle MMORPG nameplate under NPC feet
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      const label = npc.name;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = 'rgba(10, 18, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(sx + TILE / 2 - tw / 2, sy + TILE - 6, tw, 15, 5);
      ctx.fill();
      ctx.fillStyle = npc.type === 'boss' ? '#ff758f' : '#e6f2ff';
      ctx.fillText(label, sx + TILE / 2, sy + TILE + 5);

      // Floating marker above key NPCs
      let marker = null;
      let markerColor = '#ffd166';
      if (npc.type === 'elder' && state.questId === 'talk_elder') marker = '!';
      else if (npc.type === 'shop') { marker = 'G'; markerColor = '#54f09d'; }
      else if (npc.type === 'inn') { marker = '♥'; markerColor = '#ff6b8b'; }
      else if (npc.type === 'boss') { marker = '☠'; markerColor = '#ff0054'; }

      if (marker) {
        const bob = Math.sin(frameTick * 0.1) * 3;
        ctx.font = 'bold 13px "Press Start 2P", monospace';
        ctx.fillStyle = '#000';
        ctx.fillText(marker, sx + TILE / 2 + 1, sy - 11 + bob + 1);
        ctx.fillStyle = markerColor;
        ctx.fillText(marker, sx + TILE / 2, sy - 11 + bob);
      }
      ctx.textAlign = 'left';
    });

    // Draw Chibi Hero + Nameplate
    const heroStep = move.active ? (move.progress < 0.5 ? 1 : 0) : 0;
    const hScreenX = Math.floor(px - camX);
    const hScreenY = Math.floor(py - camY);
    Sprites.drawCharacter(
      ctx,
      hScreenX - 5,
      hScreenY - 10,
      TILE + 10,
      'hero',
      state.dir,
      heroStep,
      state.hero.heroClass || 'knight',
      state.hero.gender || 'male'
    );

    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    const hName = state.hero.name || 'Kael';
    const hTw = ctx.measureText(hName).width + 12;
    ctx.fillStyle = 'rgba(18, 52, 118, 0.8)';
    ctx.beginPath();
    ctx.roundRect(hScreenX + TILE / 2 - hTw / 2, hScreenY - 22, hTw, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#ffe699';
    ctx.fillText(hName, hScreenX + TILE / 2, hScreenY - 11);
    ctx.textAlign = 'left';

    // Ambient Luna-style world particles (sun motes / crystal dust / embers)
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 83 + frameTick * (currentMap.id === 'kastil_kegelapan' ? 0.35 : 0.45)) % canvas.width);
      const my = currentMap.id === 'kastil_kegelapan'
        ? (canvas.height - ((i * 61 + frameTick * 0.9) % canvas.height))
        : ((i * 59 + Math.sin(frameTick * 0.03 + i) * 18) % canvas.height);
      const alpha = 0.25 + Math.abs(Math.sin(frameTick * 0.04 + i)) * 0.55;
      if (currentMap.id === 'kastil_kegelapan') {
        ctx.fillStyle = `rgba(255, 130, 40, ${alpha})`;
      } else if (currentMap.id === 'gua_kristal') {
        ctx.fillStyle = `rgba(128, 255, 219, ${alpha})`;
      } else {
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 195, 220, ${alpha})` : `rgba(255, 248, 175, ${alpha})`;
      }
      ctx.beginPath();
      ctx.arc(mx, my, i % 2 === 0 ? 2.6 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm sunlit bloom (overworld) or atmospheric dungeon vignette
    if (currentMap.id === 'gua_kristal' || currentMap.id === 'kastil_kegelapan') {
      const cx = px - camX + TILE / 2;
      const cy = py - camY + TILE / 2;
      const rad = ctx.createRadialGradient(cx, cy, 95, cx, cy, 380);
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(1, 'rgba(5,4,14,0.46)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const sun = ctx.createRadialGradient(80, 40, 20, 80, 40, 320);
      sun.addColorStop(0, 'rgba(255, 245, 190, 0.16)');
      sun.addColorStop(1, 'rgba(255, 245, 190, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  // ---------- PROLOGUE & TITLE CANVAS BACKGROUNDS ----------
  function renderPrologueScene() {
    if (R3D && R3D.isReady()) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      R3D.renderPrologue(prologueShowHero, state ? state.hero : null);
      return;
    }
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#090e26');
    grad.addColorStop(0.6, '#162554');
    grad.addColorStop(1, '#0b1024');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Floating magical fireflies / stars
    for (let i = 0; i < 40; i++) {
      const sx = (i * 89 + Math.floor(frameTick * 0.2)) % canvas.width;
      const sy = (i * 47 + Math.sin(frameTick * 0.03 + i) * 6 + canvas.height) % (canvas.height - 100);
      const alpha = 0.25 + Math.abs(Math.sin(frameTick * 0.04 + i)) * 0.7;
      ctx.fillStyle = i % 3 === 0 ? `rgba(128, 255, 219, ${alpha})` : `rgba(255, 218, 121, ${alpha})`;
      ctx.fillRect(sx, sy, 3, 3);
    }

    // Spotlight floor glow
    const spotY = 262;
    ctx.fillStyle = 'rgba(76, 201, 240, 0.16)';
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, spotY, prologueShowHero ? 155 : 95, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const bob = Math.sin(frameTick * 0.07) * 3;
    const elderX = prologueShowHero ? canvas.width / 2 - 115 : canvas.width / 2 - 48;
    Sprites.drawCharacter(ctx, elderX, 158 + bob, 96, 'elder', 'down', 0);

    // Elder nameplate
    ctx.font = 'bold 11px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.fillText('Tetua Aldric', elderX + 49, 146 + bob);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Tetua Aldric', elderX + 48, 145 + bob);

    // Show Hero sprite beside Elder after choosing nickname
    if (prologueShowHero && state) {
      const heroX = canvas.width / 2 + 25;
      Sprites.drawCharacter(
        ctx,
        heroX,
        162 - bob,
        92,
        'hero',
        'down',
        Math.floor(frameTick / 20) % 2,
        state.hero.heroClass || 'knight',
        state.hero.gender || 'male'
      );
      ctx.fillStyle = '#000';
      ctx.fillText(state.hero.name, heroX + 47, 150 - bob);
      ctx.fillStyle = '#80ffdb';
      ctx.fillText(state.hero.name, heroX + 46, 149 - bob);
    }
    ctx.textAlign = 'left';
  }

  function renderTitleBackground() {
    if (R3D && R3D.isReady()) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      R3D.renderTitle();
      return;
    }
    // Luna Online inspired sunlit sky, giant fantasy tree & 4 chibi heroes!
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#2b95e8');
    sky.addColorStop(0.5, '#8ee0ff');
    sky.addColorStop(0.65, '#d2f8d2');
    sky.addColorStop(0.66, '#5ab84a');
    sky.addColorStop(1, '#266b2d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 210 + frameTick * 0.25) % (canvas.width + 160)) - 80;
      const cy = 74 + (i % 2) * 34;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.arc(cx + 26, cy - 8, 34, 0, Math.PI * 2);
      ctx.arc(cx + 56, cy + 2, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // Giant fantasy tree canopy overhead + trunks
    ctx.fillStyle = '#8c5a32';
    ctx.fillRect(105, 110, 38, 220);
    ctx.fillRect(525, 110, 38, 220);
    const canopy = ctx.createRadialGradient(canvas.width / 2, 40, 30, canvas.width / 2, 40, 370);
    canopy.addColorStop(0, '#ffe66d');
    canopy.addColorStop(0.3, '#88d948');
    canopy.addColorStop(1, '#2b7a2f');
    ctx.fillStyle = canopy;
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, 20, 410, 125, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rolling sunlit meadow hills
    ctx.fillStyle = '#72cc5a';
    ctx.beginPath();
    ctx.ellipse(160, 330, 230, 65, 0, Math.PI, 0);
    ctx.ellipse(520, 330, 230, 65, 0, Math.PI, 0);
    ctx.fill();

    // 4 cute chibi heroes standing in the valley (just like Luna Online!)
    const bob = Math.sin(frameTick * 0.06) * 2;
    Sprites.drawCharacter(ctx, 72, 305 + bob, 90, 'knight', 'down', 0, 'knight', 'male');
    Sprites.drawCharacter(ctx, 165, 315 - bob, 88, 'elf', 'down', 0, 'elf', 'female');
    Sprites.drawCharacter(ctx, 430, 315 + bob, 88, 'mage', 'down', 0, 'mage', 'female');
    Sprites.drawCharacter(ctx, 515, 305 - bob, 90, 'ninja', 'down', 0, 'ninja', 'male');

    // Floating golden light motes
    for (let i = 0; i < 22; i++) {
      const sx = (i * 87 + frameTick * 0.35) % canvas.width;
      const sy = (i * 51 + Math.sin(frameTick * 0.04 + i) * 10) % canvas.height;
      const alpha = 0.35 + Math.abs(Math.sin(frameTick * 0.05 + i)) * 0.6;
      ctx.fillStyle = `rgba(255, 245, 175, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 2) + 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---------- MAIN LOOP ----------
  function loop() {
    frameTick++;

    if (mode === 'explore') {
      if (move.active) {
        move.progress += move.speed;
        if (move.progress >= 1) {
          onStepComplete();
        }
      } else {
        if (keys.up) tryMove('up');
        else if (keys.down) tryMove('down');
        else if (keys.left) tryMove('left');
        else if (keys.right) tryMove('right');
      }
      renderWorld();
    } else if (mode === 'dialog' || mode === 'pause' || mode === 'shop' || mode === 'help' || mode === 'nickname') {
      if (prologueActive) renderPrologueScene();
      else if (state && currentMap) renderWorld();
      else renderTitleBackground();

      if (mode === 'dialog' && dialogCurrent) {
        if (dialogCharIndex < dialogCurrent.text.length) {
          dialogTypeTimer++;
          if (dialogTypeTimer >= 1) {
            dialogTypeTimer = 0;
            dialogCharIndex += 2;
            if (dialogCharIndex > dialogCurrent.text.length) {
              dialogCharIndex = dialogCurrent.text.length;
            }
            els.dialogText.textContent = dialogCurrent.text.slice(0, dialogCharIndex);
            if (dialogCharIndex >= dialogCurrent.text.length) {
              if (dialogQueue.length === 0 && dialogChoices) {
                renderDialogChoices();
              } else {
                els.dialogNext.classList.remove('hidden');
              }
            }
          }
        }
      }
    } else if (mode === 'battle') {
      Battle.render(ctx, canvas.width, canvas.height);
    } else {
      renderTitleBackground();
    }

    requestAnimationFrame(loop);
  }

  // ---------- INPUT & EVENT BINDING ----------
  function bindEvents() {
    Battle.bindDOM();

    // ---------- UNIFIED MENU & ACTION NAVIGATION (KEYBOARD + GAMEPAD) ----------
    function moveSelection(selector, delta) {
      const items = [...document.querySelectorAll(selector)].filter(
        (el) => !el.disabled && !el.classList.contains('hidden')
      );
      if (items.length === 0) return;
      let idx = items.findIndex((el) => el.classList.contains('active') || el.classList.contains('selected'));
      if (idx < 0) idx = 0;
      const cls = items[0].classList.contains('dialog-choice-btn') ? 'selected' : 'active';
      items.forEach((el) => el.classList.remove(cls));
      const next = (idx + delta + items.length) % items.length;
      items[next].classList.add(cls);
      Audio.sfx('select');
    }

    function handleNavDirection(dir) {
      if (mode === 'title') {
        if (dir === 'up' || dir === 'left') moveSelection('#title-screen .menu-choice', -1);
        else if (dir === 'down' || dir === 'right') moveSelection('#title-screen .menu-choice', 1);
      } else if (mode === 'dialog' && !els.dialogChoices.classList.contains('hidden')) {
        if (dir === 'up' || dir === 'left') moveSelection('#dialog-choices .dialog-choice-btn', -1);
        else if (dir === 'down' || dir === 'right') moveSelection('#dialog-choices .dialog-choice-btn', 1);
      } else if (mode === 'battle') {
        const subBox = document.getElementById('battle-sub-cmds');
        if (subBox && !subBox.classList.contains('hidden')) {
          if (dir === 'up' || dir === 'left') moveSelection('#battle-sub-cmds .sub-cmd-btn', -1);
          else if (dir === 'down' || dir === 'right') moveSelection('#battle-sub-cmds .sub-cmd-btn', 1);
        } else {
          if (dir === 'left') moveSelection('#battle-main-cmds .cmd-btn', -1);
          else if (dir === 'right') moveSelection('#battle-main-cmds .cmd-btn', 1);
          else if (dir === 'up') moveSelection('#battle-main-cmds .cmd-btn', -2);
          else if (dir === 'down') moveSelection('#battle-main-cmds .cmd-btn', 2);
        }
      } else if (mode === 'nickname') {
        const classList = ['knight', 'elf', 'ninja', 'mage'];
        if (dir === 'left' || dir === 'right') {
          const idx = classList.indexOf(selectedHeroClass);
          const nextIdx = (idx + (dir === 'right' ? 1 : -1) + classList.length) % classList.length;
          selectedHeroClass = classList[nextIdx];
          document.querySelectorAll('#class-picker .class-card').forEach((c) => {
            c.classList.toggle('active', c.dataset.class === selectedHeroClass);
          });
          Audio.sfx('select');
        } else if (dir === 'up' || dir === 'down') {
          selectedHeroGender = selectedHeroGender === 'male' ? 'female' : 'male';
          document.querySelectorAll('#gender-picker .gender-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.gender === selectedHeroGender);
          });
          renderClassPreviews();
          Audio.sfx('select');
        }
      } else if (mode === 'end') {
        if (dir === 'up' || dir === 'left') moveSelection('#end-screen .menu-choice', -1);
        else if (dir === 'down' || dir === 'right') moveSelection('#end-screen .menu-choice', 1);
      }
    }

    function handlePrimaryAction() {
      if (mode === 'title') {
        const activeBtn = document.querySelector('#title-screen .menu-choice.active:not(:disabled)') || els.btnNewGame;
        activeBtn.click();
      } else if (mode === 'dialog') {
        if (!els.dialogChoices.classList.contains('hidden')) {
          const sel = document.querySelector('#dialog-choices .dialog-choice-btn.selected') ||
            document.querySelector('#dialog-choices .dialog-choice-btn');
          if (sel) sel.click();
        } else {
          interact();
        }
      } else if (mode === 'battle') {
        const subBox = document.getElementById('battle-sub-cmds');
        if (subBox && !subBox.classList.contains('hidden')) {
          const sel = subBox.querySelector('.sub-cmd-btn.selected:not(:disabled)') ||
            subBox.querySelector('.sub-cmd-btn:not(:disabled)');
          if (sel) sel.click();
        } else {
          const sel = document.querySelector('#battle-main-cmds .cmd-btn.selected:not(:disabled)') ||
            document.querySelector('#battle-main-cmds .cmd-btn:not(:disabled)');
          if (sel) sel.click();
        }
      } else if (mode === 'explore') {
        interact();
      } else if (mode === 'end') {
        const activeBtn = document.querySelector('#end-screen .menu-choice.active') || els.btnEndReload;
        activeBtn.click();
      } else if (mode === 'exit') {
        if (els.btnReenterGame) els.btnReenterGame.click();
      } else if (mode === 'nickname') {
        confirmNickname(els.nicknameInput.value);
      } else if (mode === 'help') {
        closeHelp();
      }
    }

    function handleSecondaryAction() {
      if (mode === 'explore') openPauseMenu();
      else if (mode === 'pause') closePauseMenu();
      else if (mode === 'shop') closeShop();
      else if (mode === 'help') closeHelp();
      else if (mode === 'nickname') returnToTitle();
      else if (mode === 'dialog') advanceDialog();
      else if (mode === 'battle') {
        const subBox = document.getElementById('battle-sub-cmds');
        if (subBox && !subBox.classList.contains('hidden')) {
          const btns = subBox.querySelectorAll('.sub-cmd-btn');
          if (btns.length > 0) btns[btns.length - 1].click();
        }
      }
    }

    window.addEventListener('keydown', (e) => {
      Audio.unlock();
      // While typing nickname, allow Escape to cancel and arrows to navigate if input is not focused
      if (document.activeElement && document.activeElement.tagName === 'INPUT') {
        if (e.key === 'Escape' && mode === 'nickname') {
          e.preventDefault();
          returnToTitle();
        }
        return;
      }
      const k = e.key.toLowerCase();

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }

      if (k === 'arrowup' || k === 'w') {
        if (!keys.up) handleNavDirection('up');
        keys.up = true;
      }
      if (k === 'arrowdown' || k === 's') {
        if (!keys.down) handleNavDirection('down');
        keys.down = true;
      }
      if (k === 'arrowleft' || k === 'a') {
        if (!keys.left) handleNavDirection('left');
        keys.left = true;
      }
      if (k === 'arrowright' || k === 'd') {
        if (!keys.right) handleNavDirection('right');
        keys.right = true;
      }

      if (k === 'enter' || k === ' ' || k === 'z') {
        handlePrimaryAction();
      } else if (k === 'escape' || k === 'm' || k === 'x') {
        handleSecondaryAction();
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') keys.up = false;
      if (k === 'arrowdown' || k === 's') keys.down = false;
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      if (k === 'arrowright' || k === 'd') keys.right = false;
    });

    // Click dialog box to advance
    els.dialogBox.addEventListener('click', (e) => {
      if (e.target.classList.contains('dialog-choice-btn')) return;
      advanceDialog();
    });

    if (els.nicknameForm) {
      els.nicknameForm.addEventListener('submit', (e) => {
        e.preventDefault();
        Audio.unlock();
        confirmNickname(els.nicknameInput.value);
      });
    }
    if (els.btnCancelNickname) {
      els.btnCancelNickname.addEventListener('click', () => {
        Audio.unlock();
        Audio.sfx('cancel');
        returnToTitle();
      });
    }
    document.querySelectorAll('#gender-picker .gender-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.unlock();
        Audio.sfx('select');
        selectedHeroGender = btn.dataset.gender || 'male';
        document.querySelectorAll('#gender-picker .gender-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderClassPreviews();
      });
    });
    document.querySelectorAll('#class-picker .class-card').forEach((card) => {
      card.addEventListener('click', () => {
        Audio.unlock();
        Audio.sfx('select');
        selectedHeroClass = card.dataset.class || 'knight';
        document.querySelectorAll('#class-picker .class-card').forEach((c) => {
          c.classList.toggle('active', c === card);
        });
      });
    });

    // Title buttons
    els.btnNewGame.addEventListener('click', startNewGame);
    els.btnContinue.addEventListener('click', continueGame);
    els.btnTitleHelp.addEventListener('click', openHelp);

    let titleDelTimer = null;
    if (els.btnDeleteSave) {
      els.btnDeleteSave.addEventListener('click', () => {
        Audio.unlock();
        if (!els.btnDeleteSave.dataset.confirm) {
          els.btnDeleteSave.dataset.confirm = '1';
          els.btnDeleteSave.textContent = '▶ YAKIN HAPUS? TEKAN LAGI';
          Audio.sfx('select');
          clearTimeout(titleDelTimer);
          titleDelTimer = setTimeout(() => {
            if (els.btnDeleteSave.dataset.confirm) {
              delete els.btnDeleteSave.dataset.confirm;
              els.btnDeleteSave.textContent = '▶ HAPUS SIMPANAN';
            }
          }, 4000);
          return;
        }
        clearTimeout(titleDelTimer);
        deleteSave();
        Audio.sfx('cancel');
        if (navigator.vibrate) navigator.vibrate(25);
        showZoneBanner('🗑 SIMPANAN DIHAPUS', 'Data petualangan lama telah dibersihkan.');
      });
    }

    if (els.btnExitGame) {
      els.btnExitGame.addEventListener('click', () => {
        Audio.unlock();
        exitGame();
      });
    }
    if (els.btnReenterGame) {
      els.btnReenterGame.addEventListener('click', () => {
        Audio.unlock();
        Audio.sfx('confirm');
        returnToTitle();
      });
    }

    // Top HUD buttons
    els.btnAudio.addEventListener('click', () => {
      Audio.unlock();
      const on = Audio.toggle();
      els.btnAudio.textContent = on ? '🔊' : '🔇';
    });
    els.btnMenu.addEventListener('click', () => {
      if (mode === 'explore') openPauseMenu();
      else if (mode === 'pause') closePauseMenu();
    });
    els.btnHelp.addEventListener('click', () => {
      if (mode === 'help') closeHelp();
      else openHelp();
    });
    async function enterLandscapeFullscreen() {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen?.();
        }
      } catch {
        // Ignore if unsupported
      }
      try {
        await screen.orientation?.lock?.('landscape');
      } catch {
        // Ignore if browser blocks orientation lock
      }
    }

    if (els.btnFullscreen) {
      els.btnFullscreen.addEventListener('click', () => {
        Audio.unlock();
        if (!document.fullscreenElement) {
          enterLandscapeFullscreen();
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }

    if (els.btnForceLandscape) {
      els.btnForceLandscape.addEventListener('click', async () => {
        Audio.unlock();
        Audio.sfx('confirm');
        await enterLandscapeFullscreen();
        // If device still stays portrait (e.g. iOS Safari), allow continuing cleanly
        setTimeout(() => {
          if (window.innerHeight > window.innerWidth) {
            document.body.classList.add('allow-portrait');
          }
        }, 450);
      });
    }

    if (els.btnStayPortrait) {
      els.btnStayPortrait.addEventListener('click', () => {
        Audio.unlock();
        Audio.sfx('select');
        document.body.classList.add('allow-portrait');
      });
    }

    // Mobile quick dock buttons
    if (els.btnMobileMenu) {
      els.btnMobileMenu.addEventListener('click', () => {
        Audio.unlock();
        if (navigator.vibrate) navigator.vibrate(10);
        if (mode === 'explore') openPauseMenu();
        else if (mode === 'pause') closePauseMenu();
      });
    }
    if (els.btnMobileSave) {
      els.btnMobileSave.addEventListener('click', () => {
        Audio.unlock();
        if (!state || mode !== 'explore') return;
        const ok = saveGame();
        if (navigator.vibrate) navigator.vibrate(15);
        Audio.sfx(ok ? 'confirm' : 'cancel');
        showZoneBanner(ok ? '✔ TERSIMPAN!' : '✖ GAGAL SIMPAN', ok ? 'Progres petualanganmu aman.' : 'Cek penyimpanan browser.');
      });
    }

    // Tap directly on canvas to interact / advance dialog
    canvas.addEventListener('pointerdown', () => {
      Audio.unlock();
      if (mode === 'dialog') {
        advanceDialog();
      } else if (mode === 'explore' && !move.active) {
        interact();
      }
    });

    // Pause tabs
    document.querySelectorAll('#pause-menu .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.sfx('select');
        pauseTab = btn.dataset.tab;
        renderPauseMenu();
      });
    });
    els.btnClosePause.addEventListener('click', closePauseMenu);

    // Shop tabs
    els.shopTabBuy.addEventListener('click', () => {
      Audio.sfx('select');
      shopMode = 'buy';
      renderShop();
    });
    els.shopTabSell.addEventListener('click', () => {
      Audio.sfx('select');
      shopMode = 'sell';
      renderShop();
    });
    els.btnCloseShop.addEventListener('click', closeShop);

    // Help close (button + backdrop tap)
    els.btnCloseHelp.addEventListener('click', closeHelp);
    els.helpModal.addEventListener('click', (e) => {
      if (e.target === els.helpModal) closeHelp();
    });
    els.pauseMenu.addEventListener('click', (e) => {
      if (e.target === els.pauseMenu) closePauseMenu();
    });
    els.shopModal.addEventListener('click', (e) => {
      if (e.target === els.shopModal) closeShop();
    });

    // End screen buttons
    els.btnEndReload.addEventListener('click', () => {
      Audio.sfx('confirm');
      if (state.flags.malakorDefeated) {
        // Post-victory free roam
        els.endScreen.classList.add('hidden');
        els.exploreHud.classList.remove('hidden');
        mode = 'explore';
        loadMap('desa_eldoria', 9, 8, 'down', true);
      } else {
        // Revive in Desa Eldoria with full HP/MP
        state.hero.hp = state.hero.maxHp;
        state.hero.mp = state.hero.maxMp;
        els.endScreen.classList.add('hidden');
        els.exploreHud.classList.remove('hidden');
        mode = 'explore';
        loadMap('desa_eldoria', 9, 10, 'up', true);
        updateExploreHUD();
      }
    });
    els.btnEndTitle.addEventListener('click', () => {
      Audio.sfx('select');
      returnToTitle();
    });

    // Smooth Touch + Pointer Analog / D-Pad (tap arrows OR drag from center knob)
    const dpadBtns = {
      up: document.querySelector('.pad-btn[data-dir="up"]'),
      down: document.querySelector('.pad-btn[data-dir="down"]'),
      left: document.querySelector('.pad-btn[data-dir="left"]'),
      right: document.querySelector('.pad-btn[data-dir="right"]')
    };

    let activeDpadDir = null;
    let dpadActive = false;
    let dpadTouchId = null;
    let navRepeatTimer = null;

    function stopNavRepeat() {
      if (navRepeatTimer) {
        clearInterval(navRepeatTimer);
        navRepeatTimer = null;
      }
    }

    function setKnobPosition(kx, ky) {
      if (!els.analogKnob) return;
      els.analogKnob.style.transform = `translate(${kx}px, ${ky}px)`;
    }

    function setDpadDirection(dir) {
      if (activeDpadDir === dir) return;
      keys.up = keys.down = keys.left = keys.right = false;
      Object.values(dpadBtns).forEach((b) => b && b.classList.remove('pressed'));
      stopNavRepeat();
      activeDpadDir = dir;
      if (dir) {
        keys[dir] = true;
        if (dpadBtns[dir]) dpadBtns[dir].classList.add('pressed');
        if (navigator.vibrate) navigator.vibrate(8);
        handleNavDirection(dir);
        if (mode !== 'explore') {
          navRepeatTimer = setInterval(() => {
            if (activeDpadDir && mode !== 'explore') handleNavDirection(activeDpadDir);
          }, 280);
        }
      }
    }

    function updateAnalogFromPoint(clientX, clientY) {
      const rect = els.touchDpad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const maxR = Math.min(rect.width, rect.height) * 0.24;

      if (dist > 0) {
        const clamped = Math.min(dist, maxR);
        setKnobPosition((dx / dist) * clamped, (dy / dist) * clamped);
      } else {
        setKnobPosition(0, 0);
      }

      if (dist < 11) {
        setDpadDirection(null);
        return;
      }
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      setDpadDirection(dir);
    }

    function resetAnalog() {
      dpadActive = false;
      dpadTouchId = null;
      setKnobPosition(0, 0);
      setDpadDirection(null);
    }

    if (els.touchDpad) {
      // Touch events (primary on mobile Android/iOS browsers)
      els.touchDpad.addEventListener('touchstart', (e) => {
        e.preventDefault();
        Audio.unlock();
        const t = e.changedTouches[0];
        if (!t) return;
        dpadActive = true;
        dpadTouchId = t.identifier;
        updateAnalogFromPoint(t.clientX, t.clientY);
      }, { passive: false });

      els.touchDpad.addEventListener('touchmove', (e) => {
        if (!dpadActive) return;
        e.preventDefault();
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === dpadTouchId) {
            updateAnalogFromPoint(e.touches[i].clientX, e.touches[i].clientY);
            break;
          }
        }
      }, { passive: false });

      const onTouchEnd = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === dpadTouchId) {
            resetAnalog();
            break;
          }
        }
      };
      els.touchDpad.addEventListener('touchend', onTouchEnd, { passive: false });
      els.touchDpad.addEventListener('touchcancel', onTouchEnd, { passive: false });

      // Mouse fallback for desktop testing
      els.touchDpad.addEventListener('mousedown', (e) => {
        e.preventDefault();
        Audio.unlock();
        dpadActive = true;
        updateAnalogFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', (e) => {
        if (!dpadActive || dpadTouchId !== null) return;
        updateAnalogFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', () => {
        if (!dpadActive || dpadTouchId !== null) return;
        resetAnalog();
      });
    }

    const bindActionBtn = (id, fn) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      let handledTouch = false;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handledTouch = true;
        btn.classList.add('pressed');
        Audio.unlock();
        if (navigator.vibrate) navigator.vibrate(12);
        fn();
      }, { passive: false });
      btn.addEventListener('touchend', () => btn.classList.remove('pressed'));
      btn.addEventListener('touchcancel', () => btn.classList.remove('pressed'));
      btn.addEventListener('mousedown', (e) => {
        if (handledTouch) {
          handledTouch = false;
          return;
        }
        e.preventDefault();
        btn.classList.add('pressed');
        Audio.unlock();
        fn();
      });
      btn.addEventListener('mouseup', () => btn.classList.remove('pressed'));
      btn.addEventListener('mouseleave', () => btn.classList.remove('pressed'));
    };

    bindActionBtn('btn-action-a', handlePrimaryAction);
    bindActionBtn('btn-action-b', handleSecondaryAction);
  }

  function init() {
    if (R3D) {
      R3D.init(document.getElementById('canvas-3d'));
    }
    if (Sprites && Sprites.onReady) {
      Sprites.onReady(() => {
        if (mode === 'nickname') renderClassPreviews();
        if (state) {
          lastAvatarKey = null;
          updateExploreHUD();
        }
      });
    }
    updateContinueButton();
    bindEvents();
    requestAnimationFrame(loop);
  }

  // Expose debug/test helper cleanly if needed
  return { init, getState: () => state, getMode: () => mode };
})();

window.addEventListener('DOMContentLoaded', () => {
  window.RPG.Game.init();
});
