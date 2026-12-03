import Link from "next/link";
import { saveOrganization } from "@/app/ong/actions";
import CifLookup from "@/components/CifLookup";
import Form from "@/components/Form";
import { COUNTIES } from "@/lib/counties";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/supabase";

const FIELDS = [
  ["name", "name"],
  ["registry_number", "registryNumber"],
  ["county", "county"],
  ["city", "city"],
  ["address", "address"],
  ["email", "email", "email"],
  ["phone", "phone", "tel", false],
];

export default async function OrganizationPage() {
  const [{ db, email }, t] = await Promise.all([requireUser(), getT()]);
  const { data: org } = await db.from("organizations").select("name, cif, registry_number, county, city, address, email, phone").maybeSingle();
  const values = org ?? { email };

  return (
    <section className="mx-auto grid max-w-2xl gap-4">
      <h1 className="text-4xl font-semibold tracking-tight">{t.org.title}</h1>
      <p className="text-sm text-muted">{t.org.intro}</p>
      <Form action={saveOrganization} className="card grid gap-4 sm:grid-cols-2">
        <CifLookup t={{ org: t.org }} defaultValue={values.cif ?? ""} />
        {FIELDS.map(([name, label, type = "text", required = true]) => (
          <label key={name} className={`label ${name === "address" ? "sm:col-span-2" : ""}`}>
            {t.org[label]}
            {name === "county" ? (
              <select name={name} required defaultValue={values.county ?? ""} className="input">
                <option value="" disabled />
                {COUNTIES.map((county) => (
                  <option key={county}>{county}</option>
                ))}
              </select>
            ) : (
              <input name={name} type={type} required={required} defaultValue={values[name] ?? ""} className="input" />
            )}
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-span-2">
          <button className="btn">{t.org.save}</button>
          <span className="hint">
            {t.org.consent}{" "}
            <Link href="/termeni" className="link text-xs">
              {t.legal.terms}
            </Link>{" "}
            ·{" "}
            <Link href="/confidentialitate" className="link text-xs">
              {t.legal.privacy}
            </Link>
          </span>
        </div>
      </Form>
    </section>
  );
}
