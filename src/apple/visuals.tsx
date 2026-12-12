import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { apple, Tone } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const usePop = (delaySeconds: number, config: { damping: number; stiffness: number; mass: number } = theme.spring.smooth) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(delaySeconds * fps), fps, config });
};

const useDraw = (delaySeconds: number, seconds: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [delaySeconds * fps, (delaySeconds + seconds) * fps], [0, 1], { easing: theme.ease.inOut, ...clamp });
};

export const rise = (p: number, distance = 60) => ({
  opacity: p,
  transform: `translateY(${(1 - p) * distance}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
});

const panel = (tone: Tone): React.CSSProperties => ({
  background: tone.surface,
  borderRadius: 32,
  border: `1px solid ${tone.line}`,
  boxShadow: "0 40px 90px rgba(0,0,0,0.12)",
});

const Pill: React.FC<{ delay: number; tone: Tone; children: React.ReactNode }> = ({ delay, tone, children }) => {
  const p = usePop(delay, theme.spring.snappy);
  return (
    <div style={{ ...rise(p, 30), ...panel(tone), borderRadius: 999, padding: "24px 48px", fontSize: 40, fontWeight: 600, color: tone.ink }}>
      {children}
    </div>
  );
};

export const Pills: React.FC<{ items: string[]; tone: Tone }> = ({ items, tone }) => (
  <div style={{ display: "flex", gap: 32 }}>
    {items.map((item, i) => (
      <Pill key={item} delay={0.8 + i * 0.5} tone={tone}>{item}</Pill>
    ))}
  </div>
);

const Node: React.FC<{ x: number; y: number; delay: number; tone: Tone; label: string }> = ({ x, y, delay, tone, label }) => {
  const p = usePop(delay, theme.spring.snappy);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 280, height: 100 }}>
      <div style={{ ...rise(p, 24), ...panel(tone), width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 600, color: tone.ink }}>
        {label}
      </div>
    </div>
  );
};

export const Flow: React.FC<{ tone: Tone }> = ({ tone }) => {
  const draw = useDraw(0.6, 1.4);
  return (
    <div style={{ position: "relative", width: 1100, height: 380 }}>
      <svg width={1100} height={380} style={{ position: "absolute", left: 0, top: 0 }} fill="none" stroke={apple.blue} strokeWidth={4}>
        {["M280 190 H410", "M690 190 C760 190 750 60 820 60", "M690 190 C760 190 750 320 820 320"].map((d) => (
          <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={draw > 0.01 ? 1 : 0} />
        ))}
      </svg>
      <Node x={0} y={140} delay={0.4} tone={tone} label="AML tasks" />
      <Node x={410} y={140} delay={0.8} tone={tone} label="AI agents" />
      <Node x={820} y={10} delay={1.3} tone={tone} label="Workflows" />
      <Node x={820} y={270} delay={1.6} tone={tone} label="Components" />
    </div>
  );
};

const Block: React.FC<{ delay: number; style: React.CSSProperties }> = ({ delay, style }) => {
  const p = usePop(delay, theme.spring.snappy);
  return (
    <div style={{ position: "absolute", ...style }}>
      <div style={{ ...rise(p, 24), width: "100%", height: "100%", borderRadius: 14, background: "#E8E8ED" }} />
    </div>
  );
};

export const Wireframe: React.FC<{ tone: Tone }> = ({ tone }) => (
  <div style={{ ...panel(tone), position: "relative", width: 1000, height: 440 }}>
    <Block delay={0.5} style={{ left: 30, top: 30, width: 940, height: 50 }} />
    <Block delay={0.8} style={{ left: 30, top: 105, width: 210, height: 305 }} />
    {[0, 1, 2].map((i) => (
      <Block key={i} delay={1.1 + i * 0.15} style={{ left: 265 + i * 240, top: 105, width: 225, height: 120 }} />
    ))}
    <Block delay={1.7} style={{ left: 265, top: 250, width: 705, height: 160 }} />
  </div>
);

const codeLines = [
  [["#FF7AB2", 130], ["#F5F5F7", 260], ["#6BDFFF", 120]],
  [["#A1A1A6", 60], ["#6BDFFF", 220], ["#FFD479", 300]],
  [["#A1A1A6", 60], ["#FF7AB2", 90], ["#F5F5F7", 340]],
  [["#A1A1A6", 120], ["#6BDFFF", 180], ["#A8E58B", 210]],
  [["#A1A1A6", 60], ["#FFD479", 160], ["#F5F5F7", 180]],
  [["#FF7AB2", 70]],
] as const;

export const Code: React.FC<{ tone: Tone }> = ({ tone }) => {
  const typed = useDraw(0.5, 3) * codeLines.length;
  return (
    <div style={{ ...panel(tone), width: 960, height: 440, padding: "40px 50px", boxSizing: "border-box" }}>
      <div style={{ display: "flex", gap: 14, marginBottom: 36 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
        ))}
      </div>
      {codeLines.map((line, row) => (
        <div key={row} style={{ height: 24, marginBottom: 26, width: 860 * Math.max(0, Math.min(1, typed - row)), overflow: "hidden", display: "flex", gap: 18 }}>
          {line.map(([color, width], i) => (
            <div key={i} style={{ flex: "none", width, height: 24, borderRadius: 12, background: color }} />
          ))}
        </div>
      ))}
    </div>
  );
};

const Commit: React.FC<{ x: number; y: number; delay: number; color: string; tone: Tone }> = ({ x, y, delay, color, tone }) => {
  const p = usePop(delay, theme.spring.bouncy);
  return <circle cx={x} cy={y} r={22 * p} fill={tone.bg} stroke={color} strokeWidth={8} opacity={Math.min(1, p)} />;
};

export const Branches: React.FC<{ tone: Tone }> = ({ tone }) => {
  const main = useDraw(0.5, 2);
  const feature = useDraw(1.2, 1.8);
  return (
    <svg width={1200} height={340} fill="none" strokeWidth={8} strokeLinecap="round">
      <path d="M40 240 H1160" stroke={apple.blue} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - main} />
      <path d="M260 240 C360 240 360 90 460 90 H780 C880 90 880 240 980 240" stroke={apple.green} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - feature} opacity={feature > 0.01 ? 1 : 0} />
      {[60, 260, 620, 980, 1140].map((x, i) => (
        <Commit key={x} x={x} y={240} delay={0.6 + i * 0.4} color={apple.blue} tone={tone} />
      ))}
      {[480, 620, 760].map((x, i) => (
        <Commit key={x} x={x} y={90} delay={1.8 + i * 0.3} color={apple.green} tone={tone} />
      ))}
    </svg>
  );
};

export const Laptop: React.FC = () => {
  const open = usePop(0.5);
  const word = usePop(1.2);
  const drift = useDraw(0, 6.5);
  return (
    <div style={{ ...rise(open, 120) }}>
      <div style={{ width: 860, transform: `scale(${1 + drift * 0.05})` }}>
        <div style={{ width: 860, height: 500, borderRadius: 30, background: "#1D1D1F", padding: 18, boxSizing: "border-box", boxShadow: "0 50px 100px rgba(0,0,0,0.25)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 14, background: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ ...rise(word, 30), fontSize: 150, fontWeight: 800, letterSpacing: -7, backgroundImage: apple.gradient, backgroundClip: "text", WebkitBackgroundClip: "text", color: "transparent", paddingRight: 10 }}>
              Ultra
            </div>
          </div>
        </div>
        <div style={{ width: 1020, height: 28, marginLeft: -80, borderRadius: "4px 4px 28px 28px", background: "linear-gradient(#D6D6DB, #9A9AA0)" }} />
      </div>
    </div>
  );
};

export const Check: React.FC = () => {
  const p = usePop(0.4, theme.spring.bouncy);
  const draw = useDraw(0.8, 0.6);
  return (
    <div style={{ ...rise(p, 40) }}>
      <svg width={260} height={260} viewBox="0 0 100 100" fill="none">
        <circle cx={50} cy={50} r={46} fill={apple.green} />
        <path d="M28 52 L44 67 L73 36" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={draw > 0.01 ? 1 : 0} />
      </svg>
    </div>
  );
};
