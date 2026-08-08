import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const PROTECTED_BRANCHES = new Set(["main", "master"]);
const VISUAL_PATHS = [
  "src/components/",
  "src/routes/",
  "src/global.css",
  "public/",
];

const deny = (reason) => ({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "deny",
    permissionDecisionReason: reason,
  },
});

const addedLines = (patch) =>
  patch
    .split("\n")
    .filter((line) => line.startsWith("+") && !line.startsWith("+++"))
    .join("\n");

const patchPaths = (patch) =>
  [...patch.matchAll(/^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm)].map(
    (match) => match[1],
  );

const containsSensitivePath = (path) =>
  !path.endsWith(".env.example") &&
  (/(^|\/)\.env(?:\.|$)/i.test(path) ||
    /\.(?:key|pem|p12)$/i.test(path) ||
    /(^|\/)(?:auth|credentials|session|history)(?:\.|\/)/i.test(path));

const containsSecretValue = (content) =>
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(content) ||
  /\bAKIA[0-9A-Z]{16}\b/.test(content) ||
  /\bsk-[A-Za-z0-9_-]{20,}\b/.test(content) ||
  /\b(?:api[_-]?key|secret|token|password)\s*[:=]\s*["']?(?!example|placeholder|redacted|changeme)[A-Za-z0-9_./+=-]{12,}/i.test(
    content,
  );

const isApproved = (designContent) =>
  /^DESIGN_STATUS=APPROVED$/m.test(designContent);

const isVisualPath = (path) =>
  VISUAL_PATHS.some(
    (prefix) => path === prefix.slice(0, -1) || path.startsWith(prefix),
  );

const mutatesRepository = (command) =>
  /(?:^|[;&|]\s*)(?:git\s+(?:add|commit|merge|rebase|reset|restore|clean|cherry-pick|tag)|rm\s|mv\s|cp\s|mkdir\s|touch\s|chmod\s|chown\s|(?:pnpm|npm|yarn)\s+(?:install|add|remove)|sed\s+-i|perl\s+-pi|tee\s|[^<]>[^>])/i.test(
    command,
  );

const destructiveCommand = (command) =>
  /\brm\s+(?:-[^\s]*r[^\s]*f|-[^\s]*f[^\s]*r)\b/i.test(command) ||
  /\bgit\s+(?:reset\s+--hard|clean\s+-[^\s]*f|checkout\s+--|restore\b)/i.test(
    command,
  ) ||
  /\b(?:mkfs|shutdown|reboot)\b|\bdd\s+if=/i.test(command) ||
  /\b(?:drop\s+(?:database|table)|truncate\s+table)\b/i.test(command);

const forbiddenReleaseCommand = (command) =>
  /\bgit\s+push\b[^\n]*(?:\bmain\b|\bmaster\b)/i.test(command) ||
  /\bgit\s+push\b[^\n]*(?:--force|-f\b)/i.test(command) ||
  /\b(?:git\s+merge|gh\s+pr\s+merge)\b/i.test(command) ||
  /\bvercel\b[^\n]*(?:--prod|--production)\b/i.test(command) ||
  /\b(?:npm|pnpm|yarn)\s+publish\b/i.test(command);

const unsafeStagingCommand = (command) =>
  /\bgit\s+add\s+(?:--all|-A|\.)\s*(?:$|[;&|])/i.test(command) ||
  /\bgit\s+add\b[^\n]*(?:\.env|\.pem|\.key|credentials|auth\.json|\.codex\/(?:sessions|history))/i.test(
    command,
  );

const shellTouchesVisualFiles = (command) =>
  VISUAL_PATHS.some((path) => command.includes(path)) &&
  mutatesRepository(command);

export function evaluatePolicy({
  toolName,
  command,
  branch = "",
  designContent = "",
}) {
  if (toolName === "apply_patch") {
    const paths = patchPaths(command);

    if (PROTECTED_BRANCHES.has(branch)) {
      return deny(`File edits are blocked on protected branch ${branch}.`);
    }
    if (
      paths.some(containsSensitivePath) ||
      containsSecretValue(addedLines(command))
    ) {
      return deny("Potential secret or sensitive local file blocked.");
    }
    if (!isApproved(designContent) && paths.some(isVisualPath)) {
      return deny(
        "Visual implementation is blocked until DESIGN.md contains DESIGN_STATUS=APPROVED after human approval.",
      );
    }
    return null;
  }

  if (toolName !== "Bash") return null;
  if (destructiveCommand(command)) {
    return deny("Destructive command blocked by repository policy.");
  }
  if (forbiddenReleaseCommand(command)) {
    return deny(
      "Push to protected branches, merge, production deploy, force-push, and publish are blocked.",
    );
  }
  if (unsafeStagingCommand(command)) {
    return deny(
      "Stage explicit reviewed files; bulk or sensitive-file staging is blocked.",
    );
  }
  if (PROTECTED_BRANCHES.has(branch) && mutatesRepository(command)) {
    return deny(`Mutating commands are blocked on protected branch ${branch}.`);
  }
  if (!isApproved(designContent) && shellTouchesVisualFiles(command)) {
    return deny(
      "Visual implementation is blocked until DESIGN.md contains DESIGN_STATUS=APPROVED after human approval.",
    );
  }
  return null;
}

function currentBranch(cwd) {
  try {
    return execFileSync("git", ["branch", "--show-current"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function designStatus(cwd) {
  try {
    return readFileSync(resolve(cwd, "DESIGN.md"), "utf8");
  } catch {
    return "";
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(import.meta.filename)
) {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;

  try {
    const input = JSON.parse(raw);
    const cwd = input.cwd || process.cwd();
    const result = evaluatePolicy({
      toolName: input.tool_name,
      command: input.tool_input?.command || "",
      branch: currentBranch(cwd),
      designContent: designStatus(cwd),
    });
    if (result) process.stdout.write(JSON.stringify(result));
  } catch {
    process.stdout.write(
      JSON.stringify(deny("Repository policy hook received invalid input.")),
    );
  }
}
