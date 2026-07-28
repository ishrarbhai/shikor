import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, formatDate } from "@/lib/utils";
import { requestPayout } from "@/lib/actions/payout";

export default async function WalletPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: host } = await supabase
    .from("host_profiles")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (!host) redirect("/onboarding");

  const { data: ledger } = await supabase
    .from("wallet_ledger")
    .select("id, amount_cents, entry_type, payout_status, memo, created_at, booking_id")
    .eq("host_id", host.id)
    .order("created_at", { ascending: false });

  const balance =
    ledger
      ?.filter((l) => l.payout_status === "pending")
      .reduce((s, l) => s + l.amount_cents, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Wallet</h1>
        <form action={async () => {
          "use server";
          await requestPayout(host.id);
        }}>
          <button
            type="submit"
            className="rounded bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
            disabled={balance <= 0}
          >
            Request payout
          </button>
        </form>
      </div>

      <div className="rounded border border-border p-4">
        <p className="text-xs text-muted">Available balance</p>
        <p className="text-2xl font-bold">{formatPrice(balance)}</p>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase text-muted">
            <th className="py-2">Date</th>
            <th>Memo</th>
            <th>Type</th>
            <th className="text-right">Amount</th>
            <th className="text-right">Status</th>
          </tr>
        </thead>
        <tbody>
          {ledger?.map((l) => (
            <tr key={l.id} className="border-b border-border">
              <td className="py-2 text-xs text-muted">{formatDate(l.created_at)}</td>
              <td>{l.memo}</td>
              <td className="text-xs uppercase text-muted">{l.entry_type}</td>
              <td
                className={`text-right font-mono ${
                  l.amount_cents < 0 ? "text-red-600" : ""
                }`}
              >
                {formatPrice(l.amount_cents)}
              </td>
              <td className="text-right text-xs uppercase text-muted">{l.payout_status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
