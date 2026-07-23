'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Target, Brain, FolderKanban, Lightbulb, BookOpen, BookMarked, FileText, Link2, Users, Workflow } from 'lucide-react';

const TYPE_ICONS: Record<string, React.ReactNode> = {
  goal: <Target size={12} />,
  skill: <Brain size={12} />,
  project: <FolderKanban size={12} />,
  idea: <Lightbulb size={12} />,
  course: <BookOpen size={12} />,
  book: <BookMarked size={12} />,
  note: <FileText size={12} />,
  resource: <Link2 size={12} />,
  client: <Users size={12} />,
  workflow: <Workflow size={12} />,
};

function GraphNode({ data, selected }: NodeProps) {
  const { label, type, color, description } = data as { label: string; type: string; color: string; description?: string };
  const icon = TYPE_ICONS[type] || <FileText size={12} />;

  return (
    <div
      className="rounded-xl transition-all"
      style={{
        background: 'rgba(14,14,28,0.95)',
        border: `1.5px solid ${selected ? color : `${color}50`}`,
        boxShadow: selected ? `0 0 20px ${color}40, 0 0 60px ${color}15` : '0 4px 12px rgba(0,0,0,0.3)',
        minWidth: 140,
        backdropFilter: 'blur(12px)',
        cursor: 'grab',
      }}>
      <Handle type="target" position={Position.Left} style={{ background: color, width: 8, height: 8, border: '2px solid #0e0e1c' }} />
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${color}20` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold truncate" style={{ color: '#e8e8f0', letterSpacing: '-0.01em' }}>
            {label}
          </div>
          <div className="text-[10px] mono capitalize" style={{ color: `${color}99` }}>{type}</div>
        </div>
      </div>
      {description && (
        <div className="px-3 pb-2.5">
          <div className="text-[10px] leading-relaxed" style={{ color: '#555568' }}>{description}</div>
        </div>
      )}
      <Handle type="source" position={Position.Right} style={{ background: color, width: 8, height: 8, border: '2px solid #0e0e1c' }} />
    </div>
  );
}

export default memo(GraphNode);
