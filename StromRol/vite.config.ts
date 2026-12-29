import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vite.dev/config/
export default defineConfig({
  base: "/",
  plugins: [react()],
  build: {
    outDir: "../docs", // Genera la build en la carpeta docs en el root del proyecto
    // `docs/` está fuera de la raíz del proyecto, así que Vite no lo vacía por
    // defecto (avisa por consola). Sin esto, cada build deja los bundles
    // anteriores con hash huérfanos en `docs/assets/`.
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Nombres estables sin hash: `docs/index.html` deja de cambiar en cada
        // build, así que las ramas ya no generan conflictos al fusionar.
        entryFileNames: "assets/app.js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
