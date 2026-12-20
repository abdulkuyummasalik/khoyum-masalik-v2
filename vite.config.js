import path from "path"
import { fileURLToPath } from "node:url"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Pisahkan vendor besar agar cache browser lebih efektif & bundle utama lebih kecil
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run)\//.test(id)) return "react";
          // inti lucide (createLucideIcon dll) dipisah agar chunk ikon tidak saling-impor dengan entry
          if (id.includes("node_modules/lucide-react/dist/esm/") && !id.includes("/icons/") && !id.includes("dynamicIconImports")) return "lucide-core";
          if (id.includes("node_modules/gsap")) return "gsap";
          if (id.includes("node_modules/@firebase/auth") || id.includes("node_modules/firebase/auth")) return "firebase-auth";
          if (id.includes("node_modules/@firebase") || id.includes("node_modules/firebase")) return "firebase";
          return undefined;
        },
      },
    },
  },

})
