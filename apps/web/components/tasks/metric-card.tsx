import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

type MetricCardProps = {
  icon: LucideIcon;
  label: string;
  value: number | string;
};

export function MetricCard({ icon: Icon, label, value }: MetricCardProps) {
  return (
    <Card className="p-3 sm:p-5">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-slate-950 sm:mt-2 sm:text-3xl">{value}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 sm:h-11 sm:w-11">
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
      </div>
    </Card>
  );
}
