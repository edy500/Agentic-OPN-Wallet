'use client';

import { useState } from 'react';
import { ArrowRight, ScanFace } from 'lucide-react';

type Props = {
  onSubmit: (address: string) => void;
  loading: boolean;
};

export function AddressForm({ onSubmit, loading }: Props) {
  const [address, setAddress] = useState('');

  return (
    <form
      className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-2xl shadow-sky-950/20 backdrop-blur md:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(address);
      }}
    >
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-cyan-200">
          <ScanFace className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Analyze a wallet</h2>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            Paste an EVM address and the assistant will read the OPN Chain Testnet state for you.
          </p>
        </div>
      </div>

      <label className="mb-2 block text-sm font-medium text-slate-200" htmlFor="wallet">
        Wallet address
      </label>
      <textarea
        id="wallet"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        placeholder="0x..."
        className="min-h-32 w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
      />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-slate-500">
          The assistant validates the address before querying the network.
        </p>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Analyzing...' : 'Run analysis'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
