import { oxlintConfig } from '@saoutax/config/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig({
    ...oxlintConfig,
    ignorePatterns: ['dist/**', 'fixtures/**', 'node_modules/**'],
});
