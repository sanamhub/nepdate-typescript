# Contributing

Bug reports, fixes and documentation improvements are welcome. For a new feature or an API change,
open an issue first so the design can be agreed before you write code.

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems as
described in [SECURITY.md](SECURITY.md), not in a public issue.

## Scope

The shared calendar and patro data, the spec and the golden vectors live in the hub
([`sanamhub/nepdate`](https://github.com/sanamhub/nepdate)) and are copied into `shared/`
read-only. A wrong date, holiday or tithi is a data issue: report it in the hub, not here. Never
edit `shared/` or a `*.gen.ts` file by hand: change `scripts/codegen.ts` and run `bun run codegen`.

## Setup

[Bun](https://bun.sh) 1.4.5 for development ([ADR-0022](docs/adr/0022-bun-for-development.md)): it
installs, builds, runs the scripts and the tests. Node is not needed to work on the repository;
users run the packages on Node 22.12 and later, and CI tests them there. Run every command from the
repository root.

```sh
bun install
bun run build
bun run test
```

`bun run --filter <package> <script>` runs one package's script, for example
`bun run --filter nepdate-patro test`. Start a tool from `node_modules` as `bun run <bin>`, not
`bunx`: `bun run` keeps it on Bun even when its bin asks for Node.

The browser suites (`bun run --filter nepdate-patro test:browser` and
`bun run --filter nepdate-datepicker test:browser`) need the Playwright browsers:
`bun run playwright install chromium firefox webkit`.

To run the suites on Node as users do, build with Bun and then run `node --run test` in a package
directory, and `node scripts/packed-smoke.ts` from the root.

## Gates

`bun run ci` runs every gate in [ADR-0004](docs/adr/0004-testing-and-quality-gates.md) in order and
stops at the first failure. The last line reads `ci: 15/15 gates passed`. The mutation run is slow
and has its own workflow. Stryker does not run on Bun yet, so start it with Node:
`node --run mutation`, then `bun run mutation:check`.

## Pull requests

- Keep a pull request to one change.
- Add or update a test for any behaviour change. The shared vector suites must keep passing, and a
  skipped parity row names its deviation from `shared/spec/PARITY.md`.
- Zero runtime `dependencies` in every package; `nepdate-core` never imports `nepdate-patro`.
- Public API changes go in `docs/API.md` and `docs/api-snapshot.json` (`bun scripts/api-check.ts
  --write`) in the same commit.
- Add a line to the `Unreleased` section of [CHANGELOG.md](CHANGELOG.md) for anything a user would
  notice in the SDK, or of
  [`packages/nepdate-picker/CHANGELOG.md`](packages/nepdate-picker/CHANGELOG.md) for the date picker.
- A significant design decision gets an ADR in `docs/adr/`. Accepted ADRs are not edited; a later
  ADR supersedes an earlier one.
- CI must pass.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, imperative,
lower case, no trailing period. Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `build`,
`ci`, `perf`. The body says why, not what.

## Releases

Releasing and rolling back are described in
[`docs/runbooks/release.md`](docs/runbooks/release.md).

By contributing you agree that your contribution is licensed under the MIT license
([LICENSE](LICENSE)).
