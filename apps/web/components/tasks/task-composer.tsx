import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { TodosApp } from "@/hooks/use-todos-app";

type TaskComposerProps = {
  app: TodosApp;
};

export function TaskComposer({ app }: TaskComposerProps) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">New task</h2>
          <p className="mt-1 text-sm text-slate-500">Capture title and details.</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white">
          <Plus className="h-5 w-5" />
        </div>
      </div>

      <form className="mt-5 grid gap-3" onSubmit={app.handleSubmit}>
        <Input
          aria-label="Todo title"
          onChange={(event) => app.setTitle(event.target.value)}
          placeholder="Task title"
          type="text"
          value={app.title}
        />
        <textarea
          aria-label="Todo description"
          className="min-h-32 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
          maxLength={1000}
          onChange={(event) => app.setDescription(event.target.value)}
          placeholder="Details, notes, acceptance criteria..."
          value={app.description}
        />
        <select
          className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
          onChange={(event) => app.setTodoFolderId(event.target.value ? Number(event.target.value) : null)}
          value={app.todoFolderId ?? ""}
        >
          <option value="">No folder</option>
          {app.folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.name}
            </option>
          ))}
        </select>
        <Button disabled={app.isSaving || !app.title.trim()} type="submit">
          <Plus className="mr-2 h-4 w-4" />
          {app.isSaving ? "Adding..." : "Add task"}
        </Button>
      </form>
    </Card>
  );
}
