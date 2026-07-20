import { JsonRpcProvider, formatEther, isAddress } from 'ethers';
import type { AnalysisResult, Insight, WalletMetrics } from '@/types/opn';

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

export function buildAnalysis(metrics: WalletMetrics): AnalysisResult {
  const insights: Insight[] = [];
  const nextSteps: string[] = [];

  if (metrics.balanceWei === 0n) {
    insights.push({
      title: 'Saldo zerado',
      description: 'A carteira ainda não recebeu fundos na OPN Testnet.',
      severity: 'warning'
    });
    nextSteps.push('Use a faucet da testnet para receber fundos de teste.');
  } else {
    insights.push({
      title: 'Saldo disponível',
      description: `A carteira tem ${metrics.balanceEth} OPN em saldo nativo.`,
      severity: 'success'
    });
  }

  if (metrics.transactionCount === 0) {
    insights.push({
      title: 'Sem atividade',
      description: 'Não encontramos transações registradas para este endereço.',
      severity: 'neutral'
    });
    nextSteps.push('Confira o endereço no explorer para confirmar o histórico.');
  } else if (metrics.transactionCount < 5) {
    insights.push({
      title: 'Fase inicial',
      description: 'A carteira já foi usada, mas ainda apresenta pouca atividade.',
      severity: 'info'
    });
    nextSteps.push('Faça uma ou duas interações simples para continuar testando a rede.');
  } else {
    insights.push({
      title: 'Carteira ativa',
      description: 'A carteira mostra um histórico recorrente de uso.',
      severity: 'success'
    });
    nextSteps.push('Revise as últimas transações no explorer para acompanhar os movimentos.');
  }

  if (metrics.balanceWei > 0n && metrics.transactionCount > 0) {
    nextSteps.push('Use o explorer para validar se os fundos e as transações batem com o esperado.');
  }

  return {
    summary:
      metrics.balanceWei === 0n && metrics.transactionCount === 0
        ? 'A carteira ainda está em estágio inicial na OPN Testnet.'
        : metrics.transactionCount >= 5
          ? 'A carteira já mostra uso consistente na rede.'
          : 'A carteira tem sinais iniciais de uso na rede.',
    insights,
    nextSteps
  };
}
