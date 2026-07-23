import * as React from 'react';
import {
  BaseEdge,
  type EdgeProps,
  getBezierPath,
  type Edge,
} from '@xyflow/react';

export type GraphEdgeData = {
  animated?: boolean;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
};

type GraphEdgeType = Edge<GraphEdgeData>;

const variantColors = {
  default: 'hsl(var(--border))',
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  destructive: 'hsl(var(--destructive))',
} as const;

function GraphEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<GraphEdgeType>) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const color = variantColors[data?.variant || 'default'];

  return (
    <BaseEdge
      path={edgePath}
      style={{
        stroke: color,
        strokeWidth: selected ? 2.5 : 1.5,
        strokeDasharray: data?.animated ? '5 5' : undefined,
        animation: data?.animated ? 'dash 1s linear infinite' : undefined,
      }}
    />
  );
}

export { GraphEdge };
