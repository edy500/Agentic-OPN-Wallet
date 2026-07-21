'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, CircleAlert, Loader2, Save, Wallet } from 'lucide-react';
import type { AssistantAnalysis } from '@/lib/assistant-analysis';
import {
  canSaveAnalysis,
  connectWalletAndGetAddress,
  ensureOpnChain,
  getRegistryExplorerAddressUrl,
  getRegistryExplorerTransactionUrl,
  prepareRegistryWrite,
  waitForConfirmedTransaction
} from '@/lib/registry';

type Props = {
  walletAddress?: string;
  analysis: AssistantAnalysis | null;
  onSaved: (txHash: string) => void;
};

export function SaveAnalysisButton({ walletAddress, analysis, onSaved }: Props) {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'awaiting_signature' | 'pending' | 'confirmed'>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [connectedWallet, setConnectedWallet] = useState('');
  const [txHash, setTxHash] = useState('');
  const [blockNumber, setBlockNumber] = useState<number | null>(null);

  const enabled = useMemo(() => Boolean(walletAddress && analysis && canSaveAnalysis()), [walletAddress, analysis]);
  const transactionUrl = txHash ? getRegistryExplorerTransactionUrl(txHash) : '';
  const contractUrl = getRegistryExplorerAddressUrl();

  async function handleSave() {
    if (!walletAddress || !analysis) return;

    setError('');
    setMessage('');

    try {
      setStatus('connecting');
      const wallet = await connectWalletAndGetAddress();
      setConnectedWallet(wallet.address);

      setStatus('connecting');
      await ensureOpnChain();

      setStatus('awaiting_signature');
      const { tx } = await prepareRegistryWrite({ walletAddress, analysis });

      setStatus('pending');
      setTxHash(tx.hash);
      setMessage(`Transaction pending: ${tx.hash}`);

      const receipt = await waitForConfirmedTransaction(tx);
      setStatus('confirmed');
      setBlockNumber(receipt.blockNumber);
      setMessage(`Confirmed in block ${receipt.blockNumber}. Tx hash: ${tx.hash}`);
      onSaved(tx.hash);
    } catch (cause) {
      const errorMessage = cause instanceof Error ? cause.message : 'Failed to save analysis on OPN.';
      setError(
        errorMessage.includes('User rejected') || errorMessage.includes('rejected')
          ? 'The wallet request was cancelled.'
          : errorMessage
      );
      setStatus('idle');
      setTxHash('');
      setBlockNumber(null);
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
      <button
        type="button"
        onClick={handleSave}
        disabled={!enabled || status === 'connecting' || status === 'awaiting_signature' || status === 'pending'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === 'awaiting_signature' || status === 'pending' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Save Analysis on OPN
      </button>

      <div className="space-y-2 text-xs leading-5 text-slate-400">
        {!canSaveAnalysis() ? <p>Set NEXT_PUBLIC_ANALYSIS_REGISTRY_ADDRESS to enable on-chain saving.</p> : null}
        {connectedWallet ? (
          <p className="inline-flex items-center gap-2 text-slate-300">
            <Wallet className="h-3.5 w-3.5" />
            Connected wallet: {connectedWallet}
          </p>
        ) : null}
        {status === 'awaiting_signature' ? <p>Waiting for signature in the connected wallet.</p> : null}
        {status === 'pending' ? <p>Transaction pending on OPN Testnet.</p> : null}
        {message ? <p className="text-emerald-300">{message}</p> : null}
        {status === 'confirmed' && txHash ? (
          <div className="space-y-2 pt-1">
            {blockNumber !== null ? <p className="text-emerald-200">Block number: {blockNumber}</p> : null}
            <p className="break-all text-emerald-200">Transaction hash: {txHash}</p>
            <a
              href={transactionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm font-semibold text-emerald-100 transition hover:border-emerald-300/50 hover:bg-emerald-400/15"
            >
              View transaction on OPN Explorer
              <ArrowUpRight className="h-4 w-4" />
            </a>
            {contractUrl ? (
              <a
                href={contractUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
              >
                View WalletAnalysisRegistry contract
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        ) : null}
        {error ? (
          <p className="inline-flex items-start gap-2 text-rose-300">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
