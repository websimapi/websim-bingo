import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
import { Player } from "@websim/remotion/player";
import { BingoCardClip } from "./composition.jsx";
function ReplayPlayer({ playerKey, isReplayMode, matchForPlayer }) {
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        width: 360,
        height: 640,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      },
      children: /* @__PURE__ */ jsxDEV(
        "div",
        {
          style: {
            width: "100%",
            height: "100%",
            boxSizing: "border-box",
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 12px 36px rgba(0, 0, 0, 0.12)"
          },
          children: /* @__PURE__ */ jsxDEV(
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
              numberOfSharedAudioTags: 10,
              style: { width: "100%", height: "100%" }
            },
            playerKey + (isReplayMode ? "-replay" : ""),
            false,
            {
              fileName: "<stdin>",
              lineNumber: 26,
              columnNumber: 9
            },
            this
          )
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 16,
          columnNumber: 7
        },
        this
      )
    },
    void 0,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 7,
      columnNumber: 5
    },
    this
  );
}
var stdin_default = ReplayPlayer;
export {
  stdin_default as default
};
