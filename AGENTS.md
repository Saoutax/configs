# AGENTS.md

## 1. 语言约定

- **代码注释与 JSDoc**：英文。
- **文档**（`AGENTS.md`、各 `README.md`）：简体中文。
- **Git 提交信息**：英文 Conventional Commits。
- **代码符号与配置键名**：英文。

## 2. 仓库架构与边界

`configs` 是基于 pnpm workspace 的个人前端共享配置 Monorepo：

- `packages/config`（`@saoutax/config`）：共享配置预设包，提供 `./oxlint`、`./oxfmt`、`./tsconfig`（及 `./tsconfig.json`）导出。
    - 保持零运行时 `dependencies`，`oxlint`、`oxlint-tsgolint`、`oxfmt`、`typescript` 声明在可选 `peerDependencies`。
    - 导出的 `oxlintConfig` 与 `oxfmtConfig` 保持纯净，不内置 `ignorePatterns`。
    - 通过 `tsdown` 构建 ESM 与 `.d.mts` 产物，并启用 `publint` 校验导出合规性。
- `packages/cli`（`@saoutax/config-cli`，命令 `saoutax-config`）：零运行时依赖脚手架，仅使用 Node.js 内置模块，在目标项目中生成 `oxlint.config.ts`、`oxfmt.config.ts`、`tsconfig.json`、`.editorconfig`（默认跳过已有文件，`--force` 覆盖）。
- `fixtures/basic`：私有消费测试项目，通过 `"@saoutax/config": "workspace:*"` 真实消费构建产物。
- `tests/`：Vitest 测试套件，覆盖导出契约、真实 CLI 正向/负向拦截（含 type-aware 与 `jsdoc`）及 CLI 行为。

## 3. 开发规范

- **包管理器与依赖**：仅使用 `pnpm`（禁用 `npm` / `yarn`）；安装依赖使用 `pnpm add`，严禁手写猜测版本号；禁止手动编辑 `dist/`。
- **产物与导出校验**：修改构建或依赖前须核对 `node_modules` 实际类型定义与构建产物后缀，确保 `package.json` `exports` 与真实产物一致。
- **同步更新文档**：变更公开导出、规则集、CLI 选项或脚本后，须同步更新对应的简体中文 `README.md`。

## 4. 交付门禁

宣称完成或提交前须通过全量门禁（已串联 `build`、`typecheck`、`lint`、`format:check` 与 `test`；格式不符可先运行 `pnpm format`）：

```sh
pnpm check
```

## 5. Git 工作流

- **显式触发**：仅在用户明确要求时执行 `git commit`（须先通过 `pnpm check`）；**未经用户明确要求，严禁 `git push`**。
- **安全暂存**：提交前先检查 `git status`，仅暂存本次任务相关文件；存在无关改动时禁止 `git add -A` / `git add .`。
- **Commit Message**：英文 Conventional Commits（`scope` 选用 `config`、`cli`、`fixture`、`tests`、`ci`、`deps`、`docs`，无合适范围可省略）。
- **禁止破坏性操作**：严禁 `--no-verify`、`reset --hard`、`push --force`。
