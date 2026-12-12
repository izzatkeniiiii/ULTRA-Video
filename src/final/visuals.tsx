import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { apple, Tone } from "../apple/theme";
import { rise, usePop } from "../apple/visuals";

// Put a real screenshot in public/ and write its file name here, e.g. "ultra.png".
// It replaces the drawn stand-in screen everywhere.
const SCREENSHOT: string | null = null;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Appear: React.FC<{ delay: number; distance?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay, distance = 30, style, children }) => {
  const p = usePop(delay, theme.spring.snappy);
  return (
    <div style={style}>
      <div style={{ ...rise(p, distance), width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
};

const card = (tone: Tone): React.CSSProperties => ({
  background: tone.surface,
  border: `1px solid ${tone.line}`,
  borderRadius: 24,
  boxShadow: "0 30px 70px rgba(0,0,0,0.12)",
  color: tone.ink,
  boxSizing: "border-box",
});

const center: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" };

const Bar: React.FC<{ w: number; color?: string }> = ({ w, color = "#D9D9DE" }) => (
  <div style={{ width: w, height: 16, borderRadius: 8, background: color }} />
);

// Stand-in application screen, 1000 x 540.
export const AppScreen: React.FC<{ delay?: number; scale?: number }> = ({ delay = 0.4, scale = 1 }) => {
  const rows = [
    ["Possible match", "#B25E00", "#FFF1DC"],
    ["Cleared", "#147A33", "#E3F6E8"],
    ["Needs review", "#0062C4", "#E2F0FF"],
    ["Cleared", "#147A33", "#E3F6E8"],
  ];
  return (
    <div style={{ width: 1000 * scale, height: 540 * scale }}>
      <div style={{ width: 1000, height: 540, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <Appear delay={delay} distance={60} style={{ width: "100%", height: "100%" }}>
          <div style={{ ...card(apple.light), width: "100%", height: "100%", overflow: "hidden", display: "flex", textAlign: "left" }}>
            {SCREENSHOT ? (
              <Img src={staticFile(SCREENSHOT)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <>
                <div style={{ width: 210, background: "#1D1D1F", padding: 30, display: "flex", flexDirection: "column", gap: 34 }}>
                  <div style={{ color: "#FFFFFF", fontSize: 38, fontWeight: 800, letterSpacing: -1.5 }}>Ultra</div>
                  {[110, 130, 90, 120].map((w, i) => (
                    <Bar key={i} w={w} color={i === 0 ? apple.blue : "#48484D"} />
                  ))}
                </div>
                <div style={{ flex: 1, padding: 36, color: apple.light.ink }}>
                  <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: -1, marginBottom: 26 }}>Name screening</div>
                  {rows.map(([label, color, bg], i) => (
                    <Appear key={i} delay={delay + 0.4 + i * 0.15} style={{ height: 80, marginBottom: 18 }}>
                      <div style={{ height: "100%", border: `1px solid ${apple.light.line}`, borderRadius: 14, display: "flex", alignItems: "center", gap: 22, padding: "0 24px", boxSizing: "border-box" }}>
                        <div style={{ width: 40, height: 40, borderRadius: 20, background: "#E8E8ED" }} />
                        <Bar w={190 - i * 18} />
                        <Bar w={110} />
                        <div style={{ marginLeft: "auto", background: bg, color, borderRadius: 999, padding: "8px 20px", fontSize: 22, fontWeight: 600 }}>{label}</div>
                      </div>
                    </Appear>
                  ))}
                </div>
              </>
            )}
          </div>
        </Appear>
      </div>
    </div>
  );
};

export const WireToUi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mix = interpolate(frame, [fps * 2, fps * 3], [0, 1], { easing: theme.ease.inOut, ...clamp });
  return (
    <div style={{ position: "relative", width: 1000, height: 540 }}>
      <Appear delay={0.4} style={{ position: "absolute", inset: 0 }}>
        <div style={{ ...card(apple.light), height: "100%", position: "relative", borderStyle: "dashed", borderWidth: 3 }}>
          {[
            [0, 0, 210, 540], [246, 36, 420, 44], [246, 110, 718, 80], [246, 208, 718, 80], [246, 306, 718, 80], [246, 404, 718, 80],
          ].map(([x, y, w, h], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 14, background: "#E8E8ED" }} />
          ))}
        </div>
      </Appear>
      <div style={{ position: "absolute", inset: 0, opacity: mix, transform: `scale(${0.97 + mix * 0.03})` }}>
        <AppScreen delay={1.6} />
      </div>
    </div>
  );
};

// Illustrative snippet, not the real Ultra source.
const code = [
  "async def screen_name(customer):",
  "    matches = await search_agent.find(customer)",
  "    scored = match_agent.score(customer, matches)",
  "    summary = summary_agent.explain(scored)",
  "    return ReviewCase(scored, summary)",
];

export const CodeAndUi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const typed = interpolate(frame, [fps * 0.6, fps * 4], [0, code.join("").length], { easing: theme.ease.inOut, ...clamp });
  let used = 0;
  return (
    <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
      <Appear delay={0.3} style={{ width: 940, height: 420 }}>
        <div style={{ ...card(apple.dark), height: "100%", padding: 44, textAlign: "left", fontFamily: "Consolas, monospace", fontSize: 31, lineHeight: 2.1, whiteSpace: "pre" }}>
          {code.map((line, i) => {
            const shown = Math.max(0, Math.round(typed - used));
            used += line.length;
            return (
              <div key={line} style={{ height: 65, color: i === 0 ? "#FF7AB2" : "#D7F2FF" }}>{line.slice(0, shown)}</div>
            );
          })}
        </div>
      </Appear>
      <AppScreen delay={1.4} scale={0.7} />
    </div>
  );
};

