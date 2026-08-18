import { useState, useEffect, useRef, useCallback } from 'react';
import type { Message } from '../stores/chatStore';
import { useChatStore } from '../stores/chatStore';
import { useAuthStore } from '../stores/authStore';
import { getConversations, getMessages } from '../services/chatApi';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import ChatInput from '../components/ChatInput';
import { MessageSquarePlus } from 'lucide-react';

export default function Chat() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const {
    conversations,
    setConversations,
    activeConversation,
    setActiveConversation,
    appendMessage,
    updateLastAssistantMessage,
    setMessages,
    setLoading,
    isLoading,
    isStreaming,
    setStreaming,
    hasMore,
  } = useChatStore();

  const token = useAuthStore((state) => state.token);
  const chatAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch {
      // silently ignore
    }
  };

  const handleNewChat = () => {
    setActiveConversation(null);
    setMessages([]);
    setSidebarOpen(false);
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConversation(id);
    setMessages([]);
    setLoading(true);
    try {
      const { messages, hasMore } = await getMessages(id);
      setMessages(messages);
      useChatStore.setState({ hasMore });

      requestAnimationFrame(() => {
        if (chatAreaRef.current) {
          chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
        }
      });
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
    setSidebarOpen(false);
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isStreaming) return;

    const userMessage = {
      id: crypto.randomUUID(),
      conversation_id: activeConversation || '',
      role: 'user' as const,
      content,
      created_at: new Date().toISOString(),
    };

    appendMessage(userMessage);

    const assistantMessage = {
      id: crypto.randomUUID(),
      conversation_id: activeConversation || '',
      role: 'assistant' as const,
      content: '',
      created_at: new Date().toISOString(),
    };
    appendMessage(assistantMessage);
    setStreaming(true);

    try {
      const payload: Record<string, unknown> = { message: content };
      if (activeConversation) {
        payload.conversation_id = activeConversation;
      }

      console.log('Active Conversation:', activeConversation);
      console.log('Sending Payload:', payload);

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/chat/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error('Stream failed');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let buffer = '';
      let detectedConversationId: string | null = null;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          if (!detectedConversationId) {
            const newlineIndex = buffer.indexOf('\n');
            if (newlineIndex !== -1) {
              const jsonLine = buffer.slice(0, newlineIndex);
              try {
                const meta = JSON.parse(jsonLine);
                if (meta.type === 'conversation' && meta.conversation_id) {
                  detectedConversationId = meta.conversation_id;
                  console.log('Received Conversation ID:', detectedConversationId);
                  setActiveConversation(detectedConversationId);
                  loadConversations();
                  buffer = buffer.slice(newlineIndex + 1);
                }
              } catch {
                // not valid JSON metadata
              }
            }
          }

          if (buffer) {
            accumulated += buffer;
            buffer = '';
            updateLastAssistantMessage(accumulated);
          }
        }
      }

      if (!detectedConversationId && activeConversation) {
        detectedConversationId = activeConversation;
      }
    } catch {
      updateLastAssistantMessage('Sorry, something went wrong.');
    } finally {
      setStreaming(false);
    }
  };

  const handleLoadOlder = useCallback(async () => {
    if (!activeConversation || !hasMore || isLoading) return;
    const oldestMessage = useChatStore.getState().messages[0];
    if (!oldestMessage) return;

    setLoading(true);
    try {
      const { messages, hasMore } = await getMessages(
        activeConversation,
        oldestMessage.id
      );
      setMessages([...messages, ...useChatStore.getState().messages]);
      useChatStore.setState({ hasMore });
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [activeConversation, hasMore, isLoading, setMessages, setLoading]);

  return (
    <div className="flex h-screen bg-dark-900">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        conversations={conversations}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        currentConversationId={activeConversation}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-3 px-4 py-3 border-b border-dark-700 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-dark-700 text-dark-200"
          >
            <MessageSquarePlus className="w-5 h-5" />
          </button>
          <span className="font-semibold text-dark-100">AI Chat</span>
        </header>

        <ChatArea
          ref={chatAreaRef}
          messages={useChatStore((state: { messages: Message[] }) => state.messages)}
          isLoading={isLoading}
          isStreaming={isStreaming}
          hasMore={hasMore}
          onLoadOlder={handleLoadOlder}
        />

        <ChatInput onSend={handleSendMessage} disabled={isStreaming} />
      </div>
    </div>
  );
}
