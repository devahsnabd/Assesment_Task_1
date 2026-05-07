"use client";

import { useState } from "react";
import { RepoTree } from "@/types";
import RepoInput from "@/components/RepoInput";
import FileTree from "@/components/FileTree";
import ChatInterface from "@/components/ChatInterface";

export default function Home() {
  const [repoTree, setRepoTree] = useState<RepoTree | null>(null);
  const [repoUrl, setRepoUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleRepoLoaded(tree: RepoTree, url: string) {
    setRepoTree(tree);
    setRepoUrl(url);
  }

  function handleReset() {
    setRepoTree(null);
    setRepoUrl("");
  }

  return (
    <div className="h-full bg-gray-950 text-gray-100 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-100">Codebase Investigator</h1>
            <p className="text-xs text-gray-500">AI-powered GitHub repository analysis</p>
          </div>
        </div>
        {repoTree && (
          <button
            onClick={handleReset}
            className="text-xs text-gray-400 hover:text-gray-200 border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-colors"
          >
            Load different repo
          </button>
        )}
      </header>

      {/* Landing / Loading state */}
      {!repoTree && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-100 mb-2">Explore any GitHub repo</h2>
            <p className="text-gray-400 text-sm max-w-md">
              Paste a public GitHub repository URL and ask questions. Get answers grounded in specific files and line numbers.
            </p>
          </div>
          <RepoInput
            onRepoLoaded={handleRepoLoaded}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />
          {isLoading && (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-gray-400">Fetching repository files...</p>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full mt-4">
            {[
              { icon: "🔍", title: "Deep analysis", desc: "Reads up to 80 source files and understands the full codebase" },
              { icon: "📎", title: "File references", desc: "Every answer cites exact file paths and line numbers" },
              { icon: "💬", title: "Conversational", desc: "Ask follow-up questions across a full chat session" },
            ].map((f) => (
              <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="text-xl mb-2">{f.icon}</div>
                <p className="text-sm font-medium text-gray-200 mb-1">{f.title}</p>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main layout when repo is loaded */}
      {repoTree && (
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Sidebar */}
          <aside className="w-56 shrink-0 border-r border-gray-800 overflow-hidden flex flex-col">
            <FileTree repoTree={repoTree} />
          </aside>

          {/* Chat */}
          <main className="flex-1 overflow-hidden flex flex-col">
            <ChatInterface repoTree={repoTree} repoUrl={repoUrl} />
          </main>
        </div>
      )}
    </div>
  );
}
