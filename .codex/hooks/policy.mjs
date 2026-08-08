import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";

const PROTECTED_BRANCHES = new Set(["main", "master"]);
const MAX_SCANNED_FILE_BYTES = 2 * 1024 * 1024;
const VISUAL_SOURCE_EXTENSIONS = new Set([
  ".css",
  ".less",
  ".sass",
  ".scss",
  ".styl",
]);
const VISUAL_ASSET_EXTENSIONS = new Set([
  ".avif",
  ".gif",
  ".ico",
  ".jpeg",
  ".jpg",
  ".png",
  ".svg",
  ".webp",
  ".woff",
  ".woff2",
]);
const VISUAL_COMPONENT_EXTENSIONS = new Set([".jsx", ".tsx"]);
const SENSITIVE_FILE_EXTENSIONS = new Set([".key", ".p12", ".pem", ".pfx"]);
const SENSITIVE_CREDENTIAL_FILES = new Set([
  ".netrc",
  ".npmrc",
  ".pypirc",
  "auth.json",
  "credentials.json",
  "id_ed25519",
  "id_rsa",
  "service-account.json",
  "service_account.json",
]);

const deny = (reason) => ({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "deny",
    permissionDecisionReason: reason,
  },
});

const normalizeRepositoryPath = (path) =>
  path.replaceAll("\\", "/").replace(/^\.\//, "");

const extensionOf = (path) => {
  const normalized = normalizeRepositoryPath(path).toLowerCase();
  const dot = normalized.lastIndexOf(".");
  return dot === -1 ? "" : normalized.slice(dot);
};

const basenameOf = (path) =>
  normalizeRepositoryPath(path).split("/").at(-1)?.toLowerCase() || "";

const addedLines = (patch) =>
  patch
    .split("\n")
    .filter((line) => line.startsWith("+") && !line.startsWith("+++"))
    .join("\n");

const patchPaths = (patch) =>
  [...patch.matchAll(/^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm)].map(
    (match) => normalizeRepositoryPath(match[1]),
  );

const isCodexPersonalState = (path) => {
  const normalized = normalizeRepositoryPath(path).toLowerCase();
  if (!normalized.startsWith(".codex/")) return false;

  const relative = normalized.slice(".codex/".length);
  return (
    /^(?:auth(?:\.json)?|credentials(?:\.json)?|history(?:\.jsonl?)?)$/.test(
      relative,
    ) ||
    /^(?:archived_sessions|logs?|sessions?)(?:\/|$)/.test(relative) ||
    /^rollout.*\.jsonl$/.test(relative) ||
    /(?:^|\/)(?:session|thread).*(?:\.jsonl?|\.sqlite|\.db)$/.test(relative) ||
    /\.(?:sqlite|db)$/.test(relative)
  );
};

const containsSensitivePath = (path) => {
  const basename = basenameOf(path);
  const extension = extensionOf(path);

  if (basename === ".env.example") return false;
  return (
    basename === ".env" ||
    basename.startsWith(".env.") ||
    SENSITIVE_CREDENTIAL_FILES.has(basename) ||
    SENSITIVE_FILE_EXTENSIONS.has(extension) ||
    isCodexPersonalState(path)
  );
};

const containsSecretValue = (content) =>
  /-----BEGIN (?:DSA |EC |ENCRYPTED |OPENSSH |RSA )?PRIVATE KEY-----/.test(
    content,
  ) ||
  /\bAKIA[0-9A-Z]{16}\b/.test(content) ||
  /\bAIza[0-9A-Za-z_-]{35}\b/.test(content) ||
  /\bgh[pousr]_[A-Za-z0-9]{36,}\b/.test(content) ||
  /\bsk-[A-Za-z0-9_-]{20,}\b/.test(content) ||
  /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/.test(content) ||
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/.test(
    content,
  ) ||
  /\b(?:api[_-]?key|client[_-]?secret|secret|token|password)\s*[:=]\s*["']?(?!example|placeholder|redacted|changeme|test)[A-Za-z0-9_./+=-]{12,}/i.test(
    content,
  );

const isApproved = (designContent) =>
  /^DESIGN_STATUS=APPROVED$/m.test(designContent);

const isVisualPath = (path) => {
  const normalized = normalizeRepositoryPath(path).toLowerCase();
  const extension = extensionOf(normalized);

  if (VISUAL_SOURCE_EXTENSIONS.has(extension)) return true;
  if (normalized === "src/root.tsx") return true;
  if (
    (normalized.startsWith("src/components/") ||
      normalized.startsWith("src/routes/")) &&
    VISUAL_COMPONENT_EXTENSIONS.has(extension)
  ) {
    return true;
  }
  if (normalized.startsWith("src/") && VISUAL_ASSET_EXTENSIONS.has(extension)) {
    return true;
  }
  return (
    normalized.startsWith("public/") && VISUAL_ASSET_EXTENSIONS.has(extension)
  );
};

const mutatesRepository = (command) =>
  /(?:^|[;&|]\s*)(?:git\s+(?:add|commit|merge|rebase|reset|restore|clean|cherry-pick|tag)|rm\s|mv\s|cp\s|mkdir\s|touch\s|chmod\s|chown\s|(?:pnpm|npm|yarn)\s+(?:install|add|remove)|sed\s+-i|perl\s+-pi|tee\s|[^<]>[^>])/i.test(
    command,
  );

const isRecursiveForcedRemoval = (command) => {
  const pattern =
    /(?:^|[;&|]\s*)\s*(?:sudo\s+)?rm\s+((?:(?:-[A-Za-z]+|--(?:force|recursive))\s+)+)/gi;

  return [...command.matchAll(pattern)].some((match) => {
    const options = match[1].trim().split(/\s+/);
    const recursive = options.some(
      (option) => option === "--recursive" || /^-[^-]*[rR]/.test(option),
    );
    const forced = options.some(
      (option) => option === "--force" || /^-[^-]*f/.test(option),
    );
    return recursive && forced;
  });
};

const destructiveCommand = (command) =>
  isRecursiveForcedRemoval(command) ||
  /\bgit\s+(?:reset\s+--hard|clean\s+-[^\s]*f|checkout\s+--|restore\b)/i.test(
    command,
  ) ||
  /\b(?:mkfs|shutdown|reboot)\b|\bdd\s+if=/i.test(command) ||
  /\b(?:drop\s+(?:database|table)|truncate\s+table)\b/i.test(command);

const isGitPush = (command) => /(?:^|[;&|]\s*)\s*git\s+push\b/i.test(command);

const isForcePush = (command) =>
  isGitPush(command) &&
  /(?:^|\s)(?:-f|--force(?:-if-includes|-with-lease)?)(?:[=\s]|$)/i.test(
    command,
  );

const forbiddenReleaseCommand = (command) =>
  isForcePush(command) ||
  /\bgit\s+push\b[^\n]*(?:\bmain\b|\bmaster\b)/i.test(command) ||
  /\b(?:git\s+merge|gh\s+pr\s+merge)\b/i.test(command) ||
  /\bvercel\b[^\n]*(?:--prod|--production)\b/i.test(command) ||
  /\b(?:npm|pnpm|yarn)\s+publish\b/i.test(command);

const unsafeStagingCommand = (command) =>
  /\bgit\s+add\s+(?:--all|-A|\.)\s*(?:$|[;&|])/i.test(command);

const hasGitCommand = (command, action) =>
  new RegExp(`(?:^|[;&|]\\s*)\\s*git\\s+${action}\\b`, "i").test(command);

const commitStagesTrackedChanges = (command) =>
  /\bgit\s+commit\b[^\n;&|]*(?:\s--all\b|\s-[A-Za-z]*a[A-Za-z]*\b)/i.test(
    command,
  );

const shellTouchesVisualFiles = (command) =>
  ["src/components/", "src/routes/", "src/root.tsx", "src/global.css"].some(
    (path) => command.includes(path),
  ) && mutatesRepository(command);

const shellWords = (value) => {
  const words = [];
  let current = "";
  let quote = "";
  let escaped = false;

  for (const character of value.trim()) {
    if (escaped) {
      current += character;
      escaped = false;
      continue;
    }
    if (character === "\\" && quote !== "'") {
      escaped = true;
      continue;
    }
    if (quote) {
      if (character === quote) quote = "";
      else current += character;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (/\s/.test(character)) {
      if (current) words.push(current);
      current = "";
      continue;
    }
    current += character;
  }

  if (escaped || quote) throw new Error("Unclosed shell quoting");
  if (current) words.push(current);
  return words;
};

const gitAddPathspecs = (command) => {
  const pathspecs = [];
  const pattern = /(?:^|[;&|]\s*)\s*git\s+add\s+([^;&|\n]+)/gi;

  for (const match of command.matchAll(pattern)) {
    if (["`", "$", "*", "?", "["].some((token) => match[1].includes(token))) {
      throw new Error("Dynamic pathspecs are not inspectable");
    }

    let afterOptions = false;
    for (const word of shellWords(match[1])) {
      if (word === "--") {
        afterOptions = true;
        continue;
      }
      if (!afterOptions && word.startsWith("-")) continue;

      const normalized = normalizeRepositoryPath(word);
      if (
        !normalized ||
        normalized === "." ||
        normalized === ".." ||
        normalized.startsWith("../") ||
        normalized.startsWith("/") ||
        normalized.startsWith(":(")
      ) {
        throw new Error("Broad or external pathspec");
      }
      pathspecs.push(normalized);
    }
  }

  if (pathspecs.length === 0) throw new Error("No explicit pathspec");
  return pathspecs;
};

const gitNames = (cwd, args) => {
  const output = execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  });
  return output.split("\0").filter(Boolean).map(normalizeRepositoryPath);
};

