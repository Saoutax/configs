import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import defaultOxfmtConfig, { oxfmtConfig } from '@saoutax/config/oxfmt';
import defaultOxlintConfig, { oxlintConfig } from '@saoutax/config/oxlint';
import { describe, expect, it } from 'vitest';
import { runNodeBin } from './helpers.js';

const repoRoot = resolve(import.meta.dirname, '..');
const fixtureDir = resolve(repoRoot, 'fixtures', 'basic');
const oxlintBin = resolve(repoRoot, 'node_modules', 'oxlint', 'bin', 'oxlint');
const oxfmtBin = resolve(repoRoot, 'node_modules', 'oxfmt', 'bin', 'oxfmt');

describe('@saoutax/config exports', () => {
    it('exports oxfmtConfig as both named and default export with expected options', () => {
        expect(defaultOxfmtConfig).toBe(oxfmtConfig);
        expect(oxfmtConfig).toMatchObject({
            tabWidth: 4,
            useTabs: false,
            endOfLine: 'lf',
            singleQuote: true,
            semi: true,
            printWidth: 100,
            trailingComma: 'all',
        });
        expect(oxfmtConfig.ignorePatterns).toBeUndefined();
    });

    it('exports oxlintConfig as both named and default export with expected rules', () => {
        expect(defaultOxlintConfig).toBe(oxlintConfig);
        expect(oxlintConfig.plugins).toEqual([
            'typescript',
            'unicorn',
            'import',
            'vitest',
            'jsdoc',
        ]);
        expect(oxlintConfig.categories).toEqual({
            correctness: 'error',
            suspicious: 'warn',
        });
        expect(oxlintConfig.options).toEqual({
            typeAware: true,
        });
        expect(oxlintConfig.rules).toMatchObject({
            curly: ['error', 'all'],
            'func-style': ['error', 'expression'],
            'prefer-object-has-own': 'error',
            'sort-imports': ['error', { ignoreDeclarationSort: true, ignoreCase: true }],
            'import/no-duplicates': ['error', { preferInline: true }],
            'typescript/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
            'typescript/explicit-module-boundary-types': 'error',
            'typescript/no-deprecated': 'warn',
            'typescript/prefer-nullish-coalescing': 'error',
            'unicorn/prefer-module': 'error',
            'unicorn/prefer-modern-dom-apis': 'error',
            'jsdoc/check-tag-names': 'error',
        });
        expect(oxlintConfig.ignorePatterns).toBeUndefined();
    });

    it('exports tsconfig preset with expected compilerOptions', async () => {
        const tsconfigPath = fileURLToPath(import.meta.resolve('@saoutax/config/tsconfig'));
        const content = await readFile(tsconfigPath, 'utf8');
        const parsed: unknown = JSON.parse(content);

        expect(parsed).toMatchObject({
            compilerOptions: {
                target: 'ESNext',
                lib: ['ESNext'],
                module: 'NodeNext',
                moduleResolution: 'NodeNext',
                moduleDetection: 'force',
                strict: true,
                noUncheckedIndexedAccess: true,
                noImplicitOverride: true,
                noUncheckedSideEffectImports: true,
                erasableSyntaxOnly: true,
                verbatimModuleSyntax: true,
                isolatedModules: true,
                newLine: 'lf',
                skipLibCheck: true,
            },
        });
    });
});

describe('fixtures/basic integration', () => {
    it('passes oxlint and oxfmt --check on valid fixture code', () => {
        const lintResult = runNodeBin(oxlintBin, [], fixtureDir);
        expect(lintResult.status).toBe(0);

        const formatResult = runNodeBin(oxfmtBin, ['--check', '.'], fixtureDir);
        expect(formatResult.status).toBe(0);
    });

    it('rejects code violating oxlint rules (including type-aware and jsdoc) and oxfmt style', async () => {
        const tempDir = await mkdtemp(join(tmpdir(), 'saoutax-config-test-'));

        try {
            const badTsconfig = join(tempDir, 'tsconfig.json');
            await writeFile(
                badTsconfig,
                JSON.stringify({
                    compilerOptions: {
                        target: 'ES2022',
                        module: 'ESNext',
                        moduleResolution: 'Bundler',
                        strict: true,
                        noEmit: true,
                    },
                    include: ['bad-lint.ts'],
                }),
                'utf8',
            );

            const badLintFile = join(tempDir, 'bad-lint.ts');
            await writeFile(
                badLintFile,
                [
                    '/**',
                    ' * @unknownTag invalid jsdoc tag',
                    ' */',
                    'export function greet(name: string | undefined) {',
                    '    const label = name || "world";',
                    '    if (label) return `hi ${label}`;',
                    '    return "bye";',
                    '}',
                    '',
                ].join('\n'),
                'utf8',
            );

            const lintResult = runNodeBin(
                oxlintBin,
                [
                    '-c',
                    join(fixtureDir, 'oxlint.config.ts'),
                    '--tsconfig',
                    badTsconfig,
                    badLintFile,
                ],
                fixtureDir,
            );
            expect(lintResult.status).not.toBe(0);
            expect(lintResult.output).toContain('func-style');
            expect(lintResult.output).toContain('curly');
            expect(lintResult.output).toContain('explicit-module-boundary-types');
            expect(lintResult.output).toContain('prefer-nullish-coalescing');
            expect(lintResult.output).toContain('check-tag-names');

            const formatResult = runNodeBin(
                oxfmtBin,
                ['-c', join(fixtureDir, 'oxfmt.config.ts'), '--check', badLintFile],
                fixtureDir,
            );
            expect(formatResult.status).not.toBe(0);
        } finally {
            await rm(tempDir, { recursive: true, force: true });
        }
    });
});
