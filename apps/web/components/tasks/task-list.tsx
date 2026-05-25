import { ChevronLeft, ChevronRight, ClipboardList, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { TodosApp } from "@/hooks/use-todos-app";
import type { PageSize } from "@/lib/api";
import { cn } from "@/lib/cn";

type TaskListProps = {
  app: TodosApp;
};

export function TaskList({ app }: TaskListProps) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-200 px-5 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              {app.selectedFolder ? app.selectedFolder.name : "All tasks"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Showing {app.firstVisibleTodo}-{app.lastVisibleTodo} of {app.totalCount}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500">
            <Search className="h-4 w-4" />
            <input
              aria-label="Search todos"
              className="w-44 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              onChange={(event) => {
                app.setSearch(event.target.value);
                app.setPage(1);
              }}
              placeholder="Search tasks"
              type="search"
              value={app.search}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="grid grid-cols-3 rounded-lg border border-slate-200 bg-slate-100 p-1 sm:w-fit"
            aria-label="Todo status filter"
          >
            {app.statuses.map((nextStatus) => (
              <Button
                className={cn(
                  "min-h-9 px-4 capitalize shadow-none",
                  app.status === nextStatus
                    ? "bg-white text-slate-950 hover:bg-white"
                    : "bg-transparent text-slate-500 hover:bg-slate-50"
                )}
                key={nextStatus}
                onClick={() => {
                  app.setStatus(nextStatus);
                  app.setPage(1);
                }}
                type="button"
                variant="ghost"
              >
                {nextStatus}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="page-size">
              Rows
            </label>
            <select
              className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
              id="page-size"
              onChange={(event) => {
                app.setPageSize(Number(event.target.value) as PageSize);
                app.setPage(1);
              }}
              value={app.pageSize}
            >
              {app.pageSizes.map((nextPageSize) => (
                <option key={nextPageSize} value={nextPageSize}>
                  {nextPageSize}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {app.error ? (
        <div className="m-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {app.error}
        </div>
      ) : null}

      {app.isLoading ? <p className="px-5 py-6 text-sm text-slate-500">Loading tasks...</p> : null}

      {!app.isLoading && app.todos.length === 0 ? (
        <div className="m-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
          <ClipboardList className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-700">No tasks found</p>
          <p className="mt-1 text-sm text-slate-500">Create a task or adjust your filters.</p>
        </div>
      ) : null}

      <ul className="divide-y divide-slate-200">
        {app.todos.map((todo) => (
          <li className="px-5 py-4 transition hover:bg-slate-50" key={todo.id}>
            {app.editingId === todo.id ? (
              <div className="grid gap-3">
                <Input
                  aria-label={`Edit title for ${todo.title}`}
                  className="min-h-10"
                  onChange={(event) => app.setEditingTitle(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      app.setEditingId(null);
                    }
                  }}
                  value={app.editingTitle}
                  autoFocus
                />
                <textarea
                  aria-label={`Edit details for ${todo.title}`}
                  className="min-h-28 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                  maxLength={1000}
                  onChange={(event) => app.setEditingDescription(event.target.value)}
                  placeholder="Add details..."
                  value={app.editingDescription}
                />
                <select
                  className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                  onChange={(event) =>
                    app.setEditingFolderId(event.target.value ? Number(event.target.value) : null)
                  }
                  value={app.editingFolderId ?? ""}
                >
                  <option value="">No folder</option>
                  {app.folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2">
                  <Button onClick={() => app.setEditingId(null)} type="button" variant="secondary">
                    Cancel
                  </Button>
                  <Button onClick={() => void app.saveTodoDetails(todo)} type="button">
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <label className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      className="mt-0.5 h-5 w-5 rounded border-slate-300 accent-slate-950"
                      checked={todo.isComplete}
                      onChange={() => void app.toggleTodo(todo)}
                      type="checkbox"
                    />
                    <div className="min-w-0">
                      <span
                        className={cn(
                          "block min-w-0 text-sm font-semibold break-words text-slate-800",
                          todo.isComplete && "text-slate-400 line-through"
                        )}
                      >
                        {todo.title}
                      </span>
                      {todo.folderId ? (
                        <Badge className="mt-2">
                          {app.folders.find((folder) => folder.id === todo.folderId)?.name ?? "Folder"}
                        </Badge>
                      ) : null}
                      {todo.description ? (
                        <button
                          className="mt-1 text-left text-xs font-medium text-slate-500 hover:text-slate-900"
                          onClick={() => app.toggleExpanded(todo.id)}
                          type="button"
                        >
                          {app.expandedIds.includes(todo.id) ? "Hide details" : "Show details"}
                        </button>
                      ) : (
                        <p className="mt-1 text-xs text-slate-400">No details yet</p>
                      )}
                    </div>
                  </label>
                  <div className="flex justify-end gap-1">
                    <Button onClick={() => app.startEditing(todo)} type="button" variant="ghost">
                      Edit
                    </Button>
                    <Button onClick={() => void app.removeTodo(todo.id)} type="button" variant="danger">
                      Delete
                    </Button>
                  </div>
                </div>
                {todo.description && app.expandedIds.includes(todo.id) ? (
                  <div className="mt-3 rounded-lg bg-slate-100 px-3 py-3 text-sm leading-6 whitespace-pre-wrap text-slate-600">
                    {todo.description}
                  </div>
                ) : null}
              </>
            )}
          </li>
        ))}
      </ul>

      {app.totalCount > 0 ? (
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Page {app.page} of {app.totalPages}
          </p>
          <div className="flex justify-end gap-2">
            <Button
              disabled={app.page <= 1 || app.isLoading}
              onClick={() => app.setPage((currentPage) => Math.max(currentPage - 1, 1))}
              type="button"
              variant="secondary"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
            <Button
              disabled={app.page >= app.totalPages || app.isLoading}
              onClick={() => app.setPage((currentPage) => Math.min(currentPage + 1, app.totalPages))}
              type="button"
              variant="secondary"
            >
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
