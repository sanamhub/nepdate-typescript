# ADR-0022: Bun for development, Node for the consumer jobs

- Status: Accepted
- Date: 2026-12-08
- Deciders: Sanam Pakuwal
- Amends: ADR-0001 decisions 1, 8 and 9 (npm workspaces, the generator and the dev commands run on
  Node and npm), ADR-0007 (how the mutation workflow installs) and ADR-0009 decision 1 (how the
  oldest-node job installs and builds)

## Context

The repository was installed, built, tested and released with npm on Node 24: `npm ci`,
`npm run ci`, `node scripts/*.ts`, `node --test` and `npm pack`. The hub moved its websites to Bun
(hub ADR-0013), and the owner wants the same single development runtime here.

The three packages are different: most users run them on Node, so Node must stay tested the way
users run them. The packages keep `engines.node >=22.12`; that is a promise to users, not a
development requirement.

Every tool was tried on Bun 1.4.5 before this decision. `bun install`, Biome, `tsc`, Vitest with V8
coverage, esbuild, publint, attw (given a tarball), the Custom Elements Manifest analyzer, the
`node:test` script suites under `bun test`, Vitest browser mode with Playwright (Chromium and
Firefox), `bun pm pack` and every script in `scripts/` pass. The built `dist/` files and
`custom-elements.json` are the same bytes as the npm and Node build, and the packed tarballs hold
the same files with the same contents. `bun run ci` passes all 15 gates with no
Node or npm on `PATH`. Three things needed care:

- Bun applies a tsconfig's `paths` to every file under that directory, `dist/` included. The patro
  and picker tsconfigs mapped `nepdate-core` to the core's source for type checking, so under Bun
  the built patro and picker loaded a second copy of the core from source, and a date from one copy
  failed the private field check of the other.
- Bun's default isolated install does not link the workspace packages into the root
  `node_modules`, where the scripts, the README examples and the `runtimes` job import them by name.
- Stryker 10.1.1 does not run on Bun 1.4.5: loading `@stryker-mutator/vitest-runner` after the core
  fails in Vite's error type setup (`Error.captureStackTrace` on a non-Error object while a custom
  `prepareStackTrace` is set), so no test runner plugin is registered.

## Decision

1. **Bun installs, builds, runs the scripts and tests.** The root `package.json` pins
   `packageManager: "bun@1.4.5"` and keeps `workspaces` and `overrides`. `bun.lock` replaces
   `package-lock.json` at the root and in `bench/`. A root `bunfig.toml` sets `run.bun = true`, so
   a package script whose bin asks for Node still runs on Bun, and `install.exact = true` and
   `install.linker = "hoisted"`, so the packages are linked at the root as npm workspaces did.
   Scripts run as `bun scripts/x.ts`, package scripts through `bun run --filter <name>`, and tools
   as `bun run <bin>`, not bunx, which follows the bin's Node shebang.
2. **One CI job runs the suites on the Node LTS.** The `node` job installs and builds with Bun,
   then runs each package's suite with `node --run test` and `node scripts/packed-smoke.ts` on
   Node 24. The `oldest-node` job (ADR-0009) does the same on Node 22.12.0, and the `runtimes` job
   still imports the built packages on Node 22.12, Node 24, Deno and Bun. Every other CI job uses
   Bun alone; a static test fails if one sets up Node. The `temporal` job installs with Bun and
   runs the interop test on Node 26, where Temporal is built in, as a consumer there would.
3. **The packed smoke packs and installs with Bun** (`bun pm pack`, `bun add` of the tarballs) and
   runs the smoke modes on the runtime that started it, so the Node jobs run them on Node.
4. **Stryker runs on Node until it runs on Bun.** The mutation workflow and the release mutation
   job install with Bun, then start the run with `node --run mutation:force`, which keeps Bun's
   `node` alias out of Stryker's processes. `bun run mutation:check` checks the result. When a
   Stryker or Bun release fixes the plugin load, the jobs move to `bun run mutation:force` and lose
   setup-node.
5. **The release builds, packs and checks with Bun; npm only publishes.** The pack job runs
   `bun run ci`, builds with `bun run --filter`, packs with `bun pm pack` and checks the tarballs
   with the same `tarball-check.ts`, publint and attw. The publish job keeps setup-node for
   `npm publish` alone (trusted publishing with provenance needs the npm CLI). The release smoke job
   and `verify-published.yml` install the packages the way users do, with npm on Node, and keep
   setup-node.
6. **The tsconfigs stop mapping `nepdate-core` to source.** The core is built before the patro and
   picker type gates, so its types come from `dist/`. The patro keeps a mapping for its own name.
   The picker's standalone file still bundles the core from source through an esbuild `alias`, so
   it is byte for byte what it was.
7. **Dependabot uses its `bun` ecosystem** for the root and `bench/`, with the same cooldown, group
   and ignore rule.

## Consequences

- Contributors need Bun, not Node. Node is still needed for the benchmarks (they measure the
  packages on Node, the runtime users have, and use `--expose-gc`), for Stryker (decision 4), and
  in the jobs that act as users.
- The hub's reusable `shared-sync` workflow has no Bun step, so this repository's regenerate
  command fetches the pinned Bun with `npx --yes bun@1.4.5`. When the hub workflow can set up Bun,
  the command becomes `bun scripts/codegen.ts`.
- `bun run ci` measures the bundle sizes with Bun's zlib, which gives gzip sizes a few dozen bytes
  away from Node's for the same minified bytes. The limits keep their margins.
- Tarballs packed by Bun on Windows record file modes as written by the file system; the release
  packs on Linux, where they match npm's.
- If a later tool does not run on Bun, it gets a new decision, as Stryker did here, not a quiet
  return to Node.
