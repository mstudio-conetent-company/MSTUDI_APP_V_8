import { ThemePalette } from "../types";

export interface ColorScheme {
  primary: string;
  primaryBg: string;
  primaryText: string;
  surfaceContainer: string;
  surfaceElevated: string;
  accentBadge: string;
  highlightYellow: string;
  highlightTeal: string;
  highlightPurple: string;
  highlightCoral: string;
  cardBorder: string;
}

export const PALETTES: Record<ThemePalette, { light: ColorScheme; dark: ColorScheme }> = {
  teal: {
    light: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm border border-[#b4e61d]/20",
      primaryBg: "bg-zinc-100",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-100/90",
      surfaceElevated: "bg-white",
      accentBadge: "bg-[#b4e61d]/20 text-zinc-900 border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/20 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-200/90 text-purple-950",
      highlightCoral: "bg-rose-200/90 text-rose-950",
      cardBorder: "border-zinc-200"
    },
    dark: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm",
      primaryBg: "bg-zinc-950",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-900/90",
      surfaceElevated: "bg-zinc-900",
      accentBadge: "bg-[#b4e61d]/20 text-[#b4e61d] border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-500/30 text-white border-b-2 border-purple-400",
      highlightCoral: "bg-rose-500/30 text-white border-b-2 border-rose-400",
      cardBorder: "border-zinc-800"
    }
  },
  peach: {
    light: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm border border-[#b4e61d]/20",
      primaryBg: "bg-zinc-100",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-100/90",
      surfaceElevated: "bg-white",
      accentBadge: "bg-[#b4e61d]/20 text-zinc-900 border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/20 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-200/90 text-purple-950",
      highlightCoral: "bg-rose-200/90 text-rose-950",
      cardBorder: "border-zinc-200"
    },
    dark: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm",
      primaryBg: "bg-zinc-950",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-900",
      surfaceElevated: "bg-zinc-900",
      accentBadge: "bg-[#b4e61d]/20 text-[#b4e61d] border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-500/30 text-white border-b-2 border-purple-400",
      highlightCoral: "bg-rose-500/30 text-white border-b-2 border-rose-400",
      cardBorder: "border-zinc-800"
    }
  },
  violet: {
    light: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm border border-[#b4e61d]/20",
      primaryBg: "bg-zinc-100",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-100/90",
      surfaceElevated: "bg-white",
      accentBadge: "bg-[#b4e61d]/20 text-zinc-900 border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/20 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-200/90 text-purple-950",
      highlightCoral: "bg-rose-200/90 text-rose-950",
      cardBorder: "border-zinc-200"
    },
    dark: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm",
      primaryBg: "bg-zinc-950",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-900",
      surfaceElevated: "bg-zinc-900",
      accentBadge: "bg-[#b4e61d]/20 text-[#b4e61d] border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-500/30 text-white border-b-2 border-purple-400",
      highlightCoral: "bg-rose-500/30 text-white border-b-2 border-rose-400",
      cardBorder: "border-zinc-800"
    }
  },
  forest: {
    light: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm border border-[#b4e61d]/20",
      primaryBg: "bg-zinc-100",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-100/90",
      surfaceElevated: "bg-white",
      accentBadge: "bg-[#b4e61d]/20 text-zinc-900 border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/20 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-200/90 text-purple-950",
      highlightCoral: "bg-rose-200/90 text-rose-950",
      cardBorder: "border-zinc-200"
    },
    dark: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm",
      primaryBg: "bg-zinc-950",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-900",
      surfaceElevated: "bg-zinc-900",
      accentBadge: "bg-[#b4e61d]/20 text-[#b4e61d] border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-500/30 text-white border-b-2 border-purple-400",
      highlightCoral: "bg-rose-500/30 text-white border-b-2 border-rose-400",
      cardBorder: "border-zinc-800"
    }
  },
  monet: {
    light: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm border border-[#b4e61d]/20",
      primaryBg: "bg-zinc-100",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-100/90",
      surfaceElevated: "bg-white",
      accentBadge: "bg-[#b4e61d]/20 text-zinc-900 border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/20 text-zinc-900 border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-200/90 text-purple-950",
      highlightCoral: "bg-rose-200/90 text-rose-950",
      cardBorder: "border-zinc-200"
    },
    dark: {
      primary: "bg-[#b4e61d] hover:bg-[#a2d60f] text-zinc-950 font-extrabold shadow-sm",
      primaryBg: "bg-zinc-950",
      primaryText: "text-[#b4e61d]",
      surfaceContainer: "bg-zinc-900",
      surfaceElevated: "bg-zinc-900",
      accentBadge: "bg-[#b4e61d]/20 text-[#b4e61d] border-[#b4e61d]/40 font-bold",
      highlightYellow: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightTeal: "bg-[#b4e61d]/30 text-white border-b-2 border-[#b4e61d]",
      highlightPurple: "bg-purple-500/30 text-white border-b-2 border-purple-400",
      highlightCoral: "bg-rose-500/30 text-white border-b-2 border-rose-400",
      cardBorder: "border-zinc-800"
    }
  }
};

