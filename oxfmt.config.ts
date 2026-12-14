import { oxfmtConfig } from '@saoutax/config/oxfmt';
import { defineConfig } from 'oxfmt';

export default defineConfig({
    ...oxfmtConfig,
    ignorePatterns: ['dist/**', 'fixtures/**', 'node_modules/**', 'pnpm-lock.yaml'],
});
