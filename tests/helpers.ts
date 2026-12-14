import { execFileSync } from 'node:child_process';

export interface CommandResult {
    status: number;
    output: string;
}

const getExecErrorFields = (error: unknown): CommandResult => {
    if (typeof error !== 'object' || error === null) {
        return { status: 1, output: '' };
    }

    const status = 'status' in error && typeof error.status === 'number' ? error.status : 1;
    const stdout = 'stdout' in error && typeof error.stdout === 'string' ? error.stdout : '';
    const stderr = 'stderr' in error && typeof error.stderr === 'string' ? error.stderr : '';
    return { status, output: `${stdout}${stderr}` };
};

/**
 * Execute a Node.js script synchronously and capture its exit code and combined output.
 *
 * @param scriptPath Absolute path to the script entry.
 * @param args CLI arguments passed to the script.
 * @param cwd Working directory.
 * @returns Exit status and combined stdout/stderr output.
 */
export const runNodeBin = (scriptPath: string, args: string[], cwd: string): CommandResult => {
    try {
        const stdout = execFileSync(process.execPath, [scriptPath, ...args], {
            cwd,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        return { status: 0, output: stdout };
    } catch (error) {
        return getExecErrorFields(error);
    }
};
