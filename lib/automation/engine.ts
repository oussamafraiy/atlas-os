import type { AutoNode, AutoEdge } from '@/types';
import type { WorkflowExecution } from './types';
import { NODE_DEFS } from './nodes';

export function validateWorkflow(nodes: AutoNode[], edges: AutoEdge[]): string[] {
  const errors: string[] = [];
  const startNodes = nodes.filter(n => n.type === 'trigger' || n.type === 'webhook');
  if (startNodes.length === 0) errors.push('Workflow must have a trigger or webhook node');

  const nodeIds = new Set(nodes.map(n => n.id));
  for (const edge of edges) {
    if (!nodeIds.has(edge.from)) errors.push(`Edge references unknown node: ${edge.from}`);
    if (!nodeIds.has(edge.to)) errors.push(`Edge references unknown node: ${edge.to}`);
  }
  return errors;
}

export function topologicalSort(nodes: AutoNode[], edges: AutoEdge[]): AutoNode[] {
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const n of nodes) { inDegree.set(n.id, 0); adj.set(n.id, []); }
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) || 0) + 1);
  }
  const queue = nodes.filter(n => (inDegree.get(n.id) || 0) === 0).map(n => n.id);
  const sorted: AutoNode[] = [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    const node = nodes.find(n => n.id === id);
    if (node) sorted.push(node);
    for (const next of adj.get(id) || []) {
      const deg = (inDegree.get(next) || 1) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    }
  }
  return sorted;
}

export function resolveExpression(expr: string, data: Record<string, unknown>): unknown {
  return expr.replace(/\{\{(\$json(?:\.\w+)*)\}\}/g, (_, path) => {
    const parts = path.replace('$json', '').split('.').filter(Boolean);
    let val: unknown = data;
    for (const p of parts) {
      if (val && typeof val === 'object') val = (val as Record<string, unknown>)[p];
      else return `{{${path}}}`;
    }
    return val !== undefined ? String(val) : `{{${path}}}`;
  });
}

