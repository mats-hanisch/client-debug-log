import { defineConfig } from 'tsup';


export default defineConfig([
    // core (Node.js)
    {
        entry: ['src/core/index.ts'],
        format: ['esm', 'cjs'],
        platform: 'node',
        target: 'node18',
        tsconfig: 'tsconfig.core.json',
        outDir: 'dist',
        sourcemap: true,
        splitting: false,
        dts: true,
        shims: true,
        clean: true
    },
    // web (browser)
    {
        entry: ["src/web/index.ts"],
        format: ["iife"],
        platform: "browser",
        outDir: "dist/web",
        sourcemap: true,
        splitting: false,
        dts: false,
        minify: true
    },
]);
