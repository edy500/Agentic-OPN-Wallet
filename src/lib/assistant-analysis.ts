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
      title: 'Saldo zerado',
      description: 'A carteira ainda não tem OPN suficiente para pagar gas na testnet.',
      tone: 'critical'
    });
    recommendations.push({
      title: 'Obter OPN para gas',
      description: 'Use a faucet da testnet antes de tentar enviar ou interagir com contratos.'
    });
  } else {
    alerts.push({
      title: 'Saldo disponível',
      description: `A carteira mostra ${metrics.balanceEth} OPN no saldo nativo.`,
      tone: 'success'
    });
  }

  if (hasNoTransactions) {
    alerts.push({
      title: 'Sem transações',
      description: 'Não há atividade on-chain registrada para este endereço.',
      tone: 'info'
    });
    recommendations.push({
      title: 'Primeira interação na rede',
      description: 'Faça a primeira conexão com uma aplicação ou transferência de teste.'
    });
  } else if (metrics.transactionCount < 5) {
    alerts.push({
      title: 'Pouca atividade',
      description: 'O histórico indica uso inicial da carteira na OPN.',
      tone: 'info'
    });
    recommendations.push({
      title: 'Explorar aplicações da OPN',
      description: 'Teste uma ponte, swap ou qualquer fluxo simples para ganhar familiaridade.'
    });
  } else {
    alerts.push({
      title: isVeryActive ? 'Carteira muito ativa' : 'Carteira ativa',
      description: isVeryActive
        ? 'Há bastante atividade recente e vale revisar contratos e histórico.'
        : 'A carteira já tem um histórico consistente de uso.',
      tone: isVeryActive ? 'warning' : 'success'
    });
    recommendations.push({
      title: isVeryActive ? 'Revisar contratos e histórico recente' : 'Acompanhar o histórico',
      description: isVeryActive
        ? 'Verifique contratos usados, saldos e transações recentes no explorer.'
        : 'Revise os movimentos recentes para entender o padrão de uso.'
    });
  }

  if (isLowBalance) {
    alerts.push({
      title: 'Gas possivelmente limitado',
      description: 'O saldo parece baixo para sustentar interações adicionais por muito tempo.',
      tone: 'warning'
    });
    recommendations.push({
      title: 'Reabastecer saldo',
      description: 'Considere solicitar mais OPN para continuar testando a rede.'
    });
  }

  if (metrics.balanceWei > 0n && metrics.transactionCount > 0) {
    recommendations.push({
      title: 'Validar no explorer',
      description: 'Abra a carteira no explorer para confirmar saldo, transações e contratos usados.'
    });
  }

  const status =
    isEmpty && hasNoTransactions
      ? 'Carteira inédita'
      : isVeryActive
        ? 'Carteira muito ativa'
        : isActive
          ? 'Carteira ativa'
          : metrics.balanceWei > 0n
            ? 'Carteira em fase inicial'
            : 'Carteira com pouca atividade';

  const mainAction = isEmpty
    ? 'Obter OPN para gas'
    : hasNoTransactions
      ? 'Realizar a primeira interação na rede'
      : isVeryActive
        ? 'Revisar contratos e histórico recente'
        : isActive
          ? 'Explorar aplicações da OPN'
          : 'Verificar saldo e preparar a próxima interação';

  const priority = derivePriority(score, alerts);
  const summary =
    isEmpty && hasNoTransactions
      ? 'A carteira ainda está no começo e precisa de fundos de teste antes de qualquer interação.'
      : isVeryActive
        ? 'A carteira mostra um padrão forte de uso e merece revisão do histórico recente.'
        : isActive
          ? 'A carteira já demonstra uso recorrente e pode ser aprofundada com novas interações.'
          : metrics.balanceWei > 0n
            ? 'A carteira tem fundos e sinais iniciais de uso.'
            : 'A carteira ainda precisa ganhar tração na OPN Testnet.';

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
