import Link from "next/link";
import { signIn } from "@/app/ong/actions";
import Progress from "@/components/Progress";
import { getT } from "@/lib/i18n";
import { adminDb } from "@/lib/supabase";

const TAGS = [
  { tilt: "-rotate-6", top: "2%", left: "0%" },
  { tilt: "rotate-3", top: "36%", left: "28%" },
  { tilt: "-rotate-2", top: "68%", left: "4%" },
];

export default async function HomePage({ searchParams }) {
  const [t, { judet }] = await Promise.all([getT(), searchParams]);
  const db = adminDb();
  let query = db.from("public_campaigns").select("slug, title, org_name, org_city, needs_total, needs_covered");
  if (judet) query = query.eq("org_county", judet);
  const [{ data: campaigns }, { data: countyRows }] = await Promise.all([
    query.order("created_at", { ascending: false }).limit(30),
    db.from("public_counties").select("county"),
  ]);
  const counties = countyRows.map((row) => row.county).sort((a, b) => a.localeCompare(b, "ro"));

  return (
    <div className="grid gap-24">
      <section className="relative grid items-center gap-12 pt-14 md:grid-cols-[1.3fr_1fr] md:pt-24">
        <div className="grid gap-6">
          <h1 className="reveal text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl md:text-7xl">
            {t.home.titleBefore}{" "}
            <span className="rotator text-brand italic" aria-hidden="true">
              {[...t.home.rotating, t.home.rotating[0]].map((word, i) => (
                <span key={i}>{word}</span>
              ))}
            </span>
            <span className="sr-only">{t.home.rotating.join(", ")}</span>
            <br />
            {t.home.titleAfter}
          </h1>
          <p className="reveal max-w-xl text-lg text-muted" style={{ "--i": 2 }}>
            {t.home.lead}
          </p>
          <div className="reveal flex flex-wrap gap-3" style={{ "--i": 4 }}>
            <a href="#campanii" className="btn">
              {t.home.browse} ↓
            </a>
            <form action={signIn}>
              <button className="btn-ghost">{t.home.orgCta}</button>
            </form>
          </div>
        </div>

        <div className="relative mx-auto grid h-80 w-full max-w-sm place-items-center" aria-hidden="true">
          <div className="blob absolute inset-6 bg-brand-soft" />
          {t.home.samples.map(([category, item], i) => (
            <div
              key={item}
              className={`float card absolute w-64 py-4 ${TAGS[i].tilt}`}
              style={{ "--i": i, top: TAGS[i].top, left: TAGS[i].left }}
            >
              <span className="text-xs font-semibold tracking-wider text-brand uppercase">{category}</span>
              <p className="font-display text-lg">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 rounded-[3rem] bg-surface px-6 py-12 sm:px-12">
        <h2 className="text-3xl font-semibold">{t.home.stepsTitle}</h2>
        <ol className="grid gap-8 sm:grid-cols-3">
          {t.home.steps.map(([title, text], i) => (
            <li key={title} className="grid content-start gap-2">
              <span className="blob grid size-12 place-items-center bg-brand-soft font-display text-xl font-semibold text-brand">
                {i + 1}
              </span>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="campanii" className="grid scroll-mt-24 gap-6">
        <h2 className="text-3xl font-semibold">{t.home.campaigns}</h2>
        {counties.length > 1 && (
          <nav className="flex flex-wrap gap-2" aria-label={t.home.countyFilter}>
            {[null, ...counties].map((county) => (
              <Link
                key={county ?? "all"}
                href={county ? `/?judet=${encodeURIComponent(county)}#campanii` : "/#campanii"}
                scroll={false}
                aria-current={county === (judet ?? null) ? "page" : undefined}
                className="chip"
              >
                {county ?? t.home.allCounties}
              </Link>
            ))}
          </nav>
        )}
        {!campaigns.length && <p className="text-muted">{t.home.empty}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {campaigns.map((c) => (
            <Link
              key={c.slug}
              href={`/c/${c.slug}`}
              className="card group grid gap-4 transition hover:-translate-y-1 hover:border-brand"
            >
              <span className="text-xs font-medium text-muted">
                {c.org_name} · {c.org_city}
              </span>
              <span className="font-display text-2xl leading-tight font-semibold group-hover:text-brand">
                {c.title}
              </span>
              <Progress
                done={c.needs_covered}
                total={c.needs_total}
                label={t.progress(c.needs_covered, c.needs_total)}
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
