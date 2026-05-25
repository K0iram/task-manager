import { CheckCircle2, CircleDashed, ClipboardList, ListChecks } from "lucide-react";
import { MetricCard } from "@/components/tasks/metric-card";
import { PageSummary } from "@/components/tasks/page-summary";
import { TaskComposer } from "@/components/tasks/task-composer";
import { TaskList } from "@/components/tasks/task-list";
import type { TodosApp } from "@/hooks/use-todos-app";

type TasksViewProps = {
  app: TodosApp;
};

export function TasksView({ app }: TasksViewProps) {
  return (
    <div className="grid gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-8">
      <section className="order-2 grid min-w-0 gap-6 lg:order-none">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <MetricCard icon={ClipboardList} label="Total tasks" value={app.allTasksCount} />
          <MetricCard icon={CircleDashed} label="Active tasks" value={app.allActiveCount} />
          <MetricCard icon={CheckCircle2} label="Done tasks" value={app.allCompletedCount} />
          <MetricCard icon={ListChecks} label="Completion" value={`${app.allCompletionRate}%`} />
        </div>
        <TaskList app={app} />
      </section>

      <aside className="contents lg:grid lg:h-fit lg:gap-6">
        <div className="order-1 lg:order-none">
          <TaskComposer app={app} />
        </div>
        <div className="order-3 lg:order-none">
          <PageSummary app={app} />
        </div>
      </aside>
    </div>
  );
}
