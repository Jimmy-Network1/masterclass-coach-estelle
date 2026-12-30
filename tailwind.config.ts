import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf8f1",
          100: "#faeedb",
          200: "#f4dab5",
          300: "#ecbf85",
          400: "#e29d53",
          500: "#db822f",
          600: "#cd6a24",
          700: "#aa5120",
          800: "#884121",
          900: "#6e371d",
          950: "#3b1b0d",
        },
      },
    },
  },
  plugins: [],
};

export default config;
