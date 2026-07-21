import { BrowserProvider, Contract, JsonRpcProvider, isAddress } from 'ethers';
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
export const ANALYSIS_REGISTRY_RPC_URL = process.env.NEXT_PUBLIC_OPN_RPC_URL ?? 'https://testnet-rpc.iopn.tech';
export const ANALYSIS_REGISTRY_EXPLORER_URL = process.env.NEXT_PUBLIC_OPN_EXPLORER_URL ?? 'https://testnet.iopn.tech';

export const WALLET_ANALYSIS_REGISTRY_ABI = [
  'function recordAnalysis(address wallet,uint8 priority,uint8 activityScore,string status,string summary,string mainAction,string[] alerts,string[] recommendations) external returns (uint256)',
  'function getAnalysisCount(address wallet) external view returns (uint256)',
  'function getAnalysis(address wallet,uint256 index) external view returns ((address wallet,address analyst,uint256 timestamp,uint8 priority,uint8 activityScore,string status,string summary,string mainAction,string[] alerts,string[] recommendations))',
  'function getLatestAnalysis(address wallet) external view returns ((address wallet,address analyst,uint256 timestamp,uint8 priority,uint8 activityScore,string status,string summary,string mainAction,string[] alerts,string[] recommendations))'
] as const;

export type RegistryPriority = 0 | 1 | 2;

export type RegistryAnalysis = {
  wallet: string;
  analyst: string;
  timestamp: bigint;
  priority: number;
  activityScore: number;
  status: string;
  summary: string;
  mainAction: string;
  alerts: string[];
  recommendations: string[];
};

export type ParsedRegistryAnalysis = {
  wallet: string;
  analyst: string;
  timestamp: number;
  priority: RegistryPriority;
  activityScore: number;
  status: string;
  summary: string;
  mainAction: string;
  alerts: string[];
  recommendations: string[];
};

export type RegistryWritePayload = {
  walletAddress: string;
  priority: RegistryPriority;
  activityScore: number;
  status: string;
  summary: string;
  mainAction: string;
  alerts: string[];
  recommendations: string[];
};

export type WriteState = 'idle' | 'awaiting_signature' | 'pending' | 'confirmed';

function stripTrailingSlash(value: string) {
  return value.replace(/\/$/, '');
}

export function canSaveAnalysis() {
  return Boolean(ANALYSIS_REGISTRY_ADDRESS && isAddress(ANALYSIS_REGISTRY_ADDRESS));
}

export function getRegistryExplorerAddressUrl(address = ANALYSIS_REGISTRY_ADDRESS) {
  if (!isAddress(address)) {
    return '';
  }

  return `${stripTrailingSlash(ANALYSIS_REGISTRY_EXPLORER_URL)}/address/${address}`;
}

export function getRegistryExplorerTransactionUrl(txHash: string) {
  if (!txHash) {
    return '';
  }

  return `${stripTrailingSlash(ANALYSIS_REGISTRY_EXPLORER_URL)}/tx/${txHash}`;
}

export function abbreviateRegistryAddress(address = ANALYSIS_REGISTRY_ADDRESS) {
  if (!isAddress(address)) {
    return '';
  }

  return `${address.slice(0, 7)}...${address.slice(-5)}`;
}

export function abbreviateHash(value: string, prefixLength = 6, suffixLength = 4) {
  if (!value) return '';
  if (value.length <= prefixLength + suffixLength + 3) return value;
  return `${value.slice(0, prefixLength)}...${value.slice(-suffixLength)}`;
}

export function getTransactionEvidence(txHash: string) {
  if (!txHash) return null;

  return {
    label: 'Transaction',
    hash: abbreviateHash(txHash),
    url: getRegistryExplorerTransactionUrl(txHash)
  };
}

export function hasVerifiedAnalysisRecord(value: unknown) {
  return isVerifiedRegistryAnalysis(value);
}

export function getRegistryReadContract() {
  if (!canSaveAnalysis()) {
    throw new Error('Analysis registry contract address is not configured.');
  }

  const provider = new JsonRpcProvider(ANALYSIS_REGISTRY_RPC_URL, {
    chainId: ANALYSIS_REGISTRY_CHAIN_ID,
    name: 'OPN Testnet'
  });

  return new Contract(ANALYSIS_REGISTRY_ADDRESS, WALLET_ANALYSIS_REGISTRY_ABI, provider);
}

