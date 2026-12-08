# Architecture Decision Records (TypeScript port)

Decisions for this repository only. Decisions that bind every port are in the hub
(`sanamhub/nepdate`, `docs/adr/`). Immutable once Accepted; supersede with a new
ADR.

| ADR | Title | Status |
|---|---|---|
| [0001](0001-layout-toolchain-and-shared-data.md) | Package layout, toolchain and shared data | Accepted |
| [0002](0002-representation-and-performance.md) | Representation, tables and performance (pure TypeScript) | Accepted |
| [0003](0003-api-conventions-errors-and-parity.md) | API conventions, errors and parity mapping | Accepted |
| [0004](0004-testing-and-quality-gates.md) | Testing and quality gates | Accepted |
| [0005](0005-releases.md) | Releases | Accepted (amended by 0018) |
| [0006](0006-same-machine-csharp-column-and-load-gate.md) | Same-machine C# column and the load gate | Accepted |
| [0007](0007-mutation-testing.md) | Mutation testing | Accepted |
| [0008](0008-during-row-background-load.md) | During-row background load | Accepted |
| [0009](0009-oldest-node-in-ci.md) | Test the oldest supported Node | Accepted |
| [0010](0010-api-snapshot-and-examples.md) | Public API snapshot and runnable examples | Accepted |
| [0011](0011-release-gates.md) | Release gates and post-publish verification | Accepted |
| [0012](0012-ci-without-hub-remote.md) | CI without the hub remote | Superseded by 0017 |
| [0013](0013-core-package-name.md) | The core package is `nepdate-core` on npm | Accepted |
| [0014](0014-typescript-7.md) | TypeScript 7 for tsc, the 6.x API for declaration tools | Accepted |
| [0015](0015-date-picker-web-components.md) | A date picker as web components, in a third package | Accepted (amended by 0021) |
| [0016](0016-picker-npm-name.md) | The picker package is `nepdate-datepicker` on npm | Accepted |
| [0017](0017-the-reusable-shared-check.md) | The reusable shared check, without the manifest | Accepted |
| [0018](0018-picker-own-version-and-tag.md) | The date picker has its own version and tag | Proposed |
| [0019](0019-mutation-on-library-pull-requests.md) | Mutation testing on library pull requests | Accepted |
| [0020](0020-patro-pins-the-exact-core-version.md) | The patro requires exactly the same core version | Accepted |
| [0021](0021-picker-native-parity-and-size.md) | Date picker native input parity, platform features and size limits | Accepted |
| [0022](0022-bun-for-development.md) | Bun for development, Node for the consumer jobs | Accepted |
