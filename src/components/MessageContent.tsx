import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";

interface MessageContentProps {
  content: string;
  isUser?: boolean;
}

function renderInlineFormatting(text: string, isUser: boolean): ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className={`rounded-md px-1.5 py-0.5 font-mono text-[0.86em] ${
            isUser
              ? "bg-white/20 text-white"
              : "bg-slate-900/8 text-[#0055CC] dark:bg-white/12 dark:text-[#7CC0FF]"
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="my-2 overflow-hidden rounded-2xl border border-white/70 bg-white/60 backdrop-blur-md dark:border-white/15 dark:bg-black/30">
      <div className="flex items-center justify-between border-b border-slate-900/10 px-3 py-1.5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
        <span className="font-mono">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium transition-colors hover:bg-slate-900/8 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="cute-scroll overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-[#162033] dark:text-[#EAF0FA]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MessageContent({ content, isUser = false }: MessageContentProps) {
  if (!content) return null;

  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="min-w-0 space-y-1.5 text-[15px] leading-[1.55] [overflow-wrap:anywhere]">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith("```") && segment.endsWith("```")) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const language = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : "";
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;
          return <CodeBlock key={segIdx} code={code.trimEnd()} language={language} />;
        }

        const lines = segment.split("\n");
        const blocks: ReactNode[] = [];
        let listItems: { ordered: boolean; text: string }[] = [];

        const flushList = (keyPrefix: string) => {
          if (listItems.length === 0) return;
          const isOrdered = listItems[0].ordered;
          const Tag = isOrdered ? "ol" : "ul";
          blocks.push(
            <Tag
              key={`${keyPrefix}-list-${blocks.length}`}
              className={`my-1 space-y-1 pl-5 ${isOrdered ? "list-decimal" : "list-disc"}`}
            >
              {listItems.map((item, liIdx) => (
                <li key={liIdx}>{renderInlineFormatting(item.text, isUser)}</li>
              ))}
            </Tag>
          );
          listItems = [];
        };

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();
          const bulletMatch = /^[-*]\s+(.+)$/.exec(trimmed);
          const orderedMatch = /^\d+\.\s+(.+)$/.exec(trimmed);

          if (bulletMatch) {
            if (listItems.length > 0 && listItems[0].ordered) flushList(`${segIdx}-${lineIdx}`);
            listItems.push({ ordered: false, text: bulletMatch[1] });
            return;
          }
          if (orderedMatch) {
            if (listItems.length > 0 && !listItems[0].ordered) flushList(`${segIdx}-${lineIdx}`);
            listItems.push({ ordered: true, text: orderedMatch[1] });
            return;
          }

          flushList(`${segIdx}-${lineIdx}`);

          if (!trimmed) {
            return;
          }

          const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
          if (headingMatch) {
            blocks.push(
              <p key={`${segIdx}-${lineIdx}`} className="font-display pt-0.5 text-base font-bold">
                {renderInlineFormatting(headingMatch[2], isUser)}
              </p>
            );
            return;
          }

          blocks.push(
            <p key={`${segIdx}-${lineIdx}`}>{renderInlineFormatting(line, isUser)}</p>
          );
        });

        flushList(`${segIdx}-end`);

        return <div key={segIdx} className="space-y-1">{blocks}</div>;
      })}
    </div>
  );
}
