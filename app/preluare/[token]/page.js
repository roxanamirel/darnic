import Link from "next/link";
import { notFound } from "next/navigation";
import { giveUpNeed, markShipped } from "@/app/actions";
import CopyButton from "@/components/CopyButton";
import Form from "@/components/Form";
import { getT, needLabel } from "@/lib/i18n";
import { adminDb } from "@/lib/supabase";
import { hashToken } from "@/lib/token";

// The token in the URL is the donor's only credential.
export const metadata = { robots: { index: false }, referrer: "no-referrer" };

export default async function TakenNeedPage({ params }) {
  const [{ token }, t] = await Promise.all([params, getT()]);
  const { data: need } = await adminDb()
    .from("needs")
    .select(
      "category, item, age_group, size, condition, quantity, status, beneficiaries(alias, campaigns(slug, title, shipping_address, organizations(name, city)))",
    )
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (!need) notFound();

  const campaign = need.beneficiaries.campaigns;
  const received = need.status === "received";
  const shipped = received || need.status === "shipped";

  return (
    <section className="mx-auto grid max-w-xl gap-6 pt-16">
      <span className="blob reveal grid size-16 place-items-center bg-brand-soft text-brand">
        <svg viewBox="0 0 24 24" className="check size-8" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          {shipped ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 4v10m0 0l-4-4m4 4l4-4M5 20h14" />}
        </svg>
      </span>
      <h1 className="reveal text-4xl font-semibold tracking-tight sm:text-5xl" style={{ "--i": 1 }}>
        {received ? t.take.receivedTitle : shipped ? t.take.doneTitle : t.take.title}
      </h1>
      <p className="reveal text-lg text-muted" style={{ "--i": 2 }}>
        {received ? t.take.received : shipped ? t.take.done : t.take.taken}
      </p>

      <div className="reveal card grid gap-4" style={{ "--i": 3 }}>
        <p className="text-xs font-medium text-muted">
          {campaign.title} · {campaign.organizations.name}, {campaign.organizations.city}
        </p>
        <div>
          <span className="text-xs font-semibold tracking-wider text-brand uppercase">
            {need.beneficiaries.alias} · {t.categories[need.category]}
          </span>
          <p className="font-display text-2xl">{needLabel(need, t)}</p>
        </div>
        <div className="grid gap-3 rounded-2xl bg-brand-soft/50 p-4">
          <span className="text-xs font-semibold tracking-wider uppercase">{t.public.shipTo}</span>
          <p className="font-display text-xl">{campaign.shipping_address}</p>
          <div>
            <CopyButton text={campaign.shipping_address} label={t.take.copy} doneLabel={t.take.copied} />
          </div>
        </div>
      </div>

      {shipped ? (
        <Link href={`/c/${campaign.slug}`} className="btn justify-self-start">
          {t.take.backToCampaign} →
        </Link>
      ) : (
        <div className="grid gap-3">
          <div className="flex flex-wrap gap-3">
            <Form action={markShipped.bind(null, token)}>
              <button className="btn">{t.take.shipped}</button>
            </Form>
            <Form action={giveUpNeed.bind(null, token)}>
              <button className="btn-ghost">{t.take.release}</button>
            </Form>
          </div>
          <p className="text-xs text-muted">{t.take.keepLink}</p>
        </div>
      )}
    </section>
  );
}
