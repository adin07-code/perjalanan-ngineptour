/* =========================================================
   PERJALANAN NGINEPTOUR — Turn-Based Classic JRPG Battle System
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Battle = (function () {
  const Data = window.RPG.Data;
  const Sprites = window.RPG.Sprites;
  const Audio = window.RPG.Audio;
  const R3D = window.RPG.Renderer3D;

  let active = false;
  let state = null;
  let onEndCallback = null;
  let animTick = 0;

  // DOM refs
  const els = {};
  function bindDOM() {
    els.ui = document.getElementById('battle-ui');
    els.enemyName = document.getElementById('battle-enemy-name');
    els.enemyLv = document.getElementById('battle-enemy-lv');
    els.enemyHpBar = document.getElementById('battle-enemy-hp-bar');
    els.enemyHpText = document.getElementById('battle-enemy-hp-text');
    els.heroName = document.getElementById('b-hero-name');
    els.heroLv = document.getElementById('b-hero-lv');
    els.heroStatus = document.getElementById('b-hero-status');
    els.hpBar = document.getElementById('b-hp-bar');
    els.hpText = document.getElementById('b-hp-text');
    els.mpBar = document.getElementById('b-mp-bar');
    els.mpText = document.getElementById('b-mp-text');
    els.msg = document.getElementById('battle-message');
    els.mainCmds = document.getElementById('battle-main-cmds');
    els.subCmds = document.getElementById('battle-sub-cmds');

    els.mainCmds.querySelectorAll('.cmd-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleMainCmd(btn.dataset.cmd));
    });
  }

  function start(hero, enemyId, bgType, onEnd) {
    const template = Data.ENEMIES[enemyId];
    if (!template) return;

    active = true;
    onEndCallback = onEnd;
    animTick = 0;

    state = {
      hero,
      bgType: bgType || 'forest',
      enemy: {
        ...template,
        hp: template.maxHp,
        stunned: false,
        charging: false
      },
      phase: 'player', // player | busy | ended
      defending: false,
      barrierTurns: 0,
      enemyShake: 0,
      enemyFlash: 0,
      heroShake: 0,
      slashEffect: 0,
      magicEffect: null, // { color, timer }
      floaters: [], // { text, x, y, color, life }
      particles: []
    };

    els.ui.classList.remove('hidden');
    showMainCmds();
    setMessage(`${state.enemy.isBoss ? '⚠️ BOSS: ' : ''}${state.enemy.name} menghadang jalanmu!`);
    syncUI();

    if (R3D && R3D.isReady()) {
      R3D.setupBattleScene(state.bgType, hero, enemyId);
    }

    Audio.playBGM(state.enemy.isBoss ? 'boss' : 'battle');
  }

  function setMessage(text) {
    els.msg.textContent = text;
  }

  function spawnFloater(text, x, y, color) {
    state.floaters.push({ text, x, y, color, life: 52 });
  }

  function spawnParticles(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 3.5;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 4 + Math.random() * 4,
        color,
        life: 24 + Math.random() * 14
      });
    }
  }

  function syncUI() {
    if (!state) return;
    const { hero, enemy } = state;

    els.enemyName.textContent = enemy.name;
    els.enemyLv.textContent = `LV ${enemy.lv}`;
    const ePct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    els.enemyHpBar.style.width = `${ePct}%`;
    els.enemyHpText.textContent = `${Math.max(0, enemy.hp)} / ${enemy.maxHp}`;

    els.heroName.textContent = hero.name;
    els.heroLv.textContent = `LV ${hero.lv}`;
    const hpPct = Math.max(0, (hero.hp / hero.maxHp) * 100);
    const mpPct = Math.max(0, (hero.mp / hero.maxMp) * 100);
    els.hpBar.style.width = `${hpPct}%`;
    els.hpBar.classList.toggle('low', hpPct < 30);
    els.hpText.textContent = `${hero.hp}/${hero.maxHp}`;
    els.mpBar.style.width = `${mpPct}%`;
    els.mpText.textContent = `${hero.mp}/${hero.maxMp}`;

    if (state.barrierTurns > 0) {
      els.heroStatus.textContent = `PERISAI (${state.barrierTurns})`;
      els.heroStatus.classList.remove('hidden');
    } else if (state.defending) {
      els.heroStatus.textContent = 'BERTAHAN';
      els.heroStatus.classList.remove('hidden');
    } else {
      els.heroStatus.classList.add('hidden');
    }

    // Disable flee on bosses
    const fleeBtn = els.mainCmds.querySelector('[data-cmd="flee"]');
    if (fleeBtn) fleeBtn.disabled = !!enemy.isBoss || state.phase !== 'player';

    els.mainCmds.querySelectorAll('.cmd-btn').forEach((btn) => {
      if (btn.dataset.cmd !== 'flee') {
        btn.disabled = state.phase !== 'player';
      }
    });
  }

  function showMainCmds() {
    els.subCmds.classList.add('hidden');
    els.mainCmds.classList.remove('hidden');
    const btns = [...els.mainCmds.querySelectorAll('.cmd-btn')];
    btns.forEach((b) => b.classList.remove('selected'));
    if (btns[0]) btns[0].classList.add('selected');
    syncUI();
  }

  function handleMainCmd(cmd) {
    if (!active || state.phase !== 'player') return;
    Audio.sfx('select');

    if (cmd === 'attack') {
      playerAttack();
    } else if (cmd === 'magic') {
      openMagicMenu();
    } else if (cmd === 'item') {
      openItemMenu();
    } else if (cmd === 'defend') {
      playerDefend();
    } else if (cmd === 'flee') {
      playerFlee();
    }
  }

  function openMagicMenu() {
    const hero = state.hero;
    const unlocked = Data.SPELLS.filter((s) => hero.lv >= s.unlockLv);
    els.mainCmds.classList.add('hidden');
    els.subCmds.classList.remove('hidden');
    els.subCmds.innerHTML = '';

    unlocked.forEach((spell) => {
      const btn = document.createElement('button');
      btn.className = 'sub-cmd-btn';
      btn.disabled = hero.mp < spell.mp;
      btn.innerHTML = `<span>✨ ${spell.name}</span><span>${spell.mp} MP</span>`;
      btn.title = spell.desc;
      btn.addEventListener('click', () => playerCastSpell(spell));
      els.subCmds.appendChild(btn);
    });

    const back = document.createElement('button');
    back.className = 'sub-cmd-btn';
    back.innerHTML = `<span>◀ Kembali</span><span></span>`;
    back.addEventListener('click', () => {
      Audio.sfx('cancel');
      showMainCmds();
    });
    els.subCmds.appendChild(back);
    const firstEnabled = els.subCmds.querySelector('.sub-cmd-btn:not(:disabled)');
    if (firstEnabled) firstEnabled.classList.add('selected');
  }

  function openItemMenu() {
    const hero = state.hero;
    const usable = Object.entries(hero.inventory)
      .filter(([id, qty]) => qty > 0 && Data.ITEMS[id] && Data.ITEMS[id].usableInBattle);

    els.mainCmds.classList.add('hidden');
    els.subCmds.classList.remove('hidden');
    els.subCmds.innerHTML = '';

    if (usable.length === 0) {
      const empty = document.createElement('div');
      empty.style.padding = '8px';
      empty.style.color = '#a8b5d6';
      empty.textContent = 'Tidak ada item pertarungan.';
      els.subCmds.appendChild(empty);
    } else {
      usable.forEach(([id, qty]) => {
        const item = Data.ITEMS[id];
        const btn = document.createElement('button');
        btn.className = 'sub-cmd-btn';
        btn.innerHTML = `<span>🧪 ${item.name}</span><span>x${qty}</span>`;
        btn.title = item.desc;
        btn.addEventListener('click', () => playerUseItem(item));
        els.subCmds.appendChild(btn);
      });
    }

    const back = document.createElement('button');
    back.className = 'sub-cmd-btn';
    back.innerHTML = `<span>◀ Kembali</span><span></span>`;
    back.addEventListener('click', () => {
      Audio.sfx('cancel');
      showMainCmds();
    });
    els.subCmds.appendChild(back);
    const firstEnabled = els.subCmds.querySelector('.sub-cmd-btn:not(:disabled)');
    if (firstEnabled) firstEnabled.classList.add('selected');
  }

  function getHeroAtk() {
    const h = state.hero;
    const w = Data.ITEMS[h.weapon];
    const pet = (Data.PETS || []).find((p) => p.id === h.pet);
    return h.atk + (w ? w.atk : 0) + (pet && pet.bonusAtk ? pet.bonusAtk : 0);
  }

  function getHeroDef() {
    const h = state.hero;
    const a = Data.ITEMS[h.armor];
    const pet = (Data.PETS || []).find((p) => p.id === h.pet);
    let def = h.def + (a ? a.def : 0) + (pet && pet.bonusDef ? pet.bonusDef : 0);
    if (state.barrierTurns > 0) def = Math.floor(def * 1.65);
    return def;
  }

  function lockTurn() {
    state.phase = 'busy';
    state.defending = false;
    showMainCmds();
  }

  function playerAttack() {
    lockTurn();
    const atk = getHeroAtk();
    const crit = Math.random() < 0.16;
    const raw = atk * (0.92 + Math.random() * 0.2) - state.enemy.def * 0.45;
    const dmg = Math.max(4, Math.floor(raw * (crit ? 1.65 : 1)));

    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
    state.enemyShake = 16;
    state.enemyFlash = 10;
    state.slashEffect = 14;
    if (R3D && R3D.isReady()) R3D.triggerBattleBurst(true, crit ? 0xffd166 : 0xffffff, 'slash');
    spawnParticles(336, 175, crit ? '#ffd166' : '#ffffff', crit ? 22 : 12);
    spawnFloater(crit ? `CRIT -${dmg}!` : `-${dmg}`, 336, 130, crit ? '#ffd166' : '#ff6b78');
    Audio.sfx(crit ? 'crit' : 'hit');
    if (navigator.vibrate) navigator.vibrate(crit ? [25, 30, 35] : 18);

    setMessage(
      crit
        ? `Serangan Kritis! ${state.hero.name} menebas ${state.enemy.name} sebesar ${dmg} damage!`
        : `${state.hero.name} menyerang ${state.enemy.name} sebesar ${dmg} damage!`
    );
    syncUI();

    setTimeout(() => afterPlayerAction(), 850);
  }

  function playerCastSpell(spell) {
    lockTurn();
    state.hero.mp -= spell.mp;

    if (spell.type === 'heal') {
      const amt = Math.floor(spell.power + state.hero.lv * 10);
      const before = state.hero.hp;
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + amt);
      const gained = state.hero.hp - before;
      Audio.sfx('heal');
      if (R3D && R3D.isReady()) R3D.triggerBattleBurst(false, 0x54f09d, 'heal');
      spawnParticles(140, 260, '#54f09d', 16);
      spawnFloater(`+${gained} HP`, 140, 225, '#54f09d');
      setMessage(`${state.hero.name} merapal ${spell.name}! Memulihkan ${gained} HP!`);
      syncUI();
      setTimeout(() => afterPlayerAction(), 850);
      return;
    }

    if (spell.type === 'buff') {
      state.barrierTurns = spell.turns;
      Audio.sfx('magic');
      spawnParticles(140, 260, '#4cc9f0', 18);
      spawnFloater('PERISAI AKTIF!', 140, 225, '#4cc9f0');
      setMessage(`${state.hero.name} merapal ${spell.name}! Pertahanan meningkat drastis!`);
      syncUI();
      setTimeout(() => afterPlayerAction(), 850);
      return;
    }

    // Attack spell
    const atk = getHeroAtk();
    const defFactor = spell.pierce ? 0.15 : 0.35;
    const dmg = Math.max(
      10,
      Math.floor((atk * spell.power + state.hero.lv * 4) * (0.95 + Math.random() * 0.15) - state.enemy.def * defFactor)
    );
    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
    state.enemyShake = 20;
    state.enemyFlash = 14;
    state.magicEffect = { color: spell.color, timer: 20 };
    const vfxKind = ['fireball', 'thunder', 'meteor'].includes(spell.id) ? spell.id : 'magic';
    if (R3D && R3D.isReady()) R3D.triggerBattleBurst(true, parseInt(spell.color.replace('#', ''), 16) || 0xffd166, vfxKind);
    spawnParticles(336, 175, spell.color, 26);
    spawnFloater(`-${dmg}`, 336, 128, spell.color);
    Audio.sfx('magic');

    let extra = '';
    if (spell.stunChance && Math.random() < spell.stunChance && state.enemy.hp > 0) {
      state.enemy.stunned = true;
      extra = ` ${state.enemy.name} lumpuh tersengat petir!`;
    }

    setMessage(`${state.hero.name} merapal ${spell.name}! ${dmg} damage!${extra}`);
    syncUI();
    setTimeout(() => afterPlayerAction(), 950);
  }

  function playerUseItem(item) {
    lockTurn();
    state.hero.inventory[item.id]--;
    if (state.hero.inventory[item.id] <= 0) delete state.hero.inventory[item.id];

    if (item.damage) {
      const dmg = item.damage;
      state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
      state.enemyShake = 18;
      state.enemyFlash = 12;
      state.magicEffect = { color: '#ff6d00', timer: 18 };
      if (R3D && R3D.isReady()) R3D.triggerBattleBurst(true, 0xff6d00, 'magic');
      spawnParticles(336, 175, '#ff6d00', 24);
      spawnFloater(`-${dmg}`, 336, 130, '#ff9f1c');
      Audio.sfx('crit');
      setMessage(`${state.hero.name} melempar ${item.name}! Ledakan dahsyat sebesar ${dmg} damage!`);
    } else if (item.fullRestore) {
      state.hero.hp = state.hero.maxHp;
      state.hero.mp = state.hero.maxMp;
      Audio.sfx('heal');
      spawnParticles(140, 260, '#ffd166', 20);
      spawnFloater('HP & MP PENUH!', 140, 225, '#ffd166');
      setMessage(`${state.hero.name} meminum ${item.name}! HP dan MP pulih sepenuhnya!`);
    } else if (item.healHp) {
      const before = state.hero.hp;
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + item.healHp);
      const gained = state.hero.hp - before;
      Audio.sfx('heal');
      spawnParticles(140, 260, '#54f09d', 14);
      spawnFloater(`+${gained} HP`, 140, 225, '#54f09d');
      setMessage(`${state.hero.name} menggunakan ${item.name}! Memulihkan ${gained} HP!`);
    } else if (item.healMp) {
      const before = state.hero.mp;
      state.hero.mp = Math.min(state.hero.maxMp, state.hero.mp + item.healMp);
      const gained = state.hero.mp - before;
      Audio.sfx('magic');
      spawnParticles(140, 260, '#4ea8ff', 14);
      spawnFloater(`+${gained} MP`, 140, 225, '#4ea8ff');
      setMessage(`${state.hero.name} menggunakan ${item.name}! Memulihkan ${gained} MP!`);
    }

    syncUI();
    setTimeout(() => afterPlayerAction(), 850);
  }

  function playerDefend() {
    lockTurn();
    state.defending = true;
    const mpGain = Math.min(state.hero.maxMp - state.hero.mp, 6);
    state.hero.mp += mpGain;
    Audio.sfx('confirm');
    spawnFloater('BERTAHAN!', 140, 225, '#90e0ef');
    setMessage(`${state.hero.name} mengambil posisi bertahan! (Damage berkurang 50%${mpGain > 0 ? `, +${mpGain} MP` : ''})`);
    syncUI();
    setTimeout(() => afterPlayerAction(), 750);
  }

  function playerFlee() {
    if (state.enemy.isBoss) return;
    lockTurn();
    const success = Math.random() < 0.72;
    if (success) {
      Audio.sfx('flee');
      setMessage('Berhasil kabur dari pertarungan!');
      setTimeout(() => finishBattle('fled'), 700);
    } else {
      Audio.sfx('cancel');
      setMessage('Gagal kabur! Musuh menghalangi jalanmu!');
      setTimeout(() => enemyTurn(), 800);
    }
  }

  function afterPlayerAction() {
    if (!active) return;
    if (state.enemy.hp <= 0) {
      handleVictory();
      return;
    }
    enemyTurn();
  }

  function enemyTurn() {
    if (!active) return;
    const { enemy, hero } = state;

    if (enemy.stunned) {
      enemy.stunned = false;
      setMessage(`${enemy.name} masih lumpuh dan tidak bisa bergerak!`);
      setTimeout(() => nextPlayerTurn(), 850);
      return;
    }

    // Boss charging mechanic
    if (enemy.chargeSkill && !enemy.charging && enemy.hp < enemy.maxHp * 0.75 && Math.random() < 0.28) {
      enemy.charging = true;
      Audio.sfx('magic');
      state.magicEffect = { color: '#ff0054', timer: 18 };
      spawnParticles(336, 175, '#ff0054', 20);
      setMessage(`⚠️ ${enemy.name} mengumpulkan energi dahsyat untuk ${enemy.chargeSkill}! (Gunakan Bertahan!)`);
      setTimeout(() => nextPlayerTurn(), 1100);
      return;
    }

    let mult = 1;
    let attackName = null;
    let wasCharged = false;
    if (enemy.charging) {
      enemy.charging = false;
      wasCharged = true;
      mult = 2.05;
      attackName = enemy.chargeSkill;
    } else if (Math.random() < enemy.skillChance) {
      mult = enemy.skillMult || 1.4;
      attackName = enemy.skillName;
    }

    const heroDef = getHeroDef();
    let dmg = Math.max(2, Math.floor(enemy.atk * mult * (0.92 + Math.random() * 0.16) - heroDef * 0.55));
    if (state.defending) dmg = Math.max(1, Math.floor(dmg * 0.45));

    hero.hp = Math.max(0, hero.hp - dmg);
    state.heroShake = 14;
    Audio.sfx('hurt');
    if (R3D && R3D.isReady()) R3D.triggerBattleBurst(false, wasCharged ? 0xffbe0b : 0xff4d6d, wasCharged ? 'boss_ult' : 'slash');
    if (navigator.vibrate) navigator.vibrate(30);
    spawnParticles(140, 260, '#ff4d6d', 14);
    spawnFloater(`-${dmg}`, 140, 225, '#ff5964');

    setMessage(
      attackName
        ? `${enemy.name} melancarkan ${attackName}! ${hero.name} menerima ${dmg} damage!`
        : `${enemy.name} menyerang! ${hero.name} menerima ${dmg} damage!`
    );
    syncUI();

    setTimeout(() => {
      if (hero.hp <= 0) {
        Audio.sfx('gameover');
        setMessage(`${hero.name} jatuh tak berdaya...`);
        setTimeout(() => finishBattle('defeat'), 1100);
      } else {
        nextPlayerTurn();
      }
    }, 950);
  }

  function nextPlayerTurn() {
    if (!active) return;
    if (state.barrierTurns > 0) state.barrierTurns--;
    state.defending = false;
    state.phase = 'player';
    setMessage(`Giliran ${state.hero.name}! Pilih tindakanmu.`);
    syncUI();
  }

  function handleVictory() {
    state.phase = 'ended';
    const { hero, enemy } = state;
    Audio.playBGM('victory');
    spawnParticles(336, 175, '#ffd166', 32);

    hero.exp += enemy.exp;
    hero.gold += enemy.gold;
    hero.defeatedCount = (hero.defeatedCount || 0) + 1;

    let msg = `Menang! Memperoleh ${enemy.exp} EXP dan ${enemy.gold} G!`;
    let leveledUp = false;
    let newSpells = [];

    while (hero.exp >= hero.nextExp) {
      hero.exp -= hero.nextExp;
      hero.lv++;
      hero.nextExp = Math.floor(hero.nextExp * 1.48 + 18);
      hero.maxHp += 18;
      hero.maxMp += 7;
      hero.atk += 4;
      hero.def += 3;
      hero.hp = hero.maxHp;
      hero.mp = hero.maxMp;
      leveledUp = true;

      Data.SPELLS.forEach((sp) => {
        if (sp.unlockLv === hero.lv) newSpells.push(sp.name);
      });
    }

    if (leveledUp) {
      setTimeout(() => Audio.sfx('levelup'), 300);
      msg += ` ✨ NAIK LEVEL ${hero.lv}! HP & MP pulih penuh!`;
      if (newSpells.length > 0) {
        msg += ` Sihir baru: ${newSpells.join(', ')}!`;
      }
    }

    setMessage(msg);
    syncUI();

    setTimeout(() => {
      finishBattle('victory', enemy);
    }, leveledUp ? 2300 : 1650);
  }

  function finishBattle(outcome, defeatedEnemy = null) {
    active = false;
    els.ui.classList.add('hidden');
    const cb = onEndCallback;
    state = null;
    onEndCallback = null;
    if (cb) cb(outcome, defeatedEnemy);
  }

  // ---------- RENDER BATTLE CANVAS (3D THREE.JS + 2D HUD FX OVERLAY) ----------
  function render(ctx, width, height) {
    if (!active || !state) return;
    animTick++;

    if (R3D && R3D.isReady()) {
      if (state.heroShake > 0) state.heroShake--;
      if (state.enemyShake > 0) state.enemyShake--;
      if (state.enemyFlash > 0) state.enemyFlash--;
      R3D.renderBattle(state);

      // Transparent 2D overlay only for slash VFX & crisp floating damage text
      ctx.clearRect(0, 0, width, height);

      if (state.slashEffect > 0) {
        const p = 1 - state.slashEffect / 14;
        state.slashEffect--;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(395, 115);
        ctx.lineTo(395 + 115 * p, 115 + 115 * p);
        ctx.stroke();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(401, 110);
        ctx.lineTo(401 + 115 * p, 110 + 115 * p);
        ctx.stroke();
      }

      ctx.font = 'bold 16px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      for (let i = state.floaters.length - 1; i >= 0; i--) {
        const f = state.floaters[i];
        f.y -= 0.7;
        f.life--;
        ctx.globalAlpha = Math.min(1, f.life / 20);
        const fx = f.x > 250 ? 450 : 190;
        ctx.fillStyle = '#000';
        ctx.fillText(f.text, fx + 2, f.y + 2);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, fx, f.y);
        ctx.globalAlpha = 1;
        if (f.life <= 0) state.floaters.splice(i, 1);
      }
      ctx.textAlign = 'left';
      return;
    }

    ctx.imageSmoothingEnabled = true;

    // Rich painted fantasy backdrop
    const bg = state.bgType;
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    if (bg === 'forest') {
      // Bright Luna Online sunny sky & lush emerald meadow!
      grad.addColorStop(0, '#3ba7f2');
      grad.addColorStop(0.45, '#9be4ff');
      grad.addColorStop(0.54, '#c7f9cc');
      grad.addColorStop(0.55, '#59b84d');
      grad.addColorStop(1, '#2b6e34');
    } else if (bg === 'cave') {
      grad.addColorStop(0, '#0f1029');
      grad.addColorStop(0.54, '#24295e');
      grad.addColorStop(0.55, '#3b3c61');
      grad.addColorStop(1, '#1d1d33');
    } else {
      grad.addColorStop(0, '#1c0521');
      grad.addColorStop(0.54, '#591130');
      grad.addColorStop(0.55, '#30273d');
      grad.addColorStop(1, '#15101f');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Painted scenery details
    if (bg === 'forest') {
      // Fluffy clouds drifting gently
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 210 + animTick * 0.25) % (width + 140)) - 70;
        const cy = 58 + (i % 2) * 32;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 6, 28, 0, Math.PI * 2);
        ctx.arc(cx + 46, cy + 2, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rolling sunny fantasy hills
      ctx.fillStyle = '#7bd36b';
      ctx.beginPath();
      ctx.ellipse(150, 268, 220, 75, 0, Math.PI, 0);
      ctx.ellipse(520, 272, 240, 82, 0, Math.PI, 0);
      ctx.fill();
      // Rounded Luna fantasy trees on horizon
      [55, 165, 515, 615].forEach((tx, idx) => {
        const ty = 228 + (idx % 2) * 10;
        ctx.fillStyle = '#8c5327';
        ctx.fillRect(tx - 8, ty, 16, 38);
        ctx.fillStyle = '#3da342';
        ctx.beginPath();
        ctx.arc(tx, ty - 14, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#97e868';
        ctx.beginPath();
        ctx.ellipse(tx - 8, ty - 26, 18, 9, -0.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (bg === 'cave') {
      // Glowing floating crystal pillars
      for (let i = 0; i < 6; i++) {
        const x = 55 + i * 112;
        const glow = 0.25 + Math.sin(animTick * 0.05 + i) * 0.1;
        ctx.fillStyle = `rgba(76, 201, 240, ${glow})`;
        ctx.beginPath();
        ctx.moveTo(x, 125 + (i % 2) * 20);
        ctx.lineTo(x + 20, 265);
        ctx.lineTo(x - 20, 265);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Castle stone arches & glowing embers
      ctx.fillStyle = '#241933';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(32 + i * 150, 35, 34, 235);
      }
      ctx.fillStyle = 'rgba(255, 109, 0, 0.25)';
      ctx.fillRect(0, 250, width, 16);
    }

    // Soft ground shadows
    ctx.fillStyle = 'rgba(10, 20, 35, 0.32)';
    ctx.beginPath();
    ctx.ellipse(356, 248, state.enemy.isBoss ? 92 : 66, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(142, 294, 38, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Chibi Hero (left foreground, using chosen heroClass!)
    const hShake = state.heroShake > 0 ? Math.sin(animTick * 1.9) * 6 : 0;
    if (state.heroShake > 0) state.heroShake--;
    Sprites.drawCharacter(
      ctx,
      102 + hShake,
      214,
      82,
      'hero',
      'right',
      Math.floor(animTick / 18) % 2,
      state.hero.heroClass || 'knight',
      state.hero.gender || 'male'
    );

    // Draw HD Enemy (center-right)
    if (state.enemy.hp > 0 || state.enemyShake > 0) {
      const sprite = Sprites.getEnemySprite(state.enemy.id);
      const bob = Math.sin(animTick * 0.08) * 5;
      const eShake = state.enemyShake > 0 ? Math.sin(animTick * 2.2) * 8 : 0;
      if (state.enemyShake > 0) state.enemyShake--;

      const ex = Math.floor(356 - sprite.width / 2 + eShake);
      const ey = Math.floor(252 - sprite.height + bob);

      // Boss aura
      if (state.enemy.isBoss) {
        const pulse = 0.22 + Math.sin(animTick * 0.1) * 0.1;
        ctx.fillStyle = state.enemy.charging
          ? `rgba(255, 0, 84, ${pulse + 0.22})`
          : `rgba(157, 78, 221, ${pulse})`;
        ctx.beginPath();
        ctx.arc(356, ey + sprite.height / 2, sprite.width * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      if (state.enemyFlash > 0) {
        state.enemyFlash--;
        ctx.filter = 'brightness(3.2)';
      }
      ctx.drawImage(sprite, ex, ey);
      ctx.restore();
    }

    // Slash VFX
    if (state.slashEffect > 0) {
      const p = 1 - state.slashEffect / 14;
      state.slashEffect--;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(280, 120);
      ctx.lineTo(280 + 115 * p, 120 + 115 * p);
      ctx.stroke();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(286, 115);
      ctx.lineTo(286 + 115 * p, 115 + 115 * p);
      ctx.stroke();
    }

    // Magic VFX ring
    if (state.magicEffect && state.magicEffect.timer > 0) {
      const t = state.magicEffect.timer;
      state.magicEffect.timer--;
      const r = (22 - t) * 5.5;
      ctx.strokeStyle = state.magicEffect.color;
      ctx.lineWidth = 5;
      ctx.globalAlpha = t / 22;
      ctx.beginPath();
      ctx.arc(336, 175, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life--;
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / 35);
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      ctx.globalAlpha = 1;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Floating damage/heal text
    ctx.font = 'bold 16px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    for (let i = state.floaters.length - 1; i >= 0; i--) {
      const f = state.floaters[i];
      f.y -= 0.7;
      f.life--;
      ctx.globalAlpha = Math.min(1, f.life / 20);
      ctx.fillStyle = '#000';
      ctx.fillText(f.text, f.x + 2, f.y + 2);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
      if (f.life <= 0) state.floaters.splice(i, 1);
    }
    ctx.textAlign = 'left';
  }

  function isActive() {
    return active;
  }

  return { bindDOM, start, render, isActive };
})();
