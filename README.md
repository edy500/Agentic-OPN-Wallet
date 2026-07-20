# Agentic OPN Wallet Assistant

An OPN Chain Testnet assistant that reads an EVM wallet address, fetches on-chain data and returns deterministic observations, alerts and recommendations.

## Funcionalidades

- EVM address validation
- OPN Testnet RPC reads
- Native balance, transaction count and wallet status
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

## Configuração

1. Instale as dependências.
2. Crie `.env.local` com base em `.env.example`.
3. Rode a aplicação.

```bash
npm install
npm run dev
```

## Variáveis de ambiente

- `NEXT_PUBLIC_OPN_RPC_URL`
- `NEXT_PUBLIC_OPN_CHAIN_ID`
- `NEXT_PUBLIC_OPN_EXPLORER_URL`

## Build

```bash
npm run lint
npm test
npm run build
```

## Observações

- The assistant uses deterministic rules only.
- No secret keys or paid APIs are required.
- There is no contract deployment in this stage.
