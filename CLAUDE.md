# Agent Instructions

## Versioning

Every push must increase the version number. Before each push:

1. Bump `version` in `package.json` following [Semantic Versioning](https://semver.org/):
   - **patch** (`x.y.Z`) for bug fixes and small changes,
   - **minor** (`x.Y.0`) for new features,
   - **major** (`X.0.0`) for breaking changes.
2. Keep `package-lock.json` in sync, e.g. with `npm version <patch|minor|major> --no-git-tag-version`.
3. Commit the version bump together with the change, not as a separate push.

The version is shown in the About dialog (read from `package.json`).
