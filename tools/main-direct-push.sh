#!/usr/bin/env bash
# 用法：tools/main-direct-push.sh owner/repo [条数，默认 50]   只读
# 列出默认分支最近 N 条提交里没有关联 PR 的（可能是直推）。
set -u
r=${1:?owner/repo}; n=${2:-50}
br=$(gh api "repos/$r" --jq .default_branch) || exit 1
gh api "repos/$r/commits?sha=$br&per_page=$n" --jq '.[]|[.sha,.commit.author.date[0:10],.author.login // .commit.author.name,(.commit.message|split("\n")[0])]|@tsv' |
while IFS=$'\t' read -r sha day who msg; do
  c=$(gh api "repos/$r/commits/$sha/pulls" --jq 'length' 2>/dev/null || echo ?)
  [ "$c" = 0 ] && printf '%s\t%s\t%s\t%s\n' "${sha:0:8}" "$day" "$who" "$msg"
done
exit 0
