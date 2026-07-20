import { describe, expect, it } from 'vitest';
import { buildAssistantAnalysis } from './assistant-analysis';
import type { WalletMetrics } from '@/types/opn';

function createMetrics(overrides: Partial<WalletMetrics>): WalletMetrics {
  return {
    address: '0x0000000000000000000000000000000000000001',
    isValid: true,
    chainId: 984,
    balanceWei: 0n,
    balanceEth: '0.000000',
    transactionCount: 0,
    activityLevel: 'none',
    networkName: 'OPN Testnet',
    explorerAddressUrl: 'https://testnet.iopn.tech/address/0x0000000000000000000000000000000000000001',
    ...overrides
  };
}

describe('buildAssistantAnalysis', () => {
  it('flags a wallet with zero balance and no transactions', () => {
    const analysis = buildAssistantAnalysis(createMetrics({ balanceWei: 0n, transactionCount: 0 }));

    expect(analysis.status).toBe('Carteira inédita');
    expect(analysis.priority).toBe('high');
    expect(analysis.activityScore).toBe(0);
    expect(analysis.mainAction).toBe('Obter OPN para gas');
    expect(analysis.alerts.some((alert) => alert.title === 'Saldo zerado')).toBe(true);
  });

  it('suggests the first interaction when the wallet has funds but no transactions', () => {
    const analysis = buildAssistantAnalysis(
      createMetrics({ balanceWei: 1_000_000_000_000_000n, balanceEth: '0.001000', transactionCount: 0, activityLevel: 'none' })
    );

    expect(analysis.status).toBe('Carteira em fase inicial');
    expect(analysis.mainAction).toBe('Realizar a primeira interação na rede');
    expect(analysis.activityScore).toBe(20);
    expect(analysis.recommendations.some((item) => item.title === 'Primeira interação na rede')).toBe(true);
  });

  it('classifies a highly active wallet and recommends reviewing history', () => {
    const analysis = buildAssistantAnalysis(
      createMetrics({ balanceWei: 3_000_000_000_000_000_000n, balanceEth: '3.000000', transactionCount: 64, activityLevel: 'high' })
    );

    expect(analysis.status).toBe('Carteira muito ativa');
    expect(analysis.priority).toBe('low');
    expect(analysis.mainAction).toBe('Revisar contratos e histórico recente');
    expect(analysis.activityScore).toBe(100);
    expect(analysis.alerts.some((alert) => alert.title === 'Carteira muito ativa')).toBe(true);
  });
});
