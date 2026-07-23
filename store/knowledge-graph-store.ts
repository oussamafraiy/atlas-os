import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { KNode, KEdge } from '@/types';

interface HistoryEntry { nodes: KNode[]; edges: KEdge[] }

interface KnowledgeGraphState {
  kNodes: KNode[];
  kEdges: KEdge[];
  selectedIds: Set<string>;
  searchQuery: string;
  filterType: string | null;
  history: HistoryEntry[];
  historyIndex: number;
  panX: number;
  panY: number;
  scale: number;
  tool: 'select' | 'connect' | 'pan';
  loading: boolean;

  load: (userId: string) => Promise<void>;
  setKNodes: (nodes: KNode[]) => void;
  setKEdges: (edges: KEdge[]) => void;
  addKNode: (node: KNode) => Promise<void>;
  removeKNode: (id: string) => Promise<void>;
  updateKNode: (id: string, updates: Partial<KNode>) => Promise<void>;
  updateKNodePos: (id: string, x: number, y: number) => Promise<void>;
  addKEdge: (edge: KEdge) => Promise<void>;
  removeKEdge: (id: string) => Promise<void>;
  setSelectedIds: (ids: Set<string>) => void;
  setSearchQuery: (q: string) => void;
  setFilterType: (type: string | null) => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  setPan: (x: number, y: number) => void;
  setScale: (s: number) => void;
  setTool: (t: 'select' | 'connect' | 'pan') => void;
  getFilteredNodes: () => KNode[];
  getFilteredEdges: () => KEdge[];
  getRealtimeChannel: (userId: string) => void;
}

