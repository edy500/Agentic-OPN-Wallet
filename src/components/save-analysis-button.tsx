'use client';

import { useMemo, useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import type { AssistantAnalysis } from '@/lib/assistant-analysis';
import { canSaveAnalysis, saveAnalysisOnOpn } from '@/lib/registry';

type Props = {
  walletAddress?: string;
  analysis: AssistantAnalysis | null;
};

export function SaveAnalysisButton({ walletAddress, analysis }: Props) {
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const enabled = useMemo(() => Boolean(walletAddress && analysis && canSaveAnalysis()), [walletAddress, analysis]);

  async function handleSave() {
    if (!walletAddress || !analysis) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const tx = await saveAnalysisOnOpn({ walletAddress, analysis });
      setMessage(`Analysis sent to OPN. Tx hash: ${tx.hash}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to save analysis on OPN.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleSave}
        disabled={!enabled || saving}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Analysis on OPN
      </button>

      {!canSaveAnalysis() ? (
        <p className="text-xs leading-5 text-slate-500">
          Set `NEXT_PUBLIC_ANALYSIS_REGISTRY_ADDRESS` after the contract is deployed to enable saving.
        </p>
      ) : null}

      {message ? (
        <p className="inline-flex items-center gap-2 text-sm text-emerald-300">
          <Check className="h-4 w-4" />
          {message}
        </p>
      ) : null}

      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}
