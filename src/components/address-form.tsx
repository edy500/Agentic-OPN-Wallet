'use client';

import { useState } from 'react';

type Props = {
  onSubmit: (address: string) => void;
  loading: boolean;
};

export function AddressForm({ onSubmit, loading }: Props) {
  const [address, setAddress] = useState('');

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl border border-line bg-panel2/90 p-5 shadow-glow"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(address);
      }}
    >
      <label className="text-sm font-medium text-slate-200" htmlFor="wallet">
        Endereço da carteira EVM
      </label>
      <textarea
        id="wallet"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        placeholder="0x..."
        className="min-h-28 rounded-xl border border-white/10 bg-bg px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Consultando...' : 'Consultar carteira'}
      </button>
    </form>
  );
}
