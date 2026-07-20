import { Card } from '@/components/ui/card';

type Props = {
  title: string;
  value: string;
  hint?: string;
};

export function WalletMetricCard({ title, value, hint }: Props) {
  return (
    <Card>
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-slate-400">{title}</p>
        <p className="text-2xl font-semibold text-white">{value}</p>
        {hint ? <p className="text-sm leading-6 text-slate-400">{hint}</p> : null}
      </div>
    </Card>
  );
}
