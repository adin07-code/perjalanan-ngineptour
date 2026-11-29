/* =========================================================
   PERJALANAN NGINEPTOUR — Full 3D Luna-Style Engine (Three.js)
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

  // Scene root groups for clean switching
  let currentMode = null;
  let activeGroup = null;

  // World state refs
  let worldMapId = null;
  let worldHero = null;
  let worldHeroKey = '';
  let worldNpcs = [];
  let worldChests = {};
  let worldAnimObjs = [];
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
  let battleAnimObjs = [];
  let battleParticles = [];
  let battleLunge = 0;

  let tick = 0;
  const faceTexCache = {};
  const labelTexCache = {};

  // Shared palettes matching Sprites.HERO_STYLES
  const HERO_PAL = {
    knight: { hair: 0x69b4ff, hairCss: '#69b4ff', eyeCss: '#1e88e5', outfit: 0x2f68c4, cloak: 0xe84a5f, trim: 0xffd166, boot: 0x6b4226, skin: 0xffe1c9, elf: true, weapon: 'sword' },
    elf:    { hair: 0xdce6f7, hairCss: '#dce6f7', eyeCss: '#2ec4b6', outfit: 0x2a9d8f, cloak: 0x4cc9f0, trim: 0xffe699, boot: 0x5c3d2e, skin: 0xffe6d5, elf: true, weapon: 'crystal' },
    ninja:  { hair: 0x4a4e69, hairCss: '#4a4e69', eyeCss: '#ff4d6d', outfit: 0x25314d, cloak: 0xd9483b, trim: 0xf4a261, boot: 0x2b2d42, skin: 0xffdfc8, elf: false, weapon: 'blade' },
    mage:   { hair: 0xffb3d9, hairCss: '#ffb3d9', eyeCss: '#9b5de5', outfit: 0x392852, cloak: 0xff70a6, trim: 0xffd166, boot: 0x3c2a4d, skin: 0xffe4d1, elf: true, weapon: 'staff' }
  };

  const NPC_PAL = {
    elder:     { hair: 0xeef2f7, hairCss: '#eef2f7', eyeCss: '#3a7ca5', outfit: 0x5a4b81, cloak: 0x7c5cbf, trim: 0xffd166, boot: 0x4a3222, skin: 0xf7d5bc, beard: true },
    merchant:  { hair: 0x8c5327, hairCss: '#8c5327', eyeCss: '#2a9d8f', outfit: 0x2a9d8f, cloak: 0xe9c46a, trim: 0xfff3c4, boot: 0x59361e, skin: 0xffe0c7 },
    innkeeper: { hair: 0xe06377, hairCss: '#e06377', eyeCss: '#d64161', outfit: 0xf4a261, cloak: 0xfff0db, trim: 0xffd166, boot: 0x6b3e26, skin: 0xffe5d4, elf: true, female: true },
    guard:     { hair: 0x6c7a89, hairCss: '#6c7a89', eyeCss: '#2980b9', outfit: 0x5c6f8c, cloak: 0x3498db, trim: 0xa8dadc, boot: 0x2b303a, skin: 0xf7d6be },
    boss:      { hair: 0x240046, hairCss: '#240046', eyeCss: '#ffbe0b', outfit: 0x3c096c, cloak: 0x9e0059, trim: 0xff0054, boot: 0x10002b, skin: 0xc8a2f2, horns: true }
  };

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

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x45aef5);

      camera = new THREE.PerspectiveCamera(44, 672 / 480, 0.1, 140);
      camPos = new THREE.Vector3(0, 7, 8);
      camLook = new THREE.Vector3(0, 0.5, 0);

      hemiLight = new THREE.HemisphereLight(0xd9f2ff, 0x3e6b36, 0.85);
      scene.add(hemiLight);

      sunLight = new THREE.DirectionalLight(0xfff6dd, 1.05);
      sunLight.position.set(12, 22, 14);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 65;
      const d = 16;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      scene.add(sunLight);

      heroPointLight = new THREE.PointLight(0xffe8b0, 0.4, 9);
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
    while (grp.children.length > 0) {
      grp.remove(grp.children[0]);
    }
  }

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.65,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity || 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1,
      side: opts.side || THREE.FrontSide
    });
  }

  // ---------- PAINTED ANIME FACE TEXTURE FOR 3D CHIBI HEAD ----------
  function getAnimeFaceTexture(eyeCss, skinHex, isFemale, isBeard, isBoss) {
    const key = `${eyeCss}_${skinHex}_${isFemale}_${isBeard}_${isBoss}`;
    if (faceTexCache[key]) return faceTexCache[key];

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    const skinCss = '#' + skinHex.toString(16).padStart(6, '0');
    ctx.fillStyle = skinCss;
    ctx.fillRect(0, 0, 256, 256);

    // Front face sits around u = 0.5 (x = 128) on SphereGeometry rotated -PI/2
    const cx = 128;
    const ey = 132;

    const drawEye = (ex) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 14, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      const eg = ctx.createLinearGradient(ex, ey - 12, ex, ey + 15);
      eg.addColorStop(0, '#111827');
      eg.addColorStop(0.55, eyeCss);
      eg.addColorStop(1, isBoss ? '#ff6d00' : '#a5f3fc');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 2, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Anime highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 4, ey - 5, 4.5, 0, Math.PI * 2);
      ctx.arc(ex + 4, ey + 5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Eyelash
      ctx.strokeStyle = '#181828';
      ctx.lineWidth = isFemale ? 5.5 : 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey, 15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      if (isFemale) {
        const dir = ex < cx ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(ex + dir * 14, ey - 5);
        ctx.lineTo(ex + dir * 20, ey - 10);
        ctx.stroke();
      }
    };

    drawEye(cx - 24);
    drawEye(cx + 24);

    // Rosy anime cheeks
    if (!isBoss) {
      ctx.fillStyle = 'rgba(255, 110, 145, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx - 38, ey + 18, 12, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 38, ey + 18, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smile or Elder Beard
    if (isBeard) {
      ctx.fillStyle = '#eef2f7';
      ctx.beginPath();
      ctx.moveTo(cx - 26, ey + 20);
      ctx.quadraticCurveTo(cx, ey + 58, cx + 26, ey + 20);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = isBoss ? '#590d22' : '#9c5a4a';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, ey + 22, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    faceTexCache[key] = tex;
    return tex;
  }

  // ---------- FLOATING 3D NAMEPLATE SPRITE ----------
  function makeLabelSprite(text, color = '#ffe699', bg = 'rgba(12, 26, 66, 0.78)') {
    const key = `${text}_${color}_${bg}`;
    let tex = labelTexCache[key];
    if (!tex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext('2d');
      ctx.font = 'bold 26px sans-serif';
      const w = Math.min(240, ctx.measureText(text).width + 32);
      const x = (256 - w) / 2;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(x, 12, w, 40, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(191, 227, 255, 0.7)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 33);
      tex = new THREE.CanvasTexture(c);
      labelTexCache[key] = tex;
    }
    const sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(sm);
    sp.scale.set(1.65, 0.42, 1);
    return sp;
  }

  // ---------- LUNA ONLINE 3D CHIBI CHARACTER BUILDER ----------
  function createChibi3D(style, heroClass = 'knight', gender = 'male', labelText = '') {
    const isHero = style === 'hero' || !!HERO_PAL[style];
    const pal = isHero ? (HERO_PAL[style === 'hero' ? heroClass : style] || HERO_PAL.knight) : (NPC_PAL[style] || NPC_PAL.elder);
    const isFemale = (isHero && gender === 'female') || !!pal.female;

    const root = new THREE.Group();
    const bodyGrp = new THREE.Group();
    root.add(bodyGrp);

    // Legs / Boots
    const legGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.34, 10);
    const bootMat = mat(pal.boot, { roughness: 0.55 });
    const leftLeg = new THREE.Mesh(legGeo, bootMat);
    leftLeg.position.set(-0.14, 0.17, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(legGeo, bootMat);
    rightLeg.position.set(0.14, 0.17, 0);
    rightLeg.castShadow = true;
    bodyGrp.add(leftLeg, rightLeg);

    // Torso (flared dress cone for female, heroic tunic for male)
    const outfitMat = mat(pal.outfit, { roughness: 0.5 });
    let torso;
    if (isFemale) {
      torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.34, 0.46, 14), outfitMat);
      torso.position.y = 0.52;
      // Gold skirt trim ring
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 18), mat(pal.trim, { metalness: 0.4 }));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.32;
      bodyGrp.add(trim);
    } else {
      torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.46, 12), outfitMat);
      torso.position.y = 0.53;
    }
    torso.castShadow = true;
    bodyGrp.add(torso);

    // Belt + Gold Buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.08, 12), mat(0x3b2820));
    belt.position.y = 0.44;
    bodyGrp.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.06), mat(pal.trim, { metalness: 0.55, roughness: 0.3 }));
    buckle.position.set(0, 0.44, 0.23);
    bodyGrp.add(buckle);

    // Cape behind back
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.05), mat(pal.cloak, { roughness: 0.7 }));
    cape.position.set(0, 0.52, -0.22);
    cape.rotation.x = 0.18;
    cape.castShadow = true;
    bodyGrp.add(cape);

    // Articulated Arms
    const armGeo = new THREE.CylinderGeometry(0.08, 0.075, 0.34, 10);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.29, 0.68, 0);
    const lArmMesh = new THREE.Mesh(armGeo, outfitMat);
    lArmMesh.position.y = -0.14;
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mat(pal.skin));
    lHand.position.y = -0.31;
    leftArm.add(lArmMesh, lHand);
    bodyGrp.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.29, 0.68, 0);
    const rArmMesh = new THREE.Mesh(armGeo, outfitMat);
    rArmMesh.position.y = -0.14;
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mat(pal.skin));
    rHand.position.y = -0.31;
    rightArm.add(rArmMesh, rHand);

    // 3D Weapon in Hero's right hand!
    if (isHero) {
      const wep = new THREE.Group();
      wep.position.set(0, -0.32, 0.08);
      wep.rotation.x = Math.PI / 2.6;
      if (pal.weapon === 'staff') {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), mat(0x7f4f24));
        rod.position.y = 0.25;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 12, 12),
          mat(0xff70a6, { emissive: 0xff4d94, emissiveIntensity: 0.65, roughness: 0.2 })
        );
        orb.position.y = 0.76;
        wep.add(rod, orb);
      } else {
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), mat(0x5c3317));
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.06), mat(0xffd166, { metalness: 0.6 }));
        guard.position.y = 0.1;
        const bladeColor = pal.weapon === 'crystal' ? 0x80ffdb : pal.weapon === 'blade' ? 0xdbe4ee : 0xcce4ff;
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.68, 0.03),
          mat(bladeColor, { metalness: 0.55, roughness: 0.2, emissive: pal.weapon === 'crystal' ? 0x00b4d8 : 0x224477, emissiveIntensity: 0.3 })
        );
        blade.position.y = 0.46;
        wep.add(hilt, guard, blade);
      }
      rightArm.add(wep);
    }
    bodyGrp.add(rightArm);

    // Big Cute Luna Online Chibi Head with crisp 3D Anime Eyes & Face!
    const headGrp = new THREE.Group();
    headGrp.position.y = 1.12;
    const headSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 22, 18),
      mat(pal.skin, { roughness: 0.55 })
    );
    headSphere.castShadow = true;
    headGrp.add(headSphere);

    // Crisp 3D Luna Online Anime Eyes (always razor-sharp & visible on +Z front!)
    const eyeCol = parseInt(pal.eyeCss.replace('#', ''), 16) || 0x1e88e5;
    [-1, 1].forEach((side) => {
      const ex = side * 0.135;
      const ey = -0.02;
      const ez = 0.34;

      // White sclera
      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 12, 10),
        mat(0xffffff, { roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.15 })
      );
      sclera.scale.set(0.92, 1.15, 0.38);
      sclera.position.set(ex, ey, ez);
      headGrp.add(sclera);

      // Vibrant anime iris
      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 12, 10),
        mat(eyeCol, { roughness: 0.15, emissive: eyeCol, emissiveIntensity: pal.horns ? 0.85 : 0.35 })
      );
      iris.scale.set(0.88, 1.12, 0.35);
      iris.position.set(ex, ey - 0.008, ez + 0.018);
      headGrp.add(iris);

      // Dark pupil
      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 10, 8),
        mat(0x0f172a, { roughness: 0.1 })
      );
      pupil.scale.set(0.9, 1.1, 0.35);
      pupil.position.set(ex, ey - 0.005, ez + 0.03);
      headGrp.add(pupil);

      // Sparkling white anime eye highlights
      const shine1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 8, 8),
        mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1 })
      );
      shine1.position.set(ex - 0.025, ey + 0.032, ez + 0.038);
      const shine2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.013, 8, 8),
        mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1 })
      );
      shine2.position.set(ex + 0.024, ey - 0.028, ez + 0.038);
      headGrp.add(shine1, shine2);

      // Upper eyelash arc (thicker + cute wing for female!)
      const lash = new THREE.Mesh(
        new THREE.BoxGeometry(isFemale ? 0.165 : 0.145, isFemale ? 0.032 : 0.024, 0.03),
        mat(0x16192b)
      );
      lash.position.set(ex + (isFemale ? side * 0.01 : 0), ey + 0.088, ez + 0.015);
      lash.rotation.z = side * (isFemale ? 0.14 : -0.04);
      headGrp.add(lash);

      // Rosy anime blush cheeks
      if (!pal.horns) {
        const blush = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 8, 8),
          mat(0xff7aa2, { transparent: true, opacity: 0.45, roughness: 0.9 })
        );
        blush.scale.set(1.2, 0.65, 0.25);
        blush.position.set(side * 0.22, -0.115, 0.31);
        headGrp.add(blush);
      }
    });

    // Cute Smile or Elder White Beard
    if (pal.beard) {
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 10), mat(0xeef2f7));
      beard.position.set(0, -0.25, 0.28);
      beard.rotation.x = Math.PI - 0.25;
      headGrp.add(beard);
    } else {
      const mouth = new THREE.Mesh(
        new THREE.TorusGeometry(0.042, 0.012, 6, 12, Math.PI),
        mat(pal.horns ? 0x590d22 : 0x9c5548)
      );
      mouth.position.set(0, -0.14, 0.348);
      mouth.rotation.z = Math.PI;
      headGrp.add(mouth);
    }

    // Fluffy 3D Hair Cap + Spiky Bangs (cleanly above the eyes!)
    const hairMat = mat(pal.hair, { roughness: 0.45 });
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.398, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.position.y = 0.04;
    hairCap.rotation.x = -0.22;
    hairCap.castShadow = true;
    headGrp.add(hairCap);

    // Back hair cover (kept behind head so it never covers the face)
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.365, 16, 14), hairMat);
    hairBack.position.set(0, 0.02, -0.11);
    headGrp.add(hairBack);

    // Front bangs tufts (framed neatly on forehead above eyes)
    for (let i = -2; i <= 2; i++) {
      const bang = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 6), hairMat);
      bang.position.set(i * 0.11, 0.22, 0.32 - Math.abs(i) * 0.035);
      bang.rotation.x = Math.PI + 0.18;
      bang.rotation.z = i * -0.12;
      headGrp.add(bang);
    }

    // Female 3D Twin-Tails + Ribbons!
    if (isFemale) {
      [-1, 1].forEach((side) => {
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.54, 10), hairMat);
        tail.position.set(side * 0.42, -0.04, -0.06);
        tail.rotation.z = side * 0.32;
        tail.rotation.x = Math.PI;
        tail.castShadow = true;
        headGrp.add(tail);

        const ribbon = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mat(pal.cloak));
        ribbon.position.set(side * 0.38, 0.18, -0.03);
        headGrp.add(ribbon);
      });
    }

    // Pointed 3D Elf Ears
    if (pal.elf) {
      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), mat(pal.skin));
        ear.position.set(side * 0.41, -0.02, 0.02);
        ear.rotation.z = -side * (Math.PI / 2.2);
        headGrp.add(ear);
      });
    }

    // Demon Horns for Boss NPC
    if (pal.horns) {
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.32, 8), mat(0xff0054, { emissive: 0x80002a, emissiveIntensity: 0.4 }));
        horn.position.set(side * 0.24, 0.36, 0.05);
        horn.rotation.z = -side * 0.45;
        headGrp.add(horn);
      });
    }

    bodyGrp.add(headGrp);

    // Optional floating 3D nameplate
    if (labelText) {
      const label = makeLabelSprite(labelText, isHero ? '#ffe699' : (style === 'boss' ? '#ff758f' : '#e6f2ff'));
      label.position.set(0, 1.85, 0);
      root.add(label);
    }

    root.userData = { bodyGrp, headGrp, leftArm, rightArm, leftLeg, rightLeg, cape, targetRotY: 0 };
    return root;
  }

  function animateChibi(chibi, walking, time) {
    if (!chibi || !chibi.userData) return;
    const u = chibi.userData;
    if (walking) {
      const s = Math.sin(time * 0.28);
      u.leftLeg.rotation.x = s * 0.65;
      u.rightLeg.rotation.x = -s * 0.65;
      u.leftArm.rotation.x = -s * 0.55;
      u.rightArm.rotation.x = s * 0.55;
      u.bodyGrp.position.y = Math.abs(s) * 0.08;
      u.cape.rotation.x = 0.25 + Math.abs(s) * 0.18;
    } else {
      const breath = Math.sin(time * 0.07);
      u.leftLeg.rotation.x *= 0.8;
      u.rightLeg.rotation.x *= 0.8;
      u.leftArm.rotation.x = breath * 0.06;
      u.rightArm.rotation.x = -breath * 0.06;
      u.bodyGrp.position.y = breath * 0.025;
      u.headGrp.rotation.z = Math.sin(time * 0.04) * 0.04;
    }
  }

  // ---------- 3D MONSTER & BOSS MODELS ----------
  function createEnemy3D(id) {
    const g = new THREE.Group();
    const parts = {};

    switch (id) {
      case 'slime': {
        const body = new THREE.Mesh(
          new THREE.SphereGeometry(0.85, 22, 18),
          mat(0x2ec4b6, { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9, emissive: 0x0d5c63, emissiveIntensity: 0.25 })
        );
        body.scale.set(1.15, 0.85, 1.05);
        body.position.y = 0.68;
        body.castShadow = true;
        g.add(body);
        [-0.28, 0.28].forEach((x) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mat(0x0f172a, { roughness: 0.1 }));
          eye.position.set(x, 0.78, 0.78);
          const shine = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1 }));
          shine.position.set(x - 0.03, 0.82, 0.87);
          g.add(eye, shine);
        });
        parts.squashBody = body;
        break;
      }
      case 'goblin': {
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.65, 12), mat(0x7f4f24));
        torso.position.y = 0.55; torso.castShadow = true;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), mat(0x52b788));
        head.position.y = 1.15; head.castShadow = true;
        g.add(torso, head);
        [-1, 1].forEach((s) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 6), mat(0x52b788));
          ear.position.set(s * 0.48, 1.2, 0); ear.rotation.z = -s * 1.25;
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), mat(0xffbe0b, { emissive: 0xff0000, emissiveIntensity: 0.7 }));
          eye.position.set(s * 0.15, 1.18, 0.34);
          g.add(ear, eye);
        });
        const dagger = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.58, 6), mat(0xdbe4ee, { metalness: 0.7, roughness: 0.2 }));
        dagger.position.set(0.55, 0.85, 0.25); dagger.rotation.x = 0.6;
        g.add(dagger);
        break;
      }
      case 'wolf': {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.25), mat(0x5c6b73));
        body.position.set(0, 0.62, 0); body.castShadow = true;
        const mane = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), mat(0xc2dfe3));
        mane.position.set(0, 0.88, 0.46);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), mat(0x6c757d));
        head.position.set(0, 0.96, 0.72);
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.32), mat(0x495057));
        snout.position.set(0, 0.88, 0.98);
        g.add(body, mane, head, snout);
        [-1, 1].forEach((s) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 6), mat(0x343a40));
          ear.position.set(s * 0.18, 1.28, 0.68);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mat(0xff4d6d, { emissive: 0xff0054, emissiveIntensity: 0.9 }));
          eye.position.set(s * 0.14, 1.0, 0.98);
          g.add(ear, eye);
        });
        [[-0.24, 0.42], [0.24, 0.42], [-0.24, -0.42], [0.24, -0.42]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.48, 8), mat(0x343a40));
          leg.position.set(lx, 0.24, lz); g.add(leg);
        });
        break;
      }
      case 'mushroom': {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.72, 14), mat(0xf3e1c0));
        stem.position.y = 0.36; stem.castShadow = true;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.88, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), mat(0x9d4edd, { emissive: 0x3c096c, emissiveIntensity: 0.35 }));
        cap.position.y = 0.65; cap.castShadow = true;
        g.add(stem, cap);
        [[-0.36, 1.15, 0.48], [0.35, 1.2, 0.42], [0, 1.44, 0.12]].forEach(([sx, sy, sz]) => {
          const spot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), mat(0xfff0f6, { emissive: 0xffb3d9, emissiveIntensity: 0.4 }));
          spot.position.set(sx, sy, sz); g.add(spot);
        });
        [-0.14, 0.14].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(0x111111));
          eye.position.set(ex, 0.46, 0.36); g.add(eye);
        });
        break;
      }
      case 'bat': {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), mat(0x5a189a));
        body.position.y = 1.25; body.castShadow = true;
        g.add(body);
        const lw = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.06), mat(0x3c096c));
        lw.position.set(-0.62, 1.32, 0);
        const rw = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.06), mat(0x3c096c));
        rw.position.set(0.62, 1.32, 0);
        g.add(lw, rw);
        [-0.13, 0.13].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(0xff0054, { emissive: 0xff0054, emissiveIntensity: 1 }));
          eye.position.set(ex, 1.28, 0.34); g.add(eye);
        });
        parts.leftWing = lw;
        parts.rightWing = rw;
        break;
      }
      case 'skeleton': {
        const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.85, 10), mat(0x495057, { metalness: 0.4 }));
        armor.position.y = 0.65; armor.castShadow = true;
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 14), mat(0xf8f9fa));
        skull.position.y = 1.32; skull.castShadow = true;
        const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.05), mat(0x80ffdb, { emissive: 0x00b4d8, emissiveIntensity: 0.7 }));
        sword.position.set(0.58, 1.05, 0.2); sword.rotation.z = -0.25;
        g.add(armor, skull, sword);
        [-0.13, 0.13].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mat(0x4cc9f0, { emissive: 0x4cc9f0, emissiveIntensity: 1 }));
          eye.position.set(ex, 1.32, 0.32); g.add(eye);
        });
        break;
      }
      case 'golem': {
        const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), mat(0x6c757d, { roughness: 0.85 }));
        torso.position.y = 1.05; torso.castShadow = true;
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), mat(0x4cc9f0, { emissive: 0x4cc9f0, emissiveIntensity: 0.95 }));
        core.position.set(0, 1.05, 0.62);
        const la = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.38), mat(0x495057));
        la.position.set(-0.92, 0.88, 0.1);
        const ra = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.38), mat(0x495057));
        ra.position.set(0.92, 0.88, 0.1);
        g.add(torso, core, la, ra);
        parts.spinCore = core;
        break;
      }
      case 'crystal_guardian': {
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.92, 0),
          mat(0x80ffdb, { emissive: 0x00b4d8, emissiveIntensity: 0.65, roughness: 0.15, metalness: 0.2 })
        );
        core.scale.set(0.85, 1.35, 0.85);
        core.position.y = 1.45; core.castShadow = true;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.08, 10, 28), mat(0xffd166, { emissive: 0xffb703, emissiveIntensity: 0.7, metalness: 0.6 }));
        ring.position.y = 1.45;
        g.add(core, ring);
        parts.spinCore = core;
        parts.spinRing = ring;
        break;
      }
      case 'shadow_knight': {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 1.15, 12), mat(0x240046, { metalness: 0.45 }));
        body.position.y = 0.72; body.castShadow = true;
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 14), mat(0x3c096c, { metalness: 0.5 }));
        helm.position.y = 1.5;
        g.add(body, helm);
        [-0.14, 0.14].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.06), mat(0xff0054, { emissive: 0xff0054, emissiveIntensity: 1 }));
          eye.position.set(ex, 1.5, 0.35); g.add(eye);
        });
        break;
      }
      case 'dark_mage': {
        const robe = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.25, 14), mat(0x240046));
        robe.position.y = 0.64; robe.castShadow = true;
        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.85, 12), mat(0x5a189a));
        hat.position.y = 1.7;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), mat(0xff006e, { emissive: 0xff006e, emissiveIntensity: 1 }));
        orb.position.set(0.75, 1.2, 0.2);
        g.add(robe, hat, orb);
        parts.orbitOrb = orb;
        break;
      }
      case 'malakor': {
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.75, 1.45, 12), mat(0x240046, { metalness: 0.4 }));
        torso.position.y = 0.92; torso.castShadow = true;
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), mat(0xff6d00, { emissive: 0xff4d00, emissiveIntensity: 1.2 }));
        core.position.set(0, 1.05, 0.58);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), mat(0x3c096c));
        head.position.y = 1.92;
        const lw = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 0.08), mat(0x6b0f26, { emissive: 0x3b0514, emissiveIntensity: 0.4 }));
        lw.position.set(-1.05, 1.45, -0.35); lw.rotation.y = 0.35;
        const rw = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 0.08), mat(0x6b0f26, { emissive: 0x3b0514, emissiveIntensity: 0.4 }));
        rw.position.set(1.05, 1.45, -0.35); rw.rotation.y = -0.35;
        g.add(torso, core, head, lw, rw);
        [-1, 1].forEach((s) => {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.78, 8), mat(0xff0054, { emissive: 0xa4161a, emissiveIntensity: 0.6 }));
          horn.position.set(s * 0.42, 2.38, 0.05); horn.rotation.z = -s * 0.5;
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), mat(0xffd166, { emissive: 0xffbe0b, emissiveIntensity: 1.2 }));
          eye.position.set(s * 0.18, 1.96, 0.42);
          g.add(horn, eye);
        });
        parts.leftWing = lw;
        parts.rightWing = rw;
        break;
      }
      default: {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 14), mat(0x4cc9f0));
        b.position.y = 0.7; g.add(b);
      }
    }

    g.userData = parts;
    return g;
  }

  // ---------- 3D WORLD PROP BUILDERS ----------
  function createLunaTree3D(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 1.25, 9), mat(0x8c5a32, { roughness: 0.85 }));
    trunk.position.y = 0.62;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = mat(0x4cb842, { roughness: 0.65 });
    const leafTopMat = mat(0x8be055, { roughness: 0.6 });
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
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.52), mat(0x8c5327));
    base.position.y = 0.21; base.castShadow = true;
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.42, -0.26);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.22, 0.54), mat(0xb56d35));
    lid.position.set(0, 0.11, 0.26);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.08), mat(0xffd166, { metalness: 0.6 }));
    lock.position.set(0, 0.02, 0.54);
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
    worldNpcs = [];
    worldChests = {};

    const rows = mapData.layout;
    const H = rows.length;
    const W = rows[0].length;

    // Atmosphere & lighting per map
    if (mapData.id === 'gua_kristal') {
      scene.background = new THREE.Color(0x141530);
      scene.fog = new THREE.Fog(0x141530, 12, 34);
      hemiLight.color.setHex(0x69b4ff);
      hemiLight.groundColor.setHex(0x241d42);
      sunLight.intensity = 0.65;
      heroPointLight.color.setHex(0x80ffdb);
      heroPointLight.intensity = 0.9;
    } else if (mapData.id === 'kastil_kegelapan') {
      scene.background = new THREE.Color(0x180a1c);
      scene.fog = new THREE.Fog(0x180a1c, 12, 32);
      hemiLight.color.setHex(0xff8c69);
      hemiLight.groundColor.setHex(0x211526);
      sunLight.intensity = 0.6;
      heroPointLight.color.setHex(0xffa94d);
      heroPointLight.intensity = 0.95;
    } else {
      // Sunny Luna Online Desa Eldoria & Hutan Zamrud!
      scene.background = new THREE.Color(0x52b7f7);
      scene.fog = new THREE.Fog(0x8ee0ff, 18, 44);
      hemiLight.color.setHex(0xe0f5ff);
      hemiLight.groundColor.setHex(0x3f7d3a);
      sunLight.intensity = 1.15;
      heroPointLight.intensity = 0.2;
    }

    // Ground plane base
    const baseColor =
      mapData.id === 'gua_kristal' ? 0x35344f :
      mapData.id === 'kastil_kegelapan' ? 0x2c293d : 0x50a848;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 10, H + 10),
      mat(baseColor, { roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(W / 2 - 0.5, 0, H / 2 - 0.5);
    ground.receiveShadow = true;
    activeGroup.add(ground);

    // Tile geometries reused for high performance
    const tileBox = new THREE.BoxGeometry(1, 0.08, 1);
    const wallBox = new THREE.BoxGeometry(1, 1.75, 1);
    const pathMat = mat(0xd1c7b8, { roughness: 0.85 });
    const waterMat = mat(0x29a7e0, { roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.88 });
    const lavaMat = mat(0xff4d00, { emissive: 0xd93800, emissiveIntensity: 0.85, roughness: 0.4 });
    const carpetMat = mat(0xc1121f, { roughness: 0.8 });

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = rows[y][x];
        if (ch === '.') continue;

        if (ch === 'p') {
          const m = new THREE.Mesh(tileBox, pathMat);
          m.position.set(x, 0.01, y); m.receiveShadow = true;
          activeGroup.add(m);
        } else if (ch === ',') {
          // Tall grass tufts
          const g = new THREE.Group();
          for (let i = 0; i < 4; i++) {
            const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 5), mat(i % 2 ? 0x2d8a39 : 0x62cc54));
            blade.position.set((i % 2 - 0.5) * 0.45, 0.21, (Math.floor(i / 2) - 0.5) * 0.45);
            g.add(blade);
          }
          g.position.set(x, 0, y);
          activeGroup.add(g);
        } else if (ch === 'f') {
          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat((x + y) % 2 ? 0xff85a2 : 0xffd166));
          fl.position.set(x, 0.14, y);
          activeGroup.add(fl);
        } else if (ch === '~') {
          const m = new THREE.Mesh(tileBox, waterMat);
          m.position.set(x, -0.02, y);
          activeGroup.add(m);
        } else if (ch === '=') {
          const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 1), mat(0xa66a35));
          m.position.set(x, 0.06, y); m.receiveShadow = true;
          activeGroup.add(m);
        } else if (ch === 'T') {
          const tree = createLunaTree3D(0.95 + ((x * 7 + y * 13) % 3) * 0.08);
          tree.position.set(x, 0, y);
          activeGroup.add(tree);
        } else if (ch === 'R' || ch === 'B') {
          const roof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.9, 4), mat(ch === 'R' ? 0xd94848 : 0x3b78c7));
          roof.rotation.y = Math.PI / 4;
          roof.position.set(x, 1.9, y); roof.castShadow = true;
          const base = new THREE.Mesh(new THREE.BoxGeometry(1, 1.45, 1), mat(0xf2e6d0));
          base.position.set(x, 0.72, y); base.castShadow = true;
          activeGroup.add(base, roof);
        } else if (ch === 'H' || ch === 'D') {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1.45, 1), mat(0xf2e6d0));
          wall.position.set(x, 0.72, y); wall.castShadow = true;
          activeGroup.add(wall);
          const feat = new THREE.Mesh(
            new THREE.BoxGeometry(ch === 'D' ? 0.48 : 0.42, ch === 'D' ? 0.85 : 0.42, 0.08),
            ch === 'D' ? mat(0x7f4f24) : mat(0xffe066, { emissive: 0xffb703, emissiveIntensity: 0.55 })
          );
          feat.position.set(x, ch === 'D' ? 0.42 : 0.78, y + 0.5);
          activeGroup.add(feat);
        } else if (ch === 'F') {
          const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.4, 14), mat(0xb8c4d4));
          basin.position.set(x, 0.2, y);
          const water = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.44, 14), waterMat);
          water.position.set(x, 0.22, y);
          const plume = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 10), mat(0xccf2ff, { emissive: 0x80e5ff, emissiveIntensity: 0.4 }));
          plume.position.set(x, 0.65, y);
          activeGroup.add(basin, water, plume);
          worldAnimObjs.push({ mesh: plume, type: 'bob', baseY: 0.65 });
        } else if (ch === 'S') {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.75, 8), mat(0x6b4226));
          post.position.set(x, 0.37, y);
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.1), mat(0xc68b59));
          board.position.set(x, 0.72, y);
          activeGroup.add(post, board);
        } else if (ch === '#') {
          const rock = new THREE.Mesh(wallBox, mat(0x2c2942, { roughness: 0.9 }));
          rock.position.set(x, 0.85, y); rock.castShadow = true;
          activeGroup.add(rock);
        } else if (ch === '*') {
          const crys = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.45, 0),
            mat(0x80ffdb, { emissive: 0x00b4d8, emissiveIntensity: 0.85, roughness: 0.15 })
          );
          crys.scale.set(0.75, 1.5, 0.75);
          crys.position.set(x, 0.72, y);
          activeGroup.add(crys);
          worldAnimObjs.push({ mesh: crys, type: 'spin' });
        } else if (ch === 'W' || ch === 't') {
          const wall = new THREE.Mesh(wallBox, mat(0x282438, { roughness: 0.85 }));
          wall.position.set(x, 0.85, y); wall.castShadow = true;
          activeGroup.add(wall);
          if (ch === 't') {
            const flame = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mat(0xffbe0b, { emissive: 0xff6d00, emissiveIntensity: 1.2 }));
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
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.42, 0.08, 8, 20),
            mat(ch === 'P' ? 0x9d4edd : 0x80ffdb, { emissive: ch === 'P' ? 0x7209b7 : 0x00b4d8, emissiveIntensity: 0.9 })
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.set(x, 0.14, y);
          activeGroup.add(ring);
          worldAnimObjs.push({ mesh: ring, type: 'spinZ' });
        } else if (ch === '+') {
          const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.35, 10), mat(0xced4da));
          ped.position.set(x, 0.18, y);
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mat(0x80ffdb, { emissive: 0x4cc9f0, emissiveIntensity: 1 }));
          gem.position.set(x, 0.85, y);
          activeGroup.add(ped, gem);
          worldAnimObjs.push({ mesh: gem, type: 'spin' });
        }
      }
    }

    // 3D Chests
    (mapData.chests || []).forEach((chest) => {
      const c3d = createChest3D(!!state.openedChests[chest.id]);
      c3d.position.set(chest.x, 0, chest.y);
      activeGroup.add(c3d);
      worldChests[chest.id] = c3d;
    });

    // 3D NPCs
    (mapData.npcs || []).forEach((npc) => {
      if (npc.flagRequiredAbsent && state.flags[npc.flagRequiredAbsent]) return;
      const n3d = createChibi3D(npc.style, 'knight', 'male', npc.name);
      n3d.position.set(npc.x, 0, npc.y);
      n3d.rotation.y = dirToAngle(npc.dir || 'down');
      activeGroup.add(n3d);
      worldNpcs.push({ id: npc.id, mesh: n3d, npc });
    });

    // 3D Hero
    const hClass = state.hero.heroClass || 'knight';
    const hGender = state.hero.gender || 'male';
    worldHeroKey = `${hClass}_${hGender}_${state.hero.name}`;
    worldHero = createChibi3D('hero', hClass, hGender, state.hero.name);
    worldHero.position.set(state.x, 0, state.y);
    worldHero.rotation.y = dirToAngle(state.dir);
    activeGroup.add(worldHero);

    camPos.set(state.x, 7.2, state.y + 7.2);
    camLook.set(state.x, 0.7, state.y);
  }

  function dirToAngle(dir) {
    if (dir === 'up') return Math.PI;
    if (dir === 'left') return -Math.PI / 2;
    if (dir === 'right') return Math.PI / 2;
    return 0; // down (+Z toward camera)
  }

  function renderWorld(mapData, state, pxTile, pyTile, walking) {
    if (!ready) return;
    tick++;

    const hKey = `${state.hero.heroClass || 'knight'}_${state.hero.gender || 'male'}_${state.hero.name}`;
    if (currentMode !== 'world' || worldMapId !== mapData.id || worldHeroKey !== hKey) {
      buildWorldScene(mapData, state);
    }

    // Hide defeated bosses & animate opened chests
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

    // Update Hero 3D transform & smooth rotation
    worldHero.position.set(pxTile, 0, pyTile);
    const targetA = dirToAngle(state.dir);
    let diff = targetA - worldHero.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    worldHero.rotation.y += diff * 0.28;
    animateChibi(worldHero, walking, tick);

    heroPointLight.position.set(pxTile, 2.2, pyTile);

    // Animate world decorations
    worldAnimObjs.forEach((o) => {
      if (o.type === 'spin') o.mesh.rotation.y += 0.03;
      else if (o.type === 'spinZ') o.mesh.rotation.z += 0.04;
      else if (o.type === 'bob') o.mesh.position.y = o.baseY + Math.sin(tick * 0.12) * 0.1;
      else if (o.type === 'flicker') o.mesh.scale.setScalar(0.92 + Math.sin(tick * 0.35) * 0.12);
    });

    // Smooth third-person Luna Online follow camera
    const goalPos = new THREE.Vector3(pxTile, 6.8, pyTile + 6.9);
    const goalLook = new THREE.Vector3(pxTile, 0.75, pyTile - 0.35);
    camPos.lerp(goalPos, 0.14);
    camLook.lerp(goalLook, 0.18);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    renderer.render(scene, camera);
  }

  // ---------- 3D TITLE SCREEN SCENE ----------
  function setupTitleScene() {
    currentMode = 'title';
    clearGroup(activeGroup);
    titleChars = [];
    titleClouds = [];

    scene.background = new THREE.Color(0x4eb4f7);
    scene.fog = new THREE.Fog(0x9ce2ff, 14, 38);
    hemiLight.color.setHex(0xeaf8ff);
    hemiLight.groundColor.setHex(0x3c7d36);
    sunLight.intensity = 1.2;
    heroPointLight.intensity = 0;

    // Lush meadow
    const ground = new THREE.Mesh(new THREE.CircleGeometry(24, 32), mat(0x58ba4c, { roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    activeGroup.add(ground);

    // Giant Luna Online Fantasy Tree in center back
    const bigTree = createLunaTree3D(2.8);
    bigTree.position.set(0, 0, -2.8);
    activeGroup.add(bigTree);

    // Surrounding small trees
    [[-5.5, -2.5], [5.5, -2.5], [-7, 1.5], [7, 1.5]].forEach(([tx, tz]) => {
      const t = createLunaTree3D(1.3);
      t.position.set(tx, 0, tz);
      activeGroup.add(t);
    });

    // Floating 3D Clouds
    for (let i = 0; i < 5; i++) {
      const cl = new THREE.Group();
      const cm = mat(0xffffff, { roughness: 0.9 });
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

    // 4 cute 3D chibi heroes standing under the tree!
    const roster = [
      { cls: 'knight', g: 'male', x: -2.4, z: 0.8 },
      { cls: 'elf', g: 'female', x: -0.9, z: 1.3 },
      { cls: 'mage', g: 'female', x: 0.9, z: 1.3 },
      { cls: 'ninja', g: 'male', x: 2.4, z: 0.8 }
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

    camera.position.set(Math.sin(tick * 0.008) * 1.1, 2.35, 6.2);
    camera.lookAt(0, 1.35, -0.4);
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
    sunLight.intensity = 1.0;
    heroPointLight.color.setHex(0x80ffdb);
    heroPointLight.intensity = 0.8;
    heroPointLight.position.set(0, 2.6, 2);

    // Glowing magical pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.3, 28), mat(0x243b7a, { roughness: 0.4 }));
    ped.position.y = -0.15; ped.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.05, 8, 36), mat(0xffd166, { emissive: 0xffb703, emissiveIntensity: 0.7 }));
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
        prologueHero.rotation.y = -0.25;
        activeGroup.add(prologueHero);
      }
      prologueElder.position.x += (-0.95 - prologueElder.position.x) * 0.12;
      animateChibi(prologueHero, false, tick + 10);
    } else {
      prologueElder.position.x = 0;
    }

    animateChibi(prologueElder, false, tick);
    camera.position.set(0, 1.8, 4.4);
    camera.lookAt(0, 0.9, 0);
    renderer.render(scene, camera);
  }

  // ---------- 3D BATTLE ARENA SCENE ----------
  function setupBattleScene(bgType, hero, enemyId) {
    currentMode = 'battle';
    clearGroup(activeGroup);
    battleAnimObjs = [];
    battleParticles = [];
    battleLunge = 0;

    if (bgType === 'cave') {
      scene.background = new THREE.Color(0x161736);
      scene.fog = new THREE.Fog(0x161736, 10, 28);
      hemiLight.color.setHex(0x80ffdb);
      hemiLight.groundColor.setHex(0x28264a);
      sunLight.intensity = 0.75;
    } else if (bgType === 'castle') {
      scene.background = new THREE.Color(0x240924);
      scene.fog = new THREE.Fog(0x240924, 10, 28);
      hemiLight.color.setHex(0xff8c69);
      hemiLight.groundColor.setHex(0x2b1d36);
      sunLight.intensity = 0.8;
    } else {
      scene.background = new THREE.Color(0x4eb4f7);
      scene.fog = new THREE.Fog(0x9ce2ff, 14, 34);
      hemiLight.color.setHex(0xe6f7ff);
      hemiLight.groundColor.setHex(0x3f823a);
      sunLight.intensity = 1.2;
    }

    const groundColor = bgType === 'cave' ? 0x3b3a5e : bgType === 'castle' ? 0x322940 : 0x56b849;
    const ground = new THREE.Mesh(new THREE.CircleGeometry(18, 28), mat(groundColor, { roughness: 0.85 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    activeGroup.add(ground);

    // Arena backdrop props
    if (bgType === 'forest') {
      [[-5.5, -4], [-2.5, -5.5], [2.5, -5.5], [5.8, -4]].forEach(([tx, tz]) => {
        const t = createLunaTree3D(1.35);
        t.position.set(tx, 0, tz);
        activeGroup.add(t);
      });
    } else if (bgType === 'cave') {
      for (let i = -3; i <= 3; i++) {
        const c = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          mat(0x80ffdb, { emissive: 0x00b4d8, emissiveIntensity: 0.75, roughness: 0.15 })
        );
        c.scale.set(0.8, 2.2, 0.8);
        c.position.set(i * 2.3, 1.2, -5.2);
        activeGroup.add(c);
      }
    } else {
      for (let i = -2; i <= 2; i++) {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5, 10), mat(0x282138));
        pil.position.set(i * 2.8, 2.5, -5.2);
        activeGroup.add(pil);
      }
    }

    // 3D Chibi Hero (left foreground facing enemy)
    battleHero = createChibi3D('hero', hero.heroClass || 'knight', hero.gender || 'male');
    battleHero.position.set(-2.05, 0, 0.9);
    battleHero.rotation.y = 1.15;
    activeGroup.add(battleHero);

    // Glowing Barrier Shield Sphere (shown when Perisai/Bertahan active)
    battleShieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 18, 16),
      mat(0x4cc9f0, { emissive: 0x00b4d8, emissiveIntensity: 0.6, transparent: true, opacity: 0.28 })
    );
    battleShieldMesh.position.set(-2.05, 0.8, 0.9);
    battleShieldMesh.visible = false;
    activeGroup.add(battleShieldMesh);

    // 3D Enemy (right side facing hero)
    battleEnemy = createEnemy3D(enemyId);
    battleEnemy.position.set(1.85, 0, -0.45);
    battleEnemy.rotation.y = -0.75;
    activeGroup.add(battleEnemy);
  }

  function triggerBattleBurst(onEnemy, colorHex) {
    if (!ready || currentMode !== 'battle') return;
    if (onEnemy) battleLunge = 14;
    const origin = onEnemy ? new THREE.Vector3(1.85, 1.0, -0.45) : new THREE.Vector3(-2.05, 0.9, 0.9);
    const pMat = mat(colorHex || 0xffd166, { emissive: colorHex || 0xffd166, emissiveIntensity: 0.9 });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), pMat);
      m.position.copy(origin);
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const spd = 0.08 + Math.random() * 0.12;
      activeGroup.add(m);
      battleParticles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 0.06 + Math.random() * 0.12,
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

    // Hero lunge & shake
    const lungeOffset = battleLunge > 0 ? Math.sin((battleLunge / 14) * Math.PI) * 1.45 : 0;
    if (battleLunge > 0) battleLunge--;
    const hShake = bState.heroShake > 0 ? Math.sin(tick * 2.1) * 0.16 : 0;
    battleHero.position.set(-2.05 + lungeOffset + hShake, 0, 0.9 - lungeOffset * 0.45);
    animateChibi(battleHero, battleLunge > 0, tick);

    // Shield visibility
    if (battleShieldMesh) {
      battleShieldMesh.visible = bState.barrierTurns > 0 || bState.defending;
      battleShieldMesh.position.set(battleHero.position.x, 0.85, battleHero.position.z);
      battleShieldMesh.rotation.y += 0.04;
    }

    // Enemy animation, hit shake & defeat dissolve
    if (battleEnemy) {
      const alive = bState.enemy.hp > 0 || bState.enemyShake > 0;
      battleEnemy.visible = alive;
      if (alive) {
        const eShake = bState.enemyShake > 0 ? Math.sin(tick * 2.4) * 0.22 : 0;
        const bob = Math.sin(tick * 0.08) * 0.12;
        battleEnemy.position.set(1.85 + eShake, bob, -0.45);

        const u = battleEnemy.userData || {};
        if (u.squashBody) u.squashBody.scale.y = 0.85 + Math.sin(tick * 0.12) * 0.08;
        if (u.leftWing && u.rightWing) {
          const flap = Math.sin(tick * 0.22) * 0.35;
          u.leftWing.rotation.z = flap;
          u.rightWing.rotation.z = -flap;
        }
        if (u.spinCore) u.spinCore.rotation.y += 0.03;
        if (u.spinRing) { u.spinRing.rotation.x += 0.025; u.spinRing.rotation.y += 0.035; }
        if (u.orbitOrb) {
          u.orbitOrb.position.x = Math.cos(tick * 0.08) * 0.85;
          u.orbitOrb.position.z = Math.sin(tick * 0.08) * 0.85;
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

    // Dynamic gentle battle camera orbit
    camera.position.set(Math.sin(tick * 0.01) * 0.45, 2.7, 6.4);
    camera.lookAt(0, 0.95, 0);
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
    setupBattleScene,
    renderBattle,
    triggerBattleBurst
  };
})();
