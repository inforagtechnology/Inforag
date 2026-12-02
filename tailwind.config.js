/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { ink: "#0A0A0A", paper: "#FFFFFF", mist: "#F5F5F5", accent: "#DA7844", accentDark: "#B2531F" },
      fontFamily: { sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"] },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: "translateY(14px)" }, to: { opacity: 1, transform: "none" } },
        marquee: { to: { transform: "translateX(-50%)" } },
      },
      animation: {
        fadeUp: "fadeUp .5s cubic-bezier(.22,.7,.2,1) both",
        marquee: "marquee 38s linear infinite",
        spinSlow: "spin 14s linear infinite",
      },
    },
  },
  plugins: [],
};
