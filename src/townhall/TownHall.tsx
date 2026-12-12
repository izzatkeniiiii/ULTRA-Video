import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { theme } from "../theme";
import { cardStartSeconds, Scene, scenes } from "./content";
import { Icon } from "./Icons";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "800"], subsets: ["latin"] });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const usePop = (delay: number, config: { damping: number; stiffness: number; mass: number } = theme.spring.smooth) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config });
};

const enter = (p: number, rise = 40) => ({
  opacity: p,
  transform: `translateY(${(1 - p) * rise}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
});

const Card: React.FC<{
  card: Scene["cards"][number];
  width: number;
  delay: number;
  nextDelay: number | null;
}> = ({ card, width, delay, nextDelay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = usePop(delay);
  const headingP = usePop(delay + Math.round(fps * 0.15), theme.spring.snappy);
  const bodyP = usePop(delay + Math.round(fps * 0.3));
  const draw = interpolate(frame, [delay + 4, delay + 4 + fps], [0, 1], { easing: theme.ease.out, ...clamp });
  // 1 while this card is the newest, eases to 0 when the next one arrives.
  const active =
    nextDelay === null
      ? 1
      : interpolate(frame, [nextDelay, nextDelay + fps * 0.4], [1, 0], { easing: theme.ease.inOut, ...clamp });
  const breathe = Math.sin((frame - delay) / (fps * 0.9)) * 3 * active;

  return (
    <div style={{ width, ...enter(p, 60) }}>
      <div
        style={{
          position: "relative",
          height: 626,
          boxSizing: "border-box",
          padding: "46px 44px",
          borderRadius: 28,
          background: theme.colors.bgAlt,
          border: "2px solid #ffffff14",
          transform: `translateY(${breathe}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -2,
            borderRadius: 28,
            border: `3px solid ${theme.colors.primary}`,
            boxShadow: `0 0 60px ${theme.colors.glow}`,
            opacity: active,
          }}
        />
        <Icon name={card.icon} color={theme.colors.accent} progress={draw} />
        <div style={{ ...enter(headingP, 24), marginTop: 28, minHeight: 96, color: theme.colors.text, fontSize: 40, fontWeight: 800, lineHeight: 1.18, letterSpacing: -0.8 }}>
          {card.heading}
        </div>
        <div style={{ ...enter(bodyP, 24), marginTop: 20, color: "#D4D4D8", fontSize: 30, fontWeight: 400, lineHeight: 1.5 }}>
          {card.body}
        </div>
      </div>
    </div>
  );
};

const SceneView: React.FC<{ scene: Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const frames = Math.round(scene.seconds * fps);
  const exit = interpolate(frame, [frames - fps / 3, frames - 1], [0, 1], { easing: theme.ease.in, ...clamp });
  const label = usePop(0, theme.spring.snappy);
  const title = usePop(4);
  const gap = 40;
  const margin = 110;
  const cardWidth = Math.min(780, (width - margin * 2 - gap * (scene.cards.length - 1)) / scene.cards.length);
  const starts = scene.cards.map((_, i) => Math.round(cardStartSeconds(scene, i) * fps));

  return (
    <AbsoluteFill style={{ opacity: 1 - exit, transform: `translateY(${-30 * exit}px)` }}>
      <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center" }}>
        <div style={{ ...enter(label, 20), color: theme.colors.accent, fontSize: 28, fontWeight: 600, letterSpacing: 8 }}>
          SCENE {index + 1}
        </div>
        <div style={{ ...enter(title), marginTop: 10, color: theme.colors.text, fontSize: 92, fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.1 }}>
          {scene.title}
        </div>
      </div>
      <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", justifyContent: "center", gap }}>
        {scene.cards.map((card, i) => (
          <Card key={card.heading} card={card} width={cardWidth} delay={starts[i]} nextDelay={starts[i + 1] ?? null} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Four-stage timeline along the bottom.
const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = usePop(8);
  let from = 0;
  return (
    <div style={{ position: "absolute", left: 110, right: 110, bottom: 56, display: "flex", gap: 20, ...enter(p, 20) }}>
      {scenes.map((s) => {
        const len = s.seconds * fps;
        const fill = interpolate(frame, [from, from + len], [0, 1], { easing: theme.ease.inOut, ...clamp });
        const current = frame >= from && frame < from + len;
        from += len;
        return (
          <div key={s.title} style={{ flex: 1 }}>
            <div style={{ height: 6, borderRadius: 3, background: "#ffffff1c", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${fill * 100}%`, background: theme.colors.accent }} />
            </div>
            <div style={{ marginTop: 14, fontSize: 24, fontWeight: 600, color: current ? theme.colors.text : theme.colors.textDim }}>
              {s.title}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x = Math.sin(frame / (fps * 2)) * 90;
  const y = Math.cos(frame / (fps * 2.6)) * 70;
  const blob = (size: number, color: string, style: React.CSSProperties) => (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle, ${color}, transparent 64%)`, ...style }} />
  );
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      {blob(1300, `${theme.colors.primary}3d`, { top: -520 + y, left: -360 + x })}
      {blob(1100, `${theme.colors.accent}24`, { bottom: -520 - y, right: -300 - x })}
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: theme.colors.primary, mixBlendMode: "soft-light", opacity: 0.18 }} />
  </AbsoluteFill>
);

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.05,
        mixBlendMode: "overlay",
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.3) 100%)" }} />
);

export const TownHall: React.FC = () => {
  const { fps } = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <BgMesh />
      {scenes.map((scene, i) => {
        const start = from;
        const len = Math.round(scene.seconds * fps);
        from += len;
        return (
          <Sequence key={scene.title} from={start} durationInFrames={len}>
            <SceneView scene={scene} index={i} />
          </Sequence>
        );
      })}
      <Progress />
      <Grade />
      <Grain />
      <Vignette />
      <Audio src={staticFile("townhall.wav")} />
    </AbsoluteFill>
  );
};
