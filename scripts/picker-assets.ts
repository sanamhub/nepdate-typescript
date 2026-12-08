// Builds the picker files that tsc does not emit (ADR-0015), after
// `tsc -p packages/nepdate-picker/tsconfig.build.json` and the core's build:
//   - dist/theme.css, copied from src.
//   - dist/nepdate-datepicker.js, the standalone file: the elements and the core in one module that
//     registers both elements, for a page with no bundler and no import map. The npm entries keep
//     the core as a peer; this file is for a <script> tag, a CDN or a copied wwwroot file.
//   - custom-elements.json, the Custom Elements Manifest, from the sources through
//     packages/nepdate-picker/custom-elements-manifest.config.mjs.

import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";

const picker = fileURLToPath(new URL("../packages/nepdate-picker/", import.meta.url));
const { version } = JSON.parse(readFileSync(`${picker}package.json`, "utf8")) as {
  version: string;
};

copyFileSync(`${picker}src/theme.css`, `${picker}dist/theme.css`);

buildSync({
  entryPoints: [`${picker}dist/define.js`],
  // The standalone file bundles the core from its source, as it did when the picker's tsconfig
  // mapped `nepdate-core` there (ADR-0022 moved that mapping out).
  alias: {
    "nepdate-core": fileURLToPath(new URL("../packages/nepdate/src/index.ts", import.meta.url)),
  },
  outfile: `${picker}dist/nepdate-datepicker.js`,
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  // The MIT notice the bundled copy of the core needs, in one line.
  banner: {
    js: `/*! nepdate-datepicker ${version} with nepdate-core. MIT License. https://github.com/sanamhub/nepdate-typescript */`,
  },
  legalComments: "none",
  logLevel: "warning",
});

// The analyzer's own CLI, run with this runtime so no shell or package runner is involved.
const analyzer = createRequire(import.meta.url).resolve(
  "@custom-elements-manifest/analyzer/cem.js",
);
execFileSync(process.execPath, [analyzer, "analyze", "--quiet"], { cwd: picker, stdio: "inherit" });
