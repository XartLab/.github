# 命名规范

这些都有现成的业界标准，我们直接采用，不另造。

## 仓库名

依据：多份组织规范（BC Gov、BPS DevSecOps、LMU OSC、VLIZ 等）一致采用小写 kebab-case。

- 只用小写字母、数字、连字符；不用下划线、点、空格、驼峰；不以连字符开头或结尾。
- 短、描述性、可搜索：`<对象>-<角色>`，角色后缀固定几个：`-cli`（命令行）、`-skill`（技能）、`-rs`（Rust 实现或移植）、`-config`（配置）、`-data`（数据）。
- 不用 `test`、`new`、`final`、日期、会话号；一次性的实验仓库名字里带 `lab-`，并在 README 第一行标「实验」。
- 仓库描述一句话；topics 2–4 个，用小写 kebab-case。
- **已有的不急着改名**：产品名仓库（KATANAview、KatanaUI 等）保留；改名会让外部链接、CI、包地址跟着断（GitHub 对旧地址有重定向，但不能依赖）。只在拆分、归档或迁移时顺带改。新仓库一律照这条。

## 分支名

依据：Conventional Branch 1.0.0。格式 `<类型>/<描述>`，描述用小写字母、数字、连字符，不连续连字符，不以连字符或点开头结尾。

我们的格式是它的子集加票号：`<类型>/<票号>-<描述>`，例如 `fix/115-auth-error`。

| 本规范的前缀 | Conventional Branch 对应 | 用途 |
| --- | --- | --- |
| `feat/` | `feature/`（别名） | 新功能 |
| `fix/` | `bugfix/`（别名） | 缺陷修复 |
| `hotfix/` | `hotfix/` | 线上紧急修复 |
| `release/` | `release/` | 发布准备，版本号可含点，如 `release/v1.2.0` |
| `docs/` `chore/` `ci/` `refactor/` `test/` | `chore/` 的细分 | 文档、杂项、CI、重构、测试 |
| `agent/` | 本地扩展 | Agent 领票的分支 |
| `salvage/` | 本地扩展 | 抢救存档，只读 |

主干只有 `main`，不再用 `master` 和 `develop`。

## 提交与 PR 标题

依据：Conventional Commits 1.0.0。格式：

```
<类型>[范围]: <描述>

[正文]

[脚注]
```

- 类型：`feat`（对应 SemVer 的次版本）、`fix`（修订版本）；其他按 Angular 约定用 `docs` `chore` `ci` `test` `refactor` `perf` `build` `style` `revert`，对版本号没有影响；再加我们自己的 `batch`（整批合并的 PR）。
- 破坏性改动：类型后加 `!`，或脚注写 `BREAKING CHANGE:`，对应主版本。
- 我们 squash 合并，**PR 标题就是 main 上那条提交**，所以 PR 标题按这个格式写；分支里的零碎提交不强求。
- 描述用中文，一句话，不加句号。
- 加上 DCO 签名（`git commit -s`）和 AI 署名脚注。

## 版本与标签

- 版本号用 SemVer：`主.次.修订`，标签 `v1.2.3`。
- 更新记录用片段目录加工具生成（KATANAview 用 changie），不手改 CHANGELOG。

## 标签（labels）

固定一套，各仓库一致：`bug`、`enhancement`、`docs`、`area:infra`、`area:ui`、`ready-for-agent`、`blocked`、`good first issue`、`dependencies`。新增先改这里。

## Issue 与 PR 标题

- Issue：说清症状或目标，不写「问题」「优化」这类空词；带票号的 PR 在正文写 `Closes #N`。
- PR：一个 PR 做一件事，标题里需要写「和」就拆开。
