import { forwardRef, useEffect, useRef } from 'react';
import type { Message } from '../stores/chatStore';
import MessageBubble from './MessageBubble';

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
  hasMore: boolean;
  onLoadOlder: () => Promise<void>;
}

const ChatArea = forwardRef<HTMLDivElement, ChatAreaProps>(
  ({ messages, isLoading, isStreaming, hasMore, onLoadOlder }, ref) => {
    const internalRef = useRef<HTMLDivElement>(null);
    const shouldAutoScroll = useRef(true);
    const pendingScrollAdjust = useRef<number | null>(null);
    const isLoadingOlderRef = useRef(false);

    const setRefs = (el: HTMLDivElement | null) => {
      (internalRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };

    useEffect(() => {
      const el = internalRef.current;
      if (!el) return;
      const handleScroll = () => {
        const isAtBottom =
          el.scrollHeight - el.scrollTop - el.clientHeight < 100;
        shouldAutoScroll.current = isAtBottom;

        if (
          !isLoadingOlderRef.current &&
          el.scrollTop < 50 &&
          !isLoading &&
          hasMore &&
          messages.length > 0
        ) {
          isLoadingOlderRef.current = true;
          const prevHeight = el.scrollHeight;
          onLoadOlder().finally(() => {
            pendingScrollAdjust.current = prevHeight;
            isLoadingOlderRef.current = false;
          });
        }
      };
      el.addEventListener('scroll', handleScroll, { passive: true });
      return () => el.removeEventListener('scroll', handleScroll);
    }, [isLoading, messages.length, onLoadOlder]);

    useEffect(() => {
      if (pendingScrollAdjust.current !== null && internalRef.current) {
        const prevHeight = pendingScrollAdjust.current;
        const newHeight = internalRef.current.scrollHeight;
        internalRef.current.scrollTop = newHeight - prevHeight;
        pendingScrollAdjust.current = null;
      }
    }, [messages]);

    useEffect(() => {
      if (shouldAutoScroll.current && internalRef.current) {
        internalRef.current.scrollTop = internalRef.current.scrollHeight;
      }
    }, [messages, isStreaming]);

    return (
      <div
        ref={setRefs}
        className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth"
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-accent-500/10 flex items-center justify-center mb-4">
                <span className="text-3xl">💬</span>
              </div>
              <h2 className="text-xl font-semibold text-dark-100 mb-2">
                How can I help you today?
              </h2>
              <p className="text-dark-300 text-sm max-w-sm">
                Start a conversation by typing a message below. I'm here to
                assist with anything you need.
              </p>
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </div>
      </div>
    );
  }
);

ChatArea.displayName = 'ChatArea';

export default ChatArea;
