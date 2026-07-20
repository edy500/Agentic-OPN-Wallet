import { Card } from '@/components/ui/card';

type Props = {
  title: string;
  value: string;
  hint?: string;
};

export function MetricCard({ title, value, hint }: Props) {
  return (
    <Card title={title}>
      <div className="space-y-2">
        <p className="text-3xl font-semibold text-slate-50">{value}</p>
        {hint ? <p className="text-sm text-slate-400">{hint}</p> : null}
      </div>
    </Card>
  );
}
