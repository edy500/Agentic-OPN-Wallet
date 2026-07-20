import { Card } from '@/components/ui/card';
import type { AnalysisResult, InsightSeverity } from '@/types/opn';

const severityClasses: Record<InsightSeverity, string> = {
  info: 'bg-sky-400/12 text-sky-200',
  success: 'bg-emerald-400/12 text-emerald-200',
  warning: 'bg-amber-400/12 text-amber-200',
  neutral: 'bg-slate-400/12 text-slate-200'
};

type Props = {
  analysis: AnalysisResult;
};

export function InsightsCard({ analysis }: Props) {
  return (
    <Card title="Agent Insights" subtitle="Análise determinística baseada nos dados da carteira.">
      <div className="space-y-4">
        <p className="text-sm leading-6 text-slate-300">{analysis.summary}</p>
        <div className="space-y-3">
          {analysis.insights.map((insight) => (
            <div key={insight.title} className="rounded-xl border border-white/10 p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${severityClasses[insight.severity]}`}>
                  {insight.severity}
                </span>
                <h3 className="font-medium text-slate-50">{insight.title}</h3>
              </div>
              <p className="text-sm text-slate-400">{insight.description}</p>
            </div>
          ))}
        </div>
        <div>
          <h3 className="mb-2 font-medium text-slate-50">Próximos passos</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            {analysis.nextSteps.map((step) => (
              <li key={step} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                {step}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
