import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useRef, useEffect } from "react";
import * as THREE from "three";
function BingoCage({
  width = 560,
  height = 420,
  tappable = true,
  autoSpin = false,
  onSpinStart,
  onBallDraw,
  controlledSpin = null,
  drawnNumbers = [],
  // New prop to sync drawn balls from replay data
  frameForRender = null
  // When provided (Remotion), drive animation per frame instead of rAF
}) {
  const mountRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    cageGroup: null,
    balls: [],
    spinning: false,
    rotationSpeed: 0,
    lastTime: 0,
    acc: 0,
    R: 0,
    hatchMesh: null
  });
  const controlledSpinRef = useRef(controlledSpin);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const isFrameDriven = frameForRender !== null;
    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 2e3);
    const cageY = 80;
    camera.position.set(0, cageY, 480);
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
    const R = 120;
    const metalMat = new THREE.MeshStandardMaterial({
      color: 13421772,
      metalness: 0.8,
      roughness: 0.2,
      side: THREE.DoubleSide
    });
    const numHoops = 24;
    const hoopGeo = new THREE.TorusGeometry(R, 1, 4, 32);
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
        const ringGeo = new THREE.TorusGeometry(rRing, 1, 4, 32);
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
    const hatchMat = new THREE.MeshStandardMaterial({
      color: 13421772,
      metalness: 0.8,
      roughness: 0.3
    });
    const hatchMesh = new THREE.Mesh(hatchGeo, hatchMat);
    hatchMesh.position.set(0, -R - 6, 0);
    cageGroup.add(hatchMesh);
    const balls = [];
    const BALL_RADIUS = 16;
    const ballGeom = new THREE.SphereGeometry(BALL_RADIUS, 16, 12);
    const ballBaseMat = new THREE.MeshStandardMaterial({
      color: 16777215,
      metalness: 0,
      roughness: 0.4
    });
    const groupColors = [16756141, 11392767, 16774573, 12124077, 14724607];
    const BALL_COUNT = 75;
    for (let i = 0; i < BALL_COUNT; i++) {
      const number = i + 1;
      const group = Math.floor((number - 1) / 15);
      const mat = ballBaseMat.clone();
      mat.color.setHex(groupColors[group % 5]);
      const m = new THREE.Mesh(ballGeom, mat);
      const radiusLimit = R - (BALL_RADIUS + 8);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 1 / 3) * radiusLimit;
      const pos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      m.position.copy(pos).add(new THREE.Vector3(0, cageGroup.position.y, 0));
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
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      balls.push({
        mesh: m,
        vel,
        mass: 0.027,
        radius: BALL_RADIUS,
        labelPlane,
        number,
        drawn: false
      });
    }
    stateRef.current = {
      scene,
      camera,
      renderer,
      cageGroup,
      wireGroup,
      balls,
      spinning: false,
      rotationSpeed: 0,
      R,
      acc: 0,
      hatchMesh
    };
    if (autoSpin) {
      stateRef.current.spinning = true;
    }
    const FIXED_DT = 1 / 120;
    const GRAVITY = new THREE.Vector3(0, -3500, 0);
    const restitution = 0.85;
    const cageRestitution = 0.5;
    const maxSpeed = 300;
    const positionCorrection = 0.5;
    const animate = (time) => {
      const s = stateRef.current;
      if (!s) return;
      const now = time / 1e3;
      let dt = Math.min(0.05, now - (s.lastTime || now));
      s.lastTime = now;
      s.acc += dt;
      if (controlledSpinRef.current !== null) {
        s.spinning = !!controlledSpinRef.current;
      } else if (autoSpin) {
        s.spinning = true;
      }
      if (s.spinning) {
        s.rotationSpeed = Math.min(8, s.rotationSpeed + dt * 5);
      } else {
        s.rotationSpeed = Math.max(0, s.rotationSpeed - dt * 2.5);
      }
      s.wireGroup.rotation.x += s.rotationSpeed * dt;
      while (s.acc >= FIXED_DT) {
        const damping = 0.998;
        const angularVel = new THREE.Vector3(s.rotationSpeed, 0, 0);
        const cagePos = s.cageGroup.position;
        for (let i = 0; i < s.balls.length; i++) {
          const b = s.balls[i];
          if (b.drawn) continue;
          b.vel.addScaledVector(GRAVITY, FIXED_DT);
          b.vel.multiplyScalar(damping);
          b.mesh.position.addScaledVector(b.vel, FIXED_DT);
          const rel = new THREE.Vector3().subVectors(b.mesh.position, cagePos);
          const dist = rel.length();
          const R_inner = s.R - (b.radius + 1.5);
          if (dist > R_inner) {
            const n = rel.clone().normalize();
            const penetration = dist - R_inner;
            b.mesh.position.addScaledVector(n, -penetration);
            const vDotN = b.vel.dot(n);
            if (vDotN > 0) {
              const rVec = rel.clone();
              const vWall = angularVel.clone().cross(rVec);
              const vRel = new THREE.Vector3().subVectors(b.vel, vWall);
              const vn = n.clone().multiplyScalar(vRel.dot(n));
              const vt = vRel.clone().sub(vn);
              vt.multiplyScalar(0.9);
              vn.multiplyScalar(-cageRestitution);
              const vNewRel = new THREE.Vector3().addVectors(vn, vt);
              b.vel.addVectors(vNewRel, vWall);
              if (s.rotationSpeed > 1) {
                b.vel.addScaledVector(vWall, 0.05 * Math.random());
              }
            }
          }
        }
        for (let i = 0; i < s.balls.length; i++) {
          for (let j = i + 1; j < s.balls.length; j++) {
            const A = s.balls[i];
            const B = s.balls[j];
            if (A.drawn || B.drawn) continue;
            const n = new THREE.Vector3().subVectors(A.mesh.position, B.mesh.position);
            const distSq = n.lengthSq();
            const rSum = A.radius + B.radius;
            if (distSq < rSum * rSum) {
              const dist = Math.sqrt(distSq);
              if (dist < 1e-4) continue;
              n.multiplyScalar(1 / dist);
              const pen = rSum - dist;
              const corr = n.clone().multiplyScalar(pen * positionCorrection);
              A.mesh.position.addScaledVector(corr, 0.5);
              B.mesh.position.addScaledVector(corr, -0.5);
              const relVel = new THREE.Vector3().subVectors(A.vel, B.vel);
              const velAlongNormal = relVel.dot(n);
              if (velAlongNormal < 0) {
                const j2 = -(1 + restitution) * velAlongNormal;
                const impulse = j2 / (1 / A.mass + 1 / B.mass);
                const impulseVec = n.clone().multiplyScalar(impulse);
                A.vel.addScaledVector(impulseVec, 1 / A.mass);
                B.vel.addScaledVector(impulseVec, -1 / B.mass);
              }
            }
          }
        }
        s.acc -= FIXED_DT;
      }
      for (let i = 0; i < s.balls.length; i++) {
        s.balls[i].labelPlane.lookAt(camera.position);
      }
      renderer.render(scene, camera);
      rafRef.current = requestAnimationFrame(animate);
    };
    if (!isFrameDriven) {
      rafRef.current = requestAnimationFrame(animate);
    } else {
      renderer.render(scene, camera);
    }
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (stateRef.current) {
        stateRef.current.renderer.dispose();
        mount.removeChild(stateRef.current.renderer.domElement);
        stateRef.current = null;
      }
    };
  }, [width, height, autoSpin]);
  useEffect(() => {
    const s = stateRef.current;
    if (!s || !drawnNumbers) return;
    drawnNumbers.forEach((n) => {
      const b = s.balls.find((ball) => ball.number === n);
      if (b && !b.drawn) {
        b.drawn = true;
        b.mesh.position.set(0, -1e3, 0);
        b.vel.set(0, 0, 0);
      }
    });
  }, [drawnNumbers]);
  useEffect(() => {
    controlledSpinRef.current = controlledSpin;
  }, [controlledSpin]);
  useEffect(() => {
    if (frameForRender === null) return;
    const s = stateRef.current;
    if (!s || !s.wireGroup || !s.camera || !s.renderer) return;
    const dt = 1 / 30;
    if (controlledSpinRef.current) {
      s.spinning = true;
      s.rotationSpeed = Math.min(8, s.rotationSpeed + dt * 5);
    } else {
      s.spinning = false;
      s.rotationSpeed = Math.max(0, s.rotationSpeed - dt * 2.5);
    }
    s.wireGroup.rotation.x += s.rotationSpeed * dt;
    for (let i = 0; i < s.balls.length; i++) {
      s.balls[i].labelPlane.lookAt(s.camera.position);
    }
    s.renderer.render(s.scene, s.camera);
  }, [frameForRender]);
  const drawRandomBall = () => {
    const s = stateRef.current;
    if (!s) return;
    const available = s.balls.filter((b) => !b.drawn);
    if (!available.length) return;
    const chosen = available[Math.floor(Math.random() * available.length)];
    chosen.drawn = true;
    const cageCenter = s.cageGroup.position;
    chosen.mesh.position.set(
      cageCenter.x,
      cageCenter.y - s.R - 14,
      cageCenter.z + 40
    );
    chosen.vel.set(0, 0, 0);
    if (typeof onBallDraw === "function") {
      onBallDraw(chosen.number);
    }
  };
  const handleTap = () => {
    const s = stateRef.current;
    if (!s) return;
    if (controlledSpinRef.current !== null) return;
    if (typeof onSpinStart === "function") {
      onSpinStart();
    }
    s.spinning = true;
    s.rotationSpeed = Math.max(4, s.rotationSpeed + 4 + Math.random() * 2);
    s.balls.forEach((b) => {
      b.vel.y += Math.random() * 50;
      b.vel.x += (Math.random() - 0.5) * 50;
      b.vel.z += (Math.random() - 0.5) * 50;
    });
    if (!autoSpin) {
      setTimeout(() => {
        const s2 = stateRef.current;
        if (s2) {
          s2.spinning = false;
        }
      }, 1500 + Math.random() * 1e3);
      const checkInterval = setInterval(() => {
        const s2 = stateRef.current;
        if (!s2) {
          clearInterval(checkInterval);
          return;
        }
        if (s2.rotationSpeed <= 0.05) {
          clearInterval(checkInterval);
          drawRandomBall();
        }
      }, 50);
    }
  };
  return /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", flexDirection: "column", alignItems: "center" }, children: /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: mountRef,
      onClick: () => {
        if (tappable) handleTap();
      },
      onTouchStart: () => {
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
      lineNumber: 542,
      columnNumber: 7
    },
    this
  ) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 541,
    columnNumber: 5
  }, this);
}
export {
  BingoCage as default
};
