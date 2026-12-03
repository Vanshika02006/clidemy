// Scroll-driven 3D flight across the three CliDemy islands (Three.js).
import * as THREE from "../vendor/three.module.min.js";

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...extra });

function island(radius = 4) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.92, 0.7, 10), mat("#5BD08A"));
  top.position.y = 0;
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.75, 0.8, 10), mat("#C98B5B"));
  cliff.position.y = -0.75;
  const rock = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.75, 3.2, 10), mat("#A86F47"));
  rock.rotation.x = Math.PI; rock.position.y = -2.75;
  g.add(top, cliff, rock);
  return g;
}

function tree(h = 1, color = "#239B56") {
  const t = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.4 * h, 6), mat("#8A5A3C"));
  trunk.position.y = 0.2 * h;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.45 * h, 0.9 * h, 7), mat(color));
  c1.position.y = 0.75 * h;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.33 * h, 0.7 * h, 7), mat(color));
  c2.position.y = 1.15 * h;
  t.add(trunk, c1, c2);
  return t;
}

function microbe(color) {
  const m = new THREE.Group();
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), mat(color));
  m.add(body);
  const eyeW = new THREE.MeshStandardMaterial({ color: "#fff" }), eyeB = new THREE.MeshStandardMaterial({ color: "#1F2A44" });
  [-0.14, 0.14].forEach((x) => {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), eyeW); w.position.set(x, 0.08, 0.36);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), eyeB); b.position.set(x, 0.08, 0.45);
    m.add(w, b);
  });
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 5), mat(color));
    const a = (i / 8) * Math.PI * 2;
    s.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.45, -0.05);
    s.rotation.z = a - Math.PI / 2;
    m.add(s);
  }
  return m;
}

function evCar(color) {
  const c = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.5), mat(color));
  body.position.y = 0.25;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.44), mat("#CFEFFF"));
  cab.position.set(-0.05, 0.5, 0);
  c.add(body, cab);
  const wm = mat("#1F2A44");
  [[-0.3, 0.26], [0.3, 0.26], [-0.3, -0.26], [0.3, -0.26]].forEach(([x, z]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), wm);
    w.rotation.x = Math.PI / 2; w.position.set(x, 0.12, z); c.add(w);
  });
  const bolt = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), mat("#FFC93C", { emissive: "#FFB400", emissiveIntensity: 0.6 }));
  bolt.position.set(0.1, 0.42, 0.26);
  c.add(bolt);
  return c;
}

