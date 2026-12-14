import { defineConfig } from 'tsdown';

export default defineConfig({
    entry: ['src/oxlint.ts', 'src/oxfmt.ts'],
    format: ['esm'],
    dts: true,
    clean: true,
    outDir: 'dist',
    publint: true,
});
