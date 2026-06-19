import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { viteStaticCopy } from "vite-plugin-static-copy"

export default defineConfig({
  plugins: [
    react(),
    // Package the core Pyodide runtime offline so Python tracing never depends
    // on a network fetch. Only the loader, wasm, stdlib, and lock file are
    // copied — source maps and type declarations are excluded.
    viteStaticCopy({
      targets: [
        { src: "node_modules/pyodide/pyodide.mjs", dest: "pyodide", rename: { stripBase: true } },
        { src: "node_modules/pyodide/pyodide.asm.mjs", dest: "pyodide", rename: { stripBase: true } },
        { src: "node_modules/pyodide/pyodide.asm.wasm", dest: "pyodide", rename: { stripBase: true } },
        { src: "node_modules/pyodide/python_stdlib.zip", dest: "pyodide", rename: { stripBase: true } },
        { src: "node_modules/pyodide/pyodide-lock.json", dest: "pyodide", rename: { stripBase: true } },
      ],
    }),
  ],
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      input: {
        index: "index.html",
        fullscreen: "fullscreen.html",
        content: "src/content/contentApp.tsx",
        background: "src/background/serviceWorker.ts",
      },
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
})
