#!/usr/bin/env bash
set -euo pipefail

user="${1:-0xr00td3v}"
out="${2:-contributions.json}"

gh api graphql -f login="$user" -f query='
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount contributionLevel weekday }
        }
      }
    }
  }
}' --jq '
  .data.user.contributionsCollection.contributionCalendar
  | {
      total: .totalContributions,
      weeks: [.weeks[] | [.contributionDays[] | {
        date,
        weekday,
        count: .contributionCount,
        level: ({NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4}[.contributionLevel] // 0)
      }]]
    }
' > "$out.tmp"

mv "$out.tmp" "$out"
