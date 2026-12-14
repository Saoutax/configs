# @saoutax/config

个人前端共享配置预设，提供 `oxlint`、`oxfmt` 与 `TypeScript` 配置。

## 安装

```bash
pnpm add -D @saoutax/config oxlint oxlint-tsgolint oxfmt typescript
```

> `oxlint`、`oxlint-tsgolint`、`oxfmt`、`typescript` 均为可选 `peerDependencies`，按项目实际需要安装即可。

## 使用方法

### Oxlint

`@saoutax/config/oxlint` 默认开启 `options: { typeAware: true }`，需配合 `oxlint-tsgolint` 使用。

```ts
// oxlint.config.ts
import { oxlintConfig } from '@saoutax/config/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig({
    ...oxlintConfig,
    ignorePatterns: ['dist/**'],
});
```

如不需要类型感知检查（或未安装 `oxlint-tsgolint`），可手动覆盖 `options`：

```ts
// oxlint.config.ts
import { oxlintConfig } from '@saoutax/config/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig({
    ...oxlintConfig,
    options: {
        ...oxlintConfig.options,
        typeAware: false,
    },
});
```

### Oxfmt

```ts
// oxfmt.config.ts
import { oxfmtConfig } from '@saoutax/config/oxfmt';
import { defineConfig } from 'oxfmt';

export default defineConfig({
    ...oxfmtConfig,
    ignorePatterns: ['dist/**'],
});
```

### TypeScript

```json
{
    "extends": "@saoutax/config/tsconfig",
    "compilerOptions": {
        "noEmit": true
    },
    "include": ["src"]
}
```
