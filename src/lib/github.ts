import { RepoFile, RepoTree } from "@/types";

const GITHUB_API = "https://api.github.com";

// File extensions to skip (binary/non-text)
const SKIP_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp",
  ".mp4", ".mp3", ".wav", ".mov",
  ".zip", ".tar", ".gz", ".rar",
  ".pdf", ".doc", ".docx",
  ".woff", ".woff2", ".ttf", ".eot",
  ".exe", ".dll", ".so", ".dylib",
  ".lock",
]);

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", ".next", "out",
  "coverage", ".nyc_output", "__pycache__", ".pytest_cache",
  "vendor", ".turbo",
]);

const MAX_FILE_SIZE = 100 * 1024; // 100 KB per file
const MAX_TOTAL_FILES = 80;

function getHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github.v3+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function parseGithubUrl(url: string): { owner: string; repo: string } {
  const cleaned = url.replace(/\/$/, "").replace(/\.git$/, "");
  const match = cleaned.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) throw new Error("Invalid GitHub URL. Expected format: https://github.com/owner/repo");
  return { owner: match[1], repo: match[2] };
}

async function getDefaultBranch(owner: string, repo: string): Promise<string> {
  const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { message?: string }).message || `Repo not found: ${owner}/${repo}`);
  }
  const data = await res.json();
  return data.default_branch || "main";
}

async function getFileTree(owner: string, repo: string, branch: string) {
  const res = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
    { headers: getHeaders() }
  );
  if (!res.ok) throw new Error("Failed to fetch file tree");
  const data = await res.json();
  return data.tree as Array<{ path: string; type: string; size?: number }>;
}

async function fetchFileContent(owner: string, repo: string, path: string): Promise<string> {
  const res = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(path)}`,
    { headers: getHeaders() }
  );
  if (!res.ok) return "";
  const data = await res.json();
  if (data.encoding === "base64" && data.content) {
    return Buffer.from(data.content, "base64").toString("utf-8");
  }
  return "";
}

function shouldSkipPath(path: string): boolean {
  const parts = path.split("/");
  if (parts.some((p) => SKIP_DIRS.has(p))) return true;
  const ext = path.substring(path.lastIndexOf(".")).toLowerCase();
  if (SKIP_EXTENSIONS.has(ext)) return true;
  return false;
}

export async function fetchRepo(url: string): Promise<RepoTree> {
  const { owner, repo } = parseGithubUrl(url);
  const branch = await getDefaultBranch(owner, repo);
  const tree = await getFileTree(owner, repo, branch);

  const eligibleFiles = tree.filter(
    (item) =>
      item.type === "blob" &&
      !shouldSkipPath(item.path) &&
      (item.size ?? 0) <= MAX_FILE_SIZE
  );

  // Prioritise important files first
  const priority = (path: string) => {
    if (path.match(/^(README|CONTRIBUTING|ARCHITECTURE)/i)) return 0;
    if (path.match(/\.(ts|tsx|js|jsx|py|go|rs|java|rb|php)$/)) return 1;
    if (path.match(/\.(json|yaml|yml|toml|env\.example)$/)) return 2;
    return 3;
  };

  eligibleFiles.sort((a, b) => priority(a.path) - priority(b.path));

  const selected = eligibleFiles.slice(0, MAX_TOTAL_FILES);

  const files: RepoFile[] = await Promise.all(
    selected.map(async (item) => {
      const content = await fetchFileContent(owner, repo, item.path);
      return { path: item.path, content, size: item.size ?? 0 };
    })
  );

  return {
    owner,
    repo,
    branch,
    files: files.filter((f) => f.content.length > 0),
    totalFiles: tree.filter((t) => t.type === "blob").length,
  };
}

export function buildRepoContext(repoTree: RepoTree): string {
  const header = `Repository: ${repoTree.owner}/${repoTree.repo} (branch: ${repoTree.branch})\nTotal files in repo: ${repoTree.totalFiles}\nFiles loaded for analysis: ${repoTree.files.length}\n\n`;

  const fileContents = repoTree.files
    .map((f) => `### FILE: ${f.path}\n\`\`\`\n${f.content}\n\`\`\``)
    .join("\n\n");

  return header + fileContents;
}
