import { describe, expect, it } from 'vitest';
import { buildRegistryWritePayload, parseRegistryAnalysis } from '@/lib/registry';
import type { AssistantAnalysis } from '@/lib/assistant-analysis';

const analysis: AssistantAnalysis = {
  summary: 'Wallet has active usage.',
  status: 'Carteira ativa',
  alerts: [
    { title: 'Saldo disponível', description: 'There is native balance.', tone: 'success' }
  ],
  recommendations: [{ title: 'Validar no explorer', description: 'Check the chain history.' }],
  mainAction: 'Explorar aplicações da OPN',
  priority: 'medium',
  activityScore: 72
};

describe('registry helpers', () => {
  it('builds the exact write payload expected by the contract', () => {
    const payload = buildRegistryWritePayload('0x0000000000000000000000000000000000000001', analysis);

    expect(payload.walletAddress).toBe('0x0000000000000000000000000000000000000001');
    expect(payload.priority).toBe(1);
    expect(payload.activityScore).toBe(72);
    expect(payload.status).toBe('Carteira ativa');
    expect(payload.alerts).toEqual(['Saldo disponível: There is native balance.']);
    expect(payload.recommendations).toEqual(['Validar no explorer: Check the chain history.']);
  });

  it('parses the returned tuple from the contract', () => {
    const parsed = parseRegistryAnalysis({
      wallet: '0x0000000000000000000000000000000000000001',
      analyst: '0x0000000000000000000000000000000000000002',
      timestamp: 123n,
      priority: 0,
      activityScore: 88,
      status: 'Carteira muito ativa',
      summary: 'Summary',
      mainAction: 'Review history',
      alerts: ['A'],
      recommendations: ['B']
    });

    expect(parsed.wallet).toBe('0x0000000000000000000000000000000000000001');
    expect(parsed.timestamp).toBe(123);
    expect(parsed.priority).toBe(0);
    expect(parsed.activityScore).toBe(88);
    expect(parsed.alerts).toEqual(['A']);
    expect(parsed.recommendations).toEqual(['B']);
  });
});
