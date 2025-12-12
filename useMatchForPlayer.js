import { useMemo } from "react";

function useMatchForPlayer(
  isReplayMode,
  actions,
  gameSeed,
  exampleCard,
  physicsRecordingRef
) {
  return useMemo(() => {
    if (!isReplayMode)
      return {
        card: exampleCard,
        highlights: [],
        durationInFrames: 150,
        seed: gameSeed,
      };
    if (actions.length === 0)
      return {
        card: exampleCard,
        highlights: [],
        durationInFrames: 150,
        seed: gameSeed,
      };

    // Helper to coerce any bad frame value to a safe default
    const safeFrame = (f) => (Number.isFinite(f) ? f : 0);

    const tapActions = actions
      .filter((a) => a.type === "tap")
      .map((a) => ({
        r: a.r + 1,
        c: a.c,
        frame: safeFrame(a.frame),
      }));

    // Each spin lasts 60 frames (matching the interactive timeout)
    const spinDurationFrames = 60;
    const spinWindows = actions
      .filter((a) => a.type === "spin")
      .map((a) => {
        const start = safeFrame(a.frame);
        return {
          startFrame: start,
          endFrame: start + spinDurationFrames,
        };
      });

    const drawWithFrame = actions
      .filter((a) => a.type === "draw")
      .map((a) => ({
        frame: safeFrame(a.frame),
        number: a.number,
        audioUrl: a.audioUrl || null,
      }));

    const maxTapFrame = tapActions.reduce((m, a) => Math.max(m, a.frame), 0);
    const maxSpinFrame = spinWindows.reduce(
      (m, w) => Math.max(m, w.endFrame),
      0
    );
    const maxDrawFrame = drawWithFrame.reduce(
      (m, d) => Math.max(m, d.frame),
      0
    );

    const maxFrame = Math.max(maxTapFrame, maxSpinFrame, maxDrawFrame);
    const durationInFrames = Math.max(150, maxFrame + 60); // Add buffer at end

    const lettersRow = ["B", "I", "N", "G", "O"];
    const cardWithHeader = [lettersRow, ...exampleCard];

    return {
      card: cardWithHeader,
      replayActions: tapActions,
      replaySpinWindows: spinWindows,
      replayDraws: drawWithFrame,
      durationInFrames,
      seed: gameSeed,
      replayData: physicsRecordingRef.current, // Pass the full physics recording
    };
  }, [isReplayMode, actions, gameSeed, exampleCard, physicsRecordingRef]);
}

export default useMatchForPlayer;