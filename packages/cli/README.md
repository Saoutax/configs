# @saoutax/config-cli

零运行时依赖的脚手架 CLI，用于在项目中一键生成 `@saoutax/config` 配套配置文件（`oxlint.config.ts`、`oxfmt.config.ts`、`tsconfig.json` 与 `.editorconfig`）。

## 使用方法

```bash
pnpm dlx @saoutax/config-cli init
```

### 选项说明

- `--cwd <dir>` — 指定已存在的目标目录（默认为当前工作目录）。
- `--force` — 覆盖已存在的配置文件（默认跳过已有文件）。
- `--no-type-aware` — 生成关闭 `typeAware` 的 `oxlint.config.ts`。
- `--dry-run` — 仅预览将要创建或跳过的文件，不实际写入磁盘。
- `-h, --help` — 显示帮助信息。