const safeWorkingPath = (cwd, path) => {
  const absolute = resolve(cwd, path);
  const root = resolve(cwd);
  return absolute === root || absolute.startsWith(`${root}${sep}`)
    ? absolute
    : null;
};

const readWorkingContent = (cwd, path) => {
  const absolute = safeWorkingPath(cwd, path);
  if (!absolute || !existsSync(absolute) || !statSync(absolute).isFile()) {
    return { content: "", deleted: true };
  }
  const buffer = readFileSync(absolute);
  if (buffer.includes(0)) {
    return { content: "", deleted: false };
  }
  if (buffer.length > MAX_SCANNED_FILE_BYTES) {
    return { content: "", deleted: false, unscannable: true };
  }
  return { content: buffer.toString("utf8"), deleted: false };
};

const readIndexContent = (cwd, path) => {
  try {
    const buffer = execFileSync("git", ["show", `:${path}`], {
      cwd,
      maxBuffer: MAX_SCANNED_FILE_BYTES + 1,
      stdio: ["ignore", "pipe", "ignore"],
    });
    if (buffer.includes(0)) {
      return { content: "", deleted: false };
    }
    if (buffer.length > MAX_SCANNED_FILE_BYTES) {
      return { content: "", deleted: false, unscannable: true };
    }
    return { content: buffer.toString("utf8"), deleted: false };
  } catch {
    try {
      execFileSync("git", ["cat-file", "-e", `:${path}`], {
        cwd,
        stdio: "ignore",
      });
      return { content: "", deleted: false, unscannable: true };
    } catch {
      return { content: "", deleted: true };
    }
  }
};

