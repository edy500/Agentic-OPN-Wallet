# Agentic OPN Wallet Assistant

An OPN Chain Testnet assistant that reads an EVM wallet address, fetches on-chain data, and returns deterministic observations, alerts, and recommendations.

## Features

- EVM address validation
- OPN Testnet RPC reads
- Native balance, transaction count, and wallet classification
- Deterministic assistant analysis
- Suggested next best action
- Responsive, dark, hackathon-ready UI

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- ethers.js v6
- lucide-react
- vitest

## Setup

1. Install dependencies.
2. Create `.env.local` from `.env.example`.
3. Run the app.

```bash
npm install
npm run dev
```

## Environment Variables

- `NEXT_PUBLIC_OPN_RPC_URL`
- `NEXT_PUBLIC_OPN_CHAIN_ID`
- `NEXT_PUBLIC_OPN_EXPLORER_URL`
- `NEXT_PUBLIC_ANALYSIS_REGISTRY_ADDRESS`
- `NEXT_PUBLIC_ANALYSIS_REGISTRY_CHAIN_ID`
- `DEPLOYER_PRIVATE_KEY`

## Quality Checks

```bash
npm run lint
npm test
npm run build
```

## Notes

- The assistant uses deterministic rules only.
- No secret keys or paid APIs are required.
- The `Save Analysis on OPN` button becomes active after the registry contract address is configured.

## OPN Testnet Deploy

- Network: OPN Testnet
- Chain ID: 984
- Contract: `WalletAnalysisRegistry`
- Contract address: `0xeAf84ad36B86491D5B46c787707eA737C003C327`
- Deploy transaction: `0x6f7810fcbb8b8ce040db776606dc5016a3dd9238d65ac10c14c26ec414fb2248`
- Deployer: `0x1b12948DEb4405324546F4c6eE90f2aF178505bd`

### Usage

1. Keep the public contract address in `.env.local` as `NEXT_PUBLIC_ANALYSIS_REGISTRY_ADDRESS`.
2. Open the app and analyze an OPN wallet address.
3. Use `Save Analysis on OPN` to write the deterministic analysis on-chain.

## Demo

- Demo URL: https://agentic-opn-wallet-assistant.vercel.app
- Contract address: https://testnet.iopn.tech/address/0xeAf84ad36B86491D5B46c787707eA737C003C327
- Explorer: https://testnet.iopn.tech
