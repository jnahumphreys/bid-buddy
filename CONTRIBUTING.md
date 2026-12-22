# Contributing

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Release branch. Every push deploys to GitHub Pages. Protected. |
| `development` | Integration branch. All feature work branches off here. Protected. |
| `<type>/<issue>-<slug>` | Feature work, e.g. `feat/12-saved-lots`. Every branch starts from a GitHub issue. |

## Workflow

1. Open (or pick) a GitHub issue.
2. Branch off `development`: `git switch -c feat/12-saved-lots origin/development`.
3. Commit using [Conventional Commits](https://www.conventionalcommits.org) (`feat: …`, `fix: …`, `chore: …`). A commit-msg hook checks this locally.
4. Push the branch. The Open PR workflow opens a PR into `development` as `github-actions[bot]`, titled from the first commit, with `Closes #12` in the body and James as reviewer. Then edit the PR to fill in the description: GitHub doesn't start checks for a PR a bot opens, and the edit (or another push) starts them.
5. Checks must pass and James must approve. The PR is **squash merged** (the PR title becomes the commit) and the branch is deleted automatically. Put `Closes #N` in the PR body; the squash commit carries it, and GitHub closes the issue when the release reaches `main`.

## Releases

1. Open a PR from `development` into `main`. Once approved, merge it with a **merge commit** (not squash), so every feature commit reaches the changelog.
2. release-please opens a release PR on `main` that bumps `package.json` and updates `CHANGELOG.md`, based on the conventional commits since the last release.
3. Merging the release PR tags `vX.Y.Z`, publishes a GitHub Release and deploys. The version shows in the app under Settings > Version.

Versions follow [Semantic Versioning](https://semver.org): `fix` → patch, `feat` → minor, `feat!` or `BREAKING CHANGE:` → major.

## After a merge

```sh
git fetch --prune
git branch -d <branch>
```
