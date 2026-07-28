import Link from "next/link";

const features = [
  {
    title: "Real hosts",
    body: "Stay with farmers, craftspeople, and tradespeople who actually do the work.",
  },
  {
    title: "Hands-on, not hands-off",
    body: "Multi-day farm stays, auto workshops, ceramics, sourdough — leave with a skill.",
  },
  {
    title: "Wallet-backed",
    body: "Book with an in-app balance. Hosts get paid, refunds are instant.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-24">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-surface-raised px-6 py-20 shadow-sm md:px-12 md:py-28">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(60% 50% at 20% 0%, hsl(152 58% 30% / 0.08), transparent 70%), radial-gradient(40% 40% at 100% 100%, hsl(35 30% 90% / 0.4), transparent 70%)",
          }}
        />
        <div className="mx-auto max-w-3xl text-center animate-fade-up">
          <span className="badge-accent mb-6">✦  Local experiences, reimagined</span>
          <h1 className="font-display text-display-md text-balance text-fg md:text-display-xl">
            Stay with hosts.
            <br />
            <span className="text-accent">Learn by doing.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted text-pretty">
            Shikor connects curious travelers with hosts offering hands-on experiences —
            from organic farming stays to vintage auto workshops.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/discover" className="btn-primary btn-lg">
              Browse experiences
            </Link>
            <Link href="/login" className="btn-secondary btn-lg">
              Host your experience
            </Link>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="grid gap-6 md:grid-cols-3">
        {features.map((f, i) => (
          <div
            key={f.title}
            className="card-padded animate-fade-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-accent-subtle text-accent">
              <span className="font-display text-lg">0{i + 1}</span>
            </div>
            <h3 className="font-display text-display-sm text-fg">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
