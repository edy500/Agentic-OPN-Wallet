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

    expect(analysis.status).toBe('New wallet');
    expect(analysis.priority).toBe('high');
    expect(analysis.activityScore).toBe(0);
    expect(analysis.mainAction).toBe('Fund the wallet with OPN');
    expect(analysis.alerts.some((alert) => alert.title === 'No OPN balance')).toBe(true);
  });

  it('suggests the first interaction when the wallet has funds but no transactions', () => {
    const analysis = buildAssistantAnalysis(
      createMetrics({ balanceWei: 1_000_000_000_000_000n, balanceEth: '0.001000', transactionCount: 0, activityLevel: 'none' })
    );

    expect(analysis.status).toBe('Early stage');
    expect(analysis.mainAction).toBe('Make the first network interaction');
    expect(analysis.activityScore).toBe(20);
    expect(analysis.recommendations.some((item) => item.title === 'Make the first network interaction')).toBe(true);
  });

  it('classifies a highly active wallet and recommends reviewing history', () => {
    const analysis = buildAssistantAnalysis(
      createMetrics({ balanceWei: 3_000_000_000_000_000_000n, balanceEth: '3.000000', transactionCount: 64, activityLevel: 'high' })
    );

    expect(analysis.status).toBe('Highly active');
    expect(analysis.priority).toBe('low');
    expect(analysis.mainAction).toBe('Review contracts and recent history');
    expect(analysis.activityScore).toBe(100);
    expect(analysis.alerts.some((alert) => alert.title === 'Highly active wallet')).toBe(true);
  });
});
