import { api } from '../lib/axios';
import { useAuthStore } from '../stores/authStore';

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export async function getConversations(): Promise<Conversation[]> {
  const { data } = await api.get('/chat/');
  return (data || []).map((item: Record<string, unknown>) => ({
    id: String(item.conversation_id),
    title: String(item.title || ''),
    created_at: item.created_at ? new Date(item.created_at as string).toISOString() : new Date().toISOString(),
    updated_at: item.updated_at ? new Date(item.updated_at as string).toISOString() : new Date().toISOString(),
  }));
}

export async function getMessages(
  conversationId: string,
  cursorId?: string,
  limit = 20
): Promise<{ messages: Message[]; hasMore: boolean }> {
  const params: Record<string, string | number> = { limit };
  if (cursorId) {
    params.cursor_id = cursorId;
  }
  const { data } = await api.get(`/messages/${conversationId}`, { params });
  const list = Array.isArray(data?.messages) ? data.messages : [];
  return {
    messages: list.map((item: Record<string, unknown>) => ({
      id: String(item.id),
      conversation_id: String(item.conversation_id),
      role: item.role === 'assistant' ? 'assistant' : 'user',
      content: String(item.content),
      created_at: item.created_at ? new Date(item.created_at as string).toISOString() : new Date().toISOString(),
    })),
    hasMore: Boolean(data?.has_more),
  };
}

export async function login(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string }> {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function signup(
  name: string,
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string }> {
  const { data } = await api.post('/auth/signup', { name, email, password });
  return data;
}

export function getAuthHeader(): Record<string, string> {
  const token = useAuthStore.getState().token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
