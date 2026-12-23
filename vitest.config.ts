import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    // Pool VM: di Windows pool bawaan (forks/threads) kadang gagal dengan "Cannot read properties of undefined (reading 'config')"
    // (modul vitest dimuat ganda). vmForks stabil dan cukup untuk uji murni ini.
    pool: "vmForks",
  },
});
