import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const DEV_SERVER_PORT = 5173;

export default defineConfig({
  plugins: [react()],
  server: {
    port: DEV_SERVER_PORT,
    host: true, // binds 0.0.0.0 so LAN devices can reach the dev server, matching apps/backend/src/main.ts
  },
});
