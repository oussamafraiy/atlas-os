'use client';

import { WorkflowList } from './components/workflow-list';
import { NodePalette } from './components/node-palette';
import { WorkflowCanvas } from './components/workflow-canvas';
import { NodeConfig } from './components/node-config';

export default function AutomationPage() {
  return (
    <div className="flex-1 flex overflow-hidden">
      <WorkflowList />
      <NodePalette />
      <div className="flex-1 flex relative overflow-hidden">
        <WorkflowCanvas />
        <NodeConfig />
      </div>
    </div>
  );
}
