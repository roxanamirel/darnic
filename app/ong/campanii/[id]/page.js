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
  updateCampaign,
} from "@/app/ong/actions";
import CampaignFields from "@/components/CampaignFields";
import Form from "@/components/Form";
import Progress from "@/components/Progress";
import ShareButtons from "@/components/ShareButtons";
import { getT, needLabel } from "@/lib/i18n";
import { countCovered } from "@/lib/needs";
import { requireUser } from "@/lib/supabase";

const NEXT_STATUS = { draft: ["published", "publish"], published: ["closed", "close"], closed: ["published", "reopen"] };

export default async function CampaignPage({ params }) {
  const [{ id }, { db }, t] = await Promise.all([params, requireUser(), getT()]);
  const { data: campaign } = await db
    .from("campaigns")
    .select("id, slug, title, description, shipping_address, status, beneficiaries(id, alias, story, needs(id, category, item, age_group, size, quantity, status))")
    .eq("id", id)
    .order("created_at", { referencedTable: "beneficiaries" })
    .order("created_at", { referencedTable: "beneficiaries.needs" })
    .maybeSingle();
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

      <h2 className="text-2xl font-semibold">{t.dashboard.beneficiaries}</h2>
      {campaign.beneficiaries.map((b) => (
        <article key={b.id} className="card grid gap-3">
          <div className="flex justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold">{b.alias}</h3>
              {b.story && <p className="text-sm text-muted">{b.story}</p>}
            </div>
            <form action={deleteBeneficiary.bind(null, b.id)}>
              <button className="text-xs text-muted hover:text-brand">{t.dashboard.remove}</button>
            </form>
          </div>

          <ul className="grid gap-1 text-sm">
            {!b.needs.length && <li className="text-muted">{t.dashboard.noNeeds}</li>}
            {b.needs.map((n) => (
              <li key={n.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
                <span>
                  <span className="text-muted">{t.categories[n.category]}:</span> {needLabel(n, t)}
                </span>
                <span className="flex items-center gap-2">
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
              </li>
            ))}
          </ul>

          <Form action={addNeed.bind(null, b.id)} className="grid gap-2 sm:grid-cols-6">
            <select name="category" required className="input sm:col-span-2" aria-label={t.dashboard.category}>
              {Object.entries(t.categories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <input name="item" required placeholder={t.dashboard.itemHint} className="input sm:col-span-4" />
            <select name="age_group" className="input sized sm:col-span-2" aria-label={t.dashboard.ageGroup}>
              <option value="">{t.dashboard.ageGroup}: —</option>
              <option value="child">{t.ageGroups.child}</option>
              <option value="adult">{t.ageGroups.adult}</option>
            </select>
            <input name="size" placeholder={t.dashboard.sizeLabel} className="input sized sm:col-span-2" />
            <input name="quantity" type="number" min="1" defaultValue="1" aria-label={t.dashboard.quantity} className="input" />
            <button className="btn-ghost justify-center">+ {t.dashboard.addNeed}</button>
          </Form>
        </article>
      ))}

      <Form action={addBeneficiary.bind(null, campaign.id)} className="card grid gap-3">
        <h3 className="text-xl font-semibold">{t.dashboard.addBeneficiary}</h3>
        <label className="label">
          {t.dashboard.alias}
          <span className="hint">{t.dashboard.aliasHint}</span>
          <input name="alias" required className="input" />
        </label>
        <label className="label">
          {t.dashboard.story}
          <textarea name="story" rows={3} className="input" />
        </label>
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
