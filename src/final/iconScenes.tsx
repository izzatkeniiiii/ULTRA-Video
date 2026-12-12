import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { apple, Tone } from "../apple/theme";
import { rise, usePop } from "../apple/visuals";

// Line icons on a 64 x 64 grid.
const icons = {
  user: ["M32 10 a11 11 0 1 0 0.1 0", "M12 56 C12 42 20 36 32 36 C44 36 52 42 52 56"],
  users: ["M24 12 a10 10 0 1 0 0.1 0", "M6 54 C6 42 13 36 24 36 C35 36 42 42 42 54", "M43 14 a8 8 0 1 1 -2 15", "M47 37 C55 39 59 45 59 54"],
  search: ["M27 9 a18 18 0 1 0 0.1 0", "M40 40 L56 56"],
  matches: ["M10 16 L16 22 L26 10", "M34 17 H56", "M10 34 L16 40 L26 28", "M34 35 H56", "M11 52 H25", "M34 52 H56"],
  document: ["M14 6 H40 L52 18 V58 H14 Z", "M40 6 V18 H52", "M22 30 H44", "M22 40 H44", "M22 50 H36"],
  escalate: ["M32 54 V12", "M16 28 L32 12 L48 28", "M14 58 H50"],
  book: ["M32 14 C24 8 14 8 8 11 V52 C14 49 24 49 32 55 C40 49 50 49 56 52 V11 C50 8 40 8 32 14 Z", "M32 14 V55"],
  scale: ["M32 8 V54", "M20 56 H44", "M10 16 H54", "M10 16 L3 34 H17 Z", "M54 16 L47 34 H61 Z"],
  globe: ["M32 6 a26 26 0 1 0 0.1 0", "M6 32 H58", "M32 6 C20 18 20 46 32 58", "M32 6 C44 18 44 46 32 58"],
  gavel: ["M30 8 L50 28", "M24 14 L44 34", "M34 24 L10 48", "M34 58 H58", "M38 52 H54"],
  shield: ["M32 5 L54 13 V30 C54 45 44 54 32 59 C20 54 10 45 10 30 V13 Z", "M21 31 L29 39 L44 23"],
  robot: ["M14 22 H50 V50 H14 Z", "M32 22 V11", "M32 5 a3 3 0 1 0 0.1 0", "M24 31 a3 3 0 1 0 0.1 0", "M40 31 a3 3 0 1 0 0.1 0", "M24 43 H40", "M7 30 V42", "M57 30 V42", "M22 50 V58", "M42 50 V58"],
  gear: ["M32 22 a10 10 0 1 0 0.1 0", "M32 6 V14", "M32 50 V58", "M6 32 H14", "M50 32 H58", "M14 14 L19 19", "M45 45 L50 50", "M14 50 L19 45", "M45 19 L50 14"],
  eye: ["M4 32 C14 16 24 12 32 12 C40 12 50 16 60 32 C50 48 40 52 32 52 C24 52 14 48 4 32 Z", "M32 23 a9 9 0 1 0 0.1 0"],
  chat: ["M8 12 H56 V44 H28 L16 54 V44 H8 Z", "M20 24 H44", "M20 33 H36"],
  target: ["M32 6 a26 26 0 1 0 0.1 0", "M32 18 a14 14 0 1 0 0.1 0", "M32 30 a2 2 0 1 0 0.1 0"],
  clipboard: ["M14 10 H50 V58 H14 Z", "M24 6 H40 V15 H24 Z", "M21 30 L25 34 L31 26", "M36 31 H44", "M21 45 L25 49 L31 41", "M36 46 H44"],
  summary: ["M10 14 H54", "M10 26 H54", "M10 38 H40", "M10 50 H30"],
  monitor: ["M6 10 H58 V44 H6 Z", "M22 56 H42", "M32 44 V56"],
  server: ["M10 8 H54 V28 H10 Z", "M10 36 H54 V56 H10 Z", "M18 18 H20", "M18 46 H20", "M30 18 H46", "M30 46 H46"],
  database: ["M10 14 C10 4 54 4 54 14 C54 24 10 24 10 14 Z", "M10 14 V50 C10 60 54 60 54 50 V14", "M10 32 C10 42 54 42 54 32"],
} as const;

type IconName = keyof typeof icons;

