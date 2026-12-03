// Low-poly, friendly 3D Earth for the home hero (Three.js).
// Drag to spin · scroll to twirl · tap the Earth for a surprise.
import * as THREE from "../vendor/three.module.min.js";

const COLORS = {
  deep: new THREE.Color("#2A8BE0"),
  shallow: new THREE.Color("#4FC3F7"),
  sand: new THREE.Color("#FFE08A"),
  grass: new THREE.Color("#4CC777"),
  forest: new THREE.Color("#239B56"),
  snow: new THREE.Color("#FFFFFF"),
};

// cheap smooth "noise" from layered sines, good enough for cartoon continents
function noise(p) {
  return (
    Math.sin(p.x * 1.7 + 1.3) * Math.cos(p.y * 2.1 - 0.7) +
    Math.sin(p.z * 1.9 + p.x * 0.8) * 0.8 +
    Math.sin(p.y * 3.3 + p.z * 2.7) * 0.35 +
    Math.cos(p.x * 4.1 - p.z * 3.2) * 0.18
  );
}
const LAND = 0.25;

function emojiSprite(emoji, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  x.font = `${size * 0.78}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(emoji, size / 2, size / 2 + size * 0.05);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
}

function glowSprite(color, size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(size / 2, size / 2, size * 0.2, size / 2, size / 2, size / 2);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
}

// place an object on the sphere surface, pointing "up" along the normal
function placeOnSphere(obj, dir, radius) {
  obj.position.copy(dir).multiplyScalar(radius);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
}

export function mountEarth(container, { reduceMotion = false, onPoke } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.4, 10.5);

  // lights
  scene.add(new THREE.HemisphereLight("#DDF3FF", "#FFE7B0", 1.35));
  const sun = new THREE.DirectionalLight("#FFF4D6", 1.9);
  sun.position.set(5, 6, 6);
  scene.add(sun);

  const root = new THREE.Group();      // scroll / pointer tilt
  const earth = new THREE.Group();     // spins
  root.add(earth);
  scene.add(root);
  root.rotation.z = 0.25;

  // halo
  const halo = glowSprite("rgba(180,230,255,0.9)");
  halo.scale.set(7.2, 7.2, 1);
  root.add(halo);

  /* ---------- planet ---------- */
  const R = 2;
  const geo = new THREE.IcosahedronGeometry(R, 14);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  // displace vertices (shared positions get identical heights, so no cracks)
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const n = noise(v);
    const h = n > LAND ? 0.06 + (n - LAND) * 0.12 : 0;
    v.multiplyScalar(R + h);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  // colour per face (flat, low-poly look)
  const colors = new Float32Array(pos.count * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), mid = new THREE.Vector3();
  const landPoints = [];
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    mid.copy(a).add(b).add(c).divideScalar(3);
    const dir = mid.clone().normalize();
    const n = noise(dir);
    let col;
    if (Math.abs(dir.y) > 0.9) col = COLORS.snow;
    else if (n > LAND + 0.55) col = COLORS.forest;
    else if (n > LAND + 0.08) col = COLORS.grass;
    else if (n > LAND) col = COLORS.sand;
    else if (n > LAND - 0.25) col = COLORS.shallow;
    else col = COLORS.deep;
    if (n > LAND + 0.1 && Math.abs(dir.y) < 0.8) landPoints.push({ dir, r: mid.length(), n });
    for (let k = 0; k < 3; k++) colors.set([col.r, col.g, col.b], (i + k) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const planet = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 }));
  earth.add(planet);

  // deterministic picker so the layout is the same every visit
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = () => landPoints[Math.floor(rand() * landPoints.length)];

  /* ---------- trees ---------- */
  const treeGreens = ["#239B56", "#2FAE62", "#4CC777", "#1E8A4C"].map((x) => new THREE.MeshStandardMaterial({ color: x, flatShading: true }));
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#8A5A3C", flatShading: true });
  const coneGeo = new THREE.ConeGeometry(0.09, 0.26, 6);
  const trunkGeo = new THREE.CylinderGeometry(0.02, 0.025, 0.08, 5);
  for (let i = 0; i < 70; i++) {
    const p = pick();
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, trunkMat); trunk.position.y = 0.04;
    const top = new THREE.Mesh(coneGeo, treeGreens[i % treeGreens.length]); top.position.y = 0.2;
    t.add(trunk, top);
    const s = 0.7 + rand() * 0.7; t.scale.setScalar(s);
    placeOnSphere(t, p.dir, p.r - 0.01);
    earth.add(t);
  }

  /* ---------- houses with solar roofs ---------- */
  const wallMats = ["#FF8FA3", "#FFC93C", "#FFFFFF", "#8B6CFF"].map((x) => new THREE.MeshStandardMaterial({ color: x, flatShading: true }));
  const panelMat = new THREE.MeshStandardMaterial({ color: "#1F4E8C", metalness: 0.4, roughness: 0.3 });
  for (let i = 0; i < 9; i++) {
    const p = pick();
    const h = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.16), wallMats[i % wallMats.length]); wall.position.y = 0.065;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.1, 4), panelMat); roof.position.y = 0.18; roof.rotation.y = Math.PI / 4;
    h.add(wall, roof);
    placeOnSphere(h, p.dir, p.r - 0.01);
    earth.add(h);
  }

  /* ---------- wind turbines ---------- */
  const white = new THREE.MeshStandardMaterial({ color: "#FFFFFF", flatShading: true });
  const rotors = [];
  for (let i = 0; i < 6; i++) {
    const p = pick();
    const tb = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.42, 6), white); pole.position.y = 0.21;
    const rotor = new THREE.Group(); rotor.position.set(0, 0.42, 0.025);
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.008), white);
      blade.position.y = 0.1; const arm = new THREE.Group(); arm.add(blade); arm.rotation.z = (k * Math.PI * 2) / 3; rotor.add(arm);
    }
    tb.add(pole, rotor);
    placeOnSphere(tb, p.dir, p.r - 0.01);
    earth.add(tb); rotors.push(rotor);
  }

  /* ---------- little EV driving around ---------- */
  const carPivot = new THREE.Group();
  carPivot.rotation.x = 0.35;
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.16), new THREE.MeshStandardMaterial({ color: "#FF6B6B", flatShading: true }));
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.14), new THREE.MeshStandardMaterial({ color: "#CFEFFF" }));
  cab.position.set(-0.02, 0.08, 0);
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#1F2A44" });
  [[-0.1, 0.075], [0.1, 0.075], [-0.1, -0.075], [0.1, -0.075]].forEach(([x, z]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), wheelMat);
    w.rotation.x = Math.PI / 2; w.position.set(x, -0.045, z); car.add(w);
  });
  car.add(body, cab);
  car.position.y = R + 0.22;
  carPivot.add(car);
  earth.add(carPivot);

  /* ---------- clouds ---------- */
  const cloudMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", flatShading: true, transparent: true, opacity: 0.95 });
  const cloudOrbit = new THREE.Group();
  cloudOrbit.rotation.x = 0.4;
  for (let i = 0; i < 8; i++) {
    const cl = new THREE.Group();
    const n = 3 + (i % 3);
    for (let k = 0; k < n; k++) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12 + rand() * 0.1, 1), cloudMat);
      puff.position.set(k * 0.16 - n * 0.08, rand() * 0.06, rand() * 0.08);
      cl.add(puff);
    }
    const ang = (i / 8) * Math.PI * 2, tilt = (rand() - 0.5) * 1.6;
    const dir = new THREE.Vector3(Math.cos(ang) * Math.cos(tilt), Math.sin(tilt), Math.sin(ang) * Math.cos(tilt));
    placeOnSphere(cl, dir, R + 0.55);
    cloudOrbit.add(cl);
  }
  root.add(cloudOrbit);

  /* ---------- orbiting friends ---------- */
  const ring = new THREE.Group();
  ring.rotation.set(1.25, 0, -0.2);
  const orbitLine = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.012, 6, 120),
    new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.6 })
  );
  ring.add(orbitLine);
  const friends = ["☀️", "🦠", "🔋", "🌱", "🐋"].map((e, i, arr) => {
    const s = emojiSprite(e);
    s.scale.set(0.62, 0.62, 1);
    const ang = (i / arr.length) * Math.PI * 2;
    s.userData.ang = ang;
    ring.add(s);
    return s;
  });
  root.add(ring);

  /* ---------- sparkles ---------- */
  const sparkGeo = new THREE.BufferGeometry();
  const sp = [];
  for (let i = 0; i < 140; i++) {
    const d = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(4 + rand() * 3);
    sp.push(d.x, d.y, d.z);
  }
  sparkGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const sparkles = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: "#FFFFFF", size: 0.06, transparent: true, opacity: 0.85 }));
  scene.add(sparkles);

  /* ---------- interaction ---------- */
  const pointer = { x: 0, y: 0 };
  let spinVel = 0, dragging = false, lastX = 0, bounce = 0, scrollSpin = 0;
  const canvas = renderer.domElement;
  canvas.style.touchAction = "pan-y";
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  container.addEventListener("pointermove", (e) => {
    const r = container.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (dragging) { spinVel += (e.clientX - lastX) * 0.0009; lastX = e.clientX; }
    ndc.set(pointer.x, -pointer.y);
    ray.setFromCamera(ndc, camera);
    canvas.style.cursor = ray.intersectObject(planet).length ? "grab" : "default";
  });
  container.addEventListener("pointerdown", (e) => {
    dragging = true; lastX = e.clientX;
    const r = container.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObject(planet).length) { bounce = 1; spinVel += 0.05; onPoke?.(e); }
  });
  addEventListener("pointerup", () => (dragging = false));
  container.addEventListener("pointerleave", () => { pointer.x = pointer.y = 0; });

  /* ---------- sizing / visibility ---------- */
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 12 : 10.5;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(container);
  resize();

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(container);

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let prevScroll = scrollY;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const speed = reduceMotion ? 0 : 1;

    // scroll gives the earth a twirl and lifts it away
    const ds = scrollY - prevScroll; prevScroll = scrollY;
    scrollSpin += ds * 0.0025;
    const sp = Math.min(scrollY / innerHeight, 1);

    spinVel *= 0.94;
    earth.rotation.y += (0.12 * dt + spinVel) * speed + scrollSpin * 0.15;
    scrollSpin *= 0.85;

    root.rotation.x += ((pointer.y * 0.25 + sp * 0.4) - root.rotation.x) * 0.05;
    root.rotation.y += (pointer.x * 0.35 - root.rotation.y) * 0.05;
    root.position.y = -sp * 1.2;

    bounce *= 0.9;
    const s = 1 + Math.sin(bounce * Math.PI) * 0.08 - sp * 0.12;
    earth.scale.setScalar(s);

    rotors.forEach((r, i) => (r.rotation.z += dt * (3 + i * 0.4) * speed));
    carPivot.rotation.z -= dt * 0.5 * speed;
    cloudOrbit.rotation.y += dt * 0.05 * speed;
    friends.forEach((f, i) => {
      const ang = f.userData.ang + t * 0.25 * speed;
      f.position.set(Math.cos(ang) * 3.35, Math.sin(ang) * 3.35, 0);
      const k = 0.58 + Math.sin(t * 2 + i) * 0.05 * speed;
      f.scale.set(k, k, 1);
    });
    sparkles.rotation.y += dt * 0.02 * speed;
    sparkles.material.opacity = 0.6 + Math.sin(t * 1.5) * 0.25;

    renderer.render(scene, camera);
  }
  frame();
  container.classList.add("is-ready");
}
