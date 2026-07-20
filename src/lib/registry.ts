import { BrowserProvider, Contract, isAddress } from 'ethers';
import type { AssistantAnalysis } from '@/lib/assistant-analysis';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

export const ANALYSIS_REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_ANALYSIS_REGISTRY_ADDRESS ?? '';
export const ANALYSIS_REGISTRY_CHAIN_ID = Number(process.env.NEXT_PUBLIC_ANALYSIS_REGISTRY_CHAIN_ID ?? 984);

export const WALLET_ANALYSIS_REGISTRY_ABI = [
  'function recordAnalysis(address wallet,uint8 priority,uint8 activityScore,string status,string summary,string mainAction,string[] alerts,string[] recommendations) external returns (uint256)',
  'function getAnalysisCount(address wallet) external view returns (uint256)',
  'function getLatestAnalysis(address wallet) external view returns ((address wallet,address analyst,uint256 timestamp,uint8 priority,uint8 activityScore,string status,string summary,string mainAction,string[] alerts,string[] recommendations))'
] as const;

export function canSaveAnalysis() {
  return Boolean(ANALYSIS_REGISTRY_ADDRESS && isAddress(ANALYSIS_REGISTRY_ADDRESS));
}

function priorityToRegistryValue(priority: AssistantAnalysis['priority']) {
  if (priority === 'high') return 0;
  if (priority === 'medium') return 1;
  return 2;
}

export async function saveAnalysisOnOpn(params: {
  walletAddress: string;
  analysis: AssistantAnalysis;
}) {
  if (!window.ethereum) {
    throw new Error('No wallet provider found. Connect a wallet to save the analysis.');
  }

  if (!canSaveAnalysis()) {
    throw new Error('Analysis registry contract address is not configured.');
  }

  const provider = new BrowserProvider(window.ethereum);
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== ANALYSIS_REGISTRY_CHAIN_ID) {
    throw new Error(`Please switch your wallet to OPN Chain Testnet (chain ID ${ANALYSIS_REGISTRY_CHAIN_ID}).`);
  }

  const signer = await provider.getSigner();
  const contract = new Contract(ANALYSIS_REGISTRY_ADDRESS, WALLET_ANALYSIS_REGISTRY_ABI, signer);

  const alerts = params.analysis.alerts.map((item) => `${item.title}: ${item.description}`);
  const recommendations = params.analysis.recommendations.map((item) => `${item.title}: ${item.description}`);

  const tx = await contract.recordAnalysis(
    params.walletAddress,
    priorityToRegistryValue(params.analysis.priority),
    params.analysis.activityScore,
    params.analysis.status,
    params.analysis.summary,
    params.analysis.mainAction,
    alerts,
    recommendations
  );

  return tx as { hash: string; wait: () => Promise<unknown> };
}
