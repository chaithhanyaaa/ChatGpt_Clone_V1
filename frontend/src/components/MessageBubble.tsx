import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { Message } from '../stores/chatStore';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
    >
      <div
        className={`
          max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3
          ${
            isUser
              ? 'bg-accent-500 text-white rounded-br-md'
              : 'bg-dark-800 text-dark-100 border border-dark-700 rounded-bl-md'
          }
        `}
      >
        {isUser ? (
          <p className="text-sm md:text-base whitespace-pre-wrap break-words">
            {message.content}
          </p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');
                  const isInline = !match && !codeString.includes('\n');

                  if (isInline) {
                    return (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-dark-700 text-accent-400 text-sm"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  }

                  return (
                    <div className="relative group my-3">
                      <div className="flex items-center justify-between px-4 py-2 bg-dark-700 rounded-t-xl">
                        <span className="text-xs text-dark-300 font-mono">
                          {match ? match[1] : 'code'}
                        </span>
                        <button
                          onClick={() => copyToClipboard(codeString)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-dark-600 text-dark-300 hover:text-dark-100 transition-colors"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-green-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span className="text-xs">{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match ? match[1] : 'text'}
                        PreTag="div"
                        customStyle={{
                          margin: 0,
                          borderRadius: '0 0 0.75rem 0.75rem',
                          fontSize: '0.875rem',
                        }}
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    </div>
                  );
                },
                p({ children }) {
                  return <p className="mb-3 last:mb-0">{children}</p>;
                },
                ul({ children }) {
                  return <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>;
                },
                ol({ children }) {
                  return <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>;
                },
                a({ href, children }) {
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent-400 hover:text-accent-500 underline"
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {message.content || ' '}
            </ReactMarkdown>
            {message.content === '' && (
              <div className="flex items-center gap-1 pt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-cursor" />
                <div className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-cursor" style={{ animationDelay: '0.2s' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-dark-400 animate-cursor" style={{ animationDelay: '0.4s' }} />
              </div>
            )}
          </div>
        )}

        <div
          className={`
            text-xs mt-2 opacity-60
            ${isUser ? 'text-right text-white/70' : 'text-dark-400'}
          `}
        >
          {new Date(message.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </div>
  );
}
