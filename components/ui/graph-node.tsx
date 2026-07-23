import * as React from 'react';
import { cn } from '@/lib/utils';
import { Handle, type NodeProps, Position, type Node } from '@xyflow/react';

export type GraphNodeData = {
  label: string;
  description?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
};

type GraphNodeType = Node<GraphNodeData>;

const variantStyles = {
  default: 'border-border bg-card',
  primary: 'border-primary/30 bg-primary/5',
  success: 'border-success/30 bg-success/5',
  warning: 'border-warning/30 bg-warning/5',
  destructive: 'border-destructive/30 bg-destructive/5',
} as const;

const variantHandles = {
  default: 'bg-foreground',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
} as const;

function GraphNode({ data, selected }: NodeProps<GraphNodeType>) {
  return (
    <div
      className={cn(
        'min-w-[150px] rounded-xl border-2 px-4 py-3 shadow-sm transition-shadow duration-200',
        variantStyles[data.variant || 'default'],
        selected && 'shadow-elevation-md ring-2 ring-ring',
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className={cn(
          '!h-3 !w-3 !border-2 !border-background',
          variantHandles[data.variant || 'default'],
        )}
      />
      <div className="flex items-center gap-2">
        {data.icon ? (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center text-foreground">
            {data.icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {data.label}
          </p>
          {data.description ? (
            <p className="text-xs text-muted-foreground truncate">
              {data.description}
            </p>
          ) : null}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className={cn(
          '!h-3 !w-3 !border-2 !border-background',
          variantHandles[data.variant || 'default'],
        )}
      />
    </div>
  );
}

export { GraphNode };
