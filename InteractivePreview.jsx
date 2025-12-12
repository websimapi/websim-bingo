import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
import BingoCage from "./BingoCage.jsx";
function InteractivePreview({
  exampleCard,
  actions,
  calledNumbers,
  onCellTap,
  onSpinStart,
  onBallDraw,
  onFrameUpdate,
  gameSeed
}) {
  const lettersRow = ["B", "I", "N", "G", "O"];
  const gridRows = [lettersRow, ...exampleCard];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        width: 360,
        boxSizing: "border-box",
        background: "#fff",
        borderRadius: 12,
        padding: 12
      },
      children: /* @__PURE__ */ jsxDEV(
        "div",
        {
          style: {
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
          },
          children: /* @__PURE__ */ jsxDEV(
            "div",
            {
              style: {
                width: 1020,
                padding: 20,
                borderRadius: 20,
                background: "#fff",
                transform: "scale(0.33)",
                transformOrigin: "center center",
                boxSizing: "content-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center"
              },
              children: [
                /* @__PURE__ */ jsxDEV(
                  "div",
                  {
                    style: {
                      width: "100%",
                      height: 650,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      marginBottom: 24,
                      marginTop: -20
                    },
                    children: /* @__PURE__ */ jsxDEV(
                      "div",
                      {
                        style: {
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 24
                        },
                        children: [
                          /* @__PURE__ */ jsxDEV(
                            BingoCage,
                            {
                              width: 700,
                              height: 650,
                              onSpinStart,
                              onBallDraw,
                              onFrameUpdate,
                              seed: gameSeed
                            },
                            void 0,
                            false,
                            {
                              fileName: "<stdin>",
                              lineNumber: 76,
                              columnNumber: 15
                            },
                            this
                          ),
                          /* @__PURE__ */ jsxDEV(
                            "div",
                            {
                              style: {
                                width: 240,
                                height: 550,
                                padding: 20,
                                borderRadius: 20,
                                border: "4px solid #ddd",
                                background: "#fafafa",
                                boxSizing: "border-box",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                overflow: "hidden"
                              },
                              children: [
                                /* @__PURE__ */ jsxDEV(
                                  "div",
                                  {
                                    style: {
                                      fontSize: 32,
                                      fontWeight: 800,
                                      marginBottom: 16,
                                      fontFamily: "Arial, Helvetica, sans-serif",
                                      color: "#333",
                                      borderBottom: "2px solid #ddd",
                                      paddingBottom: 8,
                                      width: "100%",
                                      textAlign: "center"
                                    },
                                    children: "Drawn"
                                  },
                                  void 0,
                                  false,
                                  {
                                    fileName: "<stdin>",
                                    lineNumber: 100,
                                    columnNumber: 17
                                  },
                                  this
                                ),
                                /* @__PURE__ */ jsxDEV(
                                  "div",
                                  {
                                    style: {
                                      display: "flex",
                                      flexWrap: "wrap",
                                      gap: 12,
                                      justifyContent: "center",
                                      alignContent: "flex-start"
                                    },
                                    children: [
                                      actions.filter((a) => a.type === "draw").length === 0 && /* @__PURE__ */ jsxDEV(
                                        "div",
                                        {
                                          style: {
                                            fontSize: 24,
                                            color: "#777",
                                            marginTop: 20
                                          },
                                          children: "Ready"
                                        },
                                        void 0,
                                        false,
                                        {
                                          fileName: "<stdin>",
                                          lineNumber: 125,
                                          columnNumber: 21
                                        },
                                        this
                                      ),
                                      actions.filter((a) => a.type === "draw").map((d, idx) => {
                                        const letters = ["B", "I", "N", "G", "O"];
                                        const lIdx = Math.floor((d.number - 1) / 15);
                                        const letter = letters[lIdx] || "";
                                        return /* @__PURE__ */ jsxDEV(
                                          "div",
                                          {
                                            style: {
                                              width: 80,
                                              height: 80,
                                              borderRadius: 40,
                                              border: "5px solid #2b2b2b",
                                              display: "flex",
                                              flexDirection: "column",
                                              alignItems: "center",
                                              justifyContent: "center",
                                              background: "#fff",
                                              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)"
                                            },
                                            children: [
                                              /* @__PURE__ */ jsxDEV(
                                                "div",
                                                {
                                                  style: {
                                                    fontSize: 32,
                                                    fontWeight: 800,
                                                    color: "#555",
                                                    lineHeight: 1,
                                                    marginTop: 4
                                                  },
                                                  children: letter
                                                },
                                                void 0,
                                                false,
                                                {
                                                  fileName: "<stdin>",
                                                  lineNumber: 157,
                                                  columnNumber: 27
                                                },
                                                this
                                              ),
                                              /* @__PURE__ */ jsxDEV(
                                                "div",
                                                {
                                                  style: {
                                                    fontSize: 34,
                                                    fontWeight: 900,
                                                    lineHeight: 1,
                                                    marginTop: -2
                                                  },
                                                  children: d.number
                                                },
                                                void 0,
                                                false,
                                                {
                                                  fileName: "<stdin>",
                                                  lineNumber: 168,
                                                  columnNumber: 27
                                                },
                                                this
                                              )
                                            ]
                                          },
                                          `${d.number}-${idx}`,
                                          true,
                                          {
                                            fileName: "<stdin>",
                                            lineNumber: 142,
                                            columnNumber: 25
                                          },
                                          this
                                        );
                                      })
                                    ]
                                  },
                                  void 0,
                                  true,
                                  {
                                    fileName: "<stdin>",
                                    lineNumber: 115,
                                    columnNumber: 17
                                  },
                                  this
                                )
                              ]
                            },
                            void 0,
                            true,
                            {
                              fileName: "<stdin>",
                              lineNumber: 85,
                              columnNumber: 15
                            },
                            this
                          )
                        ]
                      },
                      void 0,
                      true,
                      {
                        fileName: "<stdin>",
                        lineNumber: 68,
                        columnNumber: 13
                      },
                      this
                    )
                  },
                  void 0,
                  false,
                  {
                    fileName: "<stdin>",
                    lineNumber: 57,
                    columnNumber: 11
                  },
                  this
                ),
                /* @__PURE__ */ jsxDEV(
                  "div",
                  {
                    style: {
                      display: "grid",
                      gridTemplateColumns: "repeat(5, 150px)",
                      gap: 8,
                      justifyContent: "center",
                      marginTop: 0
                    },
                    children: gridRows.map(
                      (row, rIdx) => row.map((cell, cIdx) => {
                        const isHeader = rIdx === 0;
                        if (isHeader) {
                          return /* @__PURE__ */ jsxDEV(
                            "div",
                            {
                              style: {
                                width: 150,
                                height: 150,
                                borderRadius: 12,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: "#ffffff",
                                boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
                                border: "3px solid #2b2b2b",
                                fontSize: 84,
                                fontWeight: 800,
                                color: "#1b1b1b",
                                fontFamily: "Arial, Helvetica, sans-serif"
                              },
                              children: cell
                            },
                            `header-${rIdx}-${cIdx}`,
                            false,
                            {
                              fileName: "<stdin>",
                              lineNumber: 203,
                              columnNumber: 21
                            },
                            this
                          );
                        }
                        const cardRowIndex = rIdx - 1;
                        const cardCell = exampleCard[cardRowIndex][cIdx];
                        const isFree = typeof cardCell === "string" && cardCell.toLowerCase().includes("free");
                        const num = Number(cardCell);
                        const isCalled = !isFree && Number.isFinite(num) && calledNumbers.includes(num);
                        const tapped = actions.some(
                          (a) => a.type === "tap" && a.r === cardRowIndex && a.c === cIdx
                        );
                        return /* @__PURE__ */ jsxDEV(
                          "button",
                          {
                            onClick: () => onCellTap(cardRowIndex, cIdx),
                            className: isCalled && !isFree ? "bingo-called" : "",
                            style: {
                              width: 150,
                              height: 150,
                              borderRadius: 12,
                              border: "3px solid #2b2b2b",
                              background: isFree ? "#efefef" : "#fff",
                              fontWeight: 700,
                              fontSize: 56,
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
                              tapped && /* @__PURE__ */ jsxDEV(
                                "div",
                                {
                                  style: {
                                    position: "absolute",
                                    width: 74,
                                    height: 74,
                                    borderRadius: 999,
                                    background: "#ff6b6b",
                                    opacity: 0.95,
                                    zIndex: 0
                                  }
                                },
                                void 0,
                                false,
                                {
                                  fileName: "<stdin>",
                                  lineNumber: 269,
                                  columnNumber: 23
                                },
                                this
                              ),
                              /* @__PURE__ */ jsxDEV("div", { style: { zIndex: 1 }, children: isFree ? "FREE" : cardCell }, void 0, false, {
                                fileName: "<stdin>",
                                lineNumber: 281,
                                columnNumber: 21
                              }, this)
                            ]
                          },
                          `${rIdx}-${cIdx}`,
                          true,
                          {
                            fileName: "<stdin>",
                            lineNumber: 246,
                            columnNumber: 19
                          },
                          this
                        );
                      })
                    )
                  },
                  void 0,
                  false,
                  {
                    fileName: "<stdin>",
                    lineNumber: 187,
                    columnNumber: 11
                  },
                  this
                )
              ]
            },
            void 0,
            true,
            {
              fileName: "<stdin>",
              lineNumber: 42,
              columnNumber: 9
            },
            this
          )
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 28,
          columnNumber: 7
        },
        this
      )
    },
    void 0,
    false,
    {
      fileName: "<stdin>",
      lineNumber: 18,
      columnNumber: 5
    },
    this
  );
}
var stdin_default = InteractivePreview;
export {
  stdin_default as default
};
