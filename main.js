import * as THREE from "https://esm.sh/three@0.160.0";
import { OrbitControls } from "https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js";

const stage = document.getElementById("earth-stage");
const canvas = document.getElementById("earth-canvas");
const overlay = document.getElementById("earth-loading");
const labelBox = document.getElementById("earth-labels");
let W = stage.clientWidth, H = stage.clientHeight;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 3000);
camera.position.set(0.2, 0.55, 4.3);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 2.4;
controls.maxDistance = 12;
controls.rotateSpeed = 0.5;

const sunDir = new THREE.Vector3(1, 0.32, 1).normalize();
const sun = new THREE.DirectionalLight(0xfff2dd, 3.4);
scene.add(sun);
scene.add(new THREE.AmbientLight(0x1b2c4a, 0.4));

const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
const base = "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/textures/planets/";
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const dayMap = loader.load(base + "earth_atmos_2048.jpg"); dayMap.colorSpace = THREE.SRGBColorSpace; dayMap.anisotropy = maxAniso;
const specMap = loader.load(base + "earth_specular_2048.jpg");
const normMap = loader.load(base + "earth_normal_2048.jpg");
const cloudMap = loader.load(base + "earth_clouds_1024.png"); cloudMap.wrapS = THREE.RepeatWrapping;
const lightsMap = loader.load(base + "earth_lights_2048.png"); lightsMap.colorSpace = THREE.SRGBColorSpace;
const moonMap = loader.load(base + "moon_1024.jpg"); moonMap.colorSpace = THREE.SRGBColorSpace;

const planet = new THREE.Group();
planet.rotation.z = THREE.MathUtils.degToRad(23.5);
scene.add(planet);

const earth = new THREE.Mesh(
  new THREE.SphereGeometry(1, 128, 128),
  new THREE.MeshPhongMaterial({
    map: dayMap, specularMap: specMap, normalMap: normMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    specular: new THREE.Color(0x2a4866), shininess: 16
  })
);
planet.add(earth);

const night = new THREE.Mesh(
  new THREE.SphereGeometry(1.001, 128, 128),
  new THREE.ShaderMaterial({
    uniforms: { lightsTex: { value: lightsMap }, sunDir: { value: sunDir } },
    vertexShader: "varying vec2 vUv; varying vec3 vWN; void main(){ vUv=uv; vWN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "uniform sampler2D lightsTex; uniform vec3 sunDir; varying vec2 vUv; varying vec3 vWN; void main(){ float d=dot(normalize(vWN),normalize(sunDir)); float n=smoothstep(0.12,-0.28,d); vec3 c=texture2D(lightsTex,vUv).rgb*vec3(1.0,0.86,0.52); gl_FragColor=vec4(c*n*2.6,1.0);}",
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  })
);
earth.add(night);

const clouds = new THREE.Mesh(
  new THREE.SphereGeometry(1.012, 96, 96),
  new THREE.MeshPhongMaterial({ map: cloudMap, transparent: true, opacity: 0.9, depthWrite: false, specular: new THREE.Color(0x000000) })
);
planet.add(clouds);

const atmo = new THREE.Mesh(
  new THREE.SphereGeometry(1.22, 96, 96),
  new THREE.ShaderMaterial({
    uniforms: { sunDir: { value: sunDir } },
    vertexShader: "varying vec3 vN; varying vec3 vWN; void main(){ vN=normalize(normalMatrix*normal); vWN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "uniform vec3 sunDir; varying vec3 vN; varying vec3 vWN; void main(){ float i=pow(0.66-dot(vN,vec3(0.0,0.0,1.0)),4.2); float lit=clamp(dot(normalize(vWN),normalize(sunDir))*0.6+0.5,0.12,1.35); gl_FragColor=vec4(vec3(0.28,0.56,1.0)*i*lit,1.0);}",
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  })
);
scene.add(atmo);

