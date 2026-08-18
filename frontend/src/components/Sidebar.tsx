import { MessageSquarePlus, ChevronLeft, ChevronRight, LogOut, User } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import type { Conversation } from '../stores/chatStore';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  conversations: Conversation[];
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  currentConversationId: string | null;
}

export default function Sidebar({
  isOpen,
  onToggle,
  conversations,
  onNewChat,
  onSelectConversation,
  currentConversationId,
}: SidebarProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`
          fixed md:relative z-40 h-full
          bg-dark-800 border-r border-dark-700
          transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0 md:w-0'}
          flex flex-col
        `}
      >
        <div className="flex items-center justify-between p-4">
          <button
            onClick={onNewChat}
            className="flex-1 flex items-center gap-2 px-4 py-3 rounded-xl bg-dark-700 hover:bg-dark-600 text-dark-100 transition-colors"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span className="text-sm font-medium">New Chat</span>
          </button>
          <button
            onClick={onToggle}
            className="hidden md:flex p-2 rounded-lg hover:bg-dark-700 text-dark-400 ml-2"
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          {conversations.length === 0 ? (
            <div className="text-center py-8 text-dark-400 text-sm">
              No conversations yet
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`
                  w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors
                  ${
                    currentConversationId === conv.id
                      ? 'bg-accent-500/10 text-accent-400'
                      : 'text-dark-200 hover:bg-dark-700'
                  }
                `}
              >
                <div className="truncate font-medium">{conv.title || 'New Chat'}</div>
                <div className="text-xs text-dark-400 mt-0.5">
                  {new Date(conv.updated_at).toLocaleDateString()}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="p-3 border-t border-dark-700">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-accent-500/20 flex items-center justify-center">
              <User className="w-4 h-4 text-accent-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-dark-100 truncate">
                {user?.name || 'User'}
              </div>
              <div className="text-xs text-dark-400 truncate">
                {user?.email || ''}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-dark-700 text-dark-400 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
