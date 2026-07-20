import type { WalletMetrics } from '@/types/opn';

export type ActionPriority = 'high' | 'medium' | 'low';

export type WalletAlert = {
  title: string;
  description: string;
  tone: 'warning' | 'critical' | 'info' | 'success';
};

export type WalletRecommendation = {
  title: string;
  description: string;
};

export type AssistantAnalysis = {
  summary: string;
  status: string;
  alerts: WalletAlert[];
  recommendations: WalletRecommendation[];
  mainAction: string;
  priority: ActionPriority;
  activityScore: number;
};

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function deriveActivityScore(metrics: WalletMetrics) {
  let score = 0;

  if (metrics.balanceWei > 0n) score += 20;
  if (metrics.balanceWei > 10_000_000_000_000_000n) score += 15;
  if (metrics.transactionCount > 0) score += 25;
  if (metrics.transactionCount >= 5) score += 15;
  if (metrics.transactionCount >= 20) score += 10;
  if (metrics.transactionCount >= 50) score += 10;
  if (metrics.balanceWei > 0n && metrics.transactionCount > 0) score += 5;

  return clampScore(score);
}

function derivePriority(score: number, alerts: WalletAlert[]): ActionPriority {
  if (alerts.some((alert) => alert.tone === 'critical')) return 'high';
  if (score >= 70) return 'low';
  if (score >= 35) return 'medium';
  return 'high';
}

export function buildAssistantAnalysis(metrics: WalletMetrics): AssistantAnalysis {
  const alerts: WalletAlert[] = [];
  const recommendations: WalletRecommendation[] = [];
  const score = deriveActivityScore(metrics);

  const isEmpty = metrics.balanceWei === 0n;
  const hasNoTransactions = metrics.transactionCount === 0;
  const isLowBalance = metrics.balanceWei > 0n && metrics.balanceWei < 100_000_000_000_000n;
  const isActive = metrics.transactionCount >= 5;
  const isVeryActive = metrics.transactionCount >= 25;

  if (isEmpty) {
    alerts.push({
      title: 'No OPN balance',
      description: 'This wallet does not currently hold enough OPN to cover testnet gas.',
      tone: 'critical'
    });
    recommendations.push({
      title: 'Fund the wallet with OPN',
      description: 'Use the OPN testnet faucet before sending transactions or interacting with contracts.'
    });
  } else {
    alerts.push({
      title: 'OPN balance available',
      description: `This wallet currently holds ${metrics.balanceEth} OPN in native balance.`,
      tone: 'success'
    });
  }

  if (hasNoTransactions) {
    alerts.push({
      title: 'No on-chain activity',
      description: 'No transactions are registered for this address yet.',
      tone: 'info'
    });
    recommendations.push({
      title: 'Make the first network interaction',
      description: 'Try a simple transfer or connect to an OPN application for the first time.'
    });
  } else if (metrics.transactionCount < 5) {
    alerts.push({
      title: 'Early-stage activity',
      description: 'The wallet shows initial usage on OPN.',
      tone: 'info'
    });
    recommendations.push({
      title: 'Explore OPN applications',
      description: 'Try a bridge, swap, or another simple workflow to become familiar with the network.'
    });
  } else {
    alerts.push({
      title: isVeryActive ? 'Highly active wallet' : 'Active wallet',
      description: isVeryActive
        ? 'Recent activity is high, so reviewing contracts and history is recommended.'
        : 'This wallet already shows a consistent usage pattern.',
      tone: isVeryActive ? 'warning' : 'success'
    });
    recommendations.push({
      title: isVeryActive ? 'Review contracts and recent history' : 'Monitor recent activity',
      description: isVeryActive
        ? 'Check recently used contracts, balances, and recent transactions in the explorer.'
        : 'Review recent movements to understand the wallet’s usage pattern.'
    });
  }

  if (isLowBalance) {
    alerts.push({
      title: 'Low gas runway',
      description: 'The balance looks low for sustained future interactions.',
      tone: 'warning'
    });
    recommendations.push({
      title: 'Top up the balance',
      description: 'Request more OPN if you want to continue testing the network.'
    });
  }

  if (metrics.balanceWei > 0n && metrics.transactionCount > 0) {
    recommendations.push({
      title: 'Validate in the explorer',
      description: 'Open the wallet in the explorer to confirm balances, transactions, and contract usage.'
    });
  }

  const status =
    isEmpty && hasNoTransactions
      ? 'New wallet'
      : isVeryActive
        ? 'Highly active'
        : isActive
          ? 'Active'
          : metrics.balanceWei > 0n
            ? 'Early stage'
            : 'Low activity';

  const mainAction = isEmpty
    ? 'Fund the wallet with OPN'
    : hasNoTransactions
      ? 'Make the first network interaction'
      : isVeryActive
        ? 'Review contracts and recent history'
        : isActive
          ? 'Explore OPN applications'
          : 'Check the balance before the next interaction';

  const priority = derivePriority(score, alerts);
  const summary =
    isEmpty && hasNoTransactions
      ? 'This wallet is at the starting point and needs test funds before any interaction.'
      : isVeryActive
        ? 'This wallet shows strong usage and deserves a review of recent activity.'
        : isActive
          ? 'This wallet already demonstrates recurring use and can be explored further.'
          : metrics.balanceWei > 0n
            ? 'This wallet has funds and early signs of activity.'
            : 'This wallet still needs traction on OPN Testnet.';

  return {
    summary,
    status,
    alerts,
    recommendations,
    mainAction,
    priority,
    activityScore: score
  };
}
