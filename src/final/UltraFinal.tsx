import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { theme } from "../theme";
import { apple, Tone } from "../apple/theme";
import { rise, usePop } from "../apple/visuals";
import { AppScreen, CodeAndUi, LaptopApp, Testing, WireToUi } from "./visuals";
import { Architecture, Ideas, ManualSteps, Pressure, Requirements } from "./iconScenes";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

type Shot = {
  seconds: number;
  title?: boolean; // big centred ULTRA card
  lines: string[]; // on-screen text, one entry per line
  visual?: (tone: Tone) => React.ReactNode;
};

// The script. Change text or timing here (and SHOTS in scripts/gen-audio-final.mjs).
export const finalShots: Shot[] = [
  { seconds: 3, title: true, lines: ["ULTRA", "Transforming AML Operations"], visual: () => <AppScreen delay={0.9} /> },
  { seconds: 5, lines: ["AML name screening is highly manual", "and operationally intensive."], visual: (t) => <ManualSteps tone={t} /> },
  { seconds: 5, lines: ["Meanwhile, regulatory expectations", "continue to increase."], visual: (t) => <Pressure tone={t} /> },
  { seconds: 5, lines: ["We saw an opportunity to rethink", "how AML operations work."], visual: (t) => <Ideas tone={t} /> },
  { seconds: 5, lines: ["Introducing Ultra.", "An Agentic AI solution for AML name screening."], visual: () => <AppScreen delay={0.8} /> },
  { seconds: 5, lines: ["First, we defined the requirements."], visual: (t) => <Requirements tone={t} /> },
  { seconds: 6, lines: ["Then, we mapped out the workflows", "and system architecture."], visual: (t) => <Architecture tone={t} /> },
  { seconds: 5, lines: ["We designed the user interface", "and application experience."], visual: () => <WireToUi /> },
  { seconds: 7, lines: ["From design to development.", "We brought the application to life."], visual: () => <CodeAndUi /> },
  { seconds: 5, lines: ["Tested, reviewed and improved."], visual: (t) => <Testing tone={t} /> },
  { seconds: 5, lines: ["From an initial concept", "to a working Ultra prototype."], visual: () => <LaptopApp /> },
  { seconds: 4, title: true, lines: ["ULTRA.", "The future of AML operations."] },
];

const gradientText: React.CSSProperties = {
  backgroundImage: apple.gradient,
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
};

// Words rise and sharpen one after another.
const Words: React.FC<{ text: string; delay: number; gradient?: boolean; step?: number }> = ({ text, delay, gradient, step = 0.07 }) => (
  <div>
    {text.split(" ").map((word, i) => (
      <React.Fragment key={i}>
        {i > 0 ? " " : null}
        <Word text={word} delay={delay + i * step} gradient={gradient} />
      </React.Fragment>
    ))}
  </div>
);

const Word: React.FC<{ text: string; delay: number; gradient?: boolean }> = ({ text, delay, gradient }) => {
  const p = usePop(delay);
  return (
    <span style={{ display: "inline-block", ...rise(p, 50), filter: `blur(${Math.max(0, 1 - p) * 14}px)`, padding: "0 0.04em 0.08em", ...(gradient ? gradientText : {}) }}>
      {text}
    </span>
  );
};

const ShotView: React.FC<{ shot: Shot; last: boolean }> = ({ shot, last }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tone: Tone = apple.light;
  const frames = Math.round(shot.seconds * fps);
  const exit = last
    ? 0
    : interpolate(frame, [frames - fps / 4, frames - 1], [0, 1], { easing: theme.ease.in, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, frames], [1, 1.025], { easing: theme.ease.out, extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#FFFFFF", color: tone.ink, textAlign: "center" }}>
      <AbsoluteFill style={{ opacity: 1 - exit, transform: `scale(${push + exit * 0.06})` }}>
        {shot.title ? (
          <div style={{ position: "absolute", width: "100%", top: shot.visual ? 90 : 330 }}>
            <div style={{ fontSize: shot.visual ? 220 : 270, fontWeight: 800, letterSpacing: -9, lineHeight: 1.05 }}>
              <Words text={shot.lines[0]} delay={0} gradient />
            </div>
            <div style={{ marginTop: 16, fontSize: 56, fontWeight: 600, letterSpacing: -1, color: tone.dim }}>
              <Words text={shot.lines[1]} delay={0.25} step={0.05} />
            </div>
          </div>
        ) : (
          <>
            <div style={{ position: "absolute", top: 120, width: "100%", height: 230, display: "flex", flexDirection: "column", justifyContent: "center", fontSize: 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1.14 }}>
              {shot.lines.map((line, i) => (
                <Words key={line} text={line} delay={i * 0.35} gradient={i === 0 && line === "Introducing Ultra."} />
              ))}
            </div>
          </>
        )}
        {shot.visual ? (
          <div style={{ position: "absolute", top: shot.title ? 520 : 390, width: "100%", height: shot.title ? 560 : 620, display: "flex", justifyContent: "center", alignItems: shot.title ? "flex-start" : "center" }}>
            {shot.visual(tone)}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const UltraFinal: React.FC = () => {
  const { fps } = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill style={{ fontFamily, background: "#FFFFFF" }}>
      {finalShots.map((shot, i) => {
        const start = from;
        const len = Math.round(shot.seconds * fps);
        from += len;
        return (
          <Sequence key={i} from={start} durationInFrames={len}>
            <ShotView shot={shot} last={i === finalShots.length - 1} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("final.wav")} />
    </AbsoluteFill>
  );
};
