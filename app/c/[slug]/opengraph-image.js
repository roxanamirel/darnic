import { getPublicCampaign } from "@/lib/campaigns";
import { OG_SIZE, ogCard } from "@/lib/og";
import ro from "@/messages/ro";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Darnic";

export default async function Image({ params }) {
  const campaign = await getPublicCampaign((await params).slug);
  if (!campaign) return ogCard({ eyebrow: ro.home.lead, title: `${ro.home.titleBefore} ${ro.home.rotating.join(", ")} — ${ro.home.titleAfter}` });
  const { needs_covered: done, needs_total: total } = campaign;
  return ogCard({
    eyebrow: `${campaign.org_name} · ${campaign.org_city}`,
    title: campaign.title,
    progress: { done, total, label: ro.progress(done, total) },
  });
}
