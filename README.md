# OPN Wallet Agent

MVP em Next.js para consultar endereços EVM na OPN Chain Testnet e gerar uma análise determinística baseada em saldo e atividade.

## Funcionalidades

- Validação de endereço EVM
- Consulta ao RPC da OPN Testnet
- Exibição de saldo nativo
- Exibição de quantidade de transações
- Análise automática baseada em regras
- Sugestões de próximos passos
- Interface responsiva e simples

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- ethers.js v6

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
npm run build
```

## Observações

- A análise da primeira versão não depende de API externa.
- Não há integração com contratos nem deploy nesta etapa.
