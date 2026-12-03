import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        espresso: "#3D2B20", // Dark Brown — footer, contrast, primary CTA
        mocha: "#75543D", // headings
        caramel: "#B99A75", // limited accent
        beige: "#E8DCCB", // secondary sections & cards
        cream: "#FAF7F1", // main background
        sand: "#F1E9DD", // soft tint between cream and beige
        ink: "#4A3A2F", // body text
        muted: "#7D6A5B",
        line: "#E2D5C3",
      },
      fontFamily: {
        serif: ['"Playfair Display Variable"', "Georgia", "serif"],
        sans: ['"DM Sans Variable"', "system-ui", "sans-serif"],
        hand: ['"Caveat"', "cursive"],
      },
      fontSize: {
        hero: ["clamp(2.75rem, 1.6rem + 3.6vw, 4.75rem)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        h2: ["clamp(2rem, 1.55rem + 1.4vw, 2.75rem)", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
        h3: ["clamp(1.375rem, 1.2rem + .6vw, 1.75rem)", { lineHeight: "1.2" }],
      },
      maxWidth: { container: "1240px" },
      borderRadius: { card: "16px" },
      boxShadow: {
        soft: "0 1px 2px rgba(61,43,32,.04), 0 8px 24px -12px rgba(61,43,32,.18)",
        lift: "0 2px 4px rgba(61,43,32,.05), 0 18px 40px -18px rgba(61,43,32,.35)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { "fade-up": "fade-up .7s cubic-bezier(.2,.7,.2,1) both" },
    },
  },
  plugins: [typography],
} satisfies Config;
