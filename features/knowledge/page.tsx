'use client';

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
  type EdgeChange,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Plus, Search, ZoomIn, ZoomOut, Maximize2, Undo, Redo,
  Trash2, Download, Upload, Target, Brain, FolderKanban,
  Lightbulb, BookOpen, BookMarked, FileText, Link2, Users, Workflow,
} from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';
import { Modal } from '@/components/atlas-ui';
import GraphNodeComponent from '@/components/graph-node';
import { AIKnowledgeAssistant } from './components/ai-knowledge-assistant';
import type { KNode, KEdge } from '@/types';

const NODE_TYPES = [
  { id: 'goal', label: 'Goal', icon: <Target size={11} />, color: '#7c5cfc' },
  { id: 'skill', label: 'Skill', icon: <Brain size={11} />, color: '#5b8af7' },
  { id: 'project', label: 'Project', icon: <FolderKanban size={11} />, color: '#3ecf8e' },
  { id: 'idea', label: 'Idea', icon: <Lightbulb size={11} />, color: '#ef4444' },
  { id: 'course', label: 'Course', icon: <BookOpen size={11} />, color: '#5b8af7' },
  { id: 'book', label: 'Book', icon: <BookMarked size={11} />, color: '#f5a623' },
  { id: 'note', label: 'Note', icon: <FileText size={11} />, color: '#9090a8' },
  { id: 'resource', label: 'Resource', icon: <Link2 size={11} />, color: '#9090a8' },
  { id: 'client', label: 'Client', icon: <Users size={11} />, color: '#06b6d4' },
  { id: 'workflow', label: 'Workflow', icon: <Workflow size={11} />, color: '#ec4899' },
];

const nodeTypes = { graphNode: GraphNodeComponent };

const STORAGE_KEY = 'atlas-knowledge-graph';
const AUTO_SAVE_DELAY = 2000;

function knToRfNode(kn: KNode): Node {
  return {
    id: kn.id,
    type: 'graphNode',
    position: { x: kn.x, y: kn.y },
    data: { label: kn.label, type: kn.type, color: kn.color, description: kn.description },
  };
}

function keToRfEdge(ke: KEdge, sourceColor: string): Edge {
  return {
    id: ke.id,
    source: ke.from,
    target: ke.to,
    type: 'smoothstep',
    animated: true,
    style: { stroke: sourceColor || 'rgba(255,255,255,0.2)', strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: sourceColor || 'rgba(255,255,255,0.2)', width: 16, height: 16 },
  };
}

