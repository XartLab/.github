# XartLab/.github

公开仓库，放组织的默认社区文件（PR 模板、Issue 模板、SECURITY、CONTRIBUTING）和跨仓库的规范与工具。状态：在用。

- [仓库与分支管理规范](docs/repo-standard.md)
- `tools/repo-audit.sh owner/repo ...`：按规范逐项核对仓库，输出一张表（只读）
- [命名规范](docs/naming.md)：仓库名、分支名、提交与 PR 标题、版本与标签
- [免费账号怎么把私有仓库用满](docs/free-plan.md)
- `tools/main-direct-push.sh owner/repo`：列出 main 上没走 PR 的提交（没有分支保护时靠它发现）
- `templates/repo-skeleton/`：新仓库的骨架文件
