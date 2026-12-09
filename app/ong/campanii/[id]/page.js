import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addBeneficiary,
  addNeed,
  deleteBeneficiary,
  deleteCampaign,
  deleteNeed,
  markReceived,
  releaseNeed,
  setCampaignStatus,
  updateBeneficiary,
  updateCampaign,
  updateNeed,
} from "@/app/ong/actions";
import BeneficiaryFields from "@/components/BeneficiaryFields";
import CampaignFields from "@/components/CampaignFields";
import Form from "@/components/Form";
import NeedFields from "@/components/NeedFields";
import Progress from "@/components/Progress";
import ShareButtons from "@/components/ShareButtons";
import { getT, needLabel } from "@/lib/i18n";
import { countCovered } from "@/lib/needs";
import { requireUser } from "@/lib/supabase";

const VIEW_SOURCES = ["whatsapp", "facebook", "messenger", "google", "other"];

async function countViews(db, campaignId) {
  const views = () => db.from("campaign_views").select("*", { count: "exact", head: true }).eq("campaign_id", campaignId);
  const weekAgo = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
  const [week, ...bySource] = await Promise.all([
    views().gte("day", weekAgo),
    ...VIEW_SOURCES.map((s) => views().eq("source", s)),
  ]);
  const sources = VIEW_SOURCES.map((s, i) => [s, bySource[i].count ?? 0]).filter(([, n]) => n);
  return { week: week.count ?? 0, total: sources.reduce((sum, [, n]) => sum + n, 0), sources };
}

const NEXT_STATUS = { draft: ["published", "publish"], published: ["closed", "close"], closed: ["published", "reopen"] };

