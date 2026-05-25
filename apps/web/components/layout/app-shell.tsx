"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { PreferencesView } from "@/components/preferences/preferences-view";
import { TasksView } from "@/components/tasks/tasks-view";
import type { TodosApp } from "@/hooks/use-todos-app";

type AppShellProps = {
  app: TodosApp;
};

export function AppShell({ app }: AppShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      {isMobileSidebarOpen ? (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
          type="button"
        />
      ) : null}
      <Sidebar
        app={app}
        isMobileOpen={isMobileSidebarOpen}
        onNavigate={() => setIsMobileSidebarOpen(false)}
      />
      <div className="lg:pl-72">
        <Topbar app={app} onMenuClick={() => setIsMobileSidebarOpen(true)} />
        {app.activeView === "preferences" ? <PreferencesView app={app} /> : <TasksView app={app} />}
      </div>
    </main>
  );
}
