import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15251f",
        forest: "#19372b",
        gold: "#c6a46a",
        cream: "#f4f0e8",
      },
      fontFamily: { sans: ["Arial", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
