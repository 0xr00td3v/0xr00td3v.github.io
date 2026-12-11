#!/usr/bin/env bash
set -euo pipefail

user="${1:-0xr00td3v}"
out="${2:-pinned.json}"

gh api graphql -f login="$user" -f query='
fragment repo on Repository {
  name
  nameWithOwner
  url
  description
  isPrivate
  isArchived
  isTemplate
  stargazerCount
  forkCount
  owner { login }
  parent { nameWithOwner url }
  primaryLanguage { name color }
}

query($login: String!) {
  user(login: $login) {
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes { ...repo }
    }
    repositories(first: 6, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
      nodes { ...repo }
    }
  }
}' --jq '
  .data.user as $u
  | (if ($u.pinnedItems.nodes | length) > 0
     then {title: "Pinned", repos: $u.pinnedItems.nodes}
     else {title: "Popular repositories", repos: $u.repositories.nodes}
     end)
  | .repos |= map({
      name,
      full_name: .nameWithOwner,
      owner: .owner.login,
      url,
      description,
      private: .isPrivate,
      archived: .isArchived,
      template: .isTemplate,
      stars: .stargazerCount,
      forks: .forkCount,
      parent,
      language: .primaryLanguage
    })
' > "$out.tmp"

mv "$out.tmp" "$out"
