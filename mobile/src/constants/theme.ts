export const COLORS = {
  primary: "#0F172A", // Deep Slate / SaaS Blue
  secondary: "#6366F1", // Indigo Accent (Modern Stripe feel)
  accent: "#8B5CF6", // Violet 500
  background: "#F8FAFC", // Ultra Light Gray BG
  surface: "#FFFFFF",
  error: "#F43F5E", // Soft Rose
  success: "#10B981", // Modern Emerald
  warning: "#F59E0B", // Amber
  text: "#0F172A", // Deep Slate
  textLight: "#64748B", // Slate 500
  textExtraLight: "#94A3B8", // Slate 400
  border: "#E2E8F0", // Slate 200
  glass: "rgba(255, 255, 255, 0.7)",
  glassDark: "rgba(15, 23, 42, 0.04)",
  gradient: ["#0F172A", "#334155"] as const, // Slate Gradient
  indigoGradient: ["#6366F1", "#4F46E5"] as const,
};

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const SHADOWS = {
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  glass: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  }
};

export const TYPOGRAPHY = {
  h1: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: "700", letterSpacing: -0.5 },
  h3: { fontSize: 20, fontWeight: "600" },
  subtitle: { fontSize: 16, fontWeight: "500", color: COLORS.textLight },
  body: { fontSize: 14, fontWeight: "400", lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: "500", color: COLORS.textExtraLight },
};