function KnowledgeFlow() {
  const { kNodes, kEdges, addKNode, removeKNode, addKEdge, removeKEdge, updateKNode, updateKNodePos, setKNodes, setKEdges } = useAtlas();
  const reactFlowInstance = useReactFlow();

  const [rfNodes, setRfNodes, onNodesChangeBase] = useNodesState([] as Node[]);
  const [rfEdges, setRfEdges, onEdgesChangeBase] = useEdgesState([] as Edge[]);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [addModal, setAddModal] = useState(false);
  const [editNode, setEditNode] = useState<KNode | null>(null);
  const [newLabel, setNewLabel] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState('idea');
  const [newColor, setNewColor] = useState('#7c5cfc');

  const [history, setHistory] = useState<{ nodes: KNode[]; edges: KEdge[] }[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSaveRef = useRef(false);

  const nodeMap = useMemo(() => {
    const m = new Map<string, KNode>();
    kNodes.forEach(n => m.set(n.id, n));
    return m;
  }, [kNodes]);

  const pushHistory = useCallback(() => {
    setHistory(h => {
      const entry = { nodes: [...kNodes], edges: [...kEdges] };
      const next = h.slice(0, histIdx + 1);
      next.push(entry);
      setHistIdx(next.length - 1);
      return next;
    });
  }, [kNodes, kEdges, histIdx]);

  const undo = useCallback(() => {
    setHistory(h => {
      if (histIdx <= 0) return h;
      const prev = h[histIdx - 1];
      setKNodes(prev.nodes);
      setKEdges(prev.edges);
      setHistIdx(i => i - 1);
      return h;
    });
  }, [histIdx, setKNodes, setKEdges]);

  const redo = useCallback(() => {
    setHistory(h => {
      if (histIdx >= h.length - 1) return h;
      const next = h[histIdx + 1];
      setKNodes(next.nodes);
      setKEdges(next.edges);
      setHistIdx(i => i + 1);
      return h;
    });
  }, [histIdx, setKNodes, setKEdges]);

  const selectedNodes = useMemo(() => rfNodes.filter((n: { selected?: boolean }) => n.selected), [rfNodes]);

  useEffect(() => {
    const rf = kNodes.map(knToRfNode);
    const colorMap = new Map(kNodes.map(n => [n.id, n.color]));
    const ef = kEdges.map(e => keToRfEdge(e, colorMap.get(e.from) || 'rgba(255,255,255,0.2)'));
    setRfNodes(rf);
    setRfEdges(ef);
  }, [kNodes, kEdges, setRfNodes, setRfEdges]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChangeBase(changes);
  }, [onNodesChangeBase]);

  const onNodeDragStop = useCallback((_: any, node: Node) => {
    updateKNodePos(node.id, node.position.x, node.position.y);
  }, [updateKNodePos]);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    const hasRemove = changes.some(c => c.type === 'remove');
    onEdgesChangeBase(changes);
    if (hasRemove) {
      for (const change of changes) {
        if (change.type === 'remove') {
          removeKEdge(change.id);
        }
      }
    }
  }, [onEdgesChangeBase, removeKEdge]);

  const onNodeDoubleClick = useCallback((_: any, node: Node) => {
    const kn = kNodes.find(n => n.id === node.id);
    if (kn) {
      setNewLabel(kn.label);
      setNewDesc(kn.description || '');
      setNewType(kn.type);
      setNewColor(kn.color);
      setEditNode(kn);
    }
  }, [kNodes]);

  const onConnect = useCallback((connection: Connection) => {
    if (!connection.source || !connection.target) return;
    const exists = kEdges.some(e => e.from === connection.source && e.to === connection.target);
    if (exists) return;
    const id = `ke-${Date.now()}`;
    addKEdge({ id, from: connection.source, to: connection.target });
    const color = nodeMap.get(connection.source)?.color || 'rgba(255,255,255,0.2)';
    const rfEdge: Edge = {
      id,
      source: connection.source,
      target: connection.target,
      type: 'smoothstep',
      animated: true,
      style: { stroke: color, strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 16, height: 16 },
    };
    setRfEdges(eds => [...eds, rfEdge]);
    pushHistory();
  }, [kEdges, addKEdge, nodeMap, setRfEdges, pushHistory]);

  const addNode = useCallback(() => {
    if (!newLabel.trim()) return;
    const id = `kn-${Date.now()}`;
    const center = reactFlowInstance.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    addKNode({ id, label: newLabel.trim(), type: newType, color: newColor, x: center.x, y: center.y, description: newDesc.trim() || undefined });
    setNewLabel('');
    setNewDesc('');
    setAddModal(false);
    pushHistory();
  }, [newLabel, newDesc, newType, newColor, addKNode, reactFlowInstance, pushHistory]);

  const saveEdit = useCallback(() => {
    if (!editNode || !newLabel.trim()) return;
    updateKNode(editNode.id, { label: newLabel.trim(), type: newType, color: newColor, description: newDesc.trim() || undefined });
    setEditNode(null);
    pushHistory();
  }, [editNode, newLabel, newDesc, newType, newColor, updateKNode, pushHistory]);

  const deleteSelected = useCallback(() => {
    for (const node of selectedNodes) {
      removeKNode(node.id);
    }
    pushHistory();
  }, [selectedNodes, removeKNode, pushHistory]);

  const exportGraph = useCallback(() => {
    const data = JSON.stringify({ nodes: kNodes, edges: kEdges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `knowledge-graph-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [kNodes, kEdges]);

  const importGraph = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (data.nodes && Array.isArray(data.nodes)) {
            setKNodes(data.nodes.map((n: any) => ({ id: n.id, label: n.label || n.data?.label || '', type: n.type || n.data?.type || 'idea', color: n.color || n.data?.color || '#7c5cfc', x: n.x || n.position?.x || 200, y: n.y || n.position?.y || 200, description: n.description || n.data?.description })));
            setKEdges(data.edges?.map((e: any) => ({ id: e.id, from: e.from || e.source, to: e.to || e.target })) || []);
            pushHistory();
          }
        } catch { }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [setKNodes, setKEdges, pushHistory]);

  const autoSave = useCallback(() => {
    try {
      const data = { nodes: kNodes, edges: kEdges };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch { }
  }, [kNodes, kEdges]);

  useEffect(() => {
    if (autoSaveRef.current) {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(autoSave, AUTO_SAVE_DELAY);
    }
    autoSaveRef.current = true;
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [kNodes, kEdges, autoSave]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.nodes?.length) {
          setKNodes(data.nodes);
          setKEdges(data.edges || []);
        }
      }
    } catch { }
    setTimeout(() => reactFlowInstance.fitView({ padding: 0.2 }), 100);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        if (selectedNodes.length > 0) { e.preventDefault(); deleteSelected(); }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedNodes, deleteSelected, undo, redo]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        <div className="glass rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search nodes…" className="w-48 pl-8 pr-3 py-2 text-sm outline-none bg-transparent" style={{ color: 'var(--text-primary)' }} />
          </div>
        </div>
        <div className="glass rounded-xl p-2 flex flex-col gap-1" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={() => reactFlowInstance.fitView({ padding: 0.2, duration: 300 })} aria-label="Fit view" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10" style={{ color: 'var(--text-secondary)' }}>
            <Maximize2 size={14} />
          </button>
          <button onClick={() => reactFlowInstance.zoomIn({ duration: 200 })} aria-label="Zoom in" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10" style={{ color: 'var(--text-secondary)' }}>
            <ZoomIn size={14} />
          </button>
          <button onClick={() => reactFlowInstance.zoomOut({ duration: 200 })} aria-label="Zoom out" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10" style={{ color: 'var(--text-secondary)' }}>
            <ZoomOut size={14} />
          </button>
          <div className="h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <button onClick={undo} disabled={histIdx <= 0} aria-label="Undo" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10 disabled:opacity-30" style={{ color: 'var(--text-secondary)' }}>
            <Undo size={14} />
          </button>
          <button onClick={redo} disabled={histIdx >= history.length - 1} aria-label="Redo" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10 disabled:opacity-30" style={{ color: 'var(--text-secondary)' }}>
            <Redo size={14} />
          </button>
          <div className="h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          <button onClick={exportGraph} aria-label="Export JSON" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10" style={{ color: 'var(--text-secondary)' }}>
            <Download size={14} />
          </button>
          <button onClick={importGraph} aria-label="Import JSON" className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/10" style={{ color: 'var(--text-secondary)' }}>
            <Upload size={14} />
          </button>
        </div>
        <div className="glass rounded-xl p-2 flex flex-col gap-1" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={() => setFilterType(null)} className="text-left px-2 py-1 rounded-lg text-xs transition-all" style={{ background: !filterType ? 'rgba(124,92,252,0.15)' : 'transparent', color: !filterType ? '#c4b5fd' : 'var(--text-secondary)' }}>All</button>
          {NODE_TYPES.map(t => (
            <button key={t.id} onClick={() => setFilterType(f => f === t.id ? null : t.id)}
              className="flex items-center gap-2 px-2 py-1 rounded-lg text-xs transition-all capitalize"
              style={{ background: filterType === t.id ? `${t.color}20` : 'transparent', color: filterType === t.id ? t.color : 'var(--text-secondary)' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <button onClick={() => setAddModal(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all"
          style={{ background: '#7c5cfc', color: '#fff', boxShadow: '0 0 16px rgba(124,92,252,0.3)' }}>
          <Plus size={13} /> Add Node
        </button>
      </div>

      <div className="absolute top-4 right-4 z-20 flex items-start gap-3">
        <AIKnowledgeAssistant />
        <div className="glass rounded-xl px-3 py-2 flex items-center gap-3 text-xs mono" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>{kNodes.length} nodes</span>
          <span style={{ color: 'var(--text-tertiary)' }}>·</span>
          <span style={{ color: 'var(--text-tertiary)' }}>{kEdges.length} edges</span>
        </div>
        {selectedNodes.length > 0 && (
          <button onClick={deleteSelected}
            className="glass rounded-xl px-3 py-2 flex items-center gap-2 text-xs transition-all hover:bg-red-900/20"
            style={{ border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
            <Trash2 size={12} /> Delete ({selectedNodes.length})
          </button>
        )}
      </div>

      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDoubleClick={onNodeDoubleClick}
        onNodeDragStop={onNodeDragStop}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        className="flex-1"
        style={{ background: '#0a0a18' }}
        deleteKeyCode={['Delete', 'Backspace']}
        multiSelectionKeyCode="Shift"
        snapToGrid
        snapGrid={[16, 16]}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1.5 },
        }}
        nodesDraggable
        nodesConnectable
        elementsSelectable
        minZoom={0.1}
        maxZoom={4}>
        <Background color="rgba(255,255,255,0.04)" gap={24} size={1} />
        <Controls position="bottom-right" showInteractive={false}
          style={{
            background: 'rgba(14,14,28,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            backdropFilter: 'blur(12px)',
            overflow: 'hidden',
          }} />
        <MiniMap
          position="bottom-left"
          style={{
            background: 'rgba(14,14,28,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            backdropFilter: 'blur(12px)',
          }}
          nodeColor={(node) => (node.data as Record<string, string>)?.color || '#7c5cfc'}
          maskColor="rgba(0,0,0,0.6)"
          zoomable
          pannable
          nodeStrokeWidth={2}
          nodeStrokeColor={(node: { selected?: boolean }) => node.selected ? '#fff' : 'transparent'}
        />
      </ReactFlow>

      {addModal && (
        <Modal title="Add Node" onClose={() => setAddModal(false)} width={400}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Label</label>
              <input autoFocus value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="Node name…"
                onKeyDown={e => e.key === 'Enter' && addNode()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
                onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Description</label>
              <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Optional description…"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-2 mono" style={{ color: 'var(--text-tertiary)' }}>Type</label>
              <div className="grid grid-cols-5 gap-1.5">
                {NODE_TYPES.map(t => (
                  <button key={t.id} onClick={() => { setNewType(t.id); setNewColor(t.color); }}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all capitalize"
                    style={{ background: newType === t.id ? `${t.color}20` : 'rgba(255,255,255,0.04)', border: newType === t.id ? `1px solid ${t.color}50` : '1px solid transparent', color: newType === t.id ? t.color : 'var(--text-secondary)' }}>
                    {t.icon}{t.label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={addNode} disabled={!newLabel.trim()} className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>Add Node</button>
          </div>
        </Modal>
      )}

      {editNode && (
        <Modal title="Edit Node" onClose={() => setEditNode(null)} width={400}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Label</label>
              <input autoFocus value={newLabel} onChange={e => setNewLabel(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveEdit()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Description</label>
              <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Optional description…"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-2 mono" style={{ color: 'var(--text-tertiary)' }}>Type</label>
              <div className="grid grid-cols-5 gap-1.5">
                {NODE_TYPES.map(t => (
                  <button key={t.id} onClick={() => { setNewType(t.id); setNewColor(t.color); }}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all capitalize"
                    style={{ background: newType === t.id ? `${t.color}20` : 'rgba(255,255,255,0.04)', color: newType === t.id ? t.color : 'var(--text-secondary)' }}>
                    {t.icon}{t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { removeKNode(editNode.id); setEditNode(null); pushHistory(); }} className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>Delete</button>
              <button onClick={saveEdit} disabled={!newLabel.trim()} className="flex-1 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>Save</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function KnowledgeGraph() {
  return (
    <ReactFlowProvider>
      <KnowledgeFlow />
    </ReactFlowProvider>
  );
}