export function mountIslands(container, { reduceMotion = false, onSelect, getProgress }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#BDE7FF", 30, 70);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

  scene.add(new THREE.HemisphereLight("#E6F7FF", "#FFE7B0", 1.3));
  const dl = new THREE.DirectionalLight("#FFF2CC", 1.8);
  dl.position.set(10, 20, 10);
  scene.add(dl);

  /* ---------- ocean ---------- */
  const seaGeo = new THREE.PlaneGeometry(140, 140, 70, 70);
  seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, mat("#4FC3F7", { roughness: 0.4, transparent: true, opacity: 0.95 }));
  sea.position.y = -1.1;
  scene.add(sea);
  const seaBase = seaGeo.attributes.position.array.slice();

  const islands = {};

  /* ---------- Microbes Forest ---------- */
  {
    const g = island(4.2);
    g.position.set(-11, 0, 2);
    const greens = ["#239B56", "#2FAE62", "#1E8A4C", "#4CC777"];
    [[-2.5, -1], [-1.6, -2.4], [2.6, -1.6], [2.2, 1.6], [-2.8, 1.4], [0.3, -3], [1.2, -2.6], [-0.8, 2.8]].forEach(([x, z], i) => {
      const t = tree(0.9 + (i % 3) * 0.25, greens[i % 4]); t.position.set(x, 0.35, z); g.add(t);
    });
    // mushroom
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.4, 8), mat("#FFF8EC"));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#FF6B6B"));
    stem.position.set(1.6, 0.55, 0.4); cap.position.set(1.6, 0.72, 0.4);
    g.add(stem, cap);
    const microbes = ["#8B6CFF", "#FF8FA3", "#FFC93C", "#4FC3F7"].map((c, i) => {
      const m = microbe(c);
      m.position.set(-1 + i * 0.75, 1.1, 0.6 - (i % 2) * 1.2);
      m.userData.baseY = 1.1 + (i % 2) * 0.3;
      g.add(m);
      return m;
    });
    g.userData = { id: "forest", microbes };
    islands.forest = g;
  }

  /* ---------- Solar City ---------- */
  {
    const g = island(4.2);
    g.position.set(0, 0, -7);
    const walls = ["#8B6CFF", "#FF6B6B", "#4FC3F7", "#FFC93C", "#FF8FA3"];
    [[-2, -1, 1.6], [-0.6, -1.8, 2.4], [0.9, -1.2, 1.4], [2.2, -0.2, 1.9], [-2.4, 1.2, 1.2]].forEach(([x, z, h], i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), mat(walls[i]));
      b.position.set(x, 0.35 + h / 2, z);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.85), mat("#1F4E8C", { metalness: 0.5, roughness: 0.25 }));
      panel.position.set(x, 0.35 + h + 0.12, z); panel.rotation.x = -0.35;
      // windows
      for (let k = 0; k < Math.floor(h / 0.5); k++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.02), mat("#FFF8D6", { emissive: "#FFE58A", emissiveIntensity: 0.4 }));
        w.position.set(x, 0.65 + k * 0.45, z + 0.48);
        g.add(w);
      }
      g.add(b, panel);
    });
    // solar farm
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.4), mat("#1F4E8C", { metalness: 0.5, roughness: 0.25 }));
      p.position.set(-0.6 + c * 0.7, 0.55, 1.6 + r * 0.6); p.rotation.x = -0.5;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2), mat("#ccc"));
      leg.position.set(p.position.x, 0.43, p.position.z);
      g.add(p, leg);
    }
    // smiling sun
    const sunG = new THREE.Group();
    const sunBall = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 2), mat("#FFC93C", { emissive: "#FFB400", emissiveIntensity: 0.7 }));
    sunG.add(sunBall);
    const rays = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 4), mat("#FFD54F", { emissive: "#FFB400", emissiveIntensity: 0.5 }));
      const a = (i / 12) * Math.PI * 2;
      ray.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);
      ray.rotation.z = a - Math.PI / 2;
      rays.add(ray);
    }
    sunG.add(rays);
    const eye = mat("#7A4A00");
    [-0.35, 0.35].forEach((x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), eye); e.position.set(x, 0.15, 1.02); sunG.add(e); });
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 20, Math.PI), eye);
    smile.rotation.z = Math.PI; smile.position.set(0, -0.12, 1.0);
    sunG.add(smile);
    sunG.position.set(2.6, 5, -1.5);
    g.add(sunG);
    g.userData = { id: "solar", rays, sunG };
    islands.solar = g;
  }

  /* ---------- EV Street ---------- */
  {
    const g = island(4.2);
    g.position.set(11, 0, 2);
    const road = new THREE.Mesh(new THREE.RingGeometry(2, 2.9, 40), mat("#56607A", { side: THREE.DoubleSide }));
    road.rotation.x = -Math.PI / 2; road.position.y = 0.36;
    g.add(road);
    for (let i = 0; i < 16; i++) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.06), mat("#FFFFFF"));
      const a = (i / 16) * Math.PI * 2;
      d.position.set(Math.cos(a) * 2.45, 0.38, Math.sin(a) * 2.45); d.rotation.y = -a + Math.PI / 2;
      g.add(d);
    }
    // charger + middle park
    const charger = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.35), mat("#3DBE6E"));
    box.position.y = 0.9;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.25, 0.02), mat("#CFFFE0", { emissive: "#7CDC9B", emissiveIntensity: 0.5 }));
    screen.position.set(0, 1.15, 0.19);
    charger.add(box, screen);
    charger.position.set(0.6, 0, -0.3);
    g.add(charger);
    const t1 = tree(0.8, "#2FAE62"); t1.position.set(-0.7, 0.35, 0.4); g.add(t1);
    const t2 = tree(0.6, "#4CC777"); t2.position.set(-0.3, 0.35, -0.8); g.add(t2);
    const cars = ["#FF6B6B", "#8B6CFF", "#FFC93C"].map((c, i) => {
      const car = evCar(c); car.scale.setScalar(0.9);
      car.userData.offset = (i / 3) * Math.PI * 2;
      g.add(car);
      return car;
    });
    g.userData = { id: "ev", cars };
    islands.ev = g;
  }

  Object.values(islands).forEach((g) => scene.add(g));

  /* ---------- clouds ---------- */
  const cloudMat = mat("#FFFFFF", { transparent: true, opacity: 0.95 });
  const clouds = [];
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6 + Math.random() * 0.5, 1), cloudMat);
      puff.position.set(k * 0.8, Math.random() * 0.4, Math.random() * 0.5);
      c.add(puff);
    }
    c.position.set(-30 + i * 7, 7 + Math.random() * 4, -12 + Math.random() * 18);
    scene.add(c); clouds.push(c);
  }

  /* ---------- camera keyframes (one per chapter) ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const keys = [
    { pos: V(0, 15, 26), look: V(0, 0, -1) },        // overview
    { pos: V(-11, 5.5, 12), look: V(-11, 1, 1) },    // forest
    { pos: V(0, 5.5, 4.5), look: V(0, 2, -7) },      // solar
    { pos: V(11, 5.5, 12), look: V(11, 1, 1) },      // ev
    { pos: V(0, 18, 30), look: V(0, 0, -1) },        // outro
  ];
  const camPos = keys[0].pos.clone(), camLook = keys[0].look.clone();
  const tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
  const ease = (x) => x * x * (3 - 2 * x);

  /* ---------- picking ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null;
  const hit = (e) => {
    const r = container.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    for (const g of Object.values(islands)) if (ray.intersectObject(g, true).length) return g;
    return null;
  };
  container.addEventListener("pointermove", (e) => {
    hovered = hit(e);
    container.style.cursor = hovered ? "pointer" : "default";
  });
  container.addEventListener("click", (e) => { const g = hit(e); if (g) onSelect?.(g.userData.id); });

  /* ---------- size / visibility ---------- */
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 60 : 42;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(container);
  resize();
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(container);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const m = reduceMotion ? 0 : 1;

    // camera follows scroll progress through keyframes
    const p = Math.max(0, Math.min(1, getProgress())) * (keys.length - 1);
    const i = Math.min(Math.floor(p), keys.length - 2), f = ease(p - i);
    tPos.lerpVectors(keys[i].pos, keys[i + 1].pos, f);
    tLook.lerpVectors(keys[i].look, keys[i + 1].look, f);
    const k = reduceMotion ? 1 : 0.08;
    camPos.lerp(tPos, k); camLook.lerp(tLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // waves
    const arr = seaGeo.attributes.position.array;
    if (m) {
      for (let j = 0; j < arr.length; j += 3) {
        arr[j + 1] = seaBase[j + 1] + Math.sin(seaBase[j] * 0.35 + t * 1.2) * 0.12 + Math.cos(seaBase[j + 2] * 0.3 + t) * 0.12;
      }
      seaGeo.attributes.position.needsUpdate = true;
    }

    // island idle motion + hover bump
    Object.values(islands).forEach((g, idx) => {
      g.position.y = Math.sin(t * 0.8 + idx) * 0.15 * m;
      const target = g === hovered ? 1.06 : 1;
      g.scale.setScalar(g.scale.x + (target - g.scale.x) * 0.12);
    });
    islands.forest.userData.microbes.forEach((mb, j) => {
      mb.position.y = mb.userData.baseY + Math.sin(t * 2 + j) * 0.25 * m;
      mb.rotation.y = Math.sin(t + j) * 0.6 * m;
    });
    islands.solar.userData.rays.rotation.z += dt * 0.4 * m;
    islands.solar.userData.sunG.position.y = 5 + Math.sin(t) * 0.2 * m;
    islands.ev.userData.cars.forEach((car) => {
      const a = car.userData.offset + t * 0.6 * m;
      car.position.set(Math.cos(a) * 2.45, 0.36, Math.sin(a) * 2.45);
      car.rotation.y = -a - Math.PI / 2; // face along the road
    });
    clouds.forEach((c, j) => { c.position.x += dt * (0.3 + (j % 3) * 0.1) * m; if (c.position.x > 35) c.position.x = -35; });

    renderer.render(scene, camera);
  }
  frame();
  container.classList.add("is-ready");
}