export const LineIcon: React.FC<{ name: IconName; size: number; color?: string }> = ({ name, size, color = apple.blue }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
    {icons[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

const Appear: React.FC<{ delay: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay, style, children }) => {
  const p = usePop(delay, theme.spring.snappy);
  return (
    <div style={style}>
      <div style={{ ...rise(p, 30), width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
};

const card = (tone: Tone): React.CSSProperties => ({
  height: "100%",
  boxSizing: "border-box",
  background: tone.surface,
  border: `1px solid ${tone.line}`,
  borderRadius: 24,
  boxShadow: "0 24px 60px rgba(0,0,0,0.09)",
  color: tone.ink,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  gap: 22,
  fontSize: 32,
  fontWeight: 600,
});

export const ManualSteps: React.FC<{ tone: Tone }> = ({ tone }) => {
  const steps: [IconName, string][] = [["user", "Receive name"], ["search", "Search lists"], ["matches", "Check matches"], ["document", "Document"], ["escalate", "Escalate"]];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      {steps.map(([icon, label], i) => (
        <React.Fragment key={label}>
          {i > 0 ? <Appear delay={0.6 + i * 0.4}><div style={{ fontSize: 44, color: tone.dim }}>→</div></Appear> : null}
          <Appear delay={0.6 + i * 0.4} style={{ width: 280, height: 340 }}>
            <div style={card(tone)}>
              <LineIcon name={icon} size={120} />
              {label}
              <div style={{ fontSize: 22, color: "#B25E00", background: "#FFF1DC", borderRadius: 999, padding: "6px 18px" }}>Manual</div>
            </div>
          </Appear>
        </React.Fragment>
      ))}
    </div>
  );
};

export const Pressure: React.FC<{ tone: Tone }> = ({ tone }) => {
  const rules: [IconName, string][] = [["book", "Guidelines"], ["gavel", "Regulation"], ["globe", "Sanctions lists"], ["scale", "Compliance"]];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 90 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 28, width: 708 }}>
        {rules.map(([icon, label], i) => (
          <Appear key={label} delay={0.4 + i * 0.35} style={{ width: 340, height: 240 }}>
            <div style={card(tone)}>
              <LineIcon name={icon} size={110} />
              {label}
            </div>
          </Appear>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 32 }}>
        {[120, 200, 290, 390, 508].map((h, i) => (
          <Appear key={h} delay={0.6 + i * 0.3} style={{ width: 90, height: h }}>
            <div style={{ height: "100%", borderRadius: 18, background: apple.gradient }} />
          </Appear>
        ))}
      </div>
    </div>
  );
};

export const Ideas: React.FC<{ tone: Tone }> = ({ tone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const core = usePop(0.6, theme.spring.bouncy);
  const chips: { icon: IconName; label: string; x: number; y: number }[] = [
    { icon: "gear", label: "Automate", x: 0, y: 40 },
    { icon: "search", label: "Screen", x: 860, y: 40 },
    { icon: "eye", label: "Review", x: 0, y: 340 },
    { icon: "chat", label: "Explain", x: 860, y: 340 },
  ];
  return (
    <div style={{ position: "relative", width: 1160, height: 480 }}>
      <svg width={1160} height={480} style={{ position: "absolute", left: 0, top: 0 }} stroke={tone.line} strokeWidth={4}>
        {chips.map((c) => (
          <line key={c.label} x1={580} y1={240} x2={c.x + 150} y2={c.y + 55} opacity={core} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 390, top: 50, width: 380, height: 380, ...rise(core, 30) }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 190, background: apple.gradient, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, color: "#FFFFFF", fontSize: 46, fontWeight: 800, transform: `scale(${interpolate(Math.sin(frame / (fps * 0.5)), [-1, 1], [0.975, 1.025], { easing: theme.ease.inOut })})` }}>
          <LineIcon name="robot" size={180} color="#FFFFFF" />
          Agentic AI
        </div>
      </div>
      {chips.map((c, i) => (
        <Appear key={c.label} delay={1.2 + i * 0.3} style={{ position: "absolute", left: c.x, top: c.y, width: 300, height: 110 }}>
          <div style={{ ...card(tone), flexDirection: "row", fontSize: 36 }}>
            <LineIcon name={c.icon} size={52} />
            {c.label}
          </div>
        </Appear>
      ))}
    </div>
  );
};

export const Requirements: React.FC<{ tone: Tone }> = ({ tone }) => {
  const items: [IconName, string][] = [["users", "User needs"], ["target", "Business goals"], ["clipboard", "Key requirements"]];
  return (
    <div style={{ display: "flex", gap: 48 }}>
      {items.map(([icon, label], i) => (
        <Appear key={label} delay={0.8 + i * 0.5} style={{ width: 440, height: 400 }}>
          <div style={{ ...card(tone), fontSize: 42, gap: 44 }}>
            <LineIcon name={icon} size={180} />
            {label}
          </div>
        </Appear>
      ))}
    </div>
  );
};

const Row: React.FC<{ title: string; items: [IconName, string][]; delay: number; tone: Tone }> = ({ title, items, delay, tone }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <Appear delay={delay} style={{ width: 270 }}>
      <div style={{ fontSize: 28, fontWeight: 600, color: tone.dim, textAlign: "left" }}>{title}</div>
    </Appear>
    {items.map(([icon, label], i) => (
      <React.Fragment key={label}>
        {i > 0 ? <Appear delay={delay + i * 0.3}><div style={{ fontSize: 36, color: apple.blue }}>→</div></Appear> : null}
        <Appear delay={delay + i * 0.3} style={{ width: 320, height: 150 }}>
          <div style={{ ...card(tone), fontSize: 29, gap: 12 }}>
            <LineIcon name={icon} size={60} />
            {label}
          </div>
        </Appear>
      </React.Fragment>
    ))}
  </div>
);

export const Architecture: React.FC<{ tone: Tone }> = ({ tone }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
    <Row tone={tone} delay={0.5} title="AML process" items={[["user", "Name received"], ["search", "Screening"], ["eye", "Match review"], ["shield", "Decision"]]} />
    <Row tone={tone} delay={1.2} title="AI agent workflow" items={[["robot", "Search agent"], ["robot", "Match agent"], ["summary", "Summary agent"], ["users", "Human review"]]} />
    <Row tone={tone} delay={1.9} title="Architecture" items={[["monitor", "Ultra Portal"], ["server", "Backend API"], ["robot", "AI agents"], ["database", "Database"]]} />
  </div>
);
