import { Card } from '@/components/ui/card';

export function WalletSkeleton() {
  return (
    <div className="grid gap-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <div className="space-y-3">
              <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
              <div className="h-8 w-32 animate-pulse rounded bg-white/10" />
              <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
            </div>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card title="Assistant Analysis">
          <div className="space-y-4">
            <div className="h-16 animate-pulse rounded-2xl bg-white/10" />
            <div className="grid gap-3 md:grid-cols-3">
              <div className="h-20 animate-pulse rounded-2xl bg-white/10" />
              <div className="h-20 animate-pulse rounded-2xl bg-white/10" />
              <div className="h-20 animate-pulse rounded-2xl bg-white/10" />
            </div>
            <div className="h-24 animate-pulse rounded-2xl bg-white/10" />
            <div className="h-24 animate-pulse rounded-2xl bg-white/10" />
          </div>
        </Card>

        <Card title="Wallet details">
          <div className="space-y-4">
            <div className="h-16 animate-pulse rounded-2xl bg-white/10" />
            <div className="h-16 animate-pulse rounded-2xl bg-white/10" />
            <div className="h-16 animate-pulse rounded-2xl bg-white/10" />
          </div>
        </Card>
      </section>
    </div>
  );
}