const mergeFiles = (...collections) => {
  const files = new Map();
  for (const collection of collections) {
    for (const file of collection) files.set(file.path, file);
  }
  return [...files.values()];
};

export function inspectStagedFiles(cwd) {
  return gitNames(cwd, ["diff", "--cached", "--name-only", "-z"]).map(
    (path) => ({ path, ...readIndexContent(cwd, path) }),
  );
}

function inspectWorkingFiles(cwd, pathspecs = [], includeUntracked = true) {
  const separator = pathspecs.length ? ["--", ...pathspecs] : [];
  const tracked = gitNames(cwd, ["diff", "--name-only", "-z", ...separator]);
  const untracked = includeUntracked
    ? gitNames(cwd, [
        "ls-files",
        "--others",
        "--exclude-standard",
        "-z",
        ...separator,
      ])
    : [];

  const explicitFiles = pathspecs.filter((path) => {
    const absolute = safeWorkingPath(cwd, path);
    return absolute && existsSync(absolute) && statSync(absolute).isFile();
  });

  return [...new Set([...tracked, ...untracked, ...explicitFiles])].map(
    (path) => ({
      path,
      ...readWorkingContent(cwd, path),
    }),
  );
}

export function inspectionForCommand(cwd, command) {
  try {
    if (hasGitCommand(command, "add")) {
      return {
        files: mergeFiles(
          inspectStagedFiles(cwd),
          inspectWorkingFiles(cwd, gitAddPathspecs(command)),
        ),
      };
    }
    if (hasGitCommand(command, "commit")) {
      return {
        files: mergeFiles(
          inspectStagedFiles(cwd),
          commitStagesTrackedChanges(command)
            ? inspectWorkingFiles(cwd, [], false)
            : [],
        ),
      };
    }
    return { files: [] };
  } catch {
    return {
      files: [],
      error:
        "Unable to inspect the exact files for staging or commit; use explicit repository-relative paths.",
    };
  }
}

const repositoryFileViolation = (files, designContent) => {
  for (const file of files) {
    if (!file.deleted && containsSensitivePath(file.path)) {
      return `Sensitive credential or personal state file blocked: ${file.path}.`;
    }
    if (!file.deleted && containsSecretValue(file.content)) {
      return `Potential secret detected in ${file.path}; value withheld.`;
    }
    if (!file.deleted && file.unscannable) {
      return `Text content in ${file.path} exceeds the safe inspection limit; staging or commit blocked.`;
    }
  }

  if (!isApproved(designContent)) {
    const visualFile = files.find((file) => isVisualPath(file.path));
    if (visualFile) {
      return `Visual change blocked while DESIGN_STATUS=PENDING: ${visualFile.path}.`;
    }
  }
  return "";
};

export function evaluatePolicy({
  toolName,
  command,
  branch = "",
  designContent = "",
  stagedFiles = [],
  inspectionError = "",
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
  if (isGitPush(command) && PROTECTED_BRANCHES.has(branch)) {
    return deny(`Every push is blocked from protected branch ${branch}.`);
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
  if (inspectionError) return deny(inspectionError);

  const fileViolation = repositoryFileViolation(stagedFiles, designContent);
  if (fileViolation) return deny(fileViolation);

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
    const inspection = inspectionForCommand(
      cwd,
      input.tool_input?.command || "",
    );
    const result = evaluatePolicy({
      toolName: input.tool_name,
      command: input.tool_input?.command || "",
      branch: currentBranch(cwd),
      designContent: designStatus(cwd),
      stagedFiles: inspection.files,
      inspectionError: inspection.error,
    });
    if (result) process.stdout.write(JSON.stringify(result));
  } catch {
    process.stdout.write(
      JSON.stringify(deny("Repository policy hook received invalid input.")),
    );
  }
}
