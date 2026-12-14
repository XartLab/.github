#!/usr/bin/env bash
# 用法：tools/repo-audit.sh owner/repo [owner/repo ...]   只读，需要 gh 已登录
set -u
printf '%s\n' '| 仓库 | 可见 | 合并后删分支 | 仅 squash | README | LICENSE | CODEOWNERS | SECURITY | 密钥扫描 | main 保护 | 分支数 | 开着的 PR |'
printf '%s\n' '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'
yn() { [ "$1" = "true" ] && echo "是" || echo "否"; }
for r in "$@"; do
  repo=$(gh api "repos/$r" 2>/dev/null) || { echo "| $r | 无法读取 |||||||||||"; continue; }
  g() { printf '%s' "$repo" | jq -r "$1"; }
  vis=$(g 'if .private then "私有" else "公开" end')
  del=$(yn "$(g '.delete_branch_on_merge')")
  sq=$(yn "$(g '(.allow_squash_merge and (.allow_merge_commit|not) and (.allow_rebase_merge|not))')")
  files=$(gh api "repos/$r/community/profile" 2>/dev/null)
  has() { printf '%s' "$files" | jq -r "if $1 != null then \"是\" else \"否\" end"; }
  readme=$(has '.files.readme'); lic=$(has '.files.license')
  co=$(gh api "repos/$r/contents/.github/CODEOWNERS" >/dev/null 2>&1 && echo 是 || (gh api "repos/$r/contents/CODEOWNERS" >/dev/null 2>&1 && echo 是 || echo 否))
  sec=$(gh api "repos/$r/contents/SECURITY.md" >/dev/null 2>&1 && echo 是 || echo 否)
  ss=$(g '.security_and_analysis.secret_scanning.status // "未知"'); [ "$ss" = enabled ] && ss=开 || { [ "$ss" = disabled ] && ss=关; }
  br=$(g '.default_branch')
  pr=无
  gh api "repos/$r/branches/$br/protection" >/dev/null 2>&1 && pr=有
  if rs=$(gh api "repos/$r/rulesets" --jq '.[].id' 2>/dev/null) && [ -n "$rs" ]; then pr=有; fi
  nb=$(gh api "repos/$r/branches?per_page=100" --paginate --jq '.[].name' 2>/dev/null | wc -l | tr -d ' ')
  np=$(gh api "repos/$r/pulls?state=open&per_page=100" --paginate --jq '.[].number' 2>/dev/null | wc -l | tr -d ' ')
  echo "| $r | $vis | $del | $sq | $readme | $lic | $co | $sec | $ss | $pr | $nb | $np |"
done
