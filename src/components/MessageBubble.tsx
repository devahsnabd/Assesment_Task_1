"use client";

import { ReactNode } from "react";
import { Message } from "@/types";

interface Props {
  message: Message;
}

function parseInline(text: string, key: string): ReactNode {
  const parts = text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**"))
          return <strong key={`${key}-${i}`} className="font-semibold text-white">{p.slice(2, -2)}</strong>;
        if (p.startsWith("*") && p.endsWith("*"))
          return <em key={`${key}-${i}`} className="italic">{p.slice(1, -1)}</em>;
        if (p.startsWith("`") && p.endsWith("`"))
          return <code key={`${key}-${i}`} className="bg-gray-800 text-emerald-400 px-1 py-0.5 rounded text-xs font-mono">{p.slice(1, -1)}</code>;
        return <span key={`${key}-${i}`}>{p}</span>;
      })}
    </>
  );
}

function renderMarkdown(content: string): ReactNode {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <>
      {segments.map((seg, si) => {
        if (seg.startsWith("```")) {
          const inner = seg.slice(3, -3);
          const nl = inner.indexOf("\n");
          const lang = nl >= 0 ? inner.slice(0, nl).trim() : "";
          const code = nl >= 0 ? inner.slice(nl + 1) : inner;
          return (
            <pre key={si} className="bg-gray-950 border border-gray-700 rounded-lg p-3 my-3 overflow-x-auto text-xs text-emerald-300">
              {lang && <span className="text-gray-500 block mb-2 font-mono">{lang}</span>}
              <code className="whitespace-pre">{code}</code>
            </pre>
          );
        }

        const lines = seg.split("\n");
        const nodes: ReactNode[] = [];
        let i = 0;

        while (i < lines.length) {
          const line = lines[i];

          const heading = line.match(/^(#{1,3}) (.+)/);
          if (heading) {
            const sizeClass = heading[1].length === 1 ? "text-base" : "text-sm";
            nodes.push(
              <p key={`${si}-${i}`} className={`${sizeClass} font-semibold text-white mt-4 mb-1`}>
                {parseInline(heading[2], `${si}-h-${i}`)}
              </p>
            );
            i++;
            continue;
          }

          if (/^[-*] /.test(line)) {
            const items: string[] = [];
            while (i < lines.length && /^[-*] /.test(lines[i])) {
              items.push(lines[i].replace(/^[-*] /, ""));
              i++;
            }
            nodes.push(
              <ul key={`${si}-ul-${i}`} className="my-2 space-y-1 pl-1">
                {items.map((item, ii) => (
                  <li key={ii} className="flex gap-2">
                    <span className="text-emerald-500 shrink-0 mt-0.5">•</span>
                    <span>{parseInline(item, `${si}-li-${ii}`)}</span>
                  </li>
                ))}
              </ul>
            );
            continue;
          }

          if (/^\d+\. /.test(line)) {
            const items: string[] = [];
            const start = parseInt(line.match(/^(\d+)/)![1], 10);
            while (i < lines.length && /^\d+\. /.test(lines[i])) {
              items.push(lines[i].replace(/^\d+\. /, ""));
              i++;
            }
            nodes.push(
              <ol key={`${si}-ol-${i}`} className="my-2 space-y-1 pl-1">
                {items.map((item, ii) => (
                  <li key={ii} className="flex gap-2">
                    <span className="text-emerald-500 shrink-0 w-5 text-right">{start + ii}.</span>
                    <span>{parseInline(item, `${si}-oli-${ii}`)}</span>
                  </li>
                ))}
              </ol>
            );
            continue;
          }

          if (line.trim() === "") {
            if (nodes.length > 0) nodes.push(<div key={`${si}-br-${i}`} className="h-2" />);
          } else {
            nodes.push(
              <p key={`${si}-${i}`} className="leading-relaxed">
                {parseInline(line, `${si}-p-${i}`)}
              </p>
            );
          }
          i++;
        }

        return <div key={si}>{nodes}</div>;
      })}
    </>
  );
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-[70%] bg-emerald-700 text-white rounded-2xl rounded-br-sm px-4 py-2.5 text-sm leading-relaxed">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-6">
      <div className="w-7 h-7 rounded-full bg-emerald-700 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">
        AI
      </div>
      <div className="flex-1 min-w-0 text-sm text-gray-100">
        {renderMarkdown(message.content)}
      </div>
    </div>
  );
}
