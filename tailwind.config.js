/** @type {import('tailwindcss').Config} */

// پالت رنگی تالار حراج (نارنجی + سرمه‌ای) روی نام‌های رنگ Tailwind نگاشت شده تا
// تمام صفحات موجود بدون تغییر در کلاس‌ها، ظاهر جدید را بگیرند.
const orange = {
  50: "#FFF8F0",
  100: "#FFF3E5",
  200: "#FFD9B0",
  300: "#FFC283",
  400: "#FFAD50",
  500: "#FF9828",
  600: "#EF7D00",
  700: "#B86800",
  800: "#8A5300",
  900: "#5C3A2E",
};

const ink = {
  50: "#FAFAFC",
  100: "#F1F1F5",
  200: "#E9E9EF",
  300: "#D5D6E0",
  400: "#9A9CAB",
  500: "#6F7180",
  600: "#5A5C6B",
  700: "#454A78",
  800: "#2F2F38",
  900: "#23242C",
  950: "#17181E",
};

const red = {
  50: "#FDECEF",
  100: "#FADADF",
  200: "#F5B5BE",
  300: "#EF8A98",
  400: "#E95A6D",
  500: "#E41C38",
  600: "#E41C38",
  700: "#C4152E",
  800: "#9F1239",
  900: "#7F0F2E",
};

const green = {
  50: "#F0FAF5",
  100: "#E5F7EE",
  200: "#BFEBD5",
  300: "#8EDDB8",
  400: "#4CC68C",
  500: "#00A85B",
  600: "#00A85B",
  700: "#00864A",
  800: "#006838",
  900: "#004D2A",
};

const blue = {
  50: "#EBF3FA",
  100: "#D6E7F5",
  200: "#B0D0EA",
  300: "#85B5DB",
  400: "#5C9AC9",
  500: "#337AB7",
  600: "#337AB7",
  700: "#2A6497",
  800: "#204E77",
  900: "#173A58",
};

const navy = {
  50: "#EDEEF6",
  100: "#DDDFEE",
  200: "#BCC0DD",
  300: "#8E94C0",
  400: "#6169A0",
  500: "#454A78",
  600: "#3A3E69",
  700: "#2E3159",
  800: "#25274A",
  900: "#1C1E38",
};

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: orange,
        yellow: orange,
        amber: orange,
        orange,
        neutral: ink,
        gray: ink,
        slate: ink,
        zinc: ink,
        stone: ink,
        dark: ink,
        red,
        rose: red,
        green,
        emerald: green,
        lime: green,
        blue,
        sky: blue,
        indigo: navy,
        violet: navy,
        purple: navy,
        navy,
        financial: {
          green: "#00A85B",
          greenLight: "#E5F7EE",
          greenDark: "#006838",
          red: "#E41C38",
          redLight: "#FDECEF",
          redDark: "#9F1239",
        },
      },
      fontFamily: {
        sans: [
          "A Iranian Sans",
          "IRANSans",
          "Vazirmatn",
          "Tahoma",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        talar: "0 6px 20px rgba(46,49,89,.07)",
        "talar-sm": "0 2px 8px rgba(46,49,89,.05)",
      },
    },
  },
  plugins: [],
};
