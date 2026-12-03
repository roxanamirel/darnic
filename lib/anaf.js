import { COUNTIES } from "@/lib/counties";
import { stripDiacritics } from "@/lib/text";

const plain = (text) => stripDiacritics(text).toUpperCase();

// e.g. "MUNICIPIUL BUCUREŞTI" → "București", "CLUJ" → "Cluj".
const matchCounty = (name) => COUNTIES.find((county) => plain(name ?? "").endsWith(plain(county)));

// ANAF's free public registry, limited to 1 request/s per client. Returns null for an unknown CIF.
export async function findOrganization(cif) {
  const res = await fetch("https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([{ cui: Number(cif), data: new Date().toISOString().slice(0, 10) }]),
    signal: AbortSignal.timeout(8000),
  });
  const [found] = (await res.json()).found ?? [];
  if (!found) return null;

  const { date_generale: general, adresa_sediu_social: seat, stare_inactiv: inactive } = found;
  return {
    active: !inactive?.statusInactivi && !inactive?.dataRadiere,
    org: {
      name: general.denumire,
      registry_number: general.nrRegCom,
      county: matchCounty(seat?.sdenumire_Judet),
      city: seat?.sdenumire_Localitate,
      address: general.adresa,
      phone: general.telefon,
    },
  };
}
