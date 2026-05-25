import { LogOut, PanelLeft, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TodosApp } from "@/hooks/use-todos-app";

type TopbarProps = {
  app: TodosApp;
  onMenuClick: () => void;
};

export function Topbar({ app, onMenuClick }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white lg:hidden"
            onClick={onMenuClick}
            type="button"
          >
            <PanelLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-sm text-slate-500">Workspace</p>
            <h1 className="text-lg font-semibold tracking-tight text-slate-950">
              {app.activeView === "preferences" ? "Preferences" : "Task dashboard"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 sm:flex">
            <UserCircle2 className="h-4 w-4" />
            <span className="max-w-48 truncate">{app.session?.user.name || app.session?.user.email}</span>
          </div>
          <Button onClick={app.logout} type="button" variant="secondary">
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
