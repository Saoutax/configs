#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { initConfigs } from './init.js';

const helpText = [
    'Usage: saoutax-config [init] [options]',
    '',
    'Scaffold @saoutax/config files (oxlint.config.ts, oxfmt.config.ts, tsconfig.json, .editorconfig).',
    '',
    'Options:',
    '  --cwd <dir>        Existing target directory (default: current working directory)',
    '  --force            Overwrite existing configuration files',
    '  --no-type-aware    Disable oxlint typeAware mode in generated oxlint.config.ts',
    '  --dry-run          Preview changes without writing files',
    '  -h, --help         Show this help message',
].join('\n');

const run = async (): Promise<void> => {
    const { values, positionals } = parseArgs({
        args: process.argv.slice(2),
        allowPositionals: true,
        options: {
            cwd: { type: 'string' },
            force: { type: 'boolean', default: false },
            'no-type-aware': { type: 'boolean', default: false },
            'dry-run': { type: 'boolean', default: false },
            help: { type: 'boolean', short: 'h', default: false },
        },
    });

    if (values.help) {
        console.log(helpText);
        return;
    }

    const [command] = positionals;
    if (command !== undefined && command !== 'init') {
        console.error(`Unknown command: ${command}\n\n${helpText}`);
        process.exitCode = 1;
        return;
    }

    const typeAware = !values['no-type-aware'];
    const result = await initConfigs({
        cwd: values.cwd,
        force: values.force,
        typeAware,
        dryRun: values['dry-run'],
    });

    const prefix = values['dry-run'] ? '[dry-run] ' : '';

    for (const file of result.written) {
        console.log(`${prefix}create ${file}`);
    }

    for (const file of result.skipped) {
        console.log(`${prefix}skip   ${file} (already exists)`);
    }

    const installPackages = typeAware
        ? '@saoutax/config oxlint oxlint-tsgolint oxfmt typescript'
        : '@saoutax/config oxlint oxfmt typescript';

    console.log(`\nNext step: pnpm add -D ${installPackages}`);
};

try {
    await run();
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