export const useKnowledgeGraphStore = create<KnowledgeGraphState>((set, get) => ({
  kNodes: [],
  kEdges: [],
  selectedIds: new Set(),
  searchQuery: '',
  filterType: null,
  history: [],
  historyIndex: -1,
  panX: 0,
  panY: 0,
  scale: 1,
  tool: 'select',
  loading: false,

  load: async (userId) => {
    set({ loading: true });
    const [nodesRes, edgesRes] = await Promise.all([
      supabase.from('knowledge_nodes').select('*').eq('user_id', userId),
      supabase.from('knowledge_edges').select('*').eq('user_id', userId),
    ]);
    const kNodes: KNode[] = (nodesRes.data || []).map((r: any) => ({
      id: r.id, label: r.label, type: r.type, color: r.color,
      x: r.x, y: r.y, description: r.description || undefined,
    }));
    const kEdges: KEdge[] = (edgesRes.data || []).map((r: any) => ({
      id: r.id, from: r.from_node_id, to: r.to_node_id, label: r.label || undefined,
    }));
    set({ kNodes, kEdges, history: [{ nodes: kNodes, edges: kEdges }], historyIndex: 0, loading: false });
  },

  getRealtimeChannel: (userId) => {
    supabase.channel('kg-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'knowledge_nodes', filter: `user_id=eq.${userId}` }, payload => {
        const toNode = (r: any) => ({ id: r.id, label: r.label, type: r.type, color: r.color, x: r.x, y: r.y, description: r.description || undefined });
        if (payload.eventType === 'INSERT') set(s => ({ kNodes: [...s.kNodes, toNode(payload.new)] }));
        else if (payload.eventType === 'UPDATE') set(s => ({ kNodes: s.kNodes.map(n => n.id === (payload.new as any).id ? toNode(payload.new) : n) }));
        else if (payload.eventType === 'DELETE') set(s => ({ kNodes: s.kNodes.filter(n => n.id !== (payload.old as any).id) }));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'knowledge_edges', filter: `user_id=eq.${userId}` }, payload => {
        const toEdge = (r: any) => ({ id: r.id, from: r.from_node_id, to: r.to_node_id, label: r.label || undefined });
        if (payload.eventType === 'INSERT') set(s => ({ kEdges: [...s.kEdges, toEdge(payload.new)] }));
        else if (payload.eventType === 'UPDATE') set(s => ({ kEdges: s.kEdges.map(e => e.id === (payload.new as any).id ? toEdge(payload.new) : e) }));
        else if (payload.eventType === 'DELETE') set(s => ({ kEdges: s.kEdges.filter(e => e.id !== (payload.old as any).id) }));
      })
      .subscribe();
  },

  pushHistory: () => set((state) => {
    const entry: HistoryEntry = { nodes: [...state.kNodes], edges: [...state.kEdges] };
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(entry);
    return { history: newHistory, historyIndex: newHistory.length - 1 };
  }),
  undo: () => set((state) => {
    if (state.historyIndex <= 0) return state;
    const prev = state.history[state.historyIndex - 1];
    return { kNodes: prev.nodes, kEdges: prev.edges, historyIndex: state.historyIndex - 1 };
  }),
  redo: () => set((state) => {
    if (state.historyIndex >= state.history.length - 1) return state;
    const next = state.history[state.historyIndex + 1];
    return { kNodes: next.nodes, kEdges: next.edges, historyIndex: state.historyIndex + 1 };
  }),

  setKNodes: (nodes) => set({ kNodes: nodes }),
  setKEdges: (edges) => set({ kEdges: edges }),

  addKNode: async (node) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const { data } = await supabase.from('knowledge_nodes').insert({
      user_id: user.id, label: node.label, type: node.type, color: node.color,
      x: node.x, y: node.y, description: node.description || null,
    }).select().single();
    if (data) set(s => ({ kNodes: [...s.kNodes, { ...node, id: data.id }] }));
  },

  removeKNode: async (id) => {
    await supabase.from('knowledge_nodes').delete().eq('id', id);
    set(s => ({ kNodes: s.kNodes.filter(n => n.id !== id), kEdges: s.kEdges.filter(e => e.from !== id && e.to !== id) }));
  },

  updateKNode: async (id, updates) => {
    const supabaseUp: any = {};
    if (updates.label !== undefined) supabaseUp.label = updates.label;
    if (updates.type !== undefined) supabaseUp.type = updates.type;
    if (updates.color !== undefined) supabaseUp.color = updates.color;
    if (updates.description !== undefined) supabaseUp.description = updates.description || null;
    supabaseUp.updated_at = new Date().toISOString();
    await supabase.from('knowledge_nodes').update(supabaseUp).eq('id', id);
    set(s => ({ kNodes: s.kNodes.map(n => n.id === id ? { ...n, ...updates } : n) }));
  },

  updateKNodePos: async (id, x, y) => {
    await supabase.from('knowledge_nodes').update({ x, y, updated_at: new Date().toISOString() }).eq('id', id);
    set(s => ({ kNodes: s.kNodes.map(n => n.id === id ? { ...n, x, y } : n) }));
  },

  addKEdge: async (edge) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const { data } = await supabase.from('knowledge_edges').insert({
      user_id: user.id, from_node_id: edge.from, to_node_id: edge.to, label: edge.label || null,
    }).select().single();
    if (data) set(s => ({ kEdges: [...s.kEdges, { ...edge, id: data.id }] }));
  },

  removeKEdge: async (id) => {
    await supabase.from('knowledge_edges').delete().eq('id', id);
    set(s => ({ kEdges: s.kEdges.filter(e => e.id !== id) }));
  },

  setSelectedIds: (ids) => set({ selectedIds: ids }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterType: (type) => set({ filterType: type }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  setScale: (s) => set({ scale: s }),
  setTool: (t) => set({ tool: t }),

  getFilteredNodes: () => {
    const { kNodes, searchQuery, filterType } = get();
    return kNodes.filter(n => {
      if (filterType && n.type !== filterType) return false;
      if (searchQuery && !n.label.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  },
  getFilteredEdges: () => {
    const { kEdges, kNodes, searchQuery, filterType } = get();
    const ids = new Set(kNodes.filter(n => {
      if (filterType && n.type !== filterType) return false;
      if (searchQuery && !n.label.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    }).map(n => n.id));
    return kEdges.filter(e => ids.has(e.from) && ids.has(e.to));
  },
}));