export const Testing: React.FC<{ tone: Tone }> = ({ tone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fixed = spring({ frame: frame - fps * 3, fps, config: theme.spring.bouncy });
  return (
    <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
      <AppScreen delay={0.4} scale={0.8} />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {["Screening flow tested", "Code reviewed", "Features validated"].map((label, i) => (
          <Appear key={label} delay={0.9 + i * 0.5} style={{ width: 560, height: 100 }}>
            <div style={{ ...card(tone), height: "100%", display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 32, fontWeight: 600 }}>
              <div style={{ ...center, width: 48, height: 48, borderRadius: 24, background: apple.green, color: "#FFFFFF" }}>✓</div>
              {label}
            </div>
          </Appear>
        ))}
        <Appear delay={2.4} style={{ width: 560, height: 100 }}>
          <div style={{ ...card(tone), height: "100%", display: "flex", alignItems: "center", gap: 24, padding: "0 30px", fontSize: 32, fontWeight: 600 }}>
            <div style={{ ...center, width: 48, height: 48, borderRadius: 24, background: fixed > 0.5 ? apple.green : "#FF9F0A", color: "#FFFFFF", transform: `scale(${1 + Math.sin(Math.min(1, fixed) * Math.PI) * 0.3})` }}>
              {fixed > 0.5 ? "✓" : "!"}
            </div>
            {fixed > 0.5 ? "Issue resolved" : "Issue found"}
          </div>
        </Appear>
      </div>
    </div>
  );
};

export const LaptopApp: React.FC = () => {
  const open = usePop(0.4);
  return (
    <div style={{ ...rise(open, 100), width: 900 }}>
      <div style={{ ...center, width: 900, height: 516, borderRadius: 30, background: "#1D1D1F" }}>
        <AppScreen delay={0.9} scale={0.864} />
      </div>
      <div style={{ width: 1060, height: 28, marginLeft: -80, borderRadius: "4px 4px 28px 28px", background: "linear-gradient(#D6D6DB, #9A9AA0)" }} />
    </div>
  );
};
