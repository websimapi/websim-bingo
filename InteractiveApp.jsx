import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useMemo, useRef } from "react";
import { Player } from "@websim/remotion/player";
import { BingoCardClip } from "./composition.jsx";
import BingoCage from "./BingoCage.jsx";
import { v4 as uuidv4 } from "uuid";
import { exampleCard } from "./exampleCard.js";
import useMatchForPlayer from "./useMatchForPlayer.js";
import InteractivePreview from "./InteractivePreview.jsx";
import ReplayPlayer from "./ReplayPlayer.jsx";
import SidebarControls from "./SidebarControls.jsx";
function InteractiveApp() {
  const [actions, setActions] = useState([]);
  const [playerKey, setPlayerKey] = useState(0);
  const [isReplayMode, setIsReplayMode] = useState(false);
  const [gameSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [sessionStartTime] = useState(Date.now());
  const physicsRecording = useRef({});
  const getSafeFrame = (frame) => {
    if (typeof frame === "number" && Number.isFinite(frame)) {
      return Math.floor(frame);
    }
    const fb = Math.round((Date.now() - sessionStartTime) / 1e3 * 30);
    return Number.isFinite(fb) ? fb : 0;
  };
  const handleFrameUpdate = (frame, data) => {
    physicsRecording.current[frame] = data;
  };
  const calledNumbers = useMemo(
    () => actions.filter((a) => a.type === "draw").map((a) => a.number),
    [actions]
  );
  const handleCellTap = (r, c) => {
    const cell = exampleCard[r][c];
    const isFree = typeof cell === "string" && cell.toLowerCase().includes("free");
    let isCalled = false;
    if (!isFree) {
      const num = Number(cell);
      if (Number.isFinite(num)) {
        isCalled = calledNumbers.includes(num);
      }
    }
    if (!isFree && !isCalled) {
      return;
    }
    const frame = getSafeFrame(null);
    const next = [...actions, { type: "tap", r, c, frame }];
    setActions(next);
  };
  const handleSpinStart = (frame) => {
    const f = getSafeFrame(frame);
    const next = [...actions, { type: "spin", frame: f }];
    setActions(next);
  };
  const handleBallDraw = async (number, frame) => {
    const f = getSafeFrame(frame);
    const id = uuidv4();
    setActions((prev) => [
      ...prev,
      { type: "draw", number, frame: f, id, audioUrl: null }
    ]);
    try {
      const letterIndex = Math.floor((number - 1) / 15);
      const letters = ["B", "I", "N", "G", "O"];
      const letter = letters[Math.max(0, Math.min(letters.length - 1, letterIndex))];
      const text = `${letter} ${number}`;
      if (window.websim && window.websim.textToSpeech) {
        const result = await window.websim.textToSpeech({
          text,
          voice: "en-male"
        });
        const url = result?.url;
        if (url) {
          setActions(
            (prev) => prev.map((a) => a.id === id ? { ...a, audioUrl: url } : a)
          );
          try {
            const audio = new Audio(url);
            audio.play().catch((err) => {
              console.warn("Live TTS playback blocked or failed", err);
            });
          } catch (err) {
            console.warn("Unable to create audio element for TTS", err);
          }
        }
      }
    } catch (e) {
      console.error("TTS generation failed", e);
    }
  };
  const clearActions = () => {
    setActions([]);
    physicsRecording.current = {};
    setIsReplayMode(false);
    setPlayerKey((k) => k + 1);
  };
  const matchForPlayer = useMatchForPlayer(
    isReplayMode,
    actions,
    gameSeed,
    exampleCard,
    physicsRecording
  );
  const handleRenderReplay = () => {
    setIsReplayMode(true);
    setPlayerKey((k) => k + 1);
  };
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        display: "flex",
        height: "100%",
        gap: 12,
        alignItems: "center",
        padding: 12,
        boxSizing: "border-box",
        justifyContent: "center"
      },
      children: [
        /* @__PURE__ */ jsxDEV(
          InteractivePreview,
          {
            exampleCard,
            actions,
            calledNumbers,
            onCellTap: handleCellTap,
            onSpinStart: handleSpinStart,
            onBallDraw: handleBallDraw,
            onFrameUpdate: handleFrameUpdate,
            gameSeed
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 149,
            columnNumber: 7
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          ReplayPlayer,
          {
            playerKey,
            isReplayMode,
            matchForPlayer
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 160,
            columnNumber: 7
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          SidebarControls,
          {
            actions,
            onRenderReplay: handleRenderReplay,
            onClearActions: clearActions
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 166,
            columnNumber: 7
          },
          this
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "<stdin>",
      lineNumber: 138,
      columnNumber: 5
    },
    this
  );
}
var stdin_default = InteractiveApp;
export {
  stdin_default as default
};
