// Colors for the light, Apple-style version. Easings and springs come from ../theme.
export const apple = {
  light: { bg: "#F5F5F7", surface: "#FFFFFF", ink: "#1D1D1F", dim: "#6E6E73", line: "#D2D2D7" },
  dark: { bg: "#000000", surface: "#161617", ink: "#F5F5F7", dim: "#A1A1A6", line: "#38383C" },
  blue: "#0071E3",
  green: "#30B158",
  gradient: "linear-gradient(95deg, #0071E3 0%, #7D4CDB 55%, #E0407B 100%)",
} as const;

export type Tone = typeof apple.light | typeof apple.dark;
