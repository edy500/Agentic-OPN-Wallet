# Project Rules

- Use Next.js App Router with TypeScript.
- Keep the product branded as Agentic OPN Wallet Assistant.
- Keep the UI dark, modern, responsive, and hackathon-ready.
- Use ethers.js v6 for on-chain reads.
- Use Hardhat for smart contract compilation, testing, and deployment scripts.
- Do not introduce API keys, paid APIs, or external AI services.
- Keep wallet analysis deterministic and explainable from on-chain data only.
- Validate EVM addresses before querying the chain.
- Handle loading, empty state, skeleton state, and error state explicitly.
- Prefer reusable components over page-local markup duplication.
- Keep environment variables in `.env.local`; mirror required variables in `.env.example`.
- Do not deploy contracts in this phase.

## Security

- Never read, print, commit, push, log, or expose any secrets.
- Never include `.env`, private keys, seed phrases, API keys, tokens, or passwords in version control or logs.
- If a deployment requires secrets, read them only from local environment variables.
- Abort immediately if any secret is about to be committed.
