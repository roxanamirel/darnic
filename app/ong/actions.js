"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { findOrganization } from "@/lib/anaf";
import { notifyAdmin } from "@/lib/email";
import { getT } from "@/lib/i18n";
import { requireUser, userDb } from "@/lib/supabase";
import { stripDiacritics } from "@/lib/text";
import { THEMES } from "@/lib/themes";

const read = (formData, names) =>
  Object.fromEntries(names.map((name) => [name, formData.get(name)?.toString().trim() || null]));

// ANAF control digit: weights 753217532 over the CIF without its last digit, left-padded to 9.
function isValidCif(cif) {
  if (!/^\d{2,10}$/.test(cif)) return false;
  const sum = [...cif.slice(0, -1).padStart(9, "0")].reduce((acc, d, i) => acc + d * "753217532"[i], 0);
  return ((sum * 10) % 11) % 10 === Number(cif.at(-1));
}

function readCampaign(formData) {
  const campaign = read(formData, ["title", "description", "shipping_address", "theme"]);
  if (!THEMES.includes(campaign.theme)) campaign.theme = "plain";
  return campaign;
}

const slugify = (text) =>
  stripDiacritics(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

async function finish(error) {
  if (error) return { error: (await getT()).errors.save };
  revalidatePath("/ong", "layout");
}

// An ANAF outage doesn't block onboarding; unknown or inactive CIFs do.
async function checkCif(raw, t) {
  const cif = raw?.replace(/^RO/i, "").replace(/\s/g, "") ?? "";
  if (!isValidCif(cif)) return { error: t.errors.cif };
  try {
    const found = await findOrganization(cif);
    if (!found) return { error: t.errors.cifNotFound };
    if (!found.active) return { error: t.errors.cifInactive };
    return { cif, org: found.org };
  } catch (error) {
    console.warn(`[anaf] ${error.message}`);
    return { cif, anafDown: true };
  }
}

export async function lookupOrganization(cif) {
  await requireUser();
  const t = await getT();
  const { error, org, anafDown } = await checkCif(cif, t);
  return { error: error ?? (anafDown ? t.errors.anafDown : undefined), org };
}

export async function saveOrganization(formData) {
  const { db, userId } = await requireUser();
  const t = await getT();
  const org = read(formData, ["name", "cif", "registry_number", "county", "city", "address", "email", "phone"]);
  const { error: cifError, cif } = await checkCif(org.cif, t);
  if (cifError) return { error: cifError };
  org.cif = cif;

  const { data: saved, error } = await db
    .from("organizations")
    .upsert({ id: userId, ...org })
    .select("verified")
    .single();
  if (error) return { error: error.code === "23505" ? t.errors.cifTaken : t.errors.save };
  if (!saved.verified) after(() => notifyAdmin(org));
  redirect("/ong");
}

export async function createCampaign(formData) {
  const { db } = await requireUser();
  const campaign = readCampaign(formData);
  campaign.slug = `${slugify(campaign.title)}-${Math.random().toString(36).slice(2, 6)}`;

  const { data, error } = await db.from("campaigns").insert(campaign).select("id").single();
  if (error) return finish(error);
  redirect(`/ong/campanii/${data.id}`);
}

export async function updateCampaign(id, formData) {
  const { db } = await requireUser();
  const { error } = await db
    .from("campaigns")
    .update(readCampaign(formData))
    .eq("id", id);
  return finish(error);
}

export async function deleteCampaign(id) {
  const { db } = await requireUser();
  const { error } = await db.from("campaigns").delete().eq("id", id);
  if (error) return finish(error);
  revalidatePath("/ong", "layout");
  redirect("/ong");
}

export async function setCampaignStatus(id, status) {
  const { db } = await requireUser();
  const { error } = await db.from("campaigns").update({ status }).eq("id", id);
  return finish(error);
}

export async function addBeneficiary(campaignId, formData) {
  const { db } = await requireUser();
  const { error } = await db
    .from("beneficiaries")
    .insert({ campaign_id: campaignId, ...read(formData, ["alias", "story"]) });
  return finish(error);
}

export async function updateBeneficiary(id, formData) {
  const { db } = await requireUser();
  const { error } = await db.from("beneficiaries").update(read(formData, ["alias", "story"])).eq("id", id);
  return finish(error);
}

export async function deleteBeneficiary(id) {
  const { db } = await requireUser();
  const { error } = await db.from("beneficiaries").delete().eq("id", id);
  return finish(error);
}

function readNeed(formData) {
  const need = read(formData, ["category", "item", "age_group", "size", "condition", "quantity"]);
  if (!["clothes", "shoes"].includes(need.category)) return { ...need, age_group: null, size: null };
  return need.age_group && need.size ? need : null;
}

export async function addNeed(beneficiaryId, formData) {
  const { db } = await requireUser();
  const need = readNeed(formData);
  if (!need) return { error: (await getT()).errors.sizeRequired };
  const { error } = await db.from("needs").insert({ beneficiary_id: beneficiaryId, ...need });
  return finish(error);
}

// Only open needs: a donor who took one is buying what it said.
export async function updateNeed(id, formData) {
  const { db } = await requireUser();
  const need = readNeed(formData);
  if (!need) return { error: (await getT()).errors.sizeRequired };
  const { error } = await db.from("needs").update(need).eq("id", id).eq("status", "open");
  return finish(error);
}

export async function deleteNeed(id) {
  const { db } = await requireUser();
  const { error } = await db.from("needs").delete().eq("id", id);
  return finish(error);
}

// For a donor who took a need and never shipped it.
export async function releaseNeed(id) {
  const { db } = await requireUser();
  const { error } = await db
    .from("needs")
    .update({ status: "open" })
    .eq("id", id)
    .eq("status", "taken");
  return finish(error);
}

export async function markReceived(id) {
  const { db } = await requireUser();
  const { error } = await db.from("needs").update({ status: "received" }).eq("id", id).eq("status", "shipped");
  return finish(error);
}

export async function signIn() {
  const origin = (await headers()).get("origin");
  const { data } = await (await userDb()).auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  redirect(data.url);
}

export async function signOut() {
  const { db } = await requireUser();
  await db.auth.signOut();
  redirect("/");
}