const moonPivot = new THREE.Group();
scene.add(moonPivot);
const moon = new THREE.Mesh(new THREE.SphereGeometry(0.27, 64, 64), new THREE.MeshPhongMaterial({ map: moonMap, shininess: 2 }));
moon.position.set(3.0, 0, 0);
moonPivot.rotation.x = THREE.MathUtils.degToRad(5.1);
moonPivot.add(moon);

const starN = 7000, sp = new Float32Array(starN * 3), scol = new Float32Array(starN * 3);
for (let i = 0; i < starN; i++) {
  const r = 140 + Math.random() * 700;
  const th = Math.acos(2 * Math.random() - 1), ph = Math.random() * Math.PI * 2;
  sp[i * 3] = r * Math.sin(th) * Math.cos(ph);
  sp[i * 3 + 1] = r * Math.sin(th) * Math.sin(ph);
  sp[i * 3 + 2] = r * Math.cos(th);
  const t = Math.random(), b = 0.6 + Math.random() * 0.4;
  scol[i * 3] = (t < 0.15 ? 1.0 : 0.78) * b;
  scol[i * 3 + 1] = 0.82 * b;
  scol[i * 3 + 2] = (t > 0.8 ? 1.0 : 0.85) * b;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
starGeo.setAttribute("color", new THREE.BufferAttribute(scol, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 1.1, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false }));
scene.add(stars);

function radial(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach((s) => gr.addColorStop(s[0], s[1]));
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  map: radial([[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,244,214,0.9)"], [0.55, "rgba(255,200,120,0.35)"], [1, "rgba(255,180,90,0)"]]),
  blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
}));
sunSprite.scale.set(16, 16, 1);
scene.add(sunSprite);

const dotTex = radial([[0, "rgba(150,240,255,1)"], [0.4, "rgba(90,200,255,0.8)"], [1, "rgba(60,160,255,0)"]]);
const cities = [
  { n: "New York", lat: 40.71, lng: -74.0 }, { n: "London", lat: 51.51, lng: -0.13 },
  { n: "Tokyo", lat: 35.68, lng: 139.69 }, { n: "Sydney", lat: -33.87, lng: 151.21 },
  { n: "Rio de Janeiro", lat: -22.91, lng: -43.17 }, { n: "Cairo", lat: 30.04, lng: 31.24 },
  { n: "Moscow", lat: 55.75, lng: 37.62 }, { n: "Los Angeles", lat: 34.05, lng: -118.24 }
];
const chipBox = document.getElementById("ec-chips");
const markers = [];
let selected = null, flying = false, paused = false;
const flyTarget = new THREE.Vector3();

function latLng(lat, lng, R) {
  const phi = (lng + 180) * Math.PI / 180, th = (90 - lat) * Math.PI / 180;
  return new THREE.Vector3(-R * Math.cos(phi) * Math.sin(th), R * Math.cos(th), R * Math.sin(phi) * Math.sin(th));
}

cities.forEach((c) => {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  m.position.copy(latLng(c.lat, c.lng, 1.012));
  m.scale.set(0.085, 0.085, 1);
  earth.add(m);
  const lab = document.createElement("div");
  lab.className = "city-label";
  lab.innerHTML = "<b>&middot;</b> " + c.n;
  lab.style.display = "none";
  labelBox.appendChild(lab);
  const chip = document.createElement("button");
  chip.className = "ec-chip";
  chip.textContent = c.n;
  const rec = { c, m, lab, chip };
  chip.addEventListener("click", () => selectCity(rec));
  chipBox.appendChild(chip);
  markers.push(rec);
});

function selectCity(rec) {
  selected = rec;
  paused = true;
  markers.forEach((r) => r.chip.classList.toggle("sel", r === rec));
  const v = new THREE.Vector3();
  rec.m.getWorldPosition(v);
  flyTarget.copy(v).normalize().multiplyScalar(3.0);
  flying = true;
}

