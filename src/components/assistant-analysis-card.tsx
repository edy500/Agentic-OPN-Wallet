import { AlertCircle, CheckCircle2, ExternalLink, Lightbulb, ShieldCheck, Target } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { AssistantAnalysis } from '@/lib/assistant-analysis';
import { SaveAnalysisButton } from '@/components/save-analysis-button';
import {
  ANALYSIS_REGISTRY_ADDRESS,
  abbreviateRegistryAddress,
  getRegistryExplorerAddressUrl,
  getTransactionEvidence,
  hasVerifiedAnalysisRecord,
  type ParsedRegistryAnalysis
} from '@/lib/registry';

const priorityStyles = {
  high: 'border-rose-500/20 bg-rose-500/10 text-rose-100',
  medium: 'border-amber-500/20 bg-amber-500/10 text-amber-100',
  low: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100'
} as const;

const alertIcons = {
  critical: AlertCircle,
  warning: Target,
  info: Lightbulb,
  success: CheckCircle2
} as const;

type Props = {
  analysis: AssistantAnalysis;
  walletAddress?: string;
  savedAnalysis?: ParsedRegistryAnalysis | null;
  savedTxHash?: string;
  onSaved: (txHash: string) => void;
};

export function AssistantAnalysisCard({ analysis, walletAddress, savedAnalysis, savedTxHash, onSaved }: Props) {
  const transactionEvidence = getTransactionEvidence(savedTxHash ?? '');
  return (
    <Card
      title="Assistant Analysis"
      subtitle="Deterministic observations, alerts, and recommendations based on on-chain data."
      icon={<SparkIcon />}
      fullHeight
    >
      <div className="space-y-6">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Wallet Classification</p>
            <p className="mt-2 text-lg font-semibold text-white">{analysis.status}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Priority</p>
            <p className="mt-2 text-lg font-semibold text-white">{analysis.priority}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Activity score</p>
            <p className="mt-2 text-lg font-semibold text-white">{analysis.activityScore}/100</p>
          </div>
        </div>

        <div className={`rounded-2xl border p-4 ${priorityStyles[analysis.priority]}`}>
          <p className="text-xs uppercase tracking-[0.18em] opacity-80">Next Best Action</p>
          <p className="mt-2 text-lg font-semibold">{analysis.mainAction}</p>
          <p className="mt-1 text-sm opacity-80">{analysis.summary}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Alerts</h3>
          <div className="space-y-3">
            {analysis.alerts.map((alert) => {
              const Icon = alertIcons[alert.tone];
              return (
                <div key={alert.title} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mt-0.5 rounded-xl border border-white/10 bg-slate-900 p-2">
                    <Icon className="h-4 w-4 text-cyan-300" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{alert.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-400">{alert.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Recommendations</h3>
          <div className="grid gap-3">
            {analysis.recommendations.map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                <p className="font-medium text-white">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-slate-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <SaveAnalysisButton walletAddress={walletAddress} analysis={analysis} onSaved={onSaved} />

        {savedAnalysis ? (
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-100">Verified Analysis Record</p>
                <span className="text-xs text-emerald-200">Wallet: {savedAnalysis.wallet}</span>
              </div>
              {hasVerifiedAnalysisRecord(savedAnalysis) ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-100">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Verified on OPN Testnet</span>
                </div>
              ) : null}
            </div>
            <div className="mt-3 grid gap-2 text-sm text-emerald-50/90">
              <p>Immutable record successfully retrieved from OPN Chain</p>
              <p>WalletAnalysisRegistry</p>
              <p className="break-all">Contract: {abbreviateRegistryAddress(ANALYSIS_REGISTRY_ADDRESS)}</p>
              {transactionEvidence ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span>{transactionEvidence.label}</span>
                  <a
                    href={transactionEvidence.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all font-medium text-emerald-50 underline-offset-4 transition hover:underline"
                  >
                    {transactionEvidence.hash}
                  </a>
                </div>
              ) : null}
              <p>Next Best Action: {savedAnalysis.mainAction}</p>
              <p>Wallet Classification: {savedAnalysis.status}</p>
              <p>Activity Score: {savedAnalysis.activityScore}/100</p>
              <a
                href={getRegistryExplorerAddressUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-emerald-100 underline-offset-4 transition hover:underline"
              >
                Open contract in explorer
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  );
}

function SparkIcon() {
  return <span className="inline-flex rounded-full bg-cyan-400/10 p-2 text-cyan-300">AI</span>;
}
