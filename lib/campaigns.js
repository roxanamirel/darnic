import { cache } from "react";
import { adminDb } from "@/lib/supabase";

// Shared by the page, its metadata and its share image, so one request queries once.
export const getPublicCampaign = cache(async (slug) => {
  const { data } = await adminDb()
    .from("public_campaigns")
    .select(
      "title, description, shipping_address, org_name, org_city, needs_total, needs_covered, beneficiaries(id, alias, story, needs(id, category, item, age_group, size, quantity, status))",
    )
    .eq("slug", slug)
    .order("created_at", { referencedTable: "beneficiaries" })
    .order("created_at", { referencedTable: "beneficiaries.needs" })
    .maybeSingle();
  return data;
});
