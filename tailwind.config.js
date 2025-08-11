/** @type {import('tailwindcss').Config} */
import withMT from "@material-tailwind/react/utils/withMT";

export default withMT({
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontSize: {
        "10px": "10px", // 사용자 정의 폰트 크기
      },
      colors: {
        black: {
          50: "#e5e5e5",
          100: "#cfcfcf",
          200: "#a8a8a8",
          300: "#7a7a7a",
          400: "#4d4d4d",
          500: "#212121", // 기준색
          600: "#1c1c1c",
          700: "#181818",
          800: "#141414",
          900: "#0f0f0f",
        },
        red: {
          50: "#ffebee",
          100: "#ffcdd2",
          200: "#ef9a9a",
          300: "#e57373",
          400: "#ef5350",
          500: "#e60012", // 사용자 정의 색상 (기준색)
          600: "#d32f2f",
          700: "#c62828",
          800: "#b71c1c",
          900: "#a00000",
        },
      },
      textColor: {
        DEFAULT: "black-500",
      },
      fontFamily: {
        sans: ["Pretendard", "sans-serif"],
      },
      animation: {
        fadeIn: "fadeIn 0.1s ease-out",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0", transform: "scale(0.8)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        glitch: {
          "0%": { "clip-path": "inset(20% 0 50% 0)" },
          "5%": { "clip-path": "inset(10% 0 60% 0)" },
          "10%": { "clip-path": "inset(15% 0 55% 0)" },
          "15%": { "clip-path": "inset(25% 0 35% 0)" },
          "20%": { "clip-path": "inset(30% 0 40% 0)" },
          "25%": { "clip-path": "inset(40% 0 20% 0)" },
          "30%": { "clip-path": "inset(10% 0 60% 0)" },
          "35%": { "clip-path": "inset(15% 0 55% 0)" },
          "40%": { "clip-path": "inset(25% 0 35% 0)" },
          "45%": { "clip-path": "inset(30% 0 40% 0)" },
          "50%": { "clip-path": "inset(20% 0 50% 0)" },
          "55%": { "clip-path": "inset(10% 0 60% 0)" },
          "60%": { "clip-path": "inset(15% 0 55% 0)" },
          "65%": { "clip-path": "inset(25% 0 35% 0)" },
          "70%": { "clip-path": "inset(30% 0 40% 0)" },
          "75%": { "clip-path": "inset(40% 0 20% 0)" },
          "80%": { "clip-path": "inset(20% 0 50% 0)" },
          "85%": { "clip-path": "inset(10% 0 60% 0)" },
          "90%": { "clip-path": "inset(15% 0 55% 0)" },
          "95%": { "clip-path": "inset(25% 0 35% 0)" },
          "100%": { "clip-path": "inset(30% 0 40% 0)" },
        },
        animation: {
          "glitch-after": "glitch var(--after-duration) infinite linear alternate-reverse",
          "glitch-before": "glitch var(--before-duration) infinite linear alternate-reverse",
        },
      },
    },
  },
  plugins: [require("@tailwindcss/container-queries"), require("@tailwindcss/forms")],
});
