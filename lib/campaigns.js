import { cache } from "react";
import { countCovered } from "@/lib/needs";
import { adminDb, userDb } from "@/lib/supabase";

const BENEFICIARIES = "beneficiaries(id, alias, story, needs(id, category, item, age_group, size, condition, quantity, status))";

// Shared by the page, its metadata and its share image, so one request queries once.
export const getPublicCampaign = cache(async (slug) => {
  const { data } = await adminDb()
    .from("public_campaigns")
    .select(`title, description, shipping_address, theme, org_name, org_city, needs_total, needs_covered, ${BENEFICIARIES}`)
    .eq("slug", slug)
    .order("created_at", { referencedTable: "beneficiaries" })
    .order("created_at", { referencedTable: "beneficiaries.needs" })
    .order("id", { referencedTable: "beneficiaries.needs" })
    .maybeSingle();
  return data;
});

// RLS returns a row only to the NGO that owns it, e.g. a draft or a campaign of an unverified NGO.
export async function getOwnCampaign(slug) {
  const { data } = await (await userDb())
    .from("campaigns")
    .select(`title, description, shipping_address, theme, organizations(name, city), ${BENEFICIARIES}`)
    .eq("slug", slug)
    .order("created_at", { referencedTable: "beneficiaries" })
    .order("created_at", { referencedTable: "beneficiaries.needs" })
    .order("id", { referencedTable: "beneficiaries.needs" })
    .maybeSingle();
  if (!data) return null;
  const { done, total } = countCovered(data.beneficiaries);
  return {
    ...data,
    org_name: data.organizations.name,
    org_city: data.organizations.city,
    needs_covered: done,
    needs_total: total,
    preview: true,
  };
}
