import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { theme } from "../theme";
import { apple, Tone } from "./theme";
import { Branches, Check, Code, Flow, Laptop, Pills, rise, usePop, Wireframe } from "./visuals";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

type Shot = {
  seconds: number; // multiples of 0.5 so every cut lands on the 120 BPM beat
  chapter?: string;
  dark?: boolean;
  headline: string[]; // one entry per line
  highlight?: number; // line drawn with the gradient
  size?: number;
  sub?: string;
  visual?: (tone: Tone) => React.ReactNode;
  stagger?: number; // seconds between headline lines
};

// All on-screen text lives here.
export const shots: Shot[] = [
  { seconds: 2.5, headline: ["Ultra."], highlight: 0, size: 300, sub: "The journey." },
  { seconds: 4, chapter: "Idea", headline: ["AML is still", "manual."], highlight: 1, size: 190, sub: "Slow, operationally intensive work." },
  { seconds: 3.5, chapter: "Idea", dark: true, headline: ["And regulation", "keeps rising."], size: 170 },
  { seconds: 4.5, chapter: "Idea", headline: ["What if AI agents", "did the repetitive work?"], highlight: 0, size: 130, stagger: 0.8 },
  { seconds: 4, chapter: "Idea", dark: true, headline: ["Agentic AI", "for AML."], highlight: 0, size: 210, sub: "Automating key activities. Modernising compliance." },
  { seconds: 4, chapter: "Planning and Design", headline: ["First, we listened."], size: 140, visual: (t) => <Pills tone={t} items={["User needs", "Business goals", "Key requirements"]} /> },
  { seconds: 3.5, chapter: "Planning and Design", headline: ["Then we mapped it."], size: 130, visual: (t) => <Flow tone={t} /> },
  { seconds: 4, chapter: "Planning and Design", headline: ["And designed it."], size: 130, visual: (t) => <Wireframe tone={t} /> },
  { seconds: 4.5, chapter: "Development Journey", dark: true, headline: ["Then we built it."], size: 130, visual: (t) => <Code tone={t} /> },
  { seconds: 5, chapter: "Development Journey", dark: true, headline: ["Built together."], size: 130, sub: "Git commits. Feature branches. Progress tracked.", visual: (t) => <Branches tone={t} /> },
  { seconds: 4.5, chapter: "Development Journey", dark: true, headline: ["Tested.", "Fixed.", "Refined."], highlight: 2, size: 200, stagger: 1 },
  { seconds: 6.5, chapter: "Current Progress", headline: ["Meet Ultra."], size: 140, sub: "Our working prototype.", visual: () => <Laptop /> },
  { seconds: 4.5, chapter: "Current Progress", headline: ["Tested and validated."], size: 140, visual: () => <Check /> },
  { seconds: 5, dark: true, headline: ["Ultra."], highlight: 0, size: 280, sub: "A more efficient, intelligent approach to AML." },
];

const Word: React.FC<{ text: string; delay: number; gradient: boolean }> = ({ text, delay, gradient }) => {
  const p = usePop(delay);
  return (
    <span
      style={{
        display: "inline-block",
        ...rise(p, 70),
        filter: `blur(${Math.max(0, 1 - p) * 18}px)`,
        ...(gradient
          ? { backgroundImage: apple.gradient, backgroundClip: "text", WebkitBackgroundClip: "text", color: "transparent" }
          : {}),
        padding: "0 0.04em 0.06em",
      }}
    >
      {text}
    </span>
  );
};

const ShotView: React.FC<{ shot: Shot; last: boolean }> = ({ shot, last }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tone: Tone = shot.dark ? apple.dark : apple.light;
  const frames = Math.round(shot.seconds * fps);
  const exit = last
    ? 0
    : interpolate(frame, [frames - fps / 4, frames - 1], [0, 1], { easing: theme.ease.in, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, frames], [1, 1.03], { easing: theme.ease.out, extrapolateRight: "clamp" });
  const chapterP = usePop(0.1, theme.spring.snappy);
  const stagger = shot.stagger ?? 0.25;
  const size = shot.size ?? 140;
  const subP = usePop(0.5 + stagger * (shot.headline.length - 1));
  const size2 = shot.visual ? 40 : 52;
  let word = 0;

  return (
    <AbsoluteFill style={{ background: tone.bg, color: tone.ink }}>
      <Backdrop dark={Boolean(shot.dark)} />
      {shot.chapter ? (
        <div style={{ position: "absolute", top: 64, width: "100%", textAlign: "center", ...rise(chapterP, 16), color: tone.dim, fontSize: 30, fontWeight: 600 }}>
          {shot.chapter}
        </div>
      ) : null}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          gap: shot.visual ? 56 : 40,
          paddingTop: shot.visual ? 60 : 0,
          opacity: 1 - exit,
          transform: `scale(${push + exit * 0.08})`,
        }}
      >
        <div style={{ textAlign: "center", fontSize: size, fontWeight: 800, letterSpacing: -size * 0.045, lineHeight: 1.04 }}>
          {shot.headline.map((line, i) => (
            <div key={line}>
              {line.split(" ").map((w, j) => {
                const delay = i * stagger + 0.08 * j;
                word += 1;
                return (
                  <React.Fragment key={word}>
                    {j > 0 ? " " : null}
                    <Word text={w} delay={delay} gradient={shot.highlight === i} />
                  </React.Fragment>
                );
              })}
            </div>
          ))}
        </div>
        {shot.visual && shot.sub ? <Sub p={subP} tone={tone} size={size2} text={shot.sub} /> : null}
        {shot.visual ? shot.visual(tone) : null}
        {!shot.visual && shot.sub ? <Sub p={subP} tone={tone} size={size2} text={shot.sub} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sub: React.FC<{ p: number; tone: Tone; size: number; text: string }> = ({ p, tone, size, text }) => (
  <div style={{ ...rise(p, 30), color: tone.dim, fontSize: size, fontWeight: 600, letterSpacing: -0.8 }}>{text}</div>
);

// Soft drifting colour wash so the background is never flat.
const Backdrop: React.FC<{ dark: boolean }> = ({ dark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x = Math.sin(frame / (fps * 1.5)) * 120;
  const blob = (color: string, style: React.CSSProperties) => (
    <div style={{ position: "absolute", width: 1400, height: 1400, borderRadius: "50%", opacity: dark ? 0.2 : 0.09, background: `radial-gradient(circle, ${color}, transparent 62%)`, ...style }} />
  );
  return (
    <AbsoluteFill>
      {blob(apple.blue, { top: -800, left: -500 + x })}
      {blob("#E0407B", { bottom: -900, right: -500 + x })}
    </AbsoluteFill>
  );
};

export const TownHallApple: React.FC = () => {
  const { fps } = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill style={{ fontFamily, background: apple.light.bg }}>
      {shots.map((shot, i) => {
        const start = from;
        const len = Math.round(shot.seconds * fps);
        from += len;
        return (
          <Sequence key={i} from={start} durationInFrames={len}>
            <ShotView shot={shot} last={i === shots.length - 1} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.07) 100%)" }} />
      <Audio src={staticFile("apple.wav")} />
    </AbsoluteFill>
  );
};
