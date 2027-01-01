/* =========================================================
   PERJALANAN NGINEPTOUR — True Sculpted 3D Luna-Style Engine (Three.js)
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Renderer3D = (function () {
  let ready = false;
  let renderer = null;
  let camera = null;
  let scene = null;
  let sunLight = null;
  let hemiLight = null;
  let heroPointLight = null;

  let currentMode = null;
  let activeGroup = null;

  // World refs
  let worldMapId = null;
  let worldHero = null;
  let worldHeroKey = '';
  let worldPet = null;
  let worldPetId = 'none';
  let petPos = null;
  let worldMount = null;
  let worldMountId = 'none';
  let worldNpcs = [];
  let worldChests = {};
  let worldAnimObjs = [];
  let worldEffects = [];
  let camPos = null;
  let camLook = null;

  // Title & Prologue refs
  let titleChars = [];
  let titleClouds = [];
  let prologueElder = null;
  let prologueHero = null;
  let prologueHeroKey = '';

  // Battle refs
  let battleHero = null;
  let battleEnemy = null;
  let battleShieldMesh = null;
  let battleDangerAoe = null;
  let battleRuneCircle = null;
  let battleParticles = [];
  let battleProjectiles = [];
  let battleVfx = [];
  let battleSlashArc = null;
  let battleCamShake = 0;
  let battleAnim = { type: 'idle', timer: 0, duration: 1 };

  let tick = 0;
  const texCache = {};
  const labelTexCache = {};

  const HERO_PAL = {
    knight: {
      // Metallic Golden Sunburst Paladin Armor (Reference Image 2 Top-Left)
      hair: 0x4a2e1f, hairDark: 0x2e1b12, eyeHex: '#3d2417', eyeSub: '#c98a55',
      outfit: 0xc9921c, outfitTrim: 0xffe27a, armor: 0xe6b42e, armorMetal: 0.72, armorRough: 0.26,
      cloak: 0xb82e38, boot: 0x996914, skin: 0xffe0c8, elf: false, weapon: 'sword', sunCrest: 0xfff0a3
    },
    elf: {
      // Metallic Emerald-Leaf Armor (Reference Image 2 Top-Middle)
      hair: 0x4a2e1f, hairDark: 0x2e1b12, eyeHex: '#1b8a4b', eyeSub: '#8ff5b5',
      outfit: 0x166e40, outfitTrim: 0xf4cc4e, armor: 0x22a85f, armorMetal: 0.62, armorRough: 0.28,
      cloak: 0x1e8a4e, boot: 0x156338, skin: 0xffe4d0, elf: true, weapon: 'crystal', sunCrest: 0xffe066
    },
    ninja: {
      // Obsidian Violet-Rune Armor (Reference Image 2 Bottom-Right)
      hair: 0x3b2419, hairDark: 0x21130d, eyeHex: '#9d4edd', eyeSub: '#e0aaff',
      outfit: 0x171422, outfitTrim: 0xb54cff, armor: 0x231e33, armorMetal: 0.75, armorRough: 0.24,
      cloak: 0x3c1053, boot: 0x14111d, skin: 0xffdfc8, elf: false, weapon: 'blade', runeGlow: 0xb54cff
    },
    mage: {
      // Pristine White-Gold Angelic Armor (Reference Image 2 Center & Top-Right)
      hair: 0xdce4f0, hairDark: 0x9c72c9, eyeHex: '#6c4bc4', eyeSub: '#ffd166',
      outfit: 0xf5f2eb, outfitTrim: 0xe8b938, armor: 0xffffff, armorMetal: 0.45, armorRough: 0.25,
      cloak: 0xf5d76e, boot: 0xf0ece1, skin: 0xffe6d5, elf: false, weapon: 'staff', sunCrest: 0xffd166
    }
  };

  const NPC_PAL = {
    elder: {
      // Jade-Green Sage Robe + White Topknot Bun (Reference Image 1 Top-Left)
      hair: 0xeef2f7, hairDark: 0xb2bdcc, eyeHex: '#3d3028', eyeSub: '#8c7566',
      outfit: 0x2b8a4e, outfitTrim: 0xe8be46, armor: 0x45ad6a, armorMetal: 0.15, armorRough: 0.65,
      cloak: 0x7f3d26, boot: 0x54331d, skin: 0xf7d6bc, topknot: true, beard: true, weapon: 'staff'
    },
    merchant: {
      hair: 0x6b3e24, hairDark: 0x422312, eyeHex: '#3a2518', eyeSub: '#a87c5b',
      outfit: 0x8f552d, outfitTrim: 0xf0c858, armor: 0xf2e4cc, armorMetal: 0.1, armorRough: 0.75,
      cloak: 0x2b7a52, boot: 0x57341c, skin: 0xffdfc6
    },
    innkeeper: {
      // Cute Brown Hair + White Headband + Tavern Apron (Reference Image 1 Top-Middle)
      hair: 0x6b3e26, hairDark: 0x422214, eyeHex: '#4a2b1a', eyeSub: '#b88261',
      outfit: 0xe8d7ba, outfitTrim: 0x8c552e, armor: 0x2a314a, armorMetal: 0.05, armorRough: 0.75,
      cloak: 0xf5ebd8, boot: 0x613820, skin: 0xffe5d4, headband: true, female: true
    },
    guard: {
      hair: 0x593622, hairDark: 0x331d12, eyeHex: '#2f5e8c', eyeSub: '#9ec8f0',
      outfit: 0x3f4c63, outfitTrim: 0xe5c158, armor: 0xd4dce8, armorMetal: 0.68, armorRough: 0.28,
      cloak: 0x2f6cb5, boot: 0x2d3542, skin: 0xf7d6be, weapon: 'sword'
    },
    boss: {
      hair: 0x26103d, hairDark: 0x11051f, eyeHex: '#ffbe0b', eyeSub: '#fff3a1',
      outfit: 0x1d0b30, outfitTrim: 0xff2a6d, armor: 0x2b1245, armorMetal: 0.78, armorRough: 0.24,
      cloak: 0x8f0d30, boot: 0x12061f, skin: 0xd2b3ed, horns: true, runeGlow: 0xff2a6d, weapon: 'blade'
    }
  };

  // Optional GLTF/GLB Custom 3D Model Support (set to true when custom .glb files are placed in assets/models/)
  const ENABLE_CUSTOM_GLB = false;
  const glbCache = {};
  const activeMixers = [];
  let gltfLoader = null;

  function getModelKey(style, heroClass, gender) {
    if (style === 'hero') return `${heroClass || 'knight'}_${gender || 'male'}`;
    if (HERO_PAL[style]) return `${style}_${gender || 'male'}`;
    return style;
  }

  function tryAttachGLB(root, proceduralPelvis, style, heroClass, gender) {
    if (!ENABLE_CUSTOM_GLB || !window.THREE || !THREE.GLTFLoader) return;
    const key = getModelKey(style, heroClass, gender);
    if (glbCache[key] === 'missing') return;
    if (!gltfLoader) gltfLoader = new THREE.GLTFLoader();

    const attachScene = (gltf) => {
      const model = gltf.scene.clone(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const h = Math.max(0.01, size.y);
      const sc = 1.75 / h;
      model.scale.setScalar(sc);
      box.setFromObject(model);
      model.position.y = -box.min.y;
      model.traverse((n) => {
        if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; }
      });
      proceduralPelvis.visible = false;
      root.add(model);
      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(model);
        const clip = gltf.animations[0];
        mixer.clipAction(clip).play();
        activeMixers.push(mixer);
        root.userData.glbMixer = mixer;
      }
      root.userData.glbModel = model;
    };

    if (glbCache[key] && glbCache[key] !== 'loading') {
      attachScene(glbCache[key]);
      return;
    }
    if (glbCache[key] === 'loading') return;
    glbCache[key] = 'loading';
    gltfLoader.load(
      `assets/models/${key}.glb`,
      (gltf) => {
        glbCache[key] = gltf;
        attachScene(gltf);
      },
      undefined,
      () => {
        glbCache[key] = 'missing';
      }
    );
  }

  function init(canvasEl) {
    if (!window.THREE || !canvasEl) return false;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(672, 480, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x52b2f0);

      camera = new THREE.PerspectiveCamera(42, 672 / 480, 0.1, 140);
      camPos = new THREE.Vector3(0, 6.2, 6.8);
      camLook = new THREE.Vector3(0, 0.7, 0);

      // Balanced warm sunlight (no blown-out white floors!)
      hemiLight = new THREE.HemisphereLight(0xdaf0ff, 0x3d6636, 0.65);
      scene.add(hemiLight);

      sunLight = new THREE.DirectionalLight(0xfff1d6, 0.88);
      sunLight.position.set(10, 18, 12);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 60;
      const d = 15;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      scene.add(sunLight);

      heroPointLight = new THREE.PointLight(0xffe4a8, 0.35, 8);
      heroPointLight.position.set(0, 2, 0);
      scene.add(heroPointLight);

      activeGroup = new THREE.Group();
      scene.add(activeGroup);

      ready = true;
      return true;
    } catch (err) {
      console.warn('WebGL 3D fallback to 2D:', err);
      ready = false;
      return false;
    }
  }

  function clearGroup(grp) {
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      map: opts.map || null,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.72,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1,
      alphaTest: opts.alphaTest || 0,
      side: opts.side || THREE.FrontSide
    });
  }

  // ---------- PROCEDURAL PAINTED 3D WORLD TEXTURES ----------
  function getWorldTexture(kind) {
    if (texCache[kind]) return texCache[kind];
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    if (kind === 'grass') {
      ctx.fillStyle = '#4c9c43';
      ctx.fillRect(0, 0, 256, 256);
      // Soft Luna Online clover & sunlit dappled patches
      for (let i = 0; i < 65; i++) {
        const x = (i * 53) % 256;
        const y = (i * 97) % 256;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(132, 212, 85, 0.25)' : 'rgba(42, 110, 44, 0.22)';
        ctx.beginPath();
        ctx.ellipse(x, y, 18 + (i % 14), 12 + (i % 10), i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(32, 88, 34, 0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 48; i++) {
        const x = (i * 71 + 13) % 256;
        const y = (i * 39 + 19) % 256;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y - 9);
        ctx.moveTo(x + 2, y);
        ctx.lineTo(x + 6, y - 8);
        ctx.stroke();
      }
    } else if (kind === 'cobble') {
      // Warm Alker Harbor sandstone cobblestone (never blinding white!)
      ctx.fillStyle = '#8f8272';
      ctx.fillRect(0, 0, 256, 256);
      const colors = ['#b5a692', '#a89984', '#c2b39e', '#9c8d7a'];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const sx = col * 64 + (row % 2 === 1 ? 16 : 0);
          const sy = row * 64;
          ctx.fillStyle = colors[(row * 3 + col) % colors.length];
          ctx.beginPath();
          ctx.roundRect((sx % 256) + 3, sy + 3, 58, 58, 10);
          ctx.fill();
          ctx.strokeStyle = 'rgba(72, 60, 48, 0.5)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    } else if (kind === 'cave') {
      ctx.fillStyle = '#2d2b45';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 50; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(75, 80, 128, 0.28)' : 'rgba(20, 18, 34, 0.35)';
        ctx.beginPath();
        ctx.ellipse((i * 61) % 256, (i * 89) % 256, 20, 14, i, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'castle') {
      ctx.fillStyle = '#252136';
      ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? '#322d47' : '#28243b';
          ctx.fillRect(col * 64 + 2, r * 64 + 2, 60, 60);
        }
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (kind === 'grass' || kind === 'cave' || kind === 'castle') {
      tex.repeat.set(9, 9);
    }
    texCache[kind] = tex;
    return tex;
  }

  // ---------- CURVED ANIME FACE DECAL TEXTURE (CRISP LUNA EYES!) ----------
  function getFaceDecalTexture(eyeHex, eyeSub, isFemale, isBoss) {
    const key = `face_${eyeHex}_${isFemale}_${isBoss}`;
    if (texCache[key]) return texCache[key];

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const drawAnimeEye = (ex, ey, side) => {
      // Soft dark upper lash base
      ctx.fillStyle = '#181828';
      ctx.beginPath();
      ctx.ellipse(ex, ey - 2, 26, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      // White sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 2, 23, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Vibrant Luna Online gradient iris
      const ig = ctx.createLinearGradient(ex, ey - 18, ex, ey + 24);
      ig.addColorStop(0, '#0d1526');
      ig.addColorStop(0.45, eyeHex);
      ig.addColorStop(1, eyeSub);
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 3, 18, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      // Pupil
      ctx.fillStyle = '#0c1020';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 2, 8, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      // Dual anime sparkle highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 7, ey - 7, 7, 0, Math.PI * 2);
      ctx.arc(ex + 7, ey + 9, 3.6, 0, Math.PI * 2);
      ctx.fill();
      // Upper arched eyelash + wing for female
      ctx.strokeStyle = '#141422';
      ctx.lineWidth = isFemale ? 8 : 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + 3, 25, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      if (isFemale) {
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ex + side * 23, ey - 6);
        ctx.lineTo(ex + side * 33, ey - 14);
        ctx.stroke();
      }
      // Eyebrow
      ctx.strokeStyle = isBoss ? '#3b185f' : '#3d3340';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex - 16, ey - 32 + (isBoss ? side * 5 : 0));
      ctx.quadraticCurveTo(ex, ey - 38, ex + 16, ey - 31 - (isBoss ? side * 5 : 0));
      ctx.stroke();
    };

    drawAnimeEye(82, 128, -1);
    drawAnimeEye(174, 128, 1);

    // Soft anime rosy cheeks
    if (!isBoss) {
      const blushL = ctx.createRadialGradient(56, 162, 2, 56, 162, 24);
      blushL.addColorStop(0, 'rgba(255, 110, 145, 0.55)');
      blushL.addColorStop(1, 'rgba(255, 110, 145, 0)');
      ctx.fillStyle = blushL;
      ctx.beginPath(); ctx.arc(56, 162, 24, 0, Math.PI * 2); ctx.fill();

      const blushR = ctx.createRadialGradient(200, 162, 2, 200, 162, 24);
      blushR.addColorStop(0, 'rgba(255, 110, 145, 0.55)');
      blushR.addColorStop(1, 'rgba(255, 110, 145, 0)');
      ctx.fillStyle = blushR;
      ctx.beginPath(); ctx.arc(200, 162, 24, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle nose dot & cute anime smile
    ctx.fillStyle = 'rgba(180, 115, 95, 0.45)';
    ctx.beginPath(); ctx.arc(128, 154, 2.5, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = isBoss ? '#590d22' : '#9c5646';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 168, 14, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    texCache[key] = tex;
    return tex;
  }

  // ---------- FLOATING 3D NAMEPLATE ----------
  function makeLabelSprite(text, color = '#ffe699') {
    const key = `${text}_${color}`;
    let tex = labelTexCache[key];
    if (!tex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 56;
      const ctx = c.getContext('2d');
      ctx.font = 'bold 24px sans-serif';
      const w = Math.min(240, ctx.measureText(text).width + 30);
      const x = (256 - w) / 2;
      ctx.fillStyle = 'rgba(12, 24, 58, 0.78)';
      ctx.beginPath();
      ctx.roundRect(x, 10, w, 36, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(186, 224, 255, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 28);
      tex = new THREE.CanvasTexture(c);
      labelTexCache[key] = tex;
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(1.45, 0.34, 1);
    return sp;
  }

  // Preload & cache Luna Legacy multi-directional sprite & Alker Harbor building textures
  const lunaTexCache = {};
  let imgTexLoader = null;

  function loadLunaTex(path) {
    if (!imgTexLoader && window.THREE) imgTexLoader = new THREE.TextureLoader();
    if (!lunaTexCache[path]) {
      const tex = imgTexLoader.load(path + '?v=23');
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      lunaTexCache[path] = tex;
    }
    return lunaTexCache[path];
  }

  function getLunaPoseTex(style, heroClass, gender, pose) {
    const p = window.RPG.Sprites && window.RPG.Sprites.getCharImagePath
      ? window.RPG.Sprites.getCharImagePath(style, heroClass, gender, pose)
      : 'assets/luna_chars/knight_male_front.png';
    return loadLunaTex(p);
  }

  // ---------- LUNA LEGACY 4-DIRECTIONAL + ATTACK CHIBI RIG IN 3D WORLD ----------
  function createChibi3D(style, heroClass = 'knight', gender = 'male', labelText = '') {
    const isHero = style === 'hero' || !!HERO_PAL[style];
    const root = new THREE.Group();
    const pelvis = new THREE.Group();
    root.add(pelvis);

    // Preload front, side, back, attack textures for smooth instant switching!
    const texFront = getLunaPoseTex(style, heroClass, gender, 'front');
    const texSide = isHero ? getLunaPoseTex(style, heroClass, gender, 'side') : texFront;
    const texBack = isHero ? getLunaPoseTex(style, heroClass, gender, 'back') : texFront;
    const texAttack = isHero ? getLunaPoseTex(style, heroClass, gender, 'attack') : texFront;

    // Soft dark ground contact shadow
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.46, 20),
      new THREE.MeshBasicMaterial({ color: 0x0a1426, transparent: true, opacity: 0.34, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    root.add(shadow);

    // Subtle golden selection ring under Hero
    if (style === 'hero') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.55, 28),
        new THREE.MeshBasicMaterial({ color: 0xffdf6b, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      root.add(ring);
    }

    // Main HD-2.5D Luna Legacy Sprite
    const baseSize = style === 'boss' ? 2.35 : 1.88;
    const spMat = new THREE.SpriteMaterial({
      map: texFront,
      transparent: true,
      alphaTest: 0.06
    });
    const sp = new THREE.Sprite(spMat);
    sp.scale.set(baseSize, baseSize, 1);
    sp.position.y = baseSize * 0.49;
    pelvis.add(sp);

    // Floating 3D blue Quest Crystal above Elder Aldric
    let questGem = null;
    if (style === 'elder') {
      questGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        mat(0x80ffdb, { emissive: 0x00b4d8, emissiveIntensity: 0.9, roughness: 0.15 })
      );
      questGem.scale.set(0.7, 1.4, 0.7);
      questGem.position.set(0, baseSize + 0.56, 0);
      root.add(questGem);
    }

    if (labelText) {
      const label = makeLabelSprite(labelText, isHero ? '#ffe699' : (style === 'boss' ? '#ff758f' : '#e6f2ff'));
      label.position.set(0, baseSize + 0.22, 0);
      root.add(label);
    }

    root.userData = {
      isLunaRig: true,
      pelvis,
      sprite: sp,
      baseSize,
      texFront,
      texSide,
      texBack,
      texAttack,
      questGem,
      swingTimer: 0,
      lastDir: 'down'
    };
    tryAttachGLB(root, pelvis, style, heroClass, gender);
    return root;
  }

  // ---------- 4-DIR WALKING, BACK VIEW, SIDE VIEW & ATTACK POSE ANIMATION ----------
  function animateChibi(chibi, walking, time, action = null, dir = null) {
    if (!chibi || !chibi.userData) return;
    const u = chibi.userData;
    if (u.glbMixer) {
      u.glbMixer.update(1 / 60);
    }

    if (u.questGem) {
      u.questGem.rotation.y += 0.05;
      u.questGem.position.y = u.baseSize + 0.56 + Math.sin(time * 0.1) * 0.08;
    }

    if (u.isLunaRig) {
      if (dir) u.lastDir = dir;
      const curDir = u.lastDir || 'down';
      const isAttacking = (action && (action.type === 'slash' || action.type === 'cast' || action.type === 'jumpslam')) || u.swingTimer > 0;
      if (u.swingTimer > 0) u.swingTimer--;

      let targetTex = u.texFront;
      let flipX = 1;

      if (isAttacking) {
        targetTex = u.texAttack;
        flipX = curDir === 'left' ? -1 : 1;
      } else if (curDir === 'up') {
        targetTex = u.texBack;
      } else if (curDir === 'left') {
        targetTex = u.texSide;
        flipX = 1;
      } else if (curDir === 'right') {
        targetTex = u.texSide;
        flipX = -1;
      } else {
        targetTex = u.texFront;
      }

      if (u.sprite.material.map !== targetTex) {
        u.sprite.material.map = targetTex;
        u.sprite.material.needsUpdate = true;
      }

      const mountLift = u.mountLift || 0;
      if (isAttacking) {
        const s = Math.sin(time * 0.65);
        u.pelvis.position.y = mountLift + 0.08 + Math.abs(s) * 0.1;
        u.sprite.material.rotation = flipX * -0.14;
        u.sprite.scale.set(flipX * u.baseSize * 1.12, u.baseSize * 1.06, 1);
      } else if (walking) {
        const s = Math.sin(time * (mountLift > 0 ? 0.44 : 0.36));
        u.pelvis.position.y = mountLift + Math.abs(s) * (mountLift > 0 ? 0.18 : 0.14);
        u.sprite.material.rotation = s * 0.085;
        u.sprite.scale.set(
          flipX * u.baseSize * (1 + Math.abs(s) * 0.035),
          u.baseSize * (1 - Math.abs(s) * 0.035),
          1
        );
      } else {
        const breath = Math.sin(time * 0.075);
        u.pelvis.position.y = mountLift + (mountLift > 0 ? Math.sin(time * 0.09) * 0.03 : 0);
        u.sprite.material.rotation *= 0.8;
        u.sprite.scale.set(flipX * u.baseSize, u.baseSize * (1 + breath * 0.02), 1);
      }
      return;
    }
  }

  // Trigger a snappy 3D sword slash right in the Overworld!
  function triggerWorldSlash() {
    if (!ready || currentMode !== 'world' || !worldHero) return;
    worldHero.userData.swingTimer = 18;

    const dirAngle = dirToAngle(worldHero.userData.lastDir || 'down');
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 1.05, 18, 1, -0.8, 2.2),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
    );
    arc.rotation.x = -Math.PI / 2;
    arc.rotation.z = dirAngle - Math.PI / 2;
    arc.position.set(worldHero.position.x, 0.85, worldHero.position.z);
    activeGroup.add(arc);
    worldEffects.push({ mesh: arc, life: 16, maxLife: 16 });
  }

  // ---------- LUNA LEGACY ILLUSTRATED 3D MONSTER & BOSS RIG ----------
  function createEnemy3D(id) {
    const g = new THREE.Group();
    const isBoss = id === 'malakor' || id === 'crystal_guardian';
    const baseSize = isBoss ? 2.15 : 1.72;
    const mPath = window.RPG.Sprites && window.RPG.Sprites.getMonsterImagePath
      ? window.RPG.Sprites.getMonsterImagePath(id)
      : `assets/monsters/${id}.png`;

    // Soft dark ground contact shadow
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(isBoss ? 0.85 : 0.62, 24),
      new THREE.MeshBasicMaterial({ color: 0x090d1a, transparent: true, opacity: 0.42, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    g.add(shadow);

    const spMat = new THREE.SpriteMaterial({
      map: loadLunaTex(mPath),
      transparent: true,
      alphaTest: 0.06
    });
    const sp = new THREE.Sprite(spMat);
    sp.scale.set(baseSize, baseSize, 1);
    sp.position.y = baseSize * 0.48;
    g.add(sp);

    const parts = { squashSprite: sp, baseSize };

    // Dramatic 3D Aura Ring & Orbiting Crystals for Bosses!
    if (isBoss) {
      const auraColor = id === 'malakor' ? 0xff2a55 : 0x4cc9f0;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.18, 32),
        new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      g.add(ring);
      parts.bossRing = ring;

      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        mat(id === 'malakor' ? 0xffbe0b : 0x80ffdb, { emissive: auraColor, emissiveIntensity: 1.1 })
      );
      orb.position.set(1.05, 1.25, 0);
      g.add(orb);
      parts.orbitOrb = orb;
    }

    g.userData = parts;
    return g;
  }

  // ---------- 3D WORLD PROPS ----------
  function createLunaTree3D(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.25, 10), mat(0x7c4e29, { roughness: 0.88 }));
    trunk.position.y = 0.62; trunk.castShadow = true;
    g.add(trunk);

    const leafMat = mat(0x3f9c39, { roughness: 0.72 });
    const leafTopMat = mat(0x75cc47, { roughness: 0.65 });
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), leafMat);
    c1.position.set(0, 1.55, 0); c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), leafMat);
    c2.position.set(-0.42, 1.38, 0.2);
    const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), leafTopMat);
    c3.position.set(0.38, 1.62, -0.15);
    g.add(c1, c2, c3);
    g.scale.setScalar(scale);
    return g;
  }

  function createChest3D(opened) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.5), mat(0x824c22));
    base.position.y = 0.2; base.castShadow = true;
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.4, -0.25);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.52), mat(0xa8642f));
    lid.position.set(0, 0.1, 0.25);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.08), mat(0xf4c44e, { metalness: 0.6 }));
    lock.position.set(0, 0.02, 0.52);
    lidPivot.add(lid, lock);
    lidPivot.rotation.x = opened ? -1.25 : 0;
    g.add(base, lidPivot);
    g.userData = { lidPivot };
    return g;
  }

  // ---------- BUILD 3D MAP SCENE ----------
  function buildWorldScene(mapData, state) {
    currentMode = 'world';
    worldMapId = mapData.id;
    clearGroup(activeGroup);
    worldAnimObjs = [];
    worldEffects = [];
    worldNpcs = [];
    worldChests = {};

    const rows = mapData.layout;
    const H = rows.length;
    const W = rows[0].length;

    if (mapData.id === 'gua_kristal') {
      scene.background = new THREE.Color(0x141530);
      scene.fog = new THREE.Fog(0x141530, 12, 34);
      hemiLight.color.setHex(0x69b4ff);
      hemiLight.groundColor.setHex(0x241d42);
      sunLight.intensity = 0.62;
      heroPointLight.color.setHex(0x80ffdb);
      heroPointLight.intensity = 0.85;
    } else if (mapData.id === 'kastil_kegelapan') {
      scene.background = new THREE.Color(0x180a1c);
      scene.fog = new THREE.Fog(0x180a1c, 12, 32);
      hemiLight.color.setHex(0xff8c69);
      hemiLight.groundColor.setHex(0x211526);
      sunLight.intensity = 0.58;
      heroPointLight.color.setHex(0xffa94d);
      heroPointLight.intensity = 0.9;
    } else if (mapData.id === 'hutan_jamur') {
      scene.background = new THREE.Color(0x45a38e);
      scene.fog = new THREE.Fog(0x64bfa3, 14, 38);
      hemiLight.color.setHex(0xd4ffef);
      hemiLight.groundColor.setHex(0x2b5c3b);
      sunLight.intensity = 0.86;
      heroPointLight.color.setHex(0xffd6a5);
      heroPointLight.intensity = 0.25;
    } else {
      scene.background = new THREE.Color(0x52b2f0);
      scene.fog = new THREE.Fog(0x88d4fc, 16, 42);
      hemiLight.color.setHex(0xd8f0ff);
      hemiLight.groundColor.setHex(0x3a6e34);
      sunLight.intensity = 0.92;
      heroPointLight.intensity = 0.18;
    }

    const gKind = mapData.id === 'gua_kristal' ? 'cave' : mapData.id === 'kastil_kegelapan' ? 'castle' : 'grass';
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 12, H + 12),
      mat(0xffffff, { map: getWorldTexture(gKind), roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(W / 2 - 0.5, 0, H / 2 - 0.5);
    ground.receiveShadow = true;
    activeGroup.add(ground);

    const tileBox = new THREE.BoxGeometry(1, 0.06, 1);
    const wallBox = new THREE.BoxGeometry(1, 1.75, 1);
    const cobbleMat = mat(0xffffff, { map: getWorldTexture('cobble'), roughness: 0.88 });
    const waterMat = mapData.id === 'gua_kristal'
      ? mat(0x48e5ff, { emissive: 0x00b4d8, emissiveIntensity: 0.65, roughness: 0.15, transparent: true, opacity: 0.92 })
      : mat(0x2494cc, { roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.88 });
    const lavaMat = mat(0xff4d00, { emissive: 0xd93800, emissiveIntensity: 0.85, roughness: 0.4 });
    const carpetMat = mat(0xa81622, { roughness: 0.82 });
    const fenceMat = mat(0x9c6644, { roughness: 0.85 });
    const hayMat = mat(0xe9c46a, { roughness: 0.9 });
    const railWoodMat = mat(0x6b4226, { roughness: 0.88 });
    const railIronMat = mat(0xb8c4d4, { metalness: 0.72, roughness: 0.3 });
    let fountainBuilt = false;
    let shopBuilt = false;
    let innBuilt = false;
    const portalBuilt = new Set();

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = rows[y][x];
        if (ch === '.') continue;

        if (ch === 'p') {
          const m = new THREE.Mesh(tileBox, cobbleMat);
          m.position.set(x, 0.01, y); m.receiveShadow = true;
          activeGroup.add(m);
        } else if (ch === ',') {
          const g = new THREE.Group();
          for (let i = 0; i < 4; i++) {
            const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 5), mat(i % 2 ? 0x2a7d34 : 0x56b848));
            blade.position.set((i % 2 - 0.5) * 0.44, 0.21, (Math.floor(i / 2) - 0.5) * 0.44);
            g.add(blade);
          }
          g.position.set(x, 0, y);
          activeGroup.add(g);
        } else if (ch === 'f') {
          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), mat((x + y) % 2 ? 0xff7da0 : 0xffd166));
          fl.position.set(x, 0.13, y);
          activeGroup.add(fl);
        } else if (ch === '~') {
          const m = new THREE.Mesh(tileBox, waterMat);
          m.position.set(x, -0.02, y);
          activeGroup.add(m);
        } else if (ch === '=') {
          const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.15, 1), mat(mapData.id === 'gua_kristal' ? 0x7a809c : 0x965d2e));
          m.position.set(x, 0.05, y); m.receiveShadow = true;
          activeGroup.add(m);
        } else if (ch === 'T') {
          const tree = createLunaTree3D(0.95 + ((x * 7 + y * 13) % 3) * 0.08);
          tree.position.set(x, 0, y);
          activeGroup.add(tree);
        } else if (ch === 'R' || ch === 'B' || ch === 'H' || ch === 'D') {
          // Render the exact illustrated Alker Harbor Weapon Shop & Guild Hall!
          if (ch === 'R' && !shopBuilt) {
            shopBuilt = true;
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/weapon_shop.png'), transparent: true, alphaTest: 0.06 }));
            sp.scale.set(4.1, 4.1, 1);
            sp.position.set(x + 1.0, 2.0, y + 0.5);
            activeGroup.add(sp);
          } else if (ch === 'B' && !innBuilt) {
            innBuilt = true;
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/guild_hall.png'), transparent: true, alphaTest: 0.06 }));
            sp.scale.set(4.2, 4.2, 1);
            sp.position.set(x + 1.0, 2.05, y + 0.5);
            activeGroup.add(sp);
          }
        } else if (ch === 'O') {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/potion_shop.png'), transparent: true, alphaTest: 0.06 }));
          sp.scale.set(2.95, 2.95, 1);
          sp.position.set(x, 1.45, y);
          activeGroup.add(sp);
        } else if (ch === 'b') {
          const wm = new THREE.Mesh(tileBox, waterMat);
          wm.position.set(x, -0.02, y);
          activeGroup.add(wm);
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/sailboat.png'), transparent: true, alphaTest: 0.06 }));
          sp.scale.set(2.15, 2.15, 1);
          sp.position.set(x, 1.0, y);
          activeGroup.add(sp);
          worldAnimObjs.push({ mesh: sp, type: 'bob', baseY: 1.0, phase: x * 0.9 });
        } else if (ch === 'M') {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/windmill.png'), transparent: true, alphaTest: 0.06 }));
          sp.scale.set(3.4, 3.4, 1);
          sp.position.set(x, 1.68, y);
          activeGroup.add(sp);
        } else if (ch === 'y') {
          const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.72, 12), hayMat);
          bale.rotation.z = Math.PI / 2;
          bale.position.set(x, 0.36, y);
          bale.castShadow = true;
          activeGroup.add(bale);
        } else if (ch === 'n') {
          const fg = new THREE.Group();
          [-0.36, 0.36].forEach((px) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.12), fenceMat);
            p.position.set(px, 0.31, 0);
            fg.add(p);
          });
          const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.08), fenceMat);
          bar1.position.set(0, 0.46, 0);
          const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.08), fenceMat);
          bar2.position.set(0, 0.24, 0);
          fg.add(bar1, bar2);
          fg.position.set(x, 0, y);
          activeGroup.add(fg);
        } else if (ch === 'G') {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/giant_mushroom.png'), transparent: true, alphaTest: 0.06 }));
          sp.scale.set(2.95, 2.95, 1);
          sp.position.set(x, 1.45, y);
          activeGroup.add(sp);
        } else if (ch === 'm') {
          // Minecart Railway Tracks in Crystal Cave
          const rg = new THREE.Group();
          for (let ti = -1; ti <= 1; ti++) {
            const tie = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.14), railWoodMat);
            tie.position.set(0, 0.03, ti * 0.3);
            rg.add(tie);
          }
          [-0.24, 0.24].forEach((rx) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 1.0), railIronMat);
            rail.position.set(rx, 0.06, 0);
            rg.add(rail);
          });
          rg.position.set(x, 0, y);
          activeGroup.add(rg);
        } else if (ch === 'F') {
          const m = new THREE.Mesh(tileBox, cobbleMat);
          m.position.set(x, 0.01, y); m.receiveShadow = true;
          activeGroup.add(m);
          if (!fountainBuilt) {
            fountainBuilt = true;
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/fountain.png'), transparent: true, alphaTest: 0.06 }));
            sp.scale.set(2.55, 2.55, 1);
            sp.position.set(x + 0.5, 1.25, y);
            activeGroup.add(sp);
          }
        } else if (ch === 'S') {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.75, 8), mat(0x6b4226));
          post.position.set(x, 0.37, y);
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.1), mat(0xb87e4c));
          board.position.set(x, 0.72, y);
          activeGroup.add(post, board);
        } else if (ch === '#') {
          const rock = new THREE.Mesh(wallBox, mat(0x2c2942, { roughness: 0.9 }));
          rock.position.set(x, 0.85, y); rock.castShadow = true;
          activeGroup.add(rock);
        } else if (ch === '*') {
          // Illustrated Glowing Cyan-Amethyst Crystal Cluster from Sheet 3!
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/crystal_cluster.png'), transparent: true, alphaTest: 0.06 }));
          sp.scale.set(2.05, 2.05, 1);
          sp.position.set(x, 1.0, y);
          activeGroup.add(sp);
          worldAnimObjs.push({ mesh: sp, type: 'bob', baseY: 1.0, phase: (x + y) * 0.7 });
        } else if (ch === 'W' || ch === 't') {
          const wall = new THREE.Mesh(wallBox, mat(0x282438, { roughness: 0.85 }));
          wall.position.set(x, 0.85, y); wall.castShadow = true;
          activeGroup.add(wall);
          if (ch === 't') {
            const flame = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mat(0xffbe0b, { emissive: 0xff6d00, emissiveIntensity: 1.2 }));
            flame.position.set(x, 1.85, y);
            activeGroup.add(flame);
            worldAnimObjs.push({ mesh: flame, type: 'flicker' });
          }
        } else if (ch === 'r') {
          const m = new THREE.Mesh(tileBox, carpetMat);
          m.position.set(x, 0.02, y); m.receiveShadow = true;
          activeGroup.add(m);
        } else if (ch === 'L') {
          const m = new THREE.Mesh(tileBox, lavaMat);
          m.position.set(x, -0.02, y);
          activeGroup.add(m);
        } else if (ch === 'P' || ch === '>') {
          // Glowing Blue Stone Warp Portal Arch from Sheet 3!
          const pKey = `${x}_${y}`;
          if (!portalBuilt.has(pKey)) {
            let px = x;
            let py = y;
            if (x + 1 < W && rows[y][x + 1] === ch) {
              portalBuilt.add(`${x + 1}_${y}`);
              px = x + 0.5;
            } else if (y + 1 < H && rows[y + 1][x] === ch) {
              portalBuilt.add(`${x}_${y + 1}`);
              py = y + 0.5;
            }
            portalBuilt.add(pKey);
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/warp_portal.png'), transparent: true, alphaTest: 0.06 }));
            sp.scale.set(2.15, 2.15, 1);
            sp.position.set(px, 1.05, py);
            activeGroup.add(sp);
            worldAnimObjs.push({ mesh: sp, type: 'bob', baseY: 1.05, phase: x });
          }
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.32, 0.48, 22),
            new THREE.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(x, 0.06, y);
          activeGroup.add(ring);
          worldAnimObjs.push({ mesh: ring, type: 'spinZ' });
        } else if (ch === '+') {
          if (mapData.id === 'gua_kristal' && x > 12) {
            // Crystal Boss Arena Giant Pedestal Crystal from Sheet 3!
            const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.22, 24), mat(0x9a9bb8, { roughness: 0.6 }));
            ped.position.set(x, 0.11, y);
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex('assets/world/boss_crystal.png'), transparent: true, alphaTest: 0.06 }));
            sp.scale.set(2.75, 2.75, 1);
            sp.position.set(x, 1.6, y);
            activeGroup.add(ped, sp);
            worldAnimObjs.push({ mesh: sp, type: 'bob', baseY: 1.6, phase: 0 });
          } else {
            const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.35, 10), mat(0xb8c2d1));
            ped.position.set(x, 0.18, y);
            const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mat(0x80ffdb, { emissive: 0x4cc9f0, emissiveIntensity: 1 }));
            gem.position.set(x, 0.85, y);
            activeGroup.add(ped, gem);
            worldAnimObjs.push({ mesh: gem, type: 'spin' });
          }
        }
      }
    }

    // Scenic Ambient Wild Mobs hopping gently in the fields (matches Sheet 3 live world!)
    const scenicMobs = [];
    if (mapData.id === 'hutan_zamrud') {
      scenicMobs.push(
        { img: 'assets/monsters/slime.png', x: 4.5, y: 11.2, s: 1.05 },
        { img: 'assets/monsters/slime.png', x: 6.2, y: 10.4, s: 0.92 },
        { img: 'assets/monsters/wolf.png', x: 17.5, y: 9.8, s: 1.1 },
        { img: 'assets/monsters/wolf.png', x: 18.8, y: 10.8, s: 1.02 }
      );
    } else if (mapData.id === 'hutan_jamur') {
      scenicMobs.push(
        { img: 'assets/monsters/mushroom.png', x: 4.5, y: 4.2, s: 1.05 },
        { img: 'assets/monsters/mushroom.png', x: 16.5, y: 3.5, s: 1.0 },
        { img: 'assets/monsters/goblin.png', x: 5.5, y: 10.5, s: 1.05 }
      );
    }
    scenicMobs.forEach((mob, idx) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadLunaTex(mob.img), transparent: true, alphaTest: 0.06 }));
      sp.scale.set(mob.s, mob.s, 1);
      sp.position.set(mob.x, mob.s * 0.45, mob.y);
      activeGroup.add(sp);
      worldAnimObjs.push({ mesh: sp, type: 'hop', baseY: mob.s * 0.45, phase: idx * 1.4 });
    });

    (mapData.chests || []).forEach((chest) => {
      const c3d = createChest3D(!!state.openedChests[chest.id]);
      c3d.position.set(chest.x, 0, chest.y);
      activeGroup.add(c3d);
      worldChests[chest.id] = c3d;
    });

    (mapData.npcs || []).forEach((npc) => {
      if (npc.flagRequiredAbsent && state.flags[npc.flagRequiredAbsent]) return;
      const n3d = createChibi3D(npc.style, 'knight', 'male', npc.name);
      // Use Baby Gryphon sprite directly for Crystal Guardian Mini Boss!
      if (npc.enemyId === 'crystal_guardian' && n3d.userData && n3d.userData.sprite) {
        const gTex = loadLunaTex('assets/monsters/crystal_guardian.png');
        n3d.userData.texFront = gTex;
        n3d.userData.texSide = gTex;
        n3d.userData.texBack = gTex;
        n3d.userData.texAttack = gTex;
        n3d.userData.sprite.material.map = gTex;
        n3d.userData.sprite.material.needsUpdate = true;
      }
      n3d.position.set(npc.x, 0, npc.y);
      n3d.rotation.y = dirToAngle(npc.dir || 'down');
      activeGroup.add(n3d);
      worldNpcs.push({ id: npc.id, mesh: n3d, npc });
    });

    const hClass = state.hero.heroClass || 'knight';
    const hGender = state.hero.gender || 'male';
    worldHeroKey = `${hClass}_${hGender}_${state.hero.name}`;
    worldHero = createChibi3D('hero', hClass, hGender, state.hero.name);
    worldHero.position.set(state.x, 0, state.y);
    worldHero.rotation.y = dirToAngle(state.dir);
    activeGroup.add(worldHero);

    // Initialize Companion Pet & Rideable Mount
    worldPet = null;
    worldPetId = 'none';
    petPos = new THREE.Vector3(state.x - 0.85, 0, state.y + 0.55);
    worldMount = null;
    worldMountId = 'none';
    syncWorldPetAndMount(state);

    camPos.set(state.x, 6.2, state.y + 6.5);
    camLook.set(state.x, 0.75, state.y);
  }

  function createPetOrMountSprite(path, size, shadowRad) {
    const grp = new THREE.Group();
    const sh = new THREE.Mesh(
      new THREE.CircleGeometry(shadowRad, 18),
      new THREE.MeshBasicMaterial({ color: 0x0a1426, transparent: true, opacity: 0.32, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.025;
    grp.add(sh);

    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: loadLunaTex(path), transparent: true, alphaTest: 0.06 })
    );
    sp.scale.set(size, size, 1);
    sp.position.y = size * 0.46;
    grp.add(sp);
    grp.userData = { sprite: sp, baseSize: size, flipX: 1 };
    return grp;
  }

  function syncWorldPetAndMount(state) {
    if (!activeGroup || !worldHero) return;
    const desiredPet = (state.hero && state.hero.pet) || 'none';
    const desiredMount = (state.hero && state.hero.mount) || 'none';

    if (desiredPet !== worldPetId) {
      if (worldPet) {
        activeGroup.remove(worldPet);
        worldPet = null;
      }
      worldPetId = desiredPet;
      if (desiredPet === 'bunny' || desiredPet === 'dragon') {
        worldPet = createPetOrMountSprite(`assets/pets/pet_${desiredPet}.png`, 1.02, 0.3);
        if (!petPos) petPos = new THREE.Vector3(state.x - 0.85, 0, state.y + 0.55);
        worldPet.position.copy(petPos);
        activeGroup.add(worldPet);
      }
    }

    if (desiredMount !== worldMountId) {
      if (worldMount) {
        activeGroup.remove(worldMount);
        worldMount = null;
      }
      worldMountId = desiredMount;
      if (desiredMount === 'bird' || desiredMount === 'sheep') {
        worldMount = createPetOrMountSprite(`assets/pets/mount_${desiredMount}.png`, 1.98, 0.58);
        worldMount.userData.sprite.renderOrder = 1;
        worldHero.userData.sprite.renderOrder = 2;
        worldHero.userData.mountLift = 0.56;
        activeGroup.add(worldMount);
      } else {
        worldHero.userData.mountLift = 0;
        worldHero.userData.sprite.renderOrder = 0;
      }
    }
  }

  function dirToAngle(dir) {
    if (dir === 'up') return Math.PI;
    if (dir === 'left') return -Math.PI / 2;
    if (dir === 'right') return Math.PI / 2;
    return 0;
  }

  function renderWorld(mapData, state, pxTile, pyTile, walking) {
    if (!ready) return;
    tick++;

    const hKey = `${state.hero.heroClass || 'knight'}_${state.hero.gender || 'male'}_${state.hero.name}`;
    if (currentMode !== 'world' || worldMapId !== mapData.id || worldHeroKey !== hKey) {
      buildWorldScene(mapData, state);
    }

    worldNpcs.forEach((entry) => {
      if (entry.npc.flagRequiredAbsent && state.flags[entry.npc.flagRequiredAbsent]) {
        entry.mesh.visible = false;
      } else {
        animateChibi(entry.mesh, false, tick);
      }
    });
    Object.entries(worldChests).forEach(([cid, c3d]) => {
      const target = state.openedChests[cid] ? -1.25 : 0;
      c3d.userData.lidPivot.rotation.x += (target - c3d.userData.lidPivot.rotation.x) * 0.2;
    });

    // Smooth 4-directional Luna Legacy pose switching + walk stride!
    syncWorldPetAndMount(state);
    worldHero.position.set(pxTile, 0, pyTile);
    animateChibi(worldHero, walking, tick, null, state.dir);

    // Rideable Mount right beneath Hero (synced gallop + direction flip!)
    if (worldMount) {
      const mU = worldMount.userData;
      if (state.dir === 'right') mU.flipX = -1;
      else if (state.dir === 'left') mU.flipX = 1;
      worldMount.position.set(pxTile, 0, pyTile + 0.04);
      const gall = walking ? Math.abs(Math.sin(tick * 0.44)) * 0.16 : Math.sin(tick * 0.09) * 0.025;
      mU.sprite.position.y = mU.baseSize * 0.44 + gall;
      const sq = walking ? Math.sin(tick * 0.44) * 0.045 : 0;
      mU.sprite.scale.set(mU.flipX * mU.baseSize * (1 + Math.abs(sq)), mU.baseSize * (1 - Math.abs(sq)), 1);
    }

    // Cute Companion Pet smoothly following behind Hero!
    if (worldPet && petPos) {
      const behindMap = {
        up: [0.35, 0.92],
        down: [-0.55, -0.82],
        left: [0.95, 0.2],
        right: [-0.95, 0.2]
      };
      const [bx, bz] = behindMap[state.dir] || [-0.6, 0.7];
      const tx = pxTile + bx;
      const tz = pyTile + bz;
      const dx = tx - petPos.x;
      const dz = tz - petPos.z;
      const dist = Math.hypot(dx, dz);
      petPos.x += dx * 0.1;
      petPos.z += dz * 0.1;
      worldPet.position.set(petPos.x, 0, petPos.z);

      const pU = worldPet.userData;
      if (Math.abs(dx) > 0.02) pU.flipX = dx > 0 ? -1 : 1;
      const hopping = dist > 0.12 || walking;
      const hop = hopping ? Math.abs(Math.sin(tick * 0.34)) * 0.22 : Math.abs(Math.sin(tick * 0.1)) * 0.05;
      pU.sprite.position.y = pU.baseSize * 0.45 + hop;
      pU.sprite.scale.set(pU.flipX * pU.baseSize, pU.baseSize, 1);
    }

    heroPointLight.position.set(pxTile, 2.2, pyTile);

    // Update overworld 3D slash arcs
    for (let i = worldEffects.length - 1; i >= 0; i--) {
      const ef = worldEffects[i];
      ef.life--;
      const prog = 1 - ef.life / ef.maxLife;
      ef.mesh.scale.setScalar(1 + prog * 0.65);
      ef.mesh.material.opacity = Math.max(0, 1 - prog);
      if (ef.life <= 0) {
        activeGroup.remove(ef.mesh);
        worldEffects.splice(i, 1);
      }
    }

    worldAnimObjs.forEach((o) => {
      if (o.type === 'spin') o.mesh.rotation.y += 0.03;
      else if (o.type === 'spinZ') o.mesh.rotation.z += 0.04;
      else if (o.type === 'flicker') o.mesh.scale.setScalar(0.92 + Math.sin(tick * 0.35) * 0.12);
      else if (o.type === 'bob') o.mesh.position.y = o.baseY + Math.sin(tick * 0.07 + (o.phase || 0)) * 0.08;
      else if (o.type === 'hop') o.mesh.position.y = o.baseY + Math.abs(Math.sin(tick * 0.11 + (o.phase || 0))) * 0.18;
    });

    // More dramatic, lower MMORPG 3D over-the-shoulder follow camera!
    const goalPos = new THREE.Vector3(pxTile, 4.7, pyTile + 6.3);
    const goalLook = new THREE.Vector3(pxTile, 0.95, pyTile - 0.6);
    camPos.lerp(goalPos, 0.14);
    camLook.lerp(goalLook, 0.18);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    renderer.render(scene, camera);
  }

  // ---------- 3D TITLE SCREEN ----------
  function setupTitleScene() {
    currentMode = 'title';
    clearGroup(activeGroup);
    titleChars = [];
    titleClouds = [];

    scene.background = new THREE.Color(0x52b2f0);
    scene.fog = new THREE.Fog(0x9ce2ff, 14, 38);
    hemiLight.color.setHex(0xeaf8ff);
    hemiLight.groundColor.setHex(0x3a6e34);
    sunLight.intensity = 0.95;
    heroPointLight.intensity = 0;

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(24, 32),
      mat(0xffffff, { map: getWorldTexture('grass'), roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    activeGroup.add(ground);

    const bigTree = createLunaTree3D(2.7);
    bigTree.position.set(0, 0, -2.8);
    activeGroup.add(bigTree);

    [[-5.5, -2.5], [5.5, -2.5], [-7, 1.5], [7, 1.5]].forEach(([tx, tz]) => {
      const t = createLunaTree3D(1.3);
      t.position.set(tx, 0, tz);
      activeGroup.add(t);
    });

    for (let i = 0; i < 5; i++) {
      const cl = new THREE.Group();
      const cm = mat(0xffffff, { roughness: 0.95 });
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), cm);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), cm);
      s2.position.set(0.8, -0.1, 0);
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), cm);
      s3.position.set(-0.75, -0.12, 0);
      cl.add(s1, s2, s3);
      cl.position.set(-10 + i * 5, 5.2 + (i % 2) * 0.9, -9 - (i % 3) * 2);
      activeGroup.add(cl);
      titleClouds.push(cl);
    }

    const roster = [
      { cls: 'knight', g: 'male', x: -2.4, z: 0.9 },
      { cls: 'elf', g: 'female', x: -0.9, z: 1.3 },
      { cls: 'mage', g: 'female', x: 0.9, z: 1.3 },
      { cls: 'ninja', g: 'male', x: 2.4, z: 0.9 }
    ];
    roster.forEach((r) => {
      const ch = createChibi3D('hero', r.cls, r.g);
      ch.position.set(r.x, 0, r.z);
      ch.rotation.y = r.x * -0.12;
      activeGroup.add(ch);
      titleChars.push(ch);
    });
  }

  function renderTitle() {
    if (!ready) return;
    tick++;
    if (currentMode !== 'title') setupTitleScene();

    titleChars.forEach((ch, idx) => animateChibi(ch, false, tick + idx * 14));
    titleClouds.forEach((cl) => {
      cl.position.x += 0.015;
      if (cl.position.x > 14) cl.position.x = -14;
    });

    camera.position.set(Math.sin(tick * 0.008) * 1.1, 2.25, 6.0);
    camera.lookAt(0, 1.25, -0.4);
    renderer.render(scene, camera);
  }

  // ---------- 3D PROLOGUE SCENE ----------
  function setupPrologueScene() {
    currentMode = 'prologue';
    clearGroup(activeGroup);
    prologueHero = null;
    prologueHeroKey = '';

    scene.background = new THREE.Color(0x10193b);
    scene.fog = new THREE.Fog(0x10193b, 8, 22);
    hemiLight.color.setHex(0xb8e0ff);
    hemiLight.groundColor.setHex(0x1d254f);
    sunLight.intensity = 0.95;
    heroPointLight.color.setHex(0x80ffdb);
    heroPointLight.intensity = 0.65;
    heroPointLight.position.set(0, 2.6, 2.5);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.3, 28), mat(0x243b7a, { roughness: 0.5 }));
    ped.position.y = -0.15; ped.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.05, 8, 36), mat(0xf4c44e, { emissive: 0xd99b18, emissiveIntensity: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;
    activeGroup.add(ped, ring);

    prologueElder = createChibi3D('elder', 'knight', 'male', 'Tetua Aldric');
    prologueElder.position.set(0, 0, 0);
    activeGroup.add(prologueElder);
  }

  function renderPrologue(showHero, heroState) {
    if (!ready) return;
    tick++;
    if (currentMode !== 'prologue') setupPrologueScene();

    if (showHero && heroState) {
      const hKey = `${heroState.heroClass || 'knight'}_${heroState.gender || 'male'}_${heroState.name}`;
      if (!prologueHero || prologueHeroKey !== hKey) {
        if (prologueHero) activeGroup.remove(prologueHero);
        prologueHeroKey = hKey;
        prologueHero = createChibi3D('hero', heroState.heroClass || 'knight', heroState.gender || 'male', heroState.name);
        prologueHero.position.set(0.95, 0, 0.25);
        prologueHero.rotation.y = -0.22;
        activeGroup.add(prologueHero);
      }
      prologueElder.position.x += (-0.95 - prologueElder.position.x) * 0.12;
      animateChibi(prologueHero, false, tick + 10);
    } else {
      prologueElder.position.x = 0;
    }

    animateChibi(prologueElder, false, tick);
    camera.position.set(0, 1.85, 4.3);
    camera.lookAt(0, 0.95, 0);
    renderer.render(scene, camera);
  }

  // ---------- 3D BATTLE ARENA WITH EPIC MMORPG SKILL VFX ----------
  function setupBattleScene(bgType, hero, enemyId) {
    currentMode = 'battle';
    clearGroup(activeGroup);
    battleParticles = [];
    battleProjectiles = [];
    battleVfx = [];
    battleSlashArc = null;
    battleCamShake = 0;
    battleAnim = { type: 'idle', timer: 0, duration: 1 };

    const isBoss = enemyId === 'malakor' || enemyId === 'crystal_guardian';

    if (bgType === 'cave') {
      scene.background = new THREE.Color(0x13142e);
      scene.fog = new THREE.Fog(0x13142e, 10, 30);
      hemiLight.color.setHex(0x80ffdb);
      hemiLight.groundColor.setHex(0x28264a);
      sunLight.intensity = 0.78;
    } else if (bgType === 'castle') {
      scene.background = new THREE.Color(0x1c0b17);
      scene.fog = new THREE.Fog(0x24121b, 10, 32);
      hemiLight.color.setHex(0xffb57a);
      hemiLight.groundColor.setHex(0x291a26);
      sunLight.intensity = 0.85;
    } else {
      scene.background = new THREE.Color(0x4aa8eb);
      scene.fog = new THREE.Fog(0x95dbff, 14, 38);
      hemiLight.color.setHex(0xe0f5ff);
      hemiLight.groundColor.setHex(0x3a6e34);
      sunLight.intensity = 0.96;
    }

    const gKind = bgType === 'cave' ? 'cave' : bgType === 'castle' ? 'castle' : 'grass';
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(20, 36),
      mat(0xffffff, { map: getWorldTexture(gKind), roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    activeGroup.add(ground);

    // Dramatic jagged arena rock ring / cliffs (like Primordius Dungeon!)
    if (bgType === 'castle' || bgType === 'cave') {
      const cliffCol = bgType === 'castle' ? 0x3b2d30 : 0x292b4a;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const r = 10.5 + (i % 3) * 1.1;
        const h = 3.2 + (i % 4) * 1.4;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.15 + (i % 2) * 0.4, h, 6), mat(cliffCol, { roughness: 0.92 }));
        spire.position.set(Math.cos(ang) * r, h * 0.45, Math.sin(ang) * r);
        spire.rotation.y = i;
        activeGroup.add(spire);
      }
    } else {
      [[-6.5, -5], [-3.2, -7.2], [3.2, -7.2], [6.5, -5], [-8.5, -1.5], [8.5, -1.5]].forEach(([tx, tz]) => {
        const t = createLunaTree3D(1.55);
        t.position.set(tx, 0, tz);
        activeGroup.add(t);
      });
    }

    // Glowing Red Boss AoE Telegraph Ring on ground (expands when boss charges!)
    battleDangerAoe = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 32),
      new THREE.MeshBasicMaterial({ color: 0xe61c2e, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
    );
    battleDangerAoe.rotation.x = -Math.PI / 2;
    battleDangerAoe.position.set(-1.6, 0.04, 1.3);
    battleDangerAoe.visible = false;
    activeGroup.add(battleDangerAoe);

    // Glowing Arcane Rune Ring under Hero/Enemy during big skills
    battleRuneCircle = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.95, 32),
      new THREE.MeshBasicMaterial({ color: 0x9d4edd, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false })
    );
    battleRuneCircle.rotation.x = -Math.PI / 2;
    battleRuneCircle.position.set(1.6, 0.05, -0.7);
    activeGroup.add(battleRuneCircle);

    // 3D Chibi Hero (foreground left-center over-the-shoulder angle!)
    battleHero = createChibi3D('hero', hero.heroClass || 'knight', hero.gender || 'male');
    battleHero.position.set(-1.65, 0, 1.35);
    battleHero.rotation.y = 2.45;
    activeGroup.add(battleHero);

    // 3D Shield Energy Dome
    battleShieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 18, 16),
      mat(0x4cc9f0, { emissive: 0x00b4d8, emissiveIntensity: 0.65, transparent: true, opacity: 0.28 })
    );
    battleShieldMesh.position.set(-1.65, 0.85, 1.35);
    battleShieldMesh.visible = false;
    activeGroup.add(battleShieldMesh);

    // 3D Enemy / Towering Boss!
    battleEnemy = createEnemy3D(enemyId);
    battleEnemy.position.set(1.55, 0, -0.85);
    battleEnemy.rotation.y = -0.65;
    if (isBoss) battleEnemy.scale.setScalar(1.55);
    else battleEnemy.scale.setScalar(1.15);
    activeGroup.add(battleEnemy);
  }

  // Spawn dramatic ground crystal/fire spikes erupting out of the arena floor!
  function spawnGroundSpikes(centerX, centerZ, colorHex, count = 12) {
    const sMat = mat(colorHex, { emissive: colorHex, emissiveIntensity: 0.65, roughness: 0.3 });
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const rad = 0.5 + Math.random() * 2.1;
      const h = 1.2 + Math.random() * 1.4;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28 + Math.random() * 0.14, h, 5), sMat);
      spike.position.set(centerX + Math.cos(ang) * rad, -h * 0.5, centerZ + Math.sin(ang) * rad);
      spike.rotation.z = (Math.random() - 0.5) * 0.4;
      spike.rotation.x = (Math.random() - 0.5) * 0.4;
      activeGroup.add(spike);
      battleVfx.push({
        type: 'spike',
        mesh: spike,
        targetY: h * 0.42,
        life: 34,
        maxLife: 34
      });
    }
  }

  // Spawn towering spinning 3D Tornado / Vortex column (like Echoes of Creation 00:06!)
  function spawnVortexPillar(cx, cz, colorHex) {
    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    const vMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.95 + i * 0.35, 0.32 + i * 0.12, 3.8, 14, 1, true), vMat);
      cone.position.y = 1.9;
      cone.rotation.y = i * 0.8;
      grp.add(cone);
    }
    activeGroup.add(grp);
    battleVfx.push({ type: 'vortex', mesh: grp, life: 36, maxLife: 36 });
  }

  // Spawn vertical radiant Light Pillar (for Jump-Slam / Heal!)
  function spawnLightPillar(cx, cz, colorHex) {
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.15, 5.2, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
    );
    cyl.position.set(cx, 2.6, cz);
    activeGroup.add(cyl);
    battleVfx.push({ type: 'pillar', mesh: cyl, life: 28, maxLife: 28 });
  }

  function triggerBattleBurst(onEnemy, colorHex, actionKind = 'slash') {
    if (!ready || currentMode !== 'battle') return;
    battleCamShake = actionKind === 'meteor' || actionKind === 'boss_ult' ? 20 : 12;

    if (onEnemy) {
      if (actionKind === 'fireball' || actionKind === 'jumpslam') {
        // Epic Jump-Slam + Vertical Light Pillar + Erupting Fire Spikes!
        battleAnim = { type: 'jumpslam', timer: 30, duration: 30 };
        spawnLightPillar(-1.65, 1.35, 0xe0f7ff);
        spawnGroundSpikes(1.55, -0.85, 0xff6d00, 12);
        battleRuneCircle.material.color.setHex(0xff6d00);
        battleRuneCircle.material.opacity = 0.85;
      } else if (actionKind === 'thunder' || actionKind === 'vortex') {
        // Towering 3D Spinning Vortex Tornado + Violet Arcane Ground Rune!
        battleAnim = { type: 'cast', timer: 32, duration: 32 };
        spawnVortexPillar(1.55, -0.85, colorHex || 0x80ffdb);
        battleRuneCircle.material.color.setHex(0x9d4edd);
        battleRuneCircle.material.opacity = 0.9;
      } else if (actionKind === 'meteor') {
        // Giant Meteor + Massive Golden Crystal Spike Eruption!
        battleAnim = { type: 'cast', timer: 34, duration: 34 };
        spawnGroundSpikes(1.55, -0.85, 0xffbe0b, 16);
        spawnLightPillar(1.55, -0.85, 0xc77dff);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 14, 14),
          mat(0xff6d00, { emissive: 0xffbe0b, emissiveIntensity: 1.4 })
        );
        orb.position.set(1.55, 5.5, -0.85);
        activeGroup.add(orb);
        battleVfx.push({ type: 'meteor', mesh: orb, life: 20, maxLife: 20 });
      } else if (actionKind === 'magic') {
        battleAnim = { type: 'cast', timer: 24, duration: 24 };
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 12, 12),
          mat(colorHex || 0xff6d00, { emissive: colorHex || 0xff6d00, emissiveIntensity: 1.2 })
        );
        orb.position.set(-1.3, 1.15, 0.95);
        activeGroup.add(orb);
        battleProjectiles.push({ mesh: orb, progress: 0, color: colorHex || 0xff6d00 });
      } else {
        // Fast 3D Dash + Multi-Crescent Slash Arc!
        battleAnim = { type: 'slash', timer: 24, duration: 24 };
        if (battleSlashArc) activeGroup.remove(battleSlashArc);
        battleSlashArc = new THREE.Mesh(
          new THREE.RingGeometry(0.75, 1.55, 22, 1, -0.8, 2.6),
          new THREE.MeshBasicMaterial({ color: colorHex || 0xe8f6ff, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
        );
        battleSlashArc.position.set(1.1, 1.15, -0.45);
        battleSlashArc.rotation.set(0.35, -0.4, 0.2);
        activeGroup.add(battleSlashArc);
      }
    } else {
      // Enemy hitting Hero!
      if (actionKind === 'boss_ult') {
        spawnGroundSpikes(-1.65, 1.35, 0xffbe0b, 14);
        spawnLightPillar(-1.65, 1.35, 0xff2a55);
      } else if (actionKind === 'heal') {
        spawnLightPillar(-1.65, 1.35, 0x54f09d);
      }
    }

    spawn3DParticles(
      onEnemy ? new THREE.Vector3(1.55, 1.1, -0.85) : new THREE.Vector3(-1.65, 0.95, 1.35),
      colorHex || 0xffd166
    );
  }

  function spawn3DParticles(origin, colorHex) {
    const pMat = mat(colorHex, { emissive: colorHex, emissiveIntensity: 0.95 });
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), pMat);
      m.position.copy(origin);
      const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
      const spd = 0.09 + Math.random() * 0.14;
      activeGroup.add(m);
      battleParticles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 0.08 + Math.random() * 0.15,
        vz: Math.sin(ang) * spd,
        life: 24
      });
    }
  }

  function renderBattle(bState) {
    if (!ready || !bState) return;
    tick++;
    if (currentMode !== 'battle') {
      setupBattleScene(bState.bgType, bState.hero, bState.enemy.id);
    }

    // Hero 3D dash / jump-slam / sword swing / cast animation
    let dash = 0;
    let jumpY = 0;
    if (battleAnim.timer > 0) {
      const p = 1 - battleAnim.timer / battleAnim.duration;
      if (battleAnim.type === 'slash') {
        dash = Math.sin(p * Math.PI) * 2.35;
      } else if (battleAnim.type === 'jumpslam') {
        dash = Math.sin(p * Math.PI) * 2.1;
        jumpY = Math.sin(p * Math.PI) * 2.25;
      }
      battleAnim.timer--;
      if (battleAnim.timer <= 0) {
        battleAnim.type = 'idle';
        if (battleSlashArc) {
          activeGroup.remove(battleSlashArc);
          battleSlashArc = null;
        }
      }
    }

    const hShake = bState.heroShake > 0 ? Math.sin(tick * 2.1) * 0.16 : 0;
    battleHero.position.set(-1.65 + dash * 0.9 + hShake, jumpY, 1.35 - dash * 0.65);
    const animObj = battleAnim.timer > 0
      ? { type: battleAnim.type === 'jumpslam' ? 'slash' : battleAnim.type, timer: battleAnim.timer, duration: battleAnim.duration }
      : null;
    animateChibi(battleHero, dash > 0.25 && !animObj, tick, animObj, 'right');

    if (battleSlashArc) {
      battleSlashArc.rotation.z += 0.28;
      battleSlashArc.material.opacity = Math.max(0, battleAnim.timer / battleAnim.duration);
    }

    // Boss red AoE telegraph ring on floor when charging!
    if (battleDangerAoe) {
      battleDangerAoe.visible = !!bState.enemy.charging;
      if (battleDangerAoe.visible) {
        const pulse = 0.85 + Math.sin(tick * 0.22) * 0.15;
        battleDangerAoe.scale.setScalar(pulse);
        battleDangerAoe.material.opacity = 0.38 + Math.sin(tick * 0.22) * 0.16;
      }
    }

    if (battleRuneCircle && battleRuneCircle.material.opacity > 0) {
      battleRuneCircle.rotation.z += 0.05;
      battleRuneCircle.material.opacity = Math.max(0, battleRuneCircle.material.opacity - 0.02);
    }

    if (battleShieldMesh) {
      battleShieldMesh.visible = bState.barrierTurns > 0 || bState.defending;
      battleShieldMesh.position.set(battleHero.position.x, 0.85, battleHero.position.z);
      battleShieldMesh.rotation.y += 0.04;
    }

    // Update dramatic 3D skill VFX (spikes, vortex, light pillars, meteors)
    for (let i = battleVfx.length - 1; i >= 0; i--) {
      const fx = battleVfx[i];
      fx.life--;
      const p = 1 - fx.life / fx.maxLife;
      if (fx.type === 'spike') {
        if (p < 0.25) {
          fx.mesh.position.y += (fx.targetY - fx.mesh.position.y) * 0.45;
        } else if (p > 0.72) {
          fx.mesh.position.y -= 0.12;
        }
      } else if (fx.type === 'vortex') {
        fx.mesh.rotation.y += 0.28;
        const sc = p < 0.2 ? p * 5 : (1 - (p - 0.2) * 0.4);
        fx.mesh.scale.set(sc, 1, sc);
        fx.mesh.children.forEach((ch) => { ch.material.opacity = Math.max(0, 0.65 * (1 - p)); });
      } else if (fx.type === 'pillar') {
        fx.mesh.rotation.y += 0.12;
        fx.mesh.scale.set(1 + p * 0.35, 1, 1 + p * 0.35);
        fx.mesh.material.opacity = Math.max(0, 0.58 * (1 - p));
      } else if (fx.type === 'meteor') {
        fx.mesh.position.y = 5.5 * (1 - p) + 0.5;
        fx.mesh.scale.setScalar(1 + p * 0.9);
      }
      if (fx.life <= 0) {
        activeGroup.remove(fx.mesh);
        battleVfx.splice(i, 1);
      }
    }

    // Flying 3D spell projectiles
    for (let i = battleProjectiles.length - 1; i >= 0; i--) {
      const pr = battleProjectiles[i];
      pr.progress += 0.085;
      const t = Math.min(1, pr.progress);
      pr.mesh.position.set(-1.3 + 2.85 * t, 1.15 + Math.sin(t * Math.PI) * 0.75, 0.95 - 1.8 * t);
      pr.mesh.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.6);
      if (pr.progress >= 1) {
        spawn3DParticles(pr.mesh.position.clone(), pr.color);
        activeGroup.remove(pr.mesh);
        battleProjectiles.splice(i, 1);
      }
    }

    // Enemy 3D animations & recoil
    if (battleEnemy) {
      const alive = bState.enemy.hp > 0 || bState.enemyShake > 0;
      battleEnemy.visible = alive;
      if (alive) {
        const recoil = bState.enemyShake > 0 ? (bState.enemyShake / 20) * 0.5 : 0;
        const eShake = bState.enemyShake > 0 ? Math.sin(tick * 2.4) * 0.2 : 0;
        const bob = Math.sin(tick * 0.08) * 0.1;
        battleEnemy.position.set(1.55 + recoil + eShake, bob, -0.85 - recoil * 0.3);

        const u = battleEnemy.userData || {};
        if (u.squashSprite) {
          const sq = Math.sin(tick * 0.11) * 0.055;
          const bs = u.baseSize || 1.75;
          u.squashSprite.scale.set(bs * (1 - sq), bs * (1 + sq), 1);
          u.squashSprite.material.color.setHex(bState.enemyShake > 0 && tick % 4 < 2 ? 0xff758f : 0xffffff);
        }
        if (u.bossRing) {
          u.bossRing.rotation.z += 0.035;
          const rp = 1 + Math.sin(tick * 0.1) * 0.08;
          u.bossRing.scale.setScalar(rp);
        }
        if (u.orbitOrb) {
          u.orbitOrb.position.x = Math.cos(tick * 0.08) * 1.05;
          u.orbitOrb.position.z = Math.sin(tick * 0.08) * 1.05;
          u.orbitOrb.rotation.y += 0.06;
        }
      }
    }

    // Update 3D particles
    for (let i = battleParticles.length - 1; i >= 0; i--) {
      const pt = battleParticles[i];
      pt.mesh.position.x += pt.vx;
      pt.mesh.position.y += pt.vy;
      pt.mesh.position.z += pt.vz;
      pt.vy -= 0.006;
      pt.life--;
      pt.mesh.scale.setScalar(Math.max(0.01, pt.life / 24));
      if (pt.life <= 0) {
        activeGroup.remove(pt.mesh);
        battleParticles.splice(i, 1);
      }
    }

    // Dynamic over-the-shoulder MMORPG Battle Camera + Impact Screen Shake!
    const shakeX = battleCamShake > 0 ? (Math.random() - 0.5) * 0.28 : 0;
    const shakeY = battleCamShake > 0 ? (Math.random() - 0.5) * 0.22 : 0;
    if (battleCamShake > 0) battleCamShake--;

    camera.position.set(-2.35 + Math.sin(tick * 0.01) * 0.4 + shakeX, 2.35 + shakeY, 5.55);
    camera.lookAt(0.45, 1.15, -0.35);
    renderer.render(scene, camera);
  }

  function isReady() {
    return ready;
  }

  return {
    init,
    isReady,
    renderTitle,
    renderPrologue,
    renderWorld,
    triggerWorldSlash,
    setupBattleScene,
    renderBattle,
    triggerBattleBurst
  };
})();
