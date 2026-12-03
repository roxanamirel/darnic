import { OG_SIZE, ogCard } from "@/lib/og";
import ro from "@/messages/ro";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Darnic";

export default function Image() {
  return ogCard({ eyebrow: ro.home.lead, title: `${ro.home.titleBefore} ${ro.home.rotating.join(", ")} — ${ro.home.titleAfter}` });
}
