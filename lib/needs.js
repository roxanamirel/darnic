export function countCovered(beneficiaries) {
  const needs = beneficiaries.flatMap((b) => b.needs);
  return { done: needs.filter((n) => n.status !== "open").length, total: needs.length };
}
