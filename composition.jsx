import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  Audio,
  Sequence
} from "remotion";
import BingoCage from "./BingoCage.jsx";
const formatBallLabel = (number) => {
  if (typeof number !== "number") return "";
  const letters = ["B", "I", "N", "G", "O"];
  const idx = Math.floor((number - 1) / 15);
  const letter = letters[Math.max(0, Math.min(letters.length - 1, idx))];
  return `${letter}${number}`;
};
const COLORS = {
  bg: "#fffef8",
  gridStroke: "#2b2b2b",
  headerText: "#1b1b1b",
  numberText: "#111",
  freeBg: "#efefef",
  highlight: "#ffd54f",
  circleFill: "#ff6b6b"
};
const CELL = 150;
const GAP = 8;
const HEADER_BORDER = 4;
const CELL_BORDER = 3;
const BORDER_RADIUS = 12;
const Header = () => {
  const letters = ["B", "I", "N", "G", "O"];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        display: "flex",
        gap: GAP,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12
      },
      children: letters.map((L) => /* @__PURE__ */ jsxDEV(
        "div",
        {
          style: {
            width: CELL,
            height: CELL,
            borderRadius: BORDER_RADIUS,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#ffffff",
            boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
            border: `${HEADER_BORDER}px solid ${COLORS.gridStroke}`,
            fontSize: 84,
            fontWeight: 800,
            color: COLORS.headerText,
            fontFamily: "Arial, Helvetica, sans-serif"
          },
          children: L
        },
        L,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 57,
          columnNumber: 9
        }
      ))
    },
    void 0,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 47,
      columnNumber: 5
    }
  );
};
const Cell = ({ value, highlighted, circleProgress, isHeader }) => {
  const isFree = typeof value === "string" && value.toLowerCase().includes("free");
  const borderWidth = isHeader ? HEADER_BORDER : CELL_BORDER;
  const fontSize = isHeader ? 84 : 56;
  const fontWeight = isHeader ? 900 : 700;
  const borderRadius = BORDER_RADIUS;
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        width: CELL,
        height: CELL,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: `${borderWidth}px solid ${COLORS.gridStroke}`,
        background: isHeader ? "#ffffff" : isFree ? COLORS.freeBg : "#fff",
        fontSize,
        fontWeight,
        color: isHeader ? COLORS.headerText : COLORS.numberText,
        fontFamily: "Arial, Helvetica, sans-serif",
        position: "relative",
        overflow: "hidden",
        borderRadius,
        boxShadow: isHeader ? "0 4px 10px rgba(0,0,0,0.06)" : "none"
      },
      children: [
        typeof circleProgress === "number" && circleProgress > 0 && !isHeader && /* @__PURE__ */ jsxDEV(
          "div",
          {
            style: {
              position: "absolute",
              width: Math.round(CELL * 0.7),
              height: Math.round(CELL * 0.7),
              borderRadius: 999,
              background: COLORS.circleFill,
              opacity: 0.95,
              transform: `scale(${circleProgress})`,
              transition: "none",
              zIndex: 0
            }
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 115,
            columnNumber: 9
          }
        ),
        highlighted && !isFree && !isHeader && /* @__PURE__ */ jsxDEV(
          "div",
          {
            style: {
              position: "absolute",
              inset: 6,
              borderRadius: 8,
              background: COLORS.highlight,
              opacity: 0.9,
              zIndex: 0
            }
          },
          void 0,
          false,
          {
            fileName: "<stdin>",
            lineNumber: 131,
            columnNumber: 9
          }
        ),
        /* @__PURE__ */ jsxDEV("div", { style: { zIndex: 1 }, children: isFree ? "FREE" : value }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 142,
          columnNumber: 7
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "<stdin>",
      lineNumber: 94,
      columnNumber: 5
    }
  );
};
const BingoCardClip = ({ match = {} }) => {
  const frame = useCurrentFrame();
  const card = match.card && (match.card.length === 6 || match.card.length === 5) ? match.card : defaultCard();
  const highlights = match.highlights || [];
  const replayActions = Array.isArray(match.replayActions) ? match.replayActions : [];
  const spinWindows = Array.isArray(match.replaySpinWindows) ? match.replaySpinWindows : [];
  const replayDraws = Array.isArray(match.replayDraws) ? match.replayDraws : [];
  const cellProgress = {};
  const needsRowShift = card.length === 5;
  replayActions.forEach((a) => {
    const r = needsRowShift ? a.r + 1 : a.r;
    const key = `${r}-${a.c}`;
    const start = a.frame;
    const end = a.frame + 14;
    const p = interpolate(frame, [start, end], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    cellProgress[key] = p;
  });
  const isSpinningNow = spinWindows.some(
    (w) => frame >= w.startFrame && frame <= w.endFrame
  );
  const scale = interpolate(frame, [0, 12, 30], [0.86, 1.03, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const opacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const lettersRow = ["B", "I", "N", "G", "O"];
  const gridRows = card.length === 5 ? [lettersRow, ...card] : card;
  const boardWidth = CELL * 5 + GAP * 4;
  return /* @__PURE__ */ jsxDEV(AbsoluteFill, { style: { background: COLORS.bg, justifyContent: "center", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        style: {
          width: boardWidth + 40,
          // slightly reduced extra padding so board appears larger
          padding: 20,
          borderRadius: 20,
          background: "#ffffff",
          boxShadow: "0 18px 50px rgba(0,0,0,0.12)",
          transform: `scale(${scale})`,
          opacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        },
        children: [
          /* @__PURE__ */ jsxDEV("div", { style: { marginBottom: 12, marginTop: -12, display: "flex", flexDirection: "row", alignItems: "flex-start", gap: 16 }, children: [
            /* @__PURE__ */ jsxDEV(
              BingoCage,
              {
                width: 480,
                height: 360,
                tappable: false,
                autoSpin: false,
                controlledSpin: isSpinningNow
              },
              void 0,
              false,
              {
                fileName: "<stdin>",
                lineNumber: 222,
                columnNumber: 11
              }
            ),
            /* @__PURE__ */ jsxDEV(
              "div",
              {
                style: {
                  minWidth: 120,
                  padding: 8,
                  borderRadius: 12,
                  border: "2px solid #ddd",
                  background: "#fafafa",
                  boxSizing: "border-box"
                },
                children: [
                  /* @__PURE__ */ jsxDEV(
                    "div",
                    {
                      style: {
                        fontSize: 18,
                        fontWeight: 700,
                        marginBottom: 6,
                        fontFamily: "Arial, Helvetica, sans-serif"
                      },
                      children: "Drawn"
                    },
                    void 0,
                    false,
                    {
                      fileName: "<stdin>",
                      lineNumber: 240,
                      columnNumber: 13
                    }
                  ),
                  /* @__PURE__ */ jsxDEV(
                    "div",
                    {
                      style: {
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 6
                      },
                      children: [
                        replayDraws.length === 0 && /* @__PURE__ */ jsxDEV("div", { style: { fontSize: 12, color: "#777" }, children: "None yet" }, void 0, false, {
                          fileName: "<stdin>",
                          lineNumber: 258,
                          columnNumber: 17
                        }),
                        replayDraws.map((d, idx) => /* @__PURE__ */ jsxDEV(
                          "div",
                          {
                            style: {
                              minWidth: 40,
                              height: 40,
                              borderRadius: 20,
                              border: "2px solid #2b2b2b",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 15,
                              fontWeight: 700,
                              background: "#fff",
                              padding: "0 6px",
                              boxSizing: "border-box"
                            },
                            children: formatBallLabel(d.number)
                          },
                          `${d.number}-${idx}`,
                          false,
                          {
                            fileName: "<stdin>",
                            lineNumber: 261,
                            columnNumber: 17
                          }
                        ))
                      ]
                    },
                    void 0,
                    true,
                    {
                      fileName: "<stdin>",
                      lineNumber: 250,
                      columnNumber: 13
                    }
                  )
                ]
              },
              void 0,
              true,
              {
                fileName: "<stdin>",
                lineNumber: 230,
                columnNumber: 11
              }
            )
          ] }, void 0, true, {
            fileName: "<stdin>",
            lineNumber: 221,
            columnNumber: 9
          }),
          /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", flexDirection: "column", alignItems: "center" }, children: /* @__PURE__ */ jsxDEV("div", { style: { display: "grid", gridTemplateColumns: `repeat(5, ${CELL}px)`, gap: GAP }, children: gridRows.map(
            (row, rIdx) => row.map((cell, cIdx) => {
              const highlighted = Array.isArray(highlights) && highlights[rIdx] && highlights[rIdx][cIdx];
              const progress = cellProgress[`${rIdx}-${cIdx}`] ?? 0;
              const isHeader = rIdx === 0 && Array.isArray(gridRows[0]) && String(gridRows[0][0]).length === 1 && gridRows[0].length === 5;
              return /* @__PURE__ */ jsxDEV(
                Cell,
                {
                  value: cell,
                  highlighted,
                  circleProgress: progress,
                  isHeader
                },
                `${rIdx}-${cIdx}`,
                false,
                {
                  fileName: "<stdin>",
                  lineNumber: 301,
                  columnNumber: 19
                }
              );
            })
          ) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 287,
            columnNumber: 11
          }) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 285,
            columnNumber: 9
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "<stdin>",
        lineNumber: 207,
        columnNumber: 7
      }
    ),
    replayDraws.map(
      (d, idx) => d.audioUrl ? /* @__PURE__ */ jsxDEV(Sequence, { from: d.frame, children: /* @__PURE__ */ jsxDEV(Audio, { src: d.audioUrl }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 321,
        columnNumber: 13
      }) }, `${d.number}-${idx}`, false, {
        fileName: "<stdin>",
        lineNumber: 320,
        columnNumber: 11
      }) : null
    )
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 206,
    columnNumber: 5
  });
};
function defaultCard() {
  return [
    ["3", "18", "31", "47", "61"],
    ["9", "16", "29", "52", "66"],
    ["2", "20", "FREE", "57", "71"],
    ["12", "24", "39", "50", "69"],
    ["7", "23", "33", "48", "75"]
  ];
}
export {
  BingoCardClip
};
