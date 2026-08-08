import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  evaluatePolicy,
  inspectionForCommand,
  inspectStagedFiles,
} from "../../.codex/hooks/policy.mjs";

const pending = "DESIGN_STATUS=PENDING\n";
const approved = "DESIGN_STATUS=APPROVED\n";

const patchFor = (path: string, line = "+safe content") =>
  `*** Begin Patch\n*** Update File: ${path}\n@@\n${line}\n*** End Patch`;

const bash = (
  command: string,
  branch = "work/example",
  designContent = pending,
  stagedFiles: Array<{ path: string; content: string; deleted: boolean }> = [],
) =>
  evaluatePolicy({
    toolName: "Bash",
    command,
    branch,
    designContent,
    stagedFiles,
  });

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

  it.each(["git push origin main", "git push origin HEAD"])(
    "blocks %s from main",
    (command) => {
      expect(bash(command, "main")).not.toBeNull();
    },
  );

  it("blocks force-pushes from work branches", () => {
    expect(bash("git push --force origin work/example")).not.toBeNull();
  });

  it("allows a normal push from a work branch", () => {
    expect(bash("git push origin work/example")).toBeNull();
  });

  it("blocks visual edits while design is pending", () => {
    expect(
      bash("git commit -m visual", "work/example", pending, [
        {
          path: "src/routes/index.tsx",
          content: "export default () => <main />;",
          deleted: false,
        },
      ]),
    ).not.toBeNull();
  });

  it("allows visual edits after human approval is recorded", () => {
    expect(
      bash("git commit -m visual", "work/example", approved, [
        {
          path: "src/routes/index.tsx",
          content: "export default () => <main />;",
          deleted: false,
        },
      ]),
    ).toBeNull();
  });

  it.each(["public/robots.txt", "public/sitemap.xml"])(
    "allows the non-visual public file %s while design is pending",
    (path) => {
      expect(
        bash("git commit -m technical", "work/example", pending, [
          { path, content: "technical content", deleted: false },
        ]),
      ).toBeNull();
    },
  );

  it.each([
    "src/auth/login.ts",
    "src/session/store.ts",
    "docs/history/index.md",
  ])("allows legitimate application path %s", (path) => {
    expect(
      evaluatePolicy({
        toolName: "apply_patch",
        command: patchFor(path),
        branch: "work/example",
        designContent: pending,
      }),
    ).toBeNull();
  });

  it.each(["rm -rf dist", "rm -fr dist", "rm -r -f dist", "rm -f -r dist"])(
    "blocks destructive command: %s",
    (command) => {
      expect(bash(command)).not.toBeNull();
    },
  );

  it("does not treat a non-recursive rm as a recursive forced removal", () => {
    expect(bash("rm dist.log")).toBeNull();
  });

  it.each(["git merge feature/example", "vercel deploy --prod", "git add ."])(
    "blocks unsafe command: %s",
    (command) => {
      expect(bash(command)).not.toBeNull();
    },
  );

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

  it.each([
    ".env",
    ".env.local",
    ".codex/auth.json",
    ".codex/sessions/1.jsonl",
  ])("blocks sensitive staged path %s", (path) => {
    expect(
      bash("git commit -m sensitive", "work/example", pending, [
        { path, content: "safe-looking value", deleted: false },
      ]),
    ).not.toBeNull();
  });

  it("blocks an ignored env file before forced staging", () => {
    const repository = mkdtempSync(join(tmpdir(), "codex-policy-"));

    try {
      execFileSync("git", ["init", "-b", "work/example"], {
        cwd: repository,
        stdio: "ignore",
      });
      writeFileSync(join(repository, ".gitignore"), ".env*\n");
      writeFileSync(join(repository, ".env.local"), "SAFE_LOOKING=value\n");

      const inspection = inspectionForCommand(
        repository,
        "git add -f .env.local",
      );
      expect(
        evaluatePolicy({
          toolName: "Bash",
          command: "git add -f .env.local",
          branch: "work/example",
          designContent: pending,
          stagedFiles: inspection.files,
          inspectionError: inspection.error,
        }),
      ).not.toBeNull();
    } finally {
      rmSync(repository, { recursive: true, force: true });
    }
  });

  it("blocks a secret created outside apply_patch by inspecting the real Git index", () => {
    const repository = mkdtempSync(join(tmpdir(), "codex-policy-"));
    const token = ["ghp", "a".repeat(40)].join("_");

    try {
      execFileSync("git", ["init", "-b", "work/example"], {
        cwd: repository,
        stdio: "ignore",
      });
      writeFileSync(
        join(repository, "generated-by-shell.txt"),
        `token=${token}\n`,
      );
      execFileSync("git", ["add", "generated-by-shell.txt"], {
        cwd: repository,
        stdio: "ignore",
      });

      const result = bash(
        "git commit -m generated",
        "work/example",
        pending,
        inspectStagedFiles(repository),
      );

      expect(result).not.toBeNull();
      expect(JSON.stringify(result)).not.toContain(token);
      expect(JSON.stringify(result)).toContain("value withheld");
    } finally {
      rmSync(repository, { recursive: true, force: true });
    }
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
