import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [process.env.VITEST ? null : react()].filter(Boolean),
  define: {
    "process.env": {
      REACT_APP_API_URL: "http://localhost:5000/api",
      REACT_APP_URL: "http://localhost:5000/",
    },
  },
});
