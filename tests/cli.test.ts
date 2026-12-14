import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { initConfigs } from '@saoutax/config-cli';
import { describe, expect, it } from 'vitest';
import { runNodeBin } from './helpers.js';

const repoRoot = resolve(import.meta.dirname, '..');
const cliBin = resolve(repoRoot, 'packages', 'cli', 'dist', 'cli.mjs');
const expectedFiles = ['oxlint.config.ts', 'oxfmt.config.ts', 'tsconfig.json', '.editorconfig'];

const exists = async (filePath: string): Promise<boolean> => {
    try {
        await access(filePath);
        return true;
    } catch {
        return false;
    }
};

describe('@saoutax/config-cli', () => {
    it('scaffolds all config files and respects skip, force, and dryRun options', async () => {
        const tempDir = await mkdtemp(join(tmpdir(), 'saoutax-cli-api-'));

        try {
            const dryResult = await initConfigs({ cwd: tempDir, dryRun: true });
            expect(dryResult.written).toEqual(expectedFiles);
            expect(await exists(join(tempDir, 'oxlint.config.ts'))).toBe(false);

            const firstResult = await initConfigs({ cwd: tempDir });
            expect(firstResult.written).toEqual(expectedFiles);
            expect(firstResult.skipped).toEqual([]);

            await writeFile(join(tempDir, 'oxlint.config.ts'), '// custom\n', 'utf8');
            const drySkipResult = await initConfigs({ cwd: tempDir, dryRun: true });
            expect(drySkipResult).toEqual({ written: [], skipped: expectedFiles });

            const secondResult = await initConfigs({ cwd: tempDir });
            expect(secondResult.written).toEqual([]);
            expect(secondResult.skipped).toEqual(expectedFiles);
            expect(await readFile(join(tempDir, 'oxlint.config.ts'), 'utf8')).toBe('// custom\n');

            const forceResult = await initConfigs({
                cwd: tempDir,
                force: true,
                typeAware: false,
            });
            expect(forceResult.written).toEqual(expectedFiles);
            expect(await readFile(join(tempDir, 'oxlint.config.ts'), 'utf8')).toContain(
                'typeAware: false',
            );
        } finally {
            await rm(tempDir, { recursive: true, force: true });
        }
    });

    it('creates each file only once when init runs concurrently without force', async () => {
        const tempDir = await mkdtemp(join(tmpdir(), 'saoutax-cli-concurrent-'));

        try {
            const results = await Promise.all([
                initConfigs({ cwd: tempDir, typeAware: false }),
                initConfigs({ cwd: tempDir, typeAware: true }),
            ]);

            const written = results.flatMap(result => result.written);
            const skipped = results.flatMap(result => result.skipped);
            for (const file of expectedFiles) {
                expect(written.filter(path => path === file)).toHaveLength(1);
                expect(skipped.filter(path => path === file)).toHaveLength(1);
            }
        } finally {
            await rm(tempDir, { recursive: true, force: true });
        }
    });

    it('runs the CLI binary with init, --no-type-aware, --help, and unknown command', async () => {
        const tempDir = await mkdtemp(join(tmpdir(), 'saoutax-cli-bin-'));

        try {
            const helpResult = runNodeBin(cliBin, ['--help'], tempDir);
            expect(helpResult.status).toBe(0);
            expect(helpResult.output).toContain('Usage: saoutax-config');

            const initResult = runNodeBin(
                cliBin,
                ['init', '--cwd', tempDir, '--no-type-aware'],
                repoRoot,
            );
            expect(initResult.status).toBe(0);
            expect(initResult.output).toContain('create oxlint.config.ts');
            expect(await readFile(join(tempDir, 'oxlint.config.ts'), 'utf8')).toContain(
                'typeAware: false',
            );
            expect(await readFile(join(tempDir, 'tsconfig.json'), 'utf8')).toContain(
                '@saoutax/config/tsconfig',
            );
            expect(await readFile(join(tempDir, '.editorconfig'), 'utf8')).toContain(
                'indent_size = 4',
            );

            const unknownResult = runNodeBin(cliBin, ['unknown'], tempDir);
            expect(unknownResult.status).toBe(1);
            expect(unknownResult.output).toContain('Unknown command: unknown');
        } finally {
            await rm(tempDir, { recursive: true, force: true });
        }
    });

    it('rejects missing target directories and file paths in dry runs and writes', async () => {
        const tempDir = await mkdtemp(join(tmpdir(), 'saoutax-cli-target-'));

        try {
            const missing = join(tempDir, 'missing');
            const file = join(tempDir, 'file');
            await writeFile(file, '', 'utf8');

            for (const flags of [[], ['--dry-run']]) {
                const missingResult = runNodeBin(cliBin, ['--cwd', missing, ...flags], tempDir);
                expect(missingResult.status).toBe(1);
                expect(missingResult.output).toContain('ENOENT');

                const fileResult = runNodeBin(cliBin, ['--cwd', file, ...flags], tempDir);
                expect(fileResult.status).toBe(1);
                expect(fileResult.output).toContain('Target path is not a directory');
            }
        } finally {
            await rm(tempDir, { recursive: true, force: true });
        }
    });
});
