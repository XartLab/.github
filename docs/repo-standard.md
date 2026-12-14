# 仓库与分支管理规范

适用于 XartLab 下所有仓库。依据：GitHub 官方的仓库最佳实践、Well-Architected 治理建议、Rulesets 文档，加上我们自己踩过的坑。每个仓库只在自己的 `AGENTS.md` 里写和这里不同的部分。

用 `tools/repo-audit.sh <owner/repo>...` 逐项核对，输出是一张表。命名见 [naming.md](naming.md)，免费账号怎么用满见 [free-plan.md](free-plan.md)，新仓库骨架见 `templates/repo-skeleton/`。

## 一、新仓库的最低配置

| 项 | 要求 |
| --- | --- |
| README | 第一行一句话说明做什么、现在什么状态（在用 / 实验 / 归档候选） |
| LICENSE | 公开仓库必须有；私有的也建议有 |
| AGENTS.md | 给 Agent 的指南：怎么跑门禁、分支怎么起、哪些文件不能碰 |
| CODEOWNERS | `.github/CODEOWNERS`，至少 `* @维护者`；工作流文件和 `scripts/ci*` 单列到基础设施负责人 |
| 描述与 topics | 仓库描述一句话，加 2–4 个 topics |
| 模板、安全政策 | 不用每个仓库抄：PR 模板、Issue 模板、SECURITY.md、CONTRIBUTING.md 由组织的 `.github` 仓库提供默认值，仓库自己有就用自己的 |

## 二、仓库设置

- 默认分支叫 `main`。
- **合并方式只留 squash**：关掉 merge commit 和 rebase merge。一个 PR 在 main 上就是一条提交。
- **合并后自动删分支**（`delete_branch_on_merge`）打开。
- 公开仓库免费就能开的安全项：Dependabot 安全更新、密钥扫描、推送保护，建议全开；代码扫描按需。
- 私有仓库的 Rulesets 与分支保护要付费套餐。没付费就靠第四节的发现机制，不假装有保护。
- 公开仓库不挂自建 runner：任何人都能提 PR，等于把那台机器交给外人。

## 三、分支

命名：`<类型>/<票号>-<短横线英文>`，是 Conventional Branch 的子集加票号（详见 [naming.md](naming.md)），类型只用下面这些。

| 前缀 | 用途 | 生命周期 |
| --- | --- | --- |
| `feat/` `fix/` `docs/` `chore/` `ci/` | 一票一个分支，对应一个 PR | 合并即删（自动） |
| `agent/` | Agent 领票做的分支，同样 `agent/<票号>-<slug>` | 合并即删 |
| `release/x.y` | 发布线 | 只在发布线维护期内保留 |
| `salvage/` | 停机前抢救的未提交工作，只存档 | 保留，每季度清点一次 |

规则：

1. **main 只经 PR 合入**，不直推、不强推。
2. 一个分支一个目的；要依赖另一个分支，等它合了再从最新 main 切。
3. 分支落后 main，把 main 合进来，不 rebase 已经推出去的分支，不强推。
4. 截图、证据这类资产不放在专门的分支里（删分支会让 PR 里的图裂掉），放 PR 的评论附件或仓库里的专门目录。已经存在的 `agent/*-screenshots` 先保留，迁走后再删。
5. 关闭而未合并的 PR，分支保留 30 天，到期没人认领就删。
6. 没有 PR、30 天没动的分支，审计里列出来，由负责人决定删还是补 PR。

## 四、保护 main

能付费或仓库公开：用 Rulesets 对 `main` 设：必须经 PR、禁止强推、禁止删除。**必需的状态检查只在 CI 稳定时才加**，否则 CI 一排队整个仓库就卡死；这套规则本身要给仓库管理员留绕过位，避免把自己锁在外面。

不能设保护：靠发现。合并机器人或定时任务每轮查 main 上没走 PR 的提交，开 `area:infra` 票。

## 五、PR 与合并

- 提交：中文，`feat:` / `fix:` / `docs:` / `chore:` 前缀，DCO 签名，AI 参与写明。
- PR 正文写做了什么、为什么、怎么验证的；一个 PR 只做一件事。
- 门禁以本机为准，PR 里贴一条本机门禁回执（commit SHA、跑了什么、结果）；一个 PR 一条，改它而不是追加。
- 积压按批合，不靠限制在做的 PR 数。
- 合并或关闭别的 PR 时注明去向。

## 六、清理节奏

- 每周：关掉 90 天没动且已被取代的 PR；`repo-audit.sh` 跑一遍，处理红项。
- 每季度：清点 `salvage/` 分支；90 天没推送的仓库进归档候选，由负责人定归档与否。
- 归档的仓库在 README 第一行写「已归档，去向：…」。

## 七、哪些不提交

密钥、`.env`、构建产物、本机草稿目录；大文件走 Git LFS。`.gitignore` 先写好再初始提交。
