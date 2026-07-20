export type WalletMetrics = {
  address: string;
  isValid: boolean;
  chainId: number;
  balanceWei: bigint;
  balanceEth: string;
  transactionCount: number;
  activityLevel: 'none' | 'low' | 'medium' | 'high';
  networkName: string;
  explorerAddressUrl: string;
};

export type InsightSeverity = 'info' | 'success' | 'warning' | 'neutral';

export type Insight = {
  title: string;
  description: string;
  severity: InsightSeverity;
};

export type AnalysisResult = {
  summary: string;
  insights: Insight[];
  nextSteps: string[];
};
