"use client";

import { useState } from "react";
import { RepoTree } from "@/types";

interface Props {
  repoTree: RepoTree;
}

function buildTree(files: string[]) {
  const tree: Record<string, unknown> = {};
  for (const file of files) {
    const parts = file.split("/");
    let node = tree;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!node[parts[i]]) node[parts[i]] = {};
      node = node[parts[i]] as Record<string, unknown>;
    }
    node[parts[parts.length - 1]] = null;
  }
  return tree;
}

function TreeNode({ name, node, depth }: { name: string; node: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isDir = node !== null && typeof node === "object";

  if (!isDir) {
    return (
      <div
        className="flex items-center gap-1 py-0.5 px-2 rounded hover:bg-gray-800 cursor-default"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <span className="text-gray-500 text-xs">&#x2015;</span>
        <span className="text-gray-300 text-xs truncate">{name}</span>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 py-0.5 px-2 rounded hover:bg-gray-800 w-full text-left"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <span className="text-emerald-500 text-xs">{open ? "▾" : "▸"}</span>
        <span className="text-gray-200 text-xs font-medium">{name}</span>
      </button>
      {open && (
        <div>
          {Object.entries(node as Record<string, unknown>)
            .sort(([, a], [, b]) => {
              const aIsDir = a !== null && typeof a === "object" ? 0 : 1;
              const bIsDir = b !== null && typeof b === "object" ? 0 : 1;
              return aIsDir - bIsDir;
            })
            .map(([key, val]) => (
              <TreeNode key={key} name={key} node={val} depth={depth + 1} />
            ))}
        </div>
      )}
    </div>
  );
}

export default function FileTree({ repoTree }: Props) {
  const tree = buildTree(repoTree.files.map((f) => f.path));

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-2 border-b border-gray-800">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Files</p>
        <p className="text-xs text-gray-500 mt-0.5">
          {repoTree.files.length} loaded / {repoTree.totalFiles} total
        </p>
      </div>
      <div className="overflow-y-auto flex-1 py-1">
        {Object.entries(tree)
          .sort(([, a], [, b]) => {
            const aIsDir = a !== null && typeof a === "object" ? 0 : 1;
            const bIsDir = b !== null && typeof b === "object" ? 0 : 1;
            return aIsDir - bIsDir;
          })
          .map(([key, val]) => (
            <TreeNode key={key} name={key} node={val} depth={0} />
          ))}
      </div>
    </div>
  );
}
