import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function rangeProgress(p, start, end) {
  return clamp01((p - start) / (end - start));
}

function smoothstep(t) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function hash2(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createCycloramaTexture() {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.42, size * 0.08, size * 0.5, size * 0.5, size * 0.72);
  grad.addColorStop(0, '#F7F7F5');
  grad.addColorStop(0.62, '#EEEEEC');
  grad.addColorStop(1, '#E3E3DF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#EAE8E3');

  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 2.65, 2.55), side: THREE.DoubleSide })
  );
  topBox.position.set(0, 7.5, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 11),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.24, 2.32), side: THREE.DoubleSide })
  );
  leftStrip.position.set(-7.5, 1.5, 2.2);
  leftStrip.lookAt(0, 0, 0);
  envScene.add(leftStrip);

  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 2.15, 1.95), side: THREE.DoubleSide })
  );
  rightStrip.position.set(7.2, 1.2, 1.8);
  rightStrip.lookAt(0, 0, 0);
  envScene.add(rightStrip);

  const darkLeft = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 12),
    new THREE.MeshBasicMaterial({ color: '#161210', side: THREE.DoubleSide })
  );
  darkLeft.position.set(-6.5, 0, -4.5);
  darkLeft.lookAt(0, 0, 0);
  envScene.add(darkLeft);

  const darkRight = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 12),
    new THREE.MeshBasicMaterial({ color: '#161210', side: THREE.DoubleSide })
  );
  darkRight.position.set(6.5, 0, -4.5);
  darkRight.lookAt(0, 0, 0);
  envScene.add(darkRight);

  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return envRT;
}

function createCoffeeBeanTextures() {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const baseGrad = cCtx.createRadialGradient(size * 0.45, size * 0.42, 60, size * 0.5, size * 0.5, size * 0.56);
  baseGrad.addColorStop(0, '#623920');
  baseGrad.addColorStop(0.52, '#3D2212');
  baseGrad.addColorStop(1, '#1C0D06');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6400; i += 1) {
    const x = hash2(i * 1.1) * size;
    const y = hash2(i * 2.3) * size;
    const r = 1.2 + hash2(i * 3.7) * 5.2;
    const dark = i % 3 === 0;
    cCtx.fillStyle = dark ? 'rgba(18, 9, 4, 0.3)' : 'rgba(122, 74, 44, 0.16)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = dark ? 'rgba(38, 38, 38, 0.36)' : 'rgba(212, 212, 212, 0.22)';
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bCtx.fill();
  }

  for (let i = 0; i < 95; i += 1) {
    const x = hash2(i * 7.3) * size;
    cCtx.strokeStyle = i % 2 === 0 ? 'rgba(22, 11, 5, 0.14)' : 'rgba(130, 82, 48, 0.1)';
    cCtx.lineWidth = 1.6 + hash2(i * 5.1) * 4.2;
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.bezierCurveTo(x + 36, size * 0.33, x - 36, size * 0.66, x, size);
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

function createGroundsTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#24120A';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 12000; i += 1) {
    const x = hash2(i * 1.7) * size;
    const y = hash2(i * 3.1) * size;
    const r = 1.1 + hash2(i * 4.9) * 4.2;
    const tone = i % 4;
    ctx.fillStyle =
      tone === 0
        ? 'rgba(16, 8, 4, 0.68)'
        : tone === 1
          ? 'rgba(72, 40, 22, 0.55)'
          : tone === 2
            ? 'rgba(105, 62, 34, 0.35)'
            : 'rgba(35, 19, 11, 0.6)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  return map;
}

