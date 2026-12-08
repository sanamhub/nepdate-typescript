// ADR-0019: mutation testing runs weekly, by hand, and on a pull request that changes the library.
// The checks read the parsed YAML, so a comment or a moved step cannot satisfy a rule by accident.

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { expressionProblems, pinProblems } from "./workflow-rules.js";
import {
  actionUses,
  job,
  jobPermissions,
  jobsOf,
  parseWorkflow,
  runScripts,
  step,
  stepIndex,
  stepRun,
  stringValues,
  trigger,
  triggers,
  workflowPermissions,
} from "./workflow-yaml.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const WORKFLOW = join(ROOT, ".github", "workflows", "mutation.yml");
const PARSED = parseWorkflow(readFileSync(WORKFLOW, "utf8"));

function runHas(name: string, ...needles: string[]): boolean {
  const value = step(PARSED, "mutation", name);
  if (value === undefined) return false;
  const run = stepRun(value);
  return needles.every((needle) => run.includes(needle));
}

function order(first: string, second: string): boolean {
  const firstAt = stepIndex(PARSED, "mutation", first);
  const secondAt = stepIndex(PARSED, "mutation", second);
  return firstAt >= 0 && secondAt >= 0 && firstAt < secondAt;
}

describe("weekly mutation workflow", () => {
  it("runs on a schedule, manual dispatch, and library pull requests", () => {
    expect([...triggers(PARSED)].sort()).toEqual(["pull_request", "schedule", "workflow_dispatch"]);
    const schedule = trigger(PARSED, "schedule");
    expect(Array.isArray(schedule)).toBe(true);
    expect(schedule).toEqual([{ cron: "0 3 * * 1" }]);
    const paths = stringValues(trigger(PARSED, "pull_request"));
    expect(paths).toContain("packages/nepdate/src/**");
    expect(paths).toContain("packages/nepdate-patro/src/**");
    expect(paths).toContain("docs/mutation/**");
  });

  it("has only the mutation job", () => {
    expect(Object.keys(jobsOf(PARSED))).toEqual(["mutation"]);
  });

  it("grants only contents: read and uses no environment", () => {
    expect(workflowPermissions(PARSED)).toEqual({ contents: "read" });
    expect(jobPermissions(PARSED, "mutation")).toBeUndefined();
    expect(job(PARSED, "mutation")?.environment).toBeUndefined();
  });

  it("runs the mutation suite and the floor check in order", () => {
    expect(runHas("Run mutation testing", "node --run mutation:force")).toBe(true);
    expect(runHas("Check the floor and the equivalent list", "bun run mutation:check")).toBe(true);
    expect(order("Install", "Run mutation testing")).toBe(true);
    expect(order("Run mutation testing", "Check the floor and the equivalent list")).toBe(true);
    expect(order("Check the floor and the equivalent list", "Upload the reports")).toBe(true);
  });

  it("pins every action by SHA and reads no secret", () => {
    const actions = actionUses(PARSED);
    expect(actions).toHaveLength(4);
    expect(pinProblems(PARSED)).toEqual([]);
    const values = stringValues(PARSED);
    expect(values.some((text) => text.includes("secrets."))).toBe(false);
    const upload = step(PARSED, "mutation", "Upload the reports");
    expect(upload).toBeDefined();
    expect(upload?.if).toBe("always()");
  });

  it("keeps expressions out of every run script", () => {
    const scripts = runScripts(PARSED);
    expect(scripts.length).toBeGreaterThan(0);
    const found = expressionProblems(PARSED);
    for (const script of scripts) {
      expect(found, `${script.job} ${script.step}`).toEqual([]);
    }
  });
});
