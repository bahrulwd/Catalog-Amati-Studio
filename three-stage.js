import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();
const activeStages = new Map();

function unmountStage(canvas) {
  const st = activeStages.get(canvas);
  if (!st) return;
  cancelAnimationFrame(st.raf);
  st.ro?.disconnect();
  st.io?.disconnect();
  st.controls?.dispose();
  st.renderer?.dispose();
  activeStages.delete(canvas);
}

function unmountAll() {
  for (const canvas of [...activeStages.keys()]) {
    unmountStage(canvas);
  }
}

function mountXBanner(canvas, imgUrl) {
  if (!canvas) return;
  unmountStage(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 30);
  camera.position.set(1.05, 0.96, 3.05);

  // Studio lights for the X-Banner stand & white vinyl back
  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const key = new THREE.DirectionalLight(0xfff8ee, 1.3);
  key.position.set(-1.6, 2.5, 2.6);
  scene.add(key);
  const backLight = new THREE.DirectionalLight(0xeef2ff, 1.1);
  backLight.position.set(1.8, 1.8, -2.4);
  scene.add(backLight);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 1.15;
  controls.maxDistance = 4.6;
  controls.target.set(0, 0.88, -0.05);

  const group = new THREE.Group();
  scene.add(group);

  const resize = () => {
    const w = canvas.clientWidth || 520;
    const h = canvas.clientHeight || 560;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const st = { renderer, controls, ro, raf: 0 };
  activeStages.set(canvas, st);

  gltfLoader.load("./assets/3d/xbanner-60x160.glb?v=1", (gltf) => {
    if (activeStages.get(canvas) !== st) return;
    const stand = gltf.scene;
    stand.updateMatrixWorld(true);

    // Compute banner_back bounds in stand's unrotated local space BEFORE adding to rotating group!
    let backMesh = null;
    stand.traverse((obj) => {
      if (obj.isMesh && obj.name.toLowerCase().includes("banner")) backMesh = obj;
    });
    const bBox = backMesh
      ? new THREE.Box3().setFromObject(backMesh)
      : new THREE.Box3(new THREE.Vector3(-0.3, 0.14, -0.002), new THREE.Vector3(0.3, 1.74, 0.002));
    const bCenter = bBox.getCenter(new THREE.Vector3());
    const bSize = bBox.getSize(new THREE.Vector3());

    // ZERO glare: MeshBasicMaterial + toneMapped: false preserves 100% true original banner colors!
    const tex = texLoader.load(imgUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const graphic = new THREE.Mesh(
      new THREE.PlaneGeometry(bSize.x || 0.6, bSize.y || 1.6),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );
    graphic.position.set(bCenter.x, bCenter.y, bBox.max.z + 0.0025);
    stand.add(graphic);
    group.add(stand);
  });

  let dragging = false;
  controls.addEventListener("start", () => {
    dragging = true;
  });

  const clock = new THREE.Clock();
  const animate = () => {
    if (activeStages.get(canvas) !== st) return;
    st.raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!dragging) group.rotation.y = Math.sin(t * 0.52) * 0.34;
    controls.update();
    renderer.render(scene, camera);
  };
  animate();
}

function mountWinnerStage(canvas, imgUrl) {
  if (!canvas) return;
  unmountStage(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 30);
  camera.position.set(0.95, 1.02, 3.25);

  scene.add(new THREE.AmbientLight(0xffffff, 0.92));
  const key = new THREE.DirectionalLight(0xfff4de, 1.6);
  key.position.set(-1.5, 2.8, 2.6);
  scene.add(key);
  const goldRim = new THREE.DirectionalLight(0xf3c86a, 1.15);
  goldRim.position.set(2.0, 1.8, -2.2);
  scene.add(goldRim);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 1.4;
  controls.maxDistance = 5.0;
  controls.target.set(0, 0.84, 0);

  const turntable = new THREE.Group();
  scene.add(turntable);

  // Celebration 1: 3D Metallic Confetti Burst (InstancedMesh — 90 fluttering gold/violet/champagne ribbons)
  const CONF_N = 90;
  const confGeo = new THREE.PlaneGeometry(0.036, 0.018);
  const confMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.72,
    side: THREE.DoubleSide,
  });
  const confMesh = new THREE.InstancedMesh(confGeo, confMat, CONF_N);
  const palette = [0xf3c86a, 0xffe8a3, 0x8b5cf6, 0x6c3ce9, 0xf7f2ec, 0xf0b48a];
  const confData = [];
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();

  function spawnConfettiBurst() {
    for (let i = 0; i < CONF_N; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.65 + Math.random() * 1.15;
      confData[i] = {
        x: (Math.random() - 0.5) * 0.26,
        y: 0.25 + Math.random() * 0.55,
        z: (Math.random() - 0.5) * 0.26,
        vx: Math.cos(ang) * spd,
        vy: 1.45 + Math.random() * 1.35,
        vz: Math.sin(ang) * spd,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 9,
        vry: (Math.random() - 0.5) * 9,
        vrz: (Math.random() - 0.5) * 7,
        life: 0,
        maxLife: 2.6 + Math.random() * 1.6,
      };
      colorTmp.setHex(palette[i % palette.length]);
      confMesh.setColorAt(i, colorTmp);
    }
    if (confMesh.instanceColor) confMesh.instanceColor.needsUpdate = true;
  }
  spawnConfettiBurst();
  scene.add(confMesh);

  // Celebration 2: Continuous Rising Golden Stardust Sparkles around the Winner Podium
  const SPARK_N = 46;
  const sparkPos = new Float32Array(SPARK_N * 3);
  const sparkSpd = new Float32Array(SPARK_N);
  for (let i = 0; i < SPARK_N; i++) {
    const a = Math.random() * Math.PI * 2;
    const rad = 0.36 + Math.random() * 0.48;
    sparkPos[i * 3] = Math.cos(a) * rad;
    sparkPos[i * 3 + 1] = Math.random() * 1.95;
    sparkPos[i * 3 + 2] = Math.sin(a) * rad;
    sparkSpd[i] = 0.14 + Math.random() * 0.22;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const dotCv = document.createElement("canvas");
  dotCv.width = 64; dotCv.height = 64;
  const dctx = dotCv.getContext("2d");
  const grad = dctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,244,205,1)");
  grad.addColorStop(0.4, "rgba(243,200,106,0.75)");
  grad.addColorStop(1, "rgba(243,200,106,0)");
  dctx.fillStyle = grad; dctx.fillRect(0, 0, 64, 64);
  const sparkTex = new THREE.CanvasTexture(dotCv);
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.065,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(sparks);

  // Celebration 3: Expanding Golden Shockwave Halo Ring on Podium Reveal
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xf3c86a,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const haloRing = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.63, 64), haloMat);
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.y = 0.008;
  scene.add(haloRing);

  const resize = () => {
    const w = canvas.clientWidth || 420;
    const h = canvas.clientHeight || 540;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let revealTime = 0;
  const triggerCelebration = () => {
    revealTime = 0;
    spawnConfettiBurst();
    haloRing.scale.set(1, 1, 1);
    haloMat.opacity = 0.85;
  };

  const st = { renderer, controls, ro, raf: 0, triggerCelebration };
  activeStages.set(canvas, st);

  // Load 1: Obsidian-Gold Turntable Podium + Graduation Toga Trophy
  gltfLoader.load("./assets/3d/winner-podium.glb?v=1", (gltf) => {
    if (activeStages.get(canvas) !== st) return;
    turntable.add(gltf.scene);
  });

  // Load 2: Winning White-Backed X-Banner standing centered on the podium
  gltfLoader.load("./assets/3d/xbanner-60x160.glb?v=1", (gltf) => {
    if (activeStages.get(canvas) !== st) return;
    const stand = gltf.scene;
    stand.updateMatrixWorld(true);

    // Compute bounds in stand's unrotated local space BEFORE placing on rotating turntable!
    let backMesh = null;
    stand.traverse((obj) => {
      if (obj.isMesh && obj.name.toLowerCase().includes("banner")) backMesh = obj;
    });
    const bBox = backMesh
      ? new THREE.Box3().setFromObject(backMesh)
      : new THREE.Box3(new THREE.Vector3(-0.3, 0.14, -0.002), new THREE.Vector3(0.3, 1.74, 0.002));
    const bCenter = bBox.getCenter(new THREE.Vector3());
    const bSize = bBox.getSize(new THREE.Vector3());

    const tex = texLoader.load(imgUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const graphic = new THREE.Mesh(
      new THREE.PlaneGeometry(bSize.x || 0.6, bSize.y || 1.6),
      new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );
    graphic.position.set(bCenter.x, bCenter.y, bBox.max.z + 0.0025);
    stand.add(graphic);
    stand.position.set(0, 0, 0.14);
    turntable.add(stand);
  });

  let dragging = false;
  controls.addEventListener("start", () => {
    dragging = true;
  });

  const clock = new THREE.Clock();
  const animate = () => {
    if (activeStages.get(canvas) !== st) return;
    st.raf = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    revealTime += dt;

    // Dramatic entrance rise + spin-in over first 0.85s, then smooth celebratory sway
    const p = Math.min(1, revealTime / 0.85);
    const easeOut = 1 - Math.pow(1 - p, 3);
    turntable.scale.setScalar(0.86 + 0.14 * easeOut);
    if (!dragging) {
      const spinIntro = (1 - easeOut) * Math.PI * 1.15;
      turntable.rotation.y = spinIntro + Math.sin(t * 0.45) * 0.42;
    }

    // Update 3D Confetti physics
    for (let i = 0; i < CONF_N; i++) {
      const c = confData[i];
      c.life += dt;
      if (c.life < c.maxLife) {
        c.vy -= 2.15 * dt; // soft floaty gravity
        c.vx *= 0.985;
        c.vz *= 0.985;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.z += c.vz * dt;
        c.rx += c.vrx * dt;
        c.ry += c.vry * dt;
        c.rz += c.vrz * dt;
        const fade = Math.max(0, 1 - Math.pow(c.life / c.maxLife, 3));
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(c.rx, c.ry, c.rz);
        dummy.scale.setScalar(fade);
      } else {
        dummy.scale.setScalar(0);
      }
      dummy.updateMatrix();
      confMesh.setMatrixAt(i, dummy.matrix);
    }
    confMesh.instanceMatrix.needsUpdate = true;

    // Update rising golden stardust
    const posAttr = sparkGeo.attributes.position;
    for (let i = 0; i < SPARK_N; i++) {
      let y = posAttr.getY(i) + sparkSpd[i] * dt;
      if (y > 2.05) y = 0.02;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
    sparks.rotation.y = t * 0.18;

    // Update golden reveal halo ring
    if (revealTime < 1.35) {
      const hp = revealTime / 1.35;
      const hs = 1 + hp * 1.15;
      haloRing.scale.set(hs, hs, 1);
      haloMat.opacity = (1 - hp) * 0.8;
    } else {
      haloMat.opacity = 0;
    }

    controls.update();
    renderer.render(scene, camera);
  };
  animate();
}

function mountMegaphone(canvas) {
  if (!canvas) return;
  unmountStage(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 20);
  camera.position.set(0.28, 0.14, 0.92);

  scene.add(new THREE.AmbientLight(0xf3ebff, 1.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-1.2, 1.8, 2.0);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xf3c86a, 1.6);
  rim.position.set(1.8, 0.8, -1.4);
  scene.add(rim);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.target.set(0, 0, 0);

  const group = new THREE.Group();
  scene.add(group);

  const resize = () => {
    const w = canvas.clientWidth || 220;
    const h = canvas.clientHeight || 220;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let visible = false, dragging = false;
  const st = { renderer, controls, ro, io: null, raf: 0 };
  activeStages.set(canvas, st);
  controls.addEventListener("start", () => { dragging = true; });

  gltfLoader.load("./assets/3d/amati-megaphone.glb?v=1", (gltf) => {
    if (activeStages.get(canvas) !== st) return;
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    model.position.sub(box.getCenter(new THREE.Vector3()));
    group.add(model);
    renderer.render(scene, camera);
  });

  const clock = new THREE.Clock();
  const loop = () => {
    if (activeStages.get(canvas) !== st || !visible) { st.raf = 0; return; }
    st.raf = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    if (!dragging) {
      group.rotation.y = Math.sin(t * 0.75) * 0.45;
      group.position.y = Math.sin(t * 1.8) * 0.016;
    }
    controls.update();
    renderer.render(scene, camera);
  };

  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible && !st.raf) { clock.getDelta(); loop(); }
  }, { threshold: 0.05 });
  io.observe(canvas);
  st.io = io;
}

function celebrateWinner(canvas) {
  const st = activeStages.get(canvas);
  if (st?.triggerCelebration) st.triggerCelebration();
}

window.Showcase3D = { mountXBanner, mountWinnerStage, celebrateWinner, mountMegaphone, unmountStage, unmountAll };
window.dispatchEvent(new CustomEvent("showcase3d:ready"));
