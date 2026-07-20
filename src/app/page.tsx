'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { AddressForm } from '@/components/address-form';
import { InsightsCard } from '@/components/insights-card';
import { MetricCard } from '@/components/metric-card';
import { buildAnalysis, fetchWalletMetrics, validateAddress } from '@/lib/opn';
import type { AnalysisResult, WalletMetrics } from '@/types/opn';

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [metrics, setMetrics] = useState<WalletMetrics | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const emptyState = useMemo(
    () => !metrics && !error && !loading,
    [metrics, error, loading]
  );

  async function handleSubmit(address: string) {
    const normalized = address.trim();
    setError('');
    setMetrics(null);
    setAnalysis(null);

    if (!validateAddress(normalized)) {
      setError('Endereço inválido. Cole um endereço EVM válido.');
      return;
    }

    try {
      setLoading(true);
      const result = await fetchWalletMetrics(normalized);
      setMetrics(result);
      setAnalysis(buildAnalysis(result));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao consultar a carteira na OPN Testnet.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.18),_transparent_32%),linear-gradient(180deg,#05101d_0%,#07111f_100%)] px-4 py-10 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="space-y-4">
          <p className="inline-flex rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            OPN Chain Testnet · Chain ID 984
          </p>
          <div className="space-y-2">
            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">OPN Wallet Agent</h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300">
              Cole um endereço EVM para validar, consultar saldo nativo, medir atividade e receber uma leitura simples
              e objetiva da carteira.
            </p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <AddressForm loading={loading} onSubmit={handleSubmit} />
          <Card title="Rede alvo" subtitle="Configuração usada neste MVP.">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-400">RPC</dt>
                <dd className="text-right text-slate-100">https://testnet-rpc.iopn.tech</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-400">Explorer</dt>
                <dd className="text-right text-slate-100">https://testnet.iopn.tech</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-400">Chain ID</dt>
                <dd className="text-slate-100">984</dd>
              </div>
            </dl>
          </Card>
        </div>

        {error ? (
          <div className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        ) : null}

        {emptyState ? (
          <Card title="Pronto para consultar" subtitle="Nenhuma carteira analisada ainda.">
            <p className="text-sm leading-6 text-slate-300">
              Cole um endereço para ver saldo, atividade e recomendações automáticas.
            </p>
          </Card>
        ) : null}

        {metrics && analysis ? (
          <div className="grid gap-6">
            <div className="grid gap-6 md:grid-cols-3">
              <MetricCard title="Saldo nativo" value={`${metrics.balanceEth} OPN`} hint="Saldo na OPN Testnet" />
              <MetricCard
                title="Transações"
                value={String(metrics.transactionCount)}
                hint={`Atividade ${metrics.activityLevel}`}
              />
              <MetricCard title="Carteira" value={metrics.isValid ? 'Válida' : 'Inválida'} hint={metrics.address} />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <Card title="Atividade" subtitle="Resumo direto da consulta.">
                <div className="space-y-3 text-sm text-slate-300">
                  <p>
                    Endereço consultado: <span className="break-all text-slate-100">{metrics.address}</span>
                  </p>
                  <p>Rede: {metrics.networkName}</p>
                  <p>Explorer: {metrics.explorerAddressUrl}</p>
                </div>
              </Card>
              <InsightsCard analysis={analysis} />
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
