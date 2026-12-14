export interface TemplateOptions {
    typeAware: boolean;
}

export interface GeneratedFile {
    path: string;
    content: string;
}

const createOxlintTemplate = (typeAware: boolean): string => {
    if (typeAware) {
        return [
            "import { oxlintConfig } from '@saoutax/config/oxlint';",
            "import { defineConfig } from 'oxlint';",
            '',
            'export default defineConfig({',
            '    ...oxlintConfig,',
            "    ignorePatterns: ['dist/**', 'node_modules/**'],",
            '});',
            '',
        ].join('\n');
    }

    return [
        "import { oxlintConfig } from '@saoutax/config/oxlint';",
        "import { defineConfig } from 'oxlint';",
        '',
        'export default defineConfig({',
        '    ...oxlintConfig,',
        '    options: {',
        '        ...oxlintConfig.options,',
        '        typeAware: false,',
        '    },',
        "    ignorePatterns: ['dist/**', 'node_modules/**'],",
        '});',
        '',
    ].join('\n');
};

const oxfmtTemplate = [
    "import { oxfmtConfig } from '@saoutax/config/oxfmt';",
    "import { defineConfig } from 'oxfmt';",
    '',
    'export default defineConfig({',
    '    ...oxfmtConfig,',
    "    ignorePatterns: ['dist/**', 'node_modules/**', 'pnpm-lock.yaml'],",
    '});',
    '',
].join('\n');

const tsconfigTemplate = [
    '{',
    '  "extends": "@saoutax/config/tsconfig",',
    '  "compilerOptions": {',
    '    "noEmit": true',
    '  },',
    '  "include": ["src"]',
    '}',
    '',
].join('\n');

const editorconfigTemplate = [
    'root = true',
    '',
    '[*]',
    'charset = utf-8',
    'end_of_line = lf',
    'indent_style = space',
    'indent_size = 4',
    'insert_final_newline = true',
    'trim_trailing_whitespace = true',
    '',
    '[*.{json,yaml,yml}]',
    'indent_size = 2',
    '',
    '[*.md]',
    'trim_trailing_whitespace = false',
    '',
].join('\n');

/**
 * Build the list of configuration files to scaffold for a project.
 *
 * @param options Template generation options.
 * @returns Generated file descriptors.
 */
export const createTemplates = (options: TemplateOptions): GeneratedFile[] => [
    {
        path: 'oxlint.config.ts',
        content: createOxlintTemplate(options.typeAware),
    },
    {
        path: 'oxfmt.config.ts',
        content: oxfmtTemplate,
    },
    {
        path: 'tsconfig.json',
        content: tsconfigTemplate,
    },
    {
        path: '.editorconfig',
        content: editorconfigTemplate,
    },
];
