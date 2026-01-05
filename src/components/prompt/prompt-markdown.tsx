"use client";

import type { HTMLAttributes } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

type PromptMarkdownProps = {
  content: string;
};

type MarkdownCodeProps = HTMLAttributes<HTMLElement> & {
  inline?: boolean;
};

const CodeBlock = ({ inline, className, children, ...props }: MarkdownCodeProps) => {
  const match = /language-(\w+)/.exec(className ?? "");
  if (!inline && match) {
    return (
      <pre className={className}>
        <code {...props}>{children}</code>
      </pre>
    );
  }
  return (
    <code className={className} {...props}>
      {children}
    </code>
  );
};

const components: Components = {
  code: CodeBlock,
};

export function PromptMarkdown({ content }: PromptMarkdownProps) {
  return (
    <div className="prose prose-slate dark:prose-invert max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