let composer = null, bloomPass = null;
try {
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
    import("https://esm.sh/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js"),
    import("https://esm.sh/three@0.160.0/examples/jsm/postprocessing/RenderPass.js"),
    import("https://esm.sh/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js"),
    import("https://esm.sh/three@0.160.0/examples/jsm/postprocessing/OutputPass.js")
  ]);
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.95, 0.55, 0.82);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
} catch (e) {
  composer = null;
}

const speedEl = document.getElementById("ec-speed");
const glowEl = document.getElementById("ec-glow");
const sunEl = document.getElementById("ec-sun");
const clockEl = document.getElementById("ec-clock");
let spin = 1;

function updateSun(hour) {
  const a = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  sunDir.set(Math.cos(a), 0.32, Math.sin(a)).normalize();
  sun.position.copy(sunDir).multiplyScalar(10);
  sunSprite.position.copy(sunDir).multiplyScalar(80);
  const hh = Math.floor(hour), mm = Math.round((hour - hh) * 60);
  clockEl.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
}
updateSun(parseFloat(sunEl.value));
sunEl.addEventListener("input", () => updateSun(parseFloat(sunEl.value)));
speedEl.addEventListener("input", () => {
  spin = parseFloat(speedEl.value);
  paused = false;
  if (selected) { selected.chip.classList.remove("sel"); selected = null; }
});
glowEl.addEventListener("input", () => { if (bloomPass) bloomPass.strength = parseFloat(glowEl.value); });
if (bloomPass) bloomPass.strength = parseFloat(glowEl.value);

function toggle(id, fn) {
  const b = document.getElementById(id);
  b.addEventListener("click", () => {
    const v = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", v);
    fn(v);
  });
}
toggle("ec-clouds", (v) => (clouds.visible = v));
toggle("ec-lights", (v) => (night.visible = v));
toggle("ec-moon", (v) => (moonPivot.visible = v));
let pinsOn = true;
toggle("ec-pins", (v) => {
  pinsOn = v;
  markers.forEach((r) => { r.m.visible = v; if (!v) r.lab.style.display = "none"; });
});

function resize() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  renderer.setSize(W, H, false);
  if (composer) composer.setSize(W, H);
}
window.addEventListener("resize", resize);

manager.onLoad = () => {
  overlay.style.transition = "opacity .6s";
  overlay.style.opacity = "0";
  setTimeout(() => overlay.remove(), 650);
};
setTimeout(() => {
  if (overlay.parentNode) { overlay.style.opacity = "0"; setTimeout(() => overlay.remove(), 650); }
}, 8000);

const clock = new THREE.Clock();
const tmp = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const eff = paused ? 0 : spin;
  earth.rotation.y += 0.12 * eff * dt;
  clouds.rotation.y += 0.155 * eff * dt;
  cloudMap.offset.x += 0.004 * dt;
  moonPivot.rotation.y += 0.18 * dt;
  moon.rotation.y += 0.18 * dt;
  stars.rotation.y += 0.004 * dt;
  if (flying) {
    camera.position.lerp(flyTarget, 0.08);
    if (camera.position.distanceTo(flyTarget) < 0.04) flying = false;
  }
  controls.update();
  const camN = camera.position.clone().normalize();
  if (pinsOn) {
    markers.forEach((r) => {
      r.m.getWorldPosition(tmp);
      const facing = tmp.clone().normalize().dot(camN);
      if (facing > 0.12) {
        const p = tmp.clone().project(camera);
        if (p.z < 1) {
          r.lab.style.display = "block";
          r.lab.style.left = (p.x * 0.5 + 0.5) * W + "px";
          r.lab.style.top = (-p.y * 0.5 + 0.5) * H + "px";
          r.lab.style.opacity = Math.min(1, (facing - 0.12) / 0.28).toFixed(2);
        } else {
          r.lab.style.display = "none";
        }
      } else {
        r.lab.style.display = "none";
      }
    });
  }
  if (composer) composer.render();
  else renderer.render(scene, camera);
}
animate();
