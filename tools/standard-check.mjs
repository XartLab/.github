#!/usr/bin/env node
// 本机检查仓库规范，不依赖 GitHub 付费功能，只用 node 和 git。
// 用法：node standard-check.mjs <命令> [参数]
//   files                    必备文件在不在
//   branch [名字]            分支名合不合规范（默认当前分支）
//   msg <文件>               提交说明合不合规范（commit-msg 钩子用）
//   range <rev-range> [--no-dco]  一段提交的说明（例 origin/main..HEAD）；已 squash 进 main 的提交没有签名，查它们加 --no-dco
//   pr-title <标题>          PR 标题（等于 squash 后 main 上那条提交）
//   all                      files + branch + range origin/main..HEAD
//   install-hooks            装 commit-msg / pre-commit / pre-push 钩子到 .githooks
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync, chmodSync } from 'node:fs'

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const TYPES = 'feat|fix|docs|chore|ci|test|refactor|perf|build|style|revert|batch'
const BRANCH_RE = new RegExp(
  `^(main|(${TYPES}|hotfix|release|agent|salvage|renovate|dependabot|claude)/[a-z0-9][a-z0-9._/-]*[a-z0-9])$`,
)
const SUBJECT_RE = new RegExp(`^(${TYPES})(\\([a-z0-9._/-]+\\))?!?: \\S.*$`)
const REQUIRED = ['README.md', 'LICENSE', 'AGENTS.md', '.gitignore', '.github/CODEOWNERS']

const problems = []
const bad = (m) => problems.push(m)

function checkBranch(name) {
  if (!name) return bad('不在任何分支上（detached HEAD）')
  if (!BRANCH_RE.test(name)) bad(`分支名「${name}」不合规范：<类型>/<票号>-<描述>，小写字母数字与连字符，类型见 naming.md`)
}

function checkSubject(subject, where) {
  if (/^(Merge |Revert ")/.test(subject) || /^(fixup|squash)! /.test(subject)) return
  if (!SUBJECT_RE.test(subject)) bad(`${where}：「${subject}」不是 Conventional Commits（<类型>[范围]: <描述>）`)
}

function checkMessage(text, where, dco = true) {
  const lines = text.split('\n').filter((l) => !l.startsWith('#'))
  const subject = (lines[0] ?? '').trim()
  checkSubject(subject, where)
  if (dco && !/^(Merge |Revert ")/.test(subject) && !/^Signed-off-by: .+ <.+>$/m.test(text)) bad(`${where}：缺 DCO 签名（git commit -s）`)
}

function checkRange(range, dco = true) {
  let revs = []
  try { revs = git('rev-list', '--no-merges', range).split('\n').filter(Boolean) } catch { return bad(`取不到提交范围 ${range}`) }
  for (const r of revs) checkMessage(git('log', '-1', '--format=%B', r), r.slice(0, 8), dco)
}

function checkFiles() {
  const root = git('rev-parse', '--show-toplevel')
  for (const f of REQUIRED) if (!existsSync(`${root}/${f}`)) bad(`缺文件 ${f}`)
}

function installHooks() {
  const root = git('rev-parse', '--show-toplevel')
  const dir = `${root}/.githooks`
  mkdirSync(dir, { recursive: true })
  const self = process.argv[1]
  const hooks = {
    'commit-msg': `node "${self}" msg "$1"\n`,
    'pre-commit': `b=$(git symbolic-ref --short -q HEAD)\nif [ "$b" = main ] && [ ! -f "$(git rev-parse --git-dir)/MERGE_HEAD" ] && [ -z "$ALLOW_MAIN" ]; then echo "main 只经 PR 合入，不在 main 上直接提交。" >&2; exit 1; fi\n`,
    'pre-push': `while read -r lref lsha rref rsha; do\n  case "$rref" in refs/heads/main) echo "main 只经 PR 合入，不直推。" >&2; exit 1;; esac\n  if [ "$rsha" != 0000000000000000000000000000000000000000 ] && [ "$lsha" != 0000000000000000000000000000000000000000 ] && ! git merge-base --is-ancestor "$rsha" "$lsha" 2>/dev/null; then echo "拒绝强推 $rref。" >&2; exit 1; fi\ndone\n`,
  }
  for (const [n, body] of Object.entries(hooks)) {
    const p = `${dir}/${n}`
    writeFileSync(p, `#!/bin/sh\n${body}`)
    chmodSync(p, 0o755)
  }
  git('config', 'core.hooksPath', '.githooks')
  console.log(`钩子已装到 ${dir}（core.hooksPath=.githooks）`)
}

const [cmd, arg, flag] = process.argv.slice(2)
switch (cmd) {
  case 'files': checkFiles(); break
  case 'branch': checkBranch(arg ?? git('symbolic-ref', '--short', '-q', 'HEAD')); break
  case 'msg': checkMessage(readFileSync(arg, 'utf8'), '本次提交'); break
  case 'range': checkRange(arg, flag !== '--no-dco'); break
  case 'pr-title': checkSubject(arg ?? '', 'PR 标题'); break
  case 'all':
    checkFiles()
    try { checkBranch(git('symbolic-ref', '--short', '-q', 'HEAD')) } catch { checkBranch('') }
    checkRange('origin/main..HEAD')
    break
  case 'install-hooks': installHooks(); break
  default:
    console.error('用法：standard-check.mjs files|branch|msg|range|pr-title|all|install-hooks'); process.exit(2)
}
if (problems.length) { for (const p of problems) console.error('✗ ' + p); process.exit(1) }
if (cmd !== 'install-hooks') console.log('✓ 通过')
