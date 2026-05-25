import { ClipboardList, FolderClosed, LayoutDashboard, LogOut, Plus, Settings, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActiveView, TodosApp } from "@/hooks/use-todos-app";
import { cn } from "@/lib/cn";

type SidebarProps = {
  app: TodosApp;
  isMobileOpen?: boolean;
  onNavigate?: () => void;
};

export function Sidebar({ app, isMobileOpen = false, onNavigate }: SidebarProps) {
  function navigate(action: () => void) {
    action();
    onNavigate?.();
  }

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-72 flex-col overflow-y-auto border-r border-slate-200 bg-slate-950 px-5 py-6 text-white transition-transform lg:z-30 lg:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-950">
          <ClipboardList className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">Function Todos</p>
          <p className="text-xs text-slate-400">Task workspace</p>
        </div>
        <button
          aria-label="Close menu"
          className="ml-auto rounded-md p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          onClick={onNavigate}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="mt-8 grid gap-1">
        {(
          [
            ["Dashboard", LayoutDashboard, "dashboard"],
            ["Preferences", Settings, "preferences"]
          ] satisfies Array<[string, LucideIcon, ActiveView]>
        ).map(([label, Icon, view]) => (
          <button
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition",
              app.activeView === view
                ? "bg-white text-slate-950"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            )}
            key={label}
            onClick={() => navigate(() => app.setActiveView(view))}
            type="button"
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        <div className="flex items-center justify-between px-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Folders</p>
          <button
            aria-label="Add folder"
            className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            onClick={() => {
              app.setIsAddingFolder(!app.isAddingFolder);
              app.setFolderName("");
            }}
            type="button"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2 grid gap-1">
          <button
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition",
              app.selectedFolderId === null
                ? "bg-white text-slate-950"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            )}
            onClick={() => {
              navigate(() => {
                app.setSelectedFolderId(null);
                app.setPage(1);
                app.setActiveView("dashboard");
              });
            }}
            type="button"
          >
            <span className="flex items-center gap-3">
              <FolderClosed className="h-4 w-4" />
              All tasks
            </span>
            <span>{app.allTasksCount}</span>
          </button>
          {app.folders.map((folder) => (
            <button
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition",
                app.selectedFolderId === folder.id
                  ? "bg-white text-slate-950"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
              key={folder.id}
              onClick={() => {
                navigate(() => {
                  app.setSelectedFolderId(folder.id);
                  app.setPage(1);
                  app.setActiveView("dashboard");
                });
              }}
              type="button"
            >
              <span className="flex min-w-0 items-center gap-3">
                <FolderClosed className="h-4 w-4 shrink-0" />
                <span className="truncate">{folder.name}</span>
              </span>
              <span>{folder.todoCount}</span>
            </button>
          ))}
          {app.isAddingFolder ? (
            <form className="grid gap-2 px-3 py-2" onSubmit={app.handleCreateFolder}>
              <input
                autoFocus
                className="min-h-9 rounded-md border border-white/10 bg-white/10 px-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-white/30"
                onChange={(event) => app.setFolderName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    app.setIsAddingFolder(false);
                    app.setFolderName("");
                  }
                }}
                placeholder="Folder name"
                value={app.folderName}
              />
              <div className="flex gap-2">
                <button
                  className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-950 disabled:opacity-50"
                  disabled={app.isSaving || !app.folderName.trim()}
                  type="submit"
                >
                  Add
                </button>
                <button
                  className="rounded-md px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-white/10 hover:text-white"
                  onClick={() => {
                    app.setIsAddingFolder(false);
                    app.setFolderName("");
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      <div className="mt-auto rounded-xl bg-white/10 p-4 ring-1 ring-white/10">
        <p className="text-sm font-semibold">Signed in</p>
        <p className="mt-1 truncate text-sm text-slate-300">
          {app.session?.user.name || app.session?.user.email}
        </p>
        <Button
          className="mt-4 w-full"
          onClick={() => {
            onNavigate?.();
            app.logout();
          }}
          type="button"
          variant="secondary"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
