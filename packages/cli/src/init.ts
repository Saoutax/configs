import { lstat, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createTemplates } from './templates.js';

export interface InitOptions {
    cwd?: string;
    force?: boolean;
    typeAware?: boolean;
    dryRun?: boolean;
}

export interface InitResult {
    written: string[];
    skipped: string[];
}

const hasErrorCode = (error: unknown, code: string): boolean =>
    error instanceof Error && 'code' in error && error.code === code;

const pathExists = async (filePath: string): Promise<boolean> => {
    try {
        await lstat(filePath);
        return true;
    } catch (error) {
        if (hasErrorCode(error, 'ENOENT')) {
            return false;
        }
        throw error;
    }
};

/**
 * Scaffold `@saoutax/config` files into a target directory.
 *
 * @param options Scaffold options. The target directory must already exist.
 * @returns Lists of written and skipped relative file paths.
 */
export const initConfigs = async (options: InitOptions = {}): Promise<InitResult> => {
    const cwd = resolve(options.cwd ?? process.cwd());
    const force = options.force ?? false;
    const typeAware = options.typeAware ?? true;
    const dryRun = options.dryRun ?? false;

    if (!(await stat(cwd)).isDirectory()) {
        throw new Error(`Target path is not a directory: ${cwd}`);
    }

    const files = createTemplates({ typeAware });
    const written: string[] = [];
    const skipped: string[] = [];

    for (const file of files) {
        const targetPath = resolve(cwd, file.path);
        if (dryRun) {
            if (!force && (await pathExists(targetPath))) {
                skipped.push(file.path);
                continue;
            }
        } else {
            try {
                await writeFile(targetPath, file.content, {
                    encoding: 'utf8',
                    flag: force ? 'w' : 'wx',
                });
            } catch (error) {
                if (!force && hasErrorCode(error, 'EEXIST')) {
                    skipped.push(file.path);
                    continue;
                }
                throw error;
            }
        }

        written.push(file.path);
    }

    return { written, skipped };
};
