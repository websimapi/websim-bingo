import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@websim/remotion/player";
import { BingoCardClip } from "./composition.jsx";
import * as THREE from "three";
const exampleCard = [
  ["1", "18", "31", "48", "63"],
  ["2", "16", "30", "52", "66"],
  ["5", "20", "FREE", "57", "72"],
  ["12", "21", "39", "51", "68"],
  ["7", "24", "34", "46", "70"]
];
function HeaderSmall() {
  const letters = ["B", "I", "N", "G", "O"];
  return /* @__PURE__ */ jsxDEV("div", { style: { display: "grid", gridTemplateColumns: "repeat(5, 92px)", gap: 8, justifyContent: "center", marginBottom: 12 }, children: letters.map((L) => /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        width: 92,
        height: 92,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
        boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
        border: `4px solid #2b2b2b`,
        fontSize: 48,
        fontWeight: 900,
        color: "#1b1b1b",
        fontFamily: "Arial, Helvetica, sans-serif"
      },
      children: L
    },
    L,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 21,
      columnNumber: 9
    },
    this
  )) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 19,
    columnNumber: 5
  }, this);
}
function BingoCage({ width = 560, height = 420, tappable = true }) {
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
    acc: 0
  });
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 2e3);
    const cageY = 80;
    camera.position.set(0, cageY, 450);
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
    const hoopGeo = new THREE.TorusGeometry(R, 1, 6, 64);
    for (let i = 0; i < numHoops; i++) {
      const hoop = new THREE.Mesh(hoopGeo, metalMat);
      hoop.rotation.y = Math.PI * i / numHoops;
      wireGroup.add(hoop);
    }
    const numParallels = 14;
    for (let i = 1; i < numParallels; i++) {
      const theta = -Math.PI / 2 + Math.PI * i / numParallels;
      const rRing = R * Math.cos(theta);
      const yRing = R * Math.sin(theta);
      if (rRing > 1) {
        const ringGeo = new THREE.TorusGeometry(rRing, 1, 6, 64);
        const ring = new THREE.Mesh(ringGeo, metalMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = yRing;
        wireGroup.add(ring);
      }
    }
    const hubGeo = new THREE.CylinderGeometry(8, 8, 10, 16);
    const hubLeft = new THREE.Mesh(hubGeo, metalMat);
    hubLeft.rotation.z = Math.PI / 2;
    hubLeft.position.x = -R - 5;
    wireGroup.add(hubLeft);
    const hubRight = new THREE.Mesh(hubGeo, metalMat);
    hubRight.rotation.z = Math.PI / 2;
    hubRight.position.x = R + 5;
    wireGroup.add(hubRight);
    const balls = [];
    const BALL_RADIUS = 8;
    const ballGeom = new THREE.SphereGeometry(BALL_RADIUS, 32, 16);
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
      const vel = new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      balls.push({ mesh: m, vel, mass: 0.027, radius: BALL_RADIUS, labelPlane });
    }
    stateRef.current = { scene, camera, renderer, cageGroup, wireGroup, balls, spinning: false, rotationSpeed: 0, R, acc: 0 };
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
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafRef.current);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [width, height]);
  const handleTap = () => {
    const s = stateRef.current;
    if (!s) return;
    s.spinning = true;
    s.rotationSpeed = Math.max(4, s.rotationSpeed + 4 + Math.random() * 2);
    s.balls.forEach((b) => {
      b.vel.y += Math.random() * 50;
      b.vel.x += (Math.random() - 0.5) * 50;
      b.vel.z += (Math.random() - 0.5) * 50;
    });
    setTimeout(() => {
      const s2 = stateRef.current;
      if (s2) s2.spinning = false;
    }, 1500 + Math.random() * 1e3);
  };
  return /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", justifyContent: "center" }, children: /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: mountRef,
      onClick: () => {
        if (tappable) handleTap();
      },
      onTouchStart: () => {
        if (tappable) handleTap();
      },
      style: { width, height, borderRadius: 12, overflow: "hidden", touchAction: "manipulation", cursor: "pointer" }
    },
    void 0,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 405,
      columnNumber: 7
    },
    this
  ) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 404,
    columnNumber: 5
  }, this);
}
function InteractiveApp() {
  const [actions, setActions] = useState([]);
  const [playerKey, setPlayerKey] = useState(0);
  const [isReplayMode, setIsReplayMode] = useState(false);
  const handleCellTap = (r, c) => {
    const t = Date.now();
    const next = [...actions, { r, c, t }];
    setActions(next);
  };
  const clearActions = () => {
    setActions([]);
    setIsReplayMode(false);
    setPlayerKey((k) => k + 1);
  };
  const matchForPlayer = useMemo(() => {
    if (!isReplayMode) return { card: exampleCard, highlights: [], durationInFrames: 150 };
    if (actions.length === 0) return { card: exampleCard, highlights: [], durationInFrames: 150 };
    const sorted = [...actions].sort((a, b) => a.t - b.t);
    const t0 = sorted[0].t;
    const actionsWithFrame = sorted.map((a, idx) => {
      const msOffset = a.t - t0;
      const frameFromTime = Math.round(msOffset / 1e3 * 30);
      const frame = Math.max(0, frameFromTime + idx * 6);
      return { r: a.r + 1, c: a.c, frame };
    });
    const maxFrame = actionsWithFrame.reduce((m, a) => Math.max(m, a.frame), 0);
    const durationInFrames = Math.max(150, maxFrame + 30);
    const lettersRow = ["B", "I", "N", "G", "O"];
    const cardWithHeader = [lettersRow, ...exampleCard];
    return { card: cardWithHeader, replayActions: actionsWithFrame, durationInFrames };
  }, [isReplayMode, actions]);
  return /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", height: "100%", gap: 12, alignItems: "center", padding: 12, boxSizing: "border-box", justifyContent: "center" }, children: [
    /* @__PURE__ */ jsxDEV("div", { style: { width: 360, boxSizing: "border-box", background: "#fff", borderRadius: 12, padding: 12 }, children: /* @__PURE__ */ jsxDEV("div", { style: {
      width: "100%",
      height: 640,
      marginTop: 8,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#fafafa",
      borderRadius: 12,
      boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
      overflow: "hidden"
    }, children: /* @__PURE__ */ jsxDEV("div", { style: {
      width: 620,
      padding: 28,
      borderRadius: 20,
      background: "#fff",
      transform: "scale(0.55)",
      transformOrigin: "center center",
      boxSizing: "content-box",
      display: "flex",
      flexDirection: "column",
      alignItems: "center"
    }, children: [
      /* @__PURE__ */ jsxDEV("div", { style: { width: 560, height: 420, display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 12 }, children: /* @__PURE__ */ jsxDEV(BingoCage, { width: 520, height: 360 }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 483,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 482,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(HeaderSmall, {}, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 486,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { display: "grid", gridTemplateColumns: "repeat(5, 92px)", gap: 8, justifyContent: "center", marginTop: 6 }, children: exampleCard.map(
        (row, rIdx) => row.map((cell, cIdx) => {
          const isFree = typeof cell === "string" && cell.toLowerCase().includes("free");
          const tapped = actions.some((a) => a.r === rIdx && a.c === cIdx);
          return /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: () => handleCellTap(rIdx, cIdx),
              style: {
                width: 92,
                height: 92,
                borderRadius: 12,
                border: "3px solid #2b2b2b",
                background: isFree ? "#efefef" : "#fff",
                fontWeight: 700,
                fontSize: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
                cursor: "pointer",
                color: "#111",
                fontFamily: "Arial, Helvetica, sans-serif"
              },
              children: [
                tapped && /* @__PURE__ */ jsxDEV("div", { style: {
                  position: "absolute",
                  width: 74,
                  height: 74,
                  borderRadius: 999,
                  background: "#ff6b6b",
                  opacity: 0.95,
                  zIndex: 0
                } }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 515,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("div", { style: { zIndex: 1, fontSize: 20 }, children: isFree ? "FREE" : cell }, void 0, false, {
                  fileName: "<stdin>",
                  lineNumber: 525,
                  columnNumber: 23
                }, this)
              ]
            },
            `${rIdx}-${cIdx}`,
            true,
            {
              fileName: "<stdin>",
              lineNumber: 493,
              columnNumber: 21
            },
            this
          );
        })
      ) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 487,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 469,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 457,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 455,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { style: { width: 360, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsxDEV("div", { style: { width: "100%", height: "100%", boxSizing: "border-box", borderRadius: 12, overflow: "hidden", boxShadow: "0 12px 36px rgba(0,0,0,0.12)" }, children: /* @__PURE__ */ jsxDEV(
      Player,
      {
        component: BingoCardClip,
        durationInFrames: matchForPlayer.durationInFrames || 150,
        fps: 30,
        compositionWidth: 1080,
        compositionHeight: 1920,
        loop: true,
        controls: true,
        inputProps: { match: matchForPlayer },
        autoplay: true,
        style: { width: "100%", height: "100%" }
      },
      playerKey + (isReplayMode ? "-replay" : ""),
      false,
      {
        fileName: "<stdin>",
        lineNumber: 540,
        columnNumber: 11
      },
      this
    ) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 539,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 538,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { style: { width: 360, boxSizing: "border-box", padding: 12, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12 }, children: [
      /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => {
              setIsReplayMode(true);
              setPlayerKey((k) => k + 1);
            },
            style: { padding: "8px 12px", borderRadius: 8, background: "#1b9fff", color: "#fff", border: "none", fontSize: 14 },
            children: "Render Replay"
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 559,
            columnNumber: 11
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: clearActions,
            style: { padding: "8px 12px", borderRadius: 8, background: "#eee", border: "none", fontSize: 14 },
            children: "Clear"
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 565,
            columnNumber: 11
          },
          this
        )
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 558,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { style: { width: "100%", fontSize: 12 }, children: [
        /* @__PURE__ */ jsxDEV("div", { style: { fontWeight: 700, marginBottom: 6 }, children: "Recorded actions JSON" }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 574,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("pre", { style: { whiteSpace: "pre-wrap", wordBreak: "break-word", background: "#f7f7f7", padding: 8, borderRadius: 6, maxHeight: 420, overflow: "auto" }, children: JSON.stringify(actions, null, 2) }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 575,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 573,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 557,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 453,
    columnNumber: 5
  }, this);
}
createRoot(document.getElementById("app")).render(/* @__PURE__ */ jsxDEV(InteractiveApp, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 584,
  columnNumber: 51
}));
