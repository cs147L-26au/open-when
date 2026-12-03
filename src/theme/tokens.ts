// Design tokens copied from the Open When Figma file ("Foundations" page).
// Keep names in sync with Figma variables so designers and devs speak the same language.
import { Platform, TextStyle, ViewStyle } from "react-native";

export const colors = {
  bgCanvas: "#fbf6ee",
  bgSurface: "#fffdf9",
  bgSunken: "#f5ede3",
  bgInverse: "#0b3a3c",
  textPrimary: "#33241a",
  textSecondary: "#6b5444",
  textPlaceholder: "#9a8676",
  textAccent: "#9d5b3d",
  textLink: "#0b3a3c",
  textOnAction: "#fffdf9",
  actionPrimary: "#9d5b3d",
  actionSoft: "#eadbcb",
  actionDisabled: "#ddd0c3",
  borderDefault: "#ddd0c3",
  borderAccent: "#9d5b3d",
  iconDefault: "#33241a",
  iconMuted: "#9a8676",
  accentPistachio: "#ad9661",
  accentPistachioSoft: "#efeadb",
  accentChestnutSoft: "#f4e4db",
  envelope: "#ecdccb",
  danger: "#a63a2b",
  overlayScrim: "rgba(11, 58, 60, 0.55)",
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const fonts = {
  serifSemiBold: "Fraunces_600SemiBold",
  sans: "DMSans_400Regular",
  sansMedium: "DMSans_500Medium",
  sansSemiBold: "DMSans_600SemiBold",
  sansBold: "DMSans_700Bold",
  hand: "Caveat_400Regular",
} as const;

export const type = {
  h1: { fontFamily: fonts.serifSemiBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.serifSemiBold, fontSize: 22, lineHeight: 28 },
  h3: { fontFamily: fonts.sansSemiBold, fontSize: 18, lineHeight: 24 },
  bodyLarge: { fontFamily: fonts.sans, fontSize: 17, lineHeight: 26 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  button: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 20, letterSpacing: 0.2 },
  labelSmall: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 16 },
  caption: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: fonts.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.3 },
  // paddingHorizontal stops iOS from clipping Caveat’s slanted last letter.
  hand: { fontFamily: fonts.hand, fontSize: 24, lineHeight: 28, paddingHorizontal: 4 },
} satisfies Record<string, TextStyle>;

const shadow = (opacity: number, y: number, blur: number, elevation: number): ViewStyle =>
  Platform.select({
    ios: {
      shadowColor: colors.textPrimary,
      shadowOpacity: opacity,
      shadowOffset: { width: 0, height: y },
      shadowRadius: blur / 2,
    },
    default: { elevation },
  }) as ViewStyle;

export const shadows = {
  soft: shadow(0.1, 4, 16, 3),
  raised: shadow(0.18, 12, 32, 8),
};