export default async function CampaignPage({ params }) {
  const [{ id }, { db }, t] = await Promise.all([params, requireUser(), getT()]);
  const [{ data: campaign }, views] = await Promise.all([
    db
    .from("campaigns")
    .select("id, slug, title, description, shipping_address, status, theme, beneficiaries(id, alias, story, needs(id, category, item, age_group, size, condition, quantity, status))")
    .eq("id", id)
    .order("created_at", { referencedTable: "beneficiaries" })
    .order("created_at", { referencedTable: "beneficiaries.needs" })
    .order("id", { referencedTable: "beneficiaries.needs" })
    .maybeSingle(),
    countViews(db, id),
  ]);
  if (!campaign) notFound();

  const { done, total } = countCovered(campaign.beneficiaries);
  const [nextStatus, nextLabel] = NEXT_STATUS[campaign.status];

  return (
    <section className="grid gap-6">
      <Link href="/ong" className="link justify-self-start">
        {t.dashboard.back}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="badge bg-line text-muted">{t.campaignStatus[campaign.status]}</span>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{campaign.title}</h1>
          <div className="mt-3 max-w-sm">
            <Progress done={done} total={total} label={t.progress(done, total)} />
          </div>
        </div>
        <div className="flex gap-2">
          {campaign.status === "published" && (
            <Link href={`/c/${campaign.slug}`} className="btn-ghost">
              {t.dashboard.publicLink} ↗
            </Link>
          )}
          <form action={setCampaignStatus.bind(null, campaign.id, nextStatus)}>
            <button className={nextStatus === "published" ? "btn" : "btn-ghost"}>{t.dashboard[nextLabel]}</button>
          </form>
        </div>
      </div>

      <details className="card">
        <summary className="cursor-pointer font-semibold">{t.dashboard.edit} <span className="chevron">→</span></summary>
        <Form action={updateCampaign.bind(null, campaign.id)} className="mt-3 grid gap-3">
          <CampaignFields t={t} campaign={campaign} />
          <button className="btn justify-self-start">{t.dashboard.save}</button>
        </Form>
      </details>

      {campaign.status === "published" && (
        <ShareButtons url={`${process.env.NEXT_PUBLIC_SITE_URL}/c/${campaign.slug}`} title={campaign.title} t={t.public} />
      )}

      {campaign.status !== "draft" && (
        <div className="card grid gap-2">
          <h2 className="text-xl font-semibold">{t.dashboard.views.title}</h2>
          <p>
            <strong className="text-2xl">{views.total}</strong> {t.dashboard.views.total} · {views.week}{" "}
            {t.dashboard.views.week}
          </p>
          {!!views.sources.length && (
            <p className="text-sm">{views.sources.map(([s, n]) => `${t.dashboard.views.sources[s]} ${n}`).join(" · ")}</p>
          )}
          <p className="text-xs text-muted">{t.dashboard.views.hint}</p>
        </div>
      )}

      <h2 className="text-2xl font-semibold">{t.dashboard.beneficiaries}</h2>
      {campaign.beneficiaries.map((b) => (
        <article key={b.id} className="card grid gap-3">
          <div className="flex justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold">{b.alias}</h3>
              {b.story && <p className="text-sm text-muted">{b.story}</p>}
            </div>
            <span className="flex items-start gap-2">
              <label htmlFor={`edit-${b.id}`} className="cursor-pointer text-xs hover:underline">
                {t.dashboard.editNeed}
              </label>
              <form action={deleteBeneficiary.bind(null, b.id)}>
                <button className="text-xs text-muted hover:text-brand">{t.dashboard.remove}</button>
              </form>
            </span>
          </div>
          <input type="checkbox" id={`edit-${b.id}`} className="peer hidden" />
          <div className="hidden peer-checked:block">
            <Form action={updateBeneficiary.bind(null, b.id)} closes={`edit-${b.id}`}>
              <BeneficiaryFields t={t} beneficiary={b} />
              <button className="btn-ghost justify-self-start">{t.dashboard.save}</button>
            </Form>
          </div>

          <ul className="grid gap-1 text-sm">
            {!b.needs.length && <li className="text-muted">{t.dashboard.noNeeds}</li>}
            {b.needs.map((n) => (
              <li key={n.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-2">
                <span>
                  <span className="text-muted">{t.categories[n.category]}:</span> {needLabel(n, t)}
                </span>
                <span className="flex items-center gap-2">
                  {n.status === "open" && (
                    <label htmlFor={`edit-${n.id}`} className="cursor-pointer text-xs hover:underline">
                      {t.dashboard.editNeed}
                    </label>
                  )}
                  <span className={`badge badge-${n.status}`}>{t.needStatus[n.status]}</span>
                  {n.status === "taken" && (
                    <form action={releaseNeed.bind(null, n.id)}>
                      <button className="text-xs hover:underline">{t.dashboard.release}</button>
                    </form>
                  )}
                  {n.status === "shipped" && (
                    <form action={markReceived.bind(null, n.id)}>
                      <button className="text-xs hover:underline">{t.dashboard.received}</button>
                    </form>
                  )}
                  <form action={deleteNeed.bind(null, n.id)}>
                    <button className="text-xs text-muted hover:text-brand">{t.dashboard.remove}</button>
                  </form>
                </span>
                {n.status === "open" && (
                  <>
                    <input type="checkbox" id={`edit-${n.id}`} className="peer hidden" />
                    <div className="hidden w-full peer-checked:block">
                      <Form action={updateNeed.bind(null, n.id)} closes={`edit-${n.id}`} className="grid gap-2 sm:grid-cols-6">
                        <NeedFields t={t} need={n} />
                        <button className="btn-ghost justify-center">{t.dashboard.save}</button>
                      </Form>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>

          <Form action={addNeed.bind(null, b.id)} className="grid gap-2 sm:grid-cols-6">
            <NeedFields t={t} />
            <button className="btn-ghost justify-center">+ {t.dashboard.addNeed}</button>
          </Form>
        </article>
      ))}

      <Form action={addBeneficiary.bind(null, campaign.id)} className="card grid gap-3">
        <h3 className="text-xl font-semibold">{t.dashboard.addBeneficiary}</h3>
        <BeneficiaryFields t={t} />
        <button className="btn justify-self-start">{t.dashboard.addBeneficiary}</button>
      </Form>

      <details className="card">
        <summary className="cursor-pointer text-sm text-muted hover:text-brand">{t.dashboard.deleteCampaign}</summary>
        <form action={deleteCampaign.bind(null, campaign.id)} className="mt-3 grid gap-3 text-sm">
          <p>{t.dashboard.deleteWarning}</p>
          <button className="btn justify-self-start">{t.dashboard.deleteConfirm}</button>
        </form>
      </details>
    </section>
  );
}
