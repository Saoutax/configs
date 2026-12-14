import type { OxfmtConfig } from 'oxfmt';

export const oxfmtConfig: OxfmtConfig = {
    printWidth: 100,
    tabWidth: 4,
    useTabs: false,
    semi: true,
    singleQuote: true,
    quoteProps: 'as-needed',
    trailingComma: 'all',
    bracketSpacing: true,
    arrowParens: 'avoid',
    endOfLine: 'lf',
    insertFinalNewline: true,
    objectWrap: 'preserve',
    experimentalOperatorPosition: 'end',
    proseWrap: 'preserve',
    embeddedLanguageFormatting: 'auto',
    htmlWhitespaceSensitivity: 'css',
    singleAttributePerLine: false,
    vueIndentScriptAndStyle: false,
    sortImports: {
        newlinesBetween: false,
    },
    sortPackageJson: {
        sortScripts: true,
    },
    jsdoc: false,
    overrides: [
        {
            files: ['**/*.json', '**/*.yaml', '**/*.yml'],
            options: {
                tabWidth: 2,
            },
        },
    ],
};

export default oxfmtConfig;
