import { describe, expect, it } from "vitest";

import { evaluatePolicy } from "../../.codex/hooks/policy.mjs";

const pending = "DESIGN_STATUS=PENDING\n";
const approved = "DESIGN_STATUS=APPROVED\n";

const patchFor = (path: string, line = "+safe content") =>
  `*** Begin Patch\n*** Update File: ${path}\n@@\n${line}\n*** End Patch`;

describe("Codex repository policy", () => {
  it("blocks edits on main", () => {
    expect(
      evaluatePolicy({
        toolName: "apply_patch",
        command: patchFor("README.md"),
        branch: "main",
        designContent: pending,
      }),
    ).not.toBeNull();
  });

  it("blocks visual edits while design is pending", () => {
    expect(
      evaluatePolicy({
        toolName: "apply_patch",
        command: patchFor("src/routes/index.tsx"),
        branch: "work/example",
        designContent: pending,
      }),
    ).not.toBeNull();
  });

  it("allows visual edits after human approval is recorded", () => {
    expect(
      evaluatePolicy({
        toolName: "apply_patch",
        command: patchFor("src/routes/index.tsx"),
        branch: "work/example",
        designContent: approved,
      }),
    ).toBeNull();
  });

  it.each([
    "git push origin main",
    "git push --force origin work/example",
    "git merge feature/example",
    "vercel deploy --prod",
    "rm -rf dist",
    "git add .",
  ])("blocks unsafe command: %s", (command) => {
    expect(
      evaluatePolicy({
        toolName: "Bash",
        command,
        branch: "work/example",
        designContent: pending,
      }),
    ).not.toBeNull();
  });

  it("blocks likely secrets in patches", () => {
    const token = ["sk", "abcdefghijklmnopqrstuvwxyz123456"].join("-");
    expect(
      evaluatePolicy({
        toolName: "apply_patch",
        command: patchFor("notes.md", `+token=${token}`),
        branch: "work/example",
        designContent: pending,
      }),
    ).not.toBeNull();
  });

  it("allows ordinary documentation edits on a work branch", () => {
    expect(
      evaluatePolicy({
        toolName: "apply_patch",
        command: patchFor("README.md"),
        branch: "work/example",
        designContent: pending,
      }),
    ).toBeNull();
  });
});
