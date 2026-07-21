'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Clock3, WalletMinimal, ShieldAlert, Sparkles } from 'lucide-react';
import { AddressForm } from '@/components/address-form';
import { AssistantAnalysisCard } from '@/components/assistant-analysis-card';
import { Card } from '@/components/ui/card';
import { WalletMetricCard } from '@/components/wallet-metric-card';
import { WalletSkeleton } from '@/components/wallet-skeleton';
import { buildAssistantAnalysis } from '@/lib/assistant-analysis';
import { fetchWalletMetrics, validateAddress } from '@/lib/opn';
import { fetchLatestSavedAnalysis, type ParsedRegistryAnalysis } from '@/lib/registry';
import type { AssistantAnalysis } from '@/lib/assistant-analysis';
import type { WalletMetrics } from '@/types/opn';

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [metrics, setMetrics] = useState<WalletMetrics | null>(null);
  const [analysis, setAnalysis] = useState<AssistantAnalysis | null>(null);
  const [savedAnalysis, setSavedAnalysis] = useState<ParsedRegistryAnalysis | null>(null);
  const [analysisTime, setAnalysisTime] = useState('');
  const [savedStatus, setSavedStatus] = useState('');
  const [savedTxHash, setSavedTxHash] = useState('');

  const showEmptyState = useMemo(() => !metrics && !error && !loading, [metrics, error, loading]);

  async function handleSubmit(address: string) {
    const normalized = address.trim();
    setError('');
    setMetrics(null);
    setAnalysis(null);
    setSavedAnalysis(null);
    setSavedStatus('');
    setSavedTxHash('');

    if (!validateAddress(normalized)) {
      setError('Enter a valid EVM address that starts with 0x.');
      return;
    }

    try {
      setLoading(true);
      const result = await fetchWalletMetrics(normalized);
      setMetrics(result);
      setAnalysis(buildAssistantAnalysis(result));
      setAnalysisTime(
        new Intl.DateTimeFormat('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short'
        }).format(new Date())
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `Unable to query OPN Chain Testnet. ${cause.message}`
          : 'Unable to query OPN Chain Testnet right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadSavedAnalysis() {
      if (!metrics?.address) return;

      try {
        const result = await fetchLatestSavedAnalysis(metrics.address);
        if (cancelled) return;
        setSavedAnalysis(result);
        setSavedStatus(result ? 'Loaded the latest saved analysis from OPN.' : 'No saved analysis found yet.');
      } catch {
        if (cancelled) return;
        setSavedAnalysis(null);
        setSavedStatus('Unable to load saved analysis from OPN right now.');
      }
    }

    void loadSavedAnalysis();

    return () => {
      cancelled = true;
    };
  }, [metrics?.address]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_28%),linear-gradient(180deg,#030712_0%,#0b1220_45%,#020617_100%)] px-4 py-8 text-slate-100 md:px-6 md:py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-sky-950/20 backdrop-blur md:p-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-slate-400">
              <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-sky-200">
                OPN Chain Testnet
              </span>
              <span>Chain ID 984</span>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
              <div className="space-y-4">
                <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-6xl">
                  Agentic OPN Wallet Assistant
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                  Understand your OPN wallet and discover your next best action.
                </p>
                <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-cyan-100">
                  <span>Analyze</span>
                  <span>→</span>
                  <span>Decide</span>
                  <span>→</span>
                  <span>Verify</span>
                  <span>→</span>
                  <span>Store On-Chain</span>
                </p>
              </div>

              <div className="grid gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm text-slate-300">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  <span>Deterministic on-chain wallet intelligence</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-4 w-4 text-amber-300" />
                  <span>Verifiable recommendations with on-chain persistence</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <AddressForm loading={loading} onSubmit={handleSubmit} />
          <Card
            title="Network Snapshot"
            subtitle="OPN Testnet configuration used by the assistant."
            icon={<WalletMinimal className="h-5 w-5 text-cyan-300" />}
          >
            <div className="grid gap-3 text-sm">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-slate-400">RPC</span>
                <span className="break-all text-right text-slate-100">https://testnet-rpc.iopn.tech</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-slate-400">Explorer</span>
                <span className="text-slate-100">https://testnet.iopn.tech</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="text-slate-400">Chain ID</span>
                <span className="text-slate-100">984</span>
              </div>
            </div>
          </Card>
        </section>

        {error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <p>{error}</p>
          </div>
        ) : null}

        {showEmptyState ? (
          <Card
            title="Ready to analyze"
            subtitle="Paste an EVM address to inspect balance, activity, and recommendations."
            icon={<ArrowUpRight className="h-5 w-5 text-cyan-300" />}
          >
            <p className="text-sm leading-7 text-slate-300">
              The assistant validates the wallet address, fetches on-chain data from OPN Testnet, and returns a
              deterministic action plan.
            </p>
          </Card>
        ) : null}

        {loading ? <WalletSkeleton /> : null}

        {metrics && analysis ? (
          <div className="grid gap-6">
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <WalletMetricCard title="Native balance" value={`${metrics.balanceEth} OPN`} hint="Native token balance" />
              <WalletMetricCard
                title="Transactions"
                value={String(metrics.transactionCount)}
                hint={`Activity level: ${metrics.activityLevel}`}
              />
              <WalletMetricCard
                title="Wallet Classification"
                value={metrics.isValid ? 'Valid' : 'Invalid'}
                hint={metrics.address}
              />
              <WalletMetricCard title="Analysis time" value={analysisTime} hint="Local time of the latest check" />
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <AssistantAnalysisCard
                analysis={analysis}
                walletAddress={metrics.address}
                savedAnalysis={savedAnalysis}
                savedTxHash={savedTxHash}
                onSaved={async (txHash) => {
                  setSavedTxHash(txHash);
                  const refreshed = await fetchLatestSavedAnalysis(metrics.address);
                  setSavedAnalysis(refreshed);
                  setSavedStatus(refreshed ? 'Loaded the latest saved analysis from OPN.' : 'No saved analysis found yet.');
                }}
              />

              <Card
                title="Wallet details"
                subtitle="Quick on-chain summary and explorer access."
                icon={<Clock3 className="h-5 w-5 text-cyan-300" />}
              >
                <div className="space-y-4 text-sm text-slate-300">
                  <div className="space-y-1">
                    <p className="text-slate-400">Wallet address</p>
                    <p className="break-all text-slate-100">{metrics.address}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400">Network status</p>
                    <p className="text-slate-100">{metrics.networkName}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400">Saved analysis status</p>
                    <p className="text-slate-100">{savedStatus || 'Ready to read from OPN after saving.'}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400">Explorer link</p>
                    <a
                      href={metrics.explorerAddressUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-cyan-300 transition hover:text-cyan-200"
                    >
                      Open wallet in explorer
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </Card>
            </section>
          </div>
        ) : null}
      </div>
    </main>
  );
}
