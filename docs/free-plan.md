# 免费账号怎么把私有仓库用满

**先说原则**：核心不靠线上免费功能。规范的执行放在本机（git 钩子 + 本地门禁，见 `tools/standard-check.mjs`），线上的功能只当加分项。换账号、换平台、关掉付费，本机这套照样跑。

我们在 GitHub Free（组织版）上。下面按 2026-12-14 查到的官方文档与第三方整理写，价格与额度会变，用前以 GitHub 定价页为准。

## 免费能用的（私有仓库也能）

| 功能 | 怎么用 |
| --- | --- |
| 私有仓库与协作者不限数 | 实验、存档、草稿都可以开私有，不占付费 |
| Dependabot 警报、安全更新、版本更新 | 公开私有都免费。每个仓库打开警报；用 Dependabot 的仓库放 `.github/dependabot.yml`，用 Renovate 的保持 `renovate.json`，两者选一个，不并存 |
| Issue 表单、PR 模板、标签、Projects、Discussions、Wiki | 全部免费；通用的放组织 `.github` 仓库，各仓库继承 |
| 仓库模板（Template repository） | 把 `templates/repo-skeleton/` 的内容做成模板仓库，新仓库一键生成 |
| GitHub Actions | 私有仓库每月有一份免费额度（具体数字文档在改，不要硬记）；**自建 runner 不计费**，所以 CI 放自己机器上跑，这也是本地 CI 的依据 |
| 密钥扫描 | 私有仓库的官方密钥扫描要付费，用 gitleaks 顶：本机提交前钩子加 CI 里各跑一遍，KATANAview 已有 `scripts/ci/gitleaks.sh`，其他仓库照抄 |

## 免费用不了的（私有仓库）

- 分支保护、Rulesets、必需评审、CODEOWNERS 强制：私有仓库要付费套餐。
- 官方密钥扫描、推送保护、代码扫描：私有仓库要单独买 Secret Protection 与 Code Security，按提交者计费。

## 没有保护时怎么办：靠发现

1. 约定写进文档：main 只经 PR，不直推、不强推（见 repo-standard.md）。
2. **定期查**：`tools/main-direct-push.sh owner/repo` 列出 main 最近没走 PR 的提交；`tools/repo-audit.sh` 看设置漂移。让定时任务或合并机器人每天跑一次，发现就开 `area:infra` 票。
3. 本地钩子拦（待做）：可以加提交前钩子拒绝在 `main` 上直接提交、推送前钩子拒绝强推 main，随仓库带，装依赖时自动安装。KATANAview 已有 DCO 钩子的装法可以照用。
4. 重要的东西别放在能被一手改坏的地方：发布产物和工作流由单一负责人改，CODEOWNERS 虽然不强制，也能让 PR 页自动点名审阅人。

## 公开仓库的待遇更好

公开仓库的分支保护、Rulesets、密钥扫描、推送保护、代码扫描都免费。可以公开的项目（工具、技能、组件库、规范）公开出来，就能把这些全用上；含密钥、含用户数据、含未发布商业逻辑的留私有。公开前先过一遍：历史里没有密钥（gitleaks 全历史扫描）、许可证写清、README 第一行说明状态。

**公开仓库不挂自建 runner**：任何人都能提 PR 去跑你机器上的代码。

## 已有并该沿用的

- 自建 runner 与本地门禁：见 KATANAview 的 `docs/contributing/local-ci.md`。
- 合并机器人：automerge-Agent。
- gitleaks：`scripts/ci/gitleaks.sh`。
