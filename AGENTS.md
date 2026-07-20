# Project Rules

- Use Next.js App Router with TypeScript.
- Keep the UI simple, responsive, and readable on mobile and desktop.
- Use ethers.js v6 for chain access.
- Do not introduce API keys or external analysis services in the MVP.
- Keep wallet analysis deterministic and explainable from on-chain data only.
- Validate EVM addresses before querying the chain.
- Handle loading, empty state, and error state explicitly.
- Prefer reusable components over page-local markup duplication.
- Keep environment variables in `.env.local`; mirror required variables in `.env.example`.
- Do not deploy contracts in this phase.
