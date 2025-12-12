import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useRef, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
function mulberry32(a) {
  return function() {
    var t = a += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const BALL_RADIUS = 34;
const CAGE_RADIUS = 280;
const GRAVITY = new THREE.Vector3(0, -4500, 0);
const RESTITUTION = 0.6;
const CAGE_RESTITUTION = 0.3;
const DAMPING = 0.992;
const SLEEP_DAMPING = 0.95;
function runPhysicsStep(balls, cageObj, dt, forceActive = false) {
  const { rotationSpeed, cageY, rotationX } = cageObj;
  const nextRotationX = rotationX + rotationSpeed * dt;
  cageObj.rotationX = nextRotationX;
  const R_inner = CAGE_RADIUS - (BALL_RADIUS + 2);
  const R_hard = CAGE_RADIUS - BALL_RADIUS + 4;
  const cagePos = new THREE.Vector3(0, cageY, 0);
  const rSum = BALL_RADIUS * 2;
  const rSumSq = rSum * rSum;
  let maxVelSq = 0;
  const activeBalls = [];
  for (let b of balls) {
    if (b.drawn) continue;
    b.vel.x += GRAVITY.x * dt;
    b.vel.y += GRAVITY.y * dt;
    b.vel.z += GRAVITY.z * dt;
    b.vel.multiplyScalar(rotationSpeed > 0.1 ? DAMPING : SLEEP_DAMPING);
    b.pos.x += b.vel.x * dt;
    b.pos.y += b.vel.y * dt;
    b.pos.z += b.vel.z * dt;
    const dx = b.pos.x - cagePos.x;
    const dy = b.pos.y - cagePos.y;
    const dz = b.pos.z - cagePos.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    if (distSq > R_inner * R_inner) {
      const dist = Math.sqrt(distSq);
      const invDist = 1 / dist;
      const nx = dx * invDist;
      const ny = dy * invDist;
      const nz = dz * invDist;
      const pen = dist - R_inner;
      b.pos.x -= nx * pen;
      b.pos.y -= ny * pen;
      b.pos.z -= nz * pen;
      const vDotN = b.vel.x * nx + b.vel.y * ny + b.vel.z * nz;
      if (vDotN > 0) {
        const vWallY = -rotationSpeed * dz;
        const vWallZ = rotationSpeed * dy;
        const vRelX = b.vel.x;
        const vRelY = b.vel.y - vWallY;
        const vRelZ = b.vel.z - vWallZ;
        const vRelDotN = vRelX * nx + vRelY * ny + vRelZ * nz;
        const j = -(1 + CAGE_RESTITUTION) * vRelDotN;
        b.vel.x += nx * j;
        b.vel.y += ny * j;
        b.vel.z += nz * j;
        if (rotationSpeed > 0.1) {
          b.vel.y += vWallY * 0.3;
          b.vel.z += vWallZ * 0.3;
        }
      }
    }
    const dx2 = b.pos.x - cagePos.x;
    const dy2 = b.pos.y - cagePos.y;
    const dz2 = b.pos.z - cagePos.z;
    const distSq2 = dx2 * dx2 + dy2 * dy2 + dz2 * dz2;
    if (distSq2 > R_hard * R_hard) {
      const dist2 = Math.sqrt(distSq2);
      const factor = R_hard / dist2;
      b.pos.x = cagePos.x + dx2 * factor;
      b.pos.y = cagePos.y + dy2 * factor;
      b.pos.z = cagePos.z + dz2 * factor;
      const nx = dx2 / dist2;
      const ny = dy2 / dist2;
      const nz = dz2 / dist2;
      const vDot = b.vel.x * nx + b.vel.y * ny + b.vel.z * nz;
      if (vDot > 0) {
        b.vel.x -= nx * vDot;
        b.vel.y -= ny * vDot;
        b.vel.z -= nz * vDot;
      }
    }
    if (b.vel.lengthSq() > 0.1 || rotationSpeed > 0.1 || forceActive) {
      activeBalls.push(b);
    }
  }
  const iterations = 3;
  for (let k = 0; k < iterations; k++) {
    for (let i = 0; i < activeBalls.length; i++) {
      const A = activeBalls[i];
      for (let j = i + 1; j < activeBalls.length; j++) {
        const B = activeBalls[j];
        const dx = A.pos.x - B.pos.x;
        const dy = A.pos.y - B.pos.y;
        const dz = A.pos.z - B.pos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < rSumSq && distSq > 1e-4) {
          const dist = Math.sqrt(distSq);
          const invDist = 1 / dist;
          const nx = dx * invDist;
          const ny = dy * invDist;
          const nz = dz * invDist;
          const pen = (rSum - dist) * 0.5;
          A.pos.x += nx * pen;
          A.pos.y += ny * pen;
          A.pos.z += nz * pen;
          B.pos.x -= nx * pen;
          B.pos.y -= ny * pen;
          B.pos.z -= nz * pen;
          if (k === 0) {
            const dvx = A.vel.x - B.vel.x;
            const dvy = A.vel.y - B.vel.y;
            const dvz = A.vel.z - B.vel.z;
            const vn = dvx * nx + dvy * ny + dvz * nz;
            if (vn < 0) {
              const impulse = -(1 + RESTITUTION) * vn * 0.5;
              A.vel.x += nx * impulse;
              A.vel.y += ny * impulse;
              A.vel.z += nz * impulse;
              B.vel.x -= nx * impulse;
              B.vel.y -= ny * impulse;
              B.vel.z -= nz * impulse;
            }
          }
        }
      }
    }
  }
}
function bakeSimulationData(seed, durationFrames, fps, spinWindows, draws) {
  const prng = mulberry32(seed);
  const balls = [];
  const cageY = 0;
  const radiusLimit = CAGE_RADIUS - (BALL_RADIUS + 8);
  for (let i = 0; i < 75; i++) {
    const phi = Math.acos(-1 + 2 * i / 75);
    const theta = Math.sqrt(75 * Math.PI) * phi;
    const rDist = radiusLimit * 0.8;
    const x = rDist * Math.sin(phi) * Math.cos(theta) + (prng() - 0.5) * 20;
    const y = rDist * Math.sin(phi) * Math.sin(theta) + (prng() - 0.5) * 20;
    const z = rDist * Math.cos(phi) + (prng() - 0.5) * 20;
    balls.push({
      pos: new THREE.Vector3(x, cageY + y, z),
      vel: new THREE.Vector3((prng() - 0.5) * 10, (prng() - 0.5) * 10, (prng() - 0.5) * 10),
      number: i + 1,
      drawn: false
    });
  }
  const cageObj = { rotationSpeed: 0, cageY, rotationX: 0 };
  const framesData = [];
  const dt = 1 / 60;
  const steps = Math.ceil(60 / fps);
  for (let f = 0; f <= durationFrames; f++) {
    const isSpinning = spinWindows.some((w) => f >= w.startFrame && f <= w.endFrame);
    const drawnInFrame = draws.filter((d) => d.frame === f).map((d) => d.number);
    drawnInFrame.forEach((n) => {
      const b = balls.find((ball) => ball.number === n);
      if (b) {
        b.drawn = true;
        b.pos.set(0, -5e3, 0);
      }
    });
    const targetSpeed = isSpinning ? 8 : 0;
    for (let s = 0; s < steps; s++) {
      if (targetSpeed > cageObj.rotationSpeed) {
        cageObj.rotationSpeed = Math.min(targetSpeed, cageObj.rotationSpeed + dt * 5);
      } else {
        cageObj.rotationSpeed = Math.max(targetSpeed, cageObj.rotationSpeed - dt * 2.5);
      }
      runPhysicsStep(balls, cageObj, dt, isSpinning);
    }
    const snapshot = {
      rotationX: cageObj.rotationX,
      balls: balls.map((b) => ({ x: b.pos.x, y: b.pos.y, z: b.pos.z, drawn: b.drawn }))
    };
    framesData.push(snapshot);
  }
  return framesData;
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
  // Replay
  currentFrame = null,
  replaySpinWindows = [],
  replayDraws = [],
  seed = 1337,
  fps = 30
}) {
  const mountRef = useRef(null);
  const rafRef = useRef(null);
  const sceneRef = useRef(null);
  const simulationData = useMemo(() => {
    if (currentFrame === null) return null;
    let maxF = 150;
    if (replaySpinWindows.length) maxF = Math.max(maxF, ...replaySpinWindows.map((w) => w.endFrame + 30));
    if (replayDraws.length) maxF = Math.max(maxF, ...replayDraws.map((d) => d.frame + 30));
    maxF = Math.max(maxF, 900);
    return bakeSimulationData(seed, maxF, fps, replaySpinWindows, replayDraws);
  }, [currentFrame !== null, seed, JSON.stringify(replaySpinWindows), JSON.stringify(replayDraws)]);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    const cageY = 0;
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 4e3);
    camera.position.set(0, cageY, 1200);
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
    const R = CAGE_RADIUS;
    const numHoops = 24;
    const hoopGeo = new THREE.TorusGeometry(R, 2.5, 6, 48);
    for (let i = 0; i < numHoops; i++) {
      const hoop = new THREE.Mesh(hoopGeo, metalMat);
      hoop.rotation.x = Math.PI * i / numHoops;
      wireGroup.add(hoop);
    }
    const numParallels = 12;
    for (let i = 1; i < numParallels; i++) {
      const theta = -Math.PI / 2 + Math.PI * i / numParallels;
      const rRing = R * Math.cos(theta);
      const xRing = R * Math.sin(theta);
      if (rRing > 10) {
        const ringGeo = new THREE.TorusGeometry(rRing, 2.5, 6, 48);
        const ring = new THREE.Mesh(ringGeo, metalMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.x = xRing;
        wireGroup.add(ring);
      }
    }
    const hubGeo = new THREE.CylinderGeometry(15, 15, 20, 24);
    const hubLeft = new THREE.Mesh(hubGeo, metalMat);
    hubLeft.rotation.z = Math.PI / 2;
    hubLeft.position.x = -R - 10;
    wireGroup.add(hubLeft);
    const hubRight = new THREE.Mesh(hubGeo, metalMat);
    hubRight.rotation.z = Math.PI / 2;
    hubRight.position.x = R + 10;
    wireGroup.add(hubRight);
    const ballGeom = new THREE.SphereGeometry(BALL_RADIUS, 32, 24);
    const ballBaseMat = new THREE.MeshStandardMaterial({ color: 16777215, metalness: 0.1, roughness: 0.3 });
    const groupColors = [16756141, 11392767, 16774573, 12124077, 14724607];
    const ballMeshes = [];
    for (let i = 0; i < 75; i++) {
      const number = i + 1;
      const group = Math.floor((number - 1) / 15);
      const mat = ballBaseMat.clone();
      mat.color.setHex(groupColors[group % 5]);
      const m = new THREE.Mesh(ballGeom, mat);
      const label = number.toString();
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(64, 64, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#" + new THREE.Color(groupColors[group % 5]).getHexString();
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.font = "bold 64px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 64, 68);
      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(BALL_RADIUS * 1.8, BALL_RADIUS * 1.8), labelMat);
      labelPlane.position.set(0, 0, BALL_RADIUS + 0.1);
      m.add(labelPlane);
      scene.add(m);
      ballMeshes.push({ mesh: m, labelPlane, number });
    }
    sceneRef.current = {
      scene,
      camera,
      renderer,
      wireGroup,
      ballMeshes,
      physicsState: {
        balls: [],
        // populated for interactive
        cageObj: { rotationSpeed: 0, cageY: 0, rotationX: 0 }
      },
      lastTime: 0,
      acc: 0
    };
    if (currentFrame === null) {
      const prng = mulberry32(seed);
      const pBalls = [];
      const radiusLimit = CAGE_RADIUS - (BALL_RADIUS + 8);
      for (let i = 0; i < 75; i++) {
        const phi = Math.acos(-1 + 2 * i / 75);
        const theta = Math.sqrt(75 * Math.PI) * phi;
        const rDist = radiusLimit * 0.8;
        pBalls.push({
          pos: new THREE.Vector3(
            rDist * Math.sin(phi) * Math.cos(theta) + (prng() - 0.5) * 20,
            rDist * Math.sin(phi) * Math.sin(theta) + (prng() - 0.5) * 20,
            rDist * Math.cos(phi) + (prng() - 0.5) * 20
          ),
          vel: new THREE.Vector3((prng() - 0.5) * 10, (prng() - 0.5) * 10, (prng() - 0.5) * 10),
          number: i + 1,
          drawn: false
        });
      }
      sceneRef.current.physicsState.balls = pBalls;
      const animate = (time) => {
        const s = sceneRef.current;
        if (!s || !s.renderer) return;
        const now = time / 1e3;
        let dt = Math.min(0.05, now - (s.lastTime || now));
        s.lastTime = now;
        s.acc += dt;
        const isSpinning = s.physicsState.cageObj.rotationSpeed > 0.1 || autoSpin || controlledSpin;
        const targetSpeed = isSpinning ? 8 : 0;
        const cage = s.physicsState.cageObj;
        while (s.acc >= 1 / 60) {
          if (targetSpeed > cage.rotationSpeed) cage.rotationSpeed += 5 * (1 / 60);
          else cage.rotationSpeed = Math.max(0, cage.rotationSpeed - 2.5 * (1 / 60));
          runPhysicsStep(s.physicsState.balls, cage, 1 / 60, isSpinning);
          s.acc -= 1 / 60;
        }
        s.wireGroup.rotation.x = cage.rotationX;
        s.ballMeshes.forEach((bm, i) => {
          const pb = s.physicsState.balls[i];
          if (drawnNumbers.includes(pb.number)) pb.drawn = true;
          if (pb.drawn) {
            bm.mesh.position.set(0, -5e3, 0);
          } else {
            bm.mesh.position.copy(pb.pos);
            bm.labelPlane.lookAt(s.camera.position);
          }
        });
        s.renderer.render(s.scene, s.camera);
        rafRef.current = requestAnimationFrame(animate);
      };
      rafRef.current = requestAnimationFrame(animate);
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (sceneRef.current && sceneRef.current.renderer) {
        sceneRef.current.renderer.dispose();
        mount.removeChild(sceneRef.current.renderer.domElement);
      }
    };
  }, [width, height]);
  useEffect(() => {
    if (currentFrame === null || !simulationData || !sceneRef.current) return;
    const s = sceneRef.current;
    const frameIdx = Math.floor(currentFrame);
    const data = simulationData[Math.min(frameIdx, simulationData.length - 1)];
    if (data) {
      s.wireGroup.rotation.x = data.rotationX;
      s.ballMeshes.forEach((bm, i) => {
        const bData = data.balls[i];
        if (bData.drawn) {
          bm.mesh.position.set(0, -5e3, 0);
        } else {
          bm.mesh.position.set(bData.x, bData.y, bData.z);
          bm.labelPlane.lookAt(s.camera.position);
        }
      });
      s.renderer.render(s.scene, s.camera);
    }
  }, [currentFrame, simulationData]);
  const handleTap = () => {
    if (!tappable || currentFrame !== null) return;
    if (onSpinStart) onSpinStart();
    if (sceneRef.current) {
      sceneRef.current.physicsState.cageObj.rotationSpeed = 10;
      sceneRef.current.physicsState.balls.forEach((b) => {
        b.vel.add(new THREE.Vector3((Math.random() - 0.5) * 100, Math.random() * 100, (Math.random() - 0.5) * 100));
      });
      if (!autoSpin) {
        setTimeout(() => {
          if (sceneRef.current) sceneRef.current.physicsState.cageObj.rotationSpeed = 0;
        }, 2e3);
        const iv = setInterval(() => {
          if (!sceneRef.current) {
            clearInterval(iv);
            return;
          }
          if (sceneRef.current.physicsState.cageObj.rotationSpeed < 1) {
            clearInterval(iv);
            const undrawn = sceneRef.current.physicsState.balls.filter((b) => !b.drawn);
            if (undrawn.length) {
              const pick = undrawn[Math.floor(Math.random() * undrawn.length)];
              pick.drawn = true;
              if (onBallDraw) onBallDraw(pick.number);
            }
          }
        }, 100);
      }
    }
  };
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: mountRef,
      onClick: handleTap,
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
      lineNumber: 517,
      columnNumber: 5
    },
    this
  );
}
export {
  BingoCage as default
};
