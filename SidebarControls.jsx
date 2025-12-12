import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
function SidebarControls({ actions, onRenderReplay, onClearActions }) {
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      style: {
        width: 360,
        boxSizing: "border-box",
        padding: 12,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 12
      },
      children: [
        /* @__PURE__ */ jsxDEV("div", { style: { display: "flex", gap: 8 }, children: [
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: onRenderReplay,
              style: {
                padding: "8px 12px",
                borderRadius: 8,
                background: "#1b9fff",
                color: "#fff",
                border: "none",
                fontSize: 14
              },
              children: "Render Replay"
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 17,
              columnNumber: 9
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: onClearActions,
              style: {
                padding: "8px 12px",
                borderRadius: 8,
                background: "#eee",
                border: "none",
                fontSize: 14
              },
              children: "Clear"
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 30,
              columnNumber: 9
            },
            this
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 16,
          columnNumber: 7
        }, this),
        /* @__PURE__ */ jsxDEV("div", { style: { width: "100%", fontSize: 12 }, children: [
          /* @__PURE__ */ jsxDEV("div", { style: { fontWeight: 700, marginBottom: 6 }, children: "Recorded actions JSON" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 45,
            columnNumber: 9
          }, this),
          /* @__PURE__ */ jsxDEV(
            "pre",
            {
              style: {
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                background: "#f7f7f7",
                padding: 8,
                borderRadius: 6,
                maxHeight: 420,
                overflow: "auto"
              },
              children: JSON.stringify(actions, null, 2)
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 48,
              columnNumber: 9
            },
            this
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 44,
          columnNumber: 7
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "<stdin>",
      lineNumber: 5,
      columnNumber: 5
    },
    this
  );
}
var stdin_default = SidebarControls;
export {
  stdin_default as default
};
