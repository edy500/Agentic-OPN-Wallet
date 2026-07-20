import { JsonRpcProvider, formatEther, isAddress } from 'ethers';
import type { WalletMetrics } from '@/types/opn';

export const OPN_RPC_URL = process.env.NEXT_PUBLIC_OPN_RPC_URL ?? 'https://testnet-rpc.iopn.tech';
export const OPN_CHAIN_ID = Number(process.env.NEXT_PUBLIC_OPN_CHAIN_ID ?? 984);
export const OPN_EXPLORER_URL = process.env.NEXT_PUBLIC_OPN_EXPLORER_URL ?? 'https://testnet.iopn.tech';

const rpcProvider = new JsonRpcProvider(OPN_RPC_URL, {
  chainId: OPN_CHAIN_ID,
  name: 'OPN Testnet'
});

export function normalizeAddress(value: string) {
  return value.trim();
}

export function validateAddress(value: string) {
  return isAddress(value);
}

export async function fetchWalletMetrics(address: string): Promise<WalletMetrics> {
  const normalized = normalizeAddress(address);
  const balanceWei = await rpcProvider.getBalance(normalized);
  const transactionCount = await rpcProvider.getTransactionCount(normalized);
  const balanceEth = Number.parseFloat(formatEther(balanceWei)).toFixed(6);
  const activityLevel =
    transactionCount === 0 ? 'none' : transactionCount < 5 ? 'low' : transactionCount < 20 ? 'medium' : 'high';

  return {
    address: normalized,
    isValid: validateAddress(normalized),
    chainId: OPN_CHAIN_ID,
    balanceWei,
    balanceEth,
    transactionCount,
    activityLevel,
    networkName: 'OPN Testnet',
    explorerAddressUrl: `${OPN_EXPLORER_URL.replace(/\/$/, '')}/address/${normalized}`
  };
}
