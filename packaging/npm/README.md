# Fundlix Suite · 工程工具箱

Two tasks are ready to start. Will they edit the same file? Check the work plans before handing them to two people or agents:

两项任务可以同时开工吗？先用随包案例查一下它们准备改哪些文件：

```sh
npx @fundlix/suite work --example
```

The `shared` list contains `src/store.mts`: the two plans both name that file. Coordinate who edits it, or change one plan before starting. This compares declared paths; it does not inspect a live checkout or predict a Git merge conflict.

输出的 `shared` 里有 `src/store.mts`，说明两个计划都列出了它。可以先指定由谁修改，再并行做其余部分。它比较的是计划里的路径，不是预判 Git 一定会冲突。

[Developer guide](https://fundlix.net/developers/suite/) · [中文开发文档](https://fundlix.net/zh-CN/developers/suite/) · [Use it in your project or CI](https://github.com/hpoenixf/fundlix-suite/blob/main/docs/project-checks.md)

Run checks without installing any Skills. To add selected Skills to a project, run `npx @fundlix/suite init` in its root. Node 22.x, 24.x or 26.11.1–26.x; no runtime npm dependencies or model keys.

工程证据（计划、提交、验收记录）用 Suite；评已保存的 Agent 回答用 [Eval](https://github.com/hpoenixf/fundlix-eval)；查带日期的观察值用 [Data](https://github.com/hpoenixf/fundlix-data)；从问题生成研究报告用 [Fundlix](https://github.com/hpoenixf/fundlix)。只做检查不必安装 Skill。

For a walkthrough or interactive Skill selection / 演示与按需安装：

```sh
npx @fundlix/suite demo
npx @fundlix/suite init
```

To pin a version for the whole team / 团队项目固定版本：

```sh
npm install -D --save-exact @fundlix/suite
```

The local executable is `agent-engineering-suite`. In a terminal, choose a mode, review the target and confirm with **y**. Press Enter at the final prompt to cancel. For scripts, choose one line below. Omit `--apply` for a preview.

```sh
# 入门 · One Skill for task evidence
npx @fundlix/suite init starter --apply
# 自选 · Only these two, no prerequisites
npx @fundlix/suite init custom history,code-review --apply
# 完整 · All ten
npx @fundlix/suite init full --apply
```

The CLI includes offline templates for all ten Skills. Only selected Skills are copied to `.agents/skills` in the current project. Existing, unchanged Skills are kept. Start small and add more later. No changes to user settings or plugin caches.

自选支持 `spec-flow`、`history`、`architecture`、`grilling`、`code-review`、`docs-maintenance`、`maturity`、`roadmap`、`workflow`、`ops`。可按编号选择，也可在命令中列出名称。重复运行会保留已安装项，遇到手工修改或同名插件会先停下。完整安装包含可选的 Python 3 计算脚本，不会安装 Python。

```sh
npx @fundlix/suite init --help
npx @fundlix/suite update history
npx @fundlix/suite remove history
npx @fundlix/suite evidence lint --change my-change --stage apply
```

Update and remove also preview until you add `--apply`. The demo and linter check structural evidence only. A missing artifact causes exit 1. Use `--help` for the offline work, release, incident and recovery checks.

[Source and installation](https://github.com/hpoenixf/fundlix-suite) · [Evidence format](https://github.com/hpoenixf/fundlix-suite/blob/main/skills/aes-spec-flow/toolkit/docs/evidence-format.md) · MIT with included notices.

## Four more offline examples · 四个无需密钥的案例

These `--example` options are available starting with 0.5.0. Before the new version is published, use the [offline checkout tarball](https://github.com/hpoenixf/fundlix-suite/blob/main/docs/npm-preview.md). / 这四个参数自 0.5.0 起提供，新版本正式发布前可使用源码仓库的离线包。

```sh
npx @fundlix/suite work --example
npx @fundlix/suite release --example
npx @fundlix/suite incident --example
npx @fundlix/suite recovery --example
```

All four use fictional input bundled in the npm package. No source checkout, Skill installation, service connection or API key is required after installation. Try `work` to find a shared file, `release` to see an earlier revision fail binding, `incident` to distinguish verified and pending work, and `recovery` to see why an unknown delivery outcome does not authorize retry. Use your own sanitized local JSON file instead of `--example` when ready. The commands produce reports, not authorization to change anything.

四个案例均来自随包附带的虚构材料，不需要下载源码、接入服务或安装 Skill。分别检查写入范围冲突、验收版本对应关系、仍需跟进的工单和恢复边界。运行成功不代表真实生产已验收或允许执行重试。

## Check a project · 检查现有项目

```sh
npx @fundlix/suite doctor
npx @fundlix/suite doctor --require spec-flow,history --json
npx @fundlix/suite history init
npx @fundlix/suite history search --query "retry"
npx @fundlix/suite history validate
```

`doctor` is read-only. Optional Skills may be absent. In CI, list only the Skills the project needs. Missing required modules, local edits, outdated copies and conflicts return exit 1. Use `update history` to preview upgrading an unchanged 0.1.0 History Skill, then add `--apply` to proceed.

`history init` 在项目中补齐 `docs/history` 的初始页面，保留已有文件。搜索返回匹配行的路径、行号和摘录，不会把待审核的候选记录当成正式结论。History 命令可独立使用，无需启用任何 Skill。

[First project and CI checks / 项目接入示例](https://github.com/hpoenixf/fundlix-suite/blob/main/docs/project-checks.md)

## Operations receipts · 运维回执

Use `npx @fundlix/suite ops status job.log --issue 17` for compatible Actions logs.

For single-Issue deployments, `ops plan deploy production v1.2.3` drafts the title. One owner request starts automatic checks and handoff. Use `ops production job.log --issue 42` to check release-check, preflight and handoff in sequence. A missing handoff returns a nonzero exit even if both checks succeeded. Verify the live version, digest, roles, lease and ingress separately. Suite reads saved files offline and never submits an Issue.

支持单条 Issue 部署的仓库可用 `ops plan deploy production v1.2.3` 生成标题。所有者提交一次后，工作流自动预检和交接。用 `ops production job.log --issue 42` 核对同号的发布检查、生产预检和交接。缺少交接时，即使前两步都成功，命令仍返回非零退出码。最后核对主机回执中的实际版本、包摘要、双角色、单租约和入口。Suite 仅读取本地文件，不提交 Issue。

`npx @fundlix/suite ops plan rollback-check stage` drafts a title offline.
仅在需要时运行 `npx @fundlix/suite init custom ops --apply` 安装运维 Skill。
