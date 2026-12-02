import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        studio: "#08080D",
        lavender: "#9FA8DA",
      },
    },
  },
  plugins: [],
};

export default config;
