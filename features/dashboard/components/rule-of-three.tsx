'use client';

import { useState } from 'react';
import { useTasksStore } from '@/store/tasks-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Pencil, Trash2, Check } from 'lucide-react';

export function RuleOfThree() {
  const tasks = useTasksStore((s) => s.tasks);
  const addTask = useTasksStore((s) => s.addTask);
  const editTask = useTasksStore((s) => s.editTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);
  const toggleTask = useTasksStore((s) => s.toggleTask);

  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleAdd = () => {
    if (!newText.trim()) return;
    addTask(newText.trim());
    setNewText('');
    setAdding(false);
  };

  const handleEdit = (id: string) => {
    if (!editText.trim()) return;
    editTask(id, editText.trim());
    setEditingId(null);
  };

  const startEdit = (task: { id: string; text: string }) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium">Rule of Three</CardTitle>
        <span className="text-xs text-muted-foreground">
          {tasks.filter((t) => t.completed).length}/{tasks.length}
        </span>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50"
          >
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => toggleTask(task.id)}
            />
            {editingId === task.id ? (
              <div className="flex flex-1 items-center gap-1">
                <input
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleEdit(task.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="flex-1 bg-transparent text-sm outline-none"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleEdit(task.id)}
                >
                  <Check className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <>
                <span
                  className={`flex-1 text-sm transition-all ${
                    task.completed
                      ? 'text-muted-foreground line-through'
                      : 'text-foreground'
                  }`}
                >
                  {task.text}
                </span>
                <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => startEdit(task)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </>
            )}
          </div>
        ))}
        {tasks.length < 3 && !adding ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-1 w-full justify-start text-muted-foreground"
            onClick={() => setAdding(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add task
          </Button>
        ) : null}
        {adding ? (
          <div className="flex items-center gap-2 pt-1">
            <Input
              autoFocus
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') {
                  setAdding(false);
                  setNewText('');
                }
              }}
              placeholder="What matters most today?"
              className="h-8 text-sm"
            />
            <Button size="sm" onClick={handleAdd}>
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
