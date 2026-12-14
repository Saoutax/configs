# configs

基于 pnpm workspace 管理的个人前端共享配置 Monorepo。

## 包含的包

- [`@saoutax/config`](./packages/config) — 共享的 `oxlint`、`oxfmt` 与 `tsconfig` 配置预设。
- [`@saoutax/config-cli`](./packages/cli) — 零依赖脚手架 CLI（`saoutax-config`），一键初始化 `@saoutax/config` 配置文件。

## 本地开发

```bash
pnpm install
pnpm check
```

自动修复：

```bash
pnpm lint:fix
pnpm format
```
