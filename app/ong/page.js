import Link from "next/link";
import { redirect } from "next/navigation";
import { createCampaign } from "@/app/ong/actions";
import CampaignFields from "@/components/CampaignFields";
import Progress from "@/components/Progress";
import Form from "@/components/Form";
import { getT } from "@/lib/i18n";
import { countCovered } from "@/lib/needs";
import { requireUser } from "@/lib/supabase";

export default async function DashboardPage() {
  const [{ db }, t] = await Promise.all([requireUser(), getT()]);
  const [{ data: org }, { data: campaigns }] = await Promise.all([
    db.from("organizations").select("name, address, city, verified").maybeSingle(),
    db
      .from("campaigns")
      .select("id, title, status, beneficiaries(needs(status))")
      .order("created_at", { ascending: false }),
  ]);
  if (!org) redirect("/ong/profil");

  return (
    <section className="grid gap-8">
      <div className="flex items-baseline justify-between">
        <h1 className="text-4xl font-semibold tracking-tight">{org.name}</h1>
        <Link href="/ong/profil" className="link">
          {t.dashboard.editOrg}
        </Link>
      </div>
      {!org.verified && <p className="card border-brand bg-brand-soft/40 text-sm">{t.dashboard.unverified}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <h2 className="text-2xl font-semibold sm:col-span-2">{t.dashboard.campaigns}</h2>
        {campaigns.map((c) => {
          const { done, total } = countCovered(c.beneficiaries);
          return (
            <Link
              key={c.id}
              href={`/ong/campanii/${c.id}`}
              className="card grid gap-4 transition hover:-translate-y-1 hover:border-brand"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="font-display text-xl leading-tight font-semibold">{c.title}</span>
                <span className="badge bg-line text-muted">{t.campaignStatus[c.status]}</span>
              </span>
              <Progress done={done} total={total} label={t.progress(done, total)} />
            </Link>
          );
        })}
      </div>

      <details className="card" open={!campaigns.length}>
        <summary className="cursor-pointer font-display text-xl font-semibold">+ {t.dashboard.newCampaign}</summary>
        <Form action={createCampaign} className="mt-3 grid gap-3">
          <CampaignFields t={t} campaign={{ shipping_address: `${org.address}, ${org.city}` }} />
          <button className="btn justify-self-start">{t.dashboard.create}</button>
        </Form>
      </details>
    </section>
  );
}
