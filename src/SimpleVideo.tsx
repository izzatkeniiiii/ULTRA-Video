import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "./theme";

// Entrance: opacity + rise + scale together, driven by a spring.
const Entrance: React.FC<{ delay?: number; children: React.ReactNode }> = ({
  delay = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
      }}
    >
      {children}
    </div>
  );
};

// Background mesh: two drifting glows on the base color.
const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 50;
  const d2 = Math.cos(frame / 70) * 40;
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          top: -450,
          left: -300 + d1,
          filter: "blur(50px)",
          background: `radial-gradient(circle, ${theme.colors.primary}33, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          bottom: -400,
          right: -250 - d2,
          filter: "blur(70px)",
          background: `radial-gradient(circle, ${theme.colors.accent}22, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// Vignette on top of everything.
const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.22) 100%)",
    }}
  />
);

export const SimpleVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Exit: last ~10 frames fade and rise out, faster than the entrance.
  const exitStart = durationInFrames - 10;
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <BgMesh />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: exit,
          fontFamily: theme.fonts.display,
        }}
      >
        <Entrance delay={0}>
          <div
            style={{
              color: theme.colors.text,
              fontSize: 140,
              fontWeight: 800,
              letterSpacing: -3,
              textAlign: "center",
            }}
          >
            Video ULTRA
          </div>
        </Entrance>
        <div style={{ height: 36 }} />
        <Entrance delay={Math.round(fps * 0.4)}>
          <div
            style={{
              color: theme.colors.textDim,
              fontSize: 48,
              fontWeight: 400,
              textAlign: "center",
            }}
          >
            Made with Remotion and Claude
          </div>
        </Entrance>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
