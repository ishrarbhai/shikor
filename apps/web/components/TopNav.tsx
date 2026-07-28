import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const TopNav = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <nav className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-medium tracking-tight text-fg">
            Shikor
          </span>
          <span className="hidden text-xs uppercase tracking-widest text-subtle md:inline">
            ·  local
          </span>
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/discover" className="nav-link">
            Discover
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link href="/bookings" className="nav-link">
                My trips
              </Link>
              <Link href="/messages" className="nav-link">
                Messages
              </Link>
              <form action="/api/auth/signout" method="post">
                <button className="btn-ghost btn-sm" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="btn-primary btn-sm">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};
