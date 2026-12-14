import { defineConfig } from 'tsdown';

export default defineConfig([
    {
        entry: ['src/index.ts'],
        format: ['esm'],
        dts: true,
        clean: true,
        outDir: 'dist',
    },
    {
        entry: ['src/cli.ts'],
        format: ['esm'],
        dts: false,
        clean: false,
        outDir: 'dist',
        publint: true,
    },
]);
