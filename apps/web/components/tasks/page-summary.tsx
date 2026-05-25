import { Card } from "@/components/ui/card";
import type { TodosApp } from "@/hooks/use-todos-app";

type PageSummaryProps = {
  app: TodosApp;
};

export function PageSummary({ app }: PageSummaryProps) {
  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold text-slate-950">Page summary</h2>
      <dl className="mt-4 grid gap-3 text-sm">
        <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">Visible range</dt>
          <dd className="font-medium text-slate-900">
            {app.firstVisibleTodo}-{app.lastVisibleTodo}
          </dd>
        </div>
        <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">Rows per page</dt>
          <dd className="font-medium text-slate-900">{app.pageSize}</dd>
        </div>
        <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">Active on page</dt>
          <dd className="font-medium text-slate-900">{app.pageActiveCount}</dd>
        </div>
        <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">Done on page</dt>
          <dd className="font-medium text-slate-900">{app.pageCompletedCount}</dd>
        </div>
        <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">Page completion</dt>
          <dd className="font-medium text-slate-900">{app.pageCompletionRate}%</dd>
        </div>
      </dl>
    </Card>
  );
}
