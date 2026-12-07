import { notFound } from "next/navigation";
import { takeNeed } from "@/app/actions";
import CarolButton from "@/components/CarolButton";
import Form from "@/components/Form";
import Progress from "@/components/Progress";
import ShareButtons from "@/components/ShareButtons";
import ViewTracker from "@/components/ViewTracker";
import { getOwnCampaign, getPublicCampaign } from "@/lib/campaigns";
import { getT, needLabel } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const campaign = await getPublicCampaign((await params).slug);
  if (!campaign) return {};
  const description = campaign.description?.slice(0, 200) ?? `${campaign.org_name} · ${campaign.org_city}`;
  return { title: `${campaign.title} · Darnic`, description, openGraph: { title: campaign.title, description } };
}

export default async function PublicCampaignPage({ params }) {
  const [{ slug }, t] = await Promise.all([params, getT()]);
  const campaign = (await getPublicCampaign(slug)) ?? (await getOwnCampaign(slug));
  if (!campaign) notFound();

  const { needs_covered: done, needs_total: total } = campaign;
  const theme = campaign.theme === "plain" ? undefined : campaign.theme;

  return (
    <div className="grid gap-10 pt-12" data-campaign-theme={theme}>
      {campaign.preview && <p className="card border-brand bg-brand-soft/40 text-sm">{t.public.preview}</p>}
      <header className="grid max-w-3xl gap-5">
        <p className="reveal text-sm font-medium text-muted">
          {t.public.by} {campaign.org_name} · {campaign.org_city}
        </p>
        <h1 className="reveal text-4xl leading-tight font-semibold tracking-tight sm:text-6xl" style={{ "--i": 1 }}>
          {campaign.title}
        </h1>
        {campaign.description && (
          <p className="reveal text-lg whitespace-pre-line text-muted" style={{ "--i": 2 }}>
            {campaign.description}
          </p>
        )}
        <div className="reveal max-w-md" style={{ "--i": 3 }}>
          <Progress done={done} total={total} label={t.progress(done, total)} />
        </div>
        {!campaign.preview && (
          <div className="reveal" style={{ "--i": 4 }}>
            <ShareButtons url={`${process.env.NEXT_PUBLIC_SITE_URL}/c/${slug}`} title={campaign.title} t={t.public} />
          </div>
        )}
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {campaign.beneficiaries.map((b, i) => (
          <article key={b.id} className="reveal card grid content-start gap-4" style={{ "--i": i + 4 }}>
            <div className="grid gap-1">
              <h2 className="text-2xl font-semibold">{b.alias}</h2>
              {b.story && <p className="text-sm whitespace-pre-line text-muted">{b.story}</p>}
            </div>
            <ul className="grid gap-2">
              {b.needs.map((n) =>
                n.status === "open" ? (
                  <li key={n.id}>
                    <details className="group rounded-2xl border border-line transition open:border-brand open:bg-brand-soft/40 hover:border-brand">
                      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-3">
                        <span className="grid">
                          <span className="text-xs font-semibold tracking-wider text-brand uppercase">
                            {t.categories[n.category]}
                          </span>
                          <span>{needLabel(n, t)}</span>
                        </span>
                        <span className="text-sm font-semibold whitespace-nowrap text-brand">
                          {t.public.help} <span className="chevron">→</span>
                        </span>
                      </summary>
                      <div className="grid gap-3 px-4 pb-4 text-sm">
                        <p>
                          {t.public.shipTo}: <strong>{campaign.shipping_address}</strong>
                        </p>
                        {!campaign.preview && (
                          <Form action={takeNeed.bind(null, n.id)}>
                            <button className="btn justify-self-start">{t.public.take}</button>
                          </Form>
                        )}
                      </div>
                    </details>
                  </li>
                ) : (
                  <li key={n.id} className="flex items-center justify-between gap-3 px-4 py-2 text-muted">
                    <span className="line-through decoration-line">{needLabel(n, t)}</span>
                    <span className={`badge badge-${n.status}`}>{t.needStatus[n.status]}</span>
                  </li>
                ),
              )}
            </ul>
          </article>
        ))}
      </div>
      {theme === "christmas" && <CarolButton t={t.public} />}
      {!campaign.preview && <ViewTracker slug={slug} />}
    </div>
  );
}
