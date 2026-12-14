// Scene changes for the Mishtio explainer. Instead of two half-faded scenes on top of each other,
// the old scene glides out to the left (slightly smaller) while the new one glides in from the
// right and settles; at chapter changes a soft pink light sweep crosses the frame.
import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStartProvider } from "../components/kit";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const T_IN = 18; // frames the new scene takes to settle
export const T_OUT = 14; // frames the old scene takes to leave

const easeOut = Easing.out(Easing.cubic);
const easeIn = Easing.in(Easing.cubic);

const SlideFrame: React.FC<{ duration: number; first: boolean; last: boolean; push: boolean; children: React.ReactNode }> = ({ duration, first, last, push: slowPush, children }) => {
  const frame = useCurrentFrame();
  const i = first ? 1 : interpolate(frame, [0, T_IN], [0, 1], { ...clamp, easing: easeOut });
  const o = last ? 0 : interpolate(frame, [duration - T_OUT, duration], [0, 1], { ...clamp, easing: easeIn });
  // the slow camera push re-scales text every frame, which makes small text shimmer; opt out with push={false}
  const push = slowPush ? interpolate(frame, [0, duration], [1, 1.03]) : 1;
  const x = (1 - i) * 140 - o * 160;
  const scale = push * (0.97 + 0.03 * i) * (1 - 0.04 * o);
  const opacity = Math.min(i, 1 - o);
  const blur = (1 - i) * 6 + o * 6;
  return (
    <AbsoluteFill style={{ opacity, transform: `translateX(${x}px) scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

export const SlideScene: React.FC<{ from: number; to: number; first?: boolean; last?: boolean; push?: boolean; children: React.ReactNode }> = ({ from, to, first = false, last = false, push = true, children }) => {
  const { fps } = useVideoConfig();
  const start = Math.max(0, Math.round(from * fps));
  const end = Math.round(to * fps);
  return (
    <Sequence from={start} durationInFrames={end - start} premountFor={fps}>
      <SceneStartProvider value={start}>
        <SlideFrame duration={end - start} first={first} last={last} push={push}>
          {children}
        </SlideFrame>
      </SceneStartProvider>
    </Sequence>
  );
};

// A soft diagonal pink light band that sweeps across the frame, centred on `at` (seconds).
export const LightSweep: React.FC<{ at: number }> = ({ at }) => {
  const { fps } = useVideoConfig();
  const c = Math.round(at * fps);
  const len = 26;
  return (
    <Sequence from={c - len / 2} durationInFrames={len}>
      <Band len={len} />
    </Sequence>
  );
};

const Band: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const x = interpolate(p, [0, 1], [-1400, 2300]);
  const a = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: -300,
          width: 900,
          height: 1700,
          transform: "rotate(14deg)",
          opacity: 0.85 * a,
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(251,207,232,0.55) 30%, rgba(255,255,255,0.95) 50%, rgba(244,114,182,0.45) 70%, rgba(255,255,255,0) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