export async function executeNode(node: AutoNode, inputData: Record<string, unknown>): Promise<Record<string, unknown>> {
  const def = NODE_DEFS[node.type];
  const config = { ...def?.defaultConfig, ...node.config };

  switch (node.type) {
    case 'trigger':
      return { triggered: true, timestamp: new Date().toISOString(), mode: config.mode };

    case 'webhook': {
      if (config.direction === 'send' && config.url) {
        const res = await fetch(config.url, {
          method: config.method || 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inputData),
        });
        return { status: res.status, ok: res.ok, data: await res.json().catch(() => ({})) };
      }
      return { received: true, data: inputData };
    }

    case 'gmail': {
      const token = config.accessToken;
      const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
      if (config.action === 'send') {
        const utf8Bytes = new TextEncoder().encode(
          `To: ${config.to}\nSubject: ${config.subject}\n\n${resolveExpression(config.body || '', inputData)}`
        );
        const raw = btoa(String.fromCharCode(...utf8Bytes));
        const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
          method: 'POST', headers, body: JSON.stringify({ raw }),
        });
        const data = await res.json();
        return { messageId: data.id, threadId: data.threadId };
      }
      const q = config.action === 'search' && config.query ? `?q=${encodeURIComponent(config.query)}` : '';
      const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages${q}&maxResults=${config.maxResults || 10}`, { headers });
      const data = await res.json();
      return { messages: data.messages || [] };
    }

    case 'discord': {
      const url = config.webhookUrl || '';
      if (!url) return { error: 'No webhook URL configured' };
      const body: Record<string, unknown> = {};
      if (config.action === 'embed') {
        body.embeds = [{ title: config.title || 'Message', description: resolveExpression(config.message || '', inputData), color: 0x5865F2 }];
      } else {
        body.content = resolveExpression(config.message || '', inputData);
      }
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      return { status: res.status, ok: res.ok };
    }

    case 'telegram': {
      const token = config.botToken;
      if (!token) return { error: 'No bot token configured' };
      const text = resolveExpression(config.message || '', inputData);
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: config.chatId, text, parse_mode: 'Markdown' }),
      });
      return { ok: res.ok, result: await res.json().catch(() => ({})) };
    }

    case 'calendar': {
      const token = config.accessToken;
      const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
      if (config.action === 'create') {
        const event = {
          summary: resolveExpression(config.summary || '', inputData),
          description: resolveExpression(config.description || '', inputData),
          start: { dateTime: config.startDate || new Date().toISOString(), timeZone: 'UTC' },
          end: { dateTime: config.endDate || new Date(Date.now() + 3600000).toISOString(), timeZone: 'UTC' },
        };
        const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
          method: 'POST', headers, body: JSON.stringify(event),
        });
        const data = await res.json();
        return { eventId: data.id, htmlLink: data.htmlLink };
      }
      if (config.action === 'list') {
        const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${new Date().toISOString()}&maxResults=10`, { headers });
        const data = await res.json();
        return { events: data.items || [] };
      }
      return {};
    }

    case 'notion': {
      const apiKey = config.apiKey;
      if (!apiKey) return { error: 'No Notion API key configured' };
      const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Notion-Version': '2022-06-28' };
      if (config.action === 'query' && config.databaseId) {
        const res = await fetch(`https://api.notion.com/v1/databases/${config.databaseId}/query`, { method: 'POST', headers });
        return { results: (await res.json()).results || [] };
      }
      if (config.action === 'create' && config.databaseId) {
        const res = await fetch('https://api.notion.com/v1/pages', {
          method: 'POST', headers,
          body: JSON.stringify({
            parent: { database_id: config.databaseId },
            properties: { title: { title: [{ text: { content: resolveExpression(config.title || '', inputData) } }] } },
          }),
        });
        return { page: await res.json() };
      }
      return {};
    }

    case 'drive': {
      const token = config.accessToken;
      const headers = { Authorization: `Bearer ${token}` };
      if (config.action === 'list') {
        const q = config.folderId ? `'${config.folderId}'+in+parents` : '';
        const res = await fetch(`https://www.googleapis.com/drive/v3/files?pageSize=10${q ? `&q=${q}` : ''}`, { headers });
        const data = await res.json();
        return { files: data.files || [] };
      }
      if (config.action === 'search' && config.query) {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(config.query)}`, { headers });
        const data = await res.json();
        return { files: data.files || [] };
      }
      return {};
    }

    case 'github': {
      const token = config.token;
      if (!token) return { error: 'No GitHub token configured' };
      const headers = { Authorization: `token ${token}`, Accept: 'application/vnd.github.v3+json', 'Content-Type': 'application/json' };
      const repo = config.repo || '';
      if (config.action === 'create-issue' && repo) {
        const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
          method: 'POST', headers,
          body: JSON.stringify({ title: resolveExpression(config.title || '', inputData), body: resolveExpression(config.body || '', inputData) }),
        });
        return { issue: await res.json() };
      }
      if (config.action === 'list-issues' && repo) {
        const res = await fetch(`https://api.github.com/repos/${repo}/issues?state=open`, { headers });
        return { issues: await res.json() };
      }
      if (config.action === 'list-prs' && repo) {
        const res = await fetch(`https://api.github.com/repos/${repo}/pulls?state=open`, { headers });
        return { pulls: await res.json() };
      }
      if (config.action === 'get-repo' && repo) {
        const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
        return { repo: await res.json() };
      }
      return {};
    }

    case 'ai-agent': {
      const { useAIStore } = await import('@/store/ai-store');
      const aiConfig = useAIStore.getState().config;
      if (!aiConfig.apiKey) return { error: 'AI not configured' };
      const input = resolveExpression(config.inputMapping || '{{$json}}', inputData);
      const { chat } = await import('@/lib/ai/provider');
      const result = await chat(aiConfig, [
        { role: 'system', content: config.prompt || 'Process the following data:' },
        { role: 'user', content: typeof input === 'string' ? input : JSON.stringify(input) },
      ]);
      return { result, raw: inputData };
    }

    case 'condition': {
      const fieldVal = config.field ? resolveExpression(config.field, inputData) : '';
      const compareVal = config.value || '';
      let matched = false;
      switch (config.operator) {
        case 'eq': matched = String(fieldVal) === String(compareVal); break;
        case 'neq': matched = String(fieldVal) !== String(compareVal); break;
        case 'contains': matched = String(fieldVal).includes(String(compareVal)); break;
        case 'gt': matched = Number(fieldVal) > Number(compareVal); break;
        case 'lt': matched = Number(fieldVal) < Number(compareVal); break;
        case 'empty': matched = !fieldVal; break;
        case 'not-empty': matched = !!fieldVal; break;
      }
      return { condition: matched, matched, output: matched ? 'true' : 'false' };
    }

    case 'output': {
      const msg = String(resolveExpression(config.template || '{{$json}}', inputData));
      if (config.mode === 'notification') {
        const { useAtlas } = await import('@/store/atlas-store');
        useAtlas.getState().addActivity('project', msg.slice(0, 200));
      } else {
        console.log('[Automation Output]', msg);
      }
      return { logged: true, message: msg };
    }

    default:
      return { error: `Unknown node type: ${node.type}` };
  }
}

export async function executeWorkflow(
  nodes: AutoNode[],
  edges: AutoEdge[],
  triggerData: Record<string, unknown> = {}
): Promise<WorkflowExecution> {
  const sorted = topologicalSort(nodes, edges);
  const executionId = `exec-${Date.now()}`;
  const results: WorkflowExecution['nodeResults'] = {};
  const nodeOutputs = new Map<string, Record<string, unknown>>();

  const adj = new Map<string, string[]>();
  const inEdges = new Map<string, AutoEdge[]>();
  for (const n of nodes) { adj.set(n.id, []); inEdges.set(n.id, []); }
  for (const e of edges) {
    adj.get(e.from)?.push(e.to);
    inEdges.get(e.to)?.push(e);
  }

  for (const node of sorted) {
    const inputEdges = inEdges.get(node.id) || [];
    let input: Record<string, unknown> = {};
    if (inputEdges.length > 0) {
      const prevOutput = nodeOutputs.get(inputEdges[0].from);
      input = prevOutput || {};
      const condOutput = nodeOutputs.get(inputEdges[0].from);
      if (condOutput?.output === 'false' && inputEdges[0].toPort === 'true') continue;
      if (condOutput?.output === 'true' && inputEdges[0].toPort === 'false') continue;
    }

    try {
      const output = await executeNode(node, { ...triggerData, ...input });
      nodeOutputs.set(node.id, output);
      results[node.id] = { status: 'success', output: JSON.stringify(output) };
    } catch (err) {
      results[node.id] = { status: 'error', error: err instanceof Error ? err.message : String(err) };
    }
  }

  return {
    id: executionId,
    workflowId: 'current',
    status: Object.values(results).every(r => r.status === 'success') ? 'success' : 'error',
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    nodeResults: results,
  };
}