export function isVerifiedRegistryAnalysis(value: unknown): value is ParsedRegistryAnalysis {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as ParsedRegistryAnalysis;

  return (
    typeof candidate.wallet === 'string' &&
    typeof candidate.analyst === 'string' &&
    typeof candidate.timestamp === 'number' &&
    typeof candidate.priority === 'number' &&
    typeof candidate.activityScore === 'number' &&
    typeof candidate.status === 'string' &&
    typeof candidate.summary === 'string' &&
    typeof candidate.mainAction === 'string' &&
    Array.isArray(candidate.alerts) &&
    Array.isArray(candidate.recommendations)
  );
}

function priorityToRegistryValue(priority: AssistantAnalysis['priority']): RegistryPriority {
  if (priority === 'high') return 0;
  if (priority === 'medium') return 1;
  return 2;
}

export function buildRegistryWritePayload(walletAddress: string, analysis: AssistantAnalysis): RegistryWritePayload {
  return {
    walletAddress,
    priority: priorityToRegistryValue(analysis.priority),
    activityScore: analysis.activityScore,
    status: analysis.status,
    summary: analysis.summary,
    mainAction: analysis.mainAction,
    alerts: analysis.alerts.map((item) => `${item.title}: ${item.description}`),
    recommendations: analysis.recommendations.map((item) => `${item.title}: ${item.description}`)
  };
}

export function parseRegistryAnalysis(raw: RegistryAnalysis): ParsedRegistryAnalysis {
  return {
    wallet: raw.wallet,
    analyst: raw.analyst,
    timestamp: Number(raw.timestamp),
    priority: Number(raw.priority) as RegistryPriority,
    activityScore: Number(raw.activityScore),
    status: raw.status,
    summary: raw.summary,
    mainAction: raw.mainAction,
    alerts: [...raw.alerts],
    recommendations: [...raw.recommendations]
  };
}

export async function fetchLatestSavedAnalysis(walletAddress: string) {
  if (!canSaveAnalysis()) return null;

  const contract = getRegistryReadContract();
  const count = Number(await contract.getAnalysisCount(walletAddress));
  if (count <= 0) return null;

  const raw = (await contract.getLatestAnalysis(walletAddress)) as RegistryAnalysis;
  return parseRegistryAnalysis(raw);
}

export async function prepareRegistryWrite(params: { walletAddress: string; analysis: AssistantAnalysis }) {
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
  const payload = buildRegistryWritePayload(params.walletAddress, params.analysis);
  const tx = await contract.recordAnalysis(
    payload.walletAddress,
    payload.priority,
    payload.activityScore,
    payload.status,
    payload.summary,
    payload.mainAction,
    payload.alerts,
    payload.recommendations
  );

  return { tx, payload };
}

export async function connectWalletAndGetAddress() {
  if (!window.ethereum) {
    throw new Error('No wallet provider found. Install or connect a wallet to continue.');
  }

  const provider = new BrowserProvider(window.ethereum);
  const accounts = (await window.ethereum.request({ method: 'eth_requestAccounts' })) as string[];
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  return { address: address || accounts[0] };
}

export async function ensureOpnChain() {
  if (!window.ethereum) {
    throw new Error('No wallet provider found. Install or connect a wallet to continue.');
  }

  const current = new BrowserProvider(window.ethereum);
  const network = await current.getNetwork();
  const currentChainId = Number(network.chainId);

  if (currentChainId === ANALYSIS_REGISTRY_CHAIN_ID) {
    return { chainId: currentChainId, switched: false };
  }

  const params = {
    chainId: `0x${ANALYSIS_REGISTRY_CHAIN_ID.toString(16)}`,
    chainName: 'OPN Testnet',
    nativeCurrency: { name: 'OPN', symbol: 'OPN', decimals: 18 },
    rpcUrls: [ANALYSIS_REGISTRY_RPC_URL],
    blockExplorerUrls: [ANALYSIS_REGISTRY_EXPLORER_URL]
  };

  try {
    await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: params.chainId }] });
    return { chainId: ANALYSIS_REGISTRY_CHAIN_ID, switched: true };
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error ? Number((error as { code?: unknown }).code) : 0;
    if (code !== 4902) throw error;
    await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [params] });
    return { chainId: ANALYSIS_REGISTRY_CHAIN_ID, switched: true };
  }
}

export async function waitForConfirmedTransaction(tx: { hash: string; wait: () => Promise<{ blockNumber: number; gasUsed: bigint }> }) {
  const receipt = await tx.wait();
  return receipt;
}
