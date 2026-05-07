export interface RepoFile {
  path: string;
  content: string;
  size: number;
}

export interface RepoTree {
  owner: string;
  repo: string;
  branch: string;
  files: RepoFile[];
  totalFiles: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  references?: FileReference[];
}

export interface FileReference {
  file: string;
  lines?: string;
  snippet?: string;
}

export interface ChatSession {
  repoUrl: string;
  repoTree: RepoTree | null;
  messages: Message[];
}