function createParticleSprite() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.06, size * 0.5, size * 0.5, size * 0.47);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function createSpeckledTexture() {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#F6F3EC');
  grad.addColorStop(0.82, '#EDE8DD');
  grad.addColorStop(0.91, '#D5C5AE');
  grad.addColorStop(1, '#BEAA8E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let y = 48; y < size * 0.88; y += 32) {
    ctx.strokeStyle = 'rgba(140, 124, 106, 0.045)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  for (let i = 0; i < 8400; i += 1) {
    const x = hash2(i * 1.9) * size;
    const y = hash2(i * 3.3) * size;
    const r = 1.2 + hash2(i * 5.7) * 4.2;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(54, 41, 32, 0.66)' : 'rgba(116, 98, 82, 0.36)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createRosettaTexture() {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 80, cx, cy, size * 0.49);
  grad.addColorStop(0, '#B07645');
  grad.addColorStop(0.55, '#8B552B');
  grad.addColorStop(0.84, '#5E3417');
  grad.addColorStop(1, '#3D1F0C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i += 1) {
    const ang = hash2(i * 2.1) * Math.PI * 2;
    const dist = 660 + hash2(i * 3.9) * 310;
    const bx = cx + Math.cos(ang) * dist;
    const by = cy + Math.sin(ang) * dist;
    ctx.fillStyle = 'rgba(218, 174, 124, 0.22)';
    ctx.beginPath();
    ctx.arc(bx, by, 2.2 + hash2(i * 4.4) * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(cx, cy + 72);
  for (let i = 0; i < 11; i += 1) {
    const y = 330 - i * 84;
    const spread = 490 - i * 34;
    const thickness = 68 - i * 2.8;
    ctx.fillStyle = i % 2 === 0 ? '#FAF6EE' : '#F4EEE2';
    ctx.beginPath();
    ctx.moveTo(0, y + 24);
    ctx.bezierCurveTo(
      -spread * 0.62,
      y - thickness * 1.1,
      -spread * 1.05,
      y + thickness * 0.55,
      -spread * 0.28,
      y + thickness * 1.25
    );
    ctx.bezierCurveTo(-spread * 0.1, y + thickness * 1.05, 0, y + 36, 0, y + 24);
    ctx.bezierCurveTo(0, y + 36, spread * 0.1, y + thickness * 1.05, spread * 0.28, y + thickness * 1.25);
    ctx.bezierCurveTo(
      spread * 1.05,
      y + thickness * 0.55,
      spread * 0.62,
      y - thickness * 1.1,
      0,
      y + 24
    );
    ctx.fill();
  }

  ctx.fillStyle = '#FAF6EE';
  ctx.beginPath();
  ctx.moveTo(0, -430);
  ctx.bezierCurveTo(-110, -570, -270, -470, 0, -650);
  ctx.bezierCurveTo(270, -470, 110, -570, 0, -430);
  ctx.fill();

  const stemGrad = ctx.createLinearGradient(0, -620, 0, 460);
  stemGrad.addColorStop(0, '#FAF6EE');
  stemGrad.addColorStop(0.85, '#F2E9DA');
  stemGrad.addColorStop(1, 'rgba(242,233,218,0.35)');
  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -590);
  ctx.lineTo(0, 420);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCorkTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#C9A276';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2400; i += 1) {
    const x = hash2(i * 1.3) * size;
    const y = hash2(i * 2.9) * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 88, 48, 0.24)' : 'rgba(232, 202, 162, 0.2)';
    ctx.fillRect(x, y, 4 + hash2(i * 4.1) * 10, 3 + hash2(i * 5.3) * 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCoffeeBeanMesh(material, scale = 1) {
  const group = new THREE.Group();
  const bodyGeo = new THREE.SphereGeometry(0.48 * scale, 96, 64);
  bodyGeo.scale(0.84, 1.32, 0.62);

  const pos = bodyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const baseCol = new THREE.Color('#FFFFFF');
  const cleftCol = new THREE.Color('#1E0D06');

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    let shade = 0;

    if (z < 0) {
      z *= 0.72;
    } else {
      const sCurve = Math.sin(y * 2.55) * 0.062 * scale;
      const dist = Math.abs(x - sCurve);
      if (dist < 0.135 * scale) {
        const norm = 1 - dist / (0.135 * scale);
        const smoothIndent = norm * norm * (3 - 2 * norm);
        z -= smoothIndent * 0.145 * scale;
        shade = Math.pow(smoothIndent, 1.45);
      }
    }
    pos.setZ(i, z);

    const c = baseCol.clone().lerp(cleftCol, shade * 0.88);
    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  bodyGeo.computeVertexNormals();

  const bean = new THREE.Mesh(bodyGeo, material);
  bean.castShadow = true;
  bean.receiveShadow = true;
  group.add(bean);

  return group;
}

function buildTeardropGeometry() {
  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = bottom bulb, 1 = tapered top tail
    const y = (t - 0.35) * 0.16;
    const r = Math.sin(Math.pow(t, 0.55) * Math.PI) * 0.042 * (1 - t * 0.55);
    pts.push(new THREE.Vector2(Math.max(0.0005, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

function buildCarafeGroup(glassMat, coffeeMat, withCoffee = true) {
  const carafe = new THREE.Group();
  const carafePoints = [
    new THREE.Vector2(0.01, -1.25),
    new THREE.Vector2(0.72, -1.25),
    new THREE.Vector2(0.84, -0.92),
    new THREE.Vector2(0.72, -0.4),
    new THREE.Vector2(0.46, 0.08),
    new THREE.Vector2(0.5, 0.24),
  ];
  const glassBody = new THREE.Mesh(new THREE.LatheGeometry(carafePoints, 96), glassMat);
  glassBody.castShadow = true;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.022, 24, 96), glassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.24;

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.48, 0.06, 0),
    new THREE.Vector3(1.02, 0.0, 0),
    new THREE.Vector3(1.08, -0.68, 0),
    new THREE.Vector3(0.8, -0.98, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 48, 0.05, 24, false), glassMat);

  carafe.add(glassBody, rim, handle);

  if (withCoffee) {
    const liquidPoints = [
      new THREE.Vector2(0.01, -1.22),
      new THREE.Vector2(0.7, -1.22),
      new THREE.Vector2(0.81, -0.92),
      new THREE.Vector2(0.73, -0.58),
      new THREE.Vector2(0.01, -0.58),
    ];
    const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidPoints, 84), coffeeMat);
    carafe.add(liquid);
    carafe.userData.liquid = liquid;
  }

  return carafe;
}

export default function CoffeeScrollCanvas({ progressRef }) {
  const containerRef = useRef(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let animId;
    let currentP = progressRef.current || 0;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return undefined;
    }

    if (!renderer || !renderer.getContext()) {
      setFallbackMode(true);
      return undefined;
    }

    const glCtx = renderer.getContext();
    const maxRenderBuf = glCtx ? glCtx.getParameter(glCtx.MAX_RENDERBUFFER_SIZE) || 8192 : 8192;
    const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4);

    const apply8KResolution = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const dpr = window.devicePixelRatio || 1;
      const targetScale = Math.min(
        4,
        Math.max(dpr, 3),
        Math.min(7680, maxRenderBuf) / w,
        Math.min(4320, maxRenderBuf) / h
      );
      renderer.setPixelRatio(Math.max(1, targetScale));
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };

    apply8KResolution();
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = createCycloramaTexture();

    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.14, 7.6);

    const ambient = new THREE.AmbientLight('#FFF9F2', 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFF7EC', 2.4);
    keyLight.position.set(3.8, 6.8, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E6EEF5', 1.25);
    rimLight.position.set(-5.2, 3.2, -3.5);
    scene.add(rimLight);

    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.42;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Materials
    const beanTex = createCoffeeBeanTextures();
    beanTex.map.anisotropy = maxAnisotropy;
    beanTex.bumpMap.anisotropy = maxAnisotropy;
    const beanMat = new THREE.MeshStandardMaterial({
      map: beanTex.map,
      bumpMap: beanTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.34,
      metalness: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 1,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.28,
      roughness: 0.04,
      metalness: 0.02,
      transmission: 0.92,
      thickness: 0.18,
      ior: 1.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#C79F52',
      roughness: 0.22,
      metalness: 0.92,
      envMapIntensity: 1.6,
    });

    const groundsTex = createGroundsTexture();
    groundsTex.anisotropy = maxAnisotropy;
    const groundsMat = new THREE.MeshStandardMaterial({
      color: '#7A543E',
      map: groundsTex,
      bumpMap: groundsTex,
      bumpScale: 0.055,
      roughness: 0.94,
      metalness: 0.02,
    });

    const terracottaMat = new THREE.MeshStandardMaterial({
      color: '#9D5336',
      bumpMap: groundsTex,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.04,
    });

    const corkTex = createCorkTexture();
    corkTex.anisotropy = maxAnisotropy;
    const corkMat = new THREE.MeshStandardMaterial({
      map: corkTex,
      roughness: 0.72,
      metalness: 0.02,
    });

    const kettleMat = new THREE.MeshStandardMaterial({
      color: '#22201E',
      roughness: 0.34,
      metalness: 0.65,
      envMapIntensity: 1.3,
    });

    const waterStreamMat = new THREE.MeshPhysicalMaterial({
      color: '#F6FAFD',
      transparent: true,
      opacity: 0.72,
      roughness: 0.04,
      transmission: 0.85,
      ior: 1.33,
      envMapIntensity: 1.8,
    });

    const amberCoffeeMat = new THREE.MeshPhysicalMaterial({
      color: '#3D1808',
      roughness: 0.1,
      metalness: 0.04,
      transparent: true,
      opacity: 0.94,
      clearcoat: 0.8,
      envMapIntensity: 1.4,
    });

    const speckledTex = createSpeckledTexture();
    speckledTex.anisotropy = maxAnisotropy;
    const mugMat = new THREE.MeshStandardMaterial({
      map: speckledTex,
      roughness: 0.42,
      metalness: 0.02,
    });

    const rosettaTex = createRosettaTexture();
    rosettaTex.anisotropy = maxAnisotropy;
    const rosettaMat = new THREE.MeshStandardMaterial({
      map: rosettaTex,
      roughness: 0.26,
      metalness: 0.02,
    });

    // =========================================================================
    // STAGE 01: Two floating whole coffee beans (Video Frame 00:00)
    // =========================================================================
    const beansGroup = new THREE.Group();
    const beanLeft = buildCoffeeBeanMesh(beanMat, 1.28);
    beanLeft.position.set(-0.54, 0.98, 0.08);
    beanLeft.rotation.set(0.22, 0.34, -0.28);

    const beanRight = buildCoffeeBeanMesh(beanMat, 1.24);
    beanRight.position.set(0.54, 0.94, -0.06);
    beanRight.rotation.set(-0.14, -0.38, 0.3);

    beansGroup.add(beanLeft, beanRight);
    scene.add(beansGroup);

    // =========================================================================
    // STAGE 01 -> 02: Cascading ground coffee stream + rising dust plume
    // =========================================================================
    const particleCount = 3600;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount * 4);
    const groundPalette = [
      new THREE.Color('#1B0D06'),
      new THREE.Color('#2E180D'),
      new THREE.Color('#472716'),
      new THREE.Color('#5E3720'),
    ];
    for (let i = 0; i < particleCount; i += 1) {
      particleSeeds[i * 4 + 0] = (Math.random() - 0.5) * 0.48;
      particleSeeds[i * 4 + 1] = Math.random();
      particleSeeds[i * 4 + 2] = Math.random() * Math.PI * 2;
      particleSeeds[i * 4 + 3] = 0.04 + Math.random() * 0.56;
      const col = groundPalette[i % groundPalette.length];
      particleColors[i * 3 + 0] = col.r;
      particleColors[i * 3 + 1] = col.g;
      particleColors[i * 3 + 2] = col.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.068,
      map: createParticleSprite(),
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const groundsStream = new THREE.Points(particleGeo, particleMat);
    scene.add(groundsStream);

    // =========================================================================
    // STAGE 01 -> 02: Borosilicate Glass Chamber with Left Brushed Brass Spigot
    // =========================================================================
    const hopperGroup = new THREE.Group();
    const glassCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 2.05, 96, 1, true),
      glassMat
    );
    glassCyl.castShadow = true;
    glassCyl.renderOrder = 2;

    const glassBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.88, 0.14, 96),
      glassMat
    );
    glassBase.position.y = -1.04;
    glassBase.castShadow = true;

    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.028, 24, 96), glassMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 1.02;

    const spigotGroup = new THREE.Group();
    spigotGroup.position.set(-0.92, -0.56, 0.12);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 28), brassMat);
    flange.rotation.z = Math.PI / 2;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 24), brassMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = -0.09;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.36, 24), brassMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.x = -0.26;
    const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.18, 24), brassMat);
    valveBody.position.set(-0.28, 0.02, 0);
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, 0, 0),
      new THREE.Vector3(-0.5, -0.04, 0),
      new THREE.Vector3(-0.52, -0.22, 0),
    ]);
    const spoutTip = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 18, 0.046, 16, false), brassMat);
    const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 16), brassMat);
    valveStem.position.set(-0.28, 0.17, 0);
    const valveHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.28, 16), brassMat);
    valveHandle.rotation.z = Math.PI / 2;
    valveHandle.position.set(-0.28, 0.25, 0);
    spigotGroup.add(flange, collar, pipe, valveBody, spoutTip, valveStem, valveHandle);

    const hopperFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.87, 0.87, 1.35, 42),
      groundsMat
    );
    hopperFill.position.y = -0.28;
    const hopperMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.87, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2),
      groundsMat
    );
    hopperMound.scale.set(1, 0.24, 1);

    hopperGroup.add(glassCyl, glassBase, rimRing, spigotGroup, hopperFill, hopperMound);
    scene.add(hopperGroup);

    // =========================================================================
    // STAGE 04: Fluted Terracotta V60 Dripper + Cork Collar + Carafe + Kettle
    // =========================================================================
    const pourOverGroup = new THREE.Group();

    const radialSegs = 128;
    const heightSegs = 40;
    const dripperGeo = new THREE.CylinderGeometry(0.88, 0.22, 1.08, radialSegs, heightSegs, true);
    const dPos = dripperGeo.attributes.position;
    for (let i = 0; i < dPos.count; i += 1) {
      const vx = dPos.getX(i);
      const vy = dPos.getY(i);
      const vz = dPos.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > 0.01) {
        const theta = Math.atan2(vz, vx);
        const hNorm = (vy + 0.54) / 1.08;
        const fluteDepth = 0.028 * (0.35 + hNorm * 0.65);
        const flute = Math.cos(theta * 24) * fluteDepth;
        const scale = (r + flute) / r;
        dPos.setX(i, vx * scale);
        dPos.setZ(i, vz * scale);
      }
    }
    dripperGeo.computeVertexNormals();
    const dripperMesh = new THREE.Mesh(dripperGeo, terracottaMat);
    dripperMesh.position.y = 0.86;
    dripperMesh.castShadow = true;

    const dripperRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.028, 12, 64),
      terracottaMat
    );
    dripperRim.rotation.x = Math.PI / 2;
    dripperRim.position.y = 1.4;

    const bloomBed = new THREE.Mesh(new THREE.CircleGeometry(0.68, 36), groundsMat);
    bloomBed.rotation.x = -Math.PI / 2;
    bloomBed.position.y = 1.12;

    const collarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.44, 0.24, 48), corkMat);
    collarMesh.position.y = 0.32;
    collarMesh.castShadow = true;

    const serverCarafe = buildCarafeGroup(glassMat, amberCoffeeMat, true);
    serverCarafe.position.y = 0.04;

    const kettleGroup = new THREE.Group();
    const gooseneckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.85, 1.52, 0.05),
      new THREE.Vector3(1.85, 1.48, 0.05),
      new THREE.Vector3(1.18, 1.88, 0.04),
      new THREE.Vector3(0.58, 1.94, 0.02),
      new THREE.Vector3(0.24, 1.76, 0),
    ]);
    const gooseneckMesh = new THREE.Mesh(
      new THREE.TubeGeometry(gooseneckCurve, 40, 0.048, 16, false),
      kettleMat
    );
    kettleGroup.add(gooseneckMesh);

    const waterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, 1.75, 0),
      new THREE.Vector3(0.12, 1.5, 0),
      new THREE.Vector3(0.02, 1.12, 0),
    ]);
    const waterStream = new THREE.Mesh(
      new THREE.TubeGeometry(waterCurve, 32, 0.022, 16, false),
      waterStreamMat
    );

    // 3D Realistic Falling Coffee Teardrops (V60 cone -> carafe), Ripples & Splashes
    const teardropGeo = buildTeardropGeometry();
    const v60Drops = Array.from({ length: 6 }, (_, i) => {
      const drop = new THREE.Mesh(teardropGeo, amberCoffeeMat);
      drop.userData = { phase: i / 6, jitterX: (hash2(i * 9.1) - 0.5) * 0.035 };
      pourOverGroup.add(drop);
      return drop;
    });

    const kettleWaterDrops = Array.from({ length: 5 }, (_, i) => {
      const drop = new THREE.Mesh(teardropGeo, waterStreamMat);
      drop.scale.setScalar(0.68);
      drop.userData = { phase: i / 5 };
      pourOverGroup.add(drop);
      return drop;
    });

    const carafeRipples = Array.from({ length: 3 }, (_, i) => {
      const mat = new THREE.MeshBasicMaterial({
        color: '#D88854',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.068, 48), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.userData = { phase: i / 3 };
      pourOverGroup.add(ring);
      return ring;
    });

    const carafeSplashes = Array.from({ length: 8 }, (_, i) => {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), amberCoffeeMat);
      bead.userData = {
        phase: (i % 4) / 4,
        angle: (i / 8) * Math.PI * 2,
        spread: 0.08 + hash2(i * 4.7) * 0.11,
      };
      pourOverGroup.add(bead);
      return bead;
    });

    pourOverGroup.add(
      dripperMesh,
      dripperRim,
      bloomBed,
      collarMesh,
      serverCarafe,
      kettleGroup,
      waterStream
    );
    scene.add(pourOverGroup);

    // =========================================================================
    // TRANSITION POUR: Tilted Carafe Pouring Into Stoneware Cup (Stage 05)
    // =========================================================================
    const tiltedPourGroup = new THREE.Group();
    const tiltedCarafe = buildCarafeGroup(glassMat, amberCoffeeMat, true);
    tiltedCarafe.position.set(-1.32, 1.08, 0.1);
    tiltedCarafe.rotation.z = -0.88;

    const coffeeArcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.96, 1.02, 0.1),
      new THREE.Vector3(-0.56, 0.88, 0.08),
      new THREE.Vector3(-0.18, 0.5, 0.04),
      new THREE.Vector3(0.01, -0.14, 0),
    ]);
    const coffeeArcStream = new THREE.Mesh(
      new THREE.TubeGeometry(coffeeArcCurve, 48, 0.036, 20, false),
      amberCoffeeMat
    );
    const arcDropBeads = Array.from({ length: 6 }, (_, i) => {
      const bead = new THREE.Mesh(teardropGeo, amberCoffeeMat);
      bead.scale.setScalar(0.9);
      bead.userData = { phase: i / 6 };
      tiltedPourGroup.add(bead);
      return bead;
    });
    tiltedPourGroup.add(tiltedCarafe, coffeeArcStream);
    scene.add(tiltedPourGroup);

    // =========================================================================
    // STAGE 06: Handleless Speckled Stoneware Cup + Rosetta Latte Art (Frame 00:08)
    // =========================================================================
    const latteGroup = new THREE.Group();

    const mugPoints = [
      new THREE.Vector2(0.01, -0.84),
      new THREE.Vector2(0.7, -0.84),
      new THREE.Vector2(0.74, -0.7),
      new THREE.Vector2(0.94, -0.12),
      new THREE.Vector2(0.99, 0.66),
      new THREE.Vector2(0.95, 0.72),
      new THREE.Vector2(0.89, 0.68),
      new THREE.Vector2(0.87, 0.52),
    ];
    const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugPoints, 96), mugMat);
    mugBody.castShadow = true;
    mugBody.receiveShadow = true;

    const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.038, 24, 96), mugMat);
    mugRim.rotation.x = Math.PI / 2;
    mugRim.position.y = 0.7;

    const latteDisc = new THREE.Mesh(new THREE.CircleGeometry(0.9, 96), rosettaMat);
    latteDisc.rotation.x = -Math.PI / 2;
    latteDisc.rotation.z = -0.18;
    latteDisc.position.y = 0.62;

    const scatteredSpec = [
      { pos: [-1.14, -0.79, 0.44], rot: [1.3, 0.2, 0.6], s: 0.25 },
      { pos: [-0.84, -0.81, 0.78], rot: [1.45, -0.35, -0.5], s: 0.23 },
      { pos: [1.02, -0.8, 0.54], rot: [1.25, 0.4, 0.85], s: 0.24 },
      { pos: [1.24, -0.8, 0.22], rot: [1.38, -0.2, -0.7], s: 0.22 },
      { pos: [-1.34, -0.8, -0.06], rot: [1.4, 0.5, 0.2], s: 0.22 },
    ];
    const scatteredBeans = new THREE.Group();
    scatteredSpec.forEach((b) => {
      const mesh = buildCoffeeBeanMesh(beanMat, b.s);
      mesh.position.set(...b.pos);
      mesh.rotation.set(...b.rot);
      scatteredBeans.add(mesh);
    });

    latteGroup.add(mugBody, mugRim, latteDisc, scatteredBeans);

    // Soft rising aromatic steam particles (Stage 04 bloom & Stage 06 hot latte)
    const steamCount = 48;
    const steamPos = new Float32Array(steamCount * 3);
    const steamSeeds = Array.from({ length: steamCount }, (_, i) => ({
      x: (hash2(i * 3.1) - 0.5) * 0.85,
      z: (hash2(i * 6.7) - 0.5) * 0.65,
      phase: i / steamCount,
      speed: 0.16 + hash2(i * 2.3) * 0.14,
      sway: hash2(i * 5.9) * Math.PI * 2,
    }));
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    const steamMat = new THREE.PointsMaterial({
      size: 0.42,
      map: createParticleSprite(),
      color: '#FFFDF8',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const steamPoints = new THREE.Points(steamGeo, steamMat);
    scene.add(steamPoints);

    scene.add(latteGroup);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      apply8KResolution();
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const targetP = progressRef.current || 0;
      currentP += (targetP - currentP) * 0.22;
      const p = currentP;

      const isNarrow = container.clientWidth < 768;
      const baseScale = isNarrow ? 0.68 : 1.12;

      // 1. Two Whole Beans (Stage 01: p 0.00 -> 0.24)
      const grindT = smoothstep(rangeProgress(p, 0.05, 0.25));
      const beansFade = 1 - smoothstep(rangeProgress(p, 0.14, 0.24));
      beansGroup.visible = beansFade > 0.01;
      if (beansGroup.visible) {
        const s = baseScale * (1 - grindT * 0.45);
        beansGroup.scale.setScalar(s);
        beansGroup.position.x = 0;
        beansGroup.position.y = (isNarrow ? 0.16 : 0.24) + grindT * 0.55 + Math.sin(elapsed * 1.2) * 0.03;
        beanLeft.rotation.y = 0.34 + Math.sin(elapsed * 0.6) * 0.06 + grindT * 0.7;
        beanLeft.position.x = -0.54 * (1 - grindT * 0.38);
        beanRight.rotation.y = -0.38 - Math.sin(elapsed * 0.6) * 0.06 - grindT * 0.7;
        beanRight.position.x = 0.54 * (1 - grindT * 0.38);
        beanMat.opacity = beansFade;
      }

      // 2. Cascading Grounds Stream & Tall Plume (p 0.00 -> 0.44)
      const streamOut = 1 - smoothstep(rangeProgress(p, 0.34, 0.44));
      groundsStream.visible = streamOut > 0.01;
      if (groundsStream.visible) {
        particleMat.opacity = streamOut * 0.95;
        const chamberX = isNarrow ? 0 : -0.32 * smoothstep(rangeProgress(p, 0.14, 0.32));
        const chamberY = (isNarrow ? -1.1 : -1.28) + smoothstep(rangeProgress(p, 0.04, 0.28)) * 1.1;
        const attr = particleGeo.attributes.position;

        for (let i = 0; i < particleCount; i += 1) {
          const sx = particleSeeds[i * 4 + 0];
          const phase = particleSeeds[i * 4 + 1];
          const angle = particleSeeds[i * 4 + 2];
          const rad = particleSeeds[i * 4 + 3];

          const flow = (phase + elapsed * 0.36 + p * 2.4) % 1;
          const yTop = 0.98 + grindT * 1.35; // tall tapering plume matching Frame 00:02
          const yBottom = chamberY - 0.65 + grindT * 0.72;
          const y = THREE.MathUtils.lerp(yTop, yBottom, flow);
          const spread = THREE.MathUtils.lerp(0.08, rad * 0.85, Math.pow(flow, 1.45));

          attr.setXYZ(
            i,
            chamberX + (sx * (1 - flow * 0.72) + Math.cos(angle) * spread) * baseScale,
            y * baseScale,
            Math.sin(angle) * spread * baseScale
          );
        }
        attr.needsUpdate = true;
      }

      // 3. Glass Extraction Chamber + Left Brass Spigot (p 0.00 -> 0.50)
      const chamberExit = smoothstep(rangeProgress(p, 0.4, 0.51));
      hopperGroup.visible = chamberExit < 0.99;
      if (hopperGroup.visible) {
        const riseT = smoothstep(rangeProgress(p, 0.0, 0.28));
        hopperGroup.scale.setScalar(baseScale * (0.9 + riseT * 0.08));
        hopperGroup.position.x = isNarrow ? 0 : -0.32 * riseT;
        hopperGroup.position.y = (isNarrow ? -0.95 : -1.04) + riseT * 0.86 + chamberExit * 4.2;
        hopperGroup.rotation.y = 0.14 + Math.sin(elapsed * 0.4) * 0.05 + chamberExit * 0.35;

        const fillLevel = 0.18 + smoothstep(rangeProgress(p, 0.04, 0.36)) * 0.6;
        hopperFill.scale.y = fillLevel;
        hopperFill.position.y = -0.96 + fillLevel * 0.66;
        hopperMound.position.y = -0.96 + fillLevel * 1.32;
      }

      // 4. Fluted Terracotta V60 + Cork Collar + Gooseneck Kettle (Stage 04: p 0.42 -> 0.68)
      const pourEnter = smoothstep(rangeProgress(p, 0.42, 0.5));
      const pourExit = smoothstep(rangeProgress(p, 0.58, 0.68));
      pourOverGroup.visible = pourEnter > 0.01 && pourExit < 0.99;
      if (pourOverGroup.visible) {
        pourOverGroup.scale.setScalar(baseScale * 0.94);
        pourOverGroup.position.x = isNarrow ? 0 : 0.08;
        pourOverGroup.position.y = -3.4 + pourEnter * 3.35 + pourExit * 4.2;
        pourOverGroup.rotation.y = -0.14 + Math.sin(elapsed * 0.45) * 0.05;

        const brewFill = 0.25 + smoothstep(rangeProgress(p, 0.46, 0.6)) * 0.75;
        if (serverCarafe.userData.liquid) {
          serverCarafe.userData.liquid.scale.y = brewFill;
          serverCarafe.userData.liquid.position.y = -1.22 * (1 - brewFill);
        }
        kettleGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.015;
        waterStream.visible = pourExit < 0.55;

        // Animate gravity-accelerated V60 coffee teardrops falling into carafe
        const surfaceY = 0.04 - 1.22 * (1 - brewFill) + brewFill * -0.58;
        const tipY = 0.34;
        const dropSpan = Math.max(0.28, tipY - surfaceY);
        for (const drop of v60Drops) {
          const t = (drop.userData.phase + elapsed * 1.05) % 1;
          // Brief surface tension cling (0..0.16), then quadratic gravity acceleration
          const fallT = t < 0.16 ? 0 : Math.pow((t - 0.16) / 0.84, 1.85);
          drop.position.set(drop.userData.jitterX, tipY - fallT * dropSpan, 0);
          const stretch = t < 0.16 ? 0.7 + (t / 0.16) * 0.45 : 1.15 + fallT * 1.4;
          drop.scale.set(1.0 - fallT * 0.22, stretch, 1.0 - fallT * 0.22);
          drop.visible = pourExit < 0.65;
        }

        // Animate gooseneck water droplets along pour curve
        for (const wd of kettleWaterDrops) {
          const t = (wd.userData.phase + elapsed * 1.45) % 1;
          const pt = waterCurve.getPointAt(t);
          wd.position.copy(pt);
          wd.rotation.z = 0.35;
          wd.visible = pourExit < 0.55;
        }

        // Animate concentric ripples & crown splash beads on carafe coffee surface
        for (const ring of carafeRipples) {
          const t = (ring.userData.phase + elapsed * 1.05) % 1;
          const s = 0.6 + t * 5.2;
          ring.position.set(0, surfaceY + 0.012, 0);
          ring.scale.setScalar(s);
          ring.material.opacity = (1 - t) * 0.55 * (1 - pourExit);
        }

        for (const bead of carafeSplashes) {
          const t = (bead.userData.phase + elapsed * 1.8) % 1;
          const arcY = 4 * t * (1 - t) * 0.16;
          const rDist = t * bead.userData.spread;
          bead.position.set(
            Math.cos(bead.userData.angle) * rDist,
            surfaceY + 0.015 + arcY,
            Math.sin(bead.userData.angle) * rDist
          );
          bead.scale.setScalar((1 - t * 0.55) * (1 - pourExit));
        }
      }

      // 5. Tilted Carafe Pouring Into Stoneware Cup (Stage 05: p 0.60 -> 0.82)
      const arcIn = smoothstep(rangeProgress(p, 0.6, 0.68));
      const arcOut = 1 - smoothstep(rangeProgress(p, 0.75, 0.83));
      const arcVis = arcIn * arcOut;
      tiltedPourGroup.visible = arcVis > 0.01;
      if (tiltedPourGroup.visible) {
        tiltedPourGroup.scale.setScalar(baseScale * (0.9 + arcVis * 0.1));
        tiltedPourGroup.position.x = isNarrow ? 0 : -0.14 + (1 - arcIn) * -0.75;
        tiltedPourGroup.position.y = 0.12 + (1 - arcVis) * 1.05;
        coffeeArcStream.scale.setScalar(0.5 + arcVis * 0.5);

        for (const bead of arcDropBeads) {
          const t = (bead.userData.phase + elapsed * 1.35) % 1;
          const pt = coffeeArcCurve.getPointAt(t);
          const tan = coffeeArcCurve.getTangentAt(t);
          bead.position.copy(pt);
          bead.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), tan.normalize());
          bead.scale.set(0.85, 1.3 + t * 0.6, 0.85);
        }
      }

      // 6. Handleless Speckled Stoneware Cup + Rosetta Latte Art + Scattered Beans (p 0.64 -> 1.00)
      const latteEnter = smoothstep(rangeProgress(p, 0.64, 0.79));
      latteGroup.visible = latteEnter > 0.01;
      if (latteGroup.visible) {
        const settleT = smoothstep(rangeProgress(p, 0.76, 0.88));
        latteGroup.scale.setScalar(baseScale * (0.94 + settleT * 0.1));
        latteGroup.position.x = isNarrow ? 0 : 0.02;
        latteGroup.position.y = -2.9 + latteEnter * 2.66;

        latteGroup.rotation.x = 0.24 + settleT * 0.26;
        latteGroup.rotation.y = -0.12 + Math.sin(elapsed * 0.45) * 0.04;

        const artReveal = 0.55 + settleT * 0.45;
        latteDisc.scale.setScalar(artReveal);
        scatteredBeans.scale.setScalar(settleT);
        scatteredBeans.visible = settleT > 0.05;

        if (p > 0.64) {
          beanMat.opacity = settleT;
        }
      }

      // Soft rising aromatic steam during Pour-Over (04) & Hot Rosetta Latte (06)
      const steamAlpha = pourOverGroup.visible
        ? 0.13 * (1 - pourExit)
        : latteGroup.visible
          ? 0.14 * smoothstep(rangeProgress(p, 0.78, 0.9))
          : 0;
      steamPoints.visible = steamAlpha > 0.01;
      if (steamPoints.visible) {
        steamMat.opacity = steamAlpha;
        const originX = pourOverGroup.visible ? pourOverGroup.position.x : latteGroup.position.x;
        const originY = pourOverGroup.visible ? 1.05 * baseScale : 0.48 * baseScale;
        const sAttr = steamGeo.attributes.position;
        for (let i = 0; i < steamCount; i += 1) {
          const sd = steamSeeds[i];
          const t = (sd.phase + elapsed * sd.speed) % 1;
          sAttr.setXYZ(
            i,
            originX + (sd.x * (0.6 + t * 0.8) + Math.sin(elapsed * 1.4 + sd.sway) * 0.14) * baseScale,
            originY + t * 1.35 * baseScale,
            sd.z * (0.6 + t * 0.8) * baseScale
          );
        }
        sAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      envRT.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [progressRef]);

  if (fallbackMode) {
    return <Fallback2DCanvas progressRef={progressRef} />;
  }

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
}

