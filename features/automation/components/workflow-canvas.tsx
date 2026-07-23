'use client';

import { useRef, useState } from 'react';
import { Play, Trash2, Workflow as WorkflowIcon } from 'lucide-react';
import { useAutomationStore } from '@/store/automation-store';
import { NODE_DEFS } from '@/lib/automation/nodes';
import type { AutoNode } from '@/types';

const NODE_ICONS: Record<string, string> = {
  trigger: '⚡', webhook: '🔗', gmail: '📧', discord: '💬', telegram: '✈️',
  calendar: '📅', notion: '📘', drive: '💾', github: '🐙', 'ai-agent': '🧠',
  condition: '🔀', output: '📋',
};

function NodeCard({ node, selected, onSelect, onPointerDown, onRemove }: {
  node: AutoNode; selected: boolean;
  onSelect: () => void; onPointerDown: (e: React.PointerEvent) => void;
  onRemove: () => void;
}) {
  const def = NODE_DEFS[node.type];
  const color = def?.color || '#7c5cfc';
  const w = 180, h = 56, rx = 10;

  return (
    <g transform={`translate(${node.x},${node.y})`} onPointerDown={onPointerDown} onClick={onSelect} style={{ cursor: 'grab' }}>
      {selected && <rect x={-4} y={-4} width={w + 8} height={h + 8} rx={rx + 2} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="4 3" opacity={0.6} />}
      <rect width={w} height={h} rx={rx} fill="rgba(16,16,28,0.95)" stroke={selected ? color : `${color}40`} strokeWidth={selected ? 2 : 1} />
      <rect x={0} y={0} width={4} height={h} rx={2} fill={color} />
      <circle cx={20} cy={28} r={10} fill={`${color}20`} />
      <text x={20} y={32} textAnchor="middle" style={{ fill: color, fontSize: 14 }}>{NODE_ICONS[node.type] || '⚙️'}</text>
      <text x={38} y={18} style={{ fill: '#9090a8', fontSize: 8, fontFamily: 'Geist Mono, monospace' }}>{def?.label?.toUpperCase() || node.type.toUpperCase()}</text>
      <text x={38} y={34} style={{ fill: '#e8e8f0', fontSize: 11, fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>{node.label.length > 16 ? node.label.slice(0, 15) + '…' : node.label}</text>
      <text x={38} y={48} style={{ fill: '#606078', fontSize: 8, fontFamily: 'Geist Mono, monospace' }}>
        {node.config ? Object.keys(node.config).filter(k => node.config![k]).join(', ').slice(0, 18) : ''}
      </text>
      {(node.outputs?.length ?? 0) > 0 && <circle cx={w} cy={h / 2} r={5} fill={color} opacity={0.8} stroke="#181830" strokeWidth={2} />}
      {(node.inputs?.length ?? 0) > 0 && <circle cx={0} cy={h / 2} r={5} fill={color} opacity={0.5} stroke="#181830" strokeWidth={2} />}
      <g className="node-remove" opacity="0" style={{ cursor: 'pointer' }}>
        <circle cx={w - 10} cy={10} r={8} fill="rgba(239,68,68,0.9)" />
        <text x={w - 10} y={13} textAnchor="middle" style={{ fill: '#fff', fontSize: 10, fontWeight: 'bold' }} onClick={(e) => { e.stopPropagation(); onRemove(); }}>×</text>
      </g>
    </g>
  );
}

export function WorkflowCanvas() {
  const svgRef = useRef<SVGSVGElement>(null);
  const {
    getActiveWorkflow, removeNode, moveNode, addEdge,
    runWorkflow, running, executionResult, validationErrors,
    setSelectedNode,
  } = useAutomationStore();
  const wf = getActiveWorkflow();

  const [selected, setSelected] = useState<string | null>(null);
  const [pan, setPan] = useState({ x: 60, y: 60 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0, px: 0, py: 0 });
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, nx: 0, ny: 0 });
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  if (!wf) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <WorkflowIcon size={32} style={{ color: 'var(--text-tertiary)', opacity: 0.2 }} />
          <p className="text-sm mt-3" style={{ color: 'var(--text-tertiary)' }}>Select or create a workflow</p>
        </div>
      </div>
    );
  }

  const nodeMap = Object.fromEntries(wf.nodes.map(n => [n.id, n]));
  const nodes = wf.nodes;
  const edges = wf.edges;

  const handleBgDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-node]') || (e.target as HTMLElement).closest('.node-remove')) return;
    setIsPanning(true); setSelected(null); setSelectedNode(null);
    setPanStart({ x: e.clientX, y: e.clientY, px: pan.x, py: pan.y });
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handleBgMove = (e: React.PointerEvent) => {
    if (isPanning) setPan({ x: panStart.px + e.clientX - panStart.x, y: panStart.py + e.clientY - panStart.y });
    if (draggingId) moveNode(draggingId, dragStart.nx + (e.clientX - dragStart.x), dragStart.ny + (e.clientY - dragStart.y));
  };

  const handleBgUp = () => { setIsPanning(false); setDraggingId(null); };

  const handleNodeDown = (e: React.PointerEvent, node: AutoNode) => {
    e.stopPropagation();
    setDraggingId(node.id);
    setDragStart({ x: e.clientX, y: e.clientY, nx: node.x, ny: node.y });
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handleOutputClick = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setConnectingFrom(connectingFrom === nodeId ? null : nodeId);
  };

  const handleInputClick = (e: React.MouseEvent, targetId: string) => {
    e.stopPropagation();
    if (connectingFrom && connectingFrom !== targetId) {
      addEdge(connectingFrom, targetId);
      setConnectingFrom(null);
    }
  };

  const edgePath = (from: AutoNode, to: AutoNode) => {
    const x1 = from.x + 180, y1 = from.y + 28, x2 = to.x, y2 = to.y + 28;
    const mx = (x1 + x2) / 2;
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
  };

  const showAddMenu = nodes.length === 0;

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        {validationErrors.length > 0 && (
          <div className="px-3 py-1.5 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
            {validationErrors[0]}
          </div>
        )}
        {selected && (
          <button onClick={() => { removeNode(selected); setSelected(null); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs"
            style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
            <Trash2 size={11} /> Delete
          </button>
        )}
        <button onClick={runWorkflow} disabled={running || nodes.length === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-all"
          style={{
            background: running ? 'rgba(62,207,142,0.15)' : '#7c5cfc',
            color: running ? '#3ecf8e' : '#fff',
            border: running ? '1px solid rgba(62,207,142,0.3)' : 'none',
          }}>
          <Play size={12} /> {running ? 'Running…' : 'Run'}
        </button>
      </div>

      {executionResult && (
        <div className="absolute top-3 left-3 z-10 glass rounded-xl px-3 py-2 text-xs" style={{ border: '1px solid rgba(62,207,142,0.3)' }}>
          <span style={{ color: executionResult.status === 'success' ? '#3ecf8e' : '#ef4444' }}>
            {executionResult.status === 'success' ? '✓ Completed' : '✗ Error'}
          </span>
          <span className="ml-2" style={{ color: 'var(--text-tertiary)' }}>
            {Object.values(executionResult.nodeResults).filter(r => r.status === 'success').length}/{Object.keys(executionResult.nodeResults).length} nodes
          </span>
        </div>
      )}

      <svg ref={svgRef} className="flex-1 w-full h-full"
        style={{ cursor: isPanning ? 'grabbing' : 'default', userSelect: 'none' }}
        onPointerDown={handleBgDown} onPointerMove={e => { handleBgMove(e); if (connectingFrom) setMousePos({ x: e.clientX, y: e.clientY }); }} onPointerUp={handleBgUp}>
        <defs>
          <pattern id="agrid2" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform={`translate(${pan.x % 24} ${pan.y % 24})`}>
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          </pattern>
          <marker id="arrow2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="rgba(255,255,255,0.25)" />
          </marker>
        </defs>
        <rect width="100%" height="100%" fill="url(#agrid2)" />

        <g transform={`translate(${pan.x},${pan.y})`}>
          {edges.map(edge => {
            const from = nodeMap[edge.from], to = nodeMap[edge.to];
            if (!from || !to) return null;
            return (
              <g key={edge.id}>
                <path d={edgePath(from, to)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} markerEnd="url(#arrow2)" />
                {running && <circle r={3} fill="#3ecf8e" opacity={0.8}><animateMotion dur="1.5s" repeatCount="indefinite" path={edgePath(from, to)} /></circle>}
              </g>
            );
          })}

              {connectingFrom && nodeMap[connectingFrom] && (
            <path d={`M${nodeMap[connectingFrom].x + 180},${nodeMap[connectingFrom].y + 28} ${mousePos.x - pan.x},${mousePos.y - pan.y}`}
              fill="none" stroke="rgba(6,182,212,0.5)" strokeWidth={2} strokeDasharray="6 4" />
          )}

          {nodes.map(node => (
            <g key={node.id} data-node>
              <NodeCard node={node} selected={selected === node.id}
                onSelect={() => { setSelected(selected === node.id ? null : node.id); setSelectedNode(selected === node.id ? null : node.id); }}
                onPointerDown={e => handleNodeDown(e, node)}
                onRemove={() => { removeNode(node.id); setSelected(null); }} />
              {node.outputs && node.outputs.length > 0 && (
                <circle cx={node.x + 180} cy={node.y + 28} r={6} fill={connectingFrom === node.id ? '#06b6d4' : '#7c5cfc'}
                  stroke="#181830" strokeWidth={2}
                  style={{ cursor: 'crosshair' }}
                  onClick={e => handleOutputClick(e, node.id)} />
              )}
              {node.inputs && node.inputs.length > 0 && (
                <circle cx={node.x} cy={node.y + 28} r={6} fill={connectingFrom && connectingFrom !== node.id ? '#3ecf8e' : '#555'}
                  stroke="#181830" strokeWidth={2}
                  style={{ cursor: 'crosshair' }}
                  onClick={e => handleInputClick(e, node.id)} />
              )}
            </g>
          ))}

          {showAddMenu && (
            <g>
              <rect x={120} y={100} width={200} height={80} rx={12} fill="rgba(16,16,28,0.95)" stroke="rgba(124,92,252,0.3)" strokeWidth={1} strokeDasharray="6 4" />
              <text x={220} y={130} textAnchor="middle" style={{ fill: '#9090a8', fontSize: 11, fontFamily: 'Inter' }}>
                Add nodes from the palette
              </text>
              <text x={220} y={155} textAnchor="middle" style={{ fill: '#606078', fontSize: 9, fontFamily: 'Geist Mono' }}>
                Click + to start building
              </text>
            </g>
          )}
        </g>
      </svg>

      <div className="absolute bottom-3 right-3 glass rounded-xl px-3 py-1.5 flex items-center gap-3 text-[10px] mono" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
        <span style={{ color: 'var(--text-tertiary)' }}>{nodes.length} nodes</span>
        <span style={{ color: 'var(--text-tertiary)' }}>·</span>
        <span style={{ color: 'var(--text-tertiary)' }}>{edges.length} connections</span>
        {running && <><span style={{ color: 'var(--text-tertiary)' }}>·</span><span style={{ color: '#3ecf8e' }}>● Running</span></>}
      </div>
    </div>
  );
}
