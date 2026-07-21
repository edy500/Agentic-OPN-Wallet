import { describe, expect, it } from 'vitest';
import {
  abbreviateRegistryAddress,
  buildRegistryWritePayload,
  getRegistryExplorerAddressUrl,
  getRegistryExplorerTransactionUrl,
  getTransactionEvidence,
  hasVerifiedAnalysisRecord,
  isVerifiedRegistryAnalysis,
  parseRegistryAnalysis
} from './registry';
import type { AssistantAnalysis } from './assistant-analysis';

const analysis: AssistantAnalysis = {
  summary: 'This wallet shows active usage.',
  status: 'Active',
  alerts: [{ title: 'OPN balance available', description: 'The wallet has native balance.', tone: 'success' }],
  recommendations: [{ title: 'Validate in the explorer', description: 'Check the chain history.' }],
  mainAction: 'Explore OPN applications',
  priority: 'medium',
  activityScore: 72
};

describe('registry helpers', () => {
  it('builds the exact write payload expected by the contract', () => {
    const payload = buildRegistryWritePayload('0x0000000000000000000000000000000000000001', analysis);

    expect(payload.walletAddress).toBe('0x0000000000000000000000000000000000000001');
    expect(payload.priority).toBe(1);
    expect(payload.activityScore).toBe(72);
    expect(payload.status).toBe('Active');
    expect(payload.alerts).toEqual(['OPN balance available: The wallet has native balance.']);
    expect(payload.recommendations).toEqual(['Validate in the explorer: Check the chain history.']);
  });

  it('parses the returned tuple from the contract', () => {
    const parsed = parseRegistryAnalysis({
      wallet: '0x0000000000000000000000000000000000000001',
      analyst: '0x0000000000000000000000000000000000000002',
      timestamp: 123n,
      priority: 0,
      activityScore: 88,
      status: 'Highly active',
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

  it('builds explorer urls from the configured OPN explorer base', () => {
    expect(getRegistryExplorerTransactionUrl('0xabc123')).toBe('https://testnet.iopn.tech/tx/0xabc123');
    expect(getRegistryExplorerAddressUrl('0xeAf84ad36B86491D5B46c787707eA737C003C327')).toBe(
      'https://testnet.iopn.tech/address/0xeAf84ad36B86491D5B46c787707eA737C003C327'
    );
  });

  it('abbreviates registry addresses for display', () => {
    expect(abbreviateRegistryAddress('0xeAf84ad36B86491D5B46c787707eA737C003C327')).toBe('0xeAf84...3C327');
  });

  it('hides transaction evidence when there is no confirmed hash and formats it when present', () => {
    expect(getTransactionEvidence('')).toBeNull();
    expect(getTransactionEvidence('0x130e9b8d9a7b0d1a5b6c7d8e9f001122334420d4')).toEqual({
      label: 'Transaction',
      hash: '0x130e...20d4',
      url: 'https://testnet.iopn.tech/tx/0x130e9b8d9a7b0d1a5b6c7d8e9f001122334420d4'
    });
  });

  it('only marks a saved analysis as verified when contract-shaped data exists', () => {
    const parsed = parseRegistryAnalysis({
      wallet: '0x0000000000000000000000000000000000000001',
      analyst: '0x0000000000000000000000000000000000000002',
      timestamp: 123n,
      priority: 0,
      activityScore: 88,
      status: 'Highly active',
      summary: 'Summary',
      mainAction: 'Review history',
      alerts: ['A'],
      recommendations: ['B']
    });

    expect(hasVerifiedAnalysisRecord(parsed)).toBe(true);
    expect(hasVerifiedAnalysisRecord(null)).toBe(false);
  });

  it('detects verified parsed analyses only when the contract data shape is present', () => {
    const parsed = parseRegistryAnalysis({
      wallet: '0x0000000000000000000000000000000000000001',
      analyst: '0x0000000000000000000000000000000000000002',
      timestamp: 123n,
      priority: 0,
      activityScore: 88,
      status: 'Highly active',
      summary: 'Summary',
      mainAction: 'Review history',
      alerts: ['A'],
      recommendations: ['B']
    });

    expect(isVerifiedRegistryAnalysis(parsed)).toBe(true);
    expect(isVerifiedRegistryAnalysis(null)).toBe(false);
    expect(isVerifiedRegistryAnalysis({})).toBe(false);
  });
});
