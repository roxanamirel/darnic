import { cookies } from "next/headers";
import en from "@/messages/en";
import ro from "@/messages/ro";

export async function getT() {
  return (await cookies()).get("lang")?.value === "en" ? en : ro;
}

export function needLabel(need, t) {
  return [
    need.item,
    need.age_group && t.ageGroups[need.age_group],
    need.size && `${t.size} ${need.size}`,
    t.conditions[need.condition],
    need.quantity > 1 && `${need.quantity} ${t.pieces}`,
  ]
    .filter(Boolean)
    .join(" · ");
}
