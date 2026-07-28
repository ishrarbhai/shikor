import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto max-w-md py-16">
      <div className="card-padded space-y-6">
        <div>
          <span className="badge-accent mb-4">Welcome</span>
          <h1 className="font-display text-display-sm text-fg">Sign in to Shikor</h1>
          <p className="mt-2 text-sm text-muted">
            Use Google to continue. We never see your password.
          </p>
        </div>
        <LoginForm next={next ?? "/dashboard"} />
        <p className="text-center text-xs text-subtle">
          By continuing you agree to Shikor&apos;s terms of service.
        </p>
      </div>
    </div>
  );
}
