import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const DEG = Math.PI / 180;
const SPIN_MS = 2700;
const LIGHTS = 24;

const GOLD = "#d4af37";
const GOLD_DARK = "#9e7c1c";
const SLATE = "#253445";

const DEFAULT_SEGMENTS = [
  { mult: 1.1, mid: 81, from: 0, to: 162, label: "x1.1", accent: "#d4af37", glow: "#00ff9f" },
  { mult: 1.0, mid: 216, from: 162, to: 270, label: "x1.0", accent: "#253445", glow: "#ffaa00" },
  { mult: 0.5, mid: 306, from: 270, to: 342, label: "x0.5", accent: "#d4af37", glow: "#ff6b4a" },
  { mult: 1.5, mid: 351, from: 342, to: 360, label: "x1.5", accent: "#253445", glow: "#00ff9f" },
];

function sectorShape(from, to, radius) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  const steps = Math.max(12, Math.round(Math.abs(to - from) / 2.5));
  for (let i = 0; i <= steps; i += 1) {
    const a = (from + ((to - from) * i) / steps) * DEG;
    shape.lineTo(Math.sin(a) * radius, Math.cos(a) * radius);
  }
  shape.closePath();
  return shape;
}

function labelCanvas(text, glow, radial) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = radial ? 400 : 480;
  const ctx = canvas.getContext("2d");
  const size = radial ? 235 : 290;
  ctx.font = `900 ${size}px "Space Grotesk", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const x = canvas.width / 2;
  const y = canvas.height / 2;

  ctx.lineJoin = "round";
  ctx.lineWidth = radial ? 26 : 30;
  ctx.strokeStyle = "rgba(8, 11, 16, 0.92)";
  ctx.strokeText(text, x, y + 3);

  ctx.shadowColor = glow;
  ctx.shadowBlur = 22;
  ctx.fillStyle = glow;
  ctx.fillText(text, x, y);

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, x, y);
  return canvas;
}

function environmentCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "#fff9e6");
  gradient.addColorStop(0.28, "#c9b078");
  gradient.addColorStop(0.56, "#2a303b");
  gradient.addColorStop(1, "#05060a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);

  const spots = [
    { x: 96, y: 52, r: 92 },
    { x: 350, y: 34, r: 78 },
    { x: 250, y: 98, r: 60 },
    { x: 446, y: 128, r: 54 },
  ];

  for (let i = 0; i < spots.length; i += 1) {
    const { x, y, r } = spots[i];
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, "rgba(255,255,255,0.98)");
    glow.addColorStop(0.45, "rgba(255,228,164,0.4)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function sparkleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.3, "rgba(255,236,170,0.65)");
  glow.addColorStop(1, "rgba(255,236,170,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const SPARKLES = [
  { x: 2.7, y: 0.9, z: 1.1, size: 0.24 },
  { x: -2.65, y: 1.45, z: 1.3, size: 0.19 },
  { x: 2.3, y: -1.75, z: 0.9, size: 0.17 },
  { x: -2.4, y: -1.4, z: 1.2, size: 0.2 },
  { x: 1.15, y: 2.6, z: 1.0, size: 0.15 },
  { x: -1.4, y: 2.55, z: 1.2, size: 0.17 },
];

const COINS = [
  { x: -2.75, y: 1.7, z: 1.1, tilt: 0.5 },
  { x: 2.78, y: 1.0, z: 0.9, tilt: -0.35 },
  { x: -2.5, y: -1.75, z: 1.25, tilt: 0.25 },
  { x: 2.6, y: -1.95, z: 1.05, tilt: -0.55 },
];

export default function WheelDisc3D({
  segments = DEFAULT_SEGMENTS,
  rotation = 0,
  spinning = false,
  onTick,
  className = "",
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const animRef = useRef({ from: 0, to: 0, start: 0 });
  const spinRef = useRef(spinning);
  const tickRef = useRef(onTick);
  spinRef.current = spinning;
  tickRef.current = onTick;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const activeSegments = Array.isArray(segments) && segments.length > 0 ? segments : DEFAULT_SEGMENTS;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 1.85, 10.8);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = new THREE.CanvasTexture(environmentCanvas());
    envTexture.mapping = THREE.EquirectangularReflectionMapping;
    envTexture.colorSpace = THREE.SRGBColorSpace;
    const envTarget = pmrem.fromEquirectangular(envTexture);
    scene.environment = envTarget.texture;
    envTexture.dispose();
    pmrem.dispose();

    scene.add(new THREE.AmbientLight(0xeadcb8, 0.65));
    const keyLight = new THREE.DirectionalLight(0xfff5dc, 2.3);
    keyLight.position.set(-4.5, 7, 8.5);
    scene.add(keyLight);
    const warmLight = new THREE.DirectionalLight(0xffb457, 0.95);
    warmLight.position.set(6, 2.5, 5.5);
    scene.add(warmLight);
    const greenLight = new THREE.PointLight(0x00ff9f, 12, 14, 2);
    greenLight.position.set(0, 3.6, 3.2);
    scene.add(greenLight);

    const wheel = new THREE.Group();
    wheel.rotation.x = -0.44;
    scene.add(wheel);

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: GOLD,
      metalness: 0.92,
      roughness: 0.26,
      envMapIntensity: 1.4,
    });
    const goldDeep = new THREE.MeshStandardMaterial({
      color: GOLD_DARK,
      metalness: 0.98,
      roughness: 0.38,
      envMapIntensity: 1.15,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: 0xf0ead8,
      metalness: 1,
      roughness: 0.14,
      envMapIntensity: 1.6,
    });

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.48, 2.54, 0.32, 96),
      new THREE.MeshStandardMaterial({ color: 0x11151c, metalness: 0.75, roughness: 0.35 })
    );
    plate.rotation.x = Math.PI / 2;
    plate.position.z = -0.28;
    wheel.add(plate);

    const disc = new THREE.Group();
    wheel.add(disc);

    activeSegments.forEach((segment) => {
      const surface =
        segment.accent === SLATE
          ? new THREE.MeshStandardMaterial({
              color: SLATE,
              metalness: 0.55,
              roughness: 0.38,
              envMapIntensity: 0.9,
            })
          : goldMaterial;

      const geometry = new THREE.ExtrudeGeometry(sectorShape(segment.from, segment.to, 2.42), {
        depth: 0.26,
        curveSegments: 28,
        bevelEnabled: true,
        bevelSize: 0.02,
        bevelThickness: 0.028,
        bevelSegments: 3,
      });
      geometry.translate(0, 0, -0.13);
      disc.add(new THREE.Mesh(geometry, surface));

      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.44, 0.34), goldDeep);
      edge.position.y = 1.22;
      edge.rotation.z = -segment.from * DEG;
      disc.add(edge);

      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 16), chrome);
      peg.rotation.x = Math.PI / 2;
      const pegAngle = segment.from * DEG;
      peg.position.set(Math.sin(pegAngle) * 2.34, Math.cos(pegAngle) * 2.34, 0.22);
      disc.add(peg);

      const span = Math.abs(segment.to - segment.from);
      const radial = span < 40;
      const mid = segment.mid * DEG;
      const radius = radial ? 1.62 : 1.56;
      const canvas = labelCanvas(segment.label, segment.glow || "#ffd166", radial);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAniso;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      const width = radial ? 1.68 : Math.min(1.52, Math.max(0.68, span * DEG * radius * 0.92));
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(width, width * (canvas.height / canvas.width)),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
      );
      label.position.set(Math.sin(mid) * radius, Math.cos(mid) * radius, 0.18);
      label.rotation.z = radial ? Math.PI / 2 - mid : -mid;
      disc.add(label);
    });

    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.56, 0.17, 32, 128), goldMaterial);
    rim.position.z = 0.04;
    wheel.add(rim);
    const rimBack = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.21, 24, 128), goldDeep);
    rimBack.position.z = -0.18;
    wheel.add(rimBack);
    const rimInner = new THREE.Mesh(
      new THREE.TorusGeometry(2.39, 0.045, 16, 128),
      new THREE.MeshStandardMaterial({ color: 0x0b0e13, metalness: 0.85, roughness: 0.3 })
    );
    rimInner.position.z = 0.16;
    wheel.add(rimInner);

    const bulbs = [];
    const bulbGeometry = new THREE.SphereGeometry(0.06, 14, 10);
    for (let i = 0; i < LIGHTS; i += 1) {
      const material = new THREE.MeshStandardMaterial({
        color: 0xfff2c4,
        emissive: new THREE.Color(i % 4 === 0 ? 0x00ff9f : 0xffe9a8),
        emissiveIntensity: 1.25,metalness: 0.1,
roughness: 0.25,
toneMapped: false,
});
const bulb = new THREE.Mesh(bulbGeometry, material);
const angle = ((i * 360) / LIGHTS) * DEG;
bulb.position.set(Math.sin(angle) * 2.56, Math.cos(angle) * 2.56, 0.19);
wheel.add(bulb);
bulbs.push(bulb);
}
const hubGeometry = new THREE.CylinderGeometry(0.48, 0.6, 0.48, 48);
hubGeometry.rotateX(Math.PI / 2);
const hub = new THREE.Mesh(hubGeometry, goldMaterial);
hub.position.z = 0.22;
wheel.add(hub);
const hubFaceGeometry = new THREE.CylinderGeometry(0.36, 0.36, 0.14, 40);
hubFaceGeometry.rotateX(Math.PI / 2);
const hubFace = new THREE.Mesh(hubFaceGeometry, goldDeep);
hubFace.position.z = 0.48;
wheel.add(hubFace);
const hubLights = [];
for (let i = 0; i < 4; i += 1) {
const material = new THREE.MeshStandardMaterial({
color: 0xfff6d6,
emissive: new THREE.Color(0x00ff9f),
emissiveIntensity: 1.4,
toneMapped: false,
roughness: 0.3,
});
const light = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), material);
const angle = i * 90 * DEG;
light.position.set(Math.sin(angle) * 0.27, Math.cos(angle) * 0.27, 0.55);
wheel.add(light);
hubLights.push(light);
}
const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 24), chrome);
spindle.rotation.x = Math.PI / 2;
spindle.position.z = 0.62;
wheel.add(spindle);
const pointer = new THREE.Group();
const needleGlow = new THREE.Mesh(
new THREE.ConeGeometry(0.25, 0.68, 3),
new THREE.MeshBasicMaterial({ color: 0x00ff9f, toneMapped: false })
);
needleGlow.rotation.z = Math.PI;
needleGlow.position.z = -0.02;
pointer.add(needleGlow);
const needleCore = new THREE.Mesh(
new THREE.ConeGeometry(0.205, 0.58, 3),
new THREE.MeshStandardMaterial({ color: 0x11161c, metalness: 0.75, roughness: 0.3 })
);
needleCore.rotation.z = Math.PI;
needleCore.position.z = 0.05;
pointer.add(needleCore);
pointer.position.set(0, 2.92, 0.38);
wheel.add(pointer);
const coinMaterial = new THREE.MeshStandardMaterial({
color: GOLD,
metalness: 1,
roughness: 0.28,
envMapIntensity: 1.35,
});
const coinGeometry = new THREE.CylinderGeometry(0.24, 0.24, 0.06, 30);
coinGeometry.rotateX(Math.PI / 2);
const coinInnerGeometry = new THREE.CylinderGeometry(0.16, 0.16, 0.075, 26);
coinInnerGeometry.rotateX(Math.PI / 2);
const coins = COINS.map(({ x, y, z, tilt }, i) => {
const coin = new THREE.Group();
coin.add(new THREE.Mesh(coinGeometry, coinMaterial));
coin.add(new THREE.Mesh(coinInnerGeometry, goldDeep));
coin.position.set(x, y, z);
coin.rotation.set(tilt * 0.4, tilt, tilt);
coin.userData.baseY = y;
coin.userData.phase = i * 1.3;
wheel.add(coin);
return coin;
});
const sparkleMap = sparkleTexture();
const sparkles = SPARKLES.map(({ x, y, z, size }, i) => {
const material = new THREE.SpriteMaterial({
map: sparkleMap,
transparent: true,
opacity: 0.7,
depthWrite: false,
blending: THREE.AdditiveBlending,
toneMapped: false,
});
const sprite = new THREE.Sprite(material);
sprite.position.set(x, y, z);
sprite.scale.setScalar(size);
sprite.userData.base = size;
sprite.userData.phase = i * 0.8;
wheel.add(sprite);
return sprite;
});
const state = { display: 0, lastPeg: 0, disc, bulbs, hubLights, pointer };
sceneRef.current = state;
const resize = () => {
const width = mount.clientWidth || 260;
const height = mount.clientHeight || 260;
renderer.setSize(width, height, false);
camera.aspect = width / height;
camera.updateProjectionMatrix();
};
resize();
const observer = new ResizeObserver(resize);
observer.observe(mount);
let frame = 0;
const animate = () => {
frame = requestAnimationFrame(animate);
const now = performance.now();
const animation = animRef.current;
const t = Math.min(1, Math.max(0, (now - animation.start) / SPIN_MS));
const eased = 1 - Math.pow(1 - t, 4);
state.display = animation.from + (animation.to - animation.from) * eased;
disc.rotation.z = -state.display * DEG;
const pegStep = Math.floor(state.display / 22.5);
if (pegStep !== state.lastPeg) {
state.lastPeg = pegStep;
if (t < 0.995 && tickRef.current) {
tickRef.current();
}
}
const beat = now * (spinRef.current || t < 0.98 ? 0.0085 : 0.0018);
state.bulbs.forEach((bulb, i) => {
bulb.material.emissiveIntensity = 0.95 + 1.55 * (0.5 + 0.5 * Math.sin(beat + i * 0.55));
});
state.hubLights.forEach((light, i) => {
light.material.emissiveIntensity = 1 + Math.sin(beat * 1.6 + i) * 0.6;
});
pointer.rotation.z = t < 0.98 ? Math.sin(state.display * DEG * 16) * 0.16 * (1 - t) : 0;
coins.forEach((coin) => {
coin.position.y = coin.userData.baseY + Math.sin(now * 0.0014 + coin.userData.phase) * 0.1;
coin.rotation.y += 0.006;
coin.rotation.z += 0.003;
});
sparkles.forEach((sprite) => {
const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.0022 + sprite.userData.phase));
sprite.material.opacity = pulse;
sprite.scale.setScalar(sprite.userData.base * (0.85 + pulse * 0.35));
});
renderer.render(scene, camera);
};
animate();
return () => {
cancelAnimationFrame(frame);
observer.disconnect();
scene.traverse((object) => {
if (object.geometry) object.geometry.dispose();
if (object.material) {
const materials = Array.isArray(object.material) ? object.material : [object.material];
materials.forEach((material) => {
if (material.map) material.map.dispose();
material.dispose();
});
}
});
sparkleMap.dispose();
envTarget.dispose();
renderer.dispose();
if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
sceneRef.current = null;
  };
}, []);

  useEffect(() => {
    animRef.current = {
      from: sceneRef.current ? sceneRef.current.display : 0,
      to: rotation,
      start: performance.now(),
    };
  }, [rotation]);

  return (
    <div
      ref={mountRef}
      className={className}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 20 }}
      aria-hidden="true"
    />
  );
}


