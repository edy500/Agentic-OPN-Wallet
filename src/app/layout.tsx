import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OPN Wallet Agent',
  description: 'MVP de análise de carteira na OPN Chain Testnet.'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
