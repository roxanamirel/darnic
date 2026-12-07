"use server";

import { revalidatePath } from "next/cache";
import { checkBotId } from "botid/server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { notifyOrg } from "@/lib/email";
import { getT } from "@/lib/i18n";
import { adminDb, userDb } from "@/lib/supabase";
import { hashIp, hashToken, newToken } from "@/lib/token";

const NEED_WITH_CAMPAIGN = "id, item, beneficiaries(alias, campaigns(id, slug, title, organizations(email)))";

export async function setLang(lang) {
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}

const VIEW_SOURCES = ["whatsapp", "facebook", "messenger", "google"];

export async function recordView(slug, source) {
  if ((await checkBotId()).isBot) return;
  const db = adminDb();
  const [{ data: campaign }, { data: auth }, h] = await Promise.all([
    db.from("public_campaigns").select("id, org_id").eq("slug", slug).maybeSingle(),
    (await userDb()).auth.getClaims(),
    headers(),
  ]);
  if (!campaign || auth?.claims?.sub === campaign.org_id) return;

  const day = new Date().toISOString().slice(0, 10);
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  await db.from("campaign_views").upsert(
    {
      campaign_id: campaign.id,
      day,
      visitor: hashIp(`${day}|${ip}|${h.get("user-agent")}`),
      source: VIEW_SOURCES.includes(source) ? source : "other",
    },
    { ignoreDuplicates: true },
  );
}

const MAX_OPEN_TAKES_PER_IP = 3;

export async function takeNeed(needId) {
  const t = await getT();
  if ((await checkBotId()).isBot) return { error: t.errors.notAvailable };

  const db = adminDb();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const takerHash = hashIp(ip);
  const [{ data: need }, { count }] = await Promise.all([
    db.from("needs").select("id, beneficiaries!inner(public_campaigns!inner(id))").eq("id", needId).maybeSingle(),
    db.from("needs").select("id", { count: "exact", head: true }).eq("status", "taken").eq("taker_hash", takerHash),
  ]);
  if (!need) return { error: t.errors.notAvailable };
  if (count >= MAX_OPEN_TAKES_PER_IP) return { error: t.errors.tooManyTaken };

  const token = newToken();
  const { data: taken } = await db
    .from("needs")
    .update({ status: "taken", token_hash: hashToken(token), taker_hash: takerHash })
    .eq("id", needId)
    .eq("status", "open")
    .select("id");
  if (!taken?.length) return { error: t.errors.alreadyTaken };

  redirect(`/preluare/${token}`);
}

export async function markShipped(token) {
  const need = await setTakenNeedStatus(token, "shipped");
  if (need) after(() => notifyOrg(need));
  revalidatePath(`/preluare/${token}`);
}

export async function giveUpNeed(token) {
  const need = await setTakenNeedStatus(token, "open");
  redirect(need ? `/c/${need.beneficiaries.campaigns.slug}` : "/");
}

async function setTakenNeedStatus(token, status) {
  const { data } = await adminDb()
    .from("needs")
    .update({ status })
    .eq("token_hash", hashToken(token))
    .eq("status", "taken")
    .select(NEED_WITH_CAMPAIGN)
    .maybeSingle();
  return data;
}
