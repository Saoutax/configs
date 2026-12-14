---
name: release
description: >-
    Release and publish @saoutax/config or @saoutax/config-cli independently to npm via GitHub Actions trusted publishing.
    Use when the user asks to release, cut a version, bump versions, tag a release, or publish packages (发版、发布新版本、打 tag).
---

# Release

两个包采用**独立版本号**，推送对应 tag 会触发 [.github/workflows/release.yml](../../../.github/workflows/release.yml)，由 [scripts/verify-release-tag.sh](../../../scripts/verify-release-tag.sh) 校验后通过 npm Trusted Publishing 自动发布单个包：

- `@saoutax/config@X.Y.Z` → 发布 `packages/config`
- `@saoutax/config-cli@X.Y.Z` → 发布 `packages/cli`

## 流程

1. **检查状态与变更**
    - 运行 `git status` 确认工作区干净且在 `main` 分支。
    - 运行 `git tag --list --sort=-creatordate` 查看各包最近 tag，并用 `git log <last-tag>..HEAD --oneline -- packages/<dir>` 查看目标包的变更。
2. **确认发布范围与版本号**
    - 明确本次发布的包（`config`、`cli` 或两者），按 SemVer 建议版本号 `X.Y.Z`（首次发版可直接用当前 `0.1.0`），向用户确认。
3. **更新版本并验证**
    - 更新目标包 `packages/<dir>/package.json` 的 `version` 为 `X.Y.Z`（已是目标版本则跳过）。
    - 运行 `pnpm check`（确保 `build`、`publint`、`typecheck`、`lint`、`format:check`、`test` 全通过）。
4. **提交并打 Tag**
    - 有版本号改动时仅暂存目标 `package.json` 并提交（单包用 `chore(config): release vX.Y.Z` / `chore(cli): release vX.Y.Z`，双包用 `chore: release packages`）。
    - 为每个发布的包创建 tag：`git tag -a <package-name>@X.Y.Z -m "<package-name>@X.Y.Z"`。
5. **请求确认后推送**
    - 严禁未经用户明确确认执行 `git push`。
    - 获得用户确认后推送分支与 tag 触发 CI 发布：
        ```sh
        git push origin main
        git push origin <package-name>@X.Y.Z
        ```

## 约束

- 禁止本地 `npm publish`、禁止跳过 `pnpm check`、禁止 `--no-verify` 或 `--force`。
