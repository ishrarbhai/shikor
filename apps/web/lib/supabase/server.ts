import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient as baseCreate } from "@supabase/supabase-js";
import { cookies } from "next/headers";

// The `Database` type is hand-authored and doesn't fully match the
// `GenericSchema` constraints of @supabase/postgrest-js (which requires
// `Relationships: []` and `Returns: unknown` on every entry, plus
// `Record<string, unknown>` shape on every Row/Insert/Update). Passing it
// as the generic makes every `.from(...)` row resolve to `never`.
// Until the stub is regenerated from a live DB, we leave the client untyped
// and cast query results at the call sites instead.
type AnyDB = any;

export const createClient = async () => {
  const cookieStore = await cookies();
  return createServerClient<AnyDB>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet: { name: string; value: string; options?: CookieOptions }[]) => {
          try {
            toSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Read-only context (e.g. RSC). Safe to ignore.
          }
        },
      },
    },
  );
};

export const createServiceClient = () =>
  baseCreate<AnyDB>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
