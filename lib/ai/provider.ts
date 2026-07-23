import type { AIProviderType, AIConfig } from '@/types';
import type { AIChatMessage } from './types';

const DEFAULT_CONFIGS: Record<AIProviderType, { baseUrl: string; model: string }> = {
  openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.0-flash' },
  claude: { baseUrl: 'https://api.anthropic.com/v1', model: 'claude-3-haiku-20240307' },
  ollama: { baseUrl: 'http://localhost:11434', model: 'llama3.2' },
};

export function buildConfig(partial: Partial<AIConfig>): AIConfig {
  const defaults = DEFAULT_CONFIGS[partial.provider || 'openai'];
  return {
    provider: partial.provider || 'openai',
    apiKey: partial.apiKey || '',
    baseUrl: partial.baseUrl || defaults.baseUrl,
    model: partial.model || defaults.model,
  };
}

async function openaiChat(config: AIConfig, messages: AIChatMessage[], system?: string): Promise<string> {
  const body: Record<string, unknown> = {
    model: config.model,
    messages: system ? [{ role: 'system', content: system }, ...messages] : messages,
  };
  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`OpenAI API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function geminiChat(config: AIConfig, messages: AIChatMessage[], system?: string): Promise<string> {
  const contents = messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  const body: Record<string, unknown> = { contents };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  const res = await fetch(`${config.baseUrl}/models/${config.model}:generateContent?key=${config.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Gemini API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function claudeChat(config: AIConfig, messages: AIChatMessage[], system?: string): Promise<string> {
  const body: Record<string, unknown> = {
    model: config.model,
    max_tokens: 4096,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  };
  if (system) body.system = system;
  const res = await fetch(`${config.baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Claude API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.content?.[0]?.text || '';
}

async function ollamaChat(config: AIConfig, messages: AIChatMessage[], system?: string): Promise<string> {
  const ollamaMessages = system
    ? [{ role: 'system', content: system }, ...messages]
    : messages;
  const res = await fetch(`${config.baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.model, messages: ollamaMessages, stream: false }),
  });
  if (!res.ok) throw new Error(`Ollama API error: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.message?.content || '';
}

const PROVIDERS: Record<AIProviderType, (config: AIConfig, messages: AIChatMessage[], system?: string) => Promise<string>> = {
  openai: openaiChat,
  gemini: geminiChat,
  claude: claudeChat,
  ollama: ollamaChat,
};

export function chat(config: AIConfig, messages: AIChatMessage[], system?: string): Promise<string> {
  const fn = PROVIDERS[config.provider];
  if (!fn) throw new Error(`Unknown provider: ${config.provider}`);
  return fn(config, messages, system);
}

export async function chatJSON<T>(config: AIConfig, messages: AIChatMessage[], system?: string): Promise<T> {
  const jsonSystem = `${system || ''}\n\nRespond ONLY with valid JSON. No markdown, no code fences.`;
  const text = await chat(config, messages, jsonSystem);
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  return JSON.parse(cleaned) as T;
}
