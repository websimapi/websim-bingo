import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useRef, useEffect } from "react";
import * as THREE from "three";
function mulberry32(a) {
  return function() {
    var t = a += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function BingoCage({
  width = 560,
  height = 420,
  tappable = true,
  autoSpin = false,
  onSpinStart,
  onBallDraw,
  controlledSpin = null,
  drawnNumbers = [],
  // Used for external sync in interactive mode
  // Replay / Deterministic Props
  currentFrame = null,
  replaySpinWindows = [],
  replayDraws = [],
  fps = 30,
  seed = 1337
}) {
  const mountRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    cageGroup: null,
    wireGroup: null,
    balls: [],
    // { mesh, pos: Vector3, vel: Vector3, ... }
    spinning: false,
    rotationSpeed: 0,
    acc: 0,
    R: 0,
    simFrame: -1,
    initialStates: [],
    isSleeping: false
  });
  const controlledSpinRef = useRef(controlledSpin);
  const BALL_RADIUS = 24;
  const BALL_COUNT = 75;
  const R = 160;
  const FIXED_DT = 1 / 60;
  const GRAVITY = new THREE.Vector3(0, -3500, 0);
  const DAMPING = 0.99;
  const SLEEP_DAMPING = 0.9;
  const RESTITUTION = 0.7;
  const CAGE_RESTITUTION = 0.4;
  const _v1 = new THREE.Vector3();
  const _v2 = new THREE.Vector3();
  const _n = new THREE.Vector3();
  const _vRel = new THREE.Vector3();
  useEffect(() => {
    controlledSpinRef.current = controlledSpin;
  }, [controlledSpin]);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 3e3);
    const cageY = 80;
    camera.position.set(0, cageY, 620);
    camera.lookAt(0, cageY, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    const dir = new THREE.DirectionalLight(16777215, 1.2);
    dir.position.set(100, 300, 200);
    scene.add(dir);
    scene.add(new THREE.AmbientLight(16777215, 0.7));
    const cageGroup = new THREE.Group();
    cageGroup.position.y = cageY;
    scene.add(cageGroup);
    const wireGroup = new THREE.Group();
    cageGroup.add(wireGroup);
    const metalMat = new THREE.MeshStandardMaterial({
      color: 13421772,
      metalness: 0.8,
      roughness: 0.2,
      side: THREE.DoubleSide
    });
    const numHoops = 24;
    const hoopGeo = new THREE.TorusGeometry(R, 1.5, 4, 32);
    for (let i = 0; i < numHoops; i++) {
      const hoop = new THREE.Mesh(hoopGeo, metalMat);
      hoop.rotation.x = Math.PI * i / numHoops;
      wireGroup.add(hoop);
    }
    const numParallels = 14;
    for (let i = 1; i < numParallels; i++) {
      const theta = -Math.PI / 2 + Math.PI * i / numParallels;
      const rRing = R * Math.cos(theta);
      const xRing = R * Math.sin(theta);
      if (rRing > 1) {
        const ringGeo = new THREE.TorusGeometry(rRing, 1.5, 4, 32);
        const ring = new THREE.Mesh(ringGeo, metalMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.x = xRing;
        wireGroup.add(ring);
      }
    }
    const hubGeo = new THREE.CylinderGeometry(8, 8, 10, 12);
    const hubLeft = new THREE.Mesh(hubGeo, metalMat);
    hubLeft.rotation.z = Math.PI / 2;
    hubLeft.position.x = -R - 5;
    wireGroup.add(hubLeft);
    const hubRight = new THREE.Mesh(hubGeo, metalMat);
    hubRight.rotation.z = Math.PI / 2;
    hubRight.position.x = R + 5;
    wireGroup.add(hubRight);
    const hatchGeo = new THREE.BoxGeometry(70, 4, 40);
    const hatchMat = new THREE.MeshStandardMaterial({ color: 13421772, metalness: 0.8, roughness: 0.3 });
    const hatchMesh = new THREE.Mesh(hatchGeo, hatchMat);
    hatchMesh.position.set(0, -R - 6, 0);
    cageGroup.add(hatchMesh);
    const balls = [];
    const initialStates = [];
    const prng = mulberry32(seed);
    const ballGeom = new THREE.SphereGeometry(BALL_RADIUS, 16, 12);
    const ballBaseMat = new THREE.MeshStandardMaterial({ color: 16777215, metalness: 0, roughness: 0.4 });
    const groupColors = [16756141, 11392767, 16774573, 12124077, 14724607];
    const radiusLimit = R - (BALL_RADIUS + 8);
    for (let i = 0; i < BALL_COUNT; i++) {
      const number = i + 1;
      const group = Math.floor((number - 1) / 15);
      const mat = ballBaseMat.clone();
      mat.color.setHex(groupColors[group % 5]);
      const m = new THREE.Mesh(ballGeom, mat);
      const phi = Math.acos(-1 + 2 * i / BALL_COUNT);
      const theta = Math.sqrt(BALL_COUNT * Math.PI) * phi;
      const rDist = radiusLimit * 0.85;
      const localPos = new THREE.Vector3(
        rDist * Math.sin(phi) * Math.cos(theta),
        rDist * Math.sin(phi) * Math.sin(theta),
        rDist * Math.cos(phi)
      );
      localPos.x += (prng() - 0.5) * 12;
      localPos.y += (prng() - 0.5) * 12;
      localPos.z += (prng() - 0.5) * 12;
      const worldPos = localPos.clone().add(new THREE.Vector3(0, cageY, 0));
      m.position.copy(worldPos);
      const label = number.toString();
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(32, 32, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#" + new THREE.Color(groupColors[group % 5]).getHexString();
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.font = "bold 32px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 32, 34);
      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(BALL_RADIUS * 1.8, BALL_RADIUS * 1.8), labelMat);
      labelPlane.position.set(0, 0, BALL_RADIUS + 0.1);
      m.add(labelPlane);
      scene.add(m);
      const vel = new THREE.Vector3(
        (prng() - 0.5) * 5,
        (prng() - 0.5) * 5,
        (prng() - 0.5) * 5
      );
      balls.push({
        mesh: m,
        pos: worldPos.clone(),
        vel: vel.clone(),
        mass: 1,
        radius: BALL_RADIUS,
        labelPlane,
        number,
        drawn: false
      });
      initialStates.push({
        pos: localPos.clone(),
        vel: vel.clone()
      });
    }
    stateRef.current = {
      scene,
      camera,
      renderer,
      cageGroup,
      wireGroup,
      balls,
      spinning: autoSpin,
      rotationSpeed: 0,
      R,
      acc: 0,
      simFrame: -1,
      initialStates,
      lastTime: 0,
      isSleeping: false
    };
    const stepPhysics = (dt, forceUpdate = false) => {
      const s = stateRef.current;
      const cagePos = s.cageGroup.position;
      const R_inner = s.R - (BALL_RADIUS + 1.5);
      const R_hard = s.R - BALL_RADIUS;
      const rSum = BALL_RADIUS * 2;
      const rSumSq = rSum * rSum;
      s.wireGroup.rotation.x += s.rotationSpeed * dt;
      const isSpinning = s.rotationSpeed > 0.1;
      let maxVelSq = 0;
      const activeBalls = [];
      const currentDamping = isSpinning ? DAMPING : SLEEP_DAMPING;
      for (let i = 0; i < s.balls.length; i++) {
        const b = s.balls[i];
        if (b.drawn) continue;
        b.vel.x += GRAVITY.x * dt;
        b.vel.y += GRAVITY.y * dt;
        b.vel.z += GRAVITY.z * dt;
        b.vel.multiplyScalar(currentDamping);
        b.pos.x += b.vel.x * dt;
        b.pos.y += b.vel.y * dt;
        b.pos.z += b.vel.z * dt;
        const vSq = b.vel.lengthSq();
        if (vSq > maxVelSq) maxVelSq = vSq;
        activeBalls.push(b);
      }
      if (!isSpinning && maxVelSq < 4 && !forceUpdate) {
        s.isSleeping = true;
        activeBalls.forEach((b) => {
          if (b.vel.lengthSq() < 10) b.vel.set(0, 0, 0);
        });
        return;
      }
      s.isSleeping = false;
      const angVelX = s.rotationSpeed;
      for (let b of activeBalls) {
        _v1.subVectors(b.pos, cagePos);
        const distSq = _v1.lengthSq();
        if (distSq > R_inner * R_inner) {
          const dist = Math.sqrt(distSq);
          _n.copy(_v1).multiplyScalar(1 / dist);
          const pen = dist - R_inner;
          b.pos.addScaledVector(_n, -pen);
          const vDotN = b.vel.dot(_n);
          if (vDotN > 0) {
            const vWallY = -angVelX * _v1.z;
            const vWallZ = angVelX * _v1.y;
            const vRelX = b.vel.x;
            const vRelY = b.vel.y - vWallY;
            const vRelZ = b.vel.z - vWallZ;
            const vRelDotN = vRelX * _n.x + vRelY * _n.y + vRelZ * _n.z;
            const j = -(1 + CAGE_RESTITUTION) * vRelDotN;
            b.vel.addScaledVector(_n, j);
            if (isSpinning) {
              b.vel.y += vWallY * 0.15;
              b.vel.z += vWallZ * 0.15;
            }
          }
        }
      }
      const iterations = 2;
      for (let iter = 0; iter < iterations; iter++) {
        for (let i = 0; i < activeBalls.length; i++) {
          const A = activeBalls[i];
          for (let j = i + 1; j < activeBalls.length; j++) {
            const B = activeBalls[j];
            _v1.subVectors(A.pos, B.pos);
            const distSq = _v1.lengthSq();
            if (distSq < rSumSq && distSq > 1e-4) {
              const dist = Math.sqrt(distSq);
              _n.copy(_v1).multiplyScalar(1 / dist);
              const pen = (rSum - dist) * 0.5;
              A.pos.addScaledVector(_n, pen);
              B.pos.addScaledVector(_n, -pen);
              if (iter === 0) {
                _vRel.subVectors(A.vel, B.vel);
                const vn = _vRel.dot(_n);
                if (vn < 0) {
                  const impulse = -(1 + RESTITUTION) * vn * 0.5;
                  A.vel.addScaledVector(_n, impulse);
                  B.vel.addScaledVector(_n, -impulse);
                }
              }
            }
          }
        }
      }
      for (let b of activeBalls) {
        _v1.subVectors(b.pos, cagePos);
        if (_v1.lengthSq() > R_hard * R_hard) {
          const dist = _v1.length();
          const correction = R_hard / dist;
          _v1.multiplyScalar(correction);
          b.pos.copy(cagePos).add(_v1);
          const norm = _v1.normalize();
          if (b.vel.dot(norm) > 0) b.vel.addScaledVector(norm, -b.vel.dot(norm));
        }
      }
    };
    const syncMeshes = () => {
      const s = stateRef.current;
      for (let b of s.balls) {
        if (b.drawn) continue;
        b.mesh.position.copy(b.pos);
        b.labelPlane.lookAt(s.camera.position);
      }
    };
    const animate = (time) => {
      const s = stateRef.current;
      if (!s || !s.renderer) return;
      const now = time / 1e3;
      let dt = Math.min(0.05, now - (s.lastTime || now));
      s.lastTime = now;
      s.acc += dt;
      if (controlledSpinRef.current !== null) s.spinning = !!controlledSpinRef.current;
      if (s.spinning) {
        s.rotationSpeed = Math.min(8, s.rotationSpeed + dt * 5);
      } else {
        s.rotationSpeed = Math.max(0, s.rotationSpeed - dt * 2.5);
      }
      while (s.acc >= FIXED_DT) {
        stepPhysics(FIXED_DT);
        s.acc -= FIXED_DT;
      }
      if (currentFrame === null && drawnNumbers.length > 0) {
        drawnNumbers.forEach((dn) => {
          const b = s.balls.find((ball) => ball.number === dn);
          if (b && !b.drawn) {
            b.drawn = true;
            b.mesh.position.set(0, -1e3, 0);
            b.pos.set(0, -1e3, 0);
          }
        });
      }
      syncMeshes();
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(animate);
    };
    if (currentFrame === null) {
      rafRef.current = requestAnimationFrame(animate);
    }
    stateRef.current.stepPhysics = stepPhysics;
    stateRef.current.syncMeshes = syncMeshes;
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (stateRef.current && stateRef.current.renderer) {
        stateRef.current.renderer.dispose();
        mount.removeChild(stateRef.current.renderer.domElement);
        stateRef.current.renderer = null;
      }
    };
  }, [width, height]);
  useEffect(() => {
    const s = stateRef.current;
    if (!s || currentFrame === null) return;
    const targetFrame = Math.round(currentFrame);
    if (targetFrame < s.simFrame) s.simFrame = -1;
    const dt = 1 / 60;
    const stepsPerFrame = 60 / fps;
    if (s.simFrame === -1) {
      s.rotationSpeed = 0;
      s.wireGroup.rotation.x = 0;
      const cageY = s.cageGroup.position.y;
      s.balls.forEach((b, i) => {
        const init = s.initialStates[i];
        b.pos.copy(init.pos).add(new THREE.Vector3(0, cageY, 0));
        b.vel.copy(init.vel);
        b.drawn = false;
      });
      s.simFrame = 0;
    }
    while (s.simFrame < targetFrame) {
      const currentSimF = s.simFrame;
      const isSpinning = replaySpinWindows.some((w) => currentSimF >= w.startFrame && currentSimF <= w.endFrame);
      const justDrawn = replayDraws.filter((d) => d.frame === currentSimF).map((d) => d.number);
      justDrawn.forEach((n) => {
        const b = s.balls.find((ball) => ball.number === n);
        if (b) {
          b.drawn = true;
          b.pos.set(0, -1e3, 0);
        }
      });
      if (isSpinning) {
        s.rotationSpeed = Math.min(8, s.rotationSpeed + 1 / fps * 5);
      } else {
        s.rotationSpeed = Math.max(0, s.rotationSpeed - 1 / fps * 2.5);
      }
      for (let k = 0; k < stepsPerFrame; k++) {
        s.stepPhysics(dt, false);
      }
      s.simFrame++;
    }
    s.syncMeshes();
    s.renderer.render(s.scene, s.camera);
  }, [currentFrame, replaySpinWindows, replayDraws, fps]);
  const handleTap = () => {
    const s = stateRef.current;
    if (!s || currentFrame !== null) return;
    if (typeof onSpinStart === "function") onSpinStart();
    s.spinning = true;
    s.rotationSpeed = Math.max(4, s.rotationSpeed + 4);
    s.balls.forEach((b) => {
      b.vel.y += Math.random() * 50;
      b.vel.x += (Math.random() - 0.5) * 50;
      b.vel.z += (Math.random() - 0.5) * 50;
    });
    if (!autoSpin) {
      setTimeout(() => {
        if (stateRef.current) stateRef.current.spinning = false;
      }, 1500 + Math.random() * 1e3);
      const checkInterval = setInterval(() => {
        const s2 = stateRef.current;
        if (!s2) {
          clearInterval(checkInterval);
          return;
        }
        if (s2.rotationSpeed <= 0.1) {
          clearInterval(checkInterval);
          const available = s2.balls.filter((b) => !b.drawn);
          if (available.length) {
            const chosen = available[Math.floor(Math.random() * available.length)];
            chosen.drawn = true;
            chosen.pos.set(s2.cageGroup.position.x, s2.cageGroup.position.y - s2.R - 14, s2.cageGroup.position.z + 40);
            chosen.vel.set(0, 0, 0);
            if (onBallDraw) onBallDraw(chosen.number);
          }
        }
      }, 50);
    }
  };
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: mountRef,
      onClick: () => {
        if (tappable) handleTap();
      },
      style: {
        width,
        height,
        borderRadius: 12,
        overflow: "hidden",
        touchAction: "manipulation",
        cursor: tappable ? "pointer" : "default"
      }
    },
    void 0,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 504,
      columnNumber: 5
    },
    this
  );
}
export {
  BingoCage as default
};