function Fallback2DCanvas({ progressRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      const p = progressRef.current || 0;
      const w = (canvas.width = canvas.offsetWidth);
      const h = (canvas.height = canvas.offsetHeight);
      ctx.fillStyle = '#F3F3F1';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.52;

      if (p < 0.45) {
        const t = smoothstep(rangeProgress(p, 0.06, 0.28));
        ctx.fillStyle = '#3A2012';
        ctx.beginPath();
        ctx.ellipse(cx - 52 * (1 - t * 0.4), cy - 95 - t * 20, 34, 52, -0.3, 0, Math.PI * 2);
        ctx.ellipse(cx + 52 * (1 - t * 0.4), cy - 95 - t * 20, 34, 52, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(20,20,20,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 75, cy - 10, 150, 175);
        ctx.fillStyle = '#C79F52';
        ctx.fillRect(cx - 108, cy + 100, 33, 14);
      } else if (p < 0.72) {
        ctx.fillStyle = '#9D5336';
        ctx.beginPath();
        ctx.moveTo(cx - 65, cy - 110);
        ctx.lineTo(cx + 65, cy - 110);
        ctx.lineTo(cx + 22, cy - 20);
        ctx.lineTo(cx - 22, cy - 20);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#C9A276';
        ctx.fillRect(cx - 32, cy - 24, 64, 16);
        ctx.strokeStyle = 'rgba(20,20,20,0.22)';
        ctx.strokeRect(cx - 68, cy - 8, 136, 145);
      } else {
        ctx.fillStyle = '#EFECE4';
        ctx.strokeStyle = 'rgba(20,20,20,0.14)';
        ctx.fillRect(cx - 80, cy - 35, 160, 135);
        ctx.strokeRect(cx - 80, cy - 35, 160, 135);
        ctx.fillStyle = '#8A542A';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 35, 80, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [progressRef]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
