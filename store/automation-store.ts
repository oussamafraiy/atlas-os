'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AutoNode, Workflow, AutomationNodeType } from '@/types';
import { executeWorkflow, validateWorkflow, NODE_DEFS } from '@/lib/automation';
import type { WorkflowExecution, Credential } from '@/lib/automation';

interface AutomationState {
  workflows: Workflow[];
  activeWorkflowId: string | null;
  selectedNodeId: string | null;
  executions: WorkflowExecution[];
  credentials: Credential[];
  running: boolean;
  executionResult: WorkflowExecution | null;
  validationErrors: string[];

  setActiveWorkflow: (id: string | null) => void;
  setSelectedNode: (id: string | null) => void;
  addWorkflow: (name: string, description?: string) => void;
  removeWorkflow: (id: string) => void;
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  duplicateWorkflow: (id: string) => void;

  addNode: (type: AutomationNodeType, x?: number, y?: number) => void;
  updateNode: (id: string, updates: Partial<AutoNode>) => void;
  removeNode: (id: string) => void;
  moveNode: (id: string, x: number, y: number) => void;
  addEdge: (from: string, to: string, fromPort?: string, toPort?: string) => void;
  removeEdge: (id: string) => void;
  updateNodeConfig: (id: string, config: Record<string, string>) => void;

  runWorkflow: () => Promise<void>;
  toggleWorkflow: (id: string) => void;

  addCredential: (cred: Omit<Credential, 'id' | 'createdAt'>) => void;
  removeCredential: (id: string) => void;

  getActiveWorkflow: () => Workflow | null;
}

export const useAutomationStore = create<AutomationState>()(
  persist(
    (set, get) => ({
      workflows: [],
      activeWorkflowId: null,
      selectedNodeId: null,
      executions: [],
      credentials: [],
      running: false,
      executionResult: null,
      validationErrors: [],

      setActiveWorkflow: (id) => set({ activeWorkflowId: id, selectedNodeId: null, executionResult: null, validationErrors: [] }),
  setSelectedNode: (id) => set({ selectedNodeId: id }),

      addWorkflow: (name, description) => {
        const wf: Workflow = {
          id: `wf-${Date.now()}`,
          name,
          description: description || '',
          nodes: [],
          edges: [],
          active: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set(s => ({ workflows: [...s.workflows, wf], activeWorkflowId: wf.id }));
      },

      removeWorkflow: (id) => set(s => ({
        workflows: s.workflows.filter(w => w.id !== id),
        activeWorkflowId: s.activeWorkflowId === id ? null : s.activeWorkflowId,
      })),

      updateWorkflow: (id, updates) => set(s => ({
        workflows: s.workflows.map(w => w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w),
      })),

      duplicateWorkflow: (id) => {
        const wf = get().workflows.find(w => w.id === id);
        if (!wf) return;
        const copy: Workflow = {
          ...wf,
          id: `wf-${Date.now()}`,
          name: `${wf.name} (copy)`,
          active: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          nodes: wf.nodes.map(n => ({ ...n, id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` })),
          edges: [],
        };
        const idMap = new Map(wf.nodes.map((n, i) => [n.id, copy.nodes[i].id]));
        copy.edges = wf.edges.map(e => ({ ...e, id: `edge-${Date.now()}`, from: idMap.get(e.from) || e.from, to: idMap.get(e.to) || e.to }));
        set(s => ({ workflows: [...s.workflows, copy] }));
      },

      addNode: (type, x, y) => {
        const def = NODE_DEFS[type];
        const node: AutoNode = {
          id: `node-${Date.now()}`,
          type,
          label: def?.label || type,
          x: x ?? 200 + Math.random() * 400,
          y: y ?? 200 + Math.random() * 200,
          color: def?.color || '#7c5cfc',
          config: def?.defaultConfig ? { ...def.defaultConfig } : {},
          inputs: def?.inputs,
          outputs: def?.outputs,
        };
        get().updateWorkflow(get().activeWorkflowId!, { nodes: [...(get().getActiveWorkflow()?.nodes || []), node] });
      },

      updateNode: (id, updates) => {
        const wf = get().getActiveWorkflow();
        if (!wf) return;
        get().updateWorkflow(wf.id, { nodes: wf.nodes.map(n => n.id === id ? { ...n, ...updates } : n) });
      },

      removeNode: (id) => {
        const wf = get().getActiveWorkflow();
        if (!wf) return;
        get().updateWorkflow(wf.id, {
          nodes: wf.nodes.filter(n => n.id !== id),
          edges: wf.edges.filter(e => e.from !== id && e.to !== id),
        });
      },

      moveNode: (id, x, y) => get().updateNode(id, { x, y }),

      addEdge: (from, to, fromPort, toPort) => {
        const wf = get().getActiveWorkflow();
        if (!wf) return;
        if (wf.edges.some(e => e.from === from && e.to === to)) return;
        get().updateWorkflow(wf.id, {
          edges: [...wf.edges, { id: `edge-${Date.now()}`, from, to, fromPort, toPort }],
        });
      },

      removeEdge: (id) => {
        const wf = get().getActiveWorkflow();
        if (!wf) return;
        get().updateWorkflow(wf.id, { edges: wf.edges.filter(e => e.id !== id) });
      },

      updateNodeConfig: (id, config) => {
        const wf = get().getActiveWorkflow();
        if (!wf) return;
        const node = wf.nodes.find(n => n.id === id);
        if (!node) return;
        get().updateNode(id, { config: { ...node.config, ...config } });
      },

      runWorkflow: async () => {
        const wf = get().getActiveWorkflow();
        if (!wf || get().running) return;
        const errors = validateWorkflow(wf.nodes, wf.edges);
        if (errors.length > 0) { set({ validationErrors: errors }); return; }
        set({ running: true, validationErrors: [], executionResult: null });
        try {
          const result = await executeWorkflow(wf.nodes, wf.edges);
          set(s => ({ running: false, executionResult: result, executions: [...s.executions.slice(-49), result] }));
          get().updateWorkflow(wf.id, { lastRun: new Date().toISOString() });
        } catch {
          set({ running: false, executionResult: null });
        }
      },

      toggleWorkflow: (id) => get().updateWorkflow(id, { active: !get().workflows.find(w => w.id === id)?.active }),

      addCredential: (cred) => set(s => ({
        credentials: [...s.credentials, { ...cred, id: `cred-${Date.now()}`, createdAt: new Date().toISOString() }],
      })),

      removeCredential: (id) => set(s => ({ credentials: s.credentials.filter(c => c.id !== id) })),

      getActiveWorkflow: () => {
        const state = get();
        return state.workflows.find(w => w.id === state.activeWorkflowId) || null;
      },
    }),
    { name: 'atlas-automation-store' }
  )
);
